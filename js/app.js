/* ===== APP LOGIC: quiz builder, navigation, profile, start-up ===== */

// ---- Quiz: 30 questions per state, built once per state ----
const rng=seed=>()=>{seed=(seed*9301+49297)%233280;return seed/233280};
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const buildQ=(raw,r)=>{const right=raw[1][raw[2]],o=shuf(raw[1],r);return{q:raw[0],o,c:o.indexOf(right)}};
const QC={};
function getQs(){
  const s=S.state||"Lagos";if(QC[s])return QC[s];
  const r=rng([...s].reduce((a,c)=>a+c.charCodeAt(0),7));
  const caps=ST.map(x=>x[1]).filter(x=>x!=cap(s));
  const dyn=[[`What is the capital of ${s}?`,[cap(s),...shuf(caps,r).slice(0,3)],0],
             [`Which zone is ${s} in?`,[ZONE_OF[s],...shuf(Object.keys(ZONES).filter(z=>z!=ZONE_OF[s]),r).slice(0,3)],0]];
  if(SL[s])dyn.push([`Which slogan belongs to ${s}?`,[SL[s],...shuf(Object.values(SL).filter(x=>x!=SL[s]),r).slice(0,3)],0]);
  return QC[s]=[...dyn,...(STATE_Q[s]||[]),...shuf(GENERIC,r)].slice(0,30).map(x=>buildQ(x,r));
}

// ---- Navigation (log in, sign up and passwords live in js/auth.js; chat lives in js/chat.js) ----
const pick=n=>{S.state=n;sv();if(S.uid)pushProfile();if(U.v=="select")go("home");else R()};
const info=t=>{const s=S.state||"Lagos",txt=(STATE_INFO[s]||{})[t]||(t=="State Slogan"?`"${slog(s)}"`:`Demo content for ${s}. Add real ${t.toLowerCase()} details in js/data.js.`);openModal(`<h3>${t} · ${s}</h3><p>${txt}</p><button class="full" onclick="closeModal()">Close</button>`)};

// ---- Profile ----
const editP=()=>openModal(`<h3>Edit Profile</h3><input id="eu" value="${esc(S.user||"")}" placeholder="Username" aria-label="Username"><input id="eb" value="${esc(S.bio||"")}" placeholder="Short bio" aria-label="Bio"><button class="full" onclick="S.user=$('#eu').value.trim()||S.user;S.bio=$('#eb').value.slice(0,120);sv();closeModal()">Save changes</button>`);
const changePic=()=>{S.pic=["🧑🏾","👩🏾","👨🏾","😎","🦁","🌴"][Math.random()*6|0];sv();R()};

// ---- Start ----
// Returning, signed-in users go straight to Home. authInit() then checks the real session.
U.v=S.user&&S.state&&!S.out?"home":"landing";
R();
setInterval(tick,1000);
loadContent("content/site.json").then(d=>{if(!d)return;CONTENT.site=d;if(U.v=="landing")R()});
authInit();