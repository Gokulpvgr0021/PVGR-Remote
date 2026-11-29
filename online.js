/* PVGR PARTY - Persistent Multiplayer + Chat + DJ Sync */
(function () {
  'use strict';

  const cfg = window.NAUX_FIREBASE_CONFIG || {};
  const valid = !!(cfg.apiKey && cfg.appId && cfg.projectId);

  const ROOM_KEY = 'pvgr_party_room_v2';
  const MP = {
    ready: false,
    room: null,
    uid: null,
    roomRef: null,
    unsubscribe: null,
    djUnsubscribe: null,
    readyUnsubscribe: null,
    chatUnsubscribe: null,
    presenceUnsubscribe: null,
    serverOffset: 0,
    auth: null,
    db: null,
    chatRef: null,
    _starting: false,

    isHost() {
      return !!this.room && this.uid === this.room.host;
    },

    serverNow() {
      return Date.now() + this.serverOffset;
    },

    saveRoom(code, name) {
      try {
        localStorage.setItem(ROOM_KEY, JSON.stringify({ code, name }));
      } catch (_) {}
    },

    getSavedRoom() {
      try {
        return JSON.parse(localStorage.getItem(ROOM_KEY) || 'null');
      } catch (_) {
        return null;
      }
    },

    clearSavedRoom() {
      try {
        localStorage.removeItem(ROOM_KEY);
      } catch (_) {}
    },

    async init() {
      if (!valid || !window.firebase) return;

      try {
        if (!firebase.apps.length) firebase.initializeApp(cfg);

        this.auth = firebase.auth();
        this.db = firebase.database();

        this.db.ref('.info/serverTimeOffset').on('value', s => {
          this.serverOffset = s.val() || 0;
        });

        await this.auth.signInAnonymously();
        this.uid = this.auth.currentUser.uid;
        this.ready = true;

        window.dispatchEvent(new CustomEvent('pvgr-online-ready'));

        // Restore the last room automatically.
        const saved = this.getSavedRoom();
        if (saved?.code && saved?.name) {
          try {
            await this.join(saved.code, saved.name, true);
            window.dispatchEvent(new CustomEvent('pvgr-room-restored'));
          } catch (err) {
            console.warn('Room restore:', err);
          }
        }
      } catch (err) {
        console.warn('PVGR online init:', err);
        window.dispatchEvent(new CustomEvent('pvgr-online-error', {
          detail: err.message
        }));
      }
    },

    async create(name) {
      if (!this.ready) throw Error('Firebase is not ready');

      const code = 'PVGR-' + Array.from({ length: 4 }, () =>
        'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]
      ).join('');

      const ref = this.db.ref('nauxRooms/' + code);
      const now = this.serverNow();

      await ref.set({
        code,
        host: this.uid,
        hostName: name,
        createdAt: now,
        started: false,
        game: '',
        closed: false,
        players: {
          [this.uid]: {
            uid: this.uid,
            name,
            a: '🎉',
            joinedAt: now
          }
        },
        turn: 0
      });

      this.saveRoom(code, name);
      await this.enterRef(ref, name);
    },

    async join(code, name, restoring = false) {
      if (!this.ready) throw Error('Firebase is not configured');

      code = String(code || '').trim().toUpperCase();

      const ref = this.db.ref('nauxRooms/' + code);
      const snap = await ref.once('value');

      if (!snap.exists()) throw Error('Room code not found');

      const val = snap.val();
      if (val.closed) throw Error('Room is closed');

      const oldPlayer = val.players?.[this.uid] || {};

      await ref.child('players/' + this.uid).update({
        uid: this.uid,
        name: name || oldPlayer.name || 'Player',
        a: oldPlayer.a || '🎉',
        joinedAt: oldPlayer.joinedAt || this.serverNow()
      });

      this.saveRoom(code, name || oldPlayer.name || 'Player');

      await this.enterRef(ref, name);

      if (!restoring) {
        window.dispatchEvent(new CustomEvent('pvgr-room-joined'));
      }
    },

    async enterRef(ref, name) {
      this.cleanupListeners();

      this.roomRef = ref;

      // Room data
      this.unsubscribe = ref.on('value', snap => {
        if (!snap.exists()) {
          this.room = null;
          window.dispatchEvent(new CustomEvent('naux-room', {
            detail: null
          }));
          return;
        }

        const d = snap.val();
        const rawPlayers = d.players || {};

        d.players = Object.values(rawPlayers).map(p => ({
          ...p,
          online: p.online !== false
        }));

        this.room = d;

        window.dispatchEvent(new CustomEvent('naux-room', {
          detail: d
        }));

        window.dispatchEvent(new CustomEvent('pvgr-room-update', {
          detail: d
        }));
      });

      // Presence / reconnect
      const presenceRef = ref.child('presence/' + this.uid);
      const connectedRef = this.db.ref('.info/connected');

      this.presenceUnsubscribe = connectedRef.on('value', async snap => {
        if (snap.val() !== true) return;

        try {
          await presenceRef.onDisconnect().update({
            online: false,
            lastSeen: firebase.database.ServerValue.TIMESTAMP
          });

          await presenceRef.update({
            online: true,
            lastSeen: firebase.database.ServerValue.TIMESTAMP
          });

          await ref.child('players/' + this.uid).update({
            online: true
          });
        } catch (e) {
          console.warn('Presence update:', e);
        }
      });

      // Sync music
      this.djUnsubscribe = ref.child('djSync').on('value', snap => {
        if (snap.exists()) {
          const sync = snap.val();
          window.dispatchEvent(new CustomEvent('naux-dj-sync', {
            detail: sync
          }));
        }
      });

      // DJ readiness
      this.readyUnsubscribe = ref.child('djReady').on('value', snap => {
        if (!this.isHost()) return;

        const state = this.room?.djSync;
        if (!state || state.command !== 'prepare') return;

        const ready = snap.val() || {};
        const guests = (this.room.players || []).filter(
          p => p.uid !== this.uid && p.online !== false
        );

        if (
          guests.length &&
          guests.every(p => ready[state.id]?.[p.uid] === true)
        ) {
          if (!this._starting) {
            this._starting = true;
            this.startSyncedSong().finally(() => {
              this._starting = false;
            });
          }
        }
      });

      // Chat
      this.chatRef = ref.child('messages');

      this.chatUnsubscribe = this.chatRef.limitToLast(100).on(
        'child_added',
        snap => {
          window.dispatchEvent(new CustomEvent('pvgr-chat-message', {
            detail: {
              key: snap.key,
              ...snap.val()
            }
          }));
        }
      );

      // If a song was already playing, notify the app to recover it.
      setTimeout(() => {
        if (this.room?.djSync) {
          window.dispatchEvent(new CustomEvent('naux-dj-sync', {
            detail: this.room.djSync
          }));
        }
      }, 500);
    },

    cleanupListeners() {
      if (this.roomRef) {
        if (this.unsubscribe) this.roomRef.off('value', this.unsubscribe);
        if (this.djUnsubscribe)
          this.roomRef.child('djSync').off('value', this.djUnsubscribe);
        if (this.readyUnsubscribe)
          this.roomRef.child('djReady').off('value', this.readyUnsubscribe);
        if (this.chatUnsubscribe)
          this.roomRef.child('messages').off('child_added', this.chatUnsubscribe);
      }

      if (this.presenceUnsubscribe) {
        this.db?.ref('.info/connected').off(
          'value',
          this.presenceUnsubscribe
        );
      }

      this.unsubscribe = null;
      this.djUnsubscribe = null;
      this.readyUnsubscribe = null;
      this.chatUnsubscribe = null;
      this.presenceUnsubscribe = null;
    },

    async sendChat(text) {
      if (!this.roomRef || !this.room) throw Error('Join a room first');

      text = String(text || '').trim().slice(0, 500);
      if (!text) return;

      const player = this.room.players?.find(p => p.uid === this.uid);

      await this.roomRef.child('messages').push({
        uid: this.uid,
        name: player?.name || 'Player',
        text,
        time: firebase.database.ServerValue.TIMESTAMP
      });
    },

    async setOnline(value) {
      if (!this.roomRef || !this.uid) return;

      await this.roomRef.child('players/' + this.uid).update({
        online: !!value
      });

      await this.roomRef.child('presence/' + this.uid).update({
        online: !!value,
        lastSeen: firebase.database.ServerValue.TIMESTAMP
      });
    },

    async uploadSong(file) {
      if (!this.ready || !this.room)
        throw Error('Join an online room first');

      if (!this.isHost())
        throw Error('Only the host can sync music');

      if (!firebase.storage)
        throw Error('Firebase Storage SDK missing');

      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = 'pvgrPartyRooms/' + this.room.code +
        '/dj/' + Date.now() + '_' + safe;

      const ref = firebase.storage().ref(path);

      await ref.put(file, {
        contentType: file.type || 'audio/mpeg'
      });

      const url = await ref.getDownloadURL();
      const id = Date.now() + '_' + Math.random().toString(36).slice(2);

      await this.roomRef.child('djReady/' + id).remove();

      const state = {
        id,
        name: file.name,
        url,
        command: 'prepare',
        offset: 0,
        startAt: 0,
        updatedAt: this.serverNow(),
        by: this.uid
      };

      await this.roomRef.child('djSync').set(state);
      return state;
    },

    async startSyncedSong() {
      if (!this.isHost()) return;

      const state = this.room?.djSync;
      if (!state || state.command !== 'prepare') return;

      const startAt = this.serverNow() + 6000;

      await this.roomRef.child('djSync').update({
        command: 'play',
        startAt,
        offset: 0,
        updatedAt: this.serverNow()
      });

      window.dispatchEvent(new CustomEvent('naux-dj-sync', {
        detail: {
          ...state,
          command: 'play',
          startAt,
          offset: 0
        }
      }));
    },

    async djCommand(command, offset) {
      if (!this.room || !this.isHost()) return;

      const old = this.room.djSync || {};

      await this.roomRef.child('djSync').update({
        command,
        offset: offset || 0,
        startAt: this.serverNow() + 1500,
        updatedAt: this.serverNow(),
        id: old.id || Date.now() + ''
      });
    },

    async start() {
      if (!this.isHost()) throw Error('Host only');

      await this.roomRef.update({
        started: true,
        turn: 0
      });
    },

    async setGame(game) {
      if (!this.isHost()) return;

      await this.roomRef.update({
        game,
        gameUpdatedAt: this.serverNow()
      });
    },

    async nextTurn() {
      if (this.room && this.isHost()) {
        await this.roomRef.update({
          turn: (this.room.turn || 0) + 1
        });
      }
    },

    async leave() {
      if (!this.roomRef || !this.uid) return;

      const ref = this.roomRef;
      const wasHost = this.isHost();

      try {
        await ref.child('players/' + this.uid).remove();
        await ref.child('presence/' + this.uid).remove();

        if (wasHost) {
          const snap = await ref.child('players').once('value');
          const players = snap.val() || {};
          const nextHost = Object.keys(players)[0] || null;

          if (nextHost) {
            await ref.update({
              host: nextHost,
              hostName: players[nextHost].name || 'Host'
            });
          } else {
            // Keep the room data. Do not delete the room.
            await ref.update({
              host: null,
              hostName: '',
              started: false
            });
          }
        }
      } catch (e) {
        console.warn('Leave room:', e);
      }

      this.cleanupListeners();

      this.roomRef = null;
      this.room = null;
      this.clearSavedRoom();

      window.dispatchEvent(new CustomEvent('naux-room', {
        detail: null
      }));

      window.dispatchEvent(new CustomEvent('pvgr-room-left'));
    }
  };

  window.NAUX_MP = MP;

  MP.init();
})();
