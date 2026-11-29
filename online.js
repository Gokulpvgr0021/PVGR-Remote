/* PVGR PARTY realtime room layer. Requires Firebase compat SDK + firebase-config.js */
(function(){
  const cfg=window.NAUX_FIREBASE_CONFIG||{};
  const valid=cfg.apiKey&&cfg.appId&&cfg.projectId&&!String(cfg.apiKey).includes('PASTE_')&&!String(cfg.projectId).includes('YOUR_');
  const MP={ready:false,room:null,uid:null,roomRef:null,unsubscribe:null,isHost(){return !!this.room&&this.uid===this.room.host},
    async init(){if(!valid||!window.firebase)return;try{if(!firebase.apps.length)firebase.initializeApp(cfg);this.auth=firebase.auth();this.db=firebase.database();const user=await this.auth.signInAnonymously();this.uid=user.user.uid;this.ready=true;}catch(err){console.warn('NAUX online init',err)}},
    async create(name){if(!this.ready)throw Error('Firebase is not configured');const code='NAUX-'+Array.from({length:4},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');const ref=this.db.ref('nauxRooms/'+code);const data={code,host:this.uid,hostName:name,createdAt:Date.now(),started:false,game:'',players:{[this.uid]:{uid:this.uid,name,a:'🎉',joinedAt:Date.now()}},turn:0};await ref.set(data);await this.enterRef(ref);},
    async join(code,name){if(!this.ready)throw Error('Firebase is not configured');const ref=this.db.ref('nauxRooms/'+code);const snap=await ref.once('value');if(!snap.exists())throw Error('Room code not found');const val=snap.val();if(val.closed)throw Error('Room closed');await ref.child('players/'+this.uid).set({uid:this.uid,name,a:'🎉',joinedAt:Date.now()});await this.enterRef(ref);},
    async enterRef(ref){if(this.unsubscribe)this.unsubscribe();this.roomRef=ref;this.unsubscribe=ref.on('value',snap=>{if(!snap.exists()){this.room=null;return}const d=snap.val();d.players=Object.values(d.players||{});this.room=d;window.dispatchEvent(new CustomEvent('naux-room',{detail:d}));});},
    async start(){if(!this.isHost())throw Error('Host only');await this.roomRef.update({started:true,turn:0});},
    async setGame(game){if(!this.isHost())return;await this.roomRef.update({game,gameUpdatedAt:Date.now()});},
    async nextTurn(){if(this.room&&this.isHost())await this.roomRef.update({turn:(this.room.turn||0)+1});},
    async leave(){if(this.roomRef&&this.uid){await this.roomRef.child('players/'+this.uid).remove().catch(()=>{});if(this.isHost())await this.roomRef.update({closed:true}).catch(()=>{});}if(this.unsubscribe&&this.roomRef)this.roomRef.off('value',this.unsubscribe);this.roomRef=null;this.room=null;this.unsubscribe=null;}
  };
  window.NAUX_MP=MP;MP.init();
  window.addEventListener('naux-room',e=>{const d=e.detail;if(!d)return;const old=window.__nauxLastGame;window.__nauxLastGame=d.game;if(d.started&&d.game&&old!==d.game&&window.NAUX_MP.uid!==d.host){try{if(typeof go==='function')go(d.game)}catch(_){}}});
})();
