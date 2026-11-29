/* ---------- PVGR PARTY LIVE ROOM CHAT ---------- */
(function () {
  const css = document.createElement('style');
  css.textContent = `
    #pvgrChatFab {
      position:fixed;right:18px;bottom:22px;z-index:99999;
      width:58px;height:58px;border:0;border-radius:50%;
      background:linear-gradient(135deg,#b6ff3b,#7cff00);
      color:#111;font-size:25px;font-weight:bold;
      box-shadow:0 6px 24px #b6ff3b55;
      display:none;
    }
    #pvgrChatFab .badge {
      position:absolute;top:-3px;right:-3px;
      background:#ff3b79;color:#fff;border-radius:20px;
      font-size:11px;min-width:18px;padding:3px;
    }
    #pvgrChatPanel {
      position:fixed;right:12px;bottom:90px;z-index:99998;
      width:min(360px,calc(100vw - 24px));height:min(460px,65vh);
      background:#11111b;border:1px solid #444;border-radius:20px;
      box-shadow:0 12px 40px #0009;display:none;overflow:hidden;
      color:white;flex-direction:column;
    }
    #pvgrChatPanel.open {display:flex}
    #pvgrChatHead {
      padding:13px;display:flex;align-items:center;
      justify-content:space-between;background:#1d1d2b;
    }
    #pvgrChatMessages {
      flex:1;overflow-y:auto;overflow-x:hidden;
      padding:12px;display:flex;flex-direction:column;gap:9px;
      overscroll-behavior:contain;touch-action:pan-y;
    }
    .pvgrMsg {max-width:88%;padding:9px 12px;border-radius:14px;
      background:#29293a;overflow-wrap:anywhere}
    .pvgrMsg.mine {align-self:flex-end;background:#526e19;color:white}
    .pvgrMsg .nm {font-size:11px;opacity:.7;margin-bottom:3px}
    #pvgrChatForm {display:flex;gap:7px;padding:10px;
      border-top:1px solid #333}
    #pvgrChatInput {flex:1;min-width:0;border-radius:22px;
      padding:10px;border:1px solid #444;background:#222;color:white}
    #pvgrChatSend {border:0;border-radius:22px;padding:0 16px;
      background:#b6ff3b;color:#111;font-weight:bold}
    #pvgrChatClose {background:none;border:0;color:white;font-size:22px}
  `;
  document.head.appendChild(css);

  const fab = document.createElement('button');
  fab.id = 'pvgrChatFab';
  fab.innerHTML = '💬';
  fab.setAttribute('aria-label','Room chat');
  fab.dataset.a = 'pvgrChatToggle';
  document.body.appendChild(fab);

  const panel = document.createElement('div');
  panel.id = 'pvgrChatPanel';
  panel.innerHTML = `
    <div id="pvgrChatHead">
      <b>💬 Room Chat</b>
      <button id="pvgrChatClose" data-a="pvgrChatToggle">×</button>
    </div>
    <div id="pvgrChatMessages"></div>
    <form id="pvgrChatForm">
      <input id="pvgrChatInput" maxlength="500"
        placeholder="Type a message..." autocomplete="off">
      <button id="pvgrChatSend" type="submit">Send</button>
    </form>
  `;
  document.body.appendChild(panel);

  let unread = 0;
  let lastMessageId = '';
  let roomCode = '';

  function updateChatVisibility() {
    const online = !!window.NAUX_MP?.room;
    fab.style.display = online ? 'block' : 'none';

    if (!online) {
      panel.classList.remove('open');
      roomCode = '';
      unread = 0;
      lastMessageId = '';
      $('#pvgrChatMessages').innerHTML = '';
    }

    updateBadge();
  }

  function updateBadge() {
    let badge = fab.querySelector('.badge');
    if (unread > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'badge';
        fab.appendChild(badge);
      }
      badge.textContent = unread > 99 ? '99+' : unread;
    } else if (badge) badge.remove();
  }

  function openChat() {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      unread = 0;
      updateBadge();
      const box = $('#pvgrChatMessages');
      box.scrollTop = box.scrollHeight;
      setTimeout(() => $('#pvgrChatInput')?.focus(), 100);
    }
  }

  A.pvgrChatToggle = () => openChat();

  function addMessage(m) {
    if (!m) return;

    // Support either one message or a message array.
    if (Array.isArray(m)) {
      m.forEach(addMessage);
      return;
    }

    const text = m.text || m.message || '';
    if (!text) return;

    const id = m.id || m.key || (m.uid + '_' + m.timestamp + '_' + text);
    if (id === lastMessageId) return;
    lastMessageId = id;

    const box = $('#pvgrChatMessages');
    const item = document.createElement('div');
    item.className = 'pvgrMsg';

    if (m.uid && m.uid === window.NAUX_MP?.uid)
      item.classList.add('mine');

    const name = document.createElement('div');
    name.className = 'nm';
    name.textContent = m.name || m.player || 'Player';

    const body = document.createElement('div');
    body.textContent = text;

    item.append(name, body);
    box.appendChild(item);

    if (!panel.classList.contains('open')) {
      unread++;
      updateBadge();
    }

    box.scrollTop = box.scrollHeight;
  }

  A.pvgrChatSend = async () => {
    const input = $('#pvgrChatInput');
    const text = input.value.trim();
    if (!text) return;

    if (!window.NAUX_MP?.room)
      return toast('Join a room first');

    if (typeof window.NAUX_MP.sendChat !== 'function')
      return toast('Chat setup missing. Update online.js first.');

    input.value = '';

    try {
      await window.NAUX_MP.sendChat(text);
    } catch (e) {
      input.value = text;
      toast('Message failed to send');
    }
  };

  $('#pvgrChatForm').addEventListener('submit', e => {
    e.preventDefault();
    A.pvgrChatSend();
  });

  // Firebase room events
  window.addEventListener('naux-room', updateChatVisibility);
  window.addEventListener('pvgr-online-ready', updateChatVisibility);
  window.addEventListener('pvgr-room-left', updateChatVisibility);

  window.addEventListener('pvgr-chat-message', e => {
    addMessage(e.detail);
  });

  window.addEventListener('pvgr-room-restored', () => {
    party = true;
    go('party');
    toast('Room reconnected ✓');
    updateChatVisibility();
  });

  window.addEventListener('online', () => {
    setTimeout(updateChatVisibility, 1500);
  });

  updateChatVisibility();
})();
