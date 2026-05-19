/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v34 FIXES
   ────────────────────────────────────────────────────────────────
   1. Stop Sim button — always visible + properly wired
   2. Engineering sims — guaranteed injection + re-injection on reset
   3. VR HUD — in-world A-Frame panel attached to camera (visible in Quest)
   4. Poster — wall plane updated to use new high-res texture correctly
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ══════════════════════════════════════════════════════════════
// 1. STOP SIM — always-visible red button when any sim is running
// ══════════════════════════════════════════════════════════════
(function patchStopSim(){
  // Make clearSim also remove curSim
  const origClear = window.clearSim;
  window.clearSim = function(){
    window.curSim = null;
    if(typeof origClear === 'function') origClear();
    removeStopBtn();
  };

  function removeStopBtn(){
    ['v32-stop','v34-stop'].forEach(id => document.getElementById(id)?.remove());
  }

  function ensureStopBtn(){
    if(!window.curSim){ removeStopBtn(); return; }
    if(document.getElementById('v34-stop')) return; // already there
    removeStopBtn(); // remove any old one

    const btn = document.createElement('button');
    btn.id = 'v34-stop';
    btn.textContent = '⏹ STOP SIM';
    Object.assign(btn.style, {
      position: 'fixed',
      top: '70px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '10000',
      padding: '14px 32px',
      background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
      color: '#fff',
      border: '2px solid rgba(255,255,255,0.25)',
      borderRadius: '999px',
      fontFamily: '"Space Mono", monospace',
      fontSize: '13px',
      fontWeight: '700',
      letterSpacing: '1.5px',
      cursor: 'pointer',
      boxShadow: '0 8px 28px rgba(239,68,68,0.55), 0 0 0 1px rgba(255,255,255,0.08) inset',
      transition: 'all .2s',
      pointerEvents: 'all',
    });
    btn.onmouseover = () => { btn.style.transform = 'translateX(-50%) translateY(-2px)'; btn.style.boxShadow = '0 12px 36px rgba(239,68,68,0.75)'; };
    btn.onmouseout  = () => { btn.style.transform = 'translateX(-50%)'; btn.style.boxShadow = '0 8px 28px rgba(239,68,68,0.55)'; };
    btn.onclick = () => {
      try { window.stopSim?.(); } catch(e){}
      try { window.clearSim?.(); } catch(e){}
      window.curSim = null;
      if(window.simAnim){ cancelAnimationFrame(window.simAnim); window.simAnim = null; }
      // Clear the 3D stage
      const stage = document.getElementById('simObjs');
      if(stage) while(stage.firstChild) stage.firstChild.remove();
      removeStopBtn();
    };
    document.body.appendChild(btn);
  }

  // Poll every second
  setInterval(ensureStopBtn, 1000);

  // Also watch startSim calls
  const origStart = window.startSim;
  if(typeof origStart === 'function'){
    window.startSim = function(type){
      const r = origStart.apply(this, arguments);
      setTimeout(ensureStopBtn, 300);
      return r;
    };
  }
})();

