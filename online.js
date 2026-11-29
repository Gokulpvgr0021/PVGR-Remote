'use strict';
/* NAUX PARTY — online rooms (Firebase Realtime Database + anonymous auth) */
const FBV='10.12.2',fb={ready:false,off:0},CFG=()=>window.NAUX_FIREBASE||{};
const cfgOK=()=>/^AIza/.test(CFG().apiKey||'')&&!/YOUR_/.test(CFG().databaseURL||'YOUR_');
let R=null,conS='Connecting';
const TS=()=>firebase.database.ServerValue.TIMESTAMP,now=()=>Date.now()+fb.off;
const isHost=()=>!!R&&R.d.hostId===fb.uid;
const up=o=>{const b='rooms/'+R.code+'/',x={[b+'last']:TS()};for(const k in o)x[b+k]=o[k];return fb.db.ref().update(x)};
const ids=()=>Object.entries(R.d.players||{}).filter(([i,p])=>p.on).sort((a,b)=>a[1].j-b[1].j).map(x=>x[0]);
const pn=u=>{const p=(R.d.players||{})[u];return p?esc(p.n):'Player'};
const loadJS=u=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>rej(new Error('Could not load '+u));document.head.appendChild(s)});
const connBadge=()=>`<span class="conn tag2" data-s="${conS}">● ${conS}</span>`;
function badge(){document.querySelectorAll('.conn').forEach(e=>{e.textContent='● '+conS;e.dataset.s=conS})}
async function fbInit(){
  if(fb.ready)return true;
  if(!cfgOK())throw new Error('Online setup is missing. Add your Firebase config in firebase-config.js (README step 1–3).');
  if(!navigator.onLine)throw new Error('You are offline.');
  const b=`https://www.gstatic.com/firebasejs/${FBV}/firebase-`;
  await loadJS(b+'app-compat.js');await loadJS(b+'auth-compat.js');await loadJS(b+'database-compat.js');
  firebase.initializeApp(CFG());fb.auth=firebase.auth();fb.db=firebase.database();
  await new Promise(r=>{const u=fb.auth.onAuthStateChanged(()=>{u();r()})});
  if(!fb.auth.currentUser)await fb.auth.signInAnonymously();
  fb.uid=fb.auth.currentUser.uid;
  fb.db.ref('.info/serverTimeOffset').on('value',s=>{fb.off=s.val()||0});
  fb.db.ref('.info/connected').on('value',s=>{conS=s.val()?'Connected':(navigator.onLine?'Reconnecting':'Offline');if(s.val()&&R)presence();badge()});
  fb.ready=true;return true}
window.addEventListener('offline',()=>{conS='Offline';badge()});
window.addEventListener('online',()=>{if(fb.ready&&conS==='Offline'){conS='Reconnecting';badge()}});
const readMe=()=>{const i=$('#myn');if(i){S.me.n=i.value.trim().slice(0,20);save()}};
const myP=()=>({n:S.me.n||'Player',a:S.me.a||'🦊'});
const code6=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);

function presence(){if(!R)return;const p=fb.db.ref(`rooms/${R.code}/players/${fb.uid}`);
  p.child('on').onDisconnect().set(false);p.child('ls').onDisconnect().set(TS());p.child('on').set(true).catch(()=>{})}
async function createRoom(){
  await fbInit();
  for(let i=0;i<8;i++){
    const c=code6(),room={code:c,hostId:fb.uid,created:TS(),last:TS(),players:{[fb.uid]:Object.assign(myP(),{j:TS(),on:true})},settings:{mood:'party'},dj:{mood:'party',playing:false}};
    try{await fb.db.ref('rooms/'+c).set(room);enter(c);go('room');return}catch(e){if(i===7)throw new Error('Could not create a room. Check your database rules.')}
  }}
