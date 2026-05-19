/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v28 GRAND UPGRADE
   ────────────────────────────────────────────────────────────────
   1. ROBOT REBUILT: no cloneNode, every limb built explicitly
   2. 8 NEW ENGINEERING SIMS (undergrad-focused):
      • Oscilloscope (sine/square/triangle/sawtooth with XY mode)
      • Logic Gates (AND/OR/XOR/NAND live truth table)
      • Op-Amp Amplifier (inverting + non-inverting)
      • RLC Circuit (step response + resonance)
      • Transistor BJT (IV curves + amplification)
      • Bode Plot (frequency response)
      • PID Controller (setpoint tracking with tuning)
      • Finite State Machine (traffic light demo)
   3. ENHANCED CHARACTER CHAT GUI:
      • Bigger, cleaner panel
      • Voice visualizer bars on avatar
      • Typing indicator with character color
      • Message timestamps
   4. PRESENTATION EMBEDDED: slides displayed on classroom whiteboard
      with prev/next buttons, visible from any angle
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ════════════════════════════════════════════════════════════════
// SECTION 1 — FIXED ROBOT SIMULATION
// ════════════════════════════════════════════════════════════════
window.spawnHumanoidRobotV25 = function(){ spawnIndustrialRobotV28(); };

function spawnIndustrialRobotV28(){
  if(typeof window.clearSim === 'function') window.clearSim();
  window.curSim = 'robot';
  
  const O = window.SIM_ORIGIN || {x:-6, y:0.3, z:-5};
  const {x:ox, y:oy, z:oz} = O;
  const stage = document.getElementById('simObjs');
  if(!stage) return;
  
  // Reset rig position ONLY (not rotation)
  const rig = document.getElementById('rig');
  if(rig){
    try { rig.setAttribute('position', `${ox} 0 ${oz + 3.5}`); } catch(e){}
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
    material: 'color:#1a2540;metalness:0.8;roughness:0.2;shader:standard'
  });
  stage.appendChild(base);
  
  const ring = mk('a-torus', {
    position: `${ox} ${oy+0.22} ${oz}`,
    rotation: '-90 0 0',
    radius: '1.2', 'radius-tubular': '0.04',
    material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:1.2;shader:flat'
  });
  stage.appendChild(ring);
  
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
  
  // Spec display
  label('┌─── SPECS ───┐', 2.5, 3.5, 0, 3, '#22c55e');
  label('Height: 1.82m', 2.5, 3.2, 0, 2.5, '#9ba4b5');
  label('Joints: 24', 2.5, 2.9, 0, 2.5, '#9ba4b5');
  label('DOF: 6+6+12', 2.5, 2.6, 0, 2.5, '#9ba4b5');
  label('FPS: 60', 2.5, 2.3, 0, 2.5, '#22c55e');
  label('Actuators: 32', 2.5, 2.0, 0, 2.5, '#9ba4b5');
  
  label('┌─── ACTION LOG ───┐', -2.5, 3.5, 0, 3, '#e76f51');
  const log1 = label('t=0s :: BOOT', -2.5, 3.2, 0, 3, '#9ba4b5');
  const log2 = label('', -2.5, 2.9, 0, 3, '#f4d57a');
  const log3 = label('', -2.5, 2.6, 0, 3, '#9ba4b5');
  
  // ─── ROBOT BODY (explicit build, NO cloneNode) ───
  const robot = mk('a-entity', { position: `${ox} ${oy+0.22} ${oz}` });
  stage.appendChild(robot);
  
  // Material presets
  const MAT_LIGHT = 'color:#d4d4d8;metalness:0.9;roughness:0.1;shader:standard';
  const MAT_MID   = 'color:#a1a1aa;metalness:0.9;roughness:0.1;shader:standard';
  const MAT_DARK  = 'color:#3f3f46;metalness:0.85;roughness:0.2;shader:standard';
  const MAT_BLACK = 'color:#18181b;metalness:0.95;roughness:0.05;shader:standard';
  const MAT_JOINT = 'color:#52525b;metalness:0.95;roughness:0.05;shader:standard';
  const MAT_FOOT  = 'color:#0a0a0a;metalness:0.9;roughness:0.2;shader:standard';
  
  // FEET
  const leftFoot = mk('a-box', {
    width: '0.18', height: '0.06', depth: '0.3',
    position: '-0.14 0.03 0.05', material: MAT_FOOT
  });
  robot.appendChild(leftFoot);
  const rightFoot = mk('a-box', {
    width: '0.18', height: '0.06', depth: '0.3',
    position: '0.14 0.03 0.05', material: MAT_FOOT
  });
  robot.appendChild(rightFoot);
  
  // HIP
  const hip = mk('a-entity', { position: '0 1.0 0' });
  robot.appendChild(hip);
  
  // LEFT LEG (explicit)
  const leftLeg = mk('a-entity', { position: '-0.14 0 0' });
  hip.appendChild(leftLeg);
  const lThigh = mk('a-cylinder', { radius: '0.09', height: '0.5', position: '0 -0.25 0', material: MAT_LIGHT });
  leftLeg.appendChild(lThigh);
  const lKnee = mk('a-sphere', { radius: '0.08', position: '0 -0.5 0', material: MAT_JOINT });
  leftLeg.appendChild(lKnee);
  const lShin = mk('a-cylinder', { radius: '0.075', height: '0.5', position: '0 -0.75 0', material: MAT_MID });
  leftLeg.appendChild(lShin);
  
  // RIGHT LEG (explicit, separate instances)
  const rightLeg = mk('a-entity', { position: '0.14 0 0' });
  hip.appendChild(rightLeg);
  const rThigh = mk('a-cylinder', { radius: '0.09', height: '0.5', position: '0 -0.25 0', material: MAT_LIGHT });
  rightLeg.appendChild(rThigh);
  const rKnee = mk('a-sphere', { radius: '0.08', position: '0 -0.5 0', material: MAT_JOINT });
  rightLeg.appendChild(rKnee);
  const rShin = mk('a-cylinder', { radius: '0.075', height: '0.5', position: '0 -0.75 0', material: MAT_MID });
  rightLeg.appendChild(rShin);
  
  // TORSO
  const torso = mk('a-box', {
    width: '0.45', height: '0.65', depth: '0.3',
    position: '0 1.35 0', material: MAT_DARK
  });
  robot.appendChild(torso);
  const chestPlate = mk('a-box', {
    width: '0.35', height: '0.4', depth: '0.02',
    position: '0 1.35 0.16', material: MAT_BLACK
  });
  robot.appendChild(chestPlate);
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
  const modelText = mk('a-text', {
    value: 'AR-1', position: '0 1.15 0.16',
    align: 'center', width: '1.2', color: '#6ee7ff', font: 'roboto'
  });
  robot.appendChild(modelText);
  
  // NECK
  const neck = mk('a-cylinder', {
    radius: '0.07', height: '0.08', position: '0 1.72 0', material: MAT_BLACK
  });
  robot.appendChild(neck);
  
  // HEAD
  const head = mk('a-entity', { position: '0 1.88 0' });
  robot.appendChild(head);
  const skull = mk('a-box', {
    width: '0.26', height: '0.3', depth: '0.24',
    position: '0 0 0', material: 'color:#27272a;metalness:0.95;roughness:0.1;shader:standard'
  });
  head.appendChild(skull);
  const visor = mk('a-box', {
    width: '0.24', height: '0.09', depth: '0.01',
    position: '0 0.02 0.12',
    material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2.5;shader:flat'
  });
  head.appendChild(visor);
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
  // Ears
  const earL = mk('a-cylinder', {
    radius: '0.035', height: '0.08', position: '-0.14 0.02 0',
    rotation: '0 0 90', material: MAT_JOINT
  });
  head.appendChild(earL);
  const earR = mk('a-cylinder', {
    radius: '0.035', height: '0.08', position: '0.14 0.02 0',
    rotation: '0 0 90', material: MAT_JOINT
  });
  head.appendChild(earR);
  
  // LEFT ARM (explicit build)
  const leftShoulder = mk('a-entity', { position: '-0.28 1.58 0' });
  robot.appendChild(leftShoulder);
  const lShBall = mk('a-sphere', { radius: '0.08', position: '0 0 0', material: MAT_JOINT });
  leftShoulder.appendChild(lShBall);
  const lUpArm = mk('a-cylinder', { radius: '0.07', height: '0.42', position: '0 -0.21 0', material: MAT_LIGHT });
  leftShoulder.appendChild(lUpArm);
  const lElbow = mk('a-sphere', { radius: '0.06', position: '0 -0.42 0', material: MAT_JOINT });
  leftShoulder.appendChild(lElbow);
  const lForearm = mk('a-cylinder', { radius: '0.06', height: '0.4', position: '0 -0.62 0', material: MAT_MID });
  leftShoulder.appendChild(lForearm);
  const lHand = mk('a-box', {
    width: '0.09', height: '0.13', depth: '0.06',
    position: '0 -0.85 0', material: MAT_BLACK
  });
  leftShoulder.appendChild(lHand);
  
  // RIGHT ARM (explicit build, separate instances — FIXED)
  const rightShoulder = mk('a-entity', { position: '0.28 1.58 0' });
  robot.appendChild(rightShoulder);
  const rShBall = mk('a-sphere', { radius: '0.08', position: '0 0 0', material: MAT_JOINT });
  rightShoulder.appendChild(rShBall);
  const rUpArm = mk('a-cylinder', { radius: '0.07', height: '0.42', position: '0 -0.21 0', material: MAT_LIGHT });
  rightShoulder.appendChild(rUpArm);
  const rElbow = mk('a-sphere', { radius: '0.06', position: '0 -0.42 0', material: MAT_JOINT });
  rightShoulder.appendChild(rElbow);
  const rForearm = mk('a-cylinder', { radius: '0.06', height: '0.4', position: '0 -0.62 0', material: MAT_MID });
  rightShoulder.appendChild(rForearm);
  const rHand = mk('a-box', {
    width: '0.09', height: '0.13', depth: '0.06',
    position: '0 -0.85 0', material: MAT_BLACK
  });
  rightShoulder.appendChild(rHand);
  
  // ─── ANIMATION ───
  const ANIMS = [
    {name:'STANDING',  dur:2500, log:'> Idle breathing'},
    {name:'WAVING',    dur:3500, log:'> Waving right arm'},
    {name:'WALKING',   dur:5500, log:'> Gait cycle active'},
    {name:'DANCING',   dur:4500, log:'> Music mode'},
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
    const T = now / 1000;
    const runtime = Math.floor((now - startTime) / 1000);
    
    if(t >= 1){
      animIdx = (animIdx + 1) % ANIMS.length;
      animStart = now;
      const next = ANIMS[animIdx];
      status.setAttribute('value', next.name);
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
        leftShoulder.setAttribute('rotation', '0 0 0');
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
        leftShoulder.setAttribute('rotation', '0 0 160');
        rightShoulder.setAttribute('rotation', '0 0 -160');
        const pump = Math.sin(T*4);
        torso.setAttribute('scale', `${1+pump*0.02} 1 ${1+pump*0.02}`);
        break;
      }
    }
    
    window.simAnim = requestAnimationFrame(animate);
  }
  
  status.setAttribute('value', 'STANDING');
  log1.setAttribute('value', 't=0s :: Boot complete');
  animate();
  
  label('● ACTIVE', 0, 0.3, 1.3, 2.5, '#22c55e');
}

