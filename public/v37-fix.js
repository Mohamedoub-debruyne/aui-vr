/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v37 MINIMAL FIX
   ────────────────────────────────────────────────────────────────
   ONLY fixes:
   1. Expose v28 engineering sim functions globally (so v34 cards work)
   2. Remove duplicate v28 sidebar injection (v34 already injects them)
   3. VR button: make it bigger & visible on Quest
   4. Hide HTML overlays ONLY in immersive-vr mode (not browser mode)
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ── 1. EXPOSE ENGINEERING SIM FUNCTIONS ──────────────────────
// grand-upgrade-v28.js defines simOscilloscope etc inside an IIFE.
// v34-fixes.js tries to call window.simOscilloscope — which doesn't exist.
// Fix: after v28 loads, grab the functions from the v28 sidebar card
// onclick handlers and re-expose them. We also do a direct patch below.
//
// Alternative approach: we patch the v34 card onclick to go through
// startSim() instead, and add a startSim wrapper for engineering sims.

function patchEngSims(){
  // The v28 cards have data-v28="oscilloscope" etc with direct onclick
  // The v34 cards have data-v34-eng="oscilloscope" etc calling window[fnName]
  // Problem: the functions aren't on window.
  //
  // Solution: wrap startSim to catch engineering sim IDs and route to
  // the v28 card onclick (which has closure access to the functions)

  const ENG_IDS = ['oscilloscope','logic_gates','opamp','rlc','transistor','bode','pid','fsm','fourier'];

  // Find the v28 injected cards and extract their onclick handlers
  function getV28Handler(simId){
    const card = document.querySelector(`[data-v28="${simId}"]`);
    if(card && card.onclick) return card.onclick;
    return null;
  }

  // Patch v34 cards to use v28 card handlers as fallback
  function patchV34Cards(){
    ENG_IDS.forEach(id => {
      const v34card = document.querySelector(`[data-v34-eng="${id}"]`);
      if(!v34card) return;
      
      const origClick = v34card.onclick;
      v34card.onclick = function(){
        // Try the original (calls window[fnName])
        const fnName = {
          oscilloscope:'simOscilloscope', logic_gates:'simLogicGates',
          opamp:'simOpAmp', rlc:'simRLC', transistor:'simTransistor',
          bode:'simBode', pid:'simPID', fsm:'simFSM', fourier:'simFourier'
        }[id];
        
        if(typeof window[fnName] === 'function'){
          // Function exists globally — use it
          if(typeof window.clearSim === 'function') window.clearSim();
          window.curSim = id;
          document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
          v34card.classList.add('active');
          window[fnName]();
        } else {
          // Function not global — find v28 card and trigger its handler
          const v28handler = getV28Handler(id);
          if(v28handler){
            document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
            v34card.classList.add('active');
            v28handler.call(v34card);
          } else {
            // Last resort — try startSim
            if(typeof window.startSim === 'function') window.startSim(id);
          }
        }
      };
    });
  }

  // Also: remove v28 duplicate cards if v34 cards exist (prevent duplication)
  function removeDuplicateCards(){
    ENG_IDS.forEach(id => {
      const v34 = document.querySelector(`[data-v34-eng="${id}"]`);
      const v28 = document.querySelector(`[data-v28="${id}"]`);
      if(v34 && v28){
        // Keep v28 hidden (we need its onclick) but remove from view
        v28.style.display = 'none';
      }
    });
    // Also hide the duplicate v28 category header
    const v28cat = document.querySelector('[data-v28="cat"]');
    if(v28cat && document.querySelector('[data-v34-engcat]')){
      v28cat.style.display = 'none';
    }
  }

  // Run with retries (cards inject asynchronously)
  let attempts = 0;
  const iv = setInterval(()=>{
    attempts++;
    if(attempts > 30){ clearInterval(iv); return; }
    
    const hasV34 = document.querySelector('[data-v34-eng="oscilloscope"]');
    const hasV28 = document.querySelector('[data-v28="oscilloscope"]');
    
    if(hasV34){
      patchV34Cards();
      if(hasV28) removeDuplicateCards();
      clearInterval(iv);
      console.log('[v37] Engineering sim cards patched, duplicates removed');
    }
  }, 800);
}