async function joinRoom(c){
  await fbInit();const ref=fb.db.ref('rooms/'+c);let member=false;
  try{await ref.once('value');member=true}catch(e){}
  if(!member){try{await ref.child('players/'+fb.uid).set(Object.assign(myP(),{j:TS(),on:true}))}catch(e){throw new Error('Room not found, or you were removed from it.')}}
  enter(c);
  if(!member){const s=await ref.child('players').once('value'),ps=s.val()||{},me=ps[fb.uid];
    if(me&&Object.entries(ps).some(([u,p])=>u!==fb.uid&&p.n.toLowerCase()===me.n.toLowerCase()))ref.child('players/'+fb.uid+'/n').set((me.n.slice(0,16)+' '+(Object.keys(ps).length)).slice(0,20)).catch(()=>{})}
  go('room')}
function enter(c){R={code:c,d:{},ref:fb.db.ref('rooms/'+c),sig:'',gk:''};S.rc=c;save();
  R.ref.on('value',onRoom,()=>leaveLocal('Lost access to the room'));presence();
  R.hk=setInterval(()=>{if(!isHost())return;const o={};Object.entries(R.d.players||{}).forEach(([u,p])=>{if(!p.on&&p.ls&&now()-p.ls>6e5)o['players/'+u]=null});if(Object.keys(o).length)up(o).catch(()=>{})},30000);
  window.ensureYT&&ensureYT()}
function leaveLocal(msg){if(!R)return;try{R.ref.off();fb.db.ref(`rooms/${R.code}/players/${fb.uid}/on`).onDisconnect().cancel()}catch(e){}
  clearInterval(R.hk);clearTimeout(R.mt);clearTimeout(R.qt);R=null;S.rc='';save();window.djStop&&djStop();if(msg)toast(msg);go('party')}
async function leaveRoom(){if(!R)return;const c=R.code,d=R.d,others=Object.keys(d.players||{}).filter(i=>i!==fb.uid);
  try{if(isHost()){if(others.length){await up({hostId:others.find(i=>d.players[i].on)||others[0]})}else{await fb.db.ref('keys/'+c).remove().catch(()=>{});await fb.db.ref('rooms/'+c).remove();return leaveLocal('Room closed')}}
    await fb.db.ref(`rooms/${c}/players/${fb.uid}`).remove()}catch(e){}
  leaveLocal('You left the room')}

function onRoom(snap){
  const d=snap.val();
  if(!d){if(R&&R.seen)leaveLocal('The room was closed');return}
  if(!d.players||!d.players[fb.uid]){leaveLocal('You were removed from the room');return}
  const first=!R.seen;R.seen=true;R.d=d;
  migrate();
  const g=d.game,gk=g?g.type+':'+g.v+(g.g||''):'';
  if(gk!==R.gk||first){R.gk=gk;if(g&&(first?['home','party','join','room'].includes(cur):['room','og','party'].includes(cur)))go('og');else if(!g&&cur==='og')go('room')}
  else if(cur==='room')V.room();else if(cur==='og')ogDraw();
  hostTick();window.djOnRoom&&djOnRoom();badge()}
function migrate(){const d=R.d,h=d.players[d.hostId];if(h&&h.on){clearTimeout(R.mt);R.mt=0;return}if(R.mt)return;
  R.mt=setTimeout(()=>{R.mt=0;if(!R)return;const d=R.d,h=d.players[d.hostId];if(h&&h.on)return;
    const c=ids()[0];if(c!==fb.uid)return;
    R.ref.child('hostId').transaction(v=>v===d.hostId?fb.uid:undefined).then(r=>{if(r.committed)toast('You are now the host')}).catch(()=>{})},8000)}

