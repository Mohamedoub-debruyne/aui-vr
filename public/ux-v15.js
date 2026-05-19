/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v15 USER EXPERIENCE FIX
   ────────────────────────────────────────────────────────────────
   The real problems users hit on laptop:
     • Empty room on entry — no sims visible, no slides, no guidance
     • Controls invisible — HUD at bottom is missed
     • "Where is everything?" → abandoned
   This file:
     1. Shows a one-time welcome overlay on first entry (explains dock)
     2. Auto-opens the Sims panel after entry so 57 sims are visible
     3. Adds a pulsing highlight to the Sims button for the first 8s
     4. Adds WASD / arrow keys for laptop walking + mouse look
     5. Re-enables medium-realism (lighting + fog, no shadows/env-map)
        so laptop users don't get a flat/ugly scene
     6. Adds a "Help" chip always reachable top-right
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// Run AFTER scene loaded + user entered a room
function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(!scene) return;
  if(scene.hasLoaded) init();
  else scene.addEventListener('loaded',init);
});

function init(){
  setupEnterRoomHook();
  setupLaptopControls();
  setupHelpChip();
  enableMediumRealism();
  console.log('[v15 UX] %cUser experience layer active','color:#6ee7ff;font-weight:bold');
}

// ═══════════════════════════════════════════════════════════════
// 1. Enable "medium" realism — pretty lighting, no perf-killers
// ═══════════════════════════════════════════════════════════════
function enableMediumRealism(){
  // Override v14's FAST default — turn realism ON but with the
  // heaviest features (shadows, env-map) disabled.
  window.V14_REALISM=true;
  window.V15_MEDIUM=true;

  // Patch realism-v13 to skip shadows
  window.addEventListener('load',function(){
    setTimeout(function(){
      // Disable shadow casting on the sun
      const sun=document.getElementById('v13-sun');
      if(sun) sun.setAttribute('light','castShadow:false');
      // Lower shadow map budget
      const renderer=document.getElementById('scene').renderer;
      if(renderer) renderer.shadowMap.enabled=false;
    },1200);
  });
}

// ═══════════════════════════════════════════════════════════════
// 2. Hook enterRoom() to show welcome + auto-open sims
// ═══════════════════════════════════════════════════════════════
function setupEnterRoomHook(){
  const orig=window.enterRoom;
  if(typeof orig!=='function'){
    // Wait and retry
    setTimeout(setupEnterRoomHook,300);
    return;
  }
  window.enterRoom=function(){
    const r=orig.apply(this,arguments);
    setTimeout(showWelcomeOverlay,600);
    setTimeout(autoOpenSims,2000);
    setTimeout(pulseSimsButton,700);
    return r;
  };
}

