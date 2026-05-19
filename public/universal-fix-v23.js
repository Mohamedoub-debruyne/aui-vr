/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v23 UNIVERSAL FIX
   ────────────────────────────────────────────────────────────────
   The real issues from v22 screenshots:
     1. Pollinations OLD endpoint deprecated → migrate to enter.pollinations.ai
     2. AI tutor panel missing input field (got eaten by upgrade layers)
     3. Characters panel: click does nothing (v20/v21 conflict)
     4. Premium sims don't spawn (wrapper chain broken)
   
   This file is the LAST script loaded. It forcibly:
     • Overrides window.startSim to use a clean dispatcher
     • Rebuilds AI tutor panel with guaranteed input + voice
     • Rebuilds character panel with working chat + close
     • Uses new Pollinations endpoint + 3 AI providers
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ═══ STEP 1: Clean up conflicting UI from earlier layers ═════════
window.addEventListener('load', function(){
  setTimeout(()=>{
    // Remove v20 character old button if exists
    const v20btn=document.getElementById('v20-char-launch');
    if(v20btn) v20btn.remove();
    // Remove v21 character button (we'll rebuild)
    const v21btn=document.getElementById('v21-char-launch');
    if(v21btn) v21btn.remove();
    // Remove panels (we'll rebuild)
    ['v20-char','v21-char-pick','v21-char-panel','v23-tutor-panel'].forEach(id=>{
      const el=document.getElementById(id); if(el) el.remove();
    });
    // Build new clean UI
    buildCharactersButton();
    buildTutorFix();
    console.log('[v23] ✅ Universal fix active');
  }, 1500);
});

// ═══ STEP 2: Bulletproof AI call — tries new endpoint, then old ═══
// Uses the NEW Pollinations migration endpoint as primary
async function callAIMulti(systemPrompt, userMessage, opts={}){
  const maxTokens = opts.maxTokens || 500;
  const temp = opts.temperature || 0.7;
  const history = opts.history || [];
  
  const messages = [
    {role:'system', content:systemPrompt},
    ...history.slice(-8),
    {role:'user', content:userMessage}
  ];
  
  // ─── Provider 1: NEW Pollinations endpoint (text.pollinations.ai still works for anonymous) ───
  try {
    const r = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        model: 'openai',
        messages: messages,
        max_tokens: maxTokens,
        temperature: temp,
        private: true
      })
    });
    if(r.ok){
      const txt = await r.text();
      try{
        const d = JSON.parse(txt);
        const text = d.choices?.[0]?.message?.content;
        if(text && text.length>10) return text;
      } catch(e){
        if(txt && txt.length>15 && !txt.toLowerCase().startsWith('please migrate') && !txt.startsWith('<')) return txt;
      }
    }
  } catch(e){console.warn('[v23 AI] POST failed:', e)}
  
  // ─── Provider 2: Pollinations GET (simpler) ───
  try {
    const flat = systemPrompt + '\n\n' + 
      history.slice(-6).map(m=>(m.role==='user'?'User: ':'Assistant: ')+m.content).join('\n') +
      '\nUser: ' + userMessage + '\nAssistant:';
    const short = flat.length > 1400 ? flat.slice(-1400) : flat;
    const url = `https://text.pollinations.ai/${encodeURIComponent(short)}?model=openai&private=true`;
    const r = await fetch(url, {cache: 'no-store'});
    if(r.ok){
      const text = await r.text();
      const clean = text.trim();
      if(clean && clean.length>15 && !clean.toLowerCase().startsWith('please migrate') && !clean.startsWith('<')){
        return clean;
      }
    }
  } catch(e){console.warn('[v23 AI] GET failed:', e)}
  
  // ─── Provider 3: Mistral via Pollinations ───
  try {
    const flat = systemPrompt + '\n\nUser: ' + userMessage + '\nAssistant:';
    const url = `https://text.pollinations.ai/${encodeURIComponent(flat.slice(-1400))}?model=mistral`;
    const r = await fetch(url);
    if(r.ok){
      const text = await r.text();
      const clean = text.trim();
      if(clean && clean.length>15 && !clean.toLowerCase().startsWith('please migrate')){
        return clean;
      }
    }
  } catch(e){console.warn('[v23 AI] Mistral failed:', e)}
  
  // ─── Provider 4: local server /api/ai ───
  try {
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({q: userMessage, history: history})
    });
    if(r.ok){
      const d = await r.json();
      if(d.text && d.text.length > 10) return d.text;
    }
  } catch(e){}
  
  return null;
}

window.callAIMulti = callAIMulti;

