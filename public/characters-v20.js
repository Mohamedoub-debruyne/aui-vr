/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v20 CHARACTER ROLEPLAY
   ────────────────────────────────────────────────────────────────
   Talk to historical/cultural figures powered by LLM:
     • Einstein · Messi · Marie Curie · Socrates · Tesla
     • Darwin · Hypatia · Turing · Cleopatra
     • Each has a rich persona injected as system prompt
     • Multi-turn chat with memory
     • Voice input + TTS output
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,200);

const CHARS=[
  {id:'einstein',name:'Albert Einstein',emoji:'🧠',tagline:'Theoretical physicist · 1879-1955',color:'#6ee7ff',bio:"Father of relativity. E = mc². Nobel laureate. Violinist. Pacifist."},
  {id:'messi',name:'Lionel Messi',emoji:'⚽',tagline:'Footballer · Argentina',color:'#22c55e',bio:"8-time Ballon d'Or. 2022 World Cup winner. GOAT conversation starter."},
  {id:'curie',name:'Marie Curie',emoji:'⚗️',tagline:'Physicist · 1867-1934',color:'#f4d57a',bio:"Two Nobel prizes in two sciences. Discovered polonium and radium."},
  {id:'socrates',name:'Socrates',emoji:'🏛️',tagline:'Philosopher · Athens',color:'#a78bfa',bio:"Method of elenchus. 'I know that I know nothing.'"},
  {id:'tesla',name:'Nikola Tesla',emoji:'⚡',tagline:'Inventor · 1856-1943',color:'#f4d57a',bio:"Alternating current. Wireless power. Eccentric genius."},
  {id:'darwin',name:'Charles Darwin',emoji:'🦎',tagline:'Naturalist · 1809-1882',color:'#22c55e',bio:"Natural selection. The Beagle voyage. On the Origin of Species."},
  {id:'hypatia',name:'Hypatia',emoji:'🌟',tagline:'Mathematician · Alexandria',color:'#a78bfa',bio:"Neoplatonist philosopher. Astronomer. Symbol of classical learning."},
  {id:'turing',name:'Alan Turing',emoji:'💻',tagline:'Computer scientist · 1912-1954',color:'#6ee7ff',bio:"Father of CS. Broke Enigma at Bletchley. Turing test."},
  {id:'cleopatra',name:'Cleopatra VII',emoji:'👑',tagline:'Pharaoh of Egypt · 69-30 BC',color:'#d4af37',bio:"Last ruler of Ptolemaic Egypt. Spoke 9 languages. Strategist."}
];

const STATE={active:null,history:[]};

function init(){
  injectCSS();
  addLaunchButton();
  addSidebarCard();
}

