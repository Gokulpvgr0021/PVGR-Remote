'use strict';
/* NAUX PARTY — AI Auto DJ: recommendation engine + synced YouTube playback */
const RAW=`Vaathi Coming|Anirudh Ravichander|tm,dn|ta|120|9|2021|9
Arabic Kuthu|Anirudh Ravichander|tm,dn,pt|ta|100|9|2022|9
Kaavaalaa|Shilpa Rao|tm,dn|ta|100|8|2023|9
Hukum|Anirudh Ravichander|tm|ta|94|9|2023|8
Rowdy Baby|Dhanush|tm,dn,pt|ta|92|9|2018|9
Why This Kolaveri Di|Dhanush|th,pt|ta|96|7|2011|10
Aalaporan Thamizhan|A. R. Rahman|tm|ta|108|9|2017|8
Verithanam|A. R. Rahman|tm,dn|ta|98|9|2019|8
Singappenney|A. R. Rahman|tm|ta|90|8|2019|8
Ranjithame|Thaman S|tm,dn,pt|ta|110|8|2022|8
Thee Thalapathy|Thaman S|tm|ta|100|9|2022|7
Naa Ready|Vijay|tm,dn|ta|98|9|2023|8
Badass|Anirudh Ravichander|tm|ta|90|9|2023|7
Appadi Podu|Vidyasagar|tm,dn,y2|ta|105|9|2004|8
Marana Mass|Anirudh Ravichander|tm|ta|95|9|2019|7
Ullaallaa|Anirudh Ravichander|tm|ta|110|9|2019|6
Aaluma Doluma|Anirudh Ravichander|tm,dn,pt|ta|98|9|2015|8
Jimikki Ponnu|Thaman S|th,pt|ta|110|7|2023|6
Kannazhaga|Anirudh Ravichander|rm,th|ta|85|4|2012|9
Nenjukkul Peidhidum|Harris Jayaraj|rm,th|ta|80|3|2008|9
Vaseegara|Bombay Jayashri|rm,th,ch|ta|70|3|2001|8
Munbe Vaa|A. R. Rahman|rm,th,ch|ta|90|3|2006|9
Thalli Pogathey|Sid Sriram|rm,th,ch|ta|72|3|2019|8
Enna Solla Pogirai|A. R. Rahman|rm,th|ta|88|4|2007|7
Ennodu Nee Irundhaal|Sid Sriram|rm,ch|ta|68|3|2015|7
Kala Chashma|Badshah|pt,dn|hi|105|8|2016|8
Badtameez Dil|Benny Dayal|pt,dn|hi|127|8|2013|8
London Thumakda|Labh Janjua|pt,dn|hi|130|9|2014|7
Chaiyya Chaiyya|Sukhwinder Singh|dn|hi|93|7|1998|8
Tum Hi Ho|Arijit Singh|rm,ch|hi|72|3|2013|9
Blinding Lights|The Weeknd|pt,dn|en|171|8|2019|10
Levitating|Dua Lipa|pt,dn|en|103|8|2020|9
Don't Start Now|Dua Lipa|pt,dn|en|124|8|2019|8
Uptown Funk|Mark Ronson|pt,dn|en|115|9|2014|10
Shape of You|Ed Sheeran|pt,dn|en|96|7|2017|10
Cheap Thrills|Sia|pt,dn|en|90|7|2016|7
Can't Stop the Feeling|Justin Timberlake|pt,dn|en|113|8|2016|8
Shake It Off|Taylor Swift|pt|en|160|8|2014|8
Happy|Pharrell Williams|pt|en|160|7|2013|9
Lean On|Major Lazer|ed,dn|en|98|7|2015|8
Closer|The Chainsmokers|ed,pt|en|95|6|2016|9
Titanium|David Guetta|ed|en|126|8|2011|8
Wake Me Up|Avicii|ed,pt|en|124|8|2013|9
Levels|Avicii|ed,cl|en|126|9|2011|8
Animals|Martin Garrix|ed,cl|en|128|10|2013|7
Don't You Worry Child|Swedish House Mafia|ed,cl|en|129|9|2012|8
Clarity|Zedd|ed|en|128|8|2012|7
One Kiss|Calvin Harris|cl,dn|en|124|8|2018|8
Summer|Calvin Harris|cl,ed|en|128|9|2014|7
Calm Down|Rema|dn,pt|en|107|7|2022|8
Despacito|Luis Fonsi|dn,pt|es|89|7|2017|10
Gangnam Style|PSY|pt,dn|ko|132|9|2012|9
Hips Don't Lie|Shakira|y2,dn,pt|en|100|8|2006|9
Crazy in Love|Beyoncé|y2,pt|en|99|8|2003|9
Umbrella|Rihanna|y2,pt|en|87|7|2007|9
Toxic|Britney Spears|y2,pt,dn|en|143|8|2003|9
In da Club|50 Cent|y2,cl|en|90|8|2003|9
Yeah!|Usher|y2,cl,dn|en|105|8|2004|8
Mr. Brightside|The Killers|y2,pt|en|148|8|2004|9
Hey Ya!|OutKast|y2,pt|en|160|8|2003|8
Since U Been Gone|Kelly Clarkson|y2,pt|en|131|8|2004|8
Perfect|Ed Sheeran|rm,ch|en|63|3|2017|10
Someone You Loved|Lewis Capaldi|rm,ch|en|110|3|2018|9
Sunflower|Post Malone|ch|en|90|4|2018|9
Let Her Go|Passenger|ch,rm|en|75|3|2012|9
Ocean Eyes|Billie Eilish|ch|en|145|3|2016|7
Shallow|Lady Gaga|rm,ch|en|96|3|2018|8
Counting Stars|OneRepublic|pt,ch|en|122|6|2013|8`;
const keyOf=(t,a)=>(t+' '+a).toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,60);
const SONGS=RAW.split('\n').map(l=>{const x=l.split('|');return{t:x[0],a:x[1],g:x[2].split(','),l:x[3],b:+x[4],e:+x[5],y:+x[6],p:+x[7],k:keyOf(x[0],x[1])}}),BY={};SONGS.forEach(s=>BY[s.k]=s);
const MOODS={mass:{n:'🔥 Tamil Mass',g:['tm'],e:8.5,lo:4},party:{n:'🎉 Party Hits',g:['pt'],e:7,lo:4},dance:{n:'💃 Dance',g:['dn'],e:7.5,lo:4},club:{n:'🕺 Club',g:['cl'],e:8.5,lo:5},romantic:{n:'❤️ Romantic',g:['rm'],e:4,lo:2.5},chill:{n:'😎 Chill',g:['ch'],e:3.5,lo:2},edm:{n:'🎧 EDM',g:['ed'],e:9,lo:5},y2k:{n:'🪩 2000s Hits',g:['y2'],e:7,lo:5},tamil:{n:'🎵 Tamil Hits',l:'ta',e:7,lo:4},intl:{n:'🌍 International Hits',l:'en',e:7,lo:4},random:{n:'🎲 Random Mix',g:null,e:7,lo:3},nonstop:{n:'🚀 Non-Stop Party',g:['pt','dn','cl','tm','ed'],e:9,lo:4},hype:{n:'🔥 MASS MODE',g:['tm','cl','ed','dn','pt'],e:9.5,lo:8},custom:{n:'🎛 Custom',g:[],e:7,lo:4}};
const GEN=[['tm','Tamil Mass'],['pt','Party'],['dn','Dance'],['cl','Club'],['rm','Romantic'],['ch','Chill'],['ed','EDM'],['y2','2000s'],['ta','Tamil'],['en','English']];
const yt={p:null,ok:false,on:false,vid:'',key:0,loading:false};
let LD={mood:'party',n:0},LQ=[],seq=0,lastAdd=0,busy=false,ytNote=false;
const uid=()=>R?fb.uid:'me',snow=()=>R?now():Date.now(),tsv=()=>R?TS():Date.now();
const dj=()=>R?(R.d.dj||{}):LD;
const isDJHost=()=>!R||R.d.hostId===fb.uid;
const queue=()=>(R?Object.entries(R.d.queue||{}).map(([id,x])=>Object.assign({id},x)):LQ).sort((a,b)=>a.o-b.o);
const myName=()=>R?(S.me.n||'Player'):'You';
function djw(o,extra){if(R){const x={};for(const k in o)x['dj/'+k]=o[k];Object.assign(x,extra||{});return up(x).catch(()=>toast('Action not allowed'))}Object.assign(LD,o);djApply();return Promise.resolve()}
function qadd(it){if(R){const id=fb.db.ref().push().key;return up({['queue/'+id]:it}).catch(()=>toast('Could not add song'))}it.id='l'+(++seq);LQ.push(it);updDJ();return Promise.resolve()}
function qdel(id){if(R)return up({['queue/'+id]:null}).catch(()=>{});LQ=LQ.filter(x=>x.id!==id);updDJ();return Promise.resolve()}
/* --- recommendation engine --- */
function fbm(){const m={song:{},artist:{},genre:{}},src=R?Object.values(R.d.fb||{}):[S.fbk||{}];
  src.forEach(f=>Object.entries(f||{}).forEach(([k,v])=>{m.song[k]=(m.song[k]||0)+v;const s=BY[k];if(s){m.artist[s.a]=(m.artist[s.a]||0)+v;s.g.forEach(g=>m.genre[g]=(m.genre[g]||0)+v)}}));return m}