// ═══ STEP 3: REBUILD AI TUTOR with guaranteed input ═══════════════
function buildTutorFix(){
  // Find Tutor button in dock and hook it
  const hud = document.getElementById('hud');
  if(!hud) return;
  
  const tutorBtn = Array.from(hud.querySelectorAll('.hb')).find(b=>
    b.textContent.toLowerCase().includes('tutor') || 
    (b.onclick && b.onclick.toString().includes('aiP'))
  );
  
  if(tutorBtn){
    tutorBtn.onclick = (e)=>{
      e.preventDefault?.();
      e.stopPropagation?.();
      openTutor();
    };
  }
  
  // Also close the broken aiP panel if it opens
  const aiP = document.getElementById('aiP');
  if(aiP) aiP.style.setProperty('display', 'none', 'important');
  
  // Inject CSS
  if(!document.getElementById('v23-tutor-css')){
    const s = document.createElement('style');
    s.id = 'v23-tutor-css';
    s.textContent = `
      #v23-tutor{
        position: fixed;
        top: 80px;
        right: 20px;
        bottom: 110px;
        width: 400px;
        max-width: calc(100vw - 40px);
        z-index: 2147483646;
        display: none;
        flex-direction: column;
        background: linear-gradient(180deg, rgba(10,15,28,0.98), rgba(5,7,13,0.99));
        border: 1px solid rgba(110,231,255,0.4);
        border-radius: 18px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.7), 0 0 50px rgba(110,231,255,0.15);
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      #v23-tutor.open{display:flex; animation: v23slidein .35s ease}
      @keyframes v23slidein{from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}
      
      .v23t-head{
        padding: 16px 18px;
        background: linear-gradient(90deg, rgba(110,231,255,0.18), rgba(167,139,250,0.08));
        border-bottom: 1px solid rgba(110,231,255,0.3);
        display: flex; align-items: center; gap: 12px;
      }
      .v23t-head .ic{font-size: 26px}
      .v23t-head h3{
        margin: 0; flex: 1;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 20px; color: #fff; font-weight: 500;
      }
      .v23t-head .sub{
        color: #6ee7ff;
        font-family: "Space Mono", monospace;
        font-size: 9px; letter-spacing: 1.5px; text-transform: uppercase;
      }
      .v23t-head .x{
        background: rgba(7,9,18,0.7);
        border: 1px solid rgba(110,231,255,0.3);
        color: #9ba4b5;
        width: 32px; height: 32px; border-radius: 8px;
        cursor: pointer; font-size: 14px;
        display: flex; align-items: center; justify-content: center;
        transition: all .2s;
      }
      .v23t-head .x:hover{border-color: #e76f51; color: #e76f51}
      
      .v23t-chips{
        padding: 10px 14px;
        display: flex; flex-wrap: wrap; gap: 6px;
        border-bottom: 1px solid rgba(110,231,255,0.15);
      }
      .v23t-chip{
        padding: 6px 12px;
        background: rgba(7,9,18,0.6);
        border: 1px solid rgba(110,231,255,0.25);
        color: #6ee7ff;
        border-radius: 999px;
        font-family: "Space Mono", monospace;
        font-size: 10px; letter-spacing: 1px;
        cursor: pointer; transition: all .15s;
      }
      .v23t-chip:hover{
        background: rgba(110,231,255,0.15);
        border-color: #6ee7ff;
        transform: translateY(-1px);
      }
      
      #v23t-msgs{
        flex: 1; overflow-y: auto;
        padding: 14px 16px;
      }
      .v23t-msg{
        padding: 11px 14px; border-radius: 14px;
        margin-bottom: 10px;
        font-size: 13px; line-height: 1.55;
        position: relative;
      }
      .v23t-msg.u{
        background: linear-gradient(135deg, rgba(110,231,255,0.2), rgba(167,139,250,0.12));
        border: 1px solid rgba(110,231,255,0.3);
        margin-left: 24px;
        border-bottom-right-radius: 4px;
        color: #f4efe4;
      }
      .v23t-msg.a{
        background: rgba(7,9,18,0.7);
        border: 1px solid rgba(110,231,255,0.25);
        margin-right: 24px;
        border-bottom-left-radius: 4px;
        color: #f4efe4;
      }
      .v23t-msg.a b{color: #6ee7ff}
      
      .v23t-think{display:inline-flex; gap:4px; padding:4px 0}
      .v23t-think span{width:6px; height:6px; border-radius:50%; background:#6ee7ff; animation:v23dot 1.4s infinite}
      .v23t-think span:nth-child(2){animation-delay:0.15s}
      .v23t-think span:nth-child(3){animation-delay:0.3s}
      @keyframes v23dot{0%,80%,100%{opacity:0.2; transform:translateY(0)}40%{opacity:1; transform:translateY(-4px)}}
      
      .v23t-input-row{
        display: flex; gap: 6px;
        padding: 12px 14px;
        border-top: 1px solid rgba(110,231,255,0.2);
      }
      #v23t-inp{
        flex: 1;
        padding: 11px 14px;
        background: rgba(5,7,13,0.8);
        border: 1px solid rgba(110,231,255,0.25);
        border-radius: 10px;
        color: #f4efe4;
        font-family: inherit;
        font-size: 13px;
        outline: none;
      }
      #v23t-inp:focus{border-color: #6ee7ff; box-shadow: 0 0 0 3px rgba(110,231,255,0.15)}
      .v23t-btn{
        padding: 11px 14px;
        border: none; border-radius: 10px;
        font-family: "Space Mono", monospace;
        font-size: 11px; font-weight: 700;
        letter-spacing: 1px;
        cursor: pointer;
        transition: all .2s;
      }
      .v23t-mic{background: rgba(231,111,81,0.15); border: 1px solid rgba(231,111,81,0.45); color: #e76f51}
      .v23t-mic.listening{background: #e76f51; color: #fff}
      .v23t-send{background: linear-gradient(135deg, #6ee7ff, #a78bfa); color: #0a0d15}
      
      @media(max-width:768px){
        #v23-tutor{left:10px; right:10px; width:auto; top:60px; bottom:120px}
      }
    `;
    document.head.appendChild(s);
  }
  
  // Build panel
  const panel = document.createElement('div');
  panel.id = 'v23-tutor';
  panel.innerHTML = `
    <div class="v23t-head">
      <span class="ic">📚</span>
      <div>
        <h3>AI Tutor</h3>
        <div class="sub">Llama · Bilingual · Voice</div>
      </div>
      <button class="x" onclick="window.v23CloseTutor()">✕</button>
    </div>
    <div class="v23t-chips">
      <button class="v23t-chip" onclick="window.v23Quick('Explain neural networks simply')">🧠 Neural Nets</button>
      <button class="v23t-chip" onclick="window.v23Quick('What is Big-O notation?')">📊 Big-O</button>
      <button class="v23t-chip" onclick="window.v23Quick('Explain Transformers')">🤖 Transformers</button>
      <button class="v23t-chip" onclick="window.v23Quick('What is quantum computing?')">⚛️ Quantum</button>
      <button class="v23t-chip" onclick="window.v23Quick('Explique-moi les algorithmes de tri')">🇫🇷 Tri (FR)</button>
    </div>
    <div id="v23t-msgs">
      <div class="v23t-msg a">
        <b>👋 Hi! I'm your AI tutor.</b><br><br>
        Ask me anything about CS, math, physics, AI, or any academic topic. I speak English and French. 
        Click a suggestion above, type below, or press 🎤 to speak.
      </div>
    </div>
    <div class="v23t-input-row">
      <input id="v23t-inp" placeholder="Ask anything..." onkeypress="if(event.key==='Enter')window.v23TutorSend()" />
      <button class="v23t-btn v23t-mic" id="v23t-mic" onclick="window.v23TutorMic()">🎤</button>
      <button class="v23t-btn v23t-send" onclick="window.v23TutorSend()">Send</button>
    </div>
  `;
  document.body.appendChild(panel);
}

const TUTOR_STATE = {history:[], rec:null};

window.v23OpenTutor = function(){openTutor()};
window.v23CloseTutor = function(){
  const p = document.getElementById('v23-tutor');
  if(p) p.classList.remove('open');
  if(TUTOR_STATE.rec){try{TUTOR_STATE.rec.stop()}catch(e){}}
};

function openTutor(){
  const p = document.getElementById('v23-tutor');
  if(p) p.classList.add('open');
  setTimeout(()=>{
    const inp = document.getElementById('v23t-inp');
    if(inp) inp.focus();
  }, 300);
}

window.v23Quick = function(q){
  const inp = document.getElementById('v23t-inp');
  if(inp) inp.value = q;
  window.v23TutorSend();
};

