/* ===== USER SCREENS (one function per screen) ===== */
const VIEWS={};

// 1. LOGIN / SIGN UP
VIEWS.login=()=>{const up=U.mode=="up";
return `<button class="o" onclick="go('landing')">← Home page</button>${brand()}<div class="card"><h2>${up?"Create your account":"Welcome back"}</h2>
<p>${up?"Join NaijaStackForge: your states, your people, your community.":"Sign in to pick up where you left off."}</p>
<input id="u" placeholder="Username" aria-label="Username" value="${esc(U.u||S.user||"")}">
<div class="row"><input id="p" type="password" placeholder="Password (6 or more characters)" aria-label="Password" style="flex:1"><button class="o" aria-label="Show or hide password" onclick="U.pw=!U.pw;$('#p').type=U.pw?'text':'password';$('#pv').textContent=U.pw?'🙈':'👁'"><span id="pv">${U.pw?"🙈":"👁"}</span></button></div>
${up?`<input id="p2" type="password" placeholder="Repeat password" aria-label="Repeat password">`:""}
<div class="err" id="autherr">${U.err}</div><button class="full" onclick="${up?"signUp()":"cont()"}">${up?"Create account":"Sign in"}</button>
<p class="c" style="margin:8px">${up?`Already signed up? <a href="#" onclick="keepUser();U.mode='in';U.err='';R();return false"><b>Sign in</b></a>`:`New here? <a href="#" onclick="keepUser();U.mode='up';U.err='';R();return false"><b>Create an account</b></a>`}</p>
<p class="c">— or —</p><button class="o full" onclick="S.user='Guest'+(100+Math.random()*899|0);sv();go(S.state?'home':'welcome')">Continue as Guest</button>
<p class="c" style="margin:8px 0 0"><a href="#" style="color:#789;font-size:12px" onclick="adminAsk();return false">Admin</a></p></div>
<p class="demo c">Demo build: there is no server. Your account and password stay in this browser only, and the password is a device hint, not real security.</p>`};

