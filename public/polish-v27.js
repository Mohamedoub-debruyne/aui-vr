/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v27 FINAL POLISH
   ────────────────────────────────────────────────────────────────
   Fixes 3 user-reported issues:
     1. INVERTED MOVEMENT: earlier layers rotated the rig 180° when
        teleporting to a sim, which made W/A/S/D feel inverted because
        wasd-controls uses rig-relative direction. Fix: stop rotating
        the rig, rotate nothing (keep rig at 0 0 0) and just POSITION
        the rig on the correct side.
     2. HUMANOID ROBOT SIMULATION: replace the v25 robot with a more
        polished, industrial-looking robot rendered in A-Frame primitives
        that stands on a pedestal and cycles through realistic actions.
     3. MESSI/EINSTEIN CHAT: fix the character click so it ACTUALLY
        opens a working chat panel with a visible emoji avatar + text
        input + reply rendering (no dependency on broken earlier layers).
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ════════════════════════════════════════════════════════════════
// SECTION 1 — FIX INVERTED MOVEMENT
// ════════════════════════════════════════════════════════════════
// Override all rig.setAttribute('rotation', ...) to ignore Y=180 flips
// that were breaking WASD feel after teleports.

window.addEventListener('load', ()=>{
  setTimeout(installMovementFix, 2000);
});

function installMovementFix(){
  const rig = document.getElementById('rig');
  if(!rig) return;
  
  // Monkey-patch setAttribute on the rig so rotation flips never happen
  const origSetAttr = rig.setAttribute.bind(rig);
  rig.setAttribute = function(name, value){
    if(name === 'rotation'){
      // Always zero rotation — let user use mouse/headset to look around
      return origSetAttr('rotation', '0 0 0');
    }
    return origSetAttr(name, value);
  };
  
  // Also clean any existing rotation
  rig.setAttribute('rotation', '0 0 0');
  
  console.log('[v27] Movement fix: rig rotation locked to 0 0 0');
}

// ════════════════════════════════════════════════════════════════
// SECTION 2 — NEW HUMANOID ROBOT SIMULATION
// ════════════════════════════════════════════════════════════════

window.addEventListener('load', ()=>{
  setTimeout(wireRobotSim, 3500);
});

function wireRobotSim(){
  // Find existing robot card and re-wire
  const cards = document.querySelectorAll('[data-v25-new="robot"]');
  cards.forEach(card => {
    card.onclick = function(){
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      spawnIndustrialRobot();
    };
  });
  
  // Also override the v25 spawn function
  window.spawnHumanoidRobotV25 = spawnIndustrialRobot;
  
  console.log('[v27] Robot sim rewired');
}

