/* ===== COMMUNITY FEED: shared posts, likes, comments, reports and blocks (Supabase) =====
   Who can see what is decided by the security rules in the database, not by this file. */
const FEED_PAGE=20;
const FEED={posts:[],liked:{},lk:{},open:{},cm:{},cd:{},more:true,loaded:false,busy:false,posting:false,err:"",draft:"",filter:"All",category:"feed",scope:"all",request:0,image:null,imagePreview:""};
const FEED_CATS=[["feed","Feed"],["gifts","Gifts"],["giving","Giving"],["new_year","New Year"],["events","Events"],["profile","Profile"]];
const FEED_MEDIA_URLS=new Map(),FEED_MEDIA_LOADING=new Set();
const MEMBER_VIEW={id:null,profile:null,busy:false,err:""};
const REASONS=[["harassment","Harassment"],["spam","Spam"],["threats","Threats"],["impersonation","Impersonation"],["inappropriate","Inappropriate content"],["other","Something else"]];
const feedClearMedia=()=>{FEED_MEDIA_URLS.forEach(u=>URL.revokeObjectURL(u));FEED_MEDIA_URLS.clear();FEED_MEDIA_LOADING.clear();if(FEED.imagePreview)URL.revokeObjectURL(FEED.imagePreview);FEED.imagePreview="";FEED.image=null};
const feedReset=()=>{feedClearMedia();Object.assign(FEED,{posts:[],liked:{},lk:{},open:{},cm:{},cd:{},more:true,loaded:false,busy:false,posting:false,err:"",draft:"",category:"feed",scope:"all",request:FEED.request+1,image:null,imagePreview:""})};

// ---- helpers ----
const fcnt=(p,k)=>(p[k]&&p[k][0]&&p[k][0].count)||0;
const ago=t=>{const d=new Date(t);if(!Number.isFinite(d.getTime()))return "time unavailable";const s=Math.max(0,(Date.now()-d)/1000);return s<60?"just now":s<3600?Math.floor(s/60)+" min ago":s<86400?Math.floor(s/3600)+" h ago":d.toLocaleDateString(undefined,{day:"numeric",month:"short"})};
const feedWhen=t=>{const d=new Date(t);if(!Number.isFinite(d.getTime()))return "time unavailable";const iso=d.toISOString(),exact=d.toLocaleString([],{dateStyle:"medium",timeStyle:"short"});return `<time datetime="${iso}" title="${esc(exact)}" aria-label="${esc(exact)}">${esc(ago(iso))}</time>`};
const feedErr=e=>{const m=((e&&e.message)||"").toLowerCase(),c=e&&e.code;
  if(c=="42501"||m.includes("row-level security")||m.includes("permission denied"))return "You can't do that right now. Your account may be suspended, or you need to log in again.";
  if(m.includes("jwt")||m.includes("expired"))return "Your session ended. Please log in again.";
  if(m.includes("fetch")||m.includes("network"))return "No internet connection. Try again.";
  return "Something went wrong. Try again."};
// Basic safety check on screen (the real protection is reports and moderation)
const feedPrivate=t=>/(\+?\d[\s().-]?){10,}/.test(t)||/[^\s@]+@[^\s@]+\.[^\s@]+/.test(t);
const feedCount=()=>{const e=$("#fcnt");if(e)e.textContent=FEED.draft.length+"/500"};
const feedShow=()=>{if(U.v=="home"||U.v=="statepage"||U.v=="profile"||U.v=="memberprofile"||U.v=="events"||U.v=="community")R()};