/* ----- views ----- */
const GT={tod:'Truth or Dare',wyr:'Would You Rather',nhie:'Never Have I Ever',chal:'Challenge',acts:'Activity'};
const meCard=()=>`<div class="card"><h3>Your player</h3><input id="myn" maxlength="20" placeholder="Your name" value="${esc(S.me.n)}"><div class="chips">${AV.map(a=>`<button class="chip ${a===S.me.a?'on':''}" data-a="meav" data-k="${a}">${a}</button>`).join('')}</div></div>`;
V.party=()=>set(hd('Party Mode','🎉')+meCard()+(cfgOK()?'':'<div class="card"><b>Online setup needed</b><p class="mut">Add your Firebase config to firebase-config.js to switch on online rooms. Local party works without it. Steps are in the README.</p></div>')+(R?`<div class="card"><span class="tag2 l">In a room</span><div class="code">${R.code}</div><button class="btn" data-a="go" data-k="room">Return to room</button></div>`:'')+
`<div class="card"><span class="tag2">ONLINE PARTY</span><p>Friends join from their own phones with a 6-digit code.</p><div class="row"><button class="btn" data-a="oncreate">🌐 Create room</button><button class="btn pink" data-a="go" data-k="join">🔑 Join with code</button></div></div><div class="card"><span class="tag2 l">LOCAL PARTY</span><p>One phone, pass it around and take turns.</p><button class="btn blue" data-a="go" data-k="local">📱 Start local party</button></div>`);
V.join=()=>{const c=(location.hash.match(/join=(\d{6})/)||[])[1]||'';set(hd('Join a Room','🔑')+meCard()+`<div class="card"><p>Enter the 6-digit online room code, or a NAUX-XXXX local code from this phone.</p><div class="add"><input id="jc" inputmode="text" maxlength="9" placeholder="123456" value="${c}" autocapitalize="characters"><button class="btn sm" data-a="jgo">Join</button></div></div>`)};
A.meav=el=>{readMe();S.me.a=el.dataset.k;save();V[cur]()};
A.oncreate=async()=>{readMe();if(!S.me.n)return toast('Enter your name first');toast('Creating room…');try{await createRoom()}catch(e){toast(e.message)}};
A.jgo=async()=>{readMe();const c=$('#jc').value.trim().toUpperCase();
  if(/^\d{6}$/.test(c)){if(!S.me.n)return toast('Enter your name first');toast('Joining…');try{await joinRoom(c);history.replaceState({v:'room'},'',location.pathname)}catch(e){toast(e.message)}}
  else if(c&&c===S.room){toast('Welcome back');go('local')}else toast('Enter a 6-digit room code')};
const link=()=>location.origin+location.pathname+'#join='+R.code;
A.ccopy=async()=>{try{await navigator.clipboard.writeText(R.code);toast('Room code copied')}catch(e){prompt('Copy this code',R.code)}};
A.cshare=async()=>{const x={title:'NAUX PARTY',text:'Join my NAUX party. Room code '+R.code,url:link()};
  if(navigator.share){try{await navigator.share(x)}catch(e){}}else{try{await navigator.clipboard.writeText(x.text+' '+x.url);toast('Invite link copied')}catch(e){prompt('Copy invite',x.url)}}};
