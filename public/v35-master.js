/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v35 MASTER POLISH
   ────────────────────────────────────────────────────────────────
   1. Remove remaining in-world lines/artifacts dynamically
   2. Engineering sims — guaranteed, fast injection on sidebar open
   3. Character greeting — intercept v20 before it fires wrong text
   4. Stop Sim button — always works, clears properly
   5. UI polish — clean, professional look
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ══════════════════════════════════════════════════════════════
// 1. REMOVE LEFTOVER 3D LINES IN VR SCENE
//    Finds any thin a-plane or a-box elements that form big lines
//    and makes them invisible. Runs after scene loads.
// ══════════════════════════════════════════════════════════════
function cleanVRScene(){
  const scene = document.querySelector('a-scene');
  if(!scene) return;

  // Remove any a-plane floor grid lines that slipped through
  scene.querySelectorAll('a-plane').forEach(el => {
    const mat = el.getAttribute('material') || '';
    const w = parseFloat(el.getAttribute('width') || '0');
    const h = parseFloat(el.getAttribute('height') || '0');
    // It's a "line" if one dimension is very small (< 0.08) and the other is large (> 10)
    if((h < 0.08 && w > 10) || (w < 0.08 && h > 10)){
      el.setAttribute('visible', 'false');
      console.log('[v35] hidden floor line plane', w, h);
    }
  });

  // Hide any large teal/green horizontal boxes (zellige strips)
  scene.querySelectorAll('a-box').forEach(el => {
    const mat = el.getAttribute('material') || '';
    const w = parseFloat(el.getAttribute('width') || '0');
    const h = parseFloat(el.getAttribute('height') || '0');
    // Big wide thin box with green/teal color = zellige strip
    if(w > 20 && h < 0.5 && (mat.includes('1a6b') || mat.includes('006b') || mat.includes('1a8b'))){
      el.setAttribute('visible', 'false');
      console.log('[v35] hidden zellige strip', w, h);
    }
  });

  console.log('[v35] VR scene cleaned');
}

const scene = document.querySelector('a-scene');
if(scene && scene.hasLoaded) cleanVRScene();
else document.querySelector('a-scene')?.addEventListener('loaded', cleanVRScene);

// ══════════════════════════════════════════════════════════════
// 2. ENGINEERING SIMS — bullet-proof injection
// ══════════════════════════════════════════════════════════════
const ENG = [
  ['oscilloscope','📈','Oscilloscope',        'Dual-channel · sine/square · XY','#22c55e','simOscilloscope'],
  ['logic_gates', '🔲','Logic Gates',         'AND/OR/XOR/NAND · live table',   '#a78bfa','simLogicGates'],
  ['opamp',       '🎚️','Op-Amp Amplifier',    'Inverting · Gain=−10 · live',    '#6ee7ff','simOpAmp'],
  ['rlc',         '⚡','RLC Circuit',          'Step response · underdamped',    '#e76f51','simRLC'],
  ['transistor',  '🔌','BJT Transistor',      'NPN IV curves · β=200',          '#f4d57a','simTransistor'],
  ['bode',        '📉','Bode Plot',            'Low-pass filter · mag+phase',    '#c084fc','simBode'],
  ['pid',         '🎯','PID Controller',       'Setpoint tracking · Kp Ki Kd',  '#22c55e','simPID'],
  ['fsm',         '🚦','Finite State Machine', 'Traffic light · state graph',   '#e76f51','simFSM'],
  ['fourier',     '∑', 'Fourier Series',       'Square wave harmonics',          '#6ee7ff','simFourier'],
];

function injectEng(){
  const sb = document.getElementById('v17-sb-body');
  if(!sb) return false;
  if(document.querySelector('[data-v35="oscilloscope"]')) return true;

  document.querySelectorAll('[data-v35]').forEach(e=>e.remove());

  const frag = document.createDocumentFragment();
  const cat = document.createElement('div');
  cat.className = 'v17-cat';
  cat.setAttribute('data-v35','cat');
  cat.innerHTML = '⚡ Engineering Lab';
  frag.appendChild(cat);

  ENG.forEach(([id,emoji,name,desc,color,fnName])=>{
    const card = document.createElement('div');
    card.className = 'v17-card';
    card.setAttribute('data-v35', id);
    card.style.cssText = `background:linear-gradient(90deg,${color}18,#00000033);border-color:${color}55`;
    card.innerHTML = `<span class="i">${emoji}</span><div class="t"><b>${name}</b><em>${desc}</em></div>`;
    card.onclick = ()=>{
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      const fn = window[fnName];
      if(typeof fn==='function'){
        window.clearSim?.();
        window.curSim = id;
        fn();
      } else {
        console.warn('[v35] sim fn not found:', fnName);
      }
    };
    frag.appendChild(card);
  });

  sb.insertBefore(frag, sb.firstChild);
  return true;
}

// Retry loop
let ok = false;
const iv = setInterval(()=>{
  if(injectEng()){ ok=true; clearInterval(iv); }
}, 500);
setTimeout(()=>clearInterval(iv), 20000);

// Re-inject on sidebar rebuild
function watchSb(){
  const sb = document.getElementById('v17-sb-body');
  if(!sb){ setTimeout(watchSb,800); return; }
  new MutationObserver(()=>{
    if(!document.querySelector('[data-v35="oscilloscope"]')) setTimeout(injectEng,100);
  }).observe(sb,{childList:true});
}
setTimeout(watchSb, 2000);

