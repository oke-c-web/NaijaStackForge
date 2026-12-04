/* ===== ADMIN: real moderation screen =====
   Only accounts whose profile role is "admin" can use it. Every action runs through a database function that
   checks the role again and writes to the audit log, so editing this file or the browser cannot grant powers. */
const ADM_MENU=["Overview","Reports","People","Audit log"];
const ADM={ov:null,rep:null,usr:null,log:null,q:"",busy:false,run:false,err:""};
const admMsg=e=>{const m=(e&&e.message)||"";
  if(/admins only/i.test(m))return "Admins only.";
  if(/reason is required|cannot change your own|cannot delete|bad /i.test(m))return m;
  return "Something went wrong. Try again."};
const admT=t=>new Date(t).toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const admName=id=>{const u=(ADM.usr||[]).find(x=>x.id==id);if(u)return u.username;
  for(const r of ADM.rep||[]){const t=r.post||r.comment;if(t&&t.author_id==id&&t.author)return t.author.username}
  return "this user"};
<<<<<<< HEAD
const admTbl=(h,rows)=>`<div class="card xscroll"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
=======
const admTbl=(h,rows)=>`<div class="card" style="overflow-x:auto"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a

// ---- load data for the current tab ----
const admCount=async(t,f)=>{let q=SB.from(t).select("id",{count:"exact",head:true});if(f)q=f(q);const r=await q;return r.error?"?":r.count};
const admLoad=async()=>{
  if(!SB||ADM.busy)return;ADM.busy=true;ADM.err="";
  try{
    if(U.adm==0){ADM.ov=await Promise.all([admCount("profiles"),admCount("posts"),admCount("comments"),admCount("reports",q=>q.eq("status","open")),admCount("profiles",q=>q.eq("status","blocked")),admCount("profiles",q=>q.eq("status","suspended"))])}
    else if(U.adm==1){
      const r=await SB.from("reports").select("id,reason,details,created_at,reporter:profiles!reporter_id(username),post:posts(id,body,hidden,author_id,author:profiles!author_id(username)),comment:comments(id,body,hidden,author_id,author:profiles!author_id(username))").eq("status","open").order("created_at",{ascending:true}).limit(50);
      if(r.error)throw r.error;ADM.rep=r.data}
    else if(U.adm==2){const r=await SB.rpc("admin_list_users",{search:ADM.q,lim:50});if(r.error)throw r.error;ADM.usr=r.data}
    else{const r=await SB.from("audit_log").select("id,action,target_id,reason,created_at,admin:profiles!admin_id(username)").order("created_at",{ascending:false}).limit(100);if(r.error)throw r.error;ADM.log=r.data}
  }catch(e){ADM.err=admMsg(e)}
  ADM.busy=false;if(U.v=="admin")R()};
const admOpen=()=>{U.adm=0;ADM.err="";go("admin");admLoad()};
const admTab=i=>{U.adm=i;ADM.err="";R();admLoad()};
const admSearch=()=>{ADM.q=($("#aq")||{value:""}).value.trim();admLoad()};

// ---- run an admin action (a database function) ----
const admCall=async(fn,args)=>{
  const E=t=>{const e=$("#ae2");if(e)e.textContent=t};
  if(ADM.run)return;ADM.run=true;
  const r=await SB.rpc(fn,args);ADM.run=false;
  if(r.error)return E(admMsg(r.error));
  closeModal();admLoad()};
const admReason=(title,extra,btn,js,req=true)=>openModal(`<h3>${title}</h3>${extra||""}<label for="ar"><b>Reason</b> <small>(${req?"required, ":""}saved in the audit log)</small></label><textarea id="ar" rows="3" maxlength="300"></textarea><div class="err" id="ae2" role="alert"></div><button class="full" onclick="${js}">${btn}</button><button class="o full" onclick="closeModal()">Cancel</button>`);
const admReasonVal=req=>{const v=($("#ar")?$("#ar").value:"").trim();if(req&&!v){const e=$("#ae2");if(e)e.textContent="Please give a reason.";return null}return v};

// ---- reports ----
const admHideAsk=(k,id)=>admReason("Hide this "+k+"?","<p>It will disappear for everyone.</p>","Hide "+k,`admHide('${k}','${id}')`);
const admHide=(k,id)=>{const re=admReasonVal(true);if(re===null)return;admCall("admin_hide_content",{kind:k,target:id,reason:re})};
const admDismissAsk=id=>admReason("Dismiss this report?","","Dismiss",`admDismiss('${id}')`,false);
const admDismiss=id=>{const re=admReasonVal(false);admCall("admin_dismiss_report",{report:id,reason:re||null})};