// ── 2. VR BUTTON FIX ─────────────────────────────────────────
// Make A-Frame's VR button always visible and large on Quest
function fixVRButton(){
  const scene = document.getElementById('scene');
  if(!scene){ setTimeout(fixVRButton, 500); return; }
  
  const onReady = () => {
    // Style the A-Frame VR button to be always visible & big
    const style = document.createElement('style');
    style.id = 'v37-vr-btn-css';
    style.textContent = `
      .a-enter-vr-button {
        position: fixed !important;
        bottom: 20px !important;
        right: 20px !important;
        z-index: 10000 !important;
        width: 70px !important;
        height: 70px !important;
        border-radius: 50% !important;
        background: rgba(99,102,241,0.95) !important;
        border: 3px solid rgba(255,255,255,0.4) !important;
        box-shadow: 0 4px 24px rgba(99,102,241,0.5) !important;
        cursor: pointer !important;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M20.5 6c-2.61.7-5.67 1-8.5 1s-5.89-.3-8.5-1L3 8c1.86.5 4 .83 6 1v4.5c0 .83-.67 1.5-1.5 1.5S6 14.33 6 13.5V11c-2.35-.17-4.55-.5-6.5-1v6c1.86.5 4 .83 6 1 .17-.83.83-1.5 1.67-1.5.83 0 1.5.67 1.5 1.5h6.67c0-.83.67-1.5 1.5-1.5.83 0 1.5.67 1.5 1.5 2-.17 4.17-.5 6-1v-6c-1.95.5-4.15.83-6.5 1v2.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5V9c2-.17 4.14-.5 6-1l-.5-2z'/%3E%3C/svg%3E") !important;
        background-size: 40px !important;
        background-position: center !important;
        background-repeat: no-repeat !important;
        font-size: 0 !important;
      }
      .a-enter-vr-button:hover {
        transform: scale(1.1) !important;
        box-shadow: 0 6px 32px rgba(99,102,241,0.7) !important;
      }
      /* Keep the VR button above everything */
      .a-enter-vr {
        z-index: 10000 !important;
      }
    `;
    document.head.appendChild(style);
    
    // On Quest, also make sure the VR button exists and is clickable
    if(/Quest|OculusBrowser/i.test(navigator.userAgent)){
      setTimeout(()=>{
        const vrBtn = document.querySelector('.a-enter-vr-button');
        if(vrBtn){
          // Force it visible
          vrBtn.style.display = 'block';
          console.log('[v37] VR button found and styled for Quest');
        } else {
          console.log('[v37] No VR button found — A-Frame may not have created it');
        }
      }, 2000);
    }
  };
  
  if(scene.hasLoaded) onReady();
  else scene.addEventListener('loaded', onReady, {once:true});
}

// ── 3. HIDE OVERLAYS IN IMMERSIVE VR ONLY ────────────────────
// Only hide when actually entering WebXR immersive session
// NOT when just viewing in Quest browser
function setupVROverlayHide(){
  const scene = document.getElementById('scene');
  if(!scene){ setTimeout(setupVROverlayHide, 500); return; }
  
  const HIDE_IDS = [
    'hud','roomBar','v17-sidebar','v17-open-btn',
    'v33-char-tab','v33-char-sidebar',
    'simP','aiP','chatP','usersP','emojiP',
    'analyticsP','annotP','slideP','toast','v34-stop'
  ];
  const saved = {};
  
  const onReady = () => {
    scene.addEventListener('enter-vr', () => {
      // Check if this is ACTUALLY immersive (not just fullscreen)
      if(!scene.is('vr-mode')) return;
      
      HIDE_IDS.forEach(id => {
        const el = document.getElementById(id);
        if(el){
          saved[id] = el.style.display;
          el.style.setProperty('display','none','important');
        }
      });
      document.body.classList.add('vr-active');
      console.log('[v37] Entered immersive VR — overlays hidden');
    });
    
    scene.addEventListener('exit-vr', () => {
      HIDE_IDS.forEach(id => {
        const el = document.getElementById(id);
        if(el && saved[id] !== undefined){
          el.style.display = saved[id];
        }
      });
      document.body.classList.remove('vr-active');
      console.log('[v37] Exited VR — overlays restored');
    });
  };
  
  if(scene.hasLoaded) onReady();
  else scene.addEventListener('loaded', onReady, {once:true});
}

// ── 4. INJECT MINIMAL CSS ────────────────────────────────────
function injectCSS(){
  const s = document.createElement('style');
  s.id = 'v37-css';
  s.textContent = `
    /* Only hide in actual immersive VR */
    body.vr-active #hud,
    body.vr-active #roomBar,
    body.vr-active #v17-sidebar,
    body.vr-active #v17-open-btn,
    body.vr-active #v33-char-tab,
    body.vr-active #v33-char-sidebar,
    body.vr-active .panel,
    body.vr-active #toast {
      display: none !important;
    }
  `;
  document.head.appendChild(s);
}

// ── INIT ─────────────────────────────────────────────────────
function init(){
  injectCSS();
  fixVRButton();
  setupVROverlayHide();
  // Delay sim patching to let v28 and v34 inject their cards first
  setTimeout(patchEngSims, 3000);
  console.log('[v37] Minimal fix loaded');
}

if(document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', init);
else init();

})();