function ramp(m,n){const start=m.lo>=8?m.e-1.5:Math.max(2,m.e-(m.e>6?3.5:1)),t=start+n*0.8;return Math.min(m.e,t)}
function choose(count,extraKeys){const d=dj(),m=MOODS[d.mood]||MOODS.party,t=ramp(m,d.n||0),f=fbm(),h=d.h||[],cg=new Set(d.cg||[]),taken=new Set((extraKeys||[]).concat(queue().map(x=>x.k))),
  recent=new Set(h.slice(-Math.min(18,Math.floor(SONGS.length/3)))),prev=BY[h[h.length-1]],prev2=BY[h[h.length-2]],out=[];
  const fit=s=>{if(d.mood==='custom'&&cg.size)return s.g.some(x=>cg.has(x))||cg.has(s.l);if(m.l)return s.l===m.l;return m.g===null||s.g.some(x=>m.g.includes(x))};
  for(let i=0;i<count;i++){let pool=SONGS.filter(s=>fit(s)&&!taken.has(s.k)&&!recent.has(s.k)&&(f.song[s.k]||0)>-2);
    if(!pool.length)pool=SONGS.filter(s=>fit(s)&&!taken.has(s.k)&&!h.slice(-3).includes(s.k)&&(f.song[s.k]||0)>-2);
    if(!pool.length)pool=SONGS.filter(s=>!taken.has(s.k)&&!h.slice(-3).includes(s.k));
    if(!pool.length)break;
    const sc=pool.map(s=>{let c=10-Math.abs(s.e-t)*2+s.p*.4+(f.song[s.k]||0)*4+(f.artist[s.a]||0)*1.5+s.g.reduce((a,x)=>a+(f.genre[x]||0),0)*.8+Math.random()*3;
      const last=out[out.length-1]||prev;if(last){c-=Math.abs(s.b-last.b)/25;if(last.a===s.a)c-=5}if(prev2&&prev2.a===s.a)c-=3;return[c,s]}).sort((a,b)=>b[0]-a[0]);
    const s=pick(sc.slice(0,3))[1];out.push(s);taken.add(s.k)}
  return out}
