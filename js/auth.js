/* ===== AUTHENTICATION: real accounts through Supabase (client is in js/backend.js) =====
   Passwords are checked on Supabase's server. This code never stores them. */
const PW_MIN=8,PW_MAX=64,MAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ADMIN_NOTE="Administrators can review content on NaijaStackForge and can block or suspend accounts that break the community rules. They cannot see your password.";

// ---- Password rules (checked live on the sign-up screen) ----
<<<<<<< HEAD
const pwRulesHtml=(p,c)=>[["At least "+PW_MIN+" characters",p.length>=PW_MIN],["Both passwords match",p.length>0&&p===c]].map(r=>`<p class="pwr ${r[1]?"ok":"no"}">${r[1]?"✓":"○"} ${r[0]}</p>`).join("");
const pwLive=()=>{$("#pwr").innerHTML=pwRulesHtml($("#sp").value,$("#sc").value)};
const pwShow=(...ids)=>ids.forEach(i=>{const e=$("#"+i);if(e){e.type=e.type=="password"?"text":"password";const r=e.closest(".row");if(r){const b=r.querySelector("button");if(b){const on=e.type=="text";b.innerHTML=ic(on?"eyeoff":"eye",18);b.setAttribute("aria-label",on?"Hide password":"Show password")}}}});
=======
const pwRulesHtml=(p,c)=>[["At least "+PW_MIN+" characters",p.length>=PW_MIN],["Both passwords match",p.length>0&&p===c]].map(r=>`<p style="margin:2px 0;font-size:13px;color:${r[1]?"#1553c4":"#51607f"}">${r[1]?"✓":"○"} ${r[0]}</p>`).join("");
const pwLive=()=>{$("#pwr").innerHTML=pwRulesHtml($("#sp").value,$("#sc").value)};
const pwShow=(...ids)=>ids.forEach(i=>{const e=$("#"+i);if(e)e.type=e.type=="password"?"text":"password"});
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a

// ---- Plain-English error messages ----
const authMsg=e=>{const m=((e&&e.message)||"").toLowerCase();
  if(m.includes("invalid login"))return "Wrong email or password.";
  if(m.includes("not confirmed"))return "Please confirm your email first. Check your inbox and spam folder.";
  if((e&&e.status==429)||m.includes("rate limit")||m.includes("too many"))return "Too many attempts. Wait a few minutes and try again.";
  if(m.includes("password")&&(m.includes("least")||m.includes("weak")||m.includes("short")))return "Choose a stronger password (at least "+PW_MIN+" characters).";
  if(m.includes("database error"))return "Could not create the account. That username may already be taken, so try another one.";
  if(m.includes("fetch")||m.includes("network"))return "No internet connection. Try again.";
  return "Something went wrong. Try again."};

// ---- Local data belongs to one person: clear it when a different account signs in on this device ----
const resetLocal=()=>{["pts","games","streak","last","msgs","peers","photo","gift","kind","ny","daily","events","hl"].forEach(k=>delete S[k]);S.pts=0;S.games=0;S.msgs={}};

// ---- Load my profile from the database into the app. Returns true when the person may continue. ----
const loadMe=async u=>{
<<<<<<< HEAD
  let p=await SB.from("profiles").select("username,gender,state,current_state,bio,interests,role,status,suspended_until,pts").eq("id",u.id).single();
  if(p.error&&/pts|column|schema/i.test(p.error.message||""))p=await SB.from("profiles").select("username,gender,state,current_state,bio,interests,role,status,suspended_until").eq("id",u.id).single();
=======
  const p=await SB.from("profiles").select("username,gender,state,current_state,bio,interests,role,status,suspended_until").eq("id",u.id).single();
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
  const d=await SB.from("private_info").select("dob").eq("id",u.id).single();
  if(p.error){
    if(p.error.code=="PGRST116"){await SB.auth.signOut();notice("Your profile could not be found. Please sign up again or contact the NaijaStackForge team.");return false}
    if(S.uid==u.id&&S.user)return true; // offline: keep what is saved on this device
    notice("Could not load your profile. Check your connection and try again.");return false}
  const x=p.data,off=x.status=="blocked"||(x.status=="suspended"&&(!x.suspended_until||new Date(x.suspended_until)>new Date()));
  if(off){await SB.auth.signOut();go("login");U.err="This account is not active. Please contact the NaijaStackForge team.";R();return false}
  if(S.uid&&S.uid!==u.id)resetLocal();
  Object.assign(S,{uid:u.id,email:u.email,user:x.username,gender:x.gender||"",state:x.state||"",curState:x.current_state||"",bio:x.bio||"",interests:x.interests||[],role:x.role,dob:d.data?d.data.dob:S.dob,out:false});
<<<<<<< HEAD
  delete S.pwh;delete S.salt;S.pts=Math.max(S.pts||0,x.pts||0);sv();if(typeof feedReset=="function")feedReset();if(typeof chReset=="function")chReset();return true};
