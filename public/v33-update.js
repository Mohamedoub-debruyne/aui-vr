/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v33 FINAL UPDATE
   ────────────────────────────────────────────────────────────────
   Fixes:
     1. Chat send button — works even without active socket
     2. Characters left sidebar panel (room + talk view)
     3. Poster replaced with clean high-res one (done server-side)
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ══════════════════════════════════════════════════════════════
// 1. CHAT SEND FIX — button always responds, shows local message
//    if socket not yet connected
// ══════════════════════════════════════════════════════════════
(function patchChat(){
  const run = () => {
    window.sendChat = function(){
      if(window.analytics) window.analytics.chatMessages = (window.analytics.chatMessages||0)+1;
      const inp = document.getElementById('chatI');
      if(!inp) return;
      const m = inp.value.trim();
      if(!m) return;

      // Always append locally
      const name = window.myName || 'Me';
      if(typeof window.appChat === 'function'){
        window.appChat({name, msg: m, time: Date.now()});
      } else {
        const d = document.getElementById('chatMs');
        if(d){
          const el = document.createElement('div'); el.className='cm';
          el.innerHTML = `<span class="cn">${name}</span><br>${m}`;
          d.appendChild(el); d.scrollTop = d.scrollHeight;
        }
      }

      // Emit to socket if available
      if(window.socket && window.socket.connected){
        window.socket.emit('chatMsg', {msg:m, name});
      }

      inp.value = '';
      inp.focus();
    };
    // Make sure Enter key works too
    const inp = document.getElementById('chatI');
    if(inp){
      inp.onkeydown = (e)=>{ if(e.key==='Enter'){ e.preventDefault(); window.sendChat(); } };
    }
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', run);
  else setTimeout(run, 500);
})();

// ══════════════════════════════════════════════════════════════
// 2. CHARACTERS LEFT SIDEBAR
//    A left-side slide-out panel with character list + chat view
// ══════════════════════════════════════════════════════════════
(function buildCharSidebar(){

const CHARS_LIST = [
  {id:'einstein', name:'Albert Einstein', emoji:'🧠', role:'Theoretical Physicist', years:'1879–1955', color:'#6ee7ff'},
  {id:'messi',    name:'Lionel Messi',    emoji:'⚽', role:'Football Legend',       years:'Argentina', color:'#22c55e'},
  {id:'curie',    name:'Marie Curie',     emoji:'⚗️', role:'Physicist & Chemist',   years:'1867–1934', color:'#f4d57a'},
  {id:'socrates', name:'Socrates',        emoji:'🏛️', role:'Philosopher',           years:'Athens',    color:'#a78bfa'},
  {id:'tesla',    name:'Nikola Tesla',    emoji:'⚡', role:'Inventor',              years:'1856–1943', color:'#f4d57a'},
  {id:'darwin',   name:'Charles Darwin',  emoji:'🦎', role:'Naturalist',            years:'1809–1882', color:'#22c55e'},
  {id:'hypatia',  name:'Hypatia',         emoji:'🌟', role:'Mathematician',         years:'Alexandria', color:'#a78bfa'},
  {id:'turing',   name:'Alan Turing',     emoji:'💻', role:'Computer Scientist',    years:'1912–1954', color:'#6ee7ff'},
  {id:'cleopatra',name:'Cleopatra VII',   emoji:'👑', role:'Pharaoh of Egypt',      years:'69–30 BC',  color:'#d4af37'},
];

let sbState = { open: false, active: null, history: [], thinking: false };

function injectStyles(){
  if(document.getElementById('v33-char-sidebar-css')) return;
  const s = document.createElement('style'); s.id='v33-char-sidebar-css';
  s.textContent = `
    /* ── Sidebar toggle tab ── */
    #v33-char-tab {
      position:fixed; left:0; top:50%; transform:translateY(-50%);
      z-index:10000; writing-mode:vertical-rl; text-orientation:mixed;
      background:linear-gradient(180deg,#a78bfa,#6ee7ff);
      color:#050a18; padding:18px 8px; border-radius:0 10px 10px 0;
      font-family:"Space Mono",monospace; font-size:11px; font-weight:700;
      letter-spacing:2px; text-transform:uppercase; cursor:pointer;
      box-shadow:4px 0 20px rgba(167,139,250,0.4);
      transition:all .22s; user-select:none;
    }
    #v33-char-tab:hover { padding-left:12px; box-shadow:6px 0 28px rgba(167,139,250,0.6); }

    /* ── Sidebar panel ── */
    #v33-char-sidebar {
      position:fixed; left:-340px; top:0; width:320px; height:100vh;
      z-index:9999; background:rgba(5,7,16,0.97);
      border-right:1px solid rgba(167,139,250,0.3);
      box-shadow:8px 0 40px rgba(0,0,0,0.7);
      display:flex; flex-direction:column;
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      transition:left .3s cubic-bezier(.2,.9,.3,1); overflow:hidden;
    }
    #v33-char-sidebar.open { left:0; }

    .v33sb-header {
      padding:20px 16px 14px;
      border-bottom:1px solid rgba(255,255,255,0.06);
      display:flex; align-items:center; justify-content:space-between;
      background:linear-gradient(180deg,rgba(167,139,250,0.12),transparent);
    }
    .v33sb-header h3 {
      margin:0; font-size:13px; font-weight:700; color:#fff;
      font-family:"Space Mono",monospace; letter-spacing:1.5px;
      text-transform:uppercase;
    }
    .v33sb-header .badge {
      font-size:9px; background:rgba(167,139,250,0.2);
      border:1px solid rgba(167,139,250,0.4); color:#a78bfa;
      padding:3px 8px; border-radius:6px;
      font-family:"Space Mono",monospace; letter-spacing:1px;
    }

    /* ── Character list ── */
    .v33sb-list { flex:1; overflow-y:auto; padding:10px 10px; }
    .v33sb-list::-webkit-scrollbar { width:4px; }
    .v33sb-list::-webkit-scrollbar-thumb { background:rgba(167,139,250,0.3); border-radius:2px; }

    .v33sb-char {
      display:flex; align-items:center; gap:12px;
      padding:12px 12px; border-radius:12px; cursor:pointer;
      border:1px solid rgba(255,255,255,0.04);
      margin-bottom:6px; transition:all .18s;
      background:rgba(255,255,255,0.02);
    }
    .v33sb-char:hover {
      background:rgba(167,139,250,0.08);
      border-color:var(--cc,rgba(167,139,250,0.3));
      transform:translateX(3px);
    }
    .v33sb-char .emo { font-size:30px; flex-shrink:0; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5)); }
    .v33sb-char .info { flex:1; min-width:0; }
    .v33sb-char .info .nm { font-size:13px; font-weight:600; color:#fff; }
    .v33sb-char .info .rl { font-size:10px; color:#9ba4b5; margin-top:1px; }
    .v33sb-char .info .yr { font-size:9px; color:var(--cc,#a78bfa); font-family:"Space Mono",monospace; }
    .v33sb-char .arrow { color:#4a5568; font-size:16px; flex-shrink:0; }
    .v33sb-char:hover .arrow { color:var(--cc,#a78bfa); }

    /* ── Chat view ── */
    #v33sb-chat-view { display:none; flex-direction:column; height:100%; }
    #v33sb-chat-view.active { display:flex; }
    #v33sb-list-view.hidden { display:none; }

    .v33sb-chat-head {
      padding:16px; border-bottom:1px solid rgba(255,255,255,0.06);
      display:flex; align-items:center; gap:12px;
      background:rgba(255,255,255,0.02);
    }
    .v33sb-chat-head .av {
      width:48px; height:48px; border-radius:50%;
      display:flex; align-items:center; justify-content:center;
      background:linear-gradient(135deg,var(--cc,#a78bfa),rgba(110,231,255,0.3));
      font-size:26px; flex-shrink:0;
      border:2px solid var(--cc,#a78bfa);
    }
    .v33sb-chat-head .info .nm { font-size:14px; font-weight:600; color:#fff; }
    .v33sb-chat-head .info .rl { font-size:10px; color:#9ba4b5; font-family:"Space Mono",monospace; text-transform:uppercase; letter-spacing:1px; }
    .v33sb-back {
      margin-left:auto; padding:6px 12px; background:transparent;
      border:1px solid rgba(110,231,255,0.3); color:#9ba4b5;
      border-radius:8px; font-size:10px; font-family:"Space Mono",monospace;
      text-transform:uppercase; letter-spacing:1.2px; cursor:pointer;
      transition:all .2s; flex-shrink:0;
    }
    .v33sb-back:hover { border-color:#6ee7ff; color:#6ee7ff; }

    .v33sb-msgs {
      flex:1; overflow-y:auto; padding:12px;
      display:flex; flex-direction:column; gap:8px;
    }
    .v33sb-msgs::-webkit-scrollbar { width:3px; }
    .v33sb-msgs::-webkit-scrollbar-thumb { background:rgba(110,231,255,0.2); }
    .v33sb-msg { padding:10px 13px; border-radius:12px; font-size:13px; line-height:1.55; }
    .v33sb-msg.u {
      background:linear-gradient(135deg,rgba(110,231,255,0.2),rgba(167,139,250,0.12));
      border:1px solid rgba(110,231,255,0.25); margin-left:20px;
      border-bottom-right-radius:3px; color:#f0ece4;
    }
    .v33sb-msg.c {
      background:rgba(7,9,20,0.7); border:1px solid var(--cc,rgba(167,139,250,0.2));
      margin-right:20px; border-bottom-left-radius:3px; color:#f0ece4;
      position:relative; padding-top:18px;
    }
    .v33sb-msg.c .label {
      position:absolute; top:-7px; left:10px;
      padding:2px 9px; font-size:9px; font-weight:700;
      font-family:"Space Mono",monospace; letter-spacing:1.2px;
      text-transform:uppercase; border-radius:4px; color:#050a18;
      background:linear-gradient(90deg,var(--cc,#a78bfa),#6ee7ff);
    }
    .v33sb-thinking { display:inline-flex; gap:4px; padding:4px 0; }
    .v33sb-thinking span {
      width:6px; height:6px; border-radius:50%; background:var(--cc,#a78bfa);
      animation:v33dot 1.4s infinite;
    }
    .v33sb-thinking span:nth-child(2){animation-delay:0.15s}
    .v33sb-thinking span:nth-child(3){animation-delay:0.3s}
    @keyframes v33dot{0%,80%,100%{opacity:.2;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}

    .v33sb-input-area {
      padding:10px 12px; border-top:1px solid rgba(255,255,255,0.06);
      display:flex; gap:6px; align-items:center;
    }
    .v33sb-input {
      flex:1; padding:10px 13px; background:rgba(5,7,16,0.8);
      border:1px solid rgba(110,231,255,0.2); border-radius:10px;
      color:#f0ece4; font-size:13px; outline:none;
      font-family:-apple-system,sans-serif;
    }
    .v33sb-input:focus { border-color:var(--cc,#a78bfa); box-shadow:0 0 0 2px rgba(167,139,250,0.1); }
    .v33sb-send {
      padding:10px 14px; border:none; border-radius:10px; cursor:pointer;
      background:linear-gradient(135deg,var(--cc,#a78bfa),#6ee7ff);
      color:#050a18; font-size:13px; font-weight:700;
      font-family:"Space Mono",monospace; transition:all .2s; flex-shrink:0;
    }
    .v33sb-send:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 14px rgba(167,139,250,0.4); }
    .v33sb-send:disabled { opacity:0.5; cursor:not-allowed; }
  `;
  document.head.appendChild(s);
}

function buildSidebar(){
  if(document.getElementById('v33-char-sidebar')) return;

  // Tab
  const tab = document.createElement('div');
  tab.id = 'v33-char-tab';
  tab.innerHTML = '🎭 Characters';
  tab.style.writingMode = 'vertical-rl';
  tab.onclick = toggleSidebar;
  document.body.appendChild(tab);

  // Sidebar
  const sb = document.createElement('div');
  sb.id = 'v33-char-sidebar';
  sb.innerHTML = `
    <div id="v33sb-list-view">
      <div class="v33sb-header">
        <h3>🎭 Legends Room</h3>
        <span class="badge">SIT WITH HISTORY</span>
      </div>
      <div class="v33sb-list" id="v33sb-char-list">
        ${CHARS_LIST.map(c=>`
          <div class="v33sb-char" style="--cc:${c.color}" onclick="v33ChooseChar('${c.id}')">
            <div class="emo">${c.emoji}</div>
            <div class="info">
              <div class="nm">${c.name}</div>
              <div class="rl">${c.role}</div>
              <div class="yr">${c.years}</div>
            </div>
            <div class="arrow">›</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div id="v33sb-chat-view" style="--cc:#a78bfa">
      <div class="v33sb-chat-head" id="v33sb-head">
        <div class="av" id="v33sb-av">🧠</div>
        <div class="info">
          <div class="nm" id="v33sb-cname">Albert Einstein</div>
          <div class="rl" id="v33sb-crole">Theoretical Physicist</div>
        </div>
        <button class="v33sb-back" onclick="v33BackToList()">← Back</button>
      </div>
      <div class="v33sb-msgs" id="v33sb-msgs"></div>
      <div class="v33sb-input-area">
        <input class="v33sb-input" id="v33sb-inp" placeholder="Ask anything..."
          onkeydown="if(event.key==='Enter')v33SendMsg()">
        <button class="v33sb-send" id="v33sb-send-btn" onclick="v33SendMsg()">→</button>
      </div>
    </div>
  `;
  document.body.appendChild(sb);
}

function toggleSidebar(){
  const sb = document.getElementById('v33-char-sidebar');
  if(!sb) return;
  sbState.open = !sbState.open;
  sb.classList.toggle('open', sbState.open);
}

window.v33ChooseChar = function(id){
  const c = CHARS_LIST.find(x=>x.id===id);
  if(!c) return;
  sbState.active = c;
  sbState.history = [];
  sbState.thinking = false;

  const sb = document.getElementById('v33-char-sidebar');
  if(!sb) return;

  // Update chat view header
  sb.style.setProperty('--cc', c.color);
  document.getElementById('v33sb-chat-view').style.setProperty('--cc', c.color);
  document.getElementById('v33sb-av').textContent = c.emoji;
  document.getElementById('v33sb-cname').textContent = c.name;
  document.getElementById('v33sb-crole').textContent = c.role + ' · ' + c.years;
  document.getElementById('v33sb-msgs').innerHTML = '';

  // Show chat view
  document.getElementById('v33sb-list-view').classList.add('hidden');
  document.getElementById('v33sb-chat-view').classList.add('active');

  // Opening greeting message
  appendMsg('c', c.name, `...`, true);
  callRoleplay(c.id, `Hello! Please give me a brief, one-sentence greeting in your own voice and personality — as ${c.name}. Just say hello in character.`, []);
};

window.v33BackToList = function(){
  sbState.active = null;
  sbState.history = [];
  document.getElementById('v33sb-list-view').classList.remove('hidden');
  document.getElementById('v33sb-chat-view').classList.remove('active');
};

window.v33SendMsg = function(){
  if(sbState.thinking) return;
  const inp = document.getElementById('v33sb-inp');
  if(!inp) return;
  const msg = inp.value.trim();
  if(!msg || !sbState.active) return;
  inp.value = '';
  inp.focus();

  appendMsg('u', 'You', msg);
  sbState.history.push({role:'user', content:msg});
  callRoleplay(sbState.active.id, msg, sbState.history.slice(-10));
};

function appendMsg(type, name, text, thinking=false){
  const msgs = document.getElementById('v33sb-msgs');
  if(!msgs) return;
  const div = document.createElement('div');
  div.className = `v33sb-msg ${type}`;
  div.id = thinking ? 'v33sb-thinking-msg' : '';
  if(type==='c') div.innerHTML = `<span class="label">${name.split(' ')[0].toUpperCase()}</span>`;
  if(thinking){
    div.innerHTML += `<div class="v33sb-thinking"><span></span><span></span><span></span></div>`;
  } else {
    div.innerHTML += formatText(text);
  }
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function formatText(t){
  // Bold markdown
  return t.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
}

async function callRoleplay(charId, message, history){
  sbState.thinking = true;
  const btn = document.getElementById('v33sb-send-btn');
  if(btn) btn.disabled = true;

  // Remove existing thinking indicator
  const old = document.getElementById('v33sb-thinking-msg');
  if(old) old.remove();

  // Show thinking
  appendMsg('c', sbState.active.name, '...', true);

  let reply = null;
  try {
    const r = await fetch('/api/roleplay', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({character:charId, message, history})
    });
    if(r.ok){
      const d = await r.json();
      reply = d.text || d.error;
    }
  } catch(e){
    reply = null;
  }

  if(!reply){
    // Offline fallback — brief in-character response
    const fallbacks = {
      einstein: "You see, even without electricity my mind still wanders. Ask me your question and I will think it through with you.",
      messi: "Hola! Even here, far from the pitch, I'm happy to talk. What would you like to know?",
      curie: "Science never sleeps, even when the connection does. What would you like to explore together?",
      socrates: "How interesting — even silence has something to teach us. What question burns within you?",
      tesla: "The signal is weak, but the current of ideas flows regardless. What shall we discuss?",
      darwin: "Nature finds a way, and so do we. What would you like to speak about?",
      hypatia: "A quiet moment is still a moment for thought. What is on your mind?",
      turing: "A connection error — how appropriate. The machine tries again. What can I help you with?",
      cleopatra: "Even across disrupted lines, a queen remains ready to speak. What do you wish to know?",
    };
    reply = fallbacks[charId] || "I'm here. Ask me anything.";
  }

  // Replace thinking indicator
  const thinkEl = document.getElementById('v33sb-thinking-msg');
  if(thinkEl) thinkEl.remove();
  appendMsg('c', sbState.active.name, reply);
  sbState.history.push({role:'assistant', content:reply});

  sbState.thinking = false;
  if(btn) btn.disabled = false;
  const inp = document.getElementById('v33sb-inp');
  if(inp) inp.focus();
}

const run = () => {
  injectStyles();
  buildSidebar();
};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', run);
else setTimeout(run, 600);

})(); // end char sidebar

})(); // end v33 module