const ord=()=>Date.now()+(++seq)/1000;
async function refill(){if(!isDJHost()||busy)return;busy=true;try{const q=queue(),need=4-q.length;if(need>0)for(const s of choose(need))await qadd({t:s.t,a:s.a,g:s.g[0],k:s.k,e:s.e,by:uid(),bn:'AI DJ',ai:1,o:ord()})}finally{busy=false}}
async function clearAI(){for(const x of queue().filter(x=>x.ai))await qdel(x.id)}
async function resolve(it){const k='y_'+it.k;S.yt=S.yt||{};if(S.yt[k])return S.yt[k];
  if(R&&fb.ready){try{const v=(await fb.db.ref('ytcache/'+k).once('value')).val();if(v){S.yt[k]=v;return v}}catch(e){}}
  const key=window.NAUX_YT_KEY;if(!key||/YOUR_/.test(key)){ytNote=true;updDJ();return''}
  try{const r=await fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=1&q='+encodeURIComponent(it.t+' '+it.a+' official')+'&key='+key),j=await r.json(),v=j.items&&j.items[0]&&j.items[0].id.videoId;
    if(!v){toast(j.error?'YouTube: '+String(j.error.message).slice(0,70):'Song not found');return''}
    S.yt[k]=v;save();if(R&&fb.ready)fb.db.ref('ytcache/'+k).set(v).catch(()=>{});return v}catch(e){return''}}
