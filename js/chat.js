/* ===== PRIVATE CHAT: matched chats, friends and real-time messages (Supabase) =====
   Age groups, blocks, who may message whom and the matching date are all enforced by the database. */
const CH={convs:[],fr:[],unread:{},msgs:{},cur:null,loaded:false,busy:false,err:"",tab:"Chats",res:null,q:"",draft:"",menu:false,matchAt:null,sub:null};
const chReset=()=>{try{if(CH.sub&&SB)SB.removeChannel(CH.sub)}catch(e){}
  Object.assign(CH,{convs:[],fr:[],unread:{},msgs:{},cur:null,loaded:false,busy:false,err:"",tab:"Chats",res:null,q:"",draft:"",menu:false,sub:null})};

// ---- helpers ----
const chIdle=()=>!(document.activeElement&&document.activeElement.id=="mi");
const chName=o=>(o&&o.p&&o.p.username)||"Member";
const chOther=c=>c.user_a==S.uid?{id:c.user_b,p:c.b}:{id:c.user_a,p:c.a};
const chOid=f=>f.requester_id==S.uid?f.addressee_id:f.requester_id;
const chWho=f=>(f.requester_id==S.uid?f.addressee:f.requester);
const chTime=t=>new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
const chMsg=e=>{const m=(e&&e.message)||"";
  if(/matching has not opened|already have 2|add your gender|cannot add|already friends|only add people|friend limit|request not found|not available|slow down|bad conversation|log in again/i.test(m))return m;
  if(/row-level security|permission denied/i.test(m)||(e&&e.code=="42501"))return "You can't do that right now. The chat may be closed, or an account may be restricted.";
  if(/jwt|expired/i.test(m))return "Your session ended. Please log in again.";
  if(/fetch|network/i.test(m))return "No internet connection. Try again.";
  return "Something went wrong. Try again."};
const chDays=()=>Math.max(1,Math.ceil((CH.matchAt-Date.now())/86400000));

// ---- load my chats, friends, unread counts and the matching date ----
const chLoad=async()=>{
  if(!SB||!S.uid||CH.busy)return;
  CH.busy=true;
  try{
    const me=S.uid;
    const [c,f,u,s]=await Promise.all([
      SB.from("conversations").select("id,kind,user_a,user_b,last_message_at,last_body,created_at,a:profiles!user_a(username,state),b:profiles!user_b(username,state)").is("closed_at",null).or(`user_a.eq.${me},user_b.eq.${me}`).order("last_message_at",{ascending:false,nullsFirst:false}),
      SB.from("friendships").select("id,status,requester_id,addressee_id,created_at,requester:profiles!requester_id(username),addressee:profiles!addressee_id(username)").order("created_at",{ascending:false}),
      SB.from("messages").select("conversation_id").is("read_at",null).neq("sender_id",me).limit(500),
      SB.from("app_settings").select("value").eq("key","matching_opens_at").maybeSingle()]);
    if(c.error)throw c.error;if(f.error)throw f.error;
    CH.convs=c.data;CH.fr=f.data;CH.unread={};
    (u.data||[]).forEach(x=>CH.unread[x.conversation_id]=(CH.unread[x.conversation_id]||0)+1);
    if(s.data&&s.data.value)CH.matchAt=new Date(s.data.value);
    CH.err="";chSubscribe();
  }catch(e){CH.err=chMsg(e)}
  CH.loaded=true;CH.busy=false;
  if(U.v=="chatlist"||(U.v=="chat"&&chIdle()))R()};

// ---- real-time: new messages and read marks arrive without refreshing ----
const chSubscribe=()=>{
  if(CH.sub||!SB)return;
  CH.sub=SB.channel("chat-inbox")
    .on("postgres_changes",{event:"INSERT",schema:"public",table:"messages"},p=>chOnMsg("INSERT",p.new))
    .on("postgres_changes",{event:"UPDATE",schema:"public",table:"messages"},p=>chOnMsg("UPDATE",p.new))
    .subscribe()};