A.leave=()=>{if(confirm('Leave this room?'))leaveRoom()};
A.kick=el=>{if(!isHost()||!confirm('Remove '+(R.d.players[el.dataset.k]||{}).n+'?'))return;up({['players/'+el.dataset.k]:null,['kicked/'+el.dataset.k]:true}).catch(()=>toast('Could not remove'))};
A.mkhost=el=>{if(!isHost())return;up({hostId:el.dataset.k}).then(()=>toast('Host transferred')).catch(()=>toast('Could not transfer'))};
V.room=()=>{if(!R)return go('party');const d=R.d,ps=Object.entries(d.players||{}).sort((a,b)=>a[1].j-b[1].j),h=isHost(),g=d.game;
  set(`<div class="hd"><button class="back" data-a="go" data-k="party" aria-label="Back">‹</button><h1>🌐 Online Party</h1></div><div class="card">${connBadge()} <span class="tag2 l">${h?'You are host':'Host: '+pn(d.hostId)}</span><div class="code">${R.code}</div><div class="row"><button class="btn" data-a="ccopy">📋 Copy code</button><button class="btn pink" data-a="cshare">📤 Share room</button></div></div>
<div class="card"><h3>Players (${ps.length})</h3>${ps.map(([id,p])=>`<div class="pl"><span>${esc(p.a)}</span><b>${esc(p.n)}${id===fb.uid?' (you)':''}${id===d.hostId?' 👑':''} <small>${p.on?'🟢 online':'⚪ offline'}</small></b>${h&&id!==fb.uid?`<button class="btn sm ghost" data-a="mkhost" data-k="${id}" aria-label="Make host">👑</button><button class="x" data-a="kick" data-k="${id}" aria-label="Remove player">✕</button>`:''}</div>`).join('')}</div>
${g?`<div class="row"><button class="btn" data-a="go" data-k="og">▶ Open running game</button></div>`:''}
${h?`<h3>Start a game</h3><select id="oqc" aria-label="Quiz category"><option>Mixed</option>${QC.map(c=>`<option>${c}</option>`).join('')}</select><div class="grid">${[['tod','🎭','Truth or Dare'],['wyr','🤔','Would You Rather'],['nhie','🙈','Never Have I Ever'],['chal','🔥','Challenge'],['acts','🎤','Activities'],['quiz','🧠','Quiz'],['wheel','🎡','Wheel']].map((x,i)=>`<button class="tile" style="--h:${i*45+90}" data-a="ogstart" data-k="${x[0]}"><span>${x[1]}</span>${x[2]}</button>`).join('')}</div>`:'<p class="mut">The host picks the games. They show up on your screen automatically.</p>'}
<div class="row"><button class="btn pink" data-a="go" data-k="aidj">🤖 AI Auto DJ</button><button class="btn ghost" data-a="leave">Leave room</button></div>`);
  window.audioBanner&&audioBanner()};

/* ----- games ----- */
const nextTurn=g=>{const a=ids();return a[(a.indexOf(g.turn)+1)%a.length]||fb.uid};
A.ogstart=async el=>{if(!isHost())return;const k=el.dataset.k,qc=$('#oqc'),v=((R.d.game||{}).v||0)+1,base={v,turn:ids()[0]||fb.uid};let g;
  if(k==='quiz'){const c=el.dataset.c||(qc&&qc.value)||'Mixed',pool=c==='Mixed'?Q:Q.filter(q=>q[0]===c),qs=[],a=[];shuf(pool).slice(0,10).forEach(q=>{const o=shuf(q.slice(2));qs.push({q:q[1],c:q[0],o});a.push(o.indexOf(q[2]))});
    try{await fb.db.ref('keys/'+R.code).set({a})}catch(e){return toast('Could not start quiz')}
    g={type:'quiz',cat:c,qs,i:0,ph:'q',st:TS(),v};await up({game:g,scores:null,answers:null,gv:null});return go('og')}
  if(k==='wheel')g={type:'wheel',opts:S.wheel.slice(),res:-1,rot:0,pr:0,v};
  else g=Object.assign({type:'card',g:k,cat:k==='tod'?'Friends':k==='chal'?'Funny':k==='nhie'?'Funny':'',txt:'',sub:'',a:'',b:''},base);
  await up({game:g,gv:null});go('og')};
