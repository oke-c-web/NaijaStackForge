/* ===== UI HELPERS shared by all screens ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cap=n=>(ST.find(s=>s[0]==n)||["",""])[1];
const slog=n=>SL[n]||"Pride of Naija";
const age=d=>{if(!d)return 0;const b=new Date(d),t=new Date();let a=t.getFullYear()-b.getFullYear();if(t<new Date(t.getFullYear(),b.getMonth(),b.getDate()))a--;return a};
const slug=n=>n.toLowerCase().replace(/[^a-z]+/g,"-");

<<<<<<< HEAD
const mono=n=>`<b class="stmono">${esc(((n||"").trim().charAt(0)||"?").toUpperCase())}</b>`;
const flag=(w=44)=>`<svg width="${w}" height="${Math.round(w*.7)}" viewBox="0 0 30 21" role="img" aria-label="Nigerian flag"><rect width="30" height="21" rx="4" fill="#0a8a4f" stroke="#fff" stroke-opacity=".7"/><rect x="10" width="10" height="21" fill="#fff"/></svg>`;
// Shows your image if the file exists in assets/images, otherwise the emoji.
const pic=(file,fb,size=44)=>`<span class="pic" style="--s:${size}px"><i>${fb}</i><img src="assets/images/${file}" alt="" onerror="this.remove()"></span>`;
const brand=()=>`<div class="c my12">${flag()}<h1 class="bigh1">Naija<b>StackForge</b></h1><p class="m">Explore • Celebrate • Connect</p><p class="gold">${ic("tree",14)} DECEMBER EDITION · 2026</p></div>`;
=======
const flag=(w=44)=>`<svg width="${w}" height="${Math.round(w*.7)}" viewBox="0 0 30 21" role="img" aria-label="Nigerian flag"><rect width="30" height="21" rx="4" fill="#0a8a4f" stroke="#fff" stroke-opacity=".7"/><rect x="10" width="10" height="21" fill="#fff"/></svg>`;
// Shows your image if the file exists in assets/images, otherwise the emoji.
const pic=(file,fb,size=44)=>`<span class="pic" style="--s:${size}px"><i>${fb}</i><img src="assets/images/${file}" alt="" onerror="this.remove()"></span>`;
const brand=()=>`<div class="c" style="margin:12px 0">${flag()}<h1 style="font-size:30px">Naija<b>StackForge</b></h1><p class="m">Explore • Celebrate • Connect</p><p class="gold">🎄 DECEMBER EDITION · 2026</p></div>`;
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
const avatar=(g,size)=>pic(g=="Female"?"avatar-f.png":"avatar-m.png",g=="Female"?"👩🏾":"👨🏾",size);

// Guests can look around. Anything that plays, saves, posts or chats sends them to the login page.
const guestStop=()=>{if(!U.guest)return false;go("login");U.err="Log in or sign up to use this feature.";R();return true};
const startGuest=()=>{U.guest=true;go("home")};
<<<<<<< HEAD
const guestBar=()=>U.guest&&NAVVIEWS.includes(U.v)?`<div class="gbar"><span>${ic("eye",15)} You're browsing as a guest. Log in to play, chat and join in.</span><button onclick="go('login')">Log in</button></div>`:"";
=======
const guestBar=()=>U.guest&&NAVVIEWS.includes(U.v)?`<div class="gbar"><span>👀 You're browsing as a guest. Log in to play, chat and join in.</span><button onclick="go('login')">Log in</button></div>`:"";
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
const R=()=>{
  const a=$("#app");a.className=U.v=="admin"?"w":U.v=="landing"?"lp":"";
  document.body.classList.toggle("ds",U.v!="landing");
  a.innerHTML=guestBar()+(VIEWS[U.v]||VIEWS.login)()+(U.modal?`<div class="mod" onclick="if(event.target===this)closeModal()"><div class="card" role="dialog" aria-modal="true">${U.modal}</div></div>`:"")+(NAVVIEWS.includes(U.v)?nav():"");
  if(typeof tick=="function")tick();
  uxEnhance();
};
// Keyboard and dialog behaviour (no change to what any button does)
const uxEnhance=()=>{
  document.querySelectorAll("#app [onclick]:not(button):not(a):not(input):not(select):not(textarea):not(.mod)").forEach(e=>{if(!e.hasAttribute("role"))e.setAttribute("role","button");if(!e.hasAttribute("tabindex"))e.tabIndex=0});
  document.body.style.overflow=U.modal?"hidden":"";
  if(U.modal){if(U._mh!==U.modal){U._mh=U.modal;const f=$(".mod input,.mod textarea,.mod select,.mod button");if(f)f.focus()}}else U._mh="";
};
document.addEventListener("keydown",e=>{
  if(e.key=="Escape"&&U.modal){closeModal();return}
  if((e.key=="Enter"||e.key==" ")&&e.target.matches&&e.target.matches('[role="button"][onclick]:not(button):not(a)')){e.preventDefault();e.target.click()}
});
const go=v=>{U.v=v;U.menu=false;U.modal="";U.err="";R();scrollTo(0,0)};
const openModal=h=>{U.modal=h;R()};
const closeModal=()=>{U.modal="";R()};
const notice=t=>openModal(`<p>${t}</p><button class="full" onclick="closeModal()">OK</button>`);

const NAVVIEWS=["home","events","states","statepage","games","quiz","community","chatlist","chat","profile"];
<<<<<<< HEAD
/* ===== ICONS (Step 2): one consistent outline set, inline SVG, colored by surrounding text ===== */
const IC={
home:'<path d="M3.5 10.8 12 4l8.5 6.8"/><path d="M5.9 9.6V20c0 .4.3.7.7.7h10.8c.4 0 .7-.3.7-.7V9.6"/><path d="M9.8 20.7v-6h4.4v6"/>',
events:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.2V7M16 3.2V7M3.5 10h17"/><path d="m12 12.6.9 1.9 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 14.8l2-.3z"/>',
map:'<path d="M9 4.2 3.5 6.2v13.6L9 17.8l6 2 5.5-2V4.2L15 6.2 9 4.2z"/><path d="M9 4.2v13.6M15 6.2v13.6"/>',
games:'<path d="M7.2 8h9.6a4.8 4.8 0 0 1 4.7 5.7l-.3 1.6a3 3 0 0 1-5.1 1.5L14.6 15H9.4l-1.5 1.8a3 3 0 0 1-5.1-1.5l-.3-1.6A4.8 4.8 0 0 1 7.2 8z"/><path d="M7.4 10.6v3M5.9 12.1h3M15.8 11.3h.01M18.2 13.3h.01"/>',
chat:'<path d="M12 4c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1 0-2-.2-2.9-.5L4.5 20l1.3-3.7c-1.4-1.3-2.3-3-2.3-5.1C3.5 7.2 7.3 4 12 4z"/>',
user:'<circle cx="12" cy="8" r="3.7"/><path d="M4.8 20.4c1.1-3.4 3.9-5.2 7.2-5.2s6.1 1.8 7.2 5.2"/>',
food:'<path d="M4 11.4h16c0 4.4-3.6 8-8 8s-8-3.6-8-8z"/><path d="M2.8 11.4h18.4"/><path d="M9.4 8.6c-.7-1.1.5-1.9 0-3.2M13.4 8.6c-.7-1.1.5-1.9 0-3.2"/>',
fashion:'<path d="M15.3 4.3a3.3 3.3 0 0 1-6.6 0L4.3 6.7l1.6 3.9 2.2-.9v9.9h7.8V9.7l2.2.9 1.6-3.9z"/>',
music:'<circle cx="6.9" cy="17.4" r="2.7"/><circle cx="17.7" cy="15.4" r="2.7"/><path d="M9.6 17.4V6.6l10.8-2.4v11.2"/>',
landmark:'<path d="M12 4.2 3.8 9.4v1.4h16.4V9.4z"/><path d="M6.2 10.8v7M10.1 10.8v7M13.9 10.8v7M17.8 10.8v7"/><path d="M3.4 17.8h17.2v2.4H3.4z"/>',
compass:'<circle cx="12" cy="12" r="8.4"/><path d="m14.9 9.1-1.6 4.2-4.2 1.6 1.6-4.2z"/>',
gift:'<rect x="3.5" y="8.3" width="17" height="4.2" rx="1"/><path d="M5.2 12.5v6.6a1.2 1.2 0 0 0 1.2 1.2h11.2a1.2 1.2 0 0 0 1.2-1.2v-6.6M12 8.3v12"/><path d="M12 8.3S10.9 3.6 8.6 3.6a2.1 2.1 0 0 0 0 4.7zM12 8.3S13.1 3.6 15.4 3.6a2.1 2.1 0 0 1 0 4.7z"/>',
giving:'<path d="M12 13.6 8.3 9.9a2 2 0 0 1 2.8-2.8l.9.9.9-.9a2 2 0 1 1 2.8 2.8z"/><path d="M4 16.4c2.5 2.2 5.2 3.3 8 3.3s5.5-1.1 8-3.3"/>',
sparkle:'<circle cx="12" cy="12" r="2.4"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.5 5.5 7.9 7.9M16.1 16.1l2.4 2.4M18.5 5.5 16.1 7.9M7.9 16.1 5.5 18.5"/>',
heart:'<path d="M12 20.4 4.7 13.1a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8a4.6 4.6 0 1 1 6.5 6.5z"/>',
comment:'<path d="M5 5h14a1.8 1.8 0 0 1 1.8 1.8v7.4a1.8 1.8 0 0 1-1.8 1.8h-6.4L8 19.6V16H5a1.8 1.8 0 0 1-1.8-1.8V6.8A1.8 1.8 0 0 1 5 5z"/>',
trophy:'<path d="M7.8 4.5h8.4v5.2a4.2 4.2 0 0 1-8.4 0z"/><path d="M7.8 5.9H5.2v.9a3 3 0 0 0 3 3M16.2 5.9h2.6v.9a3 3 0 0 1-3 3"/><path d="M12 13.9v2.6M9.3 16.5h5.4l.9 3.2H8.4z"/>',
flame:'<path d="M12 3.5c.4 2.9-1.1 4.4-2.6 6.1C7.9 11.3 6.6 12.9 6.6 15a5.4 5.4 0 0 0 10.8 0c0-2.4-1.5-4-2.8-5.6-.5 1-1.1 1.7-1.9 2.2.4-3-.3-5.8-.7-8.1z"/>',
target:'<circle cx="12" cy="12" r="8.3"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
shield:'<path d="M12 3.4 5 5.9v5.4c0 4.3 2.9 7.5 7 8.9 4.1-1.4 7-4.6 7-8.9V5.9z"/><path d="m9.2 11.7 2 2 3.6-3.9"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
pencil:'<path d="M4.5 19.8 5.4 16 15.9 5.5a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L9 19.6z"/><path d="m14.8 6.6 2.8 2.8"/>',
list:'<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4.5V9h-4.5"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
users:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.9-2.8 3-4.3 5.5-4.3s4.6 1.5 5.5 4.3"/><path d="M15.6 5.6a3.2 3.2 0 0 1 0 5.8M16.8 15.4c2 .6 3.3 2 4 4.1"/>',
send:'<path d="M21.5 3 2.8 10.3l7.8 3.1 3.1 7.8z"/><path d="m10.6 13.4 5-5"/>',
eye:'<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.1"/>',
book:'<path d="M12 6.9C10.4 5.5 8.3 4.9 5.6 4.9H3.5v13.4h2.1c2.7 0 4.8.6 6.4 2 1.6-1.4 3.7-2 6.4-2h2.1V4.9h-2.1c-2.7 0-4.8.6-6.4 2z"/><path d="M12 6.9v13.4"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="m3 3 18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6A16.7 16.7 0 0 0 2 12s3.5 7 10 7a10.9 10.9 0 0 0 5.4-1.4"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  tree:'<path d="M12 2 7 9h2.5L5 15h5.5v5h3v-5H19l-4.5-6H17Z"/>'
};
const ic=(n,s=20,fill=false)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill?"currentColor":"none"}" stroke="${fill?"none":"currentColor"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||""}</svg>`;

const nav=()=>{const act={statepage:"states",quiz:"games",chatlist:"community",chat:"community"}[U.v]||U.v;return `<nav class="nav" aria-label="Main">${[["home","home","Home"],["events","events","Events"],["states","map","States"],["games","games","Games"],["community","chat","Community"],["profile","user","Profile"]].map(x=>`<button class="${act==x[0]?"a":""}"${act==x[0]?' aria-current="page"':""} onclick="go('${x[0]}')"><span>${ic(x[1],22)}</span>${x[2]}</button>`).join("")}</nav>`};
// State picker (used on Select Your State and Chat Info)
const tiles=()=>ST.filter(s=>s[0].toLowerCase().includes(U.q.toLowerCase())).map(s=>`<button class="st ${S.state==s[0]?"on":""}" aria-pressed="${S.state==s[0]}" onclick="${U.v=="states"?"viewState":"pick"}('${s[0]}')">${flag(26)}<b>${s[0]}</b><small>${s[1]}</small></button>`).join("")||`<div class="card c empty"><span class="eic">${ic("map",26)}</span><b>No state matches "${esc(U.q)}"</b><p class="demo">Check the spelling and try again.</p></div>`;
const grid=()=>`<input placeholder="Search states" aria-label="Search states" value="${esc(U.q)}" oninput="U.q=this.value;$('#gridbox').innerHTML=tiles()"><div class="grid" id="gridbox">${tiles()}</div>`;

/* ===== LEADERBOARD (Step 3): real Top Five from the database + initials avatars ===== */
const LB={list:null,busy:false,loaded:false};
const av=(name,size=22,me=false)=>me&&S.photo?mypic(size):`<span class="av" style="--s:${size}px" aria-hidden="true">${esc(((name||"").trim().charAt(0)||"?").toUpperCase())}</span>`;
const syncPts=()=>{if(!SB||!S.uid||!(S.pts>0))return;SB.rpc("sync_pts",{p:S.pts|0}).then(r=>{if(r&&r.error)console.warn("points sync:",r.error.message)})};
const lbLoad=async()=>{
  if(!SB||LB.busy)return;LB.busy=true;
  const r=await SB.rpc("top_five");
  LB.busy=false;LB.loaded=true;
  if(!r.error&&Array.isArray(r.data))LB.list=r.data;
  if(U.v=="home")R()};
const board=()=>{
  if(SB&&!LB.loaded&&!LB.busy)lbLoad();
  const l=LB.list||[];
  const meChip=`<span class="chip lbrow me">${av(S.user||"You",22,true)}${esc(S.user||"You")} · ${S.pts}</span>`;
  const rows=l.map((x,i)=>`<span class="chip lbrow r${i+1}"><b class="lbrank">${i+1}</b>${av(x.username)}${esc(x.username)} · ${x.pts}</span>`);
  if(S.uid&&!l.some(x=>x.username==(S.user||"")))rows.push(meChip);
  else if(!rows.length)rows.push(S.uid?meChip:`<span class="chip lbrow">Log in to earn your place on the board</span>`);
  return `<div class="lb"><b class="m">${ic("trophy",16)} Top Five Leaderboard</b><div class="row">${rows.join("")}</div>${l.length?"":`<small class="demo">${S.uid?"The board fills up as members play and earn points.":"Real ranking arrives with accounts — log in to join."}</small>`}</div>`};
=======
const nav=()=>{const act={statepage:"states",quiz:"games",chatlist:"community",chat:"community"}[U.v]||U.v;return `<nav class="nav" aria-label="Main">${[["home","🏠","Home"],["events","🎉","Events"],["states","🗺️","States"],["games","🎮","Games"],["community","💬","Community"],["profile","👤","Profile"]].map(x=>`<button class="${act==x[0]?"a":""}"${act==x[0]?' aria-current="page"':""} onclick="go('${x[0]}')"><span>${x[1]}</span>${x[2]}</button>`).join("")}</nav>`};
// State picker (used on Select Your State and Chat Info)
const tiles=()=>ST.filter(s=>s[0].toLowerCase().includes(U.q.toLowerCase())).map(s=>`<div class="st ${S.state==s[0]?"on":""}" onclick="${U.v=="states"?"viewState":"pick"}('${s[0]}')">${flag(26)}<br><b>${s[0]}</b><br><small>${s[1]}</small></div>`).join("")||`<p>No state matches "${esc(U.q)}".</p>`;
const grid=()=>`<input placeholder="🔍 Search states" aria-label="Search states" value="${esc(U.q)}" oninput="U.q=this.value;$('#gridbox').innerHTML=tiles()"><div class="grid" id="gridbox">${tiles()}</div>`;

const board=()=>{const b=[["Adaeze",980],["Ibrahim",910],["Kelechi",860],["Funke",790],[S.user||"You",S.pts,1]].sort((a,b)=>b[1]-a[1]);return `<div class="lb"><b class="m">🏆 Top Five Leaderboard</b><div class="row">${b.map((x,i)=>`<span class="chip">${["🥇","🥈","🥉","4","5"][i]} ${x[2]?mypic(22):pic("user.png","🙂",22)} ${esc(x[0])} · ${x[1]}</span>`).join("")}</div></div>`};
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