// ---- people ----
const admStatusAsk=id=>openModal(`<h3>Account status: ${esc(admName(id))}</h3>
<label for="as"><b>New status</b></label><select id="as"><option value="suspended">Suspend</option><option value="blocked">Block</option><option value="active">Restore access</option></select>
<label for="au"><b>Suspension ends</b> <small>(only for a suspension; leave empty for no end date)</small></label><input id="au" type="date">
<label for="ar"><b>Reason</b> <small>(required unless restoring, saved in the audit log)</small></label><textarea id="ar" rows="3" maxlength="300"></textarea>
<div class="err" id="ae2" role="alert"></div><button class="full" onclick="admStatus('${id}')">Save</button><button class="o full" onclick="closeModal()">Cancel</button>`);
const admStatus=id=>{const st=$("#as").value,re=admReasonVal(st!="active");if(re===null)return;const d=$("#au").value;
  admCall("admin_set_status",{target:id,new_status:st,until:st=="suspended"&&d?new Date(d+"T23:59:59").toISOString():null,reason:re||null})};
const admRoleAsk=id=>{const u=(ADM.usr||[]).find(x=>x.id==id);if(!u)return;const to=u.role=="admin"?"user":"admin";
  admReason(to=="admin"?"Make "+esc(u.username)+" an admin?":"Remove admin from "+esc(u.username)+"?",to=="admin"?"<p>Admins can review content, suspend and block accounts, and delete accounts. They cannot see passwords.</p>":"",to=="admin"?"Make admin":"Remove admin",`admRole('${id}','${to}')`)};
const admRole=(id,to)=>{const re=admReasonVal(true);if(re===null)return;admCall("admin_set_role",{target:id,new_role:to,reason:re})};
const admDeleteAsk=id=>admReason("Delete account "+esc(admName(id))+"?",`<p>This permanently deletes the account and everything it posted. Type the username <b>${esc(admName(id))}</b> to confirm.</p><input id="ac2" autocomplete="off" aria-label="Type the username to confirm">`,"Delete account",`admDelete('${id}')`);
const admDelete=id=>{
  if(($("#ac2").value||"").trim().toLowerCase()!==admName(id).toLowerCase()){const e=$("#ae2");if(e)e.textContent="The username does not match.";return}
  const re=admReasonVal(true);if(re===null)return;admCall("admin_delete_user",{target:id,reason:re})};
const admResetLink=async id=>{
  const u=(ADM.usr||[]).find(x=>x.id==id);if(!u)return;
  const r=await SB.auth.resetPasswordForEmail(u.email,{redirectTo:location.origin+location.pathname});
  if(r.error)return notice(authMsg(r.error));
  await SB.rpc("admin_log_action",{action:"send_reset_link",target:id,reason:null});
  notice("A reset link was sent to "+esc(u.email)+".")};