function injectCSS(){
  if(document.getElementById('v20-char-css'))return;
  const s=document.createElement('style');s.id='v20-char-css';
  s.textContent=`
    #v20-char{position:fixed;inset:0;z-index:2147483646;display:none;overflow-y:auto;
      background:radial-gradient(ellipse at center,rgba(14,18,32,0.78),rgba(5,7,13,0.96));
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding:32px 20px;
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    #v20-char.open{display:block;animation:v20fade .3s ease}
    .v20c-card{max-width:860px;margin:20px auto;padding:40px 44px;
      background:linear-gradient(180deg,rgba(14,18,32,0.98),rgba(7,9,18,0.99));
      border:1px solid rgba(167,139,250,0.45);border-radius:22px;
      box-shadow:0 40px 100px rgba(0,0,0,0.7),0 0 80px rgba(167,139,250,0.12);
      color:#f4efe4;position:relative}
    .v20c-close{position:absolute;top:28px;right:32px;width:40px;height:40px;
      background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.3);
      color:#9ba4b5;border-radius:10px;font-size:18px;cursor:pointer;
      display:flex;align-items:center;justify-content:center;transition:all .2s}
    .v20c-close:hover{border-color:#e76f51;color:#e76f51;background:rgba(231,111,81,0.1)}

    .v20c-badge{display:inline-block;padding:5px 14px;
      background:linear-gradient(90deg,#a78bfa,#6ee7ff);color:#0a0d15;
      border-radius:999px;font-family:"Space Mono",monospace;
      font-size:10px;font-weight:700;letter-spacing:2.5px;margin-bottom:16px}
    .v20c-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:42px;
      font-weight:500;letter-spacing:-0.5px;margin:0 0 10px;color:#fff;line-height:1.05}
    .v20c-title em{font-style:italic;background:linear-gradient(135deg,#a78bfa,#6ee7ff);
      -webkit-background-clip:text;background-clip:text;color:transparent}
    .v20c-sub{color:rgba(244,239,228,0.7);font-size:15px;line-height:1.6;margin:0 0 26px}

    .v20c-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
    .v20c-char{padding:18px 16px;background:rgba(7,9,18,0.65);
      border:1px solid rgba(110,231,255,0.2);border-radius:16px;cursor:pointer;
      transition:all .22s cubic-bezier(.2,.9,.3,1.25);text-align:center}
    .v20c-char:hover{border-color:var(--cc,#a78bfa);transform:translateY(-3px);
      box-shadow:0 12px 28px rgba(0,0,0,0.5),0 0 22px rgba(167,139,250,0.18)}
    .v20c-char .emo{font-size:44px;margin-bottom:8px;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.4))}
    .v20c-char .nm{font-family:"Cormorant Garamond",serif;font-size:18px;color:#fff;font-weight:500}
    .v20c-char .tg{font-family:"Space Mono",monospace;font-size:9px;letter-spacing:1px;
      color:#9ba4b5;margin-top:2px;text-transform:uppercase}
    .v20c-char .bio{color:rgba(244,239,228,0.5);font-size:11px;margin-top:8px;line-height:1.4}

    /* Chat interface */
    .v20c-chat-head{display:flex;align-items:center;gap:16px;padding-bottom:20px;
      border-bottom:1px solid rgba(167,139,250,0.25);margin-bottom:20px}
    .v20c-chat-head .avatar{width:64px;height:64px;border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      background:linear-gradient(135deg,var(--cc,#a78bfa),rgba(110,231,255,0.3));
      font-size:36px;flex-shrink:0;
      box-shadow:0 4px 16px rgba(0,0,0,0.4),0 0 0 2px var(--cc,#a78bfa)}
    .v20c-chat-head h2{margin:0;font-family:"Cormorant Garamond",serif;font-size:26px;color:#fff;font-weight:500}
    .v20c-chat-head .sub{color:#9ba4b5;font-family:"Space Mono",monospace;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;margin-top:2px}
    .v20c-back{margin-left:auto;padding:8px 14px;background:transparent;
      border:1px solid rgba(110,231,255,0.3);color:#9ba4b5;border-radius:10px;
      font-family:"Space Mono",monospace;font-size:10px;letter-spacing:1.2px;
      text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v20c-back:hover{border-color:#6ee7ff;color:#6ee7ff}

    .v20c-msgs{max-height:420px;overflow-y:auto;padding:8px 4px 16px;margin-bottom:16px}
    .v20c-msg{padding:12px 16px;border-radius:14px;margin-bottom:10px;font-size:14px;line-height:1.55}
    .v20c-msg.u{background:linear-gradient(135deg,rgba(110,231,255,0.2),rgba(167,139,250,0.12));
      border:1px solid rgba(110,231,255,0.3);margin-left:32px;border-bottom-right-radius:4px;color:#f4efe4}
    .v20c-msg.c{background:rgba(7,9,18,0.7);border:1px solid var(--cc,rgba(167,139,250,0.25));
      margin-right:32px;border-bottom-left-radius:4px;color:#f4efe4;position:relative}
    .v20c-msg.c::before{content:attr(data-name);position:absolute;top:-8px;left:12px;
      padding:2px 10px;background:linear-gradient(90deg,var(--cc,#a78bfa),#6ee7ff);
      color:#0a0d15;border-radius:4px;font-family:"Space Mono",monospace;
      font-size:9px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase}
    .v20c-think{display:inline-flex;gap:4px;padding:4px 0}
    .v20c-think span{width:6px;height:6px;border-radius:50%;background:var(--cc,#a78bfa);
      animation:v20cdot 1.4s infinite}
    .v20c-think span:nth-child(2){animation-delay:0.15s}
    .v20c-think span:nth-child(3){animation-delay:0.3s}
    @keyframes v20cdot{0%,80%,100%{opacity:0.2;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}

    .v20c-input-row{display:flex;gap:8px}
    .v20c-input{flex:1;padding:14px 18px;background:rgba(5,7,13,0.8);
      border:1px solid rgba(110,231,255,0.25);border-radius:12px;
      color:#f4efe4;font-family:-apple-system,sans-serif;font-size:14px;outline:none}
    .v20c-input:focus{border-color:var(--cc,#a78bfa);
      box-shadow:0 0 0 3px rgba(167,139,250,0.12)}
    .v20c-mic,.v20c-send{padding:14px 18px;border:none;border-radius:12px;
      font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v20c-mic{background:rgba(231,111,81,0.15);border:1px solid rgba(231,111,81,0.45);color:#e76f51}
    .v20c-mic.listening{background:#e76f51;color:#fff;animation:v20pulse 1s infinite}
    .v20c-send{background:linear-gradient(135deg,var(--cc,#a78bfa),#6ee7ff);color:#0a0d15}
    .v20c-send:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(167,139,250,0.35)}

    @media(max-width:600px){
      .v20c-card{padding:28px 22px}.v20c-title{font-size:28px}
      .v20c-grid{grid-template-columns:repeat(2,1fr)}
    }
  `;
  document.head.appendChild(s);
}