async function nextSong(tries=0){if(!isDJHost()||R&&R.skip)return;if(R)R.skip=1;
  try{let q=queue();if(!q.length){await refill();q=queue()}const it=q[0];
    if(!it){await djw({playing:false,vid:'',cur:null});toast('No songs available for this mood');return}
    const vid=it.vid||await resolve(it);await qdel(it.id);
    if(!vid){if(tries<4){if(R)R.skip=0;return nextSong(tries+1)}await djw({playing:false});toast('Could not find playable songs. Check the YouTube key (README).');return}
    const d=dj(),h=(d.h||[]).concat(it.k).slice(-40);
    await djw({prev:d.cur||null,cur:{t:it.t,a:it.a||'',by:it.bn||'',k:it.k,e:it.e||0},vid,key:Date.now(),playing:true,pos:0,st:tsv(),n:(d.n||0)+1,h},R?{votes:null}:null);
  }finally{if(R)R.skip=0}refill()}
/* --- YouTube player --- */
function ensureYT(){if(yt.p||yt.loading)return;yt.loading=true;
  if(!$('#ytwrap')){const w=document.createElement('div');w.id='ytwrap';w.innerHTML='<div id="ytp"></div>';document.body.appendChild(w)}
  window.onYouTubeIframeAPIReady=()=>{yt.p=new YT.Player('ytp',{width:'100%',height:'100%',playerVars:{playsinline:1,controls:0,disablekb:1,rel:0,modestbranding:1,fs:0},events:{onReady:()=>{yt.ok=true;yt.p.setVolume(S.vol*100);djApply()},onStateChange:ytState,onError:ytErr}})};
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{yt.loading=false;toast('Could not load the YouTube player')};document.head.appendChild(s)}
function ytState(e){if(e.data===0&&isDJHost()){const d=dj();if(d.rep)djw({key:Date.now(),pos:0,st:tsv(),playing:true});else nextSong()}updDJ()}
function ytErr(){if(isDJHost()){toast('That video can’t be played here, skipping');nextSong()}}
function djApply(){updDJ();if(!yt.ok||!yt.p)return;const d=dj();
  if(!d.vid){if(yt.vid){try{yt.p.stopVideo()}catch(e){}yt.vid=''}return}
  const pos=d.playing?(d.pos||0)+(snow()-d.st)/1000:(d.pos||0);
  if(d.vid!==yt.vid||d.key!==yt.key){yt.vid=d.vid;yt.key=d.key;(d.playing&&yt.on)?yt.p.loadVideoById(d.vid,pos):yt.p.cueVideoById(d.vid,pos)}
  else if(d.playing){if(yt.on&&yt.p.getPlayerState()!==1&&yt.p.getPlayerState()!==3)yt.p.playVideo();if(yt.on&&Math.abs(yt.p.getCurrentTime()-pos)>3)yt.p.seekTo(pos,true)}
  else yt.p.pauseVideo()}
