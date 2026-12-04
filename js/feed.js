/* ===== COMMUNITY FEED: shared posts, likes, comments, reports and blocks (Supabase) =====
   Who can see what is decided by the security rules in the database, not by this file. */
const FEED_PAGE=20;
const FEED={posts:[],liked:{},lk:{},open:{},cm:{},cd:{},more:true,loaded:false,busy:false,err:"",draft:"",filter:"All"};
const REASONS=[["harassment","Harassment"],["spam","Spam"],["threats","Threats"],["impersonation","Impersonation"],["inappropriate","Inappropriate content"],["other","Something else"]];
const feedReset=()=>Object.assign(FEED,{posts:[],liked:{},lk:{},open:{},cm:{},cd:{},more:true,loaded:false,busy:false,err:"",draft:""});

// ---- helpers ----
const fcnt=(p,k)=>(p[k]&&p[k][0]&&p[k][0].count)||0;
const ago=t=>{const s=Math.max(0,(Date.now()-new Date(t))/1000);return s<60?"just now":s<3600?Math.floor(s/60)+" min ago":s<86400?Math.floor(s/3600)+" h ago":new Date(t).toLocaleDateString(undefined,{day:"numeric",month:"short"})};
const feedErr=e=>{const m=((e&&e.message)||"").toLowerCase(),c=e&&e.code;
  if(c=="42501"||m.includes("row-level security")||m.includes("permission denied"))return "You can't do that right now. Your account may be suspended, or you need to log in again.";
  if(m.includes("jwt")||m.includes("expired"))return "Your session ended. Please log in again.";
  if(m.includes("fetch")||m.includes("network"))return "No internet connection. Try again.";
  return "Something went wrong. Try again."};
// Basic safety check on screen (the real protection is reports and moderation)
const feedPrivate=t=>/(\+?\d[\s().-]?){10,}/.test(t)||/[^\s@]+@[^\s@]+\.[^\s@]+/.test(t);
const feedCount=()=>{const e=$("#fcnt");if(e)e.textContent=FEED.draft.length+"/500"};
const feedShow=()=>{if(U.v=="community"&&U.ct=="Feed")R()};

// ---- load posts ----
const feedLoad=async reset=>{
  if(!SB||FEED.busy)return;
  FEED.busy=true;if(reset){FEED.posts=[];FEED.more=true;FEED.liked={}}
  try{
    let q=SB.from("posts").select("id,body,state,created_at,author_id,author:profiles!author_id(username),likes(count),comments(count)").order("created_at",{ascending:false}).limit(FEED_PAGE+1);
    if(FEED.filter=="Mine"&&S.state)q=q.eq("state",S.state);
    const last=FEED.posts[FEED.posts.length-1];if(!reset&&last)q=q.lt("created_at",last.created_at);
    const r=await q;if(r.error)throw r.error;
    FEED.more=r.data.length>FEED_PAGE;const page=r.data.slice(0,FEED_PAGE);
    if(page.length){const l=await SB.from("likes").select("post_id").eq("user_id",S.uid).in("post_id",page.map(p=>p.id));(l.data||[]).forEach(x=>FEED.liked[x.post_id]=1)}
    FEED.posts=FEED.posts.concat(page);FEED.err="";
  }catch(e){FEED.err=feedErr(e)}
  FEED.loaded=true;FEED.busy=false;feedShow()};
const feedFilter=f=>{FEED.filter=f;FEED.loaded=false;FEED.busy=false;feedLoad(true)};