// ══════════════════════════════════════════════════════════════
// 2. ENGINEERING SIMS — guaranteed injection that survives resets
// ══════════════════════════════════════════════════════════════
(function ensureEngineeringSims(){

  const ENG_SIMS = [
    ['oscilloscope', '📈', 'Oscilloscope',        'Dual-channel · sine/square · XY mode', '#22c55e'],
    ['logic_gates',  '🔲', 'Logic Gates',         'AND/OR/XOR/NAND · truth tables live',  '#a78bfa'],
    ['opamp',        '🎚️', 'Op-Amp Amplifier',    'Inverting · Gain = −10 · live',        '#6ee7ff'],
    ['rlc',          '⚡', 'RLC Circuit',          'Step response · underdamped',          '#e76f51'],
    ['transistor',   '🔌', 'BJT Transistor',      'NPN IV curves · β=200',               '#f4d57a'],
    ['bode',         '📉', 'Bode Plot',            'Low-pass filter · mag + phase',        '#a78bfa'],
    ['pid',          '🎯', 'PID Controller',       'Setpoint tracking · Kp Ki Kd',        '#22c55e'],
    ['fsm',          '🚦', 'Finite State Machine', 'Traffic light · state transitions',   '#e76f51'],
    ['fourier',      '∑',  'Fourier Series',       'Square wave from harmonics',          '#6ee7ff'],
  ];

  // Map sim id -> function name in grand-upgrade-v28
  const SIM_FN = {
    oscilloscope: 'simOscilloscope',
    logic_gates:  'simLogicGates',
    opamp:        'simOpAmp',
    rlc:          'simRLC',
    transistor:   'simTransistor',
    bode:         'simBode',
    pid:          'simPID',
    fsm:          'simFSM',
    fourier:      'simFourier',
  };

  function injectEngSims(){
    const sb = document.getElementById('v17-sb-body');
    if(!sb) return false;

    // Only inject if not already present
    if(document.querySelector('[data-v34-eng="oscilloscope"]')) return true;

    // Remove stale v34 eng cards if any
    document.querySelectorAll('[data-v34-eng]').forEach(el=>el.remove());
    document.querySelectorAll('[data-v34-engcat]').forEach(el=>el.remove());

    const frag = document.createDocumentFragment();

    const cat = document.createElement('div');
    cat.className = 'v17-cat';
    cat.innerHTML = '⚡ Engineering Lab';
    cat.setAttribute('data-v34-engcat', '1');
    frag.appendChild(cat);

    ENG_SIMS.forEach(([id, emoji, name, desc, color]) => {
      const card = document.createElement('div');
      card.className = 'v17-card';
      card.setAttribute('data-v34-eng', id);
      card.style.cssText = `background:linear-gradient(90deg,${color}22,rgba(0,0,0,0.2));border-color:${color}66`;
      card.innerHTML = `<span class="i">${emoji}</span><div class="t"><b>${name}</b><em>${desc}</em></div>`;
      card.onclick = function(){
        document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
        card.classList.add('active');
        const fnName = SIM_FN[id];
        const fn = window[fnName];
        if(typeof fn === 'function'){
          if(typeof window.clearSim === 'function') window.clearSim();
          window.curSim = id;
          fn();
          setTimeout(()=>{ document.getElementById('v34-stop') || document.dispatchEvent(new Event('v34-sim-start')); }, 200);
        } else {
          console.warn('[v34] sim function not found:', fnName, '— grand-upgrade-v28 may not have loaded');
        }
      };
      frag.appendChild(card);
    });

    // Insert at top of sidebar
    sb.insertBefore(frag, sb.firstChild);
    return true;
  }

  // Keep trying
  let ok = false;
  const iv = setInterval(()=>{
    if(injectEngSims()){ ok = true; }
    if(ok) clearInterval(iv);
  }, 600);

  // Also watch for sidebar re-renders
  function watchSidebar(){
    const sb = document.getElementById('v17-sb-body');
    if(!sb){ setTimeout(watchSidebar, 800); return; }
    const obs = new MutationObserver(()=>{
      if(!document.querySelector('[data-v34-eng="oscilloscope"]')){
        setTimeout(injectEngSims, 100);
      }
    });
    obs.observe(sb, {childList:true});
  }
  setTimeout(watchSidebar, 2000);

})();