function djStop(){try{yt.p&&yt.p.stopVideo()}catch(e){}yt.vid='';updDJ()}
function djOnRoom(){ensureYT();djApply();if(!isDJHost()||!R)return;const d=R.d,v=Object.keys(d.votes||{}).length,on=ids().length;
  if(d.dj&&d.dj.cur&&on>1&&v>=Math.ceil(on/2)&&!R.skip)nextSong();else if(d.dj&&d.dj.playing&&queue().length<2)refill()}
/* --- UI --- */
function placeYT(){const w=$('#ytwrap'),s=$('#ytslot');if(!w)return;
  if(cur==='aidj'&&s){const r=s.getBoundingClientRect();Object.assign(w.style,{left:r.left+scrollX+'px',top:r.top+scrollY+'px',width:r.width+'px',height:r.height+'px',opacity:1})}
  else Object.assign(w.style,{left:'0',top:'0',width:'2px',height:'2px',opacity:.01})}
window.placeYT=placeYT;window.addEventListener('resize',placeYT);
window.audioBanner=()=>{if(R&&dj().playing&&!yt.on){const m=$('#main');m.insertAdjacentHTML('afterbegin','<button class="btn pink" style="width:100%;margin-bottom:10px" data-a="aden">🔊 Enable party audio on this phone</button>')}};
A.aden=()=>{ensureYT();yt.on=true;yt.key=0;djApply();toast('Audio on');if(cur==='room')V.room();else updDJ()};
const fmtT=t=>isFinite(t)&&t>0?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
V.aidj=()=>{ensureYT();const inRoom=!!R;
  set(hd('AI Auto DJ','🤖')+`<div id="djst"></div><div id="ytslot"></div><div id="djnp"></div><div id="djct"></div><div id="djmo"></div>
<div class="card"><h3>Add a song</h3><div class="add"><input id="djin" placeholder="Song name or YouTube link" maxlength="120"><button class="btn sm" data-a="adadd">Add</button></div><small class="mut">Requests play before the AI picks.</small></div><div id="djq"></div>`);
  updDJ();placeYT();clearInterval(window.ogti);window.ogti=setInterval(tickDJ,500)};
function tickDJ(){const p=$('#djp');if(!p||!yt.ok||!yt.p)return;try{const t=yt.p.getCurrentTime(),du=yt.p.getDuration();if(du>0){p.value=t/du*1000;$('#dj1').textContent=fmtT(t);$('#dj2').textContent='-'+fmtT(du-t)}}catch(e){}
  const d=dj();if(d.playing&&yt.on&&R&&yt.p.getPlayerState&&yt.vid){const pos=(d.pos||0)+(snow()-d.st)/1000;if(Math.abs(yt.p.getCurrentTime()-pos)>3.5)yt.p.seekTo(pos,true)}}