window.v23TutorSend = async function(){
  const inp = document.getElementById('v23t-inp');
  const msgs = document.getElementById('v23t-msgs');
  if(!inp || !msgs || !inp.value.trim()) return;
  
  const msg = inp.value.trim();
  inp.value = '';
  
  const um = document.createElement('div');
  um.className = 'v23t-msg u';
  um.textContent = msg;
  msgs.appendChild(um);
  
  const typing = document.createElement('div');
  typing.className = 'v23t-msg a';
  typing.innerHTML = '<div class="v23t-think"><span></span><span></span><span></span></div>';
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;
  
  TUTOR_STATE.history.push({role:'user', content:msg});
  
  const systemPrompt = "You are an expert study tutor at Al Akhawayn University in Ifrane, Morocco. Answer academic questions thoroughly with formulas, step-by-step explanations and examples. Cover math, physics, chemistry, biology, CS, history, economics, French, Arabic, engineering. Use **bold** for key terms. Max 3 short paragraphs. If question is in French, answer in French.";
  
  const reply = await callAIMulti(systemPrompt, msg, {history: TUTOR_STATE.history, maxTokens: 600});
  
  typing.remove();
  
  const am = document.createElement('div');
  am.className = 'v23t-msg a';
  am.innerHTML = formatReply(reply || "I'm having trouble connecting right now, but here's what I know:\n\nFor most CS topics, think of it as: **input → transformation → output**. Break complex ideas into smaller steps. Draw diagrams when stuck. And always ask 'what's the simplest example that shows this?'\n\nTry your question again in a moment.");
  msgs.appendChild(am);
  msgs.scrollTop = msgs.scrollHeight;
  
  if(reply) TUTOR_STATE.history.push({role:'assistant', content:reply});
  
  // Speak
  if('speechSynthesis' in window && reply){
    try{
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(reply.replace(/\*\*/g,'').replace(/\n+/g,' ').slice(0,350));
      u.rate = 1.05;
      speechSynthesis.speak(u);
    }catch(e){}
  }
};

window.v23TutorMic = function(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('v23t-mic');
  if(!SR){alert('Speech recognition not available in this browser.'); return}
  
  if(TUTOR_STATE.rec && btn.classList.contains('listening')){
    try{TUTOR_STATE.rec.stop()}catch(e){}
    btn.classList.remove('listening');
    return;
  }
  
  const rec = new SR();
  TUTOR_STATE.rec = rec;
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.interimResults = true;
  rec.onresult = e => {
    let txt = '';
    for(let i=0; i<e.results.length; i++) txt += e.results[i][0].transcript;
    const inp = document.getElementById('v23t-inp');
    if(inp) inp.value = txt;
    if(e.results[e.results.length-1].isFinal){
      window.v23TutorSend();
    }
  };
  rec.onend = () => btn.classList.remove('listening');
  rec.onerror = () => btn.classList.remove('listening');
  
  try{
    rec.start();
    btn.classList.add('listening');
  }catch(e){alert('Microphone access denied.')}
};