// ---- screens ----
const admRep=r=>{const t=r.post||r.comment,k=r.post?"post":"comment";if(!t)return "";
  return `<div class="card"><div class="row sp"><b>${esc(r.reason)}</b><small>${admT(r.created_at)} · reported by ${esc((r.reporter&&r.reporter.username)||"?")}</small></div>
${r.details?`<p><i>${esc(r.details)}</i></p>`:""}
<<<<<<< HEAD
<div class="admquote"><small>${k} by <b>${esc((t.author&&t.author.username)||"?")}</b>${t.hidden?" · already hidden":""}</small><p>${esc(t.body)}</p></div>
<div class="row"><button class="o" onclick="admHideAsk('${k}','${t.id}')">Hide ${k}</button><button class="o" onclick="admDismissAsk('${r.id}')">Dismiss report</button><button class="o" onclick="admStatusAsk('${t.author_id}')">Suspend or block author</button></div></div>`};
const admUser=u=>`<div class="card"><div class="row sp"><b>${esc(u.username)}</b><span><span class="tag">${esc(u.role)}</span> <span class="tag">${esc(u.status)}</span></span></div>
<small>${esc(u.email)} · joined ${new Date(u.created_at).toLocaleDateString()} · ${u.posts} posts${u.suspended_until?` · suspended until ${new Date(u.suspended_until).toLocaleDateString()}`:""}</small>
${u.id==S.uid?"<p><small>This is you.</small></p>":`<div class="row mt8"><button class="o" onclick="admStatusAsk('${u.id}')">Status</button><button class="o" onclick="admResetLink('${u.id}')">Send reset link</button><button class="o" onclick="admRoleAsk('${u.id}')">${u.role=="admin"?"Remove admin":"Make admin"}</button><button class="o" onclick="admDeleteAsk('${u.id}')">Delete account</button></div>`}</div>`;
const admBody=()=>{
  if(U.adm==0){const l=["Users","Posts","Comments","Open reports","Blocked","Suspended"];
    return ADM.ov?`<div class="nums">${ADM.ov.map((v,i)=>`<div class="card c m0"><b class="bignum">${v}</b><br><small>${l[i]}</small></div>`).join("")}</div>`:""}
  if(U.adm==1)return ADM.rep?(ADM.rep.map(admRep).join("")||`<p class="c">${ic("check",15)} No open reports.</p>`):"";
  if(U.adm==2)return `<div class="row"><input id="aq" placeholder="Search username or email" aria-label="Search people" value="${esc(ADM.q)}" onkeydown="if(event.key=='Enter')admSearch()" class="grow"><button onclick="admSearch()">Search</button></div>`+(ADM.usr?(ADM.usr.map(admUser).join("")||"<p>No one found.</p>"):"");
=======
<div style="background:#f2f6ff;border-radius:12px;padding:10px;margin:8px 0"><small>${k} by <b>${esc((t.author&&t.author.username)||"?")}</b>${t.hidden?" · already hidden":""}</small><p style="white-space:pre-wrap;margin:4px 0">${esc(t.body)}</p></div>
<div class="row"><button class="o" onclick="admHideAsk('${k}','${t.id}')">Hide ${k}</button><button class="o" onclick="admDismissAsk('${r.id}')">Dismiss report</button><button class="o" onclick="admStatusAsk('${t.author_id}')">Suspend or block author</button></div></div>`};
const admUser=u=>`<div class="card"><div class="row sp"><b>${esc(u.username)}</b><span><span class="tag">${esc(u.role)}</span> <span class="tag">${esc(u.status)}</span></span></div>
<small>${esc(u.email)} · joined ${new Date(u.created_at).toLocaleDateString()} · ${u.posts} posts${u.suspended_until?` · suspended until ${new Date(u.suspended_until).toLocaleDateString()}`:""}</small>
${u.id==S.uid?"<p><small>This is you.</small></p>":`<div class="row" style="margin-top:8px"><button class="o" onclick="admStatusAsk('${u.id}')">Status</button><button class="o" onclick="admResetLink('${u.id}')">Send reset link</button><button class="o" onclick="admRoleAsk('${u.id}')">${u.role=="admin"?"Remove admin":"Make admin"}</button><button class="o" onclick="admDeleteAsk('${u.id}')">Delete account</button></div>`}</div>`;
const admBody=()=>{
  if(U.adm==0){const l=["Users","Posts","Comments","Open reports","Blocked","Suspended"];
    return ADM.ov?`<div class="nums">${ADM.ov.map((v,i)=>`<div class="card c" style="margin:0"><b style="font-size:22px">${v}</b><br><small>${l[i]}</small></div>`).join("")}</div>`:""}
  if(U.adm==1)return ADM.rep?(ADM.rep.map(admRep).join("")||"<p>No open reports. 🎉</p>"):"";
  if(U.adm==2)return `<div class="row"><input id="aq" placeholder="Search username or email" aria-label="Search people" value="${esc(ADM.q)}" onkeydown="if(event.key=='Enter')admSearch()" style="flex:1"><button onclick="admSearch()">Search</button></div>`+(ADM.usr?(ADM.usr.map(admUser).join("")||"<p>No one found.</p>"):"");
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
  return ADM.log?admTbl(["When","Admin","Action","Reason"],ADM.log.map(x=>[admT(x.created_at),esc((x.admin&&x.admin.username)||"?"),esc(x.action),esc(x.reason||"")])):""};
VIEWS.admin=()=>{
  if(S.role!="admin")return `<div class="card c"><h2>Admins only</h2><p>This area is for NaijaStackForge administrators.</p><button class="full" onclick="go('home')">Back to Home</button></div>`;
  return `<div class="row sp">${flag(34)}<h2>Naija<b>StackForge</b> Admin</h2><button class="o" onclick="go('profile')">Exit</button></div>
<div class="adm"><div class="side">${ADM_MENU.map((m,i)=>`<div class="${U.adm==i?"a":""}" role="button" tabindex="0" onclick="admTab(${i})">${m}</div>`).join("")}</div>
<div class="main"><h2>${ADM_MENU[U.adm]||ADM_MENU[0]}</h2>${ADM.err?`<div class="err" role="alert">${esc(ADM.err)}</div>`:""}${ADM.busy?"<p>Loading…</p>":""}${admBody()}</div></div>`};