=======
  delete S.pwh;delete S.salt;sv();if(typeof feedReset=="function")feedReset();if(typeof chReset=="function")chReset();return true};
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a

// ---- Save profile edits online (called after profile edits and state changes) ----
const pushProfile=async()=>{
  if(!SB||!S.uid)return;
  const r=await SB.from("profiles").update({username:S.user,gender:S.gender||null,state:S.state||null,current_state:S.curState||null,bio:S.bio||null,interests:S.interests||[]}).eq("id",S.uid);
  if(r.error)notice("Your changes are saved on this device, but could not be saved online. "+(/duplicate|unique/i.test(r.error.message)?"That username is already taken.":"Please try again later."))};

// ---- LOG IN ----
VIEWS.login=()=>`<button class="o" onclick="go('landing')">← Home page</button>${brand()}<div class="card"><h2>Log in</h2><p>Welcome back to NaijaStackForge.</p>
<label for="lm"><b>Email</b></label><input id="lm" type="email" maxlength="100" autocomplete="email" value="${esc(S.email||"")}">
<<<<<<< HEAD
<label for="lp"><b>Password</b></label><div class="row"><input id="lp" type="password" autocomplete="current-password" maxlength="${PW_MAX}" class="grow"><button class="o" aria-label="Show or hide password" onclick="pwShow('lp')">${ic("eye",18)}</button></div>
<div class="err" id="le" role="alert">${U.err}</div><button class="full" onclick="doLogin()">Log in</button>
<p class="c my8"><a href="#" onclick="go('forgot');return false">Forgot your password?</a></p>
<p class="c my8">New here? <a href="#" onclick="go('signup');return false"><b>Create an account</b></a></p>
=======
<label for="lp"><b>Password</b></label><div class="row"><input id="lp" type="password" autocomplete="current-password" maxlength="${PW_MAX}" style="flex:1"><button class="o" aria-label="Show or hide password" onclick="pwShow('lp')">👁</button></div>
<div class="err" id="le" role="alert">${U.err}</div><button class="full" onclick="doLogin()">Log in</button>
<p class="c" style="margin:8px"><a href="#" onclick="go('forgot');return false">Forgot your password?</a></p>
<p class="c" style="margin:8px">New here? <a href="#" onclick="go('signup');return false"><b>Create an account</b></a></p>
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
<p class="c">— or —</p><button class="o full" onclick="startGuest()">Continue as Guest (browse only)</button>
</div>`;

const doLogin=async()=>{
  const E=t=>{const e=$("#le");if(e)e.textContent=t};
  if(!SB)return E("Cannot reach the sign-in service. Check your internet connection and reload.");
  const em=$("#lm").value.trim(),pw=$("#lp").value;
  if(!MAIL_RE.test(em))return E("Enter your email address.");
  if(!pw)return E("Enter your password.");
  if(U.busy)return;U.busy=true;E("Signing in…");
  try{
    const r=await SB.auth.signInWithPassword({email:em,password:pw});
    if(r.error)return E(authMsg(r.error));
    if(await loadMe(r.data.user)){U.guest=false;go("home")}
  }catch(x){E("Something went wrong. Try again.")}
  finally{U.busy=false}};