A.ogcat=el=>{if(isHost())up({'game/cat':el.dataset.k})};
A.ogturn=()=>{if(isHost())up({'game/turn':nextTurn(R.d.game)})};
A.ogend=()=>{if(isHost()&&confirm('End this game for everyone?'))up({game:null,gv:null,answers:null,scores:null}).then(()=>fb.db.ref('keys/'+R.code).remove().catch(()=>{}))};
A.ogdraw=el=>{if(!isHost())return;const g=R.d.game,k=el.dataset.k;let o={};
  if(g.g==='tod'){const kind=k==='rand'?pick(['truth','dare']):k;o={txt:pick(TOD[g.cat][kind==='truth'?0:1].concat(S.custom.tod.filter(c=>c.t===kind).map(c=>c.x))),sub:(kind==='truth'?'Truth':'Dare')+' · '+g.cat}}
  else if(g.g==='chal')o={txt:pick(CH[g.cat].concat(S.custom.chal)),sub:g.cat};
  else if(g.g==='acts')o={txt:pick(ACT.concat(S.custom.act)),sub:'Activity'};
  else if(g.g==='nhie')o={txt:pick(NH[g.cat].concat(S.custom.nhie.map(x=>/^never/i.test(x)?x:'Never have I ever '+x))),sub:g.cat};
  else{const[a,b]=pick(WYR.concat(S.custom.wyr)).split('|');o={txt:'Would you rather…',a,b,sub:''}}
  const x={gv:null};for(const i in o)x['game/'+i]=o[i];x['game/v']=g.v+1;x['game/turn']=nextTurn(g);up(x)};
A.ogvote=el=>{fb.db.ref(`rooms/${R.code}/gv/${fb.uid}`).set(el.dataset.k).catch(()=>toast('Vote failed'))};
A.ogspin=()=>{const g=R.d.game;if(!isHost()||g.opts.length<2)return toast('Add at least 2 options');const n=g.opts.length,seg=360/n,res=Math.random()*n|0,a=(res+.12+Math.random()*.76)*seg,rot=Math.floor(g.rot/360)*360+360*5+(360-a)%360;
  up({'game/res':res,'game/pr':g.rot,'game/rot':rot,'game/v':g.v+1,'game/t0':TS()})};
A.ogw=el=>{if(!isHost())return;const g=R.d.game,k=el.dataset.k;let o=g.opts.slice();
  if(k==='rm'&&g.res>=0)o.splice(g.res,1);else if(k==='pl')o=Object.values(R.d.players).map(p=>p.n);else if(k==='reset')o=DEF.wheel.slice();else return;
  up({'game/opts':o,'game/res':-1,'game/rot':0,'game/pr':0,'game/v':g.v+1})};
A.oqa=el=>{const g=R.d.game;if(g.ph!=='q'||g.pz)return;fb.db.ref(`rooms/${R.code}/answers/${fb.uid}/${g.i}`).set({a:+el.dataset.k,t:TS()}).then(()=>fx(600)).catch(()=>toast('Answer not saved'))};
A.oqpause=()=>{const g=R.d.game;if(!isHost())return;g.pz?up({'game/pz':null,'game/pa':null,'game/st':g.st+(now()-g.pa)}):up({'game/pz':true,'game/pa':now()})};
A.oqrestart=()=>{if(isHost())A.ogstart({dataset:{k:'quiz',c:R.d.game.cat}})};
function hostTick(){if(!isHost()||!R.d.game)return;const d=R.d,g=d.game;clearTimeout(R.qt);if(g.type!=='quiz'||g.pz||g.ph==='end')return;
  if(g.ph==='q'){const n=ids().length,ans=Object.values(d.answers||{}).filter(a=>a&&a[g.i]).length,left=g.st+15000-now();
    if(ans>=n||left<=0)qreveal();else R.qt=setTimeout(hostTick,Math.min(left,1000)+40)}
  else if(g.ph==='rev'){R.qt=setTimeout(()=>{const x=R&&R.d.game;if(isHost()&&x&&x.ph==='rev'&&x.i===g.i)qnext()},5000)}}
async function qreveal(){if(R.rv)return;R.rv=1;try{const g=R.d.game,k=(await fb.db.ref('keys/'+R.code).once('value')).val(),ci=k.a[g.i],o={'game/ph':'rev','game/ci':ci};
  Object.entries(R.d.answers||{}).forEach(([u,a])=>{const x=a&&a[g.i];if(x&&x.a===ci)o['scores/'+u]=((R.d.scores||{})[u]||0)+100+Math.max(0,15-Math.floor((x.t-g.st)/1000))*10});
  await up(o)}catch(e){toast('Could not reveal the answer')}R.rv=0}