function updDJ(){if(cur!=='aidj'||!$('#djnp'))return;const d=dj(),m=MOODS[d.mood]||MOODS.party,h=isDJHost(),c=d.cur,q=queue(),playing=d.playing&&yt.ok;
  const cfg=window.NAUX_YT_KEY&&!/YOUR_/.test(window.NAUX_YT_KEY);
  $('#djst').innerHTML=(R?`${connBadge()} <span class="tag2 l">Room ${R.code}${h?' · you are DJ host':''}</span>`:'<span class="tag2">Solo DJ on this phone</span>')+(!cfg?'<div class="card"><b>Add songs by link</b><p class="mut">Automatic song search needs a YouTube key in firebase-config.js (README step 4). You can still paste YouTube links.</p></div>':'')+(d.playing&&!yt.on?'<button class="btn pink" style="width:100%;margin:8px 0" data-a="aden">🔊 Enable audio on this phone</button>':'');
  $('#djnp').innerHTML=`<div class="card deck ${d.playing?'on':''}"><div class="eq ${d.playing?'on':''}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><h2>${c?esc(c.t):'Nothing playing yet'}</h2><p class="mut" style="margin:0">${c?esc(c.a)+(c.by?' · requested by '+esc(c.by):''):'Pick a mood and press play'}</p>
<input type="range" id="djp" min="0" max="1000" value="0" ${h?'':'disabled'} aria-label="Progress"><div class="tl"><span id="dj1">0:00</span><span id="dj2">-0:00</span></div>
<div class="tl"><span>${m.n}</span><span>Energy ${Math.round(ramp(m,d.n||0))}/10</span></div><div class="bar"><i style="width:${ramp(m,d.n||0)*10}%"></i></div></div>`;
  const votes=R?Object.keys(R.d.votes||{}).length:0,need=R?Math.ceil(ids().length/2):1;
  $('#djct').innerHTML=`<div class="ctl">${h?`<button data-a="adprev" aria-label="Previous">⏮</button><button class="main" data-a="adpp" aria-label="Play or pause">${d.playing?'⏸':'▶'}</button><button data-a="adnext" aria-label="Next">⏭</button><button data-a="adrep" class="${d.rep?'on':''}" aria-label="Repeat one">🔂</button><button data-a="adshuf" aria-label="Shuffle queue">🔀</button>`:`<button class="main" data-a="advote" aria-label="Vote to skip" style="font-size:1.1rem">🗳</button>`}<button data-a="adlike" data-k="1" aria-label="Like">👍</button><button data-a="adlike" data-k="-1" aria-label="Dislike">👎</button></div>${h?'':`<small class="mut" style="display:block;text-align:center">Vote to skip: ${votes}/${need}</small>`}
<div class="row" style="align-items:center"><span style="flex:0 0 auto">🔊</span><input type="range" id="djv" min="0" max="100" value="${S.vol*100}" aria-label="Volume (this phone)"></div>`;
  $('#djmo').innerHTML=h?`<div class="row"><button class="btn pink" data-a="admass">🔥 MAKE IT MASS</button><button class="btn blue" data-a="adsurp">🎲 SURPRISE ME</button><button class="btn" data-a="adnon">🚀 NON-STOP PARTY</button></div><div class="chips">${Object.entries(MOODS).filter(x=>x[0]!=='hype').map(([k,v])=>`<button class="chip ${k===d.mood?'on':''}" data-a="admood" data-k="${k}">${v.n}</button>`).join('')}</div>${d.mood==='custom'?`<small class="mut">Pick genres</small><div class="chips">${GEN.map(g=>`<button class="chip ${(d.cg||[]).includes(g[0])?'on':''}" data-a="adcg" data-k="${g[0]}">${g[1]}</button>`).join('')}</div>`:''}`:`<p class="mut">Mood: ${m.n}. Only the host changes the mood.</p>`;
  $('#djq').innerHTML=`<div class="card"><h3>Up next (${q.length})</h3><ul id="list">${q.map(x=>`<li><b style="cursor:default">${esc(x.t)} <small class="mut">${esc(x.a||'')} · ${esc(x.bn||'')}</small></b>${h||x.by===uid()?`<button data-a="adrm" data-k="${x.id}" aria-label="Remove">✕</button>`:''}</li>`).join('')||'<li class="mut">Queue is empty. The DJ fills it automatically.</li>'}</ul></div>`;
  placeYT()}
document.addEventListener('change',e=>{if(e.target.id==='djp'&&isDJHost()&&yt.p){const du=yt.p.getDuration();if(du)djw({pos:e.target.value/1000*du,st:tsv()})}});
document.addEventListener('input',e=>{if(e.target.id==='djv'){S.vol=e.target.value/100;au.volume=S.vol;save();yt.p&&yt.ok&&yt.p.setVolume(S.vol*100)}});
/* --- actions --- */
A.adpp=async()=>{if(!isDJHost())return;ensureYT();yt.on=true;const d=dj();
  if(!d.vid){await nextSong();return}
  const pos=d.playing?(d.pos||0)+(snow()-d.st)/1000:(d.pos||0);djw({playing:!d.playing,pos,st:tsv()})};
