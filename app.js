'use strict';
/* ---------- helpers & storage ---------- */
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.random()*a.length|0];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='naux_party_v1';
const DEF={theme:'dark',sfx:true,vib:true,vol:.8,players:[],custom:{tod:[],wyr:[],nhie:[],chal:[],act:[]},wheel:['Pizza','Movie night','Karaoke','Dance-off'],hist:[],scores:[],votes:{},room:''};
let S;
try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=Object.assign({},DEF)}
S.custom=Object.assign({},DEF.custom,S.custom||{});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Storage is full or blocked')}};
// Multiplayer room helpers are provided by online.js (Firebase RTDB).
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)};
let ac;const fx=(f=520)=>{if(S.vib&&navigator.vibrate)navigator.vibrate(20);if(!S.sfx)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.09*S.vol;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.07)}catch(e){}};
const AV=['🦊','🐼','🦁','🐸','🐙','🦄','🐯','🐵','🐧','🦖','👽','🤖'];
const hist=(g,d)=>{S.hist.unshift({g,d,t:new Date().toLocaleString()});S.hist=S.hist.slice(0,60);save()};

/* ---------- content ---------- */
const TOD={
Friends:[["Who in this room would you trust with your phone password?","What's the most embarrassing thing you've done in front of a friend?","Which friend here do you secretly annoy the most?"],["Do your best impression of someone here until they guess.","Let the group post a story from your phone.","Give each person a compliment in 10 seconds."]],
Funny:[["What's the weirdest thing you've ever Googled?","What's your most useless talent?","What's the silliest lie you told as a kid?"],["Talk like a news reporter until your next turn.","Do 10 jumping jacks while singing a lullaby.","Walk like a runway model across the room."]],
Couples:[["What was your first impression of your partner?","What small thing makes you fall for someone?","What's the best date you've ever had?"],["Say three things you love about your partner.","Slow dance with someone for 20 seconds.","Recreate your first-meeting scene."]],
Crazy:[["What's the wildest thing you've done on a dare?","What's the craziest rumour you've heard about yourself?","What's the most reckless thing you've done on a trip?"],["Do an animal impression for 30 seconds.","Speak only in rhymes for two rounds.","Try to lick your elbow. Everyone watches."]],
Clean:[["What's your favourite childhood memory?","Which food could you eat every day?","What's your dream holiday?"],["Sing the chorus of your favourite song.","Tell a joke. Everyone rates it.","Draw a cat with your eyes closed."]],
Adults:[["What's your biggest red flag in dating?","What's the most daring message you've ever sent?","What's the worst date you've been on?"],["Send a cheeky 'thinking of you' text to a friend.","Show the last photo in your gallery.","Let the group read your most recent chat emoji."]]};
const WYR=["Be able to fly|Be invisible","Never use a phone again|Never watch a movie again","Always speak in rhyme|Always sing instead of talk","Have no eyebrows|Have no eyelashes","Fight 1 horse-sized duck|Fight 100 duck-sized horses","Live without music|Live without movies","Be famous but broke|Be rich but unknown","Eat only sweets forever|Eat only spicy food forever","Know how you die|Know when you die","Have a rewind button|Have a pause button for life","Be 10 years older|Be 10 years younger","Have unlimited biryani|Have unlimited pizza","Talk to animals|Speak every language","Never be late|Never be bored","Lose your phone for a month|Lose your wallet for a month","Dance every time you hear music|Sing every time you hear a question","Be a superhero|Be a movie star","Travel to the past|Travel to the future","Have free travel for life|Have free food for life","Wake up at 4am daily|Sleep at 8pm daily","Always have to whisper|Always have to shout","Have a personal chef|Have a personal driver","Always be cold|Always be hot","Skip every Monday|Add an extra Sunday","Have a pet dragon|Have a pet unicorn"];
const NH={Funny:["Never have I ever fallen asleep in a movie theatre.","Never have I ever laughed at the wrong time.","Never have I ever walked into a glass door.","Never have I ever sent a text to the wrong person.","Never have I ever pretended to be on a call to avoid someone."],
Party:["Never have I ever danced on a table.","Never have I ever lost my phone at a party.","Never have I ever sung karaoke.","Never have I ever stayed up all night.","Never have I ever crashed a party."],
Friends:["Never have I ever kept a friend's secret for years.","Never have I ever eaten a friend's food without asking.","Never have I ever ghosted a group chat.","Never have I ever forgotten a friend's birthday.","Never have I ever borrowed something and never returned it."]};
const CH={Funny:["Say the alphabet backwards.","Hold a straight face while everyone tries to make you laugh.","Invent a new word and use it in a sentence."],Dance:["Do a 20-second freestyle dance.","Copy the dance of the player to your left.","Dance without moving your feet."],Acting:["Act out a famous scene without words.","Be a dramatic movie villain for 30 seconds.","Cry on cue, then laugh instantly."],Singing:["Sing the happy birthday song in opera style.","Sing a song using only 'la la'.","Rap about the person on your right."],Friends:["Tell a nice story about the friend on your left.","Swap seats with someone and take their role for a round.","Give everyone a nickname."],Couples:["Say your partner's best habit in one line.","Act out how you two first met.","Hold eye contact for 15 seconds without laughing."],Party:["Start a conga line.","Make a toast to the whole room.","Be the DJ: pick the next song with a crazy intro."]};
const ACT=["Dance challenge: 30 seconds, no stopping","Sing a song with the wrong lyrics","Mimic someone in the room","Tell a funny story from your childhood","Give someone a nickname","Act like a movie character, others guess","Speak in a robot voice for one round","Do a slow-motion replay of something you did today","Describe your day like a sports commentator","Make up a short ad for any object nearby","Do your best Tamil movie dialogue","Balance something on your head for 20 seconds"];
const QC=['General knowledge','Movies','Music','Tamil cinema','English movies','Sports','Funny questions','Friends quiz'];
const Q=[
['General knowledge','What is the capital of Japan?','Tokyo','Kyoto','Osaka','Seoul'],['General knowledge','Which planet is called the Red Planet?','Mars','Venus','Jupiter','Mercury'],['General knowledge','How many continents are there?','7','5','6','8'],['General knowledge','Which is the largest ocean?','Pacific','Atlantic','Indian','Arctic'],
['Movies','Which movie features the line "I\'ll be back"?','The Terminator','Rocky','Predator','Die Hard'],['Movies','Who directed Inception?','Christopher Nolan','Steven Spielberg','James Cameron','Ridley Scott'],['Movies','Which film has a ship called the Titanic?','Titanic','Poseidon','Avatar','Jaws'],
['Music','How many strings does a standard guitar have?','6','4','5','7'],['Music','Who is known as the "King of Pop"?','Michael Jackson','Elvis Presley','Prince','Usher'],['Music','Which instrument has 88 keys?','Piano','Violin','Flute','Harp'],['Music','Who composed the song "Jai Ho"?','A. R. Rahman','Ilaiyaraaja','Anirudh','Pritam'],
['Tamil cinema','Who is known as "Thalaivar"?','Rajinikanth','Vijay','Ajith','Suriya'],['Tamil cinema','Who is called "Ulaga Nayagan"?','Kamal Haasan','Sivaji Ganesan','Vikram','Dhanush'],['Tamil cinema','Who directed the film Vikram (2022)?','Lokesh Kanagaraj','Shankar','Atlee','Vetrimaaran'],['Tamil cinema','Who directed Enthiran (Robot)?','Shankar','Mani Ratnam','K. V. Anand','Gautham Menon'],['Tamil cinema','Who directed Ponniyin Selvan?','Mani Ratnam','Shankar','Bala','Cheran'],['Tamil cinema','Who composed music for Roja (1992)?','A. R. Rahman','Yuvan Shankar Raja','Harris Jayaraj','Deva'],['Tamil cinema','Which film features the character "Kaithi" Dilli?','Kaithi','Master','Leo','Theri'],
['English movies','Which movie features a character called Jack Sparrow?','Pirates of the Caribbean','Treasure Island','Hook','Aladdin'],['English movies','In Harry Potter, what is the school called?','Hogwarts','Beauxbatons','Durmstrang','Ilvermorny'],['English movies','Which studio made Toy Story?','Pixar','DreamWorks','Illumination','Ghibli'],
['Sports','How many players are on a football (soccer) team on the pitch?','11','9','10','12'],['Sports','In which sport do you slam dunk?','Basketball','Volleyball','Tennis','Handball'],['Sports','How many Grand Slam events are in tennis each year?','4','3','5','6'],['Sports','How many players in a cricket team?','11','10','12','9'],
['Funny questions','What do you call a sleeping bull?','A bulldozer','A cow-ch','A snore-ox','A moo-nap'],['Funny questions','Why did the scarecrow win an award?','He was outstanding in his field','He was scary','He was tall','He never slept'],['Funny questions','What do you call cheese that is not yours?','Nacho cheese','Blue cheese','Mine cheese','Feta'],
['Friends quiz','In a group trip, who usually forgets the tickets?','The planner','The driver','The photographer','Nobody'],['Friends quiz','Best way to end a fight with a friend?','Share food','Ignore them','Block them','Post about it'],['Friends quiz','What is the golden rule of a party playlist?','Everyone gets a song','Only the host picks','No sad songs ever','Play it silent']];
const HOME=[['dj','🎧','DJ Music Player'],['rand','🎲','Random Party Game'],['tod','🎭','Truth or Dare'],['wyr','🤔','Would You Rather'],['nhie','🙈','Never Have I Ever'],['chal','🔥','Random Challenge'],['quiz','🧠','Party Quiz'],['wheel','🎡','Spin the Wheel'],['party','🎉','Party Mode'],['quick','⚡','Quick Games'],['acts','🎤','Party Activities']];