function qnext(){const g=R.d.game;if(g.i+1>=g.qs.length){hist('Online quiz',Object.keys(R.d.scores||{}).length+' scores');return up({'game/ph':'end'})}up({'game/i':g.i+1,'game/ph':'q','game/ci':null,'game/st':TS()})}
const board=()=>{const sc=R.d.scores||{};return `<ul class="lb">${Object.entries(R.d.players).map(([u,p])=>[p.n,sc[u]||0]).sort((a,b)=>b[1]-a[1]).map((x,i)=>`<li><span>${i+1}. ${esc(x[0])}</span><b>${x[1]}</b></li>`).join('')}</ul>`};
V.og=()=>{if(!R||!R.d.game)return go(R?'room':'party');ogDraw(true)};
function ogDraw(force){if(!R||!R.d.game||cur!=='og')return;const d=R.d,g=d.game,h=isHost(),
  sig=JSON.stringify([g,d.gv,Object.values(d.answers||{}).map(a=>Object.keys(a||{}).length),d.scores,d.hostId]);if(!force&&sig===R.sig)return;R.sig=sig;clearInterval(window.ogti);
  const head=t=>`<div class="hd"><button class="back" data-a="go" data-k="room" aria-label="Back to room">‹</button><h1>${t}</h1></div>${connBadge()}`;
  const endBtn=h?'<div class="row"><button class="btn ghost" data-a="ogend">End game</button></div>':'';
  if(g.type==='card'){const T=g.g,gv=d.gv||{},mine=gv[fb.uid],cats=T==='tod'?Object.keys(TOD):T==='chal'?Object.keys(CH):T==='nhie'?Object.keys(NH):null;let body='';
    if(T==='wyr'){const c=[0,0];Object.values(gv).forEach(x=>c[+x]++);const t=c[0]+c[1];
      body=g.a?(mine===undefined?`<button class="vote" data-a="ogvote" data-k="0"><em>A. ${esc(g.a)}</em></button><button class="vote" data-a="ogvote" data-k="1"><em>B. ${esc(g.b)}</em></button>`:[g.a,g.b].map((x,i)=>`<div class="vote"><i style="width:${t?Math.round(c[i]/t*100):0}%"></i><em>${'AB'[i]}. ${esc(x)}</em><b>${c[i]}</b></div>`).join('')+`<small class="mut">${t}/${ids().length} voted</small>`):'<div class="card big">Waiting for the host…</div>'}
    else{body=`<div class="card big">${g.txt?`<small>${esc(g.sub)}</small><br>${esc(g.txt)}`:'Waiting for the host…'}</div>`;
      if(T==='nhie'&&g.txt){const hv=Object.entries(gv).filter(x=>x[1]==='h').map(x=>pn(x[0])),nv=Object.values(gv).filter(x=>x==='n').length;
        body+=mine===undefined?`<div class="row"><button class="btn pink" data-a="ogvote" data-k="h">🙋 I have</button><button class="btn blue" data-a="ogvote" data-k="n">😇 Never</button></div>`:`<div class="card"><b>Have done it (${hv.length}):</b> ${hv.join(', ')||'nobody'}<br><b>Never (${nv})</b></div>`}}
    const ctl=h?`<div class="row">${T==='tod'?'<button class="btn" data-a="ogdraw" data-k="truth">Truth</button><button class="btn pink" data-a="ogdraw" data-k="dare">Dare</button><button class="btn blue" data-a="ogdraw" data-k="rand">Random</button>':'<button class="btn" data-a="ogdraw">New one</button>'}</div>`:'';
    set(head('🎮 '+GT[T])+(T==='wyr'?'':`<div class="turn"><span style="font-size:1.8rem">🎯</span><b>${pn(g.turn)}'s turn</b>${h?'<button data-a="ogturn">Next player</button>':''}</div>`)+(cats?(h?chips(cats,g.cat,'ogcat'):`<small class="mut">Category: ${esc(g.cat)}</small>`):'')+body+ctl+endBtn)}
  else if(g.type==='wheel'){const fresh=R.wv!==g.v;R.wv=g.v;set(head('🎡 Spin the Wheel')+`<div class="wrap"><canvas id="wc" width="320" height="320" style="transform:rotate(${fresh?g.pr:g.rot}deg)"></canvas></div><div class="card big" id="wr" style="min-height:80px;font-size:1.3rem">${g.res>=0&&!fresh?'🎉 '+esc(g.opts[g.res]):g.opts.length<2?'Add at least 2 options':'Waiting for a spin'}</div>`+(h?`<div class="row"><button class="btn" data-a="ogspin">🎡 Spin</button><button class="btn pink" data-a="ogw" data-k="rm">Remove winner</button></div><div class="row"><button class="btn ghost" data-a="ogw" data-k="pl">Use players</button><button class="btn ghost" data-a="ogw" data-k="reset">Reset</button></div>`:'')+endBtn);
    drawW(g.opts);if(fresh&&g.res>=0&&g.t0){requestAnimationFrame(()=>requestAnimationFrame(()=>{const c=$('#wc');if(c)c.style.transform=`rotate(${g.rot}deg)`}));setTimeout(()=>{const r=$('#wr');if(r&&cur==='og'&&R&&R.wv===g.v){r.innerHTML='🎉 '+esc(g.opts[g.res]);fx(880)}},4400)}}
  else if(g.type==='quiz'){const q=g.qs[g.i],my=((d.answers||{})[fb.uid]||{})[g.i];
    if(g.ph==='end'){const ws=Object.entries(d.scores||{}).sort((a,b)=>b[1]-a[1])[0];set(head('🏁 Quiz finished')+`<div class="card"><div class="score">${ws?pn(ws[0]):'—'}</div><p style="text-align:center">wins${ws?' with '+ws[1]+' points':''}</p>${board()}</div>`+(h?'<div class="row"><button class="btn" data-a="oqrestart">Restart quiz</button></div>':'')+endBtn);return}
    set(head('🧠 Online Quiz')+`<div class="tl"><span>Question ${g.i+1}/${g.qs.length} · ${esc(q.c)}</span><span id="oqt">15s</span></div><div class="bar"><i id="oqb" style="width:100%"></i></div><div class="card"><h2>${esc(q.q)}</h2>${q.o.map((o,i)=>`<button class="opt ${g.ph==='rev'?(i===g.ci?'ok':(my&&my.a===i?'no':'')):(my&&my.a===i?'on':'')}" data-a="oqa" data-k="${i}" ${my||g.ph!=='q'||g.pz?'disabled':''}>${esc(o)}</button>`).join('')}${my&&g.ph==='q'?'<small class="mut">Locked in ✓ waiting for others</small>':''}</div><div class="card"><h3>Scores</h3>${board()}</div>`+(h?`<div class="row"><button class="btn ghost" data-a="oqpause">${g.pz?'▶ Resume':'⏸ Pause'}</button><button class="btn ghost" data-a="oqrestart">↺ Restart</button></div>`:'')+endBtn);
    const tick=()=>{const e=g.ph==='q'?(g.pz?g.pa:now())-g.st:15000,l=Math.max(0,15-e/1000),t=$('#oqt'),b=$('#oqb');if(t){t.textContent=(g.pz?'⏸ ':'')+Math.ceil(l)+'s';b.style.width=l/15*100+'%'}};tick();if(g.ph==='q')window.ogti=setInterval(tick,300)}}

/* ----- boot: invite links and refresh recovery ----- */
async function autoRejoin(){const c=S.rc;if(!c||!cfgOK()||!navigator.onLine)return;
  try{await fbInit();await fb.db.ref('rooms/'+c).once('value');enter(c);if(cur==='home')go('room')}catch(e){S.rc='';save()}}
if(/#join=\d{6}/.test(location.hash))setTimeout(()=>go('join'),0);else autoRejoin();