// ═══════════════════════════════════════════════════════════════
// 3. Welcome overlay — one-time guide
// ═══════════════════════════════════════════════════════════════
function showWelcomeOverlay(){
  if(localStorage.getItem('v15_welcomed')==='1') return;

  const ov=document.createElement('div');
  ov.id='v15-welcome';
  ov.innerHTML=`
    <div class="v15-wc-bg"></div>
    <div class="v15-wc-card">
      <div class="v15-wc-head">
        <div class="v15-wc-badge">WELCOME</div>
        <h1>You're inside the <em>Immersive Lab.</em></h1>
        <p>Everything is controlled from the <b>dock at the bottom</b>. Here's what each button does:</p>
      </div>
      <div class="v15-wc-grid">
        <div class="v15-wc-item"><span class="i">🔬</span><div><b>Sims</b><em>57 interactive 3D simulations</em></div></div>
        <div class="v15-wc-item"><span class="i">📊</span><div><b>Slides</b><em>12 cinematic presentation slides</em></div></div>
        <div class="v15-wc-item"><span class="i">📚</span><div><b>Tutor</b><em>AI that knows every topic</em></div></div>
        <div class="v15-wc-item"><span class="i">💬</span><div><b>Chat</b><em>Talk to others in your room</em></div></div>
        <div class="v15-wc-item"><span class="i">👥</span><div><b>Users</b><em>See who's in the room</em></div></div>
        <div class="v15-wc-item"><span class="i">📧</span><div><b>Invite</b><em>Send someone your room link</em></div></div>
      </div>
      <div class="v15-wc-keys">
        <div><b>WASD</b> or arrows — walk</div>
        <div><b>Click + drag</b> — look around</div>
        <div><b>Space</b> — toggle fullscreen</div>
        <div><b>D</b> / <b>M</b> / <b>V</b> — dashboard · MR · voice</div>
      </div>
      <button class="v15-wc-btn" onclick="document.getElementById('v15-welcome').remove();localStorage.setItem('v15_welcomed','1');window.dispatchEvent(new Event('v15-welcome-closed'));">Got it — let's start →</button>
    </div>`;
  document.body.appendChild(ov);

  // Inject CSS
  if(!document.getElementById('v15-wc-css')){
    const s=document.createElement('style');
    s.id='v15-wc-css';
    s.textContent=`
      #v15-welcome{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:24px;animation:v15fade 0.3s ease}
      @keyframes v15fade{from{opacity:0}to{opacity:1}}
      .v15-wc-bg{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(14,18,32,0.7),rgba(5,7,13,0.95));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
      .v15-wc-card{position:relative;max-width:720px;width:100%;padding:40px 44px;background:linear-gradient(180deg,rgba(14,18,32,0.95),rgba(7,9,18,0.98));border:1px solid rgba(212,175,55,0.35);border-radius:22px;box-shadow:0 40px 100px rgba(0,0,0,0.7),0 0 80px rgba(212,175,55,0.12);color:#f4efe4;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;max-height:90vh;overflow-y:auto}
      .v15-wc-badge{display:inline-block;padding:4px 14px;background:linear-gradient(90deg,#d4af37,#6ee7ff);color:#0a0d15;border-radius:999px;font-family:"Space Mono",monospace;font-size:10px;font-weight:700;letter-spacing:2.5px;margin-bottom:14px}
      .v15-wc-head h1{font-family:"Cormorant Garamond",Georgia,serif;font-size:38px;font-weight:500;margin:0 0 10px;letter-spacing:-0.5px;color:#fff}
      .v15-wc-head h1 em{font-style:italic;background:linear-gradient(135deg,#f4d57a,#6ee7ff);-webkit-background-clip:text;background-clip:text;color:transparent}
      .v15-wc-head p{color:rgba(244,239,228,0.7);font-size:15px;line-height:1.6;margin:0 0 24px}
      .v15-wc-head p b{color:#f4d57a;font-weight:600}
      .v15-wc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:24px}
      .v15-wc-item{display:flex;align-items:center;gap:12px;padding:12px 14px;background:rgba(7,9,18,0.6);border:1px solid rgba(110,231,255,0.15);border-radius:12px;transition:all 0.2s}
      .v15-wc-item:hover{border-color:rgba(212,175,55,0.4);background:rgba(14,18,32,0.8)}
      .v15-wc-item .i{font-size:26px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))}
      .v15-wc-item b{display:block;color:#fff;font-size:14px;font-weight:600}
      .v15-wc-item em{display:block;color:rgba(244,239,228,0.5);font-size:11px;font-style:normal;margin-top:2px}
      .v15-wc-keys{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 18px;padding:14px 18px;background:rgba(5,7,13,0.6);border:1px solid rgba(212,175,55,0.18);border-radius:12px;margin-bottom:20px;font-family:"Space Mono",monospace;font-size:11px;color:rgba(244,239,228,0.6)}
      .v15-wc-keys b{color:#f4d57a;font-weight:700;background:rgba(212,175,55,0.12);padding:2px 7px;border-radius:5px;margin-right:5px}
      .v15-wc-btn{width:100%;padding:16px;background:linear-gradient(135deg,#f4d57a,#d4af37);border:none;border-radius:12px;color:#0a0d15;font-family:"Space Mono",monospace;font-size:13px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;cursor:pointer;box-shadow:0 10px 30px rgba(212,175,55,0.3);transition:all 0.22s}
      .v15-wc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 40px rgba(212,175,55,0.45);background:linear-gradient(135deg,#f8e29c,#f4d57a)}
      @media(max-width:600px){.v15-wc-grid{grid-template-columns:1fr}.v15-wc-head h1{font-size:28px}.v15-wc-card{padding:28px 22px}}
    `;
    document.head.appendChild(s);
  }
}