/* ---------- UI helpers & router ---------- */
const V={},A={};let cur='home',party=false,turn=0,qt=null;
const set=h=>{$('#main').innerHTML=h};
const hd=(t,i)=>`<div class="hd"><button class="back" data-a="go" data-k="home" aria-label="Back to home">‹</button><h1>${i} ${t}</h1></div>`;
const chips=(list,sel,a)=>`<div class="chips">${list.map(c=>`<button class="chip ${c===sel?'on':''}" data-a="${a}" data-k="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
const who=()=>{const r=window.NAUX_MP?.room;if(r)return r.players?.length?r.players[(r.turn||0)%r.players.length]:null;return S.players.length?S.players[turn%S.players.length]:null};
const turnBar=()=>party&&who()?`<div class="turn"><span style="font-size:1.8rem">${who().a}</span><b>${esc(who().n)}'s turn</b><button data-a="nextp">Next player</button></div>`:'<span class="turn" hidden></span>';
const addBox=(k,ph,extra='')=>`<div class="card"><small>Add your own</small><div class="add">${extra}<input id="add_${k}" placeholder="${ph}" maxlength="140"><button class="btn sm" data-a="add" data-k="${k}">Add</button></div><small>${S.custom[k].length} saved on this device</small></div>`;
function go(v,np){clearInterval(qt);if(v==='rand')v=pick(['tod','wyr','nhie','chal','quiz','wheel','acts','quick']);cur=v;if(!np)try{history.pushState({v},'')}catch(e){}(V[v]||V.home)();requestAnimationFrame(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});document.documentElement.scrollTop=0;document.body.scrollTop=0;$('#main')?.scrollTo?.(0,0)});document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===cur))}
A.go=el=>go(el.dataset.k);
A.nextp=()=>{if(window.NAUX_MP?.room){if(!window.NAUX_MP.isHost())return toast('Host advances turns');window.NAUX_MP.nextTurn();return}turn++;document.querySelectorAll('.turn').forEach(t=>t.outerHTML=turnBar())};
A.rndp=()=>{if(!S.players.length)return toast('Add players in Party Mode first');party=true;turn=Math.random()*S.players.length|0;document.querySelectorAll('.turn').forEach(t=>t.outerHTML=turnBar());toast(who().n+' is up!')};
A.add=el=>{const k=el.dataset.k,i=$('#add_'+k),v=i.value.trim();if(!v)return toast('Type something first');
 if(k==='tod')S.custom.tod.push({t:$('#add_tod_t').value,x:v});
 else if(k==='wyr'){const b=$('#add_wyr2').value.trim();if(!b)return toast('Fill in both options');S.custom.wyr.push(v+'|'+b)}
 else S.custom[k].push(v);
 save();toast('Added ✓');V[cur]()};