// ══════════════════════════════════════════════════════════════
// 3. VR HUD — in-world panel visible inside Meta Quest headset
//    Attaches to the camera rig as an A-Frame entity so it
//    follows the player's view and renders in both eyes.
// ══════════════════════════════════════════════════════════════
(function buildVRHud(){

  const BUTTONS = [
    { label: 'Sit',    icon: '🪑', action: "window.sitAtTable?.()" },
    { label: 'Slides', icon: '📊', action: "window.tog?.('slideP')" },
    { label: 'Sims',   icon: '🔬', action: "window.tog?.('simP')" },
    { label: 'Tutor',  icon: '🤖', action: "window.tog?.('aiP')" },
    { label: 'Chat',   icon: '💬', action: "window.tog?.('chatP')" },
    { label: 'Users',  icon: '👥', action: "window.tog?.('usersP')" },
    { label: 'Hand',   icon: '✋', action: "window.toggleHand?.()" },
    { label: 'Home',   icon: '🏠', action: "window.goHome?.()" },
  ];

  function buildHudPanel(){
    const scene = document.querySelector('a-scene');
    const cam = document.getElementById('cam') || document.querySelector('[camera]');
    if(!scene || !cam) return false;
    if(document.getElementById('vr-hud-panel')) return true;

    // Create the in-world HUD entity — fixed relative to camera
    const hud = document.createElement('a-entity');
    hud.id = 'vr-hud-panel';

    // Position: slightly in front, at bottom of view
    // y=-0.25 puts it at the bottom, z=-0.9 keeps it close
    hud.setAttribute('position', '0 -0.28 -0.9');
    hud.setAttribute('rotation', '0 0 0');

    // Background plane
    const bg = document.createElement('a-plane');
    bg.setAttribute('width', '1.8');
    bg.setAttribute('height', '0.18');
    bg.setAttribute('color', '#050a18');
    bg.setAttribute('opacity', '0.88');
    bg.setAttribute('position', '0 0 0');
    bg.setAttribute('material', 'transparent:true;opacity:0.88;color:#050a18;shader:flat');
    hud.appendChild(bg);

    // Border
    const border = document.createElement('a-plane');
    border.setAttribute('width', '1.82');
    border.setAttribute('height', '0.20');
    border.setAttribute('material', 'color:#6366f1;transparent:true;opacity:0.5;shader:flat');
    border.setAttribute('position', '0 0 -0.001');
    hud.appendChild(border);

    // Buttons
    const n = BUTTONS.length;
    const totalW = 1.7;
    const btnW = totalW / n;
    const startX = -totalW/2 + btnW/2;

    BUTTONS.forEach((b, i) => {
      const bx = startX + i * btnW;

      // Button background
      const btnBg = document.createElement('a-plane');
      btnBg.setAttribute('width', (btnW * 0.88).toFixed(3));
      btnBg.setAttribute('height', '0.13');
      btnBg.setAttribute('material', 'color:#0d1535;transparent:true;opacity:0.9;shader:flat');
      btnBg.setAttribute('position', `${bx.toFixed(3)} 0 0.002`);
      hud.appendChild(btnBg);

      // Emoji icon
      const icon = document.createElement('a-text');
      icon.setAttribute('value', b.icon);
      icon.setAttribute('align', 'center');
      icon.setAttribute('position', `${bx.toFixed(3)} 0.025 0.005`);
      icon.setAttribute('width', '0.3');
      icon.setAttribute('color', '#ffffff');
      icon.setAttribute('font', 'roboto');
      hud.appendChild(icon);

      // Label text
      const label = document.createElement('a-text');
      label.setAttribute('value', b.label);
      label.setAttribute('align', 'center');
      label.setAttribute('position', `${bx.toFixed(3)} -0.03 0.005`);
      label.setAttribute('width', '0.22');
      label.setAttribute('color', '#9ba4b5');
      label.setAttribute('font', 'roboto');
      hud.appendChild(label);

      // Invisible clickable plane
      const hitbox = document.createElement('a-plane');
      hitbox.setAttribute('width', (btnW * 0.88).toFixed(3));
      hitbox.setAttribute('height', '0.13');
      hitbox.setAttribute('position', `${bx.toFixed(3)} 0 0.006`);
      hitbox.setAttribute('material', 'transparent:true;opacity:0;color:#ffffff;shader:flat');
      hitbox.setAttribute('class', 'clickable');
      hitbox.addEventListener('click', () => { try { eval(b.action); } catch(e){} });
      hud.appendChild(hitbox);
    });

    // Attach to camera entity so it follows head
    cam.appendChild(hud);

    // Hide in desktop mode, show in VR
    hud.setAttribute('visible', 'false');

    const sceneEl = document.querySelector('a-scene');
    sceneEl.addEventListener('enter-vr', () => {
      hud.setAttribute('visible', 'true');
    });
    sceneEl.addEventListener('exit-vr', () => {
      hud.setAttribute('visible', 'false');
    });

    console.log('[v34] VR HUD panel attached to camera');
    return true;
  }

  // Wait for scene to be ready
  function tryBuild(){
    const scene = document.querySelector('a-scene');
    if(!scene){ setTimeout(tryBuild, 500); return; }
    if(scene.hasLoaded){ buildHudPanel(); return; }
    scene.addEventListener('loaded', buildHudPanel, {once:true});
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ()=>setTimeout(tryBuild, 3000));
  else setTimeout(tryBuild, 3000);

  // Also expose toggle
  window.toggleVRHud = function(){
    const hud = document.getElementById('vr-hud-panel');
    if(hud){
      const v = hud.getAttribute('visible');
      hud.setAttribute('visible', v === 'false' || v === false ? 'true' : 'false');
    }
  };

})();