const chOnMsg=(ev,m)=>{
  const l=CH.msgs[m.conversation_id];
  if(ev=="INSERT"){
    if(l&&!l.some(x=>x.id==m.id))l.push(m);
    const c=CH.convs.find(x=>x.id==m.conversation_id);
    if(c){c.last_body=m.body.slice(0,80);c.last_message_at=m.created_at}else if(!CH.busy)chLoad();
    if(m.sender_id!=S.uid){if(U.v=="chat"&&CH.cur==m.conversation_id)chRead(m.conversation_id);else CH.unread[m.conversation_id]=(CH.unread[m.conversation_id]||0)+1}
  }else{const x=l&&l.find(y=>y.id==m.id);if(x)x.read_at=m.read_at}
  if(U.v=="chat"&&CH.cur==m.conversation_id)chPaint();
  else if(U.v=="chatlist"&&chIdle()&&!(document.activeElement&&document.activeElement.id=="fq"))R()};
// Backup: if real-time is ever down, new messages still appear within a few seconds.
setInterval(()=>{if(U.v=="chat"&&CH.cur&&SB&&S.uid&&!document.hidden)chLoadMsgs(CH.cur,true)},8000);

// ---- messages in one chat ----
const chLoadMsgs=async(cid,silent)=>{
  const r=await SB.from("messages").select("id,sender_id,body,created_at,read_at").eq("conversation_id",cid).order("created_at",{ascending:false}).limit(300);
  if(r.error){if(!silent){CH.err=chMsg(r.error);R()}return}
  const nw=r.data.slice().reverse(),old=CH.msgs[cid];
  const changed=!old||old.length!=nw.length||(nw.length&&old[old.length-1].id!=nw[nw.length-1].id)||nw.some((x,i)=>old[i]&&old[i].read_at!=x.read_at);
  CH.msgs[cid]=nw;
  if(changed&&U.v=="chat"&&CH.cur==cid){if(!old)R();chPaint()}};
const chRead=cid=>{CH.unread[cid]=0;SB.rpc("mark_read",{cid})};
const chOpen=async cid=>{
  if(guestStop())return;
  CH.cur=cid;CH.draft="";CH.menu=false;CH.err="";CH.unread[cid]=0;chSubscribe();go("chat");
  await chLoadMsgs(cid);chRead(cid)};
const chBack=()=>{CH.cur=null;CH.menu=false;CH.loaded=false;go("chatlist")};
const openChat=()=>{if(guestStop())return;CH.loaded=false;CH.err="";go("chatlist")};

const chSend=async()=>{
  if(guestStop())return;
  const cid=CH.cur,t=CH.draft.trim();
  if(!cid||!t)return;
  if(typeof feedPrivate=="function"&&feedPrivate(t)){CH.err="Please don't share phone numbers or email addresses.";return R()}
  const r=await SB.from("messages").insert({conversation_id:cid,body:t}).select("id,sender_id,body,created_at,read_at").single();
  if(r.error){CH.err=chMsg(r.error);return R()}
  CH.err="";CH.draft="";
  const i=$("#mi");if(i){i.value="";i.focus()};const e=$("#cerr");if(e)e.remove();
  const l=CH.msgs[cid]=CH.msgs[cid]||[];if(!l.some(x=>x.id==r.data.id))l.push(r.data);
  const c=CH.convs.find(x=>x.id==cid);if(c){c.last_body=t.slice(0,80);c.last_message_at=r.data.created_at}
  chPaint()};

// ---- matching ----
const chMatch=async()=>{
  if(guestStop())return;
  const r=await SB.rpc("request_match");
  if(r.error)return notice(chMsg(r.error));
  if(!r.data)return notice("No one is available to match with right now. Please try again later.");
  CH.loaded=false;await chLoad();chOpen(r.data)};

// ---- friends ----
const chFind=async()=>{
  if(guestStop())return;
  const q=(($("#fq")||{}).value||"").trim();CH.q=q;
  if(q.length<2){CH.res=null;CH.err="Type at least 2 letters.";return R()}
  const r=await SB.rpc("find_people",{q});
  if(r.error){CH.err=chMsg(r.error);return R()}
  CH.err="";CH.res=r.data;R()};