// ---- load posts ----
const feedLoad=async(reset,scope=FEED.scope)=>{
  if(!SB||FEED.busy)return;
  FEED.scope=scope||"all";FEED.busy=true;if(reset){FEED.posts=[];FEED.more=true;FEED.liked={}}
  const req=++FEED.request,requestedScope=FEED.scope;
  try{
    let q=SB.from("posts").select("id,body,state,category,image_path,created_at,author_id,author:profiles!author_id(username),likes(count),comments(count)").order("created_at",{ascending:false}).limit(FEED_PAGE+1);
    if(requestedScope.startsWith("category:"))q=q.eq("category",requestedScope.slice(9));
    else if(requestedScope.startsWith("state:"))q=q.eq("state",requestedScope.slice(6));
    else if(requestedScope.startsWith("author:"))q=q.eq("author_id",requestedScope.slice(7));
    if(FEED.filter=="Mine"&&S.state&&requestedScope=="all")q=q.eq("state",S.state);
    const last=FEED.posts[FEED.posts.length-1];if(!reset&&last)q=q.lt("created_at",last.created_at);
    const r=await q;if(req!=FEED.request)return;if(r.error)throw r.error;
    FEED.more=r.data.length>FEED_PAGE;const page=r.data.slice(0,FEED_PAGE);
    if(page.length){const l=await SB.from("likes").select("post_id").eq("user_id",S.uid).in("post_id",page.map(p=>p.id));if(req!=FEED.request)return;(l.data||[]).forEach(x=>FEED.liked[x.post_id]=1)}
    FEED.posts=FEED.posts.concat(page);FEED.err="";
  }catch(e){if(req==FEED.request)FEED.err=feedErr(e)}
  if(req==FEED.request){FEED.loaded=true;FEED.busy=false;feedShow()}};