// 2. WELCOME / ADVERTISING
VIEWS.welcome=()=>{const caps=["Celebrate in every state","Play December games","Chat with others","Earn points"],ic=["📚","🎮","💬","⭐"],lm=["🌴","🕌","🏛️","🪘","🏞️","🗿","🌉","🏰","⛰️","🌊","🌍","🎭"];
return `${brand()}<div class="card dk c"><h2>December Is Better Together</h2>
<div class="map">${lm.map((e,i)=>pic(`landmarks/${i+1}.jpg`,e,56)).join("")}</div>
<div class="row" style="justify-content:center;margin:12px 0">${ic.map((x,i)=>`<div class="chip" style="${U.slide==i?"outline:2px solid var(--m)":""}" onclick="U.slide=${i};R()">${x}<br>${caps[i]}</div>`).join("")}</div>
<div>${[0,1,2,3].map(i=>`<span onclick="U.slide=${i};R()" style="cursor:pointer;color:${U.slide==i?"var(--m)":"#fff6"}">●</span> `).join("")}</div>
<div class="row sp" style="margin-top:12px"><button class="o" onclick="go(S.state?'home':'select')">Skip</button><button onclick="go(S.state?'home':'select')">Get Started</button></div></div>`};

// 3. SELECT STATE
VIEWS.select=()=>`${brand()}<h2 class="c">Select Your State</h2>${grid()}`;

// 5. CHAT INFO (state + gender + date of birth)
VIEWS.chatinfo=()=>`${brand()}<h2 class="c">Chat Info</h2><p class="c demo">Pick your state, gender and date of birth. Chat is for ages 13 and over.</p>${grid()}
<div class="card"><b>Gender</b><div class="row" style="margin:6px 0"><button class="${U.gender=="Male"?"":"o"}" onclick="U.gender='Male';keepDob();R()">Male</button><button class="${U.gender=="Female"?"":"o"}" onclick="U.gender='Female';keepDob();R()">Female</button></div>
<b>Date of Birth</b><input type="date" id="dob" aria-label="Date of birth" value="${U.dob}"><div class="err">${U.err}</div><button class="full" onclick="chatNext()">Next</button></div>`;

// 6. PERSONAL CHAT (2 spaces)
VIEWS.chatlist=()=>`<button class="o" onclick="go('community')">← Community</button><div class="card dk c"><b>You can chat with only 2 people.</b><br>Choose one to start a conversation.<br><span class="m">2 / 2 Chats Available</span></div>
${(S.peers||[]).map((p,i)=>`<div class="card"><div class="row">${avatar(p.g,56)}<div><b>Chat Space ${i+1}</b><br><b>${p.n}</b> · ${p.g} · ${p.a} · ${p.s}</div></div><p>${p.bio}</p><div class="row">${p.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div><p>Born: ${p.born} · Age: ${p.a} · Match Score: <b>${p.score}%</b></p><button class="full" onclick="U.ci=${i};U.gm=false;go('chat')">Chat Now</button></div>`).join("")}
<div class="card dk">🛡️ <b>Safe &amp; Respectful</b><br>You are matched with the opposite gender and a similar age. Chats are one-to-one only, never groups.</div>
<p class="demo c">Demo: peers are sample profiles, not real people.</p>`;

// 7. CHAT + STATE KNOWLEDGE GAME
VIEWS.chat=()=>{const peers=S.peers||[],p=peers[U.ci]||peers[0];
if(!p)return `<button class="o" onclick="go('community')">← Community</button><div class="card"><h2>No chat yet</h2><p>Choose a chat space first and your match appears here.</p><button class="full" onclick="openChat()">Find my chat spaces</button></div>`;
const m=S.msgs[U.ci]||[],qs=getQs(),qn=U.qi%qs.length,Q=qs[qn];
return `<div class="row sp lb"><div class="row"><button class="o" aria-label="Back" onclick="go('chatlist')">←</button>${avatar(p.g,40)}<div><b>${p.n}</b><br><small class="m">● Online</small> <small>${p.g} · ${p.a} · ${p.s}</small></div></div>
<div class="row"><button onclick="U.gm=!U.gm;R()" style="padding:8px 10px;font-size:12px">🎮 State Game<br><small>Live in chat · ${S.pts} pts</small></button><button class="o" aria-label="Menu" onclick="U.menu=!U.menu;R()">⋮</button></div></div>
${U.menu?`<div class="card"><div style="cursor:pointer" onclick="S.msgs[U.ci]=[];sv();U.menu=false;R()">🗑 Clear this chat</div><div style="cursor:pointer;margin-top:8px" onclick="S.pts=0;sv();U.menu=false;R()">↺ Reset my points</div></div>`:""}
${U.gm?`<div class="card"><b>State Knowledge Game</b> · Question ${qn+1}/${qs.length}<div class="row sp"><span>You: <b>${S.pts}</b></span><span>${p.n}: <b>${U.peerPts}</b></span></div><p><b>${Q.q}</b></p>
${Q.o.map((x,i)=>`<button class="opt ${U.ans!=null?(i==Q.c?"ok":i==U.ans?"bad":""):""}" onclick="answer(${i})">${"ABCD"[i]}. ${x}</button>`).join("")}
${U.ans!=null?`<p><b>${U.ans==Q.c?"Correct! +10 pts":"Not quite. The answer is "+Q.o[Q.c]+"."}</b></p><button onclick="U.qi++;U.ans=null;R()">Next question</button>`:""}</div>`:""}
<div>${m.length?m.map(x=>`<div class="row" style="align-items:flex-end;${x.me?"flex-direction:row-reverse":""}">${x.me?mypic(28):avatar(p.g,28)}<div class="bub ${x.me?"me":""}">${x.t}<br><small>${x.time} ${x.me?"✓✓":""}</small></div></div>`).join(""):`<p class="c demo">Say hi to ${p.n} 👋</p>`}</div>
<div class="row" style="position:sticky;bottom:70px;background:var(--g);padding:6px 0"><button class="o" aria-label="Emoji" onclick="addEmoji()">😊</button><button class="o" aria-label="Attach" onclick="notice('Attachments are switched off in this demo.')">📎</button><input id="mi" style="flex:1;margin:0" placeholder="Type a message" aria-label="Message" onkeydown="if(event.key=='Enter')send()"><button aria-label="Send" onclick="send()">➤</button></div>`};

// 8. PROFILE
VIEWS.profile=()=>{const a=age(S.dob);return `<input placeholder="🔍 Search states" aria-label="Search states" value="${esc(U.pq)}" oninput="U.pq=this.value;$('#sr').innerHTML=srch()"><div id="sr" class="row" style="margin:6px 0">${srch()}</div>
${S.gender&&S.dob&&S.state?"":`<div class="card"><b>Complete your profile</b><p>Add your photo, gender, date of birth and state so you can chat and join the gift exchange.</p><button class="full" onclick="openSetup(false)">Complete profile</button></div>`}<div class="card dk c">${mypic(80)}<h2>${esc(S.user||"Guest")}</h2><span class="m">● Online</span><p>${S.gender||"—"} · ${a||"—"} · ${S.state||"—"}</p><button onclick="openSetup(false)">Edit Profile</button>
<div class="row" style="justify-content:space-around;margin-top:12px"><div><b>${S.pts}</b><br><small>Total Points</small></div><div><b>#${Math.max(1,6-Math.floor(S.pts/200))}</b><br><small>Rank</small></div><div><b>${S.games}</b><br><small>Games Played</small></div></div></div>
<div class="row">${["About","State","Activity"].map(t=>`<button class="${U.tab==t?"":"o"}" onclick="U.tab='${t}';R()">${t}</button>`).join("")}</div>
<div class="card">${U.tab=="About"?`<p>Username: <b>${esc(S.user||"Guest")}</b></p><p>Gender: ${S.gender||"—"}</p><p>Date of Birth: ${S.dob||"—"}</p><p>Age: ${a||"—"}</p><p>State: ${S.state||"—"}</p><p>Bio: ${esc(S.bio||"Not added yet.")}</p><p>Interests: ${(S.interests||[]).length?(S.interests||[]).map(t=>`<span class="tag">${t}</span>`).join(" "):"Not added yet."}</p><input type="file" id="pfile" accept="image/*" style="display:none" onchange="photoPick(this)"><button onclick="$('#pfile').click()">Change Picture</button>`:U.tab=="State"?`<p><b>${S.state||"—"}</b> · Capital ${cap(S.state)}</p><p>"${slog(S.state)}"</p><button onclick="go('select')">Change state</button>`:`<p>Points earned: ${S.pts}</p><p>Games played: ${S.games}</p><p>Chat spaces: 2</p><p>Daily streak: ${S.streak||0} 🔥</p><p>Kind acts logged: ${(S.kind||[]).length}</p>`}</div>`};
const srch=()=>U.pq?ST.filter(s=>s[0].toLowerCase().includes(U.pq.toLowerCase())).slice(0,8).map(s=>`<span class="chip" onclick="pick('${s[0]}')">${s[0]}</span>`).join("")||"<small>No match</small>":"";