const rndBtn=(a,l,c='')=>`<button class="btn ${c}" data-a="${a}">${l}</button>`;

/* ---------- home ---------- */
V.home=()=>set(`<div class="logo">PVGR<br>PARTY</div><p class="tag">The aux, handled.</p>
<div class="row"><button class="btn" data-a="go" data-k="party">🎉 Start a Party</button><button class="btn pink" data-a="go" data-k="join">🔑 Join a Room</button></div>
<div class="grid">${HOME.map((h,i)=>`<button class="tile" style="--h:${i*33+90}" data-a="go" data-k="${h[0]}"><span>${h[1]}</span>${h[2]}</button>`).join('')}</div>`);

/* ---------- truth or dare ---------- */
let tod={cat:'Friends',last:'truth'};
V.tod=()=>set(hd('Truth or Dare','🎭')+turnBar()+chips(Object.keys(TOD),tod.cat,'todcat')+`<div class="card big" id="out">Pick Truth or Dare</div><div class="row"><button class="btn" data-a="tod" data-k="truth">Truth</button><button class="btn pink" data-a="tod" data-k="dare">Dare</button><button class="btn blue" data-a="tod" data-k="rand">Random</button></div><div class="row"><button class="btn ghost" data-a="tod" data-k="again">⏭ Skip</button><button class="btn ghost" data-a="rndp">🎯 Random player</button></div>`+addBox('tod','Your own truth or dare','<select id="add_tod_t" style="flex:0 0 100px"><option value="truth">Truth</option><option value="dare">Dare</option></select>'));
A.todcat=el=>{tod.cat=el.dataset.k;V.tod()};
A.tod=el=>{let k=el.dataset.k;if(k==='rand')k=pick(['truth','dare']);if(k==='again')k=tod.last;tod.last=k;
 const pool=TOD[tod.cat][k==='truth'?0:1].concat(S.custom.tod.filter(c=>c.t===k).map(c=>c.x));
 $('#out').innerHTML=`<small>${k==='truth'?'Truth':'Dare'} · ${tod.cat}</small><br>${esc(pick(pool))}`};

/* ---------- would you rather ---------- */
let wy={q:null};
V.wyr=()=>{wy.q=pick(WYR.concat(S.custom.wyr));const[a,b]=wy.q.split('|');
 set(hd('Would You Rather','🤔')+`<div id="wq"><button class="vote" data-a="wv" data-k="0"><em>A. ${esc(a)}</em></button><small class="mut" style="display:block;text-align:center">or</small><button class="vote" data-a="wv" data-k="1"><em>B. ${esc(b)}</em></button></div><div class="row"><button class="btn" data-a="wnext">Next question</button></div>`+addBox('wyr','Option A','<input id="add_wyr2" placeholder="Option B" maxlength="140">'.replace('<input','<input style="flex:1 1 160px"')))};
A.wv=el=>{const k=wy.q,v=S.votes[k]||[0,0];v[+el.dataset.k]++;S.votes[k]=v;save();const t=v[0]+v[1],[a,b]=k.split('|'),p=[Math.round(v[0]/t*100),Math.round(v[1]/t*100)];
 $('#wq').innerHTML=[a,b].map((x,i)=>`<div class="vote"><i style="width:${p[i]}%"></i><em>${'AB'[i]}. ${esc(x)}</em><b>${p[i]}%</b></div>`).join('')+`<small class="mut">Based on ${t} vote${t>1?'s':''} on this device</small>`};
A.wnext=()=>V.wyr();

/* ---------- never have I ever ---------- */
let nh={cat:'Funny',have:0,never:0,s:''};
V.nhie=()=>set(hd('Never Have I Ever','🙈')+turnBar()+chips(Object.keys(NH),nh.cat,'nhcat')+`<div class="card big" id="nq">${nh.s?esc(nh.s):'Tap New statement'}</div><div class="row"><button class="btn pink" data-a="nhv" data-k="have">🙋 I have</button><button class="btn blue" data-a="nhv" data-k="never">😇 Never</button></div><p class="mut" style="text-align:center" id="nc">Have: ${nh.have} · Never: ${nh.never}</p><div class="row"><button class="btn" data-a="nhn">New statement</button></div>`+addBox('nhie','Never have I ever…'));
A.nhcat=el=>{nh.cat=el.dataset.k;nh.s='';V.nhie()};
A.nhn=()=>{nh.s=pick(NH[nh.cat].concat(S.custom.nhie.map(x=>/^never/i.test(x)?x:'Never have I ever '+x)));nh.have=nh.never=0;V.nhie()};
A.nhv=el=>{nh[el.dataset.k]++;$('#nc').textContent=`Have: ${nh.have} · Never: ${nh.never}`};

/* ---------- challenge & activities ---------- */
let ch={cat:'Funny'};
V.chal=()=>set(hd('Random Challenge','🔥')+turnBar()+chips(Object.keys(CH),ch.cat,'chcat')+`<div class="card big" id="out">Ready?</div><div class="row"><button class="btn" data-a="chgo">Give me a challenge</button></div>`+addBox('chal','Your own challenge'));
A.chcat=el=>{ch.cat=el.dataset.k;V.chal()};
A.chgo=()=>{$('#out').innerHTML=`<small>${ch.cat}</small><br>${esc(pick(CH[ch.cat].concat(S.custom.chal)))}`};
V.acts=()=>set(hd('Party Activities','🎤')+turnBar()+`<div class="card big" id="out">Ready?</div><div class="row"><button class="btn" data-a="actgo">New activity</button></div>`+addBox('act','Your own activity'));
A.actgo=()=>{$('#out').textContent=pick(ACT.concat(S.custom.act))};