const chAdd=async id=>{
  const r=await SB.rpc("friend_request",{target:id});
  if(r.error)return notice(chMsg(r.error));
  CH.res=(CH.res||[]).filter(x=>x.id!=id);CH.loaded=false;notice("Friend request sent.")};
const chRespond=async(id,ok)=>{
  const r=await SB.rpc("friend_respond",{friendship:id,accept:ok});
  if(r.error)return notice(chMsg(r.error));
  CH.loaded=false;await chLoad();if(ok&&r.data)chOpen(r.data)};
const chFriendOpen=oid=>{const c=CH.convs.find(x=>x.kind=="friend"&&(x.user_a==oid||x.user_b==oid));if(c)chOpen(c.id);else notice("This chat is not available.")};
const chRemoveAsk=id=>{const f=CH.fr.find(x=>chOid(x)==id),n=esc(f?((chWho(f)||{}).username||"this person"):"this person");
  CH.menu=false;openModal(`<h3>Remove ${n}?</h3><p>You will no longer be friends, and the chat will close. The history is kept for safety reviews.</p><button class="full" onclick="chRemove('${id}')">Remove</button><button class="o full" onclick="closeModal()">Cancel</button>`)};
const chRemove=async id=>{
  const r=await SB.rpc("friend_remove",{other:id});
  if(r.error)return notice(chMsg(r.error));
  CH.cur=null;closeModal();CH.loaded=false;await chLoad();go("chatlist")};

// ---- block, report, end chat (from inside a chat) ----
const chCur=()=>CH.convs.find(x=>x.id==CH.cur);
const chBlockAsk=()=>{const c=chCur();if(!c)return;CH.menu=false;
  openModal(`<h3>Block ${esc(chName(chOther(c)))}?</h3><p>You will no longer be able to message each other, and the chat will close.</p><button class="full" onclick="chBlock()">Block</button><button class="o full" onclick="closeModal()">Cancel</button>`)};
const chBlock=async()=>{
  const c=chCur();if(!c)return;
  const r=await SB.rpc("block_user",{target:chOther(c).id});
  if(r.error)return notice(chMsg(r.error));
  CH.cur=null;closeModal();CH.loaded=false;await chLoad();go("chatlist")};
const chEndAsk=()=>{CH.menu=false;openModal(`<h3>End this chat?</h3><p>This frees one of your 2 chat spaces. Nobody can send more messages.</p><button class="full" onclick="chEnd()">End chat</button><button class="o full" onclick="closeModal()">Cancel</button>`)};
const chEnd=async()=>{
  const r=await SB.rpc("end_chat",{cid:CH.cur});
  if(r.error)return notice(chMsg(r.error));
  CH.cur=null;closeModal();CH.loaded=false;await chLoad();go("chatlist")};
const chReportAsk=()=>{CH.menu=false;
  openModal(`<h3>Report this chat</h3><label for="rr"><b>Reason</b></label><select id="rr">${REASONS.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join("")}</select><label for="rd"><b>Details or evidence (optional)</b></label><textarea id="rd" rows="3" maxlength="500"></textarea><div class="err" id="re" role="alert"></div><button class="full" onclick="chReport()">Send report</button><button class="o full" onclick="closeModal()">Cancel</button>`)};
const chReport=async()=>{
  const c=chCur();if(!c)return;
  const r=await SB.from("reports").insert({conversation_id:c.id,reported_user_id:chOther(c).id,reason:$("#rr").value,details:$("#rd").value.trim()||null});
  if(r.error){const e=$("#re");if(e)e.textContent=chMsg(r.error);return}
  notice("Thank you. Your report was saved. An administrator can review this conversation.")};

// ---- screens ----
const chBub=m=>{const me=m.sender_id==S.uid;
  return `<div class="row" style="${me?"flex-direction:row-reverse":""}"><div class="bub ${me?"me":""}">${esc(m.body)}<br><small>${chTime(m.created_at)}${me?(m.read_at?" ✓✓ Read":" ✓ Delivered"):""}</small></div></div>`};
