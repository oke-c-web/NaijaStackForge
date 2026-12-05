/* ===== PROFILE: users create and edit their own profile ===== */
const INTERESTS=["Music","Food","Travel","Sports","Tech","Books","Art","Fashion","Movies","Gaming","Dance","History","Photography","Giving","Culture","Community"];

// Shows a photo if there is one, otherwise a neutral placeholder
const photoHtml=(src,sz=44)=>src?`<span class="pic" style="--s:${sz}px">${/^data:|^https?:/.test(src)?`<img src="${esc(src)}" alt="Profile photo">`:`<img data-media-path="${esc(src)}" alt="Profile photo">`}</span>`:`<span class="pic" style="--s:${sz}px"><i>${ic("user",Math.round(sz*.55))}</i></span>`;
const mypic=(sz=44)=>photoHtml(S.photo,sz);
const profileAvatarRemoveIfUnused=async path=>{
  if(!path||!SB)return;
  const used=await SB.from("posts").select("id",{count:"exact",head:true}).eq("image_path",path);
  // Preserve any old avatar that is still attached to a community post.
  if(!used.error&&!used.count)await SB.storage.from("community-media").remove([path]);
};
const profileAvatarUpload=async data=>{
  if(!S.uid||!SB){S.photo=data;sv();return true}
  const old=S.photoPath||"";
  let path="",postId="";
  try{
    const blob=await fetch(data).then(r=>r.blob());
    path=`${S.uid}/avatar-${Date.now()}-${Math.random().toString(36).slice(2,8)}.jpg`;
    const up=await SB.storage.from("community-media").upload(path,blob,{contentType:"image/jpeg",upsert:false});
    if(up.error){notice("Could not upload your profile photo. Try again.");return false}
    const post=await SB.from("posts").insert({body:"I updated my profile photo.",state:S.state||null,category:"profile",image_path:path}).select("id").single();
    if(post.error){await SB.storage.from("community-media").remove([path]);notice("Could not share your profile photo to the community feed. Your profile photo was not changed.");return false}
    postId=post.data.id;
    const r=await SB.from("profiles").update({avatar_path:path}).eq("id",S.uid);
    if(r.error){await SB.from("posts").delete().eq("id",postId);await SB.storage.from("community-media").remove([path]);notice("Could not save your profile photo. Try again.");return false}
    S.photoPath=path;S.photo=data;sv();
    if(old&&old!=path)profileAvatarRemoveIfUnused(old);
    if(typeof FEED!="undefined"){
      FEED.request++;FEED.loaded=false;FEED.busy=false;FEED.posts=[];
      if(["home","profile","statepage"].includes(U.v))feedLoad(true,FEED.scope);
    }
    return true;
  }catch(e){
    if(postId)await SB.from("posts").delete().eq("id",postId);
    if(path)await SB.storage.from("community-media").remove([path]);
    notice("Could not post your profile photo. Check your connection and try again.");return false;
  }
};
const profileAvatarClear=async old=>{
  if(!S.uid||!SB){S.photo="";S.photoPath="";sv();return true}
  const r=await SB.from("profiles").update({avatar_path:null}).eq("id",S.uid);
  if(r.error){notice("Could not remove your profile photo. Try again.");return false}
  S.photo="";S.photoPath="";sv();if(old)profileAvatarRemoveIfUnused(old);return true;
};

// Reads a chosen image, crops it square, shrinks it, and stores it as text (so it fits in localStorage)
const photoPick=inp=>{
  const f=inp.files&&inp.files[0];if(!f)return;
  if(!/^image\//.test(f.type)){notice("Please choose an image file.");return}
  if(f.size>8*1024*1024){notice("That image is too large. Choose one under 8 MB.");return}
  const r=new FileReader();
  r.onload=()=>{const im=new Image();
    im.onload=()=>{const c=document.createElement("canvas"),n=240;c.width=c.height=n;
      const s=Math.min(im.width,im.height);c.getContext("2d").drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,n,n);
      const d=c.toDataURL("image/jpeg",.82);
      if(U.v=="setup")U.pf.photo=d;else{profileAvatarUpload(d).then(()=>R());return}
      R()};
    im.onerror=()=>notice("Could not read that image. Try another one.");
    im.src=r.result};
  r.readAsDataURL(f);
};

const openSetup=isNew=>{
  U.pf={user:S.user||"",gender:S.gender||"",dob:S.dob||"",state:S.state||"",curState:S.curState||"",bio:S.bio||"",interests:(S.interests||[]).slice(),photo:S.photo||"",photoPath:S.photoPath||""};
  U.pfNew=!!isNew;go("setup");
};