/* ---------- quiz ---------- */
let qz=null;
const lb=()=>S.scores.length?`<ul class="lb">${S.scores.slice().sort((a,b)=>b.s-a.s).slice(0,8).map((x,i)=>`<li><span>${i+1}. ${esc(x.n)} <small>${esc(x.c)}</small></span><b>${x.s}</b></li>`).join('')}</ul>`:'<p class="mut">No scores yet. Play a round to get on the board.</p>';
V.quiz=()=>{clearInterval(qt);if(!qz)return set(hd('Party Quiz','🧠')+`<p class="mut">Pick a category. 10 questions, 15 seconds each.</p>`+chips(['Mixed'].concat(QC),'','qstart')+`<div class="card"><h3>Leaderboard</h3>${lb()}</div>`);
 if(qz.done)return set(hd('Quiz done','🏁')+`<div class="card"><div class="score">${qz.s}</div><p style="text-align:center">${qz.c} correct out of ${qz.qs.length}</p><div class="add"><input id="qname" placeholder="Your name" maxlength="20" value="${esc(who()?who().n:'')}"><button class="btn sm" data-a="qsave">Save score</button></div></div><div class="row"><button class="btn" data-a="qagain">Restart quiz</button><button class="btn ghost" data-a="qmenu">Change category</button></div><div class="card"><h3>Leaderboard</h3>${lb()}</div>`);
 const q=qz.qs[qz.i];qz.o=shuf(q.slice(2));qz.ans=false;qz.t=15;
 set(hd('Party Quiz','🧠')+turnBar()+`<div class="tl"><span>Question ${qz.i+1}/${qz.qs.length} · ${esc(q[0])}</span><span>Score ${qz.s}</span></div><div class="bar"><i id="qb" style="width:100%"></i></div><div class="card"><h2>${esc(q[1])}</h2><div id="qo">${qz.o.map((o,i)=>`<button class="opt" data-a="qans" data-k="${i}">${esc(o)}</button>`).join('')}</div></div><div class="tl"><span id="qt">15s</span><button class="btn sm" id="qn" data-a="qnext" hidden>Next question</button></div>`);
 qt=setInterval(()=>{qz.t--;$('#qt').textContent=qz.t+'s';$('#qb').style.width=qz.t/15*100+'%';if(qz.t<=0)reveal(-1)},1000)};
A.qstart=el=>{const c=el.dataset.k,pool=c==='Mixed'?Q:Q.filter(q=>q[0]===c);qz={cat:c,qs:shuf(pool).slice(0,10),i:0,s:0,c:0};V.quiz()};
function reveal(i){if(qz.ans)return;qz.ans=true;clearInterval(qt);const q=qz.qs[qz.i],ok=qz.o.indexOf(q[2]);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(j===ok)b.classList.add('ok');else if(j===i)b.classList.add('no')});
 if(i===ok){qz.s+=100+qz.t*10;qz.c++;fx(760)}else fx(200);
 const n=$('#qn');n.hidden=false;n.textContent=qz.i+1<qz.qs.length?'Next question':'See results'}
A.qans=el=>reveal(+el.dataset.k);
A.qnext=()=>{qz.i++;if(qz.i>=qz.qs.length){qz.done=true;hist('Quiz ('+qz.cat+')',qz.s+' pts')}V.quiz()};
A.qsave=()=>{const n=$('#qname').value.trim()||'Player';S.scores.push({n,s:qz.s,c:qz.cat});save();toast('Saved to leaderboard');A.qmenu()};
A.qagain=()=>A.qstart({dataset:{k:qz.cat}});
A.qmenu=()=>{qz=null;V.quiz()};

/* ---------- wheel ---------- */
let rot=0,spinning=false;
const COL=['#b6ff3b','#a259ff','#ff4fa3','#3b8bff','#ffb43b','#3bffd0'];
V.wheel=()=>{set(hd('Spin the Wheel','🎡')+`<div class="wrap"><canvas id="wc" width="320" height="320" style="transform:rotate(${rot}deg)"></canvas></div><div class="card big" id="wr" style="min-height:80px;font-size:1.3rem">${S.wheel.length<2?'Add at least 2 options':'Tap Spin'}</div><div class="row"><button class="btn" data-a="spin">🎡 Spin</button><button class="btn pink" data-a="wrm" id="wrm" hidden>Remove winner</button></div><div class="add"><input id="add_w" placeholder="Name or option" maxlength="40"><button class="btn sm" data-a="wadd">Add</button></div><div class="row"><button class="btn ghost" data-a="wpl">Add players</button><button class="btn ghost" data-a="wreset">Reset wheel</button></div><div class="chips" style="flex-wrap:wrap">${S.wheel.map((w,i)=>`<span class="chip">${esc(w)} <button class="x" style="min-width:28px;min-height:28px;font-size:1rem" data-a="wdel" data-k="${i}" aria-label="Remove ${esc(w)}">✕</button></span>`).join('')}</div>`);drawW()};
function drawW(){const c=$('#wc');if(!c)return;const x=c.getContext('2d'),n=S.wheel.length,s=2*Math.PI/Math.max(n,1);x.clearRect(0,0,320,320);
 if(!n){x.fillStyle='#222';x.beginPath();x.arc(160,160,155,0,7);x.fill();return}
 S.wheel.forEach((w,i)=>{x.beginPath();x.moveTo(160,160);x.arc(160,160,155,-Math.PI/2+i*s,-Math.PI/2+(i+1)*s);x.fillStyle=COL[i%COL.length];x.fill();x.save();x.translate(160,160);x.rotate(-Math.PI/2+(i+.5)*s);x.fillStyle='#111';x.font='bold 17px system-ui';x.textAlign='right';x.fillText(w.length>14?w.slice(0,13)+'…':w,140,6);x.restore()});
 x.beginPath();x.arc(160,160,16,0,7);x.fillStyle='#07070c';x.fill()}
A.spin=()=>{if(spinning)return;if(S.wheel.length<2)return toast('Add at least 2 options');spinning=true;$('#wrm').hidden=true;rot+=360*5+Math.random()*360;$('#wc').style.transform=`rotate(${rot}deg)`;
 setTimeout(()=>{spinning=false;const n=S.wheel.length,a=(360-rot%360)%360,i=Math.floor(a/(360/n))%n;cur==='wheel'&&($('#wr').innerHTML='🎉 '+esc(S.wheel[i]));S.lastW=i;fx(880);hist('Wheel',S.wheel[i]);$('#wrm')&&($('#wrm').hidden=false)},4300)};