<<<<<<< HEAD
const chBubs=cid=>{const m=CH.msgs[cid];return m?(m.length?m.map(chBub).join(""):`<p class="c demo">No messages yet. Say hi!</p>`):`<p class="c">Loading…</p>`};
=======
const chBubs=cid=>{const m=CH.msgs[cid];return m?(m.length?m.map(chBub).join(""):`<p class="c demo">No messages yet. Say hi 👋</p>`):`<p class="c">Loading…</p>`};
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
const chPaint=()=>{const e=$("#cmsgs");if(!e)return;e.innerHTML=chBubs(CH.cur);e.scrollTop=e.scrollHeight};

VIEWS.chat=()=>{
  const c=chCur();
  if(!c)return `<button class="o" onclick="chBack()">← Chats</button><p class="c">${CH.busy||!CH.loaded?"Loading…":"This chat is no longer available."}</p>`;
  if(!CH.loaded&&!CH.busy)chLoad();
  const o=chOther(c);
  return `<div class="row sp lb"><div class="row"><button class="o" aria-label="Back" onclick="chBack()">←</button><div><b>${esc(chName(o))}</b><br><small>${esc((o.p&&o.p.state)||"")} · ${c.kind=="matched"?"Matched chat":"Friend"}</small></div></div><button class="o" aria-label="Menu" onclick="CH.menu=!CH.menu;R()">⋮</button></div>
${CH.menu?`<div class="card"><div class="row"><button class="o" onclick="chReportAsk()">Report</button><button class="o" onclick="chBlockAsk()">Block</button>${c.kind=="friend"?`<button class="o" onclick="chRemoveAsk('${o.id}')">Remove friend</button>`:`<button class="o" onclick="chEndAsk()">End chat</button>`}</div></div>`:""}
<p class="demo c">Conversations may be reviewed by administrators to prevent fraud and abuse. Never share your address, phone number or bank details.</p>
${CH.err?`<div class="err" id="cerr" role="alert">${esc(CH.err)}</div>`:""}
<div id="cmsgs" style="max-height:52vh;overflow-y:auto">${chBubs(c.id)}</div>
<<<<<<< HEAD
<div class="row msgbar"><input id="mi" maxlength="1000" placeholder="Type a message" aria-label="Message" value="${esc(CH.draft)}" oninput="CH.draft=this.value" onkeydown="if(event.key=='Enter')chSend()"><button aria-label="Send" onclick="chSend()">${ic("send",18)}</button></div>`};

const chRow=c=>{const o=chOther(c),u=CH.unread[c.id]||0;
  return `<div class="row sp" style="padding:8px 0;border-top:1px solid rgba(255,255,255,.14)"><div><b>${esc(chName(o))}</b>${u?` <span class="tag" style="background:#d62839;color:#fff">${u} new</span>`:""}<br><small>${esc(c.last_body||"No messages yet")}</small></div><button onclick="chOpen('${c.id}')">Open</button></div>`};