function addLaunchButton(){
  const iv=setInterval(()=>{
    const hud=document.getElementById('hud');
    if(!hud || hud.style.display==='none' || !hud.style.display) return;
    if(document.getElementById('v20-char-launch')) return;
    const btn=document.createElement('button');
    btn.id='v20-char-launch';
    btn.innerHTML='🎭 Characters';
    Object.assign(btn.style,{
      position:'fixed',top:'14px',right:'320px',zIndex:'9900',
      padding:'10px 16px',
      background:'linear-gradient(135deg,rgba(167,139,250,0.95),rgba(110,231,255,0.9))',
      color:'#0a0d15',border:'none',borderRadius:'999px',
      fontFamily:'"Space Mono",monospace',fontSize:'11px',fontWeight:'700',
      letterSpacing:'1.5px',textTransform:'uppercase',cursor:'pointer',
      boxShadow:'0 8px 22px rgba(167,139,250,0.35),0 0 0 1px rgba(255,255,255,0.1) inset',
      transition:'all .22s'
    });
    btn.onmouseover=()=>{btn.style.transform='translateY(-2px)';btn.style.boxShadow='0 12px 28px rgba(167,139,250,0.5)'};
    btn.onmouseout=()=>{btn.style.transform='';btn.style.boxShadow='0 8px 22px rgba(167,139,250,0.35),0 0 0 1px rgba(255,255,255,0.1) inset'};
    btn.onclick=openRoom;
    document.body.appendChild(btn);
  },800);
}

function addSidebarCard(){
  const iv=setInterval(()=>{
    const sb=document.getElementById('v17-sb-body');
    if(!sb) return;
    if(document.querySelector('[data-v20-charcard]')){clearInterval(iv);return}
    const cat=document.createElement('div');
    cat.className='v17-cat';
    cat.innerHTML='🎭 Character Roleplay';
    sb.appendChild(cat);
    const card=document.createElement('div');
    card.className='v17-card';
    card.setAttribute('data-v20-charcard','1');
    card.style.cssText='background:linear-gradient(90deg,rgba(167,139,250,0.14),rgba(110,231,255,0.06));border-color:rgba(167,139,250,0.35)';
    card.innerHTML='<span class="i">🎭</span><div class="t"><b>Talk to Historical Figures</b><em>Einstein · Messi · Curie · Socrates · 9 total</em></div>';
    card.onclick=openRoom;
    sb.appendChild(card);
    clearInterval(iv);
  },500);
}

function openRoom(){
  let root=document.getElementById('v20-char');
  if(!root){root=document.createElement('div');root.id='v20-char';document.body.appendChild(root)}
  renderPicker(root);
  root.classList.add('open');
}
function closeRoom(){
  const root=document.getElementById('v20-char');if(root) root.classList.remove('open');
  STATE.active=null;STATE.history=[];
}
window.v20CloseChar=closeRoom;

function renderPicker(root){
  STATE.active=null;STATE.history=[];
  const cards=CHARS.map(c=>`
    <div class="v20c-char" style="--cc:${c.color}" onclick="window.v20ChoosePersona('${c.id}')">
      <div class="emo">${c.emoji}</div>
      <div class="nm">${c.name}</div>
      <div class="tg">${c.tagline}</div>
      <div class="bio">${c.bio}</div>
    </div>`).join('');
  root.innerHTML=`
    <div class="v20c-card">
      <button class="v20c-close" onclick="window.v20CloseChar()">✕</button>
      <span class="v20c-badge">CHARACTER ROOM</span>
      <h1 class="v20c-title">Talk to <em>anyone.</em></h1>
      <p class="v20c-sub">Choose a historical figure or public person. They'll speak in first person, in character, drawing from their real life, work and worldview. Ask them anything.</p>
      <div class="v20c-grid">${cards}</div>
    </div>
  `;
}

window.v20ChoosePersona=function(id){
  const c=CHARS.find(x=>x.id===id);
  if(!c)return;
  STATE.active=c;STATE.history=[];
  renderChat();
  // Hardcoded authentic opening line per character
  const greetings={
    einstein:"*adjusts hair, looks up from equations* You came to talk? Good. I was getting bored with myself.",
    messi:"*looks up, a little shy* Hey. Sit down. It's good to meet you.",
    curie:"Please, sit. I have been working since five this morning. Some company would be welcome.",
    socrates:"*looks up with bright eyes* Ah, a visitor. What do you actually know for certain?",
    tesla:"*gesturing at invisible diagrams* You want to understand electricity? Good. Most people don't bother.",
    darwin:"*closes journal carefully* Hello. What made you curious today?",
    hypatia:"You sought me out. That already tells me something. What shall we explore?",
    turing:"*looks up from calculations* Oh. Hello. Do you know what a Turing machine is?",
    cleopatra:"*sets down a scroll, studies you* You have the look of someone with a real question. Ask it.",
  };
  const line=greetings[c.id]||`I am ${c.name}. What would you like to know?`;
  setTimeout(()=>{
    const msgs=document.getElementById('v20c-msgs');
    if(msgs){
      const cm=document.createElement('div');cm.className='v20c-msg c';cm.textContent=line;
      msgs.appendChild(cm);msgs.scrollTop=msgs.scrollHeight;
    }
  },400);
};