A.wadd=()=>{const v=$('#add_w').value.trim();if(!v)return toast('Type an option first');S.wheel.push(v);save();V.wheel()};
A.wdel=el=>{if(spinning)return;S.wheel.splice(+el.dataset.k,1);save();V.wheel()};
A.wrm=()=>{if(S.lastW!=null){S.wheel.splice(S.lastW,1);S.lastW=null;save();V.wheel()}};
A.wpl=()=>{if(!S.players.length)return toast('Add players in Party Mode first');S.players.forEach(p=>{if(!S.wheel.includes(p.n))S.wheel.push(p.n)});save();V.wheel()};
A.wreset=()=>{if(spinning)return;S.wheel=DEF.wheel.slice();rot=0;save();V.wheel()};

/* ---------- party mode, join ---------- */
const rc=()=>'PVGR-'+Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
V.party=()=>{if(!S.room){S.room=rc();save()}
 const online=window.NAUX_MP?.room;
 set(hd('Party Mode','🎉')+`<div class="card"><span class="tag2 ${online?'':'l'}">${online?'ONLINE ROOM':'Local mode'}</span><small>${online?'Room live · share this code':'One phone · take turns'}</small><div class="code">${online?online.code:S.room}</div><small>${online?'Friends can join on their own phones. Host controls the game.':'Create an online room from the Join Room screen to sync multiple phones.'}</small>${online?`<div class="pl"><b>Host: ${esc(online.hostName||'Host')}</b><button class="btn sm ghost" data-a="mpcopy">Copy code</button><button class="btn sm ghost" data-a="mpleave">Leave</button></div>`:''}</div>
<div class="card"><h3>Players ${party?'· party on':''}</h3>${online?(online.players||[]).map((p,i)=>`<div class="pl"><span>${p.a||AV[i%AV.length]}</span><b>${esc(p.name)}${p.uid===online.host?' <small>(host)</small>':''}</b></div>`).join(''):(S.players.length?S.players.map((p,i)=>`<div class="pl"><span>${p.a}</span><b>${esc(p.n)}${i===0?' <small>(host)</small>':''}</b><button class="x" data-a="pdel" data-k="${i}" aria-label="Remove ${esc(p.n)}">✕</button></div>`).join(''):'<p class="mut">Add at least two players to start.</p>')} ${online?'':`<div class="add"><input id="pn" placeholder="Player name" maxlength="20"><button class="btn sm" data-a="padd">Add</button></div>`}</div>
<div class="row">${online?`<button class="btn" data-a="pstart">${online.started?'Continue party':'Start party'}</button>`:`<button class="btn" data-a="pstart">${party?'Restart party':'Start party'}</button><button class="btn ghost" data-a="newroom">New room code</button>`}</div>
${party||online?.started?`${turnBar()}<h3>Pick a game</h3><div class="grid">${[['tod','🎭','Truth or Dare'],['nhie','🙈','Never Have I Ever'],['chal','🔥','Challenge'],['acts','🎤','Activities'],['quiz','🧠','Quiz'],['wheel','🎡','Wheel']].map((h,i)=>`<button class="tile" style="--h:${i*50+100}" data-a="mpgame" data-k="${h[0]}"><span>${h[1]}</span>${h[2]}</button>`).join('')}</div>`:''}`)};
window.addEventListener('naux-room',()=>{if(cur==='party'&&typeof V.party==='function')V.party()});
A.padd=()=>{const v=$('#pn').value.trim();if(!v)return toast('Enter a name first');S.players.push({n:v,a:AV[S.players.length%AV.length]});save();V.party()};
A.pdel=el=>{S.players.splice(+el.dataset.k,1);if(S.players.length<2)party=false;save();V.party()};
A.pstart=async()=>{if(window.NAUX_MP?.room){if(!window.NAUX_MP.isHost())return toast('Only host can start');await window.NAUX_MP.start();party=true;V.party();return}if(S.players.length<2)return toast('Add at least 2 players');party=true;turn=0;toast(S.players[0].n+' goes first');V.party()};
A.newroom=()=>{S.room=rc();save();V.party()};
V.join=()=>set(hd('Join a Room','🔑')+`<div class="card"><span class="tag2">Online multiplayer</span><p>Create a room or join with a code. Each player uses their own phone.</p><div class="add"><input id="mpname" placeholder="Your player name" maxlength="20"><input id="mpcode" placeholder="Room code (PVGR-XXXX)" maxlength="9" autocapitalize="characters"><button class="btn sm" data-a="mpjoin">Join room</button></div><button class="btn" data-a="mpcreate">➕ Create new room</button><div id="mpstatus" class="mut"></div></div><div class="card"><h3>Local party</h3><p class="mut">Want to play on one phone? Local Party Mode still works offline.</p><button class="btn ghost" data-a="go" data-k="party">Start local party</button></div>`);
A.mpcreate=async()=>{const n=$('#mpname').value.trim();if(!n)return toast('Enter your name');if(!window.NAUX_MP?.ready)return toast('Online setup not configured yet — see README');try{await window.NAUX_MP.create(n);party=true;go('party')}catch(e){toast('Could not create room: '+e.message)}};
A.mpjoin=async()=>{const n=$('#mpname').value.trim(),c=$('#mpcode').value.trim().toUpperCase();if(!n||!c)return toast('Enter name and room code');if(!window.NAUX_MP?.ready)return toast('Online setup not configured yet — see README');try{await window.NAUX_MP.join(c,n);party=true;go('party')}catch(e){toast('Join failed: '+e.message)}};
A.mpcopy=()=>{const c=window.NAUX_MP?.room?.code;if(c)navigator.clipboard?.writeText(c).then(()=>toast('Room code copied')).catch(()=>toast(c))};
A.mpleave=async()=>{await window.NAUX_MP?.leave();party=false;go('home')};
A.mpgame=el=>{const game=el.dataset.k;if(window.NAUX_MP?.room){if(!window.NAUX_MP.isHost())return toast('Host chooses the game');window.NAUX_MP.setGame(game)}go(game)};
/* ---------- quick games ---------- */
V.quick=()=>set(hd('Quick Games','⚡')+`<div class="card big" id="out">Pick a quick game</div><div class="grid"><button class="btn" data-a="qg" data-k="coin">🪙 Coin flip</button><button class="btn pink" data-a="qg" data-k="dice">🎲 Roll dice</button><button class="btn blue" data-a="qg" data-k="rps">✊ Rock paper scissors</button><button class="btn ghost" data-a="qg" data-k="num">🔢 Number 1–100</button><button class="btn ghost" data-a="qg" data-k="first">🙋 Who goes first</button><button class="btn ghost" data-a="qg" data-k="drink">🧃 Pick a forfeit</button></div>`);
A.qg=el=>{const k=el.dataset.k,o=$('#out');o.textContent={coin:()=>pick(['🪙 Heads','🪙 Tails']),dice:()=>'🎲 '+(1+Math.random()*6|0)+' and '+(1+Math.random()*6|0),rps:()=>'You vs me: '+pick(['✊ Rock','✋ Paper','✌️ Scissors']),num:()=>'🔢 '+(1+Math.random()*100|0),first:()=>S.players.length?S.players[Math.random()*S.players.length|0].a+' '+pick(S.players).n:'Add players in Party Mode first',drink:()=>pick(['Compliment the person on your left','Do 5 squats','Tell a secret talent','Hum a song, others guess','Switch seats with someone'])}[k]()};