// ═══════════════════════════════════════════════════════════════
// 4. Auto-open sims panel a moment after entry
// ═══════════════════════════════════════════════════════════════
function autoOpenSims(){
  if(localStorage.getItem('v15_autosims')==='skip') return;
  // Only if user already dismissed welcome (or this is a repeat visit)
  if(!localStorage.getItem('v15_welcomed') && document.getElementById('v15-welcome')){
    // Wait for them to close the welcome
    window.addEventListener('v15-welcome-closed',function once(){
      window.removeEventListener('v15-welcome-closed',once);
      setTimeout(openSims,400);
    },{once:true});
  }else{
    openSims();
  }
}
function openSims(){
  const simP=document.getElementById('simP');
  if(!simP) return;
  // Only open if nothing else is already open
  const anyOpen=['slideP','aiP','chatP','emojiP'].some(id=>{
    const el=document.getElementById(id);
    return el && getComputedStyle(el).display!=='none';
  });
  if(anyOpen) return;
  if(typeof window.tog==='function') window.tog('simP');
  else simP.style.display='flex';
}

// ═══════════════════════════════════════════════════════════════
// 5. Pulsing highlight on the Sims HUD button — 8 seconds
// ═══════════════════════════════════════════════════════════════
function pulseSimsButton(){
  const btn=document.querySelector('#hud .hb[onclick*="simP"]');
  if(!btn) return;
  btn.style.animation='v15pulse 1.2s ease-in-out infinite';
  btn.style.boxShadow='0 0 0 0 rgba(212,175,55,0.8)';
  if(!document.getElementById('v15pulse-css')){
    const s=document.createElement('style');
    s.id='v15pulse-css';
    s.textContent='@keyframes v15pulse{0%{box-shadow:0 0 0 0 rgba(212,175,55,0.7);transform:scale(1)}70%{box-shadow:0 0 0 12px rgba(212,175,55,0)}100%{box-shadow:0 0 0 0 rgba(212,175,55,0);transform:scale(1)}}';
    document.head.appendChild(s);
  }
  setTimeout(function(){
    btn.style.animation='';btn.style.boxShadow='';
  },9000);
}

// ═══════════════════════════════════════════════════════════════
// 6. WASD + arrow keys for laptop walking, click-drag for look
// ═══════════════════════════════════════════════════════════════
function setupLaptopControls(){
  // A-Frame's default wasd-controls is already on the rig — but
  // sometimes it's disabled. Make sure it's on.
  setTimeout(function(){
    const rig=document.getElementById('rig')||document.querySelector('[camera]')?.parentNode;
    if(rig){
      // Ensure wasd speed is reasonable (default is 5.65, too slow)
      rig.setAttribute('wasd-controls','acceleration:30;fly:false');
      // Ensure look-controls is attached to camera
      const cam=rig.querySelector('[camera]');
      if(cam) cam.setAttribute('look-controls','pointerLockEnabled:false;magicWindowTrackingEnabled:true');
    }
  },1200);
}

// ═══════════════════════════════════════════════════════════════
// 7. Help chip — always reachable
// ═══════════════════════════════════════════════════════════════
function setupHelpChip(){
  window.addEventListener('load',function(){
    setTimeout(function(){
      if(document.getElementById('v15-help-chip')) return;
      const chip=document.createElement('button');
      chip.id='v15-help-chip';
      chip.innerHTML='?';
      chip.title='Show the welcome guide again';
      Object.assign(chip.style,{
        position:'fixed',top:'14px',left:'14px',zIndex:'9900',
        width:'36px',height:'36px',borderRadius:'50%',
        background:'rgba(14,18,32,0.85)',color:'#f4d57a',
        border:'1px solid rgba(212,175,55,0.4)',
        fontFamily:'"Cormorant Garamond",Georgia,serif',fontSize:'22px',
        fontWeight:'500',cursor:'pointer',
        backdropFilter:'blur(14px)',WebkitBackdropFilter:'blur(14px)',
        boxShadow:'0 4px 18px rgba(0,0,0,0.4),0 0 14px rgba(212,175,55,0.12)',
        transition:'all 0.2s'
      });
      chip.onmouseover=function(){chip.style.transform='scale(1.1)';chip.style.boxShadow='0 4px 18px rgba(0,0,0,0.4),0 0 22px rgba(212,175,55,0.35)'};
      chip.onmouseout=function(){chip.style.transform='';chip.style.boxShadow='0 4px 18px rgba(0,0,0,0.4),0 0 14px rgba(212,175,55,0.12)'};
      chip.onclick=function(){localStorage.removeItem('v15_welcomed');showWelcomeOverlay();};
      document.body.appendChild(chip);
    },2000);
  });
}

})();