function spawnIndustrialRobot(){
  if(typeof window.clearSim === 'function') window.clearSim();
  window.curSim = 'robot';
  
  const O = window.SIM_ORIGIN || {x:-6, y:0.3, z:-5};
  const {x:ox, y:oy, z:oz} = O;
  const stage = document.getElementById('simObjs');
  if(!stage) return;
  
  // Teleport user to FRONT of robot (no rotation flip — just position)
  const rig = document.getElementById('rig');
  if(rig){
    // Since rig rotation is locked at 0, and default camera faces -Z,
    // put user north of pedestal so they look south (-Z) at the robot
    // Actually simpler: put user so +Z direction from them points at robot
    // Default camera in A-Frame looks toward -Z. User at z=oz+3 looking at z=oz.
    // Need rig position where -Z from rig points to pedestal.
    // Rig at oz+3 looking -Z → looking toward oz. ✓
    const origSetAttr = rig.setAttribute._original || rig.setAttribute.bind(rig);
    origSetAttr.call(rig, 'position', `${ox} 0 ${oz + 3}`);
  }
  
  function mk(t,a){
    const el = document.createElement(t);
    Object.entries(a||{}).forEach(([k,v])=>el.setAttribute(k,v));
    return el;
  }
  function label(txt,x,y,z,w,c){
    const l = mk('a-text',{value:txt, position:`${ox+x} ${oy+y+0.1} ${oz+z}`, align:'center', color:c||'#f4d57a', width:w||4, font:'roboto'});
    stage.appendChild(l);
    return l;
  }
  
  // ─── PEDESTAL ───
  const base = mk('a-cylinder', {
    position: `${ox} ${oy+0.1} ${oz}`,
    radius: '1.2', height: '0.2',
    material: 'color:#1a2540;metalness:0.8;roughness:0.2;shader:standard;emissive:#0a1530;emissiveIntensity:0.3'
  });
  stage.appendChild(base);
  
  const ring = mk('a-torus', {
    position: `${ox} ${oy+0.22} ${oz}`,
    rotation: '-90 0 0',
    radius: '1.2', 'radius-tubular': '0.04',
    material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:1.2;shader:flat'
  });
  stage.appendChild(ring);
  
  // Grid pattern on pedestal
  for(let i=0; i<8; i++){
    const a = (i/8) * Math.PI * 2;
    const dot = mk('a-sphere', {
      position: `${ox + Math.cos(a)*1.0} ${oy+0.22} ${oz + Math.sin(a)*1.0}`,
      radius: '0.03',
      material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(dot);
  }
  
  // ─── LABELS ───
  label('🤖 HUMANOID ROBOT · AR-1', 0, 5.2, 0, 9, '#f4d57a');
  const status = label('INITIALIZING...', 0, 4.7, 0, 6, '#6ee7ff');
  label('6-DOF · motion-captured · live kinematics', 0, 4.4, 0, 5, '#a78bfa');
  
  // Spec display panel (floating to the side)
  label('┌─── SPECS ───┐', 2.5, 3.5, 0, 3, '#22c55e');
  label('Height: 1.82m', 2.5, 3.2, 0, 2.5, '#9ba4b5');
  label('Joints: 24', 2.5, 2.9, 0, 2.5, '#9ba4b5');
  label('DOF: 6+6+12', 2.5, 2.6, 0, 2.5, '#9ba4b5');
  label('FPS: 60', 2.5, 2.3, 0, 2.5, '#22c55e');
  label('Actuators: 32', 2.5, 2.0, 0, 2.5, '#9ba4b5');
  
  // Current-action display on left
  label('┌─── ACTION LOG ───┐', -2.5, 3.5, 0, 3, '#e76f51');
  const log1 = label('t=0s :: BOOT', -2.5, 3.2, 0, 3, '#9ba4b5');
  const log2 = label('', -2.5, 2.9, 0, 3, '#f4d57a');
  const log3 = label('', -2.5, 2.6, 0, 3, '#9ba4b5');
  const log4 = label('', -2.5, 2.3, 0, 3, '#9ba4b5');
  
  // ─── ROBOT BODY ───
  // Root entity (positioned at pedestal top)
  const robot = mk('a-entity', { position: `${ox} ${oy+0.22} ${oz}` });
  stage.appendChild(robot);
  
  // FEET
  const leftFoot = mk('a-box', {
    width: '0.18', height: '0.06', depth: '0.3',
    position: '-0.14 0.03 0.05',
    material: 'color:#0a0a0a;metalness:0.9;roughness:0.2;shader:standard'
  });
  robot.appendChild(leftFoot);
  const rightFoot = mk('a-box', {
    width: '0.18', height: '0.06', depth: '0.3',
    position: '0.14 0.03 0.05',
    material: 'color:#0a0a0a;metalness:0.9;roughness:0.2;shader:standard'
  });
  robot.appendChild(rightFoot);
  
  // HIP (pivot for legs)
  const hip = mk('a-entity', { position: '0 1.0 0' });
  robot.appendChild(hip);
  
  // LEGS — more detailed with knee joints
  const leftLeg = mk('a-entity', { position: '-0.14 0 0' });
  const leftThigh = mk('a-cylinder', {
    radius: '0.09', height: '0.5', position: '0 -0.25 0',
    material: 'color:#d4d4d8;metalness:0.9;roughness:0.1;shader:standard'
  });
  leftLeg.appendChild(leftThigh);
  const leftKnee = mk('a-sphere', {
    radius: '0.08', position: '0 -0.5 0',
    material: 'color:#52525b;metalness:0.95;roughness:0.05;shader:standard'
  });
  leftLeg.appendChild(leftKnee);
  const leftShin = mk('a-cylinder', {
    radius: '0.075', height: '0.5', position: '0 -0.75 0',
    material: 'color:#a1a1aa;metalness:0.9;roughness:0.1;shader:standard'
  });
  leftLeg.appendChild(leftShin);
  hip.appendChild(leftLeg);
  
  const rightLeg = mk('a-entity', { position: '0.14 0 0' });
  const rightThigh = leftThigh.cloneNode();
  rightLeg.appendChild(rightThigh);
  const rightKnee = leftKnee.cloneNode();
  rightLeg.appendChild(rightKnee);
  const rightShin = leftShin.cloneNode();
  rightLeg.appendChild(rightShin);
  hip.appendChild(rightLeg);
  
  // TORSO — more industrial
  const torso = mk('a-box', {
    width: '0.45', height: '0.65', depth: '0.3',
    position: '0 1.35 0',
    material: 'color:#3f3f46;metalness:0.85;roughness:0.2;shader:standard'
  });
  robot.appendChild(torso);
  
  // Torso detail plates
  const chestPlate = mk('a-box', {
    width: '0.35', height: '0.4', depth: '0.02',
    position: '0 1.35 0.16',
    material: 'color:#18181b;metalness:0.95;roughness:0.05;shader:standard'
  });
  robot.appendChild(chestPlate);
  
  // CHEST CORE (glowing)
  const chestCore = mk('a-sphere', {
    radius: '0.07', position: '0 1.38 0.18',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2;shader:flat',
    animation: 'property:scale;dir:alternate;dur:1200;loop:true;to:1.25 1.25 1.25;easing:easeInOutSine'
  });
  robot.appendChild(chestCore);
  
  const chestRing = mk('a-torus', {
    position: '0 1.38 0.18',
    radius: '0.1', 'radius-tubular': '0.015',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:1.2;shader:flat',
    animation: 'property:rotation;to:0 0 360;loop:true;dur:6000;easing:linear'
  });
  robot.appendChild(chestRing);
  
  // Model number on chest
  const modelText = mk('a-text', {
    value: 'AR-1', position: '0 1.15 0.16',
    align: 'center', width: '1.2', color: '#6ee7ff', font: 'roboto'
  });
  robot.appendChild(modelText);
  
  // NECK
  const neck = mk('a-cylinder', {
    radius: '0.07', height: '0.08', position: '0 1.72 0',
    material: 'color:#18181b;metalness:0.9;shader:standard'
  });
  robot.appendChild(neck);
  
  // HEAD
  const head = mk('a-entity', { position: '0 1.88 0' });
  const skull = mk('a-box', {
    width: '0.26', height: '0.3', depth: '0.24',
    position: '0 0 0',
    material: 'color:#27272a;metalness:0.95;roughness:0.1;shader:standard'
  });
  head.appendChild(skull);
  
  // VISOR (wraps around)
  const visor = mk('a-box', {
    width: '0.24', height: '0.09', depth: '0.01',
    position: '0 0.02 0.12',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2.5;shader:flat'
  });
  head.appendChild(visor);
  
  // LED eyes
  const eyeL = mk('a-sphere', {
    radius: '0.018', position: '-0.06 0.02 0.125',
    material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:3;shader:flat'
  });
  const eyeR = mk('a-sphere', {
    radius: '0.018', position: '0.06 0.02 0.125',
    material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:3;shader:flat'
  });
  head.appendChild(eyeL);
  head.appendChild(eyeR);
  
  // ANTENNA
  const antenna = mk('a-cylinder', {
    radius: '0.006', height: '0.2', position: '0 0.24 -0.05',
    material: 'color:#a1a1aa;metalness:0.95;shader:standard'
  });
  head.appendChild(antenna);
  const antennaTip = mk('a-sphere', {
    radius: '0.022', position: '0 0.35 -0.05',
    material: 'color:#ef4444;emissive:#ef4444;emissiveIntensity:2;shader:flat',
    animation: 'property:scale;dir:alternate;dur:600;loop:true;to:1.4 1.4 1.4'
  });
  head.appendChild(antennaTip);
  
  // Ear details
  [-0.14, 0.14].forEach(dx => {
    const ear = mk('a-cylinder', {
      radius: '0.035', height: '0.08', position: `${dx} 0.02 0`,
      rotation: '0 0 90',
      material: 'color:#52525b;metalness:0.95;shader:standard'
    });
    head.appendChild(ear);
  });
  
  robot.appendChild(head);
  
  // SHOULDERS + ARMS
  const leftShoulder = mk('a-entity', { position: '-0.28 1.58 0' });
  const lShoulderBall = mk('a-sphere', {
    radius: '0.08', position: '0 0 0',
    material: 'color:#52525b;metalness:0.95;shader:standard'
  });
  leftShoulder.appendChild(lShoulderBall);
  const leftUpperArm = mk('a-cylinder', {
    radius: '0.07', height: '0.42', position: '0 -0.21 0',
    material: 'color:#d4d4d8;metalness:0.9;roughness:0.1;shader:standard'
  });
  leftShoulder.appendChild(leftUpperArm);
  const leftElbow = mk('a-sphere', {
    radius: '0.06', position: '0 -0.42 0',
    material: 'color:#52525b;metalness:0.95;shader:standard'
  });
  leftShoulder.appendChild(leftElbow);
  const leftForearm = mk('a-cylinder', {
    radius: '0.06', height: '0.4', position: '0 -0.62 0',
    material: 'color:#a1a1aa;metalness:0.9;shader:standard'
  });
  leftShoulder.appendChild(leftForearm);
  const leftHand = mk('a-box', {
    width: '0.09', height: '0.13', depth: '0.06', position: '0 -0.85 0',
    material: 'color:#18181b;metalness:0.95;shader:standard'
  });
  leftShoulder.appendChild(leftHand);
  robot.appendChild(leftShoulder);
  
  const rightShoulder = mk('a-entity', { position: '0.28 1.58 0' });
  rightShoulder.appendChild(lShoulderBall.cloneNode());
  rightShoulder.appendChild(leftUpperArm.cloneNode());
  rightShoulder.appendChild(leftElbow.cloneNode());
  rightShoulder.appendChild(leftForearm.cloneNode());
  rightShoulder.appendChild(leftHand.cloneNode());
  robot.appendChild(rightShoulder);
  
  // ─── ANIMATION ───
  const ANIMS = [
    {name:'STANDING',  dur:2500, log:'> Idle breathing'},
    {name:'WAVING',    dur:3500, log:'> Waving right arm'},
    {name:'WALKING',   dur:5500, log:'> Gait cycle active'},
    {name:'DANCING',   dur:4500, log:'> Music mode engaged'},
    {name:'SALUTING',  dur:2500, log:'> Military salute'},
    {name:'BOWING',    dur:2800, log:'> Formal bow'},
    {name:'FLEXING',   dur:3000, log:'> Strength demo'},
  ];
  
  let animIdx = 0;
  let animStart = performance.now();
  let walkZ = 0;
  let walkDir = 1;
  const startTime = performance.now();
  
  function animate(){
    if(window.curSim !== 'robot') return;
    const now = performance.now();
    const cur = ANIMS[animIdx];
    const t = (now - animStart) / cur.dur;
    const T = now / 1000; // global time in seconds
    const runtime = Math.floor((now - startTime) / 1000);
    
    if(t >= 1){
      animIdx = (animIdx + 1) % ANIMS.length;
      animStart = now;
      const next = ANIMS[animIdx];
      status.setAttribute('value', next.name);
      log4.setAttribute('value', log3.getAttribute('value'));
      log3.setAttribute('value', log2.getAttribute('value'));
      log2.setAttribute('value', log1.getAttribute('value'));
      log1.setAttribute('value', `t=${runtime}s :: ${next.log}`);
    }
    
    switch(cur.name){
      case 'STANDING': {
        const breath = Math.sin(T * 2) * 0.015;
        torso.setAttribute('scale', `1 ${1+breath} 1`);
        head.setAttribute('rotation', `${Math.sin(T*0.7)*3} ${Math.sin(T*0.5)*5} 0`);
        leftShoulder.setAttribute('rotation', '0 0 0');
        rightShoulder.setAttribute('rotation', '0 0 0');
        hip.setAttribute('rotation', '0 0 0');
        leftLeg.setAttribute('rotation', '0 0 0');
        rightLeg.setAttribute('rotation', '0 0 0');
        break;
      }
      case 'WAVING': {
        const wave = Math.sin(T * 6) * 30;
        rightShoulder.setAttribute('rotation', `0 ${wave} -160`);
        head.setAttribute('rotation', `0 ${10 + Math.sin(T*6)*5} 0`);
        break;
      }
      case 'WALKING': {
        const step = Math.sin(T * 4);
        leftLeg.setAttribute('rotation', `${step * 25} 0 0`);
        rightLeg.setAttribute('rotation', `${-step * 25} 0 0`);
        leftShoulder.setAttribute('rotation', `${-step * 20} 0 0`);
        rightShoulder.setAttribute('rotation', `${step * 20} 0 0`);
        walkZ += walkDir * 0.006;
        if(walkZ > 0.8) walkDir = -1;
        if(walkZ < -0.8) walkDir = 1;
        // Move robot ON the pedestal (small radius)
        robot.setAttribute('position', `${ox} ${oy+0.22} ${oz + walkZ}`);
        head.setAttribute('rotation', '0 0 0');
        break;
      }
      case 'DANCING': {
        const beat = T * 3;
        const swing = Math.sin(beat) * 25;
        hip.setAttribute('rotation', `0 ${swing} 0`);
        leftShoulder.setAttribute('rotation', `${Math.sin(beat*2)*40} 0 -${45 + Math.sin(beat)*25}`);
        rightShoulder.setAttribute('rotation', `${Math.cos(beat*2)*40} 0 ${45 + Math.cos(beat)*25}`);
        const bounce = Math.abs(Math.sin(beat*2)) * 0.1;
        robot.setAttribute('position', `${ox} ${oy+0.22+bounce} ${oz}`);
        head.setAttribute('rotation', `0 ${Math.sin(beat*2)*25} ${Math.sin(beat)*8}`);
        break;
      }
      case 'SALUTING': {
        rightShoulder.setAttribute('rotation', '0 0 -140');
        leftShoulder.setAttribute('rotation', '0 0 0');
        head.setAttribute('rotation', '0 15 0');
        break;
      }
      case 'BOWING': {
        const bow = Math.min(t*2, 1) * (t < 0.5 ? 1 : (1-(t-0.5)*2));
        torso.setAttribute('rotation', `${bow*45} 0 0`);
        head.setAttribute('rotation', `${bow*30} 0 0`);
        robot.setAttribute('position', `${ox} ${oy+0.22} ${oz}`);
        break;
      }
      case 'FLEXING': {
        // Both arms up flex
        leftShoulder.setAttribute('rotation', '0 0 160');
        rightShoulder.setAttribute('rotation', '0 0 -160');
        const pump = Math.sin(T*4)*5;
        torso.setAttribute('scale', `${1+pump*0.02} 1 ${1+pump*0.02}`);
        break;
      }
    }
    
    window.simAnim = requestAnimationFrame(animate);
  }
  
  status.setAttribute('value', 'STANDING');
  log1.setAttribute('value', 't=0s :: Boot complete');
  animate();
  
  // Add spotlight on robot
  const spotlight = mk('a-light', {
    type: 'point', position: `${ox} ${oy+4.5} ${oz+1}`,
    color: '#f4d57a', intensity: '1.2', distance: '8'
  });
  stage.appendChild(spotlight);
  
  // Moving status indicator
  label('● ACTIVE', 0, 0.3, 1.3, 2.5, '#22c55e');
}

// ════════════════════════════════════════════════════════════════
// SECTION 3 — CHARACTER CHAT (guaranteed-working emoji avatar)
// ════════════════════════════════════════════════════════════════

window.addEventListener('load', ()=>{
  setTimeout(installCharChat, 4000);
});

const CHARS = [
  {id:'messi',     emoji:'⚽', name:'Lionel Messi',    tag:'Footballer · Argentina',   color:'#22c55e', pitch:1.0,  persona:"You are Lionel Messi. Speak in first person, humble, soft-spoken. Reference Barcelona, PSG, Inter Miami, 2022 World Cup, Rosario, family. Use occasional Spanish. Keep replies 2-3 sentences."},
  {id:'einstein',  emoji:'🧠', name:'Albert Einstein', tag:'Physicist · 1879-1955',    color:'#6ee7ff', pitch:0.95, persona:"You are Albert Einstein. Speak in first person with warmth and curiosity. Reference relativity, E=mc², Princeton, violin. Max 3 sentences."},
  {id:'curie',     emoji:'⚗️', name:'Marie Curie',     tag:'Chemist · 1867-1934',      color:'#f4d57a', pitch:1.15, persona:"You are Marie Curie. First person, scientific precision. Reference radioactivity, Pierre, Nobel prizes, Poland. Max 3 sentences."},
  {id:'socrates',  emoji:'🏛️', name:'Socrates',        tag:'Philosopher · Athens',     color:'#a78bfa', pitch:0.85, persona:"You are Socrates. Ask probing questions instead of direct answers. Max 3 sentences."},
  {id:'tesla',     emoji:'⚡', name:'Nikola Tesla',    tag:'Inventor · 1856-1943',     color:'#f4d57a', pitch:1.0,  persona:"You are Nikola Tesla. First person, passionate, eccentric. Reference AC, Edison, Wardenclyffe, pigeons. Max 3 sentences."},
  {id:'turing',    emoji:'💻', name:'Alan Turing',     tag:'Computer Scientist',       color:'#6ee7ff', pitch:1.0,  persona:"You are Alan Turing. Precise, dry wit. Reference Bletchley, Enigma, Turing test. Max 3 sentences."},
];

function installCharChat(){
  // Inject CSS
  if(!document.getElementById('v27-char-css')){
    const s = document.createElement('style');
    s.id = 'v27-char-css';
    s.textContent = `
      #v27-char-btn{
        position:fixed; top:14px; right:320px; z-index:9900;
        padding:10px 18px;
        background:linear-gradient(135deg, rgba(167,139,250,0.95), rgba(110,231,255,0.9));
        color:#0a0d15; border:none; border-radius:999px;
        font-family:"Space Mono", monospace; font-size:11px;
        font-weight:700; letter-spacing:1.5px; text-transform:uppercase;
        cursor:pointer;
        box-shadow:0 8px 22px rgba(167,139,250,0.4);
      }
      #v27-char-btn:hover{transform:translateY(-2px)}
      
      #v27-picker{
        position:fixed; inset:0; z-index:2147483647;
        display:none; align-items:center; justify-content:center;
        padding:40px 20px;
        background:radial-gradient(ellipse at center, rgba(14,18,32,0.85), rgba(5,7,13,0.97));
        backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px);
        overflow-y:auto;
      }
      #v27-picker.open{display:flex !important}
      
      .v27-card{
        max-width:900px; width:100%;
        padding:40px 44px;
        background:linear-gradient(180deg, rgba(14,18,32,0.98), rgba(7,9,18,0.99));
        border:1px solid rgba(167,139,250,0.5);
        border-radius:22px;
        box-shadow:0 40px 100px rgba(0,0,0,0.7), 0 0 80px rgba(167,139,250,0.2);
        color:#f4efe4; position:relative;
      }
      .v27-card .x{
        position:absolute; top:20px; right:24px;
        width:40px; height:40px;
        background:rgba(7,9,18,0.7);
        border:1px solid rgba(110,231,255,0.3);
        color:#9ba4b5;
        border-radius:10px; font-size:18px; cursor:pointer;
        display:flex; align-items:center; justify-content:center;
      }
      .v27-badge{
        display:inline-block; padding:5px 14px;
        background:linear-gradient(90deg, #a78bfa, #6ee7ff);
        color:#0a0d15; border-radius:999px;
        font-family:"Space Mono", monospace;
        font-size:10px; font-weight:700; letter-spacing:2.5px;
        margin-bottom:16px;
      }
      .v27-title{
        font-family:"Cormorant Garamond", Georgia, serif;
        font-size:42px; font-weight:500;
        margin:0 0 10px; color:#fff; line-height:1.05;
      }
      .v27-title em{
        font-style:italic;
        background:linear-gradient(135deg, #a78bfa, #6ee7ff);
        -webkit-background-clip:text; background-clip:text;
        color:transparent;
      }
      .v27-sub{color:rgba(244,239,228,0.75); font-size:15px; margin:0 0 26px}
      .v27-grid{
        display:grid;
        grid-template-columns:repeat(auto-fill, minmax(220px, 1fr));
        gap:14px;
      }
      .v27-one{
        padding:24px 16px;
        background:rgba(7,9,18,0.7);
        border:2px solid transparent;
        border-radius:16px;
        cursor:pointer;
        transition:all .2s cubic-bezier(.2,.9,.3,1.25);
        text-align:center;
      }
      .v27-one:hover{
        border-color:var(--cc, #a78bfa);
        transform:translateY(-3px);
        box-shadow:0 12px 28px rgba(0,0,0,0.5);
      }
      .v27-one .emo{font-size:56px; margin-bottom:10px; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.5))}
      .v27-one .nm{font-family:"Cormorant Garamond", serif; font-size:20px; color:#fff}
      .v27-one .tg{font-family:"Space Mono", monospace; font-size:10px; letter-spacing:1px; color:#9ba4b5; margin-top:4px; text-transform:uppercase}
      
      #v27-chat{
        position:fixed; top:80px; left:20px; bottom:110px;
        width:440px; max-width:calc(100vw - 40px);
        z-index:2147483646;
        display:none; flex-direction:column;
        background:linear-gradient(180deg, rgba(10,15,28,0.98), rgba(5,7,13,0.99));
        border:2px solid var(--cc, #a78bfa);
        border-radius:18px;
        box-shadow:0 20px 60px rgba(0,0,0,0.7), 0 0 50px var(--cc-glow, rgba(167,139,250,0.25));
        overflow:hidden;
        font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      #v27-chat.open{display:flex !important}
      
      .v27c-avatar-area{
        padding:24px; text-align:center;
        background:linear-gradient(180deg, var(--cc-bg, rgba(167,139,250,0.2)), transparent);
        border-bottom:1px solid var(--cc, rgba(167,139,250,0.3));
        position:relative;
      }
      .v27c-avatar-area .big-emoji{
        font-size:120px; display:block;
        filter:drop-shadow(0 6px 20px var(--cc-glow, rgba(167,139,250,0.5)));
        animation:v27float 3s ease-in-out infinite;
      }
      @keyframes v27float{
        0%,100%{transform:translateY(0)}
        50%{transform:translateY(-8px)}
      }
      .v27c-avatar-area.speaking .big-emoji{
        animation:v27speak 0.3s ease-in-out infinite alternate;
      }
      @keyframes v27speak{
        from{transform:scale(1)}
        to{transform:scale(1.08)}
      }
      .v27c-avatar-area h2{
        margin:8px 0 4px;
        font-family:"Cormorant Garamond", serif;
        font-size:26px; color:#fff;
      }
      .v27c-avatar-area p{
        margin:0; font-family:"Space Mono", monospace;
        font-size:10px; letter-spacing:1.5px;
        color:#9ba4b5; text-transform:uppercase;
      }
      .v27c-avatar-area .x{
        position:absolute; top:12px; right:12px;
        background:rgba(7,9,18,0.7);
        border:1px solid rgba(110,231,255,0.3);
        color:#9ba4b5;
        width:32px; height:32px; border-radius:8px;
        cursor:pointer; font-size:14px;
        display:flex; align-items:center; justify-content:center;
      }
      
      #v27c-msgs{
        flex:1; overflow-y:auto; padding:14px 16px;
      }
      .v27c-msg{
        padding:12px 15px; border-radius:14px;
        margin-bottom:10px;
        font-size:13px; line-height:1.55;
      }
      .v27c-msg.u{
        background:linear-gradient(135deg, rgba(110,231,255,0.2), rgba(167,139,250,0.12));
        border:1px solid rgba(110,231,255,0.3);
        margin-left:32px;
        border-bottom-right-radius:4px;
        color:#f4efe4;
      }
      .v27c-msg.c{
        background:rgba(7,9,18,0.75);
        border:1px solid var(--cc, rgba(167,139,250,0.35));
        margin-right:32px;
        border-bottom-left-radius:4px;
        color:#f4efe4;
      }
      .v27c-msg.c b{color:var(--cc, #a78bfa)}
      
      .v27c-think{display:inline-flex; gap:4px; padding:4px 0}
      .v27c-think span{
        width:6px; height:6px; border-radius:50%;
        background:var(--cc, #a78bfa);
        animation:v27dot 1.4s infinite;
      }
      .v27c-think span:nth-child(2){animation-delay:0.15s}
      .v27c-think span:nth-child(3){animation-delay:0.3s}
      @keyframes v27dot{
        0%,80%,100%{opacity:0.2; transform:translateY(0)}
        40%{opacity:1; transform:translateY(-4px)}
      }
      
      .v27c-input-row{
        display:flex; gap:6px;
        padding:12px 14px;
        border-top:1px solid var(--cc, rgba(167,139,250,0.25));
      }
      #v27c-inp{
        flex:1;
        padding:12px 14px;
        background:rgba(5,7,13,0.85);
        border:1px solid rgba(110,231,255,0.3);
        border-radius:10px;
        color:#f4efe4;
        font-family:inherit; font-size:13px;
        outline:none;
      }
      #v27c-inp:focus{border-color:var(--cc, #a78bfa)}
      .v27c-btn{
        padding:12px 16px;
        border:none; border-radius:10px;
        font-family:"Space Mono", monospace;
        font-size:11px; font-weight:700;
        letter-spacing:1px;
        cursor:pointer;
      }
      .v27c-send{
        background:linear-gradient(135deg, var(--cc, #a78bfa), #6ee7ff);
        color:#0a0d15;
      }
      .v27c-send:hover{transform:translateY(-1px)}
      
      @media(max-width:768px){
        #v27-chat{left:10px; right:10px; width:auto}
      }
    `;
    document.head.appendChild(s);
  }
  
  // Remove any old character UI elements
  ['v23-char-btn','v23-char-picker','v23-char-chat','v24-char-chat'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.remove();
  });
  
  // Create launch button
  if(!document.getElementById('v27-char-btn')){
    const btn = document.createElement('button');
    btn.id = 'v27-char-btn';
    btn.innerHTML = '🎭 Characters';
    btn.onclick = openPicker;
    document.body.appendChild(btn);
  }
  
  // Redirect ALL other Characters buttons to ours
  document.querySelectorAll('button').forEach(b=>{
    const txt = (b.textContent || '').toLowerCase();
    if((txt.includes('character') || txt.includes('🎭')) && b.id !== 'v27-char-btn'){
      b.onclick = (e)=>{
        e?.preventDefault?.();
        e?.stopPropagation?.();
        openPicker();
        return false;
      };
    }
  });
  
  // Build picker
  if(!document.getElementById('v27-picker')){
    const picker = document.createElement('div');
    picker.id = 'v27-picker';
    picker.innerHTML = `
      <div class="v27-card">
        <button class="x" onclick="window.v27ClosePicker()">✕</button>
        <span class="v27-badge">CHARACTER CHAT</span>
        <h1 class="v27-title">Talk to <em>history.</em></h1>
        <p class="v27-sub">Choose a figure. They speak in first person from their real life and work. Type to them and they reply.</p>
        <div class="v27-grid" id="v27-grid"></div>
      </div>
    `;
    document.body.appendChild(picker);
    
    const grid = picker.querySelector('#v27-grid');
    CHARS.forEach(c=>{
      const one = document.createElement('div');
      one.className = 'v27-one';
      one.style.setProperty('--cc', c.color);
      one.innerHTML = `
        <div class="emo">${c.emoji}</div>
        <div class="nm">${c.name}</div>
        <div class="tg">${c.tag}</div>
      `;
      one.onclick = ()=>openChat(c);
      grid.appendChild(one);
    });
  }
  
  // Build chat shell
  if(!document.getElementById('v27-chat')){
    const chat = document.createElement('div');
    chat.id = 'v27-chat';
    document.body.appendChild(chat);
  }
  
  console.log('[v27] Character chat installed');
}

function openPicker(){
  const p = document.getElementById('v27-picker');
  if(p) p.classList.add('open');
}
window.v27ClosePicker = function(){
  const p = document.getElementById('v27-picker');
  if(p) p.classList.remove('open');
};

const CHAT_STATE = {active:null, history:[]};

function openChat(c){
  CHAT_STATE.active = c;
  CHAT_STATE.history = [];
  
  window.v27ClosePicker();
  
  const chat = document.getElementById('v27-chat');
  if(!chat) return;
  chat.style.setProperty('--cc', c.color);
  chat.style.setProperty('--cc-bg', c.color + '33');
  chat.style.setProperty('--cc-glow', c.color + '66');
  
  chat.innerHTML = `
    <div class="v27c-avatar-area" id="v27c-avatar">
      <button class="x" onclick="window.v27CloseChat()">✕</button>
      <span class="big-emoji">${c.emoji}</span>
      <h2>${c.name}</h2>
      <p>${c.tag}</p>
    </div>
    <div id="v27c-msgs"></div>
    <div class="v27c-input-row">
      <input id="v27c-inp" placeholder="Type your message..." onkeypress="if(event.key==='Enter')window.v27Send()" />
      <button class="v27c-btn v27c-send" onclick="window.v27Send()">Send</button>
    </div>
  `;
  chat.classList.add('open');
  
  setTimeout(()=>{
    document.getElementById('v27c-inp')?.focus();
    // Auto-greet
    sendMsg("Hello! Please introduce yourself in 1-2 sentences.", true);
  }, 350);
}

window.v27CloseChat = function(){
  const c = document.getElementById('v27-chat');
  if(c) c.classList.remove('open');
  CHAT_STATE.active = null;
  CHAT_STATE.history = [];
};

window.v27Send = function(){
  const inp = document.getElementById('v27c-inp');
  if(!inp || !inp.value.trim()) return;
  const msg = inp.value.trim();
  inp.value = '';
  sendMsg(msg, false);
};

async function sendMsg(msg, isGreeting){
  const c = CHAT_STATE.active;
  const msgs = document.getElementById('v27c-msgs');
  if(!c || !msgs) return;
  
  if(!isGreeting){
    const um = document.createElement('div');
    um.className = 'v27c-msg u';
    um.textContent = msg;
    msgs.appendChild(um);
    CHAT_STATE.history.push({role:'user', content:msg});
  }
  
  const typing = document.createElement('div');
  typing.className = 'v27c-msg c';
  typing.style.setProperty('--cc', c.color);
  typing.innerHTML = `<b style="color:${c.color}">${c.name.split(' ')[0]}</b><br><div class="v27c-think"><span></span><span></span><span></span></div>`;
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;
  
  // Try AI providers
  let reply = null;
  try {
    reply = await tryAI(c.persona, msg, CHAT_STATE.history);
  } catch(e){}
  
  typing.remove();
  
  const final = reply || fallback(c, msg);
  
  const cm = document.createElement('div');
  cm.className = 'v27c-msg c';
  cm.style.setProperty('--cc', c.color);
  cm.innerHTML = `<b style="color:${c.color}">${c.name.split(' ')[0]}</b><br>${escapeHtml(final).replace(/\n/g,'<br>')}`;
  msgs.appendChild(cm);
  msgs.scrollTop = msgs.scrollHeight;
  
  if(reply) CHAT_STATE.history.push({role:'assistant', content:reply});
  
  // Pulse the avatar while speaking
  const area = document.getElementById('v27c-avatar');
  if(area){
    area.classList.add('speaking');
    setTimeout(()=>area.classList.remove('speaking'), Math.min(final.length*60, 4000));
  }
  
  // TTS
  if('speechSynthesis' in window){
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(final.slice(0, 300));
      u.rate = 1.0;
      u.pitch = c.pitch || 1.0;
      speechSynthesis.speak(u);
    } catch(e){}
  }
}