/* ---------- DJ player ---------- */
const au=new Audio();let pl=[],ci=-1,shufOn=false,rep=0,hs=[];
const nm=n=>n.replace(/\.[^.]+$/,'');
const fmt=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
function playI(i){if(!pl[i])return;ci=i;au.src=pl[i].url;au.volume=S.vol;au.play().catch(()=>toast('Tap play to start'));hs.push(i);if('mediaSession'in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:pl[i].n,artist:'PVGR PARTY'});cur==='dj'&&V.dj()}
function nxt(auto){if(!pl.length)return;let i;if(shufOn&&pl.length>1){do{i=Math.random()*pl.length|0}while(i===ci)}else{i=ci+1;if(i>=pl.length){if(rep===1||!auto)i=0;else{au.pause();return updPlay()}}}playI(i)}
function prv(){if(!pl.length)return;if(au.currentTime>3)return au.currentTime=0;hs.pop();const p=hs.pop();playI(p!==undefined?p:(ci-1+pl.length)%pl.length)}
au.onended=()=>rep===2?(au.currentTime=0,au.play()):nxt(true);
au.ontimeupdate=()=>{const s=$('#seek');if(s&&au.duration){s.value=au.currentTime/au.duration*1000;$('#t1').textContent=fmt(au.currentTime);$('#t2').textContent=fmt(au.duration)}};
au.onplay=au.onpause=()=>updPlay();
function updPlay(){if(cur!=='dj')return;const p=$('#pp');if(!p)return;p.textContent=au.paused?'▶':'⏸';$('#vinyl').classList.toggle('spin',!au.paused);$('#eq').classList.toggle('on',!au.paused)}
if('mediaSession'in navigator){try{navigator.mediaSession.setActionHandler('nexttrack',()=>nxt());navigator.mediaSession.setActionHandler('previoustrack',prv)}catch(e){}}
function addFiles(fs){let n=0;const was=pl.length;[...fs].forEach(f=>{if(f.type.startsWith('audio')||/\.(mp3|wav|aac|m4a|ogg|flac|opus|weba)$/i.test(f.name)){pl.push({n:nm(f.name),url:URL.createObjectURL(f),file:f});n++}});
 if(!n)return toast('No audio files found');toast(n+' song'+(n>1?'s':'')+' added');if(!was)playI(shufOn?Math.random()*pl.length|0:0);else V.dj()}