// ══════════════════════════════════════════════════════════════
// 3. STOP SIM BUTTON — centered, always visible when sim active
// ══════════════════════════════════════════════════════════════
(function(){
  const origClear = window.clearSim;
  window.clearSim = function(){
    window.curSim = null;
    if(window.simAnim){ cancelAnimationFrame(window.simAnim); window.simAnim=null; }
    const stage = document.getElementById('simObjs');
    if(stage) while(stage.firstChild) stage.firstChild.remove();
    document.getElementById('v35-stop')?.remove();
    if(typeof origClear==='function') try{ origClear(); }catch(e){}
  };

  function syncStopBtn(){
    const existing = document.getElementById('v35-stop');
    if(!window.curSim){ existing?.remove(); return; }
    if(existing) return;
    const b = document.createElement('button');
    b.id = 'v35-stop';
    b.textContent = '⏹ STOP SIM';
    Object.assign(b.style,{
      position:'fixed', top:'68px', left:'50%', transform:'translateX(-50%)',
      zIndex:'10001', padding:'12px 30px',
      background:'linear-gradient(135deg,#ef4444,#b91c1c)',
      color:'#fff', border:'2px solid rgba(255,255,255,.2)',
      borderRadius:'999px', fontFamily:'"Space Mono",monospace',
      fontSize:'12px', fontWeight:'700', letterSpacing:'1.5px',
      cursor:'pointer', boxShadow:'0 6px 24px rgba(239,68,68,.5)',
      pointerEvents:'all', whiteSpace:'nowrap',
    });
    b.onclick = () => window.clearSim?.();
    document.body.appendChild(b);
  }

  setInterval(syncStopBtn, 1000);
})();

// ══════════════════════════════════════════════════════════════
// 4. CHARACTER v20 INTERCEPT — block wrong greeting
// ══════════════════════════════════════════════════════════════
(function interceptV20(){
  const AUTHENTIC = {
    einstein: "*looks up from equations* You came to talk? Good. I was getting bored with myself.",
    messi:    "*a little shy* Hey. Sit down. Good to meet you.",
    curie:    "Please, sit. I have been working since dawn. Some company would be welcome.",
    socrates: "*bright eyes* Ah, a visitor. Tell me — what do you actually know for certain?",
    tesla:    "*gestures excitedly* You want to understand electricity? Good. Most people don't bother.",
    darwin:   "*closes journal* Hello. What made you curious today?",
    hypatia:  "You sought me out. That tells me something. What shall we explore?",
    turing:   "*looks up from calculations* Oh. Hello. Do you know what a Turing machine is?",
    cleopatra:"*sets down a scroll* You have the look of someone with a real question. Ask it.",
  };

  // Block sendToCharacter if it contains the broken greeting prompt
  const origV20 = window.sendToCharacter;
  if(typeof origV20 === 'function'){
    window.sendToCharacter = function(msg, isSilent){
      if(typeof msg === 'string' && msg.includes('GREETING: introduce yourself')){
        // Replace with authentic greeting
        const c = window.STATE?.active;
        if(c){
          const line = AUTHENTIC[c.id] || `Hello. I am ${c.name}. What would you like to know?`;
          setTimeout(()=>{
            const msgs = document.getElementById('v20c-msgs');
            if(msgs){
              const el = document.createElement('div');
              el.className = 'v20c-msg c';
              el.textContent = line;
              msgs.appendChild(el);
              msgs.scrollTop = msgs.scrollHeight;
            }
          }, 200);
        }
        return; // Block the original broken call
      }
      return origV20.apply(this, arguments);
    };
  }

  // Also patch v20ChoosePersona to intercept early
  const origChoose = window.v20ChoosePersona;
  if(typeof origChoose === 'function'){
    window.v20ChoosePersona = function(id){
      // Temporarily replace sendToCharacter to block the GREETING call
      const tmp = window.sendToCharacter;
      window.sendToCharacter = function(msg, isSilent){
        if(typeof msg === 'string' && msg.includes('GREETING:')) return; // block
        return tmp.apply(this, arguments);
      };
      origChoose.apply(this, arguments);
      setTimeout(()=>{ window.sendToCharacter = tmp; }, 500);

      // Show authentic greeting
      const c = window.STATE?.active;
      const line = AUTHENTIC[id] || `Hello. I am here. What would you like to know?`;
      setTimeout(()=>{
        const msgs = document.getElementById('v20c-msgs');
        if(msgs){
          const el = document.createElement('div'); el.className='v20c-msg c';
          el.textContent = line;
          msgs.appendChild(el); msgs.scrollTop = msgs.scrollHeight;
        }
      }, 350);
    };
  }
})();

// ══════════════════════════════════════════════════════════════
// 5. UI POLISH — minor visual cleanups
// ══════════════════════════════════════════════════════════════
(function polish(){
  const style = document.createElement('style');
  style.id = 'v35-polish';
  style.textContent = `
    /* Stop sim button hover */
    #v35-stop:hover {
      transform: translateX(-50%) translateY(-2px) !important;
      box-shadow: 0 10px 30px rgba(239,68,68,0.7) !important;
    }
    /* Smoother sidebar cards */
    .v17-card[data-v35] {
      transition: all .18s ease !important;
      border-width: 1px !important;
    }
    .v17-card[data-v35]:hover {
      transform: translateX(4px) !important;
      background: rgba(255,255,255,0.07) !important;
    }
    /* Characters left sidebar tab cleaner */
    #v33-char-tab {
      font-size: 10px !important;
      letter-spacing: 1.5px !important;
    }
  `;
  document.head.appendChild(style);
})();

console.log('[v35] Master polish loaded ✓');
})();