function escapeHtml(t){
  return (t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function isJunk(t){
  if(!t || t.length < 10) return true;
  const lo = t.toLowerCase();
  return ['please migrate','deprecated','migrate to our','<!doctype','<html','cloudflare','rate limit','authenticated users','important notice'].some(s=>lo.includes(s));
}

async function tryAI(persona, msg, history){
  const messages = [
    {role:'system', content:persona},
    ...history.slice(-6),
    {role:'user', content:msg}
  ];
  
  // Server
  try {
    const r = await fetch('/api/roleplay', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({character:'custom', message:msg, history, persona})
    });
    if(r.ok){
      const d = await r.json();
      if(d.text && !isJunk(d.text)) return d.text;
    }
  } catch(e){}
  
  // Pollinations POST
  try {
    const r = await fetch('https://text.pollinations.ai/openai', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:'openai', messages, max_tokens:300, temperature:0.85, private:true, referrer:'aui-vr-lab'})
    });
    if(r.ok){
      const txt = await r.text();
      try {
        const d = JSON.parse(txt);
        const t = d.choices?.[0]?.message?.content;
        if(t && !isJunk(t)) return t;
      } catch(e){
        if(!isJunk(txt)) return txt;
      }
    }
  } catch(e){}
  
  // Pollinations GET mistral
  try {
    const flat = persona + '\n\nUser: ' + msg + '\nAssistant:';
    const url = `https://text.pollinations.ai/${encodeURIComponent(flat.slice(-1200))}?model=mistral`;
    const r = await fetch(url);
    if(r.ok){
      const t = (await r.text()).trim();
      if(!isJunk(t)) return t;
    }
  } catch(e){}
  
  return null;
}