A.adnext=()=>{ensureYT();yt.on=true;nextSong()};
A.adprev=()=>{if(!isDJHost())return;const d=dj();if(!d.prev)return toast('No previous song yet');
  const c=d.cur,p=d.prev;yt.on=true;if(c)qadd({t:c?c.t:'',a:c?c.a:'',k:c?c.k:'x',by:uid(),bn:'AI DJ',o:ord()-1e9,ai:1});
  const k=p.k;resolve({t:p.t,a:p.a,k}).then(vid=>{if(vid)djw({cur:p,prev:null,vid,key:Date.now(),playing:true,pos:0,st:tsv()})})};
A.adrep=()=>{if(isDJHost()){const r=!dj().rep;djw({rep:r});toast('Repeat one '+(r?'on':'off'))}};
A.adshuf=async()=>{if(!isDJHost())return;await clearAI();await refill();toast('Queue reshuffled')};
A.advote=()=>{if(!R||!dj().cur)return toast('Nothing to skip');fb.db.ref(`rooms/${R.code}/votes/${fb.uid}`).set(true).then(()=>toast('Skip vote sent')).catch(()=>toast('Vote failed'))};
A.adlike=el=>{const c=dj().cur;if(!c)return toast('Nothing playing');const v=+el.dataset.k;
  if(R)fb.db.ref(`rooms/${R.code}/fb/${fb.uid}/${c.k}`).set(v).catch(()=>{});else{S.fbk=S.fbk||{};S.fbk[c.k]=v;save()}
  toast(v>0?'Noted. More like this':'Noted. Less like this');if(v<0&&isDJHost())nextSong()};
A.adrm=el=>qdel(el.dataset.k);
async function setMood(k,now_){if(!isDJHost())return;await djw({mood:k,n:0});await clearAI();await refill();if(now_){yt.on=true;await nextSong()}}
A.admood=async el=>{await setMood(el.dataset.k,false);toast('Next up: '+MOODS[el.dataset.k].n)};
A.admass=()=>{setMood('hype',true);toast('🔥 MASS MODE')};
A.adsurp=()=>{const ks=Object.keys(MOODS).filter(k=>!['custom','hype',dj().mood].includes(k)),k=pick(ks);setMood(k,true);toast('🎲 '+MOODS[k].n)};
A.adnon=async()=>{await djw({ns:true});await setMood('nonstop',!dj().playing);toast('🚀 Non-stop party on')};
A.adcg=async el=>{if(!isDJHost())return;const s=new Set(dj().cg||[]),k=el.dataset.k;s.has(k)?s.delete(k):s.add(k);await djw({cg:[...s],n:0});await clearAI();refill()};
A.adadd=async()=>{const i=$('#djin'),v=i.value.trim();if(!v)return toast('Type a song name or paste a YouTube link');
  if(Date.now()-lastAdd<2000)return toast('Slow down a little');if(queue().length>=30)return toast('Queue is full');lastAdd=Date.now();
  const m=v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/)||(/^[A-Za-z0-9_-]{11}$/.test(v)?[0,v]:null);let it;
  if(m){let t='YouTube video',a='';try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+m[1])),j=await r.json();t=j.title||t;a=j.author_name||''}catch(e){}it={t:t.slice(0,100),a:a.slice(0,60),vid:m[1],k:keyOf(t,a)||m[1]}}
  else{if(!window.NAUX_YT_KEY||/YOUR_/.test(window.NAUX_YT_KEY))return toast('Paste a YouTube link, or add a YouTube key (README)');it={t:v.slice(0,100),a:'',k:keyOf(v,'')}}
  const ai=queue().filter(x=>x.ai).map(x=>x.o);Object.assign(it,{by:uid(),bn:myName(),o:ai.length?Math.min(...ai)-1:ord()});
  await qadd(it);i.value='';toast('Added to the queue')};
if(location.hash==='#aidj')setTimeout(()=>go('aidj'),0);