// ---- write a post ----
const feedPost=async()=>{
  if(guestStop())return;
  const t=FEED.draft.trim();
  if(!t){FEED.err="Write something first.";return R()}
  if(t.length>500){FEED.err="Posts can be at most 500 characters.";return R()}
  if(feedPrivate(t)){FEED.err="Please don't share phone numbers or email addresses.";return R()}
  if(FEED.busy)return;FEED.busy=true;
  const r=await SB.from("posts").insert({body:t,state:S.state||null}).select("id,body,state,created_at,author_id").single();
  FEED.busy=false;
  if(r.error){FEED.err=feedErr(r.error);return R()}
  FEED.draft="";FEED.err="";FEED.posts.unshift({...r.data,author:{username:S.user},likes:[{count:0}],comments:[{count:0}]});R()};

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
  const r=await SB.from(kind=="post"?"posts":"comments").delete().eq("id",id);
  if(r.error)return notice(feedErr(r.error));
  if(kind=="post")FEED.posts=FEED.posts.filter(x=>x.id!=id);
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
<<<<<<< HEAD
  return `<div class="cmts">${!l?"<small>Loading…</small>":l.length?l.map(x=>`<p style="margin:6px 0"><b>${esc((x.author&&x.author.username)||"Member")}</b> <small>${ago(x.created_at)}</small><br>${esc(x.body)}<br>${x.author_id==S.uid?`<a href="#" class="lnk" onclick="feedDelAsk('comment','${x.id}','${p.id}');return false">Delete</a>`:`<a href="#" class="lnk" onclick="feedReportAsk('comment','${x.id}');return false">Report</a>`}</p>`).join(""):"<small>No comments yet.</small>"}
<div class="row"><input id="fc-${p.id}" maxlength="200" placeholder="Write a comment" aria-label="Comment" value="${esc(FEED.cd[p.id]||"")}" oninput="FEED.cd['${p.id}']=this.value" onkeydown="if(event.key=='Enter')feedComment('${p.id}')" style="flex:1"><button onclick="feedComment('${p.id}')">Send</button></div></div>`};
const feedCard=p=>{const mine=p.author_id==S.uid,on=FEED.liked[p.id];
  return `<div class="card"><div class="row sp"><b>${esc((p.author&&p.author.username)||"Member")}</b><small>${esc(p.state||"")}${p.state?" · ":""}${ago(p.created_at)}</small></div>
<p class="fbody">${esc(p.body)}</p>
<div class="row"><button class="o" aria-label="Like" aria-pressed="${!!on}" onclick="feedLike('${p.id}')">${on?ic("heart",17,true):ic("heart",17)} ${fcnt(p,"likes")}</button><button class="o" aria-label="Comments" onclick="feedOpen('${p.id}')">${ic("comment",17)} ${fcnt(p,"comments")}</button>${mine?`<button class="o" onclick="feedDelAsk('post','${p.id}')">Delete</button>`:`<button class="o" onclick="feedReportAsk('post','${p.id}')">Report</button><button class="o" onclick="feedBlockAsk('${p.author_id}')">Block</button>`}</div>
${FEED.open[p.id]?feedComments(p):""}</div>`};
const feedTab=()=>{
  if(U.guest||!S.uid||!SB)return `<div class="card c"><div class="bigic">${ic("chat",40)}</div><h3>Community feed</h3><p>Log in to read and share posts.</p><button class="full" onclick="go('login')">Log in or sign up</button></div>`;
  if(!FEED.loaded&&!FEED.busy)feedLoad(true);
  const f=FEED.filter;
  return `<div class="card dk"><b>${ic("chat",18)} Community feed</b><p>Share with people in your age group. Be kind. Never share your address, phone number, email or bank details.</p></div>
<div class="card"><label for="fp"><b>Share something</b></label><textarea id="fp" rows="3" maxlength="500" placeholder="What is on your mind?" aria-label="New post" oninput="FEED.draft=this.value;feedCount()">${esc(FEED.draft)}</textarea><div class="row sp"><small id="fcnt">${FEED.draft.length}/500</small><button onclick="feedPost()">Post</button></div></div>
<div class="row" style="margin:6px 0">${[["All","All states"],["Mine","My state"]].map(x=>`<span class="chip" style="${f==x[0]?"outline:2px solid var(--m)":""}" onclick="feedFilter('${x[0]}')">${x[1]}</span>`).join("")}<span class="chip" onclick="feedFilter(FEED.filter)">${ic("refresh",15)} Refresh</span><span class="chip" onclick="feedBlocksOpen()">Blocked people</span></div>
=======
  return `<div style="margin-top:10px;border-top:1px solid #dde;padding-top:8px">${!l?"<small>Loading…</small>":l.length?l.map(x=>`<p style="margin:6px 0"><b>${esc((x.author&&x.author.username)||"Member")}</b> <small>${ago(x.created_at)}</small><br>${esc(x.body)}<br>${x.author_id==S.uid?`<a href="#" style="font-size:12px" onclick="feedDelAsk('comment','${x.id}','${p.id}');return false">Delete</a>`:`<a href="#" style="font-size:12px" onclick="feedReportAsk('comment','${x.id}');return false">Report</a>`}</p>`).join(""):"<small>No comments yet.</small>"}
<div class="row"><input id="fc-${p.id}" maxlength="200" placeholder="Write a comment" aria-label="Comment" value="${esc(FEED.cd[p.id]||"")}" oninput="FEED.cd['${p.id}']=this.value" onkeydown="if(event.key=='Enter')feedComment('${p.id}')" style="flex:1"><button onclick="feedComment('${p.id}')">Send</button></div></div>`};
const feedCard=p=>{const mine=p.author_id==S.uid,on=FEED.liked[p.id];
  return `<div class="card"><div class="row sp"><b>${esc((p.author&&p.author.username)||"Member")}</b><small>${esc(p.state||"")}${p.state?" · ":""}${ago(p.created_at)}</small></div>
<p style="white-space:pre-wrap;margin:8px 0">${esc(p.body)}</p>
<div class="row"><button class="o" aria-label="Like" aria-pressed="${!!on}" onclick="feedLike('${p.id}')">${on?"♥":"♡"} ${fcnt(p,"likes")}</button><button class="o" aria-label="Comments" onclick="feedOpen('${p.id}')">💬 ${fcnt(p,"comments")}</button>${mine?`<button class="o" onclick="feedDelAsk('post','${p.id}')">Delete</button>`:`<button class="o" onclick="feedReportAsk('post','${p.id}')">Report</button><button class="o" onclick="feedBlockAsk('${p.author_id}')">Block</button>`}</div>
${FEED.open[p.id]?feedComments(p):""}</div>`};
const feedTab=()=>{
  if(U.guest||!S.uid||!SB)return `<div class="card c"><div style="font-size:40px">💬</div><h3>Community feed</h3><p>Log in to read and share posts.</p><button class="full" onclick="go('login')">Log in or sign up</button></div>`;
  if(!FEED.loaded&&!FEED.busy)feedLoad(true);
  const f=FEED.filter;
  return `<div class="card dk"><b>💬 Community feed</b><p>Share with people in your age group. Be kind. Never share your address, phone number, email or bank details.</p></div>
<div class="card"><label for="fp"><b>Share something</b></label><textarea id="fp" rows="3" maxlength="500" placeholder="What is on your mind?" aria-label="New post" oninput="FEED.draft=this.value;feedCount()">${esc(FEED.draft)}</textarea><div class="row sp"><small id="fcnt">${FEED.draft.length}/500</small><button onclick="feedPost()">Post</button></div></div>
<div class="row" style="margin:6px 0">${[["All","All states"],["Mine","My state"]].map(x=>`<span class="chip" style="${f==x[0]?"outline:2px solid var(--m)":""}" onclick="feedFilter('${x[0]}')">${x[1]}</span>`).join("")}<span class="chip" onclick="feedFilter(FEED.filter)">↻ Refresh</span><span class="chip" onclick="feedBlocksOpen()">Blocked people</span></div>
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
${FEED.err?`<div class="err" role="alert">${esc(FEED.err)}</div>`:""}
${FEED.posts.map(feedCard).join("")||(FEED.busy?`<p class="c">Loading…</p>`:`<p class="c">No posts yet. Be the first to share.</p>`)}
${FEED.more&&FEED.posts.length?`<button class="o full" onclick="feedLoad(false)">Load more</button>`:""}`};