// ---- SIGN UP ----
VIEWS.signup=()=>{const note=esc((CONTENT.site||{}).adminNotice||ADMIN_NOTE),opts=ST.map(s=>`<option>${s[0]}</option>`).join("");
return `<button class="o" onclick="go('login')">← Log in</button>${brand()}<div class="card"><h2>Create your account</h2>
<label for="sm"><b>Email</b></label><input id="sm" type="email" maxlength="100" autocomplete="email">
<label for="su"><b>Username</b></label><input id="su" maxlength="24" autocomplete="username" placeholder="e.g. Amara_24"><small>3 to 24 letters, numbers, _ . or -</small>
<<<<<<< HEAD
<label for="sp"><b>Password</b></label><div class="row"><input id="sp" type="password" autocomplete="new-password" maxlength="${PW_MAX}" class="grow" oninput="pwLive()"><button class="o" aria-label="Show or hide passwords" onclick="pwShow('sp','sc')">${ic("eye",18)}</button></div>
=======
<label for="sp"><b>Password</b></label><div class="row"><input id="sp" type="password" autocomplete="new-password" maxlength="${PW_MAX}" style="flex:1" oninput="pwLive()"><button class="o" aria-label="Show or hide passwords" onclick="pwShow('sp','sc')">👁</button></div>
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
<label for="sc"><b>Confirm password</b></label><input id="sc" type="password" autocomplete="new-password" maxlength="${PW_MAX}" oninput="pwLive()">
<div id="pwr" aria-live="polite">${pwRulesHtml("","")}</div>
<label for="sd"><b>Date of birth</b></label><input id="sd" type="date"><small>You must be 13 or older. Your date of birth stays private.</small>
<label for="sg"><b>Gender</b></label><select id="sg"><option value="">Choose…</option><option>Male</option><option>Female</option></select>
<label for="ss"><b>Your state</b></label><select id="ss"><option value="">Choose your state</option>${opts}</select>
<label for="sx"><b>Current state (where you live now)</b></label><select id="sx"><option value="">Choose your state</option>${opts}</select>
<<<<<<< HEAD
<label class="agree"><input type="checkbox" id="sag" ${U.agree?"checked":""} onchange="U.agree=this.checked"><span>I agree to the <a href="#" onclick="U.leg='signup';go('privacy');return false">Privacy Policy</a> and <a href="#" onclick="U.leg='signup';go('terms');return false">Terms of Service</a>, and I am 13 or older.</span></label>
<div class="err" id="se" role="alert">${U.err}</div><button class="full" onclick="doSignup()">Create account</button>
<div class="card dk mt10"><b>${ic("shield",16)} Administrator access</b><p>${note}</p></div></div>`};
=======
<div class="err" id="se" role="alert">${U.err}</div><button class="full" onclick="doSignup()">Create account</button>
<div class="card dk" style="margin:10px 0 0"><b>🛡️ Administrator access</b><p>${note}</p></div></div>`};
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a

const doSignup=async()=>{
  const E=t=>{const e=$("#se");if(e)e.textContent=t};
  if(!SB)return E("Cannot reach the sign-up service. Check your internet connection and reload.");
  const em=$("#sm").value.trim(),un=$("#su").value.trim(),pw=$("#sp").value,pc=$("#sc").value,dob=$("#sd").value,g=$("#sg").value,st=$("#ss").value,cs=$("#sx").value;
  if(!MAIL_RE.test(em))return E("Enter a valid email address.");
  if(!/^[A-Za-z0-9_.-]{3,24}$/.test(un))return E("Username: 3 to 24 letters, numbers, _ . or -");
  if(pw.length<PW_MIN)return E("Your password must be at least "+PW_MIN+" characters.");
  if(pw.length>PW_MAX)return E("Your password can be at most "+PW_MAX+" characters.");
  if(pw!==pc)return E("The two passwords do not match.");
  if(!dob||isNaN(new Date(dob)))return E("Enter your date of birth.");
  if(age(dob)<13)return E("You must be 13 or older to use NaijaStackForge.");
  if(age(dob)>110)return E("Check your date of birth.");
  if(!g)return E("Choose a gender.");
  if(!st)return E("Choose your state.");
  if(!cs)return E("Choose your current state.");
<<<<<<< HEAD
  if(!U.agree)return E("Please tick the box to agree to the Privacy Policy and Terms of Service.");
=======
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
  if(U.busy)return;U.busy=true;E("Creating your account…");
  try{
    const r=await SB.auth.signUp({email:em,password:pw,options:{data:{username:un,gender:g,dob:dob,state:st,current_state:cs},emailRedirectTo:location.origin+location.pathname}});
    if(r.error)return E(authMsg(r.error));
    if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0)return E("An account with this email may already exist. Try logging in or resetting your password.");
    if(r.data.session){if(await loadMe(r.data.user)){U.guest=false;go("welcome")}return}
    U.mail=em;go("verify")
  }catch(x){E("Something went wrong. Try again.")}
  finally{U.busy=false}};

VIEWS.verify=()=>`${brand()}<div class="card"><h2>Check your email</h2><p>We sent a confirmation link to <b>${esc(U.mail||"your email")}</b>. Open it, then come back and log in.</p><p class="demo">It can take a few minutes. Check your spam folder too.</p><button class="full" onclick="go('login')">Go to log in</button></div>`;

// ---- FORGOT / NEW PASSWORD ----
VIEWS.forgot=()=>`<button class="o" onclick="go('login')">← Log in</button>${brand()}<div class="card"><h2>Reset your password</h2><p>Enter your email and we will send you a reset link.</p>
<label for="fm"><b>Email</b></label><input id="fm" type="email" maxlength="100" autocomplete="email">
<div class="err" id="fe" role="alert"></div><button class="full" onclick="doForgot()">Send reset link</button></div>`;
const doForgot=async()=>{
  const E=t=>{const e=$("#fe");if(e)e.textContent=t},em=$("#fm").value.trim();
  if(!SB)return E("Cannot reach the sign-in service. Reload and try again.");
  if(!MAIL_RE.test(em))return E("Enter a valid email address.");
  if(U.busy)return;U.busy=true;
  try{
    const r=await SB.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});
    if(r.error&&r.error.status==429)return E(authMsg(r.error));
    notice("If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.")
  }catch(x){E("Something went wrong. Try again.")}
  finally{U.busy=false}};

VIEWS.newpw=()=>`${brand()}<div class="card"><h2>Choose a new password</h2>
<<<<<<< HEAD
<label for="np"><b>New password</b></label><div class="row"><input id="np" type="password" autocomplete="new-password" maxlength="${PW_MAX}" class="grow"><button class="o" aria-label="Show or hide passwords" onclick="pwShow('np','nc')">${ic("eye",18)}</button></div>
=======
<label for="np"><b>New password</b></label><div class="row"><input id="np" type="password" autocomplete="new-password" maxlength="${PW_MAX}" style="flex:1"><button class="o" aria-label="Show or hide passwords" onclick="pwShow('np','nc')">👁</button></div>
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
<label for="nc"><b>Confirm new password</b></label><input id="nc" type="password" autocomplete="new-password" maxlength="${PW_MAX}">
<div class="err" id="ne" role="alert"></div><button class="full" onclick="doNewPw()">Save new password</button></div>`;
const doNewPw=async()=>{
  const E=t=>{const e=$("#ne");if(e)e.textContent=t},p=$("#np").value,c=$("#nc").value;
  if(p.length<PW_MIN)return E("Your password must be at least "+PW_MIN+" characters.");
  if(p.length>PW_MAX)return E("Your password can be at most "+PW_MAX+" characters.");
  if(p!==c)return E("The two passwords do not match.");
  if(U.busy)return;U.busy=true;
  try{
    const r=await SB.auth.updateUser({password:p});
    if(r.error)return E(authMsg(r.error));
    const u=await SB.auth.getUser();
    if(u.data&&u.data.user&&await loadMe(u.data.user)){U.guest=false;go("home");notice("Your password has been changed.")}
  }catch(x){E("Something went wrong. Try again.")}
  finally{U.busy=false}};

// ---- LOG OUT ----
const logoutAsk=()=>openModal(`<h3>Log out?</h3><p>Your points stay saved on this device. You will need your email and password to come back.</p><button class="full" onclick="doLogout()">Log out</button><button class="o full" onclick="closeModal()">Cancel</button>`);
const doLogout=async()=>{try{if(SB)await SB.auth.signOut()}catch(x){}if(typeof feedReset=="function")feedReset();if(typeof chReset=="function")chReset();S.out=true;sv();U.guest=false;U.qz=null;U.err="";go("login")};
const _profileBase=VIEWS.profile;
VIEWS.profile=()=>_profileBase()+(U.guest?"":`<div class="card">${S.role=="admin"?`<button class="full" onclick="admOpen()">Admin</button>`:""}<button class="o full" onclick="logoutAsk()">Log out</button></div>`);

// ---- START-UP CHECK: is there a real signed-in session? ----
const authInit=async()=>{
  if(!SB)return;
  SB.auth.onAuthStateChange(ev=>{if(ev=="PASSWORD_RECOVERY")setTimeout(()=>go("newpw"),0)});
  try{
    const r=await SB.auth.getSession();
    if(r.data&&r.data.session){
      if(await loadMe(r.data.session.user)&&["landing","login","signup","verify"].includes(U.v)&&!U.guest)go("home");
    }else if(!S.out&&U.v!="newpw"){
      S.out=true;sv(); // old device-only accounts and expired sessions must log in again
      if(NAVVIEWS.includes(U.v)&&!U.guest)go("login");
    }
  }catch(e){}};