let roomSyncEnabled=false,receivedSyncId=null,syncTimer=null,driftTimer=null;
async function syncCurrentSong(){if(!window.NAUX_MP?.room)return toast('Create or join an online room first');if(!window.NAUX_MP.isHost())return toast('Only the room host can send songs');if(ci<0||!pl[ci]?.file)return toast('Select a song from your playlist first');const st=$('#djroomstatus');if(st)st.textContent='Uploading song to room…';try{await window.NAUX_MP.uploadSong(pl[ci].file);if(st)st.textContent='Song uploaded. Guests: tap Enable Audio and wait for buffering. It auto-starts when everyone is ready.';toast('Song uploaded. Waiting for every guest to buffer…')}catch(e){if(st)st.textContent=e.message;toast('Sync upload failed: '+e.message)}}
function unlockRoomAudio(){roomSyncEnabled=true;const sync=window.NAUX_MP?.room?.djSync;if(sync)applyRoomMusic(sync,true);toast('Audio enabled — buffering room track')}
function serverNow(){return Date.now()+(window.NAUX_MP?.serverOffset||0)}
function applyRoomMusic(sync,force){if(!sync)return;if(window.NAUX_MP?.isHost()&&sync.command==='play'){clearTimeout(syncTimer);au.pause();try{au.currentTime=sync.offset||0}catch(_){};const hostStart=()=>{if(serverNow()<sync.startAt){syncTimer=setTimeout(hostStart,Math.max(20,sync.startAt-serverNow()));return}au.play().catch(()=>toast('Host audio playback failed'))};hostStart();return}if(!roomSyncEnabled||window.NAUX_MP?.isHost())return;if(sync.id&&sync.id===receivedSyncId&&!force&&sync.command==='seek')return;if(sync.command==='prepare'&&sync.url){receivedSyncId=sync.id;clearTimeout(syncTimer);au.pause();au.src=sync.url;au.volume=S.vol;au.preload='auto';const ready=()=>{window.NAUX_MP.roomRef?.child('djReady/'+sync.id+'/'+window.NAUX_MP.uid).set(true).catch(()=>{});const el=$('#djroomstatus');if(el)el.textContent='Buffered ✓ waiting for host and other phones…'};au.addEventListener('canplay',ready,{once:true});au.load();return}if(sync.command==='play'&&sync.url){receivedSyncId=sync.id;au.volume=S.vol;const start=()=>{const delta=(serverNow()-(sync.startAt||serverNow()))/1000;const target=Math.max(0,(sync.offset||0)+delta);try{au.currentTime=target}catch(_){};if(serverNow()<sync.startAt){clearTimeout(syncTimer);syncTimer=setTimeout(start,Math.max(20,sync.startAt-serverNow()))}else au.play().catch(()=>toast('Audio blocked — tap Enable Audio again'))};if(au.src!==sync.url){au.src=sync.url;au.addEventListener('canplay',start,{once:true});au.load()}else if(au.readyState>=2)start();else au.addEventListener('canplay',start,{once:true});clearInterval(driftTimer);driftTimer=setInterval(()=>{if(au.paused||!sync.startAt)return;const expected=(sync.offset||0)+Math.max(0,(serverNow()-sync.startAt)/1000);const drift=expected-au.currentTime;if(Math.abs(drift)>.22){try{au.currentTime=expected}catch(_){}}else if(Math.abs(drift)>.06){au.playbackRate=drift>0?1.015:.985}else au.playbackRate=1},2500)}else if(sync.command==='pause'){clearTimeout(syncTimer);clearInterval(driftTimer);au.pause();if(Number.isFinite(sync.offset))try{au.currentTime=sync.offset}catch(_){}}else if(sync.command==='seek'){if(Number.isFinite(sync.offset))try{au.currentTime=sync.offset}catch(_){}}}
window.addEventListener('naux-dj-sync',e=>applyRoomMusic(e.detail,false));
V.dj=()=>set(hd('DJ Music Player','🎧')+`<div class="deck"><div id="vinyl" class="${au.paused?'':'spin'}"></div><div class="eq ${au.paused?'':'on'}" id="eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><h2>${pl[ci]?esc(pl[ci].n):'No song playing'}</h2><small>${pl.length} in playlist${shufOn?' · party shuffle on':''}</small>
<input type="range" id="seek" min="0" max="1000" value="0" aria-label="Seek"><div class="tl"><span id="t1">0:00</span><span id="t2">0:00</span></div>
<div class="ctl"><button data-a="djshuf" class="${shufOn?'on':''}" aria-label="Shuffle">🔀</button><button data-a="djprev" aria-label="Previous">⏮</button><button class="main" id="pp" data-a="djpp" aria-label="Play or pause">${au.paused?'▶':'⏸'}</button><button data-a="djnext" aria-label="Next">⏭</button><button data-a="djrep" class="${rep?'on':''}" aria-label="Repeat">${['🔁','🔁','🔂'][rep]}</button></div>
<small>${['Repeat off','Repeat all','Repeat one'][rep]}</small><div class="row" style="align-items:center"><span style="flex:0 0 auto">🔊</span><input type="range" id="vol" min="0" max="100" value="${S.vol*100}" aria-label="Volume"></div></div>
<div id="drop" class="card" style="border:1px solid var(--accent);padding:16px"><h3 style="margin:0 0 8px">🎵 Add songs from your phone</h3><p style="margin:0 0 12px">Choose MP3 or other audio files. You can select multiple songs at once.</p><div class="row"><label class="btn" style="text-align:center;display:block;flex:1;min-height:52px;padding:14px;position:relative">📂 SELECT SONGS / UPLOAD<input type="file" id="files" accept="audio/*,.mp3,.wav,.aac,.m4a,.ogg,.flac,.opus,.weba" multiple style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer"></label></div><div class="row" style="margin-top:10px"><button class="btn pink" data-a="djrand">🎲 Random song</button><button class="btn blue" data-a="djall">🔀 Shuffle playlist</button></div><div id="djroomtools" class="card"><h3>🌐 Same song on every phone</h3><p class="mut">Host uploads one song. Guests tap Enable Audio once and buffer first; playback starts on a shared server-clock countdown when all guests are ready. Small network/device delays can still occur.</p><div class="row"><button class="btn blue" data-a="djsync">📡 Sync current song to room</button><button class="btn ghost" data-a="djunlock">🔊 Enable audio</button></div><small id="djroomstatus">${window.NAUX_MP?.room?'Online room connected':'Join/create a room first'}</small></div><small>Local playlist remains on this phone; synchronized track is uploaded to Firebase Storage for room playback.</small></div>
<ul id="list">${pl.map((p,i)=>`<li class="${i===ci?'cur':''}"><b data-a="djplay" data-k="${i}">${i===ci?'▶ ':''}${esc(p.n)}</b><button data-a="djq" data-k="${i}" aria-label="Play next" title="Play next">⤴</button><button data-a="djdel" data-k="${i}" aria-label="Remove">✕</button></li>`).join('')||'<li class="mut">Your playlist is empty. Add some songs.</li>'}</ul>${pl.length?'<button class="btn ghost" data-a="djclear">Clear playlist</button>':''}`);
document.addEventListener('change',e=>{if(e.target.id==='files'){addFiles(e.target.files);e.target.value=''}});
document.addEventListener('input',e=>{if(e.target.id==='seek'&&au.duration){au.currentTime=e.target.value/1000*au.duration;if(window.NAUX_MP?.isHost())window.NAUX_MP.djCommand('seek',au.currentTime)}if(e.target.id==='vol'||e.target.id==='svol'){S.vol=e.target.value/100;au.volume=S.vol;save()}});
document.addEventListener('dragover',e=>{if(cur==='dj')e.preventDefault()});
document.addEventListener('drop',e=>{if(cur==='dj'){e.preventDefault();addFiles(e.dataTransfer.files)}});
A.djpp=()=>{if(ci<0){pl.length?playI(shufOn?Math.random()*pl.length|0:0):toast('Add songs first')}else if(au.paused){au.play();window.NAUX_MP?.djCommand('play',au.currentTime)}else{au.pause();window.NAUX_MP?.djCommand('pause',au.currentTime)}};A.djsync=()=>syncCurrentSong();A.djunlock=()=>unlockRoomAudio();
A.djnext=()=>pl.length?nxt():toast('Add songs first');A.djprev=()=>pl.length?prv():toast('Add songs first');
A.djshuf=()=>{shufOn=!shufOn;toast('Party shuffle '+(shufOn?'on':'off'));V.dj()};
A.djrep=()=>{rep=(rep+1)%3;V.dj()};
A.djplay=el=>playI(+el.dataset.k);
A.djrand=()=>pl.length?playI(Math.random()*pl.length|0):toast('Add songs first');
A.djall=()=>{if(!pl.length)return toast('Add songs first');pl=shuf(pl);shufOn=true;hs=[];playI(0)};
A.djq=el=>{const i=+el.dataset.k;if(i===ci||ci<0)return toast('Already playing');const[t]=pl.splice(i,1);if(i<ci)ci--;pl.splice(ci+1,0,t);toast('Plays next');V.dj()};
A.djdel=el=>{const i=+el.dataset.k;URL.revokeObjectURL(pl[i].url);pl.splice(i,1);hs=[];if(i<ci)ci--;else if(i===ci){au.pause();ci=-1;if(pl.length)return playI(Math.min(i,pl.length-1))}V.dj()};
A.djclear=()=>{pl.forEach(p=>URL.revokeObjectURL(p.url));pl=[];ci=-1;hs=[];au.pause();au.removeAttribute('src');V.dj()};