VIEWS.setup=()=>{const f=U.pf;return `${U.pfNew?brand():`<button class="o" onclick="go('profile')">← Back</button>`}
<h2 class="c">${U.pfNew?"Create your profile":"Edit your profile"}</h2>
<div class="card c">${photoHtml(f.photo||f.photoPath,96)}<br>
<input type="file" id="pfile" class="hide" accept="image/jpeg,image/png,image/webp" onchange="photoPick(this)">
<button class="o mt8" onclick="$('#pfile').click()">${f.photo||f.photoPath?"Change photo":"Add a photo"}</button>${f.photo||f.photoPath?` <button class="o" onclick="U.pf.photo='';U.pf.photoPath='';R()">Remove</button>`:""}
<p class="demo">Your profile photo is uploaded to private storage and shown only to signed-in members allowed to view your profile. Avoid school, address, or other identifying details.</p></div>
<div class="card">
<label for="pu"><b>Username</b></label><input id="pu" maxlength="24" value="${esc(f.user)}" oninput="U.pf.user=this.value" placeholder="e.g. Amara_24">
<b>Gender</b><div class="row mt6"><button class="${f.gender=="Male"?"":"o"}" onclick="U.pf.gender='Male';R()">Male</button><button class="${f.gender=="Female"?"":"o"}" onclick="U.pf.gender='Female';R()">Female</button></div>
<label for="pd"><b>Date of birth</b></label><input id="pd" type="date" value="${f.dob}" onchange="U.pf.dob=this.value" ${S.uid?"disabled":""}>${S.uid?`<div class="demo">Your date of birth is private and cannot be changed here.</div>`:""}
<div class="demo">You must be 13 or older. Chat partners see only your age.</div>
<label for="ps"><b>Your state</b></label><select id="ps" onchange="U.pf.state=this.value"><option value="">Choose your state</option>${ST.map(s=>`<option ${f.state==s[0]?"selected":""}>${s[0]}</option>`).join("")}</select>
<label for="pc"><b>Current state (where you live now)</b></label><select id="pc" onchange="U.pf.curState=this.value"><option value="">Choose your state</option>${ST.map(s=>`<option ${f.curState==s[0]?"selected":""}>${s[0]}</option>`).join("")}</select>
<label for="pb"><b>Short bio</b></label><textarea id="pb" rows="3" maxlength="120" oninput="U.pf.bio=this.value" placeholder="Tell people about yourself">${esc(f.bio)}</textarea>
<b>Interests</b> <small>(pick up to 5)</small><div class="row mt6">${INTERESTS.map(t=>`<span class="chip pill ${f.interests.includes(t)?"on":""}" onclick="pfTog('${t}')">${t}</span>`).join("")}</div>
<div class="err">${U.err}</div><button class="full" onclick="pfSave()">${U.pfNew?"Save and continue":"Save changes"}</button></div>`};

const pfTog=t=>{const l=U.pf.interests;U.err="";const i=l.indexOf(t);if(i>=0)l.splice(i,1);else if(l.length<5)l.push(t);else U.err="You can pick up to 5 interests.";R()};

const pfSave=async()=>{
  const f=U.pf,u=(f.user||"").trim();let e="";
  if(u.length<3)e="Enter a username with at least 3 characters.";
  else if(!f.gender)e="Choose a gender.";
  else if(!f.dob||isNaN(new Date(f.dob)))e="Enter your date of birth.";
  else if(age(f.dob)<13)e="You must be 13 or older to use NaijaStackForge.";
  else if(age(f.dob)>110)e="Check your date of birth.";
  else if(!f.state)e="Choose your state.";
  if(e){U.err=e;return R()}
  const oldPhotoPath=S.photoPath||"",rematch=S.peers&&(S.gender!=f.gender||S.dob!=f.dob);
  Object.assign(S,{user:u.slice(0,24),gender:f.gender,dob:f.dob,state:f.state,curState:f.curState||"",bio:(f.bio||"").trim().slice(0,120),interests:f.interests.slice(),photo:f.photo||"",photoPath:f.photoPath||oldPhotoPath});
  if(rematch){makePeers();S.msgs={}}
  if(f.photo){if(!await profileAvatarUpload(f.photo))return}
  else if(oldPhotoPath&&!f.photoPath){if(!await profileAvatarClear(oldPhotoPath))return}
  sv();U.err="";await pushProfile();
  go(U.pfNew?"welcome":"profile");
};