// ══════════════════════════════════════════════════════════════
// 4. POSTER — fix the in-world plane size for high-res texture
//    The new poster is 3840×2160. Ensure the plane is sized
//    correctly for readability and the texture is sharp.
// ══════════════════════════════════════════════════════════════
(function fixPosterInWorld(){
  function applyPosterFix(){
    const scene = document.querySelector('a-scene');
    const assets = document.querySelector('a-assets');
    if(!scene || !assets) return false;

    // Find the poster entity (on back wall z≈9.3)
    let posterEntity = null;
    scene.querySelectorAll('a-entity').forEach(e => {
      const p = e.getAttribute('position');
      if(!p) return;
      const z = parseFloat(p.z ?? (typeof p === 'string' ? p.split(' ')[2] : 0));
      const y = parseFloat(p.y ?? (typeof p === 'string' ? p.split(' ')[1] : 0));
      if(Math.abs(z - 9.3) < 0.5 && Math.abs(y - 2.5) < 0.5) posterEntity = e;
    });

    if(!posterEntity){
      console.log('[v34] poster entity not found yet');
      return false;
    }

    // Update the plane inside the entity
    const plane = posterEntity.querySelector('a-plane');
    if(plane){
      plane.setAttribute('width', '6.4');
      plane.setAttribute('height', '3.6');
      // Force texture refresh
      plane.setAttribute('material', 'src:#posterImg;shader:flat;repeat:1 1;npot:true');
      plane.setAttribute('position', '0 0 0.025');
    }

    // Update outer frame
    const boxes = posterEntity.querySelectorAll('a-box');
    if(boxes[0]){
      boxes[0].setAttribute('width', '6.5');
      boxes[0].setAttribute('height', '3.7');
    }

    // Force the asset to reload the new poster
    const posterImg = document.getElementById('posterImg');
    if(posterImg){
      // Add cache-busting
      const src = posterImg.getAttribute('src') || '/poster.png';
      posterImg.src = src.split('?')[0] + '?v=34';
    }

    console.log('[v34] poster plane resized to 6.4×3.6');
    return true;
  }

  function tryPosterFix(){
    const scene = document.querySelector('a-scene');
    if(!scene){ setTimeout(tryPosterFix, 500); return; }
    if(scene.hasLoaded){ applyPosterFix(); return; }
    scene.addEventListener('loaded', applyPosterFix, {once:true});
  }

  setTimeout(tryPosterFix, 3500);
})();

})(); // end v34
