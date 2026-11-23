/* ===== UI HELPERS shared by all screens ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cap=n=>(ST.find(s=>s[0]==n)||["",""])[1];
const slog=n=>SL[n]||"Pride of Naija";
const age=d=>{if(!d)return 0;const b=new Date(d),t=new Date();let a=t.getFullYear()-b.getFullYear();if(t<new Date(t.getFullYear(),b.getMonth(),b.getDate()))a--;return a};
const slug=n=>n.toLowerCase().replace(/[^a-z]+/g,"-");

const flag=(w=44)=>`<svg width="${w}" height="${Math.round(w*.7)}" viewBox="0 0 30 21" role="img" aria-label="Nigerian flag"><rect width="30" height="21" rx="4" fill="#0a8a4f" stroke="#fff" stroke-opacity=".7"/><rect x="10" width="10" height="21" fill="#fff"/></svg>`;
// Shows your image if the file exists in assets/images, otherwise the emoji.
const pic=(file,fb,size=44)=>`<span class="pic" style="--s:${size}px"><i>${fb}</i><img src="assets/images/${file}" alt="" onerror="this.remove()"></span>`;
const brand=()=>`<div class="c" style="margin:12px 0">${flag()}<h1 style="font-size:30px">Naija<b>StackForge</b></h1><p class="m">Explore • Celebrate • Connect</p><p class="gold">🎄 DECEMBER EDITION · 2026</p></div>`;
const avatar=(g,size)=>pic(g=="Female"?"avatar-f.png":"avatar-m.png",g=="Female"?"👩🏾":"👨🏾",size);

// Guests can look around. Anything that plays, saves, posts or chats sends them to the login page.
const guestStop=()=>{if(!U.guest)return false;go("login");U.err="Log in or sign up to use this feature.";R();return true};
const startGuest=()=>{U.guest=true;go("home")};
const guestBar=()=>U.guest&&NAVVIEWS.includes(U.v)?`<div class="gbar"><span>👀 You're browsing as a guest. Log in to play, chat and join in.</span><button onclick="go('login')">Log in</button></div>`:"";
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
const nav=()=>{const act={statepage:"states",quiz:"games",chatlist:"community",chat:"community"}[U.v]||U.v;return `<nav class="nav" aria-label="Main">${[["home","🏠","Home"],["events","🎉","Events"],["states","🗺️","States"],["games","🎮","Games"],["community","💬","Community"],["profile","👤","Profile"]].map(x=>`<button class="${act==x[0]?"a":""}"${act==x[0]?' aria-current="page"':""} onclick="go('${x[0]}')"><span>${x[1]}</span>${x[2]}</button>`).join("")}</nav>`};
// State picker (used on Select Your State and Chat Info)
const tiles=()=>ST.filter(s=>s[0].toLowerCase().includes(U.q.toLowerCase())).map(s=>`<div class="st ${S.state==s[0]?"on":""}" onclick="${U.v=="states"?"viewState":"pick"}('${s[0]}')">${flag(26)}<br><b>${s[0]}</b><br><small>${s[1]}</small></div>`).join("")||`<p>No state matches "${esc(U.q)}".</p>`;
const grid=()=>`<input placeholder="🔍 Search states" aria-label="Search states" value="${esc(U.q)}" oninput="U.q=this.value;$('#gridbox').innerHTML=tiles()"><div class="grid" id="gridbox">${tiles()}</div>`;

const board=()=>{const b=[["Adaeze",980],["Ibrahim",910],["Kelechi",860],["Funke",790],[S.user||"You",S.pts,1]].sort((a,b)=>b[1]-a[1]);return `<div class="lb"><b class="m">🏆 Top Five Leaderboard</b><div class="row">${b.map((x,i)=>`<span class="chip">${["🥇","🥈","🥉","4","5"][i]} ${x[2]?mypic(22):pic("user.png","🙂",22)} ${esc(x[0])} · ${x[1]}</span>`).join("")}</div></div>`};