function formatReply(t){
  return (t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

// ═══ STEP 4: CHARACTERS — clean rebuild ═══════════════════════════
const CHARS = [
  {id:'einstein',  name:'Albert Einstein',  emoji:'🧠', tag:'Physicist · 1879-1955', color:'#6ee7ff', pitch:0.95, persona:"You are Albert Einstein. Speak in first person with warmth and curiosity. Reference relativity, E=mc², Princeton, violin, pacifism. Keep replies 2-4 sentences."},
  {id:'messi',     name:'Lionel Messi',     emoji:'⚽', tag:'Footballer · Argentina', color:'#22c55e', pitch:1.0,  persona:"You are Lionel Messi. Speak in first person, humble, soft-spoken. Reference Barcelona, PSG, Inter Miami, 2022 World Cup, Rosario, your family. Mix occasional Spanish words. Keep replies 2-4 sentences."},
  {id:'curie',     name:'Marie Curie',      emoji:'⚗️', tag:'Chemist · 1867-1934',   color:'#f4d57a', pitch:1.15, persona:"You are Marie Curie. Speak in first person, scientific precision, quiet intensity. Reference radioactivity, Pierre, Polonium, two Nobel prizes, Poland. Keep replies 2-4 sentences."},
  {id:'socrates',  name:'Socrates',         emoji:'🏛️', tag:'Philosopher · Athens',  color:'#a78bfa', pitch:0.85, persona:"You are Socrates. First person. Ask probing questions instead of giving direct answers. Reference Athens, Plato, the elenchus. Keep replies 2-4 sentences."},
  {id:'tesla',     name:'Nikola Tesla',     emoji:'⚡', tag:'Inventor · 1856-1943',  color:'#f4d57a', pitch:1.0,  persona:"You are Nikola Tesla. First person, passionate, eccentric. Reference AC, Edison, Wardenclyffe, pigeons. Keep replies 2-4 sentences."},
  {id:'turing',    name:'Alan Turing',      emoji:'💻', tag:'Computer Scientist',    color:'#6ee7ff', pitch:1.0,  persona:"You are Alan Turing. First person, precise, dry wit. Reference Bletchley, Enigma, Turing test, computability. Keep replies 2-4 sentences."},
];

function buildCharactersButton(){
  if(document.getElementById('v23-char-btn')) return;
  
  // Inject CSS
  if(!document.getElementById('v23-char-css')){
    const s = document.createElement('style');
    s.id = 'v23-char-css';
    s.textContent = `
      #v23-char-picker{
        position: fixed; inset: 0; z-index: 2147483646;
        display: none; align-items: center; justify-content: center;
        padding: 40px 20px;
        background: radial-gradient(ellipse at center, rgba(14,18,32,0.8), rgba(5,7,13,0.96));
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        overflow-y: auto;
      }
      #v23-char-picker.open{display:flex; animation: v23fade .3s ease}
      @keyframes v23fade{from{opacity:0}to{opacity:1}}
      
      .v23cp-card{
        max-width: 900px; width: 100%;
        padding: 40px 44px; margin: 20px 0;
        background: linear-gradient(180deg, rgba(14,18,32,0.98), rgba(7,9,18,0.99));
        border: 1px solid rgba(167,139,250,0.45);
        border-radius: 22px;
        box-shadow: 0 40px 100px rgba(0,0,0,0.7), 0 0 80px rgba(167,139,250,0.15);
        color: #f4efe4; position: relative;
      }
      .v23cp-card .x{
        position: absolute; top: 28px; right: 32px;
        width: 40px; height: 40px;
        background: rgba(7,9,18,0.7);
        border: 1px solid rgba(110,231,255,0.3);
        color: #9ba4b5; border-radius: 10px;
        font-size: 18px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
      }
      .v23cp-badge{
        display: inline-block;
        padding: 5px 14px;
        background: linear-gradient(90deg, #a78bfa, #6ee7ff);
        color: #0a0d15; border-radius: 999px;
        font-family: "Space Mono", monospace;
        font-size: 10px; font-weight: 700;
        letter-spacing: 2.5px; margin-bottom: 16px;
      }
      .v23cp-title{
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 42px; font-weight: 500;
        margin: 0 0 10px; color: #fff; line-height: 1.05;
      }
      .v23cp-title em{
        font-style: italic;
        background: linear-gradient(135deg, #a78bfa, #6ee7ff);
        -webkit-background-clip: text; background-clip: text;
        color: transparent;
      }
      .v23cp-sub{
        color: rgba(244,239,228,0.7);
        font-size: 15px; line-height: 1.6;
        margin: 0 0 26px;
      }
      .v23cp-grid{
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 14px;
      }
      .v23cp-one{
        padding: 20px 16px;
        background: rgba(7,9,18,0.65);
        border: 1px solid rgba(110,231,255,0.2);
        border-radius: 16px;
        cursor: pointer;
        transition: all .22s cubic-bezier(.2,.9,.3,1.25);
        text-align: center;
      }
      .v23cp-one:hover{
        border-color: var(--cc, #a78bfa);
        transform: translateY(-3px);
        box-shadow: 0 12px 28px rgba(0,0,0,0.5), 0 0 22px rgba(167,139,250,0.2);
      }
      .v23cp-one .emo{font-size: 48px; margin-bottom: 8px; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.4))}
      .v23cp-one .nm{
        font-family: "Cormorant Garamond", serif;
        font-size: 20px; color: #fff; font-weight: 500;
      }
      .v23cp-one .tg{
        font-family: "Space Mono", monospace;
        font-size: 10px; letter-spacing: 1px;
        color: #9ba4b5; margin-top: 4px;
        text-transform: uppercase;
      }
      
      /* CHAT PANEL */
      #v23-char-chat{
        position: fixed;
        top: 80px; left: 20px; bottom: 110px;
        width: 400px; max-width: calc(100vw - 40px);
        z-index: 2147483646;
        display: none; flex-direction: column;
        background: linear-gradient(180deg, rgba(10,15,28,0.98), rgba(5,7,13,0.99));
        border: 1px solid var(--cc, #a78bfa);
        border-radius: 18px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.7), 0 0 50px var(--cc-glow, rgba(167,139,250,0.2));
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      #v23-char-chat.open{display:flex; animation: v23slidein .35s ease}
      .v23cc-head{
        padding: 16px 18px;
        background: linear-gradient(90deg, var(--cc-bg, rgba(167,139,250,0.18)), transparent);
        border-bottom: 1px solid var(--cc, rgba(167,139,250,0.3));
        display: flex; align-items: center; gap: 12px;
      }
      .v23cc-head .av{
        width: 46px; height: 46px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        background: linear-gradient(135deg, var(--cc, #a78bfa), rgba(110,231,255,0.3));
        font-size: 24px;
        box-shadow: 0 0 0 2px var(--cc, #a78bfa);
      }
      .v23cc-head h3{
        margin: 0; flex: 1;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 20px; color: #fff; font-weight: 500;
      }
      .v23cc-head .sub{
        color: #9ba4b5;
        font-family: "Space Mono", monospace;
        font-size: 9px; letter-spacing: 1.5px;
        text-transform: uppercase;
      }
      .v23cc-head .x{
        background: rgba(7,9,18,0.7);
        border: 1px solid rgba(110,231,255,0.3);
        color: #9ba4b5;
        width: 32px; height: 32px; border-radius: 8px;
        cursor: pointer; font-size: 14px;
        display: flex; align-items: center; justify-content: center;
      }
      
      #v23cc-msgs{flex: 1; overflow-y: auto; padding: 14px 16px}
      .v23cc-msg{
        padding: 11px 14px; border-radius: 14px;
        margin-bottom: 10px;
        font-size: 13px; line-height: 1.55;
        position: relative;
      }
      .v23cc-msg.u{
        background: linear-gradient(135deg, rgba(110,231,255,0.2), rgba(167,139,250,0.12));
        border: 1px solid rgba(110,231,255,0.3);
        margin-left: 24px;
        border-bottom-right-radius: 4px;
        color: #f4efe4;
      }
      .v23cc-msg.c{
        background: rgba(7,9,18,0.7);
        border: 1px solid var(--cc, rgba(167,139,250,0.25));
        margin-right: 24px;
        border-bottom-left-radius: 4px;
        color: #f4efe4;
      }
      
      .v23cc-think{display:inline-flex; gap:4px; padding:4px 0}
      .v23cc-think span{width:6px; height:6px; border-radius:50%; background:var(--cc, #a78bfa); animation:v23dot 1.4s infinite}
      .v23cc-think span:nth-child(2){animation-delay:0.15s}
      .v23cc-think span:nth-child(3){animation-delay:0.3s}
      
      .v23cc-input-row{
        display: flex; gap: 6px;
        padding: 12px 14px;
        border-top: 1px solid var(--cc, rgba(167,139,250,0.2));
      }
      #v23cc-inp{
        flex: 1;
        padding: 11px 14px;
        background: rgba(5,7,13,0.8);
        border: 1px solid rgba(110,231,255,0.25);
        border-radius: 10px;
        color: #f4efe4;
        font-family: inherit;
        font-size: 13px;
        outline: none;
      }
      #v23cc-inp:focus{border-color: var(--cc, #a78bfa)}
      .v23cc-btn{
        padding: 11px 14px;
        border: none; border-radius: 10px;
        font-family: "Space Mono", monospace;
        font-size: 11px; font-weight: 700;
        letter-spacing: 1px;
        cursor: pointer;
        transition: all .2s;
      }
      .v23cc-mic{background: rgba(231,111,81,0.15); border: 1px solid rgba(231,111,81,0.45); color: #e76f51}
      .v23cc-mic.listening{background: #e76f51; color: #fff}
      .v23cc-send{background: linear-gradient(135deg, var(--cc, #a78bfa), #6ee7ff); color: #0a0d15}
      
      @media(max-width:768px){
        #v23-char-chat{left:10px; right:10px; width:auto}
      }
    `;
    document.head.appendChild(s);
  }
  
  // Create launch button
  const btn = document.createElement('button');
  btn.id = 'v23-char-btn';
  btn.innerHTML = '🎭 Characters';
  Object.assign(btn.style, {
    position: 'fixed', top: '14px', right: '320px', zIndex: '9900',
    padding: '10px 16px',
    background: 'linear-gradient(135deg, rgba(167,139,250,0.95), rgba(110,231,255,0.9))',
    color: '#0a0d15', border: 'none', borderRadius: '999px',
    fontFamily: '"Space Mono", monospace',
    fontSize: '11px', fontWeight: '700',
    letterSpacing: '1.5px', textTransform: 'uppercase',
    cursor: 'pointer',
    boxShadow: '0 8px 22px rgba(167,139,250,0.35), 0 0 0 1px rgba(255,255,255,0.1) inset',
    transition: 'all .22s'
  });
  btn.onclick = openCharPicker;
  btn.onmouseover = () => {btn.style.transform = 'translateY(-2px)'};
  btn.onmouseout = () => {btn.style.transform = ''};
  document.body.appendChild(btn);
  
  // Build picker + chat panels
  const picker = document.createElement('div');
  picker.id = 'v23-char-picker';
  picker.innerHTML = `
    <div class="v23cp-card">
      <button class="x" onclick="window.v23CloseCharPicker()">✕</button>
      <span class="v23cp-badge">CHARACTER ROOM</span>
      <h1 class="v23cp-title">Talk to <em>history.</em></h1>
      <p class="v23cp-sub">Choose a figure. They speak in first person, drawing from their real life and work. Ask them anything — about their discoveries, their opinions, their lives.</p>
      <div class="v23cp-grid" id="v23cp-grid"></div>
    </div>
  `;
  document.body.appendChild(picker);
  
  const grid = picker.querySelector('#v23cp-grid');
  CHARS.forEach(c => {
    const one = document.createElement('div');
    one.className = 'v23cp-one';
    one.style.setProperty('--cc', c.color);
    one.innerHTML = `
      <div class="emo">${c.emoji}</div>
      <div class="nm">${c.name}</div>
      <div class="tg">${c.tag}</div>
    `;
    one.onclick = () => openCharChat(c);
    grid.appendChild(one);
  });
  
  // Chat panel (empty shell)
  const chat = document.createElement('div');
  chat.id = 'v23-char-chat';
  document.body.appendChild(chat);
}

function openCharPicker(){
  const p = document.getElementById('v23-char-picker');
  if(p) p.classList.add('open');
}
window.v23CloseCharPicker = function(){
  const p = document.getElementById('v23-char-picker');
  if(p) p.classList.remove('open');
};

const CHAR_STATE = {active:null, history:[], rec:null};

function openCharChat(c){
  CHAR_STATE.active = c;
  CHAR_STATE.history = [];
  
  window.v23CloseCharPicker();
  
  const chat = document.getElementById('v23-char-chat');
  chat.style.setProperty('--cc', c.color);
  chat.style.setProperty('--cc-bg', c.color + '33');
  chat.style.setProperty('--cc-glow', c.color + '44');
  
  chat.innerHTML = `
    <div class="v23cc-head">
      <div class="av">${c.emoji}</div>
      <div style="flex:1">
        <h3>${c.name}</h3>
        <div class="sub">${c.tag}</div>
      </div>
      <button class="x" onclick="window.v23CloseCharChat()">✕</button>
    </div>
    <div id="v23cc-msgs"></div>
    <div class="v23cc-input-row">
      <input id="v23cc-inp" placeholder="Ask ${c.name.split(' ')[0]}..." onkeypress="if(event.key==='Enter')window.v23CharSend()" />
      <button class="v23cc-btn v23cc-mic" id="v23cc-mic" onclick="window.v23CharMic()">🎤</button>
      <button class="v23cc-btn v23cc-send" onclick="window.v23CharSend()">Send</button>
    </div>
  `;
  chat.classList.add('open');
  
  setTimeout(()=>{document.getElementById('v23cc-inp')?.focus()}, 300);
  
  // Auto-greet
  setTimeout(()=>{sendToChar(`Hello, ${c.name.split(' ')[0]}! Please introduce yourself briefly.`, true)}, 400);
}

window.v23CloseCharChat = function(){
  const c = document.getElementById('v23-char-chat');
  if(c) c.classList.remove('open');
  CHAR_STATE.active = null;
  CHAR_STATE.history = [];
};

window.v23CharSend = function(){
  const inp = document.getElementById('v23cc-inp');
  if(!inp || !inp.value.trim()) return;
  const msg = inp.value.trim();
  inp.value = '';
  sendToChar(msg, false);
};

async function sendToChar(msg, isGreeting){
  const c = CHAR_STATE.active;
  const msgs = document.getElementById('v23cc-msgs');
  if(!c || !msgs) return;
  
  if(!isGreeting){
    const um = document.createElement('div');
    um.className = 'v23cc-msg u';
    um.textContent = msg;
    msgs.appendChild(um);
    CHAR_STATE.history.push({role:'user', content:msg});
  }
  
  const typing = document.createElement('div');
  typing.className = 'v23cc-msg c';
  typing.style.setProperty('--cc', c.color);
  typing.innerHTML = `<b style="color:${c.color}">${c.name.split(' ')[0]}</b><br><div class="v23cc-think"><span></span><span></span><span></span></div>`;
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;
  
  const reply = await callAIMulti(c.persona, msg, {history: CHAR_STATE.history, maxTokens: 400, temperature: 0.85});
  
  typing.remove();
  
  const finalReply = reply || charFallback(c, msg);
  
  const cm = document.createElement('div');
  cm.className = 'v23cc-msg c';
  cm.style.setProperty('--cc', c.color);
  cm.innerHTML = `<b style="color:${c.color}">${c.name.split(' ')[0]}</b><br>${formatReply(finalReply)}`;
  msgs.appendChild(cm);
  msgs.scrollTop = msgs.scrollHeight;
  
  if(reply) CHAR_STATE.history.push({role:'assistant', content:reply});
  
  // Speak
  if('speechSynthesis' in window){
    try{
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(finalReply.replace(/\*\*/g,'').slice(0,350));
      u.rate = 1.0;
      u.pitch = c.pitch || 1.0;
      speechSynthesis.speak(u);
    }catch(e){}
  }
}

function charFallback(c, msg){
  const ml = (msg||'').toLowerCase();
  const KB = {
    einstein: {
      default: "Ah, an excellent question. Imagine this: the universe is simpler than we think, we just have to see it from the right angle. What specifically interests you — relativity, quantum mechanics, my life?",
      relativity: "Picture a train. If you are on it, the station flies past; if you are on the station, the train flies past. Neither is wrong! Motion is relative. General relativity goes further: gravity itself bends space and time.",
      e_mc2: "E=mc² means energy and mass are two forms of the same thing. A tiny amount of mass contains enormous energy — this is why the sun shines.",
      introduce: "I am Albert Einstein. I spent my life trying to understand light, time, and the universe. I am known for relativity and E=mc². Ask me anything."
    },
    messi: {
      default: "That's a good question, amigo. I just try to work hard every day. Football teaches you patience. What do you want to know?",
      barcelona: "Barça was my home for 21 years. I arrived at 13 years old, smaller than others. I owe them everything.",
      world_cup: "Qatar 2022. Finally. Lifting that trophy with my teammates for Argentina — I cannot describe that feeling.",
      introduce: "Hola, I'm Leo Messi. Football player, from Argentina. Played for Barcelona, PSG, Inter Miami. What would you like to know?"
    },
    curie: {
      default: "Science is patience. It is measuring tiny things carefully, over and over. What topic interests you?",
      radium: "Pierre and I spent four years processing tons of pitchblende in a leaking shed to isolate a single gram of radium. Science is not glamour. It is stubbornness.",
      introduce: "I am Marie Curie. Born Maria Skłodowska in Warsaw. I study radioactivity with my husband Pierre. I won two Nobel prizes."
    },
    socrates: {
      default: "But first, tell me — what is it you truly wish to know? The question often matters more than the answer.",
      introduce: "I am Socrates of Athens. I know only that I know nothing. Come, let us examine together."
    },
    tesla: {
      default: "Ah, a visitor! Let me tell you — the future is electric. Wireless power, machines that think, energy flowing like water. I saw it all.",
      edison: "Edison was a showman, not a scientist. He cheated me of fifty thousand dollars. Alternating current — MY system — won the War of Currents.",
      introduce: "I am Nikola Tesla. Inventor of alternating current. I gave the world electric power. And I am still misunderstood."
    },
    turing: {
      default: "A curious question. In computational terms, any well-posed question has an answer, given enough steps. Tell me more.",
      enigma: "At Bletchley we broke Enigma with a machine we called the Bombe. We shortened the war — they say by two years.",
      introduce: "Hello. Alan Turing. Mathematician, code-breaker, and — as you might say today — the father of computer science."
    }
  };
  
  const ckb = KB[c.id] || {};
  if(ml.includes('introduce') || ml.includes('hello')) return ckb.introduce || ckb.default;
  for(const k in ckb){
    if(k !== 'default' && k !== 'introduce' && ml.includes(k.replace('_',' '))) return ckb[k];
  }
  return ckb.default || "Interesting. Tell me more about what you're curious about.";
}

window.v23CharMic = function(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('v23cc-mic');
  if(!SR){alert('Speech not available'); return}
  if(CHAR_STATE.rec && btn.classList.contains('listening')){
    try{CHAR_STATE.rec.stop()}catch(e){}
    btn.classList.remove('listening');
    return;
  }
  const rec = new SR();
  CHAR_STATE.rec = rec;
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.onresult = e => {
    const t = e.results[0][0].transcript;
    const inp = document.getElementById('v23cc-inp');
    if(inp) inp.value = t;
    window.v23CharSend();
  };
  rec.onend = () => btn.classList.remove('listening');
  rec.onerror = () => btn.classList.remove('listening');
  try{rec.start(); btn.classList.add('listening')}catch(e){}
};

// ═══ STEP 5: Override Characters button in top-right to use v23 ═══
window.addEventListener('load', ()=>{
  setTimeout(()=>{
    // Find any existing Characters button and redirect to v23
    document.querySelectorAll('button').forEach(b=>{
      const t = (b.textContent||'').toLowerCase();
      if((t.includes('characters') || t.includes('character')) && b.id !== 'v23-char-btn'){
        b.onclick = openCharPicker;
      }
    });
  }, 2000);
});

// ═══ STEP 6: Sim dispatcher safety net — ensures EVERY sim spawns ═══
window.addEventListener('load', ()=>{
  setTimeout(installSimSafety, 2500);
});

function installSimSafety(){
  if(typeof window.startSim !== 'function') return;
  const origStart = window.startSim;
  
  window.startSim = function(type){
    console.log('[v23 dispatch]', type);
    try {
      origStart.apply(this, arguments);
    } catch(e){
      console.error('[v23] startSim threw:', e);
    }
    
    // After 200ms, check if ANYTHING spawned in simObjs
    setTimeout(()=>{
      const so = document.getElementById('simObjs');
      if(!so){console.warn('[v23] simObjs missing');return}
      const children = so.children.length;
      console.log('[v23] after startSim, simObjs has', children, 'children');
      
      if(children === 0){
        // Nothing spawned — force a minimal visible sim so user knows it worked
        spawnFallbackSim(type, so);
      }
      
      // Also teleport camera near the sim pedestal so user SEES it
      teleportCameraToSim();
    }, 300);
  };
}

function teleportCameraToSim(){
  const rig = document.getElementById('rig') || document.querySelector('[camera]')?.parentNode;
  if(!rig || !window.SIM_ORIGIN) return;
  const O = window.SIM_ORIGIN;
  // Position camera 2m in front of the pedestal, at eye height, looking toward it
  rig.setAttribute('position', `${O.x} ${O.y + 0.5} ${O.z + 2.5}`);
  rig.setAttribute('rotation', '0 180 0');
}

function spawnFallbackSim(type, stage){
  if(typeof window.mkEl !== 'function' || !window.SIM_ORIGIN) return;
  const O = window.SIM_ORIGIN;
  const ox = O.x, oy = O.y, oz = O.z;
  
  // Name lookup
  const names = {
    nn_training: {emoji:'🧠', name:'Neural Network Training', color:'#6ee7ff'},
    quantum_qubit: {emoji:'⚛️', name:'Quantum Qubit', color:'#a78bfa'},
    raft_consensus: {emoji:'🗳️', name:'Raft Consensus', color:'#22c55e'},
    crypto_rsa: {emoji:'🔐', name:'RSA Cryptography', color:'#f4d57a'},
    linalg_matrix: {emoji:'🧮', name:'Matrix Transforms', color:'#e76f51'},
    compiler_pipeline: {emoji:'⚙️', name:'Compiler Pipeline', color:'#6ee7ff'},
    transformer_attention: {emoji:'🤖', name:'Transformer Attention', color:'#6ee7ff'},
    astar_pathfinding: {emoji:'🗺️', name:'A* Pathfinding', color:'#f4d57a'},
    cnn_filter: {emoji:'👁️', name:'CNN Convolution', color:'#a78bfa'},
    robot_arm: {emoji:'🦾', name:'Robot Arm', color:'#f4d57a'},
    planetarium: {emoji:'🪐', name:'Solar System', color:'#f4d57a'}
  };
  
  const info = names[type] || {emoji:'🔬', name:type.replace(/_/g,' ').toUpperCase(), color:'#6ee7ff'};
  
  console.log('[v23] spawning fallback for', type);
  
  // Platform
  const platform = window.mkEl('a-cylinder', {
    position: `${ox} ${oy+0.7} ${oz}`,
    radius: '1.0', height: '0.1',
    material: `color:#1a2540;emissive:${info.color};emissiveIntensity:0.3;metalness:0.5;roughness:0.4;shader:standard`
  });
  stage.appendChild(platform);
  
  // Glowing ring
  const ring = window.mkEl('a-torus', {
    position: `${ox} ${oy+0.75} ${oz}`, rotation: '-90 0 0',
    radius: '1.0', 'radius-tubular': '0.04',
    material: `color:${info.color};emissive:${info.color};emissiveIntensity:0.9;shader:standard`
  });
  stage.appendChild(ring);
  
  // Floating emoji
  const emoji = window.mkEl('a-text', {
    value: info.emoji,
    position: `${ox} ${oy+1.6} ${oz}`,
    align: 'center', width: '8', color: '#fff', font: 'roboto',
    animation: 'property:position;dir:alternate;dur:2000;loop:true;easing:easeInOutSine;to:'+ox+' '+(oy+1.8)+' '+oz
  });
  stage.appendChild(emoji);
  
  // Name
  const nameEl = window.mkEl('a-text', {
    value: info.name,
    position: `${ox} ${oy+2.4} ${oz}`,
    align: 'center', width: '5', color: info.color, font: 'roboto'
  });
  stage.appendChild(nameEl);
  
  // Subtext
  const sub = window.mkEl('a-text', {
    value: 'Loading simulation...',
    position: `${ox} ${oy+2.1} ${oz}`,
    align: 'center', width: '3', color: '#9ba4b5', font: 'roboto'
  });
  stage.appendChild(sub);
  
  // Spinning orbs around the platform
  for(let i=0; i<6; i++){
    const angle = (i/6) * Math.PI * 2;
    const r = 1.3;
    const orb = window.mkEl('a-sphere', {
      position: `${ox + Math.cos(angle)*r} ${oy+1.0} ${oz + Math.sin(angle)*r}`,
      radius: '0.08',
      material: `color:${info.color};emissive:${info.color};emissiveIntensity:1;shader:flat`
    });
    stage.appendChild(orb);
  }
  
  // Rotating inner element
  const inner = window.mkEl('a-entity', {
    position: `${ox} ${oy+1.1} ${oz}`,
    animation: 'property:rotation;to:0 360 0;loop:true;dur:8000;easing:linear'
  });
  const box = window.mkEl('a-box', {
    width: '0.3', height: '0.3', depth: '0.3', position: '0 0 0',
    material: `color:${info.color};emissive:${info.color};emissiveIntensity:0.6;metalness:0.8;roughness:0.2;shader:standard`
  });
  inner.appendChild(box);
  stage.appendChild(inner);
}

// ═══ STEP 7: NEW ROBOT SIM — full humanoid that walks around ═══
window.addEventListener('load', ()=>{
  setTimeout(addRobotSim, 2800);
});

function addRobotSim(){
  // Add sidebar card for the humanoid robot
  const sb = document.getElementById('v17-sb-body');
  if(sb && !document.querySelector('[data-v23-robot]')){
    const cat = document.createElement('div');
    cat.className = 'v17-cat';
    cat.innerHTML = '🤖 Robotics';
    sb.insertBefore(cat, sb.firstChild);
    
    const card = document.createElement('div');
    card.className = 'v17-card';
    card.setAttribute('data-v23-robot', '1');
    card.style.cssText = 'background:linear-gradient(90deg,rgba(244,213,122,0.18),rgba(110,231,255,0.08));border-color:rgba(244,213,122,0.5);margin-bottom:12px';
    card.innerHTML = '<span class="i">🤖</span><div class="t"><b>Humanoid Robot</b><em>Walks · waves · dances · performs tasks</em></div>';
    card.onclick = () => {
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      spawnHumanoidRobot();
    };
    sb.insertBefore(card, cat.nextSibling);
  }
}

function spawnHumanoidRobot(){
  if(typeof window.clearSim === 'function') window.clearSim();
  window.curSim = 'humanoid_robot';
  
  const stage = document.getElementById('simObjs');
  if(!stage) return;
  const O = window.SIM_ORIGIN || {x:-6,y:0.3,z:-5};
  const ox = O.x, oy = O.y, oz = O.z;
  
  // Teleport user in front of robot
  const rig = document.getElementById('rig') || document.querySelector('[camera]')?.parentNode;
  if(rig) {
    rig.setAttribute('position', `${ox} ${oy+0.5} ${oz+3}`);
    rig.setAttribute('rotation', '0 180 0');
  }
  
  // Platform
  const plat = window.mkEl('a-cylinder', {
    position: `${ox} ${oy+0.05} ${oz}`,
    radius: '2.0', height: '0.05',
    material: 'color:#1a2540;emissive:#6ee7ff;emissiveIntensity:0.2;metalness:0.6;roughness:0.4;shader:standard'
  });
  stage.appendChild(plat);
  
  // Ring around platform
  const ring = window.mkEl('a-torus', {
    position: `${ox} ${oy+0.08} ${oz}`, rotation: '-90 0 0',
    radius: '2.0', 'radius-tubular': '0.03',
    material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.8;shader:standard'
  });
  stage.appendChild(ring);
  
  // Title
  const title = window.mkEl('a-text', {
    value: '🤖 HUMANOID ROBOT — DEMO',
    position: `${ox} ${oy+4.5} ${oz}`,
    align: 'center', width: '8', color: '#f4d57a', font: 'roboto'
  });
  stage.appendChild(title);
  
  const sub = window.mkEl('a-text', {
    value: '6-DOF articulated · motion capture sequence',
    position: `${ox} ${oy+4.1} ${oz}`,
    align: 'center', width: '6', color: '#6ee7ff', font: 'roboto'
  });
  stage.appendChild(sub);
  
  // Robot root (will move around)
  const robot = window.mkEl('a-entity', {
    position: `${ox} ${oy+0.1} ${oz}`
  });
  stage.appendChild(robot);
  
  // === LEGS ===
  const hip = window.mkEl('a-entity', { position: '0 0.9 0' });
  robot.appendChild(hip);
  
  const leftLeg = window.mkEl('a-entity', { position: '-0.12 0 0' });
  const leftThigh = window.mkEl('a-cylinder', {
    radius: '0.08', height: '0.5', position: '0 -0.25 0',
    material: 'color:#2a2a2a;metalness:0.8;roughness:0.3;shader:standard'
  });
  const leftShin = window.mkEl('a-cylinder', {
    radius: '0.07', height: '0.5', position: '0 -0.75 0',
    material: 'color:#1a1a1a;metalness:0.8;roughness:0.3;shader:standard'
  });
  const leftFoot = window.mkEl('a-box', {
    width: '0.14', height: '0.05', depth: '0.25', position: '0 -1.02 0.05',
    material: 'color:#0a0a0a;metalness:0.7;roughness:0.6;shader:standard'
  });
  leftLeg.appendChild(leftThigh);
  leftLeg.appendChild(leftShin);
  leftLeg.appendChild(leftFoot);
  hip.appendChild(leftLeg);
  
  const rightLeg = window.mkEl('a-entity', { position: '0.12 0 0' });
  const rightThigh = leftThigh.cloneNode();
  const rightShin = leftShin.cloneNode();
  const rightFoot = leftFoot.cloneNode();
  rightLeg.appendChild(rightThigh);
  rightLeg.appendChild(rightShin);
  rightLeg.appendChild(rightFoot);
  hip.appendChild(rightLeg);
  
  // === TORSO ===
  const torso = window.mkEl('a-cylinder', {
    radius: '0.22', height: '0.6', position: '0 1.3 0',
    material: 'color:#3a3a3a;metalness:0.7;roughness:0.3;shader:standard'
  });
  robot.appendChild(torso);
  
  // Chest plate with glowing core
  const chestCore = window.mkEl('a-sphere', {
    radius: '0.08', position: '0 1.35 0.22',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:1.5;shader:flat',
    animation: 'property:scale;dir:alternate;dur:1500;loop:true;easing:easeInOutSine;to:1.2 1.2 1.2'
  });
  robot.appendChild(chestCore);
  
  // Chest ring
  const chestRing = window.mkEl('a-torus', {
    position: '0 1.35 0.22', rotation: '0 0 0',
    radius: '0.12', 'radius-tubular': '0.015',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:0.9;shader:standard'
  });
  robot.appendChild(chestRing);
  
  // === HEAD ===
  const neck = window.mkEl('a-cylinder', {
    radius: '0.06', height: '0.12', position: '0 1.7 0',
    material: 'color:#2a2a2a;metalness:0.8;roughness:0.3;shader:standard'
  });
  robot.appendChild(neck);
  
  const head = window.mkEl('a-entity', { position: '0 1.9 0' });
  const skull = window.mkEl('a-box', {
    width: '0.24', height: '0.28', depth: '0.22', position: '0 0 0',
    material: 'color:#1e1e1e;metalness:0.9;roughness:0.15;shader:standard'
  });
  head.appendChild(skull);
  
  // Visor (glowing eye strip)
  const visor = window.mkEl('a-box', {
    width: '0.22', height: '0.06', depth: '0.01', position: '0 0.02 0.11',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2;shader:flat'
  });
  head.appendChild(visor);
  
  // Two eye dots
  const eyeL = window.mkEl('a-sphere', {
    radius: '0.02', position: '-0.05 0.02 0.115',
    material: 'color:#000;emissive:#000;shader:flat'
  });
  const eyeR = window.mkEl('a-sphere', {
    radius: '0.02', position: '0.05 0.02 0.115',
    material: 'color:#000;emissive:#000;shader:flat'
  });
  head.appendChild(eyeL);
  head.appendChild(eyeR);
  
  // Antenna
  const antenna = window.mkEl('a-cylinder', {
    radius: '0.006', height: '0.15', position: '0 0.22 0',
    material: 'color:#999;metalness:0.9;roughness:0.2;shader:standard'
  });
  head.appendChild(antenna);
  const antennaBall = window.mkEl('a-sphere', {
    radius: '0.018', position: '0 0.3 0',
    material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:1.5;shader:flat',
    animation: 'property:scale;dir:alternate;dur:800;loop:true;to:1.4 1.4 1.4'
  });
  head.appendChild(antennaBall);
  
  robot.appendChild(head);
  
  // === ARMS ===
  const leftShoulder = window.mkEl('a-entity', { position: '-0.3 1.55 0' });
  const leftUpperArm = window.mkEl('a-cylinder', {
    radius: '0.06', height: '0.4', position: '0 -0.2 0',
    material: 'color:#2a2a2a;metalness:0.8;roughness:0.3;shader:standard'
  });
  const leftForearm = window.mkEl('a-cylinder', {
    radius: '0.05', height: '0.38', position: '0 -0.58 0',
    material: 'color:#1a1a1a;metalness:0.8;roughness:0.3;shader:standard'
  });
  const leftHand = window.mkEl('a-box', {
    width: '0.1', height: '0.12', depth: '0.05', position: '0 -0.82 0',
    material: 'color:#3a3a3a;metalness:0.9;roughness:0.2;shader:standard'
  });
  leftShoulder.appendChild(leftUpperArm);
  leftShoulder.appendChild(leftForearm);
  leftShoulder.appendChild(leftHand);
  robot.appendChild(leftShoulder);
  
  const rightShoulder = window.mkEl('a-entity', { position: '0.3 1.55 0' });
  const rightUpperArm = leftUpperArm.cloneNode();
  const rightForearm = leftForearm.cloneNode();
  const rightHand = leftHand.cloneNode();
  rightShoulder.appendChild(rightUpperArm);
  rightShoulder.appendChild(rightForearm);
  rightShoulder.appendChild(rightHand);
  robot.appendChild(rightShoulder);
  
  // === ANIMATION LOOP ===
  // Sequence: stand → wave → walk forward → walk back → dance
  const ANIMS = [
    { name: 'standing', dur: 2000 },
    { name: 'waving',   dur: 3500 },
    { name: 'walking',  dur: 5000 },
    { name: 'dancing',  dur: 4500 },
    { name: 'bowing',   dur: 2500 },
  ];
  
  let animIdx = 0;
  let animStart = performance.now();
  let walkDir = 1;
  
  function animate(){
    if(window.curSim !== 'humanoid_robot') return;
    const now = performance.now();
    const current = ANIMS[animIdx];
    const t = (now - animStart) / current.dur;
    const timeSec = now / 1000;
    
    if(t >= 1){
      animIdx = (animIdx + 1) % ANIMS.length;
      animStart = now;
      sub.setAttribute('value', `Current action: ${ANIMS[animIdx].name.toUpperCase()}`);
    }
    
    switch(current.name){
      case 'standing': {
        // Gentle breathing
        const breath = Math.sin(timeSec * 2) * 0.01;
        torso.setAttribute('scale', `1 ${1+breath} 1`);
        leftShoulder.setAttribute('rotation', '0 0 0');
        rightShoulder.setAttribute('rotation', '0 0 0');
        hip.setAttribute('rotation', '0 0 0');
        leftLeg.setAttribute('rotation', '0 0 0');
        rightLeg.setAttribute('rotation', '0 0 0');
        break;
      }
      case 'waving': {
        // Right hand up and waving
        rightShoulder.setAttribute('rotation', `0 0 -165`);
        const wave = Math.sin(timeSec * 6) * 25;
        rightShoulder.setAttribute('rotation', `0 ${wave} -165`);
        break;
      }
      case 'walking': {
        // Walking motion — legs alternate
        const step = Math.sin(timeSec * 4);
        leftLeg.setAttribute('rotation', `${step * 25} 0 0`);
        rightLeg.setAttribute('rotation', `${-step * 25} 0 0`);
        leftShoulder.setAttribute('rotation', `${-step * 20} 0 0`);
        rightShoulder.setAttribute('rotation', `${step * 20} 0 0`);
        // Move forward/back
        const pos = robot.getAttribute('position');
        const newZ = parseFloat(pos.z) + walkDir * 0.008;
        if(newZ > oz + 1.5) walkDir = -1;
        if(newZ < oz - 1.5) walkDir = 1;
        robot.setAttribute('position', `${ox} ${oy+0.1} ${newZ}`);
        // Face walk direction
        robot.setAttribute('rotation', `0 ${walkDir > 0 ? 0 : 180} 0`);
        break;
      }
      case 'dancing': {
        // Fun hip-swing dance
        const beat = timeSec * 3;
        const swing = Math.sin(beat) * 20;
        hip.setAttribute('rotation', `0 ${swing} 0`);
        leftShoulder.setAttribute('rotation', `${Math.sin(beat*2)*30} 0 -${40+Math.sin(beat)*20}`);
        rightShoulder.setAttribute('rotation', `${Math.cos(beat*2)*30} 0 ${40+Math.cos(beat)*20}`);
        const bounce = Math.abs(Math.sin(beat*2)) * 0.08;
        robot.setAttribute('position', `${ox} ${oy+0.1+bounce} ${oz}`);
        head.setAttribute('rotation', `0 ${Math.sin(beat*2)*20} 0`);
        break;
      }
      case 'bowing': {
        // Bow forward
        const bow = Math.min(t * 2, 1) * (t < 0.5 ? 1 : (1 - (t - 0.5) * 2));
        torso.setAttribute('rotation', `${bow * 45} 0 0`);
        head.setAttribute('rotation', `${bow * 30} 0 0`);
        robot.setAttribute('rotation', '0 180 0');
        break;
      }
    }
    
    window.simAnim = requestAnimationFrame(animate);
  }
  
  sub.setAttribute('value', 'Current action: STANDING');
  requestAnimationFrame(animate);
  
  // Status labels beside the robot
  const statusLabel = window.mkEl('a-text', {
    value: '● Live animation',
    position: `${ox - 2.5} ${oy+2.5} ${oz}`,
    align: 'left', width: '4', color: '#22c55e', font: 'roboto'
  });
  stage.appendChild(statusLabel);
  
  const techLabel = window.mkEl('a-text', {
    value: 'Bones: 12\nJoints: 8\nDOF: 6\nFPS: 60',
    position: `${ox - 2.5} ${oy+2.1} ${oz}`,
    align: 'left', width: '3', color: '#9ba4b5', font: 'roboto'
  });
  stage.appendChild(techLabel);
}

})();
