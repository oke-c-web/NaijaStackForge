/* ===== UPLOAD: one shared photo form, opened from anywhere =====
   Steps: choose a photo, the app crops and shrinks it, preview, caption,
   confirm ownership, submit. Guests are sent to the login page first. */

const UPLOAD_MAX=5*1024*1024;                        // 5 MB, as the form says
const UPLOAD_TYPES=["image/jpeg","image/png","image/webp"];
const UPLOAD_SIDE=480;                               // square side after cropping
const UPLOAD_CAPTION=120;

const upReset=()=>({src:"",name:"",caption:"",own:false,err:""});
const upMB=bytes=>(Math.round(bytes/1024/1024*10)/10).toFixed(1);

// Square centre crop, then shrink, so the photo fits in this browser's storage.
const cropSquare=(im,side)=>{
  const c=document.createElement("canvas");c.width=c.height=side;
  const s=Math.min(im.width,im.height);
  const ctx=c.getContext("2d");
  if(!ctx)throw new Error("no canvas");
  ctx.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,side,side);
  const out=c.toDataURL("image/jpeg",.85);
  if(!out||out.length<100)throw new Error("empty image");
  return out;
};

// The single entry point. kind decides where the photo lands, back decides where you return.
const openUpload=(kind,back)=>{
  if(!needLogin("Please log in to upload a photo."))return;
  U.upKind=kind||"profile";
  U.upBack=back||"profile";
  U.up=upReset();
  go("upload");
};

const upErr=message=>{
  if(!U.up)U.up=upReset();
  U.up.err=message;
  const n=$("#uperr");
  if(n){n.textContent=message;return}
  return R();
};

const upPick=inp=>{
  const f=inp.files&&inp.files[0];
  if(!U.up)U.up=upReset();
  if(!f)return;
  U.up.err="";U.up.src="";U.up.own=false;
  if(UPLOAD_TYPES.indexOf(f.type)<0){inp.value="";return upErr("Choose a JPG, PNG or WebP photo.")}
  if(f.size>UPLOAD_MAX){inp.value="";return upErr(`That photo is ${upMB(f.size)} MB. Choose one under 5 MB.`)}
  U.up.name=f.name;
  const r=new FileReader();
  r.onload=()=>{
    const im=new Image();
    im.onload=()=>{
      try{U.up.src=cropSquare(im,UPLOAD_SIDE);U.up.err=""}
      catch(e){U.up.err="We could not prepare that photo. Try another one."}
      if($("#ufile"))$("#ufile").value="";
      R();
    };
    im.onerror=()=>{U.up.err="We could not read that photo. Try another one.";R()};
    im.src=r.result;
  };
  r.onerror=()=>upErr("We could not read that photo. Try another one.");
  r.readAsDataURL(f);
};

const upSave=()=>{
  const u=U.up||upReset();
  if(!u.src)return upErr("Choose a photo first.");
  if(!u.own)return upErr("Tick the box to confirm the photo is yours or you have permission.");
  S.uploads=(S.uploads||[]).concat([{kind:U.upKind||"photo",caption:(u.caption||"").slice(0,UPLOAD_CAPTION),at:today(),own:true}]);
  if((U.upKind||"")=="profile"){
    S.photo=u.src;                       // the picture used across the app
    if(U.pf)U.pf.photo=u.src;            // and the draft being edited, if any
  }
  sv();
  const back=U.upBack||"profile";
  U.up=upReset();
  U.flash="Photo saved on this device.";
  go(back);
};

VIEWS.upload=()=>{
  const u=U.up||upReset();
  return `<button class="o" onclick="go('${U.upBack||"profile"}')" aria-label="Go back without uploading">← Back</button>
<h2>Add a photo</h2>
<div class="card">
 <ol class="up-steps">
  <li>Choose a photo: JPG, PNG or WebP, up to 5 MB.</li>
  <li>The app crops it square and shrinks it for you.</li>
  <li>Check the preview, add a caption, then confirm it is yours.</li>
 </ol>
 <input type="file" id="ufile" accept="image/jpeg,image/png,image/webp" class="up-file" aria-label="Choose a photo from your device" onchange="upPick(this)">
 <button class="full" onclick="$('#ufile').click()" aria-label="${u.src?"Choose a different photo":"Choose a photo from your device"}">${u.src?"Choose another photo":"Choose a photo"}</button>
 <div class="err" id="uperr">${esc(u.err)}</div>
 ${u.src?`<div class="up-prev"><img src="${u.src}" alt="Preview of the photo you chose, cropped square"></div>
  <label for="ucap"><b>Caption</b> <small>(optional)</small></label>
  <input id="ucap" maxlength="${UPLOAD_CAPTION}" value="${esc(u.caption)}" placeholder="A few words about the photo" aria-label="Photo caption" oninput="U.up.caption=this.value">
  <label class="up-own"><input type="checkbox" id="uown" ${u.own?"checked":""} onchange="U.up.own=this.checked;R()"><span>I own this photo or have permission, and it shows no personal details</span></label>
  <button class="full" onclick="upSave()" ${u.own?"":"disabled"} aria-label="Submit this photo">Submit</button>`:""}
</div>
<div class="card dk"><b>Where this photo goes</b>
 <p>Without a backend, uploads stay on that user's device only.</p>
 <p class="demo">In plain words: the photo never leaves this browser, so nobody else can see it. Clearing your browser data removes it.</p>
</div>`;
};