/* ---------- settings ---------- */
let inst=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e});
const tog=(k,l)=>`<div class="pl"><b>${l}</b><button class="btn sm ${S[k]?'':'ghost'}" data-a="tg" data-k="${k}">${S[k]?'On':'Off'}</button></div>`;
V.settings=()=>set(hd('Settings','⚙️')+`<div class="card">${tog('sfx','Sound effects')}${tog('vib','Vibration')}<div class="pl"><b>Theme</b><button class="btn sm ghost" data-a="theme">${S.theme==='dark'?'🌙 Dark':'☀️ Light'}</button></div><div class="pl"><b>Music volume</b><input type="range" id="svol" min="0" max="100" value="${S.vol*100}" style="max-width:150px" aria-label="Music volume"></div></div>
<div class="card"><h3>Player names</h3><div class="add"><input id="pnames" placeholder="Anu, Ravi, Sam" value="${esc(S.players.map(p=>p.n).join(', '))}"><button class="btn sm" data-a="pnsave">Save</button></div></div>
<div class="card"><h3>Backup</h3><div class="row"><button class="btn" data-a="exp">Export backup</button><label class="btn ghost" style="text-align:center">Import backup<input type="file" id="imp" accept=".json,application/json" hidden></label></div></div>
<div class="card"><h3>App</h3><div class="row"><button class="btn blue" data-a="install">📲 Install app</button><button class="btn ghost" data-a="sreset">Reset settings</button><button class="btn ghost" data-a="cdata" style="color:var(--k)">Clear local data</button></div></div>
<div class="card"><h3>Privacy</h3><p class="mut">Everything stays on your device. Settings, custom questions and scores are saved in this browser. Your songs play from your phone and are never uploaded. There is no tracking and no account.</p>${S.hist.length?`<small>Recent: ${S.hist.slice(0,3).map(h=>esc(h.g+' – '+h.d)).join(' · ')}</small>`:''}</div>`);
document.addEventListener('change',e=>{if(e.target.id==='imp'){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||typeof d!=='object'||!d.custom)throw 0;S=Object.assign({},DEF,d);S.custom=Object.assign({},DEF.custom,d.custom);save();applyTheme();toast('Backup restored');V.settings()}catch(x){toast('That file is not a NAUX backup')}};r.readAsText(f)}});
A.tg=el=>{S[el.dataset.k]=!S[el.dataset.k];save();V.settings()};
A.theme=()=>{S.theme=S.theme==='dark'?'light':'dark';save();applyTheme();V.settings()};
A.pnsave=()=>{const names=$('#pnames').value.split(',').map(s=>s.trim()).filter(Boolean).slice(0,12);S.players=names.map((n,i)=>({n,a:(S.players.find(p=>p.n===n)||{}).a||AV[i%AV.length]}));save();toast('Players saved')};
A.exp=()=>{const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='pvgr-party-backup.json';document.body.appendChild(a);a.click();a.remove();toast('Backup downloaded')};
A.install=async()=>{if(inst){inst.prompt();inst=null}else toast('Chrome menu ⋮ → Add to Home screen')};
A.sreset=()=>{if(!confirm('Reset theme, sound, vibration and volume? Your custom content stays.'))return;Object.assign(S,{theme:'dark',sfx:true,vib:true,vol:.8});save();applyTheme();V.settings()};
A.cdata=()=>{if(!confirm('This deletes ALL saved data on this device: players, custom content, scores and settings. Export a backup first if unsure. Continue?'))return;S=Object.assign({},DEF,{custom:Object.assign({},DEF.custom),wheel:DEF.wheel.slice(),hist:[],scores:[],votes:{}});party=false;save();applyTheme();toast('Local data cleared');V.settings()};

/* ---------- boot ---------- */
function applyTheme(){document.documentElement.dataset.theme=S.theme;const m=document.querySelector('meta[name=theme-color]');m&&(m.content=S.theme==='dark'?'#07070c':'#f2f1fb')}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;fx();const f=A[el.dataset.a];f&&f(el)});
window.addEventListener('error',()=>toast('Something went wrong. Try again.'));
applyTheme();au.volume=S.vol;try{history.replaceState({v:'home'},'')}catch(e){}window.addEventListener('popstate',e=>go((e.state&&e.state.v)||'home',true));document.addEventListener('contextmenu',e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault()});go(['dj','quiz','wheel'].includes(location.hash.slice(1))?location.hash.slice(1):'home',true);
requestAnimationFrame(()=>setTimeout(()=>$('#boot').classList.add('off'),250));
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('service-worker.js').catch(()=>{});

/* PVGR PARTY - FULL SCREEN TOUCH SCROLL FIX */
(function () {
  let startY = 0;
  let startX = 0;
  let lastY = 0;
  let active = false;

  document.addEventListener('touchstart', function (e) {
    if (!e.touches || e.touches.length !== 1) return;

    const t = e.touches[0];
    startY = lastY = t.clientY;
    startX = t.clientX;
    active = true;
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!active || !e.touches || e.touches.length !== 1) return;

    const t = e.touches[0];
    const dy = t.clientY - lastY;
    const dx = t.clientX - startX;

    const target = e.target;

    if (target.closest('input, textarea, select, button, label, #nav')) {
      return;
    }

    if (target.closest('.chips') && Math.abs(dx) > Math.abs(dy)) {
      return;
    }

    if (Math.abs(dy) < Math.abs(dx)) return;

    const scroller = document.scrollingElement || document.documentElement;

    if (e.cancelable) e.preventDefault();

    scroller.scrollTop -= dy;

    lastY = t.clientY;
    startX = t.clientX;
  }, { passive: false });

  document.addEventListener('touchend', function () {
    active = false;
  }, { passive: true });

  document.addEventListener('touchcancel', function () {
    active = false;
  }, { passive: true });
})();