function renderChat(){
  const root=document.getElementById('v20-char');
  const c=STATE.active;
  root.innerHTML=`
    <div class="v20c-card" style="--cc:${c.color}">
      <button class="v20c-close" onclick="window.v20CloseChar()">✕</button>
      <div class="v20c-chat-head">
        <div class="avatar" style="--cc:${c.color}">${c.emoji}</div>
        <div>
          <h2>${c.name}</h2>
          <div class="sub">${c.tagline}</div>
        </div>
        <button class="v20c-back" onclick="window.v20BackToPicker()">← Change</button>
      </div>
      <div class="v20c-msgs" id="v20c-msgs"></div>
      <div class="v20c-input-row">
        <input class="v20c-input" id="v20c-inp" placeholder="Ask ${c.name.split(' ')[0]} anything..." onkeypress="if(event.key==='Enter')window.v20SendChar()">
        <button class="v20c-mic" id="v20c-mic" onclick="window.v20MicChar()">🎤</button>
        <button class="v20c-send" onclick="window.v20SendChar()">Send →</button>
      </div>
    </div>
  `;
}

window.v20BackToPicker=function(){
  const root=document.getElementById('v20-char');
  renderPicker(root);
};

window.v20SendChar=function(){
  const inp=document.getElementById('v20c-inp');
  if(!inp||!inp.value.trim())return;
  const msg=inp.value.trim();
  inp.value='';
  sendToCharacter(msg,false);
};

async function sendToCharacter(msg,isSilent){
  const msgs=document.getElementById('v20c-msgs');
  const c=STATE.active;
  if(!isSilent){
    const um=document.createElement('div');um.className='v20c-msg u';um.textContent=msg;
    msgs.appendChild(um);
  }
  const typing=document.createElement('div');typing.className='v20c-msg c';
  typing.setAttribute('data-name',c.name.split(' ')[0]);
  typing.style.setProperty('--cc',c.color);
  typing.innerHTML='<div class="v20c-think"><span></span><span></span><span></span></div>';
  msgs.appendChild(typing);
  msgs.scrollTop=msgs.scrollHeight;

  if(!isSilent) STATE.history.push({role:'user',content:msg});

  let reply=null;
  try{
    const r=await fetch('/api/roleplay',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({character:c.id,message:msg,history:STATE.history.slice(-12)})
    });
    if(r.ok){
      const d=await r.json();
      if(d.text) reply=d.text;
    }
  }catch(e){console.warn('[char] API failed:',e)}

  typing.remove();
  if(!reply){
    reply=`(The ${c.name} persona is offline — the AI service is unreachable. Your app runs without any API key via a free public LLM; if that's also down, try again in a moment.)`;
  }
  STATE.history.push({role:'assistant',content:reply});

  const cm=document.createElement('div');cm.className='v20c-msg c';
  cm.setAttribute('data-name',c.name.split(' ')[0]);
  cm.style.setProperty('--cc',c.color);
  cm.innerHTML=formatReply(reply);
  msgs.appendChild(cm);
  msgs.scrollTop=msgs.scrollHeight;

  // Speak
  if('speechSynthesis' in window){
    const u=new SpeechSynthesisUtterance(reply.replace(/\*\*/g,'').slice(0,400));
    u.rate=1.0;u.pitch=c.id==='curie'||c.id==='hypatia'||c.id==='cleopatra'?1.15:0.95;
    try{speechSynthesis.speak(u)}catch(e){}
  }
}

function formatReply(t){
  return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/\n\n/g,'<br><br>').replace(/\n/g,'<br>');
}

let charRec=null;
window.v20MicChar=function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('Speech recognition not available');return}
  const btn=document.getElementById('v20c-mic');
  if(charRec && btn.classList.contains('listening')){try{charRec.stop()}catch(e){}return}
  charRec=new SR();charRec.lang='en-US';charRec.continuous=false;charRec.interimResults=false;
  charRec.onresult=e=>{
    const t=e.results[0][0].transcript;
    const inp=document.getElementById('v20c-inp');
    if(inp){inp.value=t;window.v20SendChar()}
  };
  charRec.onend=()=>btn.classList.remove('listening');
  charRec.onerror=()=>btn.classList.remove('listening');
  try{charRec.start();btn.classList.add('listening')}catch(e){}
};

})();