const feedFilter=f=>{FEED.request++;FEED.filter=f;FEED.loaded=false;FEED.busy=false;feedLoad(true,FEED.scope)};
const feedEnsure=scope=>{scope=scope||"all";if(FEED.scope!=scope){FEED.request++;FEED.scope=scope;FEED.posts=[];FEED.loaded=false;FEED.busy=false;FEED.more=true;FEED.liked={}}if(!FEED.loaded&&!FEED.busy)feedLoad(true,scope)};
const feedScopeBlock=(scope,title,limit=20)=>{feedEnsure(scope);return `<h3 class="sec">${esc(title)}</h3>${FEED.err?`<p class="err" role="alert">${esc(FEED.err)}</p>`:""}${FEED.busy&&!FEED.posts.length?`<p class="c">Loading…</p>`:FEED.posts.slice(0,limit).map(feedCard).join("")||`<p class="demo c">No shared posts yet.</p>`}${FEED.more&&FEED.posts.length?`<button class="o full" onclick="feedLoad(false,FEED.scope)">Load more</button>`:""}`};
const feedPostComposer=cat=>{FEED.category=cat;if(U.guest||!S.uid||!SB)return `<div class="card c"><p>Log in to post in ${esc(feedCategoryName(cat))}.</p><button class="full" onclick="go('login')">Log in or sign up</button></div>`;return `<div class="card"><label for="fp"><b>Post to ${esc(feedCategoryName(cat))}</b></label><textarea id="fp" rows="2" maxlength="500" placeholder="Write a caption, or share a photo" aria-label="${esc(feedCategoryName(cat))} post caption" oninput="FEED.draft=this.value">${esc(FEED.draft)}</textarea><div class="row sp"><label class="chip" for="fimg">${ic("image",16)} Add photo</label><input id="fimg" class="hide" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose an image" onchange="feedImagePick(this)"><button onclick="feedPost()">${FEED.posting?"Posting…":"Post"}</button></div>${FEED.imagePreview?`<div class="card dk"><img class="feed-media" src="${esc(FEED.imagePreview)}" alt="Selected photo preview"><button class="o" onclick="feedClearImage()">Remove photo</button></div>`:""}</div>`};
const feedSectionBlock=cat=>`${feedPostComposer(cat)}${feedScopeBlock("category:"+cat,feedCategoryName(cat))}`;
const feedHomeTimeline=()=>!S.uid||U.guest?`<div class="card c"><p>Log in to see community posts.</p></div>`:`<div class="card">${feedPostComposer("feed")}</div>${feedScopeBlock("all","Community posts",20)}`;
const feedProfileBlock=()=>!S.uid||U.guest?`<div class="card c"><p>Log in to view your shared posts.</p></div>`:feedScopeBlock("author:"+S.uid,"My posts",50);
const feedStateBlock=state=>!S.uid||U.guest?`<div class="card c"><p>Log in to see posts from ${esc(state)} members.</p></div>`:feedScopeBlock("state:"+state,`Posts from ${state}`,20);
const feedMemberOpen=async id=>{if(guestStop())return;if(id==S.uid)return go("profile");MEMBER_VIEW.id=id;MEMBER_VIEW.profile=null;MEMBER_VIEW.busy=true;MEMBER_VIEW.err="";MEMBER_VIEW.back=U.v;go("memberprofile");const r=await SB.from("profiles").select("id,username,state,current_state,bio,interests,pts,avatar_path").eq("id",id).maybeSingle();MEMBER_VIEW.busy=false;if(r.error)MEMBER_VIEW.err=feedErr(r.error);else MEMBER_VIEW.profile=r.data;R()};
const feedMemberByName=async name=>{if(guestStop())return;if(!SB)return notice("Log in to view member profiles.");const r=await SB.from("profiles").select("id").eq("username",name).maybeSingle();if(r.error||!r.data)return notice("That profile is not available under the community safety settings.");feedMemberOpen(r.data.id)};
VIEWS.memberprofile=()=>{const p=MEMBER_VIEW.profile;if(MEMBER_VIEW.busy)return `<button class="o" onclick="go('${MEMBER_VIEW.back||"home"}')">← Back</button><p class="c">Loading profile…</p>`;if(!p)return `<button class="o" onclick="go('${MEMBER_VIEW.back||"home"}')">← Back</button><div class="card c"><p>${esc(MEMBER_VIEW.err||"This profile is unavailable.")}</p></div>`;return `<button class="o" onclick="go('${MEMBER_VIEW.back||"home"}')">← Back</button><div class="card dk c">${photoHtml(p.avatar_path,80)}<h2>${esc(p.username)}</h2><p>${esc(p.state||"State not added")}${p.current_state?` · Living in ${esc(p.current_state)}`:""}</p><p>${esc(p.bio||"No bio added.")}</p>${p.interests&&p.interests.length?`<div class="row jc">${p.interests.map(x=>`<span class="tag">${esc(x)}</span>`).join("")}</div>`:""}</div>${feedScopeBlock("author:"+p.id,`${p.username}'s posts`,50)}`};

// ---- private member photo upload ----
const feedImagePick=inp=>{
  const f=inp&&inp.files&&inp.files[0];if(!f)return;
  if(!["image/jpeg","image/png","image/webp"].includes(f.type)){FEED.err="Choose a JPG, PNG, or WebP image.";inp.value="";return R()}
  if(f.size>5*1024*1024){FEED.err="Images must be 5 MB or smaller.";inp.value="";return R()}
  if(FEED.imagePreview)URL.revokeObjectURL(FEED.imagePreview);
  FEED.image=f;FEED.imagePreview=URL.createObjectURL(f);FEED.err="";R()};
const feedClearImage=()=>{if(FEED.imagePreview)URL.revokeObjectURL(FEED.imagePreview);FEED.image=null;FEED.imagePreview="";R()};
const feedHydrateImages=()=>{
  if(!SB||!S.uid)return;
  document.querySelectorAll("img[data-media-path]").forEach(img=>{
    const path=img.getAttribute("data-media-path");if(!path)return;
    if(FEED_MEDIA_URLS.has(path)){img.src=FEED_MEDIA_URLS.get(path);return}
    if(FEED_MEDIA_LOADING.has(path))return;
    FEED_MEDIA_LOADING.add(path);
    SB.storage.from("community-media").download(path).then(({data,error})=>{
      if(error||!data)return;
      const url=URL.createObjectURL(data);FEED_MEDIA_URLS.set(path,url);
      document.querySelectorAll("img[data-media-path]").forEach(node=>{if(node.getAttribute("data-media-path")==path)node.src=url});
    }).catch(()=>{}).finally(()=>FEED_MEDIA_LOADING.delete(path));
  })};
const feedImageHtml=p=>p.image_path?`<img class="feed-media" data-media-path="${esc(p.image_path)}" alt="Photo shared by ${esc((p.author&&p.author.username)||"Member")}" loading="lazy">`:"";
const feedCategoryName=k=>(FEED_CATS.find(x=>x[0]==k)||FEED_CATS[0])[1];

// ---- write a post ----
const feedPost=async()=>{
  if(guestStop())return;
  const t=FEED.draft.trim(),file=FEED.image;
  if(!t&&!file){FEED.err="Write a caption or choose an image first.";return R()}
  if(t.length>500){FEED.err="Captions can be at most 500 characters.";return R()}
  if(t&&feedPrivate(t)){FEED.err="Please don't share phone numbers or email addresses.";return R()}
  if(FEED.posting)return;FEED.posting=true;FEED.err="";const category=FEED.category,scopeAtPost=FEED.scope;R();
  let path=null;
  if(file){
    const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[file.type];
    path=`${S.uid}/${Date.now()}-${Math.random().toString(36).slice(2,10)}.${ext}`;
    const up=await SB.storage.from("community-media").upload(path,file,{contentType:file.type,upsert:false});
    if(up.error){FEED.posting=false;FEED.err=feedErr(up.error);return R()}
  }
  const r=await SB.from("posts").insert({body:t,state:S.state||null,category,image_path:path}).select("id,body,state,category,image_path,created_at,author_id").single();
  if(r.error){if(path)await SB.storage.from("community-media").remove([path]);FEED.posting=false;FEED.err=feedErr(r.error);return R()}
  FEED.posting=false;FEED.draft="";FEED.err="";if(scopeAtPost=="all"||scopeAtPost=="category:"+category||scopeAtPost=="author:"+S.uid)FEED.posts.unshift({...r.data,author:{username:S.user},likes:[{count:0}],comments:[{count:0}]});
  FEED.image=null;if(FEED.imagePreview)URL.revokeObjectURL(FEED.imagePreview);FEED.imagePreview="";R()};

// ---- publish section actions as posts in the shared feed ----
const feedQuickPost=async(category,body,file=null)=>{
  if(guestStop())return false;
  const t=String(body||"").trim();if(!t&&!file)return false;
  if(t.length>500){FEED.err="Posts can be at most 500 characters.";R();return false}
  if(feedPrivate(t)){FEED.err="Please don't post phone numbers or email addresses.";R();return false}
  let path=null;
  if(file){const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[file.type];if(!ext||file.size>5*1024*1024){FEED.err="Choose a JPG, PNG, or WebP image up to 5 MB.";R();return false}path=`${S.uid}/${Date.now()}-${Math.random().toString(36).slice(2,10)}.${ext}`;const up=await SB.storage.from("community-media").upload(path,file,{contentType:file.type,upsert:false});if(up.error){FEED.err=feedErr(up.error);R();return false}}
  const r=await SB.from("posts").insert({body:t,state:S.state||null,category,image_path:path}).select("id,body,state,category,image_path,created_at,author_id").single();
  if(r.error){if(path)await SB.storage.from("community-media").remove([path]);FEED.err=feedErr(r.error);R();return false}
  FEED.err="";FEED.request++;FEED.busy=false;FEED.loaded=false;
  if(FEED.scope=="all"||FEED.scope=="category:"+category)feedLoad(true,FEED.scope);
  if(U.v=="home"||U.v=="community"||U.v=="events"||U.v=="statepage"||U.v=="profile")R();
  return true};

// ---- likes ----
const feedLike=async id=>{
  if(guestStop())return;
  const p=FEED.posts.find(x=>x.id==id);if(!p||FEED.lk[id])return;
  FEED.lk[id]=1;const was=!!FEED.liked[id],n=fcnt(p,"likes");
  FEED.liked[id]=was?0:1;p.likes=[{count:Math.max(0,n+(was?-1:1))}];R();
  const r=was?await SB.from("likes").delete().eq("post_id",id).eq("user_id",S.uid):await SB.from("likes").insert({post_id:id});
  delete FEED.lk[id];
  if(r.error){FEED.liked[id]=was?1:0;p.likes=[{count:n}];FEED.err=feedErr(r.error)}
  R()};

// ---- comments ----
const feedOpen=async id=>{
  FEED.open[id]=!FEED.open[id];R();
  if(FEED.open[id]&&!FEED.cm[id]){
    const r=await SB.from("comments").select("id,body,created_at,author_id,author:profiles!author_id(username)").eq("post_id",id).order("created_at",{ascending:true}).limit(100);
    if(r.error)FEED.err=feedErr(r.error);FEED.cm[id]=r.error?[]:r.data;R()}};
const feedComment=async id=>{
  if(guestStop())return;
  const t=(FEED.cd[id]||"").trim();
  if(!t)return;
  if(t.length>200){FEED.err="Comments can be at most 200 characters.";return R()}
  if(feedPrivate(t)){FEED.err="Please don't share phone numbers or email addresses.";return R()}
  const r=await SB.from("comments").insert({post_id:id,body:t}).select("id,body,created_at,author_id").single();
  if(r.error){FEED.err=feedErr(r.error);return R()}
  FEED.err="";FEED.cd[id]="";(FEED.cm[id]=FEED.cm[id]||[]).push({...r.data,author:{username:S.user}});
  const p=FEED.posts.find(x=>x.id==id);if(p)p.comments=[{count:fcnt(p,"comments")+1}];R()};

// ---- delete ----
const feedDelAsk=(kind,id,pid)=>openModal(`<h3>Delete this ${kind}?</h3><p>This cannot be undone.</p><button class="full" onclick="feedDel('${kind}','${id}','${pid||""}')">Delete</button><button class="o full" onclick="closeModal()">Cancel</button>`);
const feedDel=async(kind,id,pid)=>{
  const target=kind=="post"?FEED.posts.find(x=>x.id==id):null;
  const r=await SB.from(kind=="post"?"posts":"comments").delete().eq("id",id);
  if(r.error)return notice(feedErr(r.error));
  if(kind=="post"){FEED.posts=FEED.posts.filter(x=>x.id!=id);if(target&&target.image_path)await SB.storage.from("community-media").remove([target.image_path])}
  else{FEED.cm[pid]=(FEED.cm[pid]||[]).filter(x=>x.id!=id);const p=FEED.posts.find(x=>x.id==pid);if(p)p.comments=[{count:Math.max(0,fcnt(p,"comments")-1)}]}
  closeModal()};

// ---- report ----
const feedReportAsk=(kind,id)=>{if(guestStop())return;
  openModal(`<h3>Report this ${kind}</h3><label for="rr"><b>Reason</b></label><select id="rr">${REASONS.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join("")}</select><label for="rd"><b>Details (optional)</b></label><textarea id="rd" rows="3" maxlength="500"></textarea><div class="err" id="re" role="alert"></div><button class="full" onclick="feedReport('${kind}','${id}')">Send report</button><button class="o full" onclick="closeModal()">Cancel</button>`)};
const feedReport=async(kind,id)=>{
  const row={reason:$("#rr").value,details:$("#rd").value.trim()||null};row[kind=="post"?"post_id":"comment_id"]=id;
  const r=await SB.from("reports").insert(row);
  if(r.error){const e=$("#re");if(e)e.textContent=feedErr(r.error);return}
  notice("Thank you. Your report was saved.")};

// ---- block / unblock ----
const feedBlockAsk=id=>{if(guestStop())return;
  const p=FEED.posts.find(x=>x.author_id==id),n=esc((p&&p.author&&p.author.username)||"this member");
  openModal(`<h3>Block ${n}?</h3><p>You will no longer see each other's posts or comments. You can unblock later under "Blocked people".</p><button class="full" onclick="feedBlock('${id}')">Block</button><button class="o full" onclick="closeModal()">Cancel</button>`)};
const feedBlock=async id=>{
  const r=await SB.from("blocks").insert({blocked_id:id});
  if(r.error)return notice(feedErr(r.error));
  FEED.posts=FEED.posts.filter(x=>x.author_id!=id);Object.keys(FEED.cm).forEach(k=>{FEED.cm[k]=(FEED.cm[k]||[]).filter(x=>x.author_id!=id)});
  notice("Blocked.")};
const feedBlocksOpen=async()=>{
  if(guestStop())return;
  const r=await SB.from("blocks").select("blocked_id,blocked:profiles!blocked_id(username)");
  if(r.error)return notice(feedErr(r.error));
  openModal(`<h3>Blocked people</h3>${r.data.length?r.data.map(x=>`<div class="row sp" style="margin:6px 0"><span>${esc((x.blocked&&x.blocked.username)||"Member")}</span><button class="o" onclick="feedUnblock('${x.blocked_id}')">Unblock</button></div>`).join(""):"<p>You have not blocked anyone.</p>"}<button class="full" onclick="closeModal()">Close</button>`)};
const feedUnblock=async id=>{
  const r=await SB.from("blocks").delete().eq("blocked_id",id).eq("blocker_id",S.uid);
  if(r.error)return notice(feedErr(r.error));
  FEED.loaded=false;FEED.busy=false;feedBlocksOpen();feedLoad(true)};

// ---- screens ----
const feedComments=p=>{const l=FEED.cm[p.id];
  return `<div class="cmts">${!l?"<small>Loading…</small>":l.length?l.map(x=>`<p style="margin:6px 0"><b>${esc((x.author&&x.author.username)||"Member")}</b> <small>${feedWhen(x.created_at)}</small><br>${esc(x.body)}<br>${x.author_id==S.uid?`<a href="#" class="lnk" onclick="feedDelAsk('comment','${x.id}','${p.id}');return false">Delete</a>`:`<a href="#" class="lnk" onclick="feedReportAsk('comment','${x.id}');return false">Report</a>`}</p>`).join(""):"<small>No comments yet.</small>"}
<div class="row"><input id="fc-${p.id}" maxlength="200" placeholder="Write a comment" aria-label="Comment" value="${esc(FEED.cd[p.id]||"")}" oninput="FEED.cd['${p.id}']=this.value" onkeydown="if(event.key=='Enter')feedComment('${p.id}')" style="flex:1"><button onclick="feedComment('${p.id}')">Send</button></div></div>`};
const feedCard=p=>{const mine=p.author_id==S.uid,on=FEED.liked[p.id];
  return `<div class="card"><div class="row sp"><b><a href="#" class="lnk" onclick="feedMemberOpen('${p.author_id}');return false">${esc((p.author&&p.author.username)||"Member")}</a></b><small><span class="tag">${esc(feedCategoryName(p.category))}</span> · ${esc(p.state||"")}${p.state?" · ":""}${feedWhen(p.created_at)}</small></div>
${p.body?`<p class="fbody">${esc(p.body)}</p>`:""}${feedImageHtml(p)}
<div class="row"><button class="o" aria-label="Like" aria-pressed="${!!on}" onclick="feedLike('${p.id}')">${on?ic("heart",17,true):ic("heart",17)} ${fcnt(p,"likes")}</button><button class="o" aria-label="Comments" onclick="feedOpen('${p.id}')">${ic("comment",17)} ${fcnt(p,"comments")}</button>${mine?`<button class="o" onclick="feedDelAsk('post','${p.id}')">Delete</button>`:`<button class="o" onclick="feedReportAsk('post','${p.id}')">Report</button><button class="o" onclick="feedBlockAsk('${p.author_id}')">Block</button>`}</div>
${FEED.open[p.id]?feedComments(p):""}</div>`};
const feedTab=()=>{
  if(U.guest||!S.uid||!SB)return `<div class="card c"><div class="bigic">${ic("chat",40)}</div><h3>Community feed</h3><p>Log in to read and share posts.</p><button class="full" onclick="go('login')">Log in or sign up</button></div>`;
  feedEnsure("all");
  const f=FEED.filter;
  return `<div class="card dk"><b>${ic("chat",18)} Community feed</b><p>Share with people in your age group. Be kind. Never share your address, phone number, email or bank details.</p></div>
<div class="card"><label for="fp"><b>Share a post or photo</b></label><textarea id="fp" rows="3" maxlength="500" placeholder="Write a caption (optional if you add a photo)" aria-label="Post caption" oninput="FEED.draft=this.value;feedCount()">${esc(FEED.draft)}</textarea><div class="row sp"><small id="fcnt">${FEED.draft.length}/500</small><select aria-label="Post category" onchange="FEED.category=this.value">${FEED_CATS.map(x=>`<option value="${x[0]}" ${FEED.category==x[0]?"selected":""}>${x[1]}</option>`).join("")}</select></div><div class="row sp"><label class="chip" for="fimg">${ic("image",16)} Add photo</label><input id="fimg" class="hide" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose an image" onchange="feedImagePick(this)"><button onclick="feedPost()">${FEED.posting?"Posting…":"Post"}</button></div>${FEED.imagePreview?`<div class="card dk"><img class="feed-media" src="${esc(FEED.imagePreview)}" alt="Selected photo preview"><button class="o" onclick="feedClearImage()">Remove photo</button></div>`:""}</div>
<div class="row" style="margin:6px 0">${[["All","All states"],["Mine","My state"]].map(x=>`<span class="chip" style="${f==x[0]?"outline:2px solid var(--m)":""}" onclick="feedFilter('${x[0]}')">${x[1]}</span>`).join("")}<span class="chip" onclick="feedFilter(FEED.filter)">${ic("refresh",15)} Refresh</span><span class="chip" onclick="feedBlocksOpen()">Blocked people</span></div>
${FEED.err?`<div class="err" role="alert">${esc(FEED.err)}</div>`:""}
${FEED.posts.map(feedCard).join("")||(FEED.busy?`<p class="c">Loading…</p>`:`<p class="c">No posts yet. Be the first to share.</p>`)}
${FEED.more&&FEED.posts.length?`<button class="o full" onclick="feedLoad(false)">Load more</button>`:""}`};