const chMatchBox=()=>{
  const mc=CH.convs.filter(c=>c.kind=="matched"),open=!CH.matchAt||Date.now()>=CH.matchAt;
  return `<div class="card"><b>${ic("giving",17)} Matched chats (${mc.length}/2)</b><p class="demo">You are matched with someone of the opposite gender in your age group.</p>${mc.map(chRow).join("")}${mc.length<2?(open?`<button class="full" onclick="chMatch()">Find me a match</button>`:`<div class="card dk c" style="margin:6px 0"><b>Matching opens in ${chDays()} day${chDays()==1?"":"s"}</b><br><small>It opens on ${CH.matchAt.toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"})}. Friends chat is open now.</small></div>`):""}</div>`};
const chFriends=()=>{
  const me=S.uid,inc=CH.fr.filter(f=>f.status=="pending"&&f.addressee_id==me),out=CH.fr.filter(f=>f.status=="pending"&&f.requester_id==me),ok=CH.fr.filter(f=>f.status=="accepted");
  const none=t=>`<p class="demo">${t}</p>`,line="padding:8px 0;border-top:1px solid rgba(255,255,255,.14)";
  return `<div class="card"><b>Requests for you (${inc.length})</b>${inc.map(f=>`<div class="row sp" style="${line}"><b>${esc((f.requester&&f.requester.username)||"Member")}</b><span class="row"><button onclick="chRespond('${f.id}',true)">Accept</button><button class="o" onclick="chRespond('${f.id}',false)">Decline</button></span></div>`).join("")||none("No new requests.")}</div>
<div class="card"><b>Sent by you (${out.length})</b>${out.map(f=>`<div class="row sp" style="${line}"><span>${esc((f.addressee&&f.addressee.username)||"Member")}</span><button class="o" onclick="chRemove('${chOid(f)}')">Cancel</button></div>`).join("")||none("No pending requests.")}</div>
<div class="card"><b>My friends (${ok.length})</b>${ok.map(f=>`<div class="row sp" style="${line}"><b>${esc((chWho(f)||{}).username||"Member")}</b><span class="row"><button onclick="chFriendOpen('${chOid(f)}')">Chat</button><button class="o" onclick="chRemoveAsk('${chOid(f)}')">Remove</button></span></div>`).join("")||none("No friends yet. Use Find people to add someone.")}</div>`};
const chFindBox=()=>`<div class="card"><b>${ic("search",17)} Find people</b><p class="demo">Search by username. You can add people in your age group, and administrators. They must accept your request.</p>
<div class="row"><input id="fq" maxlength="24" placeholder="Username" aria-label="Search by username" value="${esc(CH.q)}" onkeydown="if(event.key=='Enter')chFind()" style="flex:1"><button onclick="chFind()">Search</button></div>
${CH.res?(CH.res.map(x=>`<div class="row sp" style="padding:8px 0;border-top:1px solid rgba(255,255,255,.14)"><span><b>${esc(x.username)}</b>${x.is_admin?` <span class="tag">admin</span>`:""}<br><small>${esc(x.state||"")}</small></span><button onclick="chAdd('${x.id}')">Add</button></div>`).join("")||`<p class="demo">No one found.</p>`):""}</div>`;
=======
<div class="row" style="position:sticky;bottom:70px;background:var(--g);padding:6px 0"><input id="mi" maxlength="1000" placeholder="Type a message" aria-label="Message" value="${esc(CH.draft)}" oninput="CH.draft=this.value" onkeydown="if(event.key=='Enter')chSend()" style="flex:1;margin:0"><button aria-label="Send" onclick="chSend()">➤</button></div>`};

const chRow=c=>{const o=chOther(c),u=CH.unread[c.id]||0;
  return `<div class="row sp" style="padding:8px 0;border-top:1px solid #dde"><div><b>${esc(chName(o))}</b>${u?` <span class="tag" style="background:#d62839;color:#fff">${u} new</span>`:""}<br><small>${esc(c.last_body||"No messages yet")}</small></div><button onclick="chOpen('${c.id}')">Open</button></div>`};
const chMatchBox=()=>{
  const mc=CH.convs.filter(c=>c.kind=="matched"),open=!CH.matchAt||Date.now()>=CH.matchAt;
  return `<div class="card"><b>🤝 Matched chats (${mc.length}/2)</b><p class="demo" style="color:#456">You are matched with someone of the opposite gender in your age group.</p>${mc.map(chRow).join("")}${mc.length<2?(open?`<button class="full" onclick="chMatch()">Find me a match</button>`:`<div class="card dk c" style="margin:6px 0"><b>Matching opens in ${chDays()} day${chDays()==1?"":"s"}</b><br><small>It opens on ${CH.matchAt.toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"})}. Friends chat is open now.</small></div>`):""}</div>`};
const chFriends=()=>{
  const me=S.uid,inc=CH.fr.filter(f=>f.status=="pending"&&f.addressee_id==me),out=CH.fr.filter(f=>f.status=="pending"&&f.requester_id==me),ok=CH.fr.filter(f=>f.status=="accepted");
  const none=t=>`<p class="demo" style="color:#456">${t}</p>`,line="padding:8px 0;border-top:1px solid #dde";
  return `<div class="card"><b>Requests for you (${inc.length})</b>${inc.map(f=>`<div class="row sp" style="${line}"><b>${esc((f.requester&&f.requester.username)||"Member")}</b><span class="row"><button onclick="chRespond('${f.id}',true)">Accept</button><button class="o" onclick="chRespond('${f.id}',false)">Decline</button></span></div>`).join("")||none("No new requests.")}</div>
<div class="card"><b>Sent by you (${out.length})</b>${out.map(f=>`<div class="row sp" style="${line}"><span>${esc((f.addressee&&f.addressee.username)||"Member")}</span><button class="o" onclick="chRemove('${chOid(f)}')">Cancel</button></div>`).join("")||none("No pending requests.")}</div>
<div class="card"><b>My friends (${ok.length})</b>${ok.map(f=>`<div class="row sp" style="${line}"><b>${esc((chWho(f)||{}).username||"Member")}</b><span class="row"><button onclick="chFriendOpen('${chOid(f)}')">Chat</button><button class="o" onclick="chRemoveAsk('${chOid(f)}')">Remove</button></span></div>`).join("")||none("No friends yet. Use Find people to add someone.")}</div>`};
const chFindBox=()=>`<div class="card"><b>🔎 Find people</b><p class="demo" style="color:#456">Search by username. You can add people in your age group, and administrators. They must accept your request.</p>
<div class="row"><input id="fq" maxlength="24" placeholder="Username" aria-label="Search by username" value="${esc(CH.q)}" onkeydown="if(event.key=='Enter')chFind()" style="flex:1"><button onclick="chFind()">Search</button></div>
${CH.res?(CH.res.map(x=>`<div class="row sp" style="padding:8px 0;border-top:1px solid #dde"><span><b>${esc(x.username)}</b>${x.is_admin?` <span class="tag">admin</span>`:""}<br><small>${esc(x.state||"")}</small></span><button onclick="chAdd('${x.id}')">Add</button></div>`).join("")||`<p class="demo" style="color:#456">No one found.</p>`):""}</div>`;
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
const chTab=()=>{
  if(CH.tab=="Friends")return chFriends();
  if(CH.tab=="Find people")return chFindBox();
  const fc=CH.convs.filter(c=>c.kind=="friend");
<<<<<<< HEAD
  return chMatchBox()+`<div class="card"><b>${ic("users",17)} Friend chats</b>${fc.map(chRow).join("")||`<p class="demo">No friend chats yet. Add friends in Find people.</p>`}</div>`};
=======
  return chMatchBox()+`<div class="card"><b>👥 Friend chats</b>${fc.map(chRow).join("")||`<p class="demo" style="color:#456">No friend chats yet. Add friends in Find people.</p>`}</div>`};
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a

VIEWS.chatlist=()=>{
  if(U.guest||!S.uid||!SB)return `<button class="o" onclick="go('community')">← Community</button><div class="card c"><h3>Chat</h3><p>Log in to chat.</p><button class="full" onclick="go('login')">Log in or sign up</button></div>`;
  if(!CH.loaded&&!CH.busy)chLoad();
  const reqs=CH.fr.filter(f=>f.status=="pending"&&f.addressee_id==S.uid).length;
  return `<button class="o" onclick="go('community')">← Community</button>
<<<<<<< HEAD
<div class="card dk"><b>${ic("chat",18)} Private chat</b><p>One-to-one only, never a group. Conversations may be reviewed by administrators to prevent fraud and abuse.</p></div>
=======
<div class="card dk"><b>💬 Private chat</b><p>One-to-one only, never a group. Conversations may be reviewed by administrators to prevent fraud and abuse.</p></div>
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
<div class="row">${["Chats","Friends","Find people"].map(t=>`<button class="${CH.tab==t?"":"o"}" onclick="CH.tab='${t}';CH.err='';R()">${t}${t=="Friends"&&reqs?` (${reqs})`:""}</button>`).join("")}</div>
${CH.err?`<div class="err" role="alert">${esc(CH.err)}</div>`:""}
${!CH.loaded?`<p class="c">Loading…</p>`:chTab()}`};