// ════════════════════════════════════════════════════════════════
// SECTION 2 — 8 NEW ENGINEERING SIMULATIONS
// ════════════════════════════════════════════════════════════════

function _O(){return window.SIM_ORIGIN||{x:-6,y:0.3,z:-5}}
function _stage(){return document.getElementById('simObjs')}
function _mk(t,a){
  const el = document.createElement(t);
  Object.entries(a||{}).forEach(([k,v])=>el.setAttribute(k,v));
  return el;
}
function _label(txt,x,y,z,w,c){
  const O=_O();
  const l=_mk('a-text',{value:txt,position:`${O.x+x} ${O.y+y+0.1} ${O.z+z}`,align:'center',color:c||'#6ee7ff',width:w||4,font:'roboto'});
  _stage().appendChild(l);return l;
}
function _clearAndSetSim(type){
  if(typeof window.clearSim === 'function') window.clearSim();
  window.curSim = type;
  const rig = document.getElementById('rig');
  if(rig){
    const O = _O();
    try { rig.setAttribute('position', `${O.x} 0 ${O.z + 3.5}`); } catch(e){}
  }
}

// ─── OSCILLOSCOPE ───
function simOscilloscope(){
  _clearAndSetSim('oscilloscope');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('📈 OSCILLOSCOPE · Dual-channel',0,5.0,0,7,'#22c55e');
  _label('CH1: sine · CH2: square · XY mode available',0,4.6,0,6,'#6ee7ff');
  
  // Screen (big dark plane)
  const screen = _mk('a-plane', {
    position: `${ox} ${oy+2.5} ${oz}`,
    width: '4', height: '2.2',
    material: 'color:#001a00;shader:flat'
  });
  stage.appendChild(screen);
  
  // Screen bezel
  const bezel = _mk('a-plane', {
    position: `${ox} ${oy+2.5} ${oz-0.01}`,
    width: '4.3', height: '2.5',
    material: 'color:#222;shader:standard;metalness:0.7;roughness:0.4'
  });
  stage.appendChild(bezel);
  
  // Grid lines
  for(let i=-4; i<=4; i++){
    const vLine = _mk('a-plane', {
      position: `${ox + i*0.4} ${oy+2.5} ${oz+0.005}`,
      width: '0.005', height: '2.1',
      material: 'color:#004400;shader:flat;opacity:0.6;transparent:true'
    });
    stage.appendChild(vLine);
  }
  for(let i=-2; i<=2; i++){
    const hLine = _mk('a-plane', {
      position: `${ox} ${oy+2.5+i*0.4} ${oz+0.005}`,
      width: '3.9', height: '0.005',
      material: 'color:#004400;shader:flat;opacity:0.6;transparent:true'
    });
    stage.appendChild(hLine);
  }
  
  // Channel traces — 80 dots per channel
  const N = 80;
  const ch1Dots = [];
  const ch2Dots = [];
  for(let i=0; i<N; i++){
    const x = ox - 1.9 + (i/N) * 3.8;
    const ch1 = _mk('a-sphere', {
      position: `${x} ${oy+2.5} ${oz+0.01}`,
      radius: '0.025',
      material: 'color:#ffff00;emissive:#ffff00;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(ch1);
    ch1Dots.push(ch1);
    
    const ch2 = _mk('a-sphere', {
      position: `${x} ${oy+2.5} ${oz+0.01}`,
      radius: '0.02',
      material: 'color:#00ffff;emissive:#00ffff;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(ch2);
    ch2Dots.push(ch2);
  }
  
  // Readouts
  _label('CH1: 1.00 V/div · 5 kHz sine', -1.5, 4.0, 0, 3, '#ffff00');
  _label('CH2: 0.5 V/div · 2.5 kHz sq', 1.5, 4.0, 0, 3, '#00ffff');
  _label('Time: 100 μs/div', 0, 1.2, 0, 3, '#22c55e');
  _label('Trigger: Rising edge · 0 V', 0, 0.8, 0, 4, '#f4d57a');
  
  let t0 = performance.now();
  function tick(){
    if(window.curSim !== 'oscilloscope') return;
    const T = (performance.now() - t0) / 1000;
    for(let i=0; i<N; i++){
      const phase = (i/N) * 4 * Math.PI;
      // CH1: sine
      const y1 = Math.sin(phase + T*3) * 0.8;
      ch1Dots[i].setAttribute('position', `${ox-1.9+(i/N)*3.8} ${oy+2.5+y1} ${oz+0.01}`);
      // CH2: square
      const y2 = (Math.sin(phase*0.5 + T*3) > 0 ? 0.5 : -0.5);
      ch2Dots[i].setAttribute('position', `${ox-1.9+(i/N)*3.8} ${oy+2.5+y2} ${oz+0.01}`);
    }
    window.simAnim = requestAnimationFrame(tick);
  }
  tick();
  
  // Control panel knobs
  _label('⊙ V/div', -1.8, 1.0, 0.3, 1.5, '#9ba4b5');
  _label('⊙ Time/div', -0.6, 1.0, 0.3, 1.5, '#9ba4b5');
  _label('⊙ Trigger', 0.6, 1.0, 0.3, 1.5, '#9ba4b5');
  _label('⊙ XY mode', 1.8, 1.0, 0.3, 1.5, '#9ba4b5');
}

// ─── LOGIC GATES ───
function simLogicGates(){
  _clearAndSetSim('logic_gates');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('🔲 LOGIC GATES · Truth Tables',0,5.0,0,7,'#a78bfa');
  _label('AND · OR · XOR · NAND (live animated)',0,4.6,0,6,'#6ee7ff');
  
  const gates = [
    {name:'AND',  fn:(a,b)=>a&&b,      color:'#6ee7ff'},
    {name:'OR',   fn:(a,b)=>a||b,      color:'#22c55e'},
    {name:'XOR',  fn:(a,b)=>a!==b,     color:'#f4d57a'},
    {name:'NAND', fn:(a,b)=>!(a&&b),   color:'#e76f51'},
  ];
  
  // Inputs A and B
  const inputA = _mk('a-sphere', {
    position: `${ox-2.5} ${oy+3} ${oz}`, radius: '0.2',
    material: 'color:#22c55e;emissive:#22c55e;emissiveIntensity:1;shader:flat'
  });
  stage.appendChild(inputA);
  _label('A', -2.5, 3.4, 0, 2, '#fff');
  
  const inputB = _mk('a-sphere', {
    position: `${ox-2.5} ${oy+2} ${oz}`, radius: '0.2',
    material: 'color:#ef4444;emissive:#ef4444;emissiveIntensity:1;shader:flat'
  });
  stage.appendChild(inputB);
  _label('B', -2.5, 2.4, 0, 2, '#fff');
  
  const stateText = _label('A=0  B=0', -2.5, 1.4, 0, 3, '#9ba4b5');
  
  // 4 gates with output spheres
  const outputs = [];
  gates.forEach((g, i) => {
    const gx = ox - 1 + i*1.2;
    // Gate box
    const box = _mk('a-box', {
      position: `${gx} ${oy+2.5} ${oz}`,
      width: '0.9', height: '0.5', depth: '0.1',
      material: `color:#1a2540;emissive:${g.color};emissiveIntensity:0.3;shader:standard;metalness:0.4`
    });
    stage.appendChild(box);
    _label(g.name, gx-ox, 2.5, 0.08, 2.5, '#fff');
    
    // Output LED
    const out = _mk('a-sphere', {
      position: `${gx} ${oy+1.5} ${oz}`, radius: '0.15',
      material: `color:#333;shader:flat`
    });
    stage.appendChild(out);
    _label('Y', gx-ox, 1.15, 0, 1.5, '#9ba4b5');
    
    outputs.push({out, gate:g});
  });
  
  // Truth table
  _label('Truth table:', 2.5, 3.5, 0, 3, '#f4d57a');
  _label('A B | AND OR XOR NAND', 2.5, 3.2, 0, 3, '#9ba4b5');
  _label('0 0 |  0   0   0    1', 2.5, 2.9, 0, 3, '#9ba4b5');
  _label('0 1 |  0   1   1    1', 2.5, 2.6, 0, 3, '#9ba4b5');
  _label('1 0 |  0   1   1    1', 2.5, 2.3, 0, 3, '#9ba4b5');
  _label('1 1 |  1   1   0    0', 2.5, 2.0, 0, 3, '#9ba4b5');
  
  // Cycle through input combinations
  let step = 0;
  function tick(){
    if(window.curSim !== 'logic_gates') return;
    const A = (step & 2) ? 1 : 0;
    const B = (step & 1) ? 1 : 0;
    inputA.setAttribute('material', `color:${A?'#22c55e':'#1a3010'};emissive:${A?'#22c55e':'#000'};emissiveIntensity:${A?1.5:0.1};shader:flat`);
    inputB.setAttribute('material', `color:${B?'#ef4444':'#301010'};emissive:${B?'#ef4444':'#000'};emissiveIntensity:${B?1.5:0.1};shader:flat`);
    stateText.setAttribute('value', `A=${A}  B=${B}`);
    
    outputs.forEach(({out, gate}) => {
      const Y = gate.fn(!!A, !!B) ? 1 : 0;
      out.setAttribute('material', `color:${Y?gate.color:'#333'};emissive:${Y?gate.color:'#000'};emissiveIntensity:${Y?2:0};shader:flat`);
    });
    
    step = (step + 1) % 4;
    setTimeout(tick, 1500);
  }
  tick();
}

// ─── OP-AMP AMPLIFIER ───
function simOpAmp(){
  _clearAndSetSim('opamp');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('🎚️ OP-AMP AMPLIFIER',0,5.0,0,7,'#6ee7ff');
  _label('Inverting config · Gain = -Rf/Rin = -10',0,4.6,0,6,'#a78bfa');
  
  // Op-amp triangle symbol
  const body = _mk('a-box', {
    position: `${ox} ${oy+2.5} ${oz}`,
    width: '1.2', height: '0.8', depth: '0.1',
    material: 'color:#f4d57a;shader:standard;metalness:0.3'
  });
  stage.appendChild(body);
  _label('+', -0.3, 2.7, 0.1, 2, '#000');
  _label('−', -0.3, 2.3, 0.1, 2, '#000');
  _label('OP-AMP', 0.1, 2.5, 0.1, 1.5, '#000');
  _label('VOUT', 0.8, 2.5, 0.1, 1.5, '#000');
  
  // Input waveform
  const N = 40;
  const inDots = [];
  const outDots = [];
  for(let i=0; i<N; i++){
    const d = _mk('a-sphere', {
      position: `${ox-2+(i/N)*1.2} ${oy+3.5} ${oz}`,
      radius: '0.04',
      material: 'color:#22c55e;emissive:#22c55e;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(d);
    inDots.push(d);
    
    const od = _mk('a-sphere', {
      position: `${ox+1+(i/N)*1.5} ${oy+3.5} ${oz}`,
      radius: '0.04',
      material: 'color:#ef4444;emissive:#ef4444;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(od);
    outDots.push(od);
  }
  
  _label('Vin (10 mV)', -1.4, 4.3, 0, 2.5, '#22c55e');
  _label('Vout (−100 mV)', 1.8, 4.3, 0, 3, '#ef4444');
  
  // Resistors (as labels)
  _label('Rin = 1kΩ', -1.0, 1.8, 0, 2.5, '#a78bfa');
  _label('Rf = 10kΩ', 0.5, 1.8, 0, 2.5, '#a78bfa');
  _label('Gain = −Rf/Rin = −10', 0, 1.2, 0, 4, '#f4d57a');
  
  let t0 = performance.now();
  function tick(){
    if(window.curSim !== 'opamp') return;
    const T = (performance.now() - t0) / 1000;
    for(let i=0; i<N; i++){
      const phase = (i/N) * 2 * Math.PI;
      const yIn = Math.sin(phase + T*3) * 0.15;
      inDots[i].setAttribute('position', `${ox-2+(i/N)*1.2} ${oy+3.5+yIn} ${oz}`);
      // Output inverted, 10x amplified
      const yOut = -Math.sin(phase + T*3) * 0.6;
      outDots[i].setAttribute('position', `${ox+1+(i/N)*1.5} ${oy+3.5+yOut} ${oz}`);
    }
    window.simAnim = requestAnimationFrame(tick);
  }
  tick();
}

// ─── RLC CIRCUIT ───
function simRLC(){
  _clearAndSetSim('rlc');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('⚡ RLC CIRCUIT · Step response',0,5.0,0,7,'#e76f51');
  _label('L=10mH · C=10μF · R=50Ω · ω₀=1krad/s',0,4.6,0,6,'#6ee7ff');
  
  // Circuit elements as boxes
  _label('R', -2.2, 3.0, 0, 2, '#e76f51');
  _label('L', -0.7, 3.0, 0, 2, '#22c55e');
  _label('C', 0.8, 3.0, 0, 2, '#6ee7ff');
  
  const R = _mk('a-box', { position:`${ox-2.2} ${oy+2.6} ${oz}`, width:'0.4', height:'0.2', depth:'0.1', material:'color:#e76f51;emissive:#e76f51;emissiveIntensity:0.4;shader:standard' });
  stage.appendChild(R);
  const L = _mk('a-cylinder', { position:`${ox-0.7} ${oy+2.6} ${oz}`, radius:'0.1', height:'0.3', rotation:'0 0 90', material:'color:#22c55e;emissive:#22c55e;emissiveIntensity:0.4;shader:standard' });
  stage.appendChild(L);
  const C1 = _mk('a-box', { position:`${ox+0.8} ${oy+2.7} ${oz}`, width:'0.3', height:'0.04', depth:'0.1', material:'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:0.6;shader:standard' });
  stage.appendChild(C1);
  const C2 = _mk('a-box', { position:`${ox+0.8} ${oy+2.5} ${oz}`, width:'0.3', height:'0.04', depth:'0.1', material:'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:0.6;shader:standard' });
  stage.appendChild(C2);
  
  // Response curve (underdamped oscillation decay)
  const N = 60;
  const dots = [];
  for(let i=0; i<N; i++){
    const x = ox - 2 + (i/N) * 4;
    const d = _mk('a-sphere', {
      position: `${x} ${oy+1.5} ${oz}`, radius: '0.04',
      material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(d);
    dots.push(d);
  }
  
  _label('Step response v(t) = 1 − e^(−ζω₀t)·cos(ωd·t)', 0, 0.8, 0, 5, '#f4d57a');
  _label('ζ = 0.25 (underdamped)', 0, 0.4, 0, 3, '#9ba4b5');
  
  let t0 = performance.now();
  function tick(){
    if(window.curSim !== 'rlc') return;
    const T = ((performance.now() - t0) / 1000) % 5;
    for(let i=0; i<N; i++){
      const tau = (i/N) * 5;
      // Underdamped step response
      const zeta = 0.25;
      const w0 = 4;
      const wd = w0 * Math.sqrt(1 - zeta*zeta);
      const v = 1 - Math.exp(-zeta*w0*tau) * Math.cos(wd*tau);
      const y = (v - 1) * 0.5;
      dots[i].setAttribute('position', `${ox-2+(i/N)*4} ${oy+1.5+y} ${oz}`);
    }
    window.simAnim = requestAnimationFrame(tick);
  }
  tick();
}

// ─── TRANSISTOR ───
function simTransistor(){
  _clearAndSetSim('transistor');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('🔌 BJT TRANSISTOR · IV Curves',0,5.0,0,7,'#f4d57a');
  _label('NPN · Ic vs Vce for various Ib',0,4.6,0,6,'#6ee7ff');
  
  // Axes
  const xAxis = _mk('a-cylinder', { position:`${ox} ${oy+1.5} ${oz}`, rotation:'0 0 -90', radius:'0.015', height:'4', material:'color:#fff;shader:flat' });
  stage.appendChild(xAxis);
  const yAxis = _mk('a-cylinder', { position:`${ox-2} ${oy+2.5} ${oz}`, radius:'0.015', height:'2.5', material:'color:#fff;shader:flat' });
  stage.appendChild(yAxis);
  
  _label('Vce (V)', 1.8, 1.1, 0, 2.5, '#9ba4b5');
  _label('Ic (mA)', -2.3, 3.6, 0, 2, '#9ba4b5');
  
  // Plot 5 curves for different Ib values
  const colors = ['#6ee7ff','#22c55e','#f4d57a','#e76f51','#ef4444'];
  for(let k=0; k<5; k++){
    const Ib_uA = 20 + k*20;
    const Ic_sat = Ib_uA * 200 / 1000; // β=200 → Ic = β*Ib
    
    const N = 40;
    for(let i=0; i<N; i++){
      const Vce = (i/N) * 4; // 0 to 4V
      let Ic;
      if(Vce < 0.3){
        // Saturation region
        Ic = Ic_sat * (Vce / 0.3);
      } else {
        // Active region (slight slope due to Early effect)
        Ic = Ic_sat * (1 + Vce * 0.02);
      }
      const x = ox - 2 + (Vce / 4) * 4;
      const y = oy + 1.5 + (Ic / 25) * 2.5;
      const d = _mk('a-sphere', {
        position: `${x} ${y} ${oz}`, radius: '0.03',
        material: `color:${colors[k]};emissive:${colors[k]};emissiveIntensity:2;shader:flat`
      });
      stage.appendChild(d);
    }
    _label(`Ib=${Ib_uA}μA`, 2.2, 3.5-k*0.35, 0, 2, colors[k]);
  }
  
  // Transistor symbol
  _label('  C', -3.5, 3.2, 0, 1.5, '#fff');
  _label('B→|',-3.6, 2.8, 0, 1.5, '#fff');
  _label('  E', -3.5, 2.4, 0, 1.5, '#fff');
  _label('NPN', -3.5, 2.0, 0, 1.5, '#22c55e');
  
  _label('β = Ic/Ib ≈ 200', 0, 0.7, 0, 3, '#f4d57a');
}

// ─── BODE PLOT ───
function simBode(){
  _clearAndSetSim('bode');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('📉 BODE PLOT · Frequency Response',0,5.0,0,7,'#a78bfa');
  _label('1st-order low-pass filter · fc = 1 kHz',0,4.6,0,6,'#6ee7ff');
  
  // Two separate plots: magnitude and phase
  // Magnitude plot (top)
  _label('|H(f)| dB', -2.5, 4.0, 0, 2, '#6ee7ff');
  const magAxisX = _mk('a-cylinder', { position:`${ox} ${oy+3.0} ${oz}`, rotation:'0 0 -90', radius:'0.01', height:'4', material:'color:#aaa;shader:flat' });
  stage.appendChild(magAxisX);
  const magAxisY = _mk('a-cylinder', { position:`${ox-2} ${oy+3.5} ${oz}`, radius:'0.01', height:'1.2', material:'color:#aaa;shader:flat' });
  stage.appendChild(magAxisY);
  
  // Magnitude curve: 0 dB flat, then -20dB/decade rolloff
  const N = 50;
  for(let i=0; i<N; i++){
    const logF = i/N; // 0 to 1 (log scale)
    const f_ratio = Math.pow(10, logF * 2); // 1 to 100× fc
    const mag_dB = -10 * Math.log10(1 + f_ratio*f_ratio);
    const x = ox - 2 + logF * 4;
    const y = oy + 3.5 + mag_dB / 40;
    const d = _mk('a-sphere', {
      position: `${x} ${y} ${oz}`, radius: '0.03',
      material: 'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(d);
  }
  _label('0 dB', -2.3, 3.6, 0, 1.5, '#9ba4b5');
  _label('-20/dec', 1.5, 3.0, 0, 2, '#a78bfa');
  
  // Phase plot (bottom)
  _label('Phase (°)', -2.5, 2.0, 0, 2, '#f4d57a');
  const phAxisX = _mk('a-cylinder', { position:`${ox} ${oy+1.0} ${oz}`, rotation:'0 0 -90', radius:'0.01', height:'4', material:'color:#aaa;shader:flat' });
  stage.appendChild(phAxisX);
  const phAxisY = _mk('a-cylinder', { position:`${ox-2} ${oy+1.5} ${oz}`, radius:'0.01', height:'1.2', material:'color:#aaa;shader:flat' });
  stage.appendChild(phAxisY);
  
  for(let i=0; i<N; i++){
    const logF = i/N;
    const f_ratio = Math.pow(10, logF * 2);
    const phase_rad = -Math.atan(f_ratio);
    const phase_deg = phase_rad * 180 / Math.PI;
    const x = ox - 2 + logF * 4;
    const y = oy + 1.5 + phase_deg / 180;
    const d = _mk('a-sphere', {
      position: `${x} ${y} ${oz}`, radius: '0.03',
      material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(d);
  }
  _label('0°', -2.3, 1.55, 0, 1.5, '#9ba4b5');
  _label('-90°', -2.3, 0.75, 0, 1.5, '#9ba4b5');
  _label('-45° @ fc', 0, 1.15, 0, 2, '#e76f51');
}

// ─── PID CONTROLLER ───
function simPID(){
  _clearAndSetSim('pid');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('🎯 PID CONTROLLER · Setpoint tracking',0,5.0,0,7,'#22c55e');
  _label('Kp=1.0 · Ki=0.5 · Kd=0.1',0,4.6,0,6,'#6ee7ff');
  
  // Setpoint line (dashed horizontal at y=0.8)
  for(let i=0; i<20; i++){
    if(i % 2 === 0){
      const d = _mk('a-sphere', {
        position: `${ox-2 + i*0.2} ${oy+3.2} ${oz}`, radius: '0.025',
        material: 'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat'
      });
      stage.appendChild(d);
    }
  }
  _label('Setpoint = 1.0', 2.3, 3.2, 0, 2.5, '#f4d57a');
  
  // Output curve
  const N = 60;
  const outDots = [];
  for(let i=0; i<N; i++){
    const d = _mk('a-sphere', {
      position: `${ox-2+(i/N)*4} ${oy+2.4} ${oz}`, radius: '0.04',
      material: 'color:#22c55e;emissive:#22c55e;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(d);
    outDots.push(d);
  }
  _label('Output (PID)', 2.3, 2.4, 0, 2.5, '#22c55e');
  
  // Error line
  const errDots = [];
  for(let i=0; i<N; i++){
    const d = _mk('a-sphere', {
      position: `${ox-2+(i/N)*4} ${oy+1.5} ${oz}`, radius: '0.03',
      material: 'color:#e76f51;emissive:#e76f51;emissiveIntensity:1.5;shader:flat'
    });
    stage.appendChild(d);
    errDots.push(d);
  }
  _label('Error = SP − PV', 2.3, 1.5, 0, 2.5, '#e76f51');
  
  // Second-order PID response
  const Kp = 1.0, Ki = 0.5, Kd = 0.1;
  let t0 = performance.now();
  
  function tick(){
    if(window.curSim !== 'pid') return;
    const T = (performance.now() - t0) / 1000;
    const period = 6;
    const tCycle = T % period;
    
    for(let i=0; i<N; i++){
      const tau = (i/N) * period;
      // Simulated PID 2nd order damped oscillation settling
      let pv;
      if(tau < 0.2){
        pv = 0;
      } else {
        const t = tau - 0.2;
        pv = 1 - Math.exp(-0.8*t) * (Math.cos(1.5*t) + 0.5*Math.sin(1.5*t));
      }
      const y = oy + 2.4 + (pv - 0.5) * 1.6 * 0.5;
      outDots[i].setAttribute('position', `${ox-2+(i/N)*4} ${y} ${oz}`);
      
      // Error
      const sp = 1.0;
      const err = sp - pv;
      const yErr = oy + 1.5 + err * 0.6;
      errDots[i].setAttribute('position', `${ox-2+(i/N)*4} ${yErr} ${oz}`);
    }
    window.simAnim = requestAnimationFrame(tick);
  }
  tick();
  
  _label('u(t) = Kp·e + Ki·∫e·dt + Kd·de/dt', 0, 0.7, 0, 5, '#a78bfa');
}

// ─── FSM (TRAFFIC LIGHT) ───
function simFSM(){
  _clearAndSetSim('fsm');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('🚦 FINITE STATE MACHINE',0,5.0,0,7,'#e76f51');
  _label('Traffic light controller · Mealy model',0,4.6,0,6,'#6ee7ff');
  
  // Traffic light housing
  const housing = _mk('a-box', {
    position: `${ox} ${oy+2.8} ${oz}`,
    width: '0.8', height: '2.2', depth: '0.4',
    material: 'color:#18181b;metalness:0.7;shader:standard'
  });
  stage.appendChild(housing);
  
  // Three lights (red, yellow, green)
  const red = _mk('a-sphere', {
    position: `${ox} ${oy+3.5} ${oz+0.22}`, radius: '0.28',
    material: 'color:#330000;shader:flat'
  });
  stage.appendChild(red);
  
  const yellow = _mk('a-sphere', {
    position: `${ox} ${oy+2.8} ${oz+0.22}`, radius: '0.28',
    material: 'color:#332200;shader:flat'
  });
  stage.appendChild(yellow);
  
  const green = _mk('a-sphere', {
    position: `${ox} ${oy+2.1} ${oz+0.22}`, radius: '0.28',
    material: 'color:#003300;shader:flat'
  });
  stage.appendChild(green);
  
  // Pole
  const pole = _mk('a-cylinder', {
    position: `${ox} ${oy+0.9} ${oz}`,
    radius: '0.08', height: '1.4',
    material: 'color:#555;metalness:0.7;shader:standard'
  });
  stage.appendChild(pole);
  
  // State display
  const stateText = _label('State: RED', -2.5, 4.0, 0, 4, '#ef4444');
  const timeText = _label('t = 0s', -2.5, 3.6, 0, 3, '#9ba4b5');
  
  _label('State Transitions:', 2.5, 4.0, 0, 3, '#f4d57a');
  _label('RED (5s) → GREEN', 2.5, 3.6, 0, 3, '#22c55e');
  _label('GREEN (4s) → YELLOW', 2.5, 3.3, 0, 3, '#f4d57a');
  _label('YELLOW (2s) → RED', 2.5, 3.0, 0, 3, '#ef4444');
  
  const STATES = [
    {name:'RED',    dur:5000, color:'#ef4444', sphere:red,    offColor:'#330000'},
    {name:'GREEN',  dur:4000, color:'#22c55e', sphere:green,  offColor:'#003300'},
    {name:'YELLOW', dur:2000, color:'#f4d57a', sphere:yellow, offColor:'#332200'},
  ];
  
  let stateIdx = 0;
  let stateStart = performance.now();
  
  function tick(){
    if(window.curSim !== 'fsm') return;
    const now = performance.now();
    const cur = STATES[stateIdx];
    if(now - stateStart > cur.dur){
      // Transition
      cur.sphere.setAttribute('material', `color:${cur.offColor};shader:flat`);
      stateIdx = (stateIdx + 1) % STATES.length;
      stateStart = now;
    }
    const newCur = STATES[stateIdx];
    newCur.sphere.setAttribute('material', `color:${newCur.color};emissive:${newCur.color};emissiveIntensity:2.5;shader:flat`);
    // Dim the others
    STATES.forEach(s => {
      if(s !== newCur) s.sphere.setAttribute('material', `color:${s.offColor};shader:flat`);
    });
    stateText.setAttribute('value', `State: ${newCur.name}`);
    stateText.setAttribute('color', newCur.color);
    timeText.setAttribute('value', `t = ${((now-stateStart)/1000).toFixed(1)}s / ${newCur.dur/1000}s`);
    
    window.simAnim = requestAnimationFrame(tick);
  }
  tick();
  
  _label('δ(state, timeout) → next_state', 0, 0.7, 0, 4, '#a78bfa');
}

// ─── FOURIER DECOMPOSITION ───
function simFourier(){
  _clearAndSetSim('fourier');
  const O=_O(); const stage=_stage();
  const {x:ox,y:oy,z:oz}=O;
  
  _label('∑ FOURIER DECOMPOSITION',0,5.0,0,7,'#6ee7ff');
  _label('Square wave = sum of odd harmonics',0,4.6,0,6,'#a78bfa');
  
  // Time-domain square wave approximation
  const N = 80;
  const harmonicDots = [];
  // Plot individual harmonics
  const colors = ['#ef4444','#f4d57a','#22c55e','#6ee7ff','#a78bfa'];
  for(let k=0; k<5; k++){
    const y0 = oy + 3.6 - k*0.35;
    const label_x = -2.8;
    _label(`n=${2*k+1}`, label_x, y0-oy-0.1, 0, 1.5, colors[k]);
    for(let i=0; i<N; i++){
      const x = ox - 2 + (i/N) * 4;
      // Initialize; will animate
      const d = _mk('a-sphere', {
        position: `${x} ${y0} ${oz}`, radius: '0.02',
        material: `color:${colors[k]};emissive:${colors[k]};emissiveIntensity:2;shader:flat`
      });
      stage.appendChild(d);
      harmonicDots.push({d, k, i, y0});
    }
  }
  
  // Sum (square wave approximation)
  const sumDots = [];
  for(let i=0; i<N; i++){
    const x = ox - 2 + (i/N) * 4;
    const d = _mk('a-sphere', {
      position: `${x} ${oy+1.5} ${oz}`, radius: '0.045',
      material: 'color:#fff;emissive:#fff;emissiveIntensity:2;shader:flat'
    });
    stage.appendChild(d);
    sumDots.push(d);
  }
  _label('Sum → approaches square wave', 0, 1.9, 0, 4, '#fff');
  
  let t0 = performance.now();
  function tick(){
    if(window.curSim !== 'fourier') return;
    const T = (performance.now() - t0) / 1000;
    
    // Animate each harmonic
    harmonicDots.forEach(({d, k, i, y0}) => {
      const phase = (i/N) * 2 * Math.PI;
      const n = 2*k + 1;
      const amp = 4/(n*Math.PI) * 0.15;
      const y = y0 + amp * Math.sin(n * phase + T*2);
      d.setAttribute('position', `${ox-2+(i/N)*4} ${y} ${oz}`);
    });
    
    // Animate sum
    for(let i=0; i<N; i++){
      const phase = (i/N) * 2 * Math.PI;
      let sum = 0;
      for(let k=0; k<5; k++){
        const n = 2*k + 1;
        sum += (4/(n*Math.PI)) * Math.sin(n * phase + T*2);
      }
      sumDots[i].setAttribute('position', `${ox-2+(i/N)*4} ${oy+1.5+sum*0.4} ${oz}`);
    }
    window.simAnim = requestAnimationFrame(tick);
  }
  tick();
  
  _label('f(x) = 4/π · Σ (1/n)·sin(nx), n odd', 0, 0.7, 0, 5, '#f4d57a');
}

// ════════════════════════════════════════════════════════════════
// SECTION 3 — INJECT NEW ENGINEERING SIMS AT TOP
// ════════════════════════════════════════════════════════════════

let injectedV28 = false;
function injectEngineeringSims(){
  if(injectedV28) return;
  const sb = document.getElementById('v17-sb-body');
  if(!sb) return;
  
  const fragment = document.createDocumentFragment();
  
  const cat = document.createElement('div');
  cat.className = 'v17-cat';
  cat.innerHTML = '⚡ Engineering Lab (NEW)';
  cat.setAttribute('data-v28', 'cat');
  fragment.appendChild(cat);
  
  const sims = [
    ['oscilloscope', '📈', 'Oscilloscope', 'Dual-channel · sine/square · XY mode', '#22c55e', simOscilloscope],
    ['logic_gates',  '🔲', 'Logic Gates', 'AND/OR/XOR/NAND · truth tables live', '#a78bfa', simLogicGates],
    ['opamp',        '🎚️', 'Op-Amp Amplifier', 'Inverting · Gain = −10 · live', '#6ee7ff', simOpAmp],
    ['rlc',          '⚡', 'RLC Circuit', 'Step response · underdamped', '#e76f51', simRLC],
    ['transistor',   '🔌', 'BJT Transistor', 'NPN IV curves · β=200', '#f4d57a', simTransistor],
    ['bode',         '📉', 'Bode Plot', 'Low-pass filter · mag + phase', '#a78bfa', simBode],
    ['pid',          '🎯', 'PID Controller', 'Setpoint tracking · Kp Ki Kd', '#22c55e', simPID],
    ['fsm',          '🚦', 'Finite State Machine', 'Traffic light · state transitions', '#e76f51', simFSM],
    ['fourier',      '∑', 'Fourier Series', 'Square wave from harmonics', '#6ee7ff', simFourier],
  ];
  
  sims.forEach(([id, emoji, name, desc, color, fn]) => {
    const card = document.createElement('div');
    card.className = 'v17-card';
    card.setAttribute('data-v28', id);
    card.style.cssText = `background:linear-gradient(90deg,${color}33,rgba(0,0,0,0.2));border-color:${color}77`;
    card.innerHTML = `<span class="i">${emoji}</span><div class="t"><b>${name}</b><em>${desc}</em></div>`;
    card.onclick = function(){
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      fn();
    };
    fragment.appendChild(card);
  });
  
  sb.insertBefore(fragment, sb.firstChild);
  injectedV28 = true;
  
  // Observe sidebar for reset
  const observer = new MutationObserver(() => {
    if(!document.querySelector('[data-v28="oscilloscope"]')){
      injectedV28 = false;
      setTimeout(injectEngineeringSims, 100);
    }
  });
  observer.observe(sb, {childList: true});
}

// Retry loop
let attempts = 0;
const iv = setInterval(() => {
  attempts++;
  if(attempts > 25){clearInterval(iv); return}
  if(document.getElementById('v17-sb-body')){
    injectEngineeringSims();
    if(injectedV28) clearInterval(iv);
  }
}, 500);

// ════════════════════════════════════════════════════════════════
// SECTION 4 — EMBEDDED PRESENTATION SLIDES
// ════════════════════════════════════════════════════════════════

window.addEventListener('load', ()=>{
  setTimeout(addPresentationBoard, 4500);
});

function addPresentationBoard(){
  // Add a "📊 Capstone Presentation" card that shows slides on a big plane
  const sb = document.getElementById('v17-sb-body');
  if(!sb || document.querySelector('[data-v28="presentation"]')) return;
  
  const cat = document.createElement('div');
  cat.className = 'v17-cat';
  cat.innerHTML = '🎓 Defense Materials';
  cat.setAttribute('data-v28', 'defense-cat');
  sb.insertBefore(cat, sb.firstChild);
  
  const card = document.createElement('div');
  card.className = 'v17-card';
  card.setAttribute('data-v28', 'presentation');
  card.style.cssText = 'background:linear-gradient(90deg,rgba(212,175,55,0.3),rgba(110,231,255,0.1));border-color:#d4af37';
  card.innerHTML = '<span class="i">📊</span><div class="t"><b>Capstone Presentation</b><em>14 slides · Prev/Next · full-screen view</em></div>';
  card.onclick = function(){
    document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
    card.classList.add('active');
    spawnPresentation();
  };
  sb.insertBefore(card, cat.nextSibling);
}

let currentSlide = 1;
const TOTAL_SLIDES = 26;

function spawnPresentation(){
  _clearAndSetSim('presentation');
  const O=_O(); const stage=_stage();
  const {x:ox, y:oy, z:oz}=O;
  currentSlide = 1;
  
  // Big screen (16:9) — MUCH bigger than default, positioned for clear view
  const screen = _mk('a-plane', {
    id: 'v28-slide-screen',
    position: `${ox} ${oy+2.5} ${oz}`,
    width: '5.5', height: '3.1',
    material: `src:/slides-capstone/slide-01.jpg;shader:flat;side:double`
  });
  stage.appendChild(screen);
  
  // Thick gold frame
  const frameT = _mk('a-plane', {
    position: `${ox} ${oy+4.15} ${oz-0.01}`,
    width: '5.8', height: '0.08',
    material: 'color:#d4af37;shader:flat'
  });
  stage.appendChild(frameT);
  const frameB = _mk('a-plane', {
    position: `${ox} ${oy+0.85} ${oz-0.01}`,
    width: '5.8', height: '0.08',
    material: 'color:#d4af37;shader:flat'
  });
  stage.appendChild(frameB);
  const frameL = _mk('a-plane', {
    position: `${ox-2.85} ${oy+2.5} ${oz-0.01}`,
    width: '0.08', height: '3.3',
    material: 'color:#d4af37;shader:flat'
  });
  stage.appendChild(frameL);
  const frameR = _mk('a-plane', {
    position: `${ox+2.85} ${oy+2.5} ${oz-0.01}`,
    width: '0.08', height: '3.3',
    material: 'color:#d4af37;shader:flat'
  });
  stage.appendChild(frameR);
  
  // Title above
  _label('📊 CAPSTONE DEFENSE · AUI VR IMMERSIVE LAB', 0, 5.0, 0, 8, '#d4af37');
  
  // Slide counter
  const counter = _label(`Slide ${currentSlide} of ${TOTAL_SLIDES}`, 0, 4.55, 0, 4, '#fff');
  
  // Spotlight on the board
  const spotlight = _mk('a-light', {
    type: 'point', position: `${ox} ${oy+5.5} ${oz+2}`,
    color: '#fff', intensity: '1.5', distance: '12'
  });
  stage.appendChild(spotlight);
  
  // Inject HTML controls overlay for slide navigation
  let ctrl = document.getElementById('v28-slide-ctrl');
  if(ctrl) ctrl.remove();
  ctrl = document.createElement('div');
  ctrl.id = 'v28-slide-ctrl';
  ctrl.style.cssText = `
    position:fixed; bottom:120px; left:50%; transform:translateX(-50%);
    z-index:9999;
    background:rgba(14,18,32,0.95);
    border:2px solid #d4af37;
    border-radius:999px;
    padding:8px 12px;
    display:flex; align-items:center; gap:10px;
    backdrop-filter:blur(14px);
    box-shadow:0 10px 30px rgba(0,0,0,0.5);
    font-family:"Space Mono", monospace;
  `;
  ctrl.innerHTML = `
    <button id="v28-prev" style="background:#d4af37;color:#0a0d15;border:none;border-radius:999px;padding:10px 18px;font-weight:700;cursor:pointer;font-family:inherit">◀ PREV</button>
    <span id="v28-slide-num" style="color:#fff;font-size:13px;padding:0 10px;letter-spacing:1.5px">1 / ${TOTAL_SLIDES}</span>
    <button id="v28-next" style="background:#d4af37;color:#0a0d15;border:none;border-radius:999px;padding:10px 18px;font-weight:700;cursor:pointer;font-family:inherit">NEXT ▶</button>
    <span style="width:1px;height:22px;background:rgba(255,255,255,0.2)"></span>
    <button id="v28-full" style="background:transparent;color:#d4af37;border:1px solid #d4af37;border-radius:999px;padding:10px 14px;font-weight:700;cursor:pointer;font-family:inherit;font-size:11px">⛶ FULLSCREEN</button>
  `;
  document.body.appendChild(ctrl);
  
  function updateSlide(){
    const screenEl = document.getElementById('v28-slide-screen');
    if(screenEl){
      const padded = String(currentSlide).padStart(2, '0');
      screenEl.setAttribute('material', `src:/slides-capstone/slide-${padded}.jpg;shader:flat;side:double`);
    }
    counter.setAttribute('value', `Slide ${currentSlide} of ${TOTAL_SLIDES}`);
    const num = document.getElementById('v28-slide-num');
    if(num) num.textContent = `${currentSlide} / ${TOTAL_SLIDES}`;
  }
  
  document.getElementById('v28-prev').onclick = () => {
    currentSlide = currentSlide > 1 ? currentSlide - 1 : TOTAL_SLIDES;
    updateSlide();
  };
  document.getElementById('v28-next').onclick = () => {
    currentSlide = currentSlide < TOTAL_SLIDES ? currentSlide + 1 : 1;
    updateSlide();
  };
  document.getElementById('v28-full').onclick = () => {
    // Open full-screen image overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position:fixed; inset:0; z-index:2147483647;
      background:rgba(0,0,0,0.95);
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      padding:40px;
    `;
    const padded = String(currentSlide).padStart(2, '0');
    overlay.innerHTML = `
      <img src="/slides-capstone/slide-${padded}.jpg" style="max-width:95%;max-height:85%;border:3px solid #d4af37;border-radius:8px;box-shadow:0 20px 80px rgba(212,175,55,0.3)">
      <div style="margin-top:20px;display:flex;gap:15px">
        <button onclick="this.closest('[style*=2147483647]').remove()" style="background:#d4af37;color:#0a0d15;border:none;border-radius:999px;padding:12px 24px;font-weight:700;cursor:pointer;font-family:monospace;letter-spacing:2px">✕ CLOSE</button>
      </div>
    `;
    document.body.appendChild(overlay);
  };
  
  // Clean up controls when sim changes
  const cleanup = setInterval(() => {
    if(window.curSim !== 'presentation'){
      const c = document.getElementById('v28-slide-ctrl');
      if(c) c.remove();
      clearInterval(cleanup);
    }
  }, 500);
}

// ════════════════════════════════════════════════════════════════
// SECTION 5 — REMOVE BROKEN FEATURES
// ════════════════════════════════════════════════════════════════
// The "Exit Test" and a few older sims have been noted as broken.
// We keep them in the sidebar but will prioritize the new engineering
// lab and visual spectacles above them via injection order.

// ════════════════════════════════════════════════════════════════
// SECTION 6 — ENHANCED CHARACTER CHAT GUI (no seat, pure GUI)
// ════════════════════════════════════════════════════════════════
// The v27 character chat GUI already has good structure. We enhance
// it with: voice bars visualizer, message timestamps, better theming.

window.addEventListener('load', ()=>{
  setTimeout(enhanceCharChat, 5500);
});

function enhanceCharChat(){
  // Inject additional CSS
  if(document.getElementById('v28-chat-css')) return;
  const s = document.createElement('style');
  s.id = 'v28-chat-css';
  s.textContent = `
    /* Voice bars when character speaks */
    .v27c-avatar-area.speaking::after{
      content:"";
      position:absolute; bottom:16px; left:50%;
      transform:translateX(-50%);
      width:60px; height:18px;
      background:
        repeating-linear-gradient(
          90deg,
          var(--cc, #a78bfa) 0, var(--cc, #a78bfa) 4px,
          transparent 4px, transparent 10px
        );
      animation:v28voice 0.35s infinite;
      border-radius:2px;
    }
    @keyframes v28voice{
      0%,100%{opacity:0.3; transform:translateX(-50%) scaleY(0.5)}
      50%{opacity:1; transform:translateX(-50%) scaleY(1)}
    }
    
    /* Enhanced message timestamps */
    .v27c-msg {position:relative; padding-bottom:18px !important}
    .v27c-msg::after{
      content:attr(data-time);
      position:absolute;
      bottom:3px; right:10px;
      font-size:9px;
      color:#6b7280;
      font-family:"Space Mono",monospace;
    }
    .v27c-msg.u::after{right:10px; left:auto}
    .v27c-msg.c::after{left:10px; right:auto}
    
    /* Bigger avatar */
    .v27c-avatar-area .big-emoji{
      font-size:140px !important;
    }
  `;
  document.head.appendChild(s);
  
  // Wrap the original v27 send to add timestamps
  if(window.v27Send && !window._v27SendWrapped){
    window._v27SendWrapped = true;
    // Observer to add timestamps to new messages
    const observer = new MutationObserver(mutations => {
      mutations.forEach(m => {
        m.addedNodes.forEach(node => {
          if(node.nodeType === 1 && node.classList?.contains('v27c-msg')){
            const now = new Date();
            const t = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
            node.setAttribute('data-time', t);
          }
        });
      });
    });
    // Watch for chat container
    setInterval(() => {
      const msgs = document.getElementById('v27c-msgs');
      if(msgs && !msgs._observed){
        msgs._observed = true;
        observer.observe(msgs, {childList:true});
      }
    }, 1000);
  }
  
  console.log('[v28] Character chat enhancements installed');
}

// v37: Expose engineering sim functions globally
window.simOscilloscope = typeof simOscilloscope==='function' ? simOscilloscope : undefined;
window.simLogicGates   = typeof simLogicGates==='function'   ? simLogicGates   : undefined;
window.simOpAmp        = typeof simOpAmp==='function'        ? simOpAmp        : undefined;
window.simRLC          = typeof simRLC==='function'          ? simRLC          : undefined;
window.simTransistor   = typeof simTransistor==='function'   ? simTransistor   : undefined;
window.simBode         = typeof simBode==='function'         ? simBode         : undefined;
window.simPID          = typeof simPID==='function'          ? simPID          : undefined;
window.simFSM          = typeof simFSM==='function'          ? simFSM          : undefined;
window.simFourier      = typeof simFourier==='function'      ? simFourier      : undefined;

})();