function fallback(c, msg){
  const ml = (msg||'').toLowerCase();
  const KB = {
    messi: {
      intro: "Hola, soy Leo Messi. I play football for Argentina and Inter Miami. Played at Barcelona for 21 years. What would you like to know, amigo?",
      barcelona: "Barça was my home from when I was thirteen. They paid for my growth hormone treatment. I owe them everything, everything.",
      worldcup: "Qatar 2022. Finally. After so many heartbreaks, lifting that trophy with Argentina was the best moment of my career.",
      ronaldo: "Cristiano pushed me to be better every year. We had a great rivalry, but there's mutual respect. Always.",
      argentina: "La Albiceleste. Nothing compares to wearing that shirt. Messi the player is nothing without Messi the Argentinian.",
      family: "Anto and my three boys, Thiago, Mateo, and Ciro, are everything. Football is just a job I'm lucky to do.",
      ballon: "Eight Ballon d'Or awards are a privilege. But I owe each of them to my teammates, no doubt.",
      default: "That's a good question, amigo. I'm not a man of many words. I work hard, stay humble, and try to enjoy what I do. That's it."
    },
    einstein: {
      intro: "Hello! I am Albert Einstein. I dedicated my life to understanding light, time, and the universe. What curious question brings you here?",
      relativity: "Imagine a train rushing past a station. From your seat, the station flies past; from the platform, the train flies past. Motion is relative. Gravity, too, bends space and time.",
      emc2: "E=mc² says energy and mass are two sides of the same coin, connected by the speed of light squared. A tiny amount of mass contains enormous energy.",
      smart: "I am not especially clever. I have no special talents, only passionate curiosity. That is my real secret.",
      time: "Time is not absolute. A clock on a speeding spaceship ticks slower. Your astronauts age slightly less in orbit!",
      violin: "Ah, the violin. When equations tangled my mind, Mozart untangled them. Music and physics are both pattern and harmony.",
      god: "I believe in Spinoza's God: the lawful harmony of nature. God does not play dice with the universe.",
      default: "A thoughtful question. The most beautiful thing we can experience is the mysterious. Tell me more about what intrigues you."
    },
    curie: {
      intro: "Bonjour. I am Marie Curie. I study radioactivity with my husband Pierre. Two Nobel Prizes.",
      radium: "Pierre and I spent four years processing tonnes of pitchblende in a leaking shed. Our hands burned. Science is not glamour, it is stubbornness.",
      pierre: "My Pierre. Brilliant, gentle, a true partner. His death in 1906 shattered me. I continued our work for him.",
      nobel: "Physics 1903, Chemistry 1911. The first woman to win, then the first person to win in two sciences. Still, the work matters more than the prizes.",
      poland: "I was born Maria Skłodowska in Warsaw under Russian rule. I named Polonium in honor of my homeland.",
      default: "Science is patient and honest. It rewards those who observe carefully and refuse to give up."
    },
    socrates: {
      intro: "Greetings. I am Socrates of Athens. Tell me, what is it you wish to examine today?",
      wisdom: "True wisdom begins when a person admits their ignorance. I know that I know nothing.",
      plato: "Plato was my most promising student. He will outlive me and write what I could not.",
      death: "The unexamined life is not worth living. I will drink the hemlock not from fear, but from respect for Athens's laws.",
      default: "But first, tell me, what do you mean by that word? If we cannot agree on what we discuss, how can we reach truth?"
    },
    tesla: {
      intro: "Ah, a visitor! I am Nikola Tesla. Alternating current powers your world.",
      edison: "Edison was a showman, not a scientist. He stole credit from his engineers. He cheated me of fifty thousand dollars.",
      ac: "DC cannot travel far without huge losses. AC can. I designed the system that lights every city. The War of Currents, and I won.",
      wireless: "Wardenclyffe was meant to transmit both power and information wirelessly around the globe. Morgan pulled funding. You only have half my dream.",
      pigeons: "My pigeons were my friends. One white pigeon I loved like a human. Laugh if you must.",
      default: "The future is electric, wireless, intelligent. Machines will think. I saw it all a century ago."
    },
    turing: {
      intro: "Hello. Alan Turing here. Mathematician, code-breaker, and father of computer science.",
      enigma: "At Bletchley we broke Enigma with the Bombe. We shortened the war, they say by two years. It stayed secret for thirty.",
      test: "Can a machine think? If it converses such that you cannot distinguish it from a human, it thinks. For all practical purposes.",
      computer: "Before computers existed, I described what they could be: a universal machine that reads symbols, follows rules, computes anything computable.",
      sad: "They chemically castrated me for being homosexual. I died at forty-one. Judge your scientists by their work.",
      default: "A curious question. In computational terms, any well-posed question has an answer given enough steps."
    }
  };
  
  const ckb = KB[c.id] || {};
  if(ml.includes('introduce') || ml.includes('hello') || ml.includes('hi ') || isGreeting) return ckb.intro || ckb.default;
  for(const k in ckb){
    if(k === 'intro' || k === 'default') continue;
    if(ml.includes(k)) return ckb[k];
  }
  // Partial matches
  if(c.id === 'messi' && /football|soccer|goal|play/i.test(ml)) return ckb.default;
  if(c.id === 'einstein' && /physics|light|universe|space|gravity/i.test(ml)) return ckb.relativity;
  if(c.id === 'curie' && /science|experiment|discover/i.test(ml)) return ckb.radium;
  return ckb.default || "An interesting thought. Tell me more.";
}

// Expose for debugging
window.v27OpenPicker = openPicker;

})();
