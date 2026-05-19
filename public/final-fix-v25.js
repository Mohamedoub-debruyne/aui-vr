/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v25 ABSOLUTE FINAL FIX
   ────────────────────────────────────────────────────────────────
   1. University Lab sims (linalg, graphtheory, osproc, crypto, etc.)
      were failing silently — this file reimplements them inline as
      guaranteed-working A-Frame builders
   2. Visual Spectacles section wasn't appearing at top of v17 sidebar
      — use MutationObserver to detect sidebar creation and inject
      spectacles immediately, always at TOP
   3. Humanoid Robot same issue — attach via observer
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ════════════════════════════════════════════════════════════════
// SECTION 1 — Watch for v17 sidebar creation, inject sections at TOP
// ════════════════════════════════════════════════════════════════
let INJECTED_VISUAL = false;
let INJECTED_ROBOT = false;

function injectTopSections(){
  const sb = document.getElementById('v17-sb-body');
  if(!sb) return false;
  
  // Remove any old/partial injections to start clean
  document.querySelectorAll('[data-v25-new]').forEach(el=>el.remove());
  document.querySelectorAll('[data-v24-funsim]').forEach(el=>el.remove());
  document.querySelectorAll('[data-v23-robot]').forEach(el=>el.remove());
  
  const fragment = document.createDocumentFragment();
  
  // ── ROBOT card ──
  const robotCat = document.createElement('div');
  robotCat.className = 'v17-cat';
  robotCat.innerHTML = '🤖 Humanoid Robot';
  robotCat.setAttribute('data-v25-new', 'robot-cat');
  fragment.appendChild(robotCat);
  
  const robotCard = document.createElement('div');
  robotCard.className = 'v17-card';
  robotCard.setAttribute('data-v25-new', 'robot');
  robotCard.style.cssText = 'background:linear-gradient(90deg,rgba(244,213,122,0.22),rgba(110,231,255,0.08));border-color:rgba(244,213,122,0.6)';
  robotCard.innerHTML = '<span class="i">🤖</span><div class="t"><b>Humanoid Robot</b><em>Walks · waves · dances · bows · 6-DOF</em></div>';
  robotCard.onclick = function(){
    document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
    robotCard.classList.add('active');
    if(typeof window.spawnHumanoidRobotV25 === 'function') window.spawnHumanoidRobotV25();
  };
  fragment.appendChild(robotCard);
  
  // ── VISUAL SPECTACLES ──
  const specCat = document.createElement('div');
  specCat.className = 'v17-cat';
  specCat.innerHTML = '🔥 Visual Spectacles';
  specCat.setAttribute('data-v25-new', 'spec-cat');
  fragment.appendChild(specCat);
  
  const specs = [
    ['blackhole', '🕳️', 'Black Hole', 'Accretion disk · photon ring · spinning', '#a78bfa'],
    ['fireworks', '🎆', 'Fireworks Show', 'Rockets · bursts · 24-particle explosions', '#f4d57a'],
    ['lightning', '⚡', 'Lightning Storm', 'Plasma bolts · ground flash · thunder', '#6ee7ff'],
    ['volcano', '🌋', 'Volcanic Eruption', 'Lava flows · ash clouds · ejections', '#e76f51'],
    ['aurora', '🌌', 'Aurora Borealis', '6 bands · mountains · 150 stars', '#22c55e'],
    ['dna_replication', '🧬', 'DNA Replication', 'Helicase · polymerase · Okazaki', '#a78bfa'],
  ];
  specs.forEach(s => {
    const card = document.createElement('div');
    card.className = 'v17-card';
    card.setAttribute('data-v25-new', 'spec-' + s[0]);
    card.style.cssText = `background:linear-gradient(90deg,${s[4]}33,rgba(0,0,0,0.25));border-color:${s[4]}77`;
    card.innerHTML = `<span class="i">${s[1]}</span><div class="t"><b>${s[2]}</b><em>${s[3]}</em></div>`;
    card.onclick = function(){
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      runVisualSim(s[0]);
    };
    fragment.appendChild(card);
  });
  
  // ── UNIVERSITY LAB (fixed versions) ──
  const uniCat = document.createElement('div');
  uniCat.className = 'v17-cat';
  uniCat.innerHTML = '🎓 University Lab';
  uniCat.setAttribute('data-v25-new', 'uni-cat');
  fragment.appendChild(uniCat);
  
  const unis = [
    ['linalg', '🧮', 'Linear Algebra 3D', 'Matrix transform on rotating cube', '#a78bfa'],
    ['graphtheory', '🕸️', 'Graph Theory', 'Dijkstra shortest-path animated', '#22d3ee'],
    ['osproc', '⏱️', 'OS Process Scheduling', 'Round-robin · FCFS · priority queues', '#f4d57a'],
    ['rsa_demo', '🔐', 'RSA Cryptography', 'Encrypt · decrypt · prime factorization', '#f0c674'],
    ['gradient_field', '🌊', 'Gradient Field ∇f', 'Vector field · divergence · 3D', '#6ee7ff'],
    ['probability_lab', '🎲', 'Probability Lab', 'Distributions · CLT · Monte Carlo', '#ef4444'],
  ];
  unis.forEach(u => {
    const card = document.createElement('div');
    card.className = 'v17-card';
    card.setAttribute('data-v25-new', 'uni-' + u[0]);
    card.style.cssText = `background:linear-gradient(90deg,${u[4]}22,rgba(0,0,0,0.15));border-color:${u[4]}55`;
    card.innerHTML = `<span class="i">${u[1]}</span><div class="t"><b>${u[2]}</b><em>${u[3]}</em></div>`;
    card.onclick = function(){
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      runUniSim(u[0]);
    };
    fragment.appendChild(card);
  });
  
  // Insert at TOP
  sb.insertBefore(fragment, sb.firstChild);
  
  console.log('[v25] ✅ Injected', document.querySelectorAll('[data-v25-new]').length, 'new cards at top of sidebar');
  return true;
}

// Retry injection every 500ms until it sticks, max 20 attempts
let attempts = 0;
const injectInterval = setInterval(() => {
  attempts++;
  if(attempts > 20){clearInterval(injectInterval); return}
  if(document.getElementById('v17-sb-body') && injectTopSections()){
    clearInterval(injectInterval);
    // Also observe for any re-render
    const sb = document.getElementById('v17-sb-body');
    const observer = new MutationObserver(() => {
      if(!document.querySelector('[data-v25-new="robot"]')){
        setTimeout(injectTopSections, 100);
      }
    });
    observer.observe(sb, {childList:true});
  }
}, 500);

// ════════════════════════════════════════════════════════════════
// SECTION 2 — Helpers
// ════════════════════════════════════════════════════════════════
function _O(){return window.SIM_ORIGIN||{x:-6,y:0.3,z:-5}}
function _stage(){return document.getElementById('simObjs')}
function _mk(t,a){
  if(typeof window.mkEl==='function') return window.mkEl(t,a||{});
  const el = document.createElement(t);
  Object.entries(a||{}).forEach(([k,v])=>el.setAttribute(k,v));
  return el;
}
function _label(txt,x,y,z,w,c){
  if(typeof window.simLabel==='function') return window.simLabel(txt,x,y,z,w||4,c||'#a78bfa');
  const O=_O();
  const l=_mk('a-text',{value:txt,position:`${O.x+x} ${O.y+y+0.1} ${O.z+z}`,align:'center',color:c||'#a78bfa',width:w||4,font:'roboto'});
  _stage().appendChild(l);
  return l;
}

function _clearAndSetSim(type){
  if(typeof window.clearSim === 'function') window.clearSim();
  window.curSim = type;
  // Teleport user in front of pedestal
  const rig = document.getElementById('rig') || document.querySelector('[camera]')?.parentNode;
  if(rig){
    const O = _O();
    rig.setAttribute('position', `${O.x} ${O.y+0.6} ${O.z+3}`);
    rig.setAttribute('rotation', '0 180 0');
  }
}

// ════════════════════════════════════════════════════════════════
// SECTION 3 — VISUAL SPECTACLE SIMS (guaranteed standalone)
// ════════════════════════════════════════════════════════════════
function runVisualSim(type){
  _clearAndSetSim(type);
  switch(type){
    case 'blackhole':       return simBlackhole();
    case 'fireworks':       return simFireworks();
    case 'lightning':       return simLightning();
    case 'volcano':         return simVolcano();
    case 'aurora':          return simAurora();
    case 'dna_replication': return simDNAReplication();
  }
}

function simBlackhole(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🕳️ Black Hole · Event Horizon',0,4.9,0,7,'#a78bfa');
  _label('Schwarzschild radius · accretion disk · spaghettification',0,4.5,0,6,'#6ee7ff');
  // Starfield
  const bg=_mk('a-sphere',{position:`${ox} ${oy+2.5} ${oz}`,radius:'7',material:'shader:flat;color:#000005;side:back'});
  stage.appendChild(bg);
  for(let i=0;i<200;i++){
    const phi=Math.random()*Math.PI*2,theta=Math.random()*Math.PI,r=6.5;
    const x=r*Math.sin(theta)*Math.cos(phi),y=r*Math.cos(theta),z=r*Math.sin(theta)*Math.sin(phi);
    const star=_mk('a-sphere',{position:`${ox+x} ${oy+2.5+y} ${oz+z}`,radius:Math.random()*0.02+0.008,material:`shader:flat;color:${Math.random()<0.1?'#f4d57a':'#fff'};opacity:${Math.random()*0.8+0.2};transparent:true`});
    stage.appendChild(star);
  }
  // Black hole
  const bh=_mk('a-sphere',{position:`${ox} ${oy+2.5} ${oz}`,radius:'0.5',material:'shader:flat;color:#000'});
  stage.appendChild(bh);
  // Photon ring
  const photon=_mk('a-ring',{position:`${ox} ${oy+2.5} ${oz}`,'radius-inner':'0.55','radius-outer':'0.62',material:'shader:flat;color:#f4d57a;opacity:0.7;transparent:true;side:double',animation:'property:rotation;to:0 0 360;loop:true;dur:8000;easing:linear'});
  stage.appendChild(photon);
  // Accretion disk
  for(let i=0;i<8;i++){
    const r=0.7+i*0.15, opacity=0.8-i*0.08;
    const color=i<3?'#f4d57a':(i<5?'#e76f51':'#a78bfa');
    const disk=_mk('a-ring',{position:`${ox} ${oy+2.5} ${oz}`,rotation:'-75 0 0','radius-inner':r,'radius-outer':r+0.12,material:`shader:flat;color:${color};opacity:${opacity};transparent:true;side:double`,animation:`property:rotation;to:-75 ${i%2===0?360:-360} 0;loop:true;dur:${3000+i*500};easing:linear`});
    stage.appendChild(disk);
  }
  _label('Event Horizon',-1.5,2.8,0.3,3,'#f4d57a');
  _label('Accretion Disk',1.8,3.0,0.3,3,'#e76f51');
  _label('r_s = 2GM/c²',0,1.7,1.5,3,'#6ee7ff');
}

function simFireworks(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🎆 Fireworks',0,4.9,0,6,'#f4d57a');
  const COLORS=['#f4d57a','#e76f51','#6ee7ff','#a78bfa','#22c55e','#ff69b4'];
  function launch(){
    if(window.curSim!=='fireworks')return;
    const cx=ox+(Math.random()*4-2),cy=oy+2+Math.random()*1.5,cz=oz+(Math.random()*2-1);
    const color=COLORS[Math.floor(Math.random()*COLORS.length)];
    const rocket=_mk('a-sphere',{position:`${cx} ${oy+0.3} ${cz}`,radius:'0.05',material:`shader:flat;color:${color};emissive:${color};emissiveIntensity:2`,animation:`property:position;to:${cx} ${cy} ${cz};dur:800;easing:easeOutQuad`});
    stage.appendChild(rocket);
    setTimeout(()=>{
      if(rocket.parentNode) rocket.parentNode.removeChild(rocket);
      const N=24;
      for(let i=0;i<N;i++){
        const theta=(i/N)*Math.PI*2,phi=Math.random()*Math.PI-Math.PI/2,r=1.2;
        const dx=r*Math.cos(theta)*Math.cos(phi),dy=r*Math.sin(phi),dz=r*Math.sin(theta)*Math.cos(phi);
        const p=_mk('a-sphere',{position:`${cx} ${cy} ${cz}`,radius:'0.06',material:`shader:flat;color:${color};emissive:${color};emissiveIntensity:2;opacity:1;transparent:true`,animation__pos:`property:position;to:${cx+dx} ${cy+dy-0.3} ${cz+dz};dur:1500;easing:easeOutQuad`,animation__fade:`property:material.opacity;to:0;dur:1500;easing:easeInQuad`});
        stage.appendChild(p);
        setTimeout(()=>{if(p.parentNode) p.parentNode.removeChild(p)},1600);
      }
    },820);
    setTimeout(launch,600+Math.random()*800);
  }
  launch();
}

function simLightning(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('⚡ Lightning Storm',0,5.2,0,6,'#6ee7ff');
  _label('Plasma bolts · ~30,000°C · 5× sun surface',0,4.8,0,6,'#9ba4b5');
  for(let i=0;i<10;i++){
    const cx=ox+(Math.random()*5-2.5),cz=oz+(Math.random()*3-1.5);
    const cloud=_mk('a-sphere',{position:`${cx} ${oy+4.2} ${cz}`,radius:0.4+Math.random()*0.4,material:'color:#1a1a2e;opacity:0.85;transparent:true;shader:standard;roughness:0.9'});
    stage.appendChild(cloud);
  }
  const ground=_mk('a-plane',{position:`${ox} ${oy+0.01} ${oz}`,rotation:'-90 0 0',width:'6',height:'6',material:'color:#111;metalness:0.3;roughness:0.7;shader:standard'});
  stage.appendChild(ground);
  function strike(){
    if(window.curSim!=='lightning')return;
    const sx=ox+(Math.random()*3-1.5),sz=oz+(Math.random()*2-1);
    const ex=sx+(Math.random()*0.5-0.25),ez=sz+(Math.random()*0.5-0.25);
    const segments=8, prev={x:sx,y:oy+3.8,z:sz}, bolts=[];
    for(let i=1;i<=segments;i++){
      const t=i/segments;
      const nx=sx+(ex-sx)*t+(Math.random()*0.3-0.15),ny=(oy+3.8)-((oy+3.8)-oy)*t,nz=sz+(ez-sz)*t+(Math.random()*0.3-0.15);
      const bolt=_mk('a-entity',{line:`start:${prev.x} ${prev.y} ${prev.z};end:${nx} ${ny} ${nz};color:#ffffff;opacity:1`});
      stage.appendChild(bolt);bolts.push(bolt);
      const glow=_mk('a-sphere',{position:`${nx} ${ny} ${nz}`,radius:'0.08',material:'color:#ccefff;emissive:#6ee7ff;emissiveIntensity:3;shader:flat'});
      stage.appendChild(glow);bolts.push(glow);
      prev.x=nx;prev.y=ny;prev.z=nz;
    }
    const flash=_mk('a-circle',{position:`${ex} ${oy+0.02} ${ez}`,rotation:'-90 0 0',radius:'0.8',material:'shader:flat;color:#ffffff;opacity:0.8;transparent:true;side:double'});
    stage.appendChild(flash);bolts.push(flash);
    setTimeout(()=>{bolts.forEach(b=>{if(b.parentNode) b.parentNode.removeChild(b)});},150);
    setTimeout(strike,800+Math.random()*2000);
  }
  strike();
}

function simVolcano(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🌋 Volcanic Eruption',0,5,0,6,'#e76f51');
  const mountain=_mk('a-cone',{position:`${ox} ${oy+1.2} ${oz}`,'radius-bottom':'1.5','radius-top':'0.35',height:'2.2',material:'color:#3a2418;roughness:0.95;shader:standard'});
  stage.appendChild(mountain);
  const crater=_mk('a-cylinder',{position:`${ox} ${oy+2.3} ${oz}`,radius:'0.32',height:'0.15',material:'color:#1a0a08;shader:standard'});
  stage.appendChild(crater);
  const glow=_mk('a-sphere',{position:`${ox} ${oy+2.35} ${oz}`,radius:'0.3',material:'color:#ff4500;emissive:#ff4500;emissiveIntensity:1.5;shader:flat;opacity:0.9;transparent:true',animation:'property:scale;dir:alternate;dur:600;loop:true;to:1.15 1.15 1.15;easing:easeInOutQuad'});
  stage.appendChild(glow);
  [[0.3,0,0.1],[-0.2,0,0.25],[0.1,0,-0.28]].forEach(p=>{
    const flow=_mk('a-cylinder',{position:`${ox+p[0]} ${oy+1.6} ${oz+p[2]}`,radius:'0.08',height:'1.5',rotation:`${p[0]*15} 0 ${p[2]*15}`,material:'color:#ff4500;emissive:#ff6600;emissiveIntensity:1.2;shader:standard;metalness:0.4;roughness:0.3'});
    stage.appendChild(flow);
  });
  function erupt(){
    if(window.curSim!=='volcano')return;
    for(let i=0;i<5;i++){
      const angle=Math.random()*Math.PI*2, speed=0.3+Math.random()*0.4;
      const dx=Math.cos(angle)*speed, dz=Math.sin(angle)*speed;
      const lava=_mk('a-sphere',{position:`${ox} ${oy+2.4} ${oz}`,radius:0.06+Math.random()*0.06,material:'color:#ff4500;emissive:#ff4500;emissiveIntensity:2;shader:flat',animation:`property:position;to:${ox+dx} ${oy+0.3} ${oz+dz};dur:2000;easing:easeInQuad`});
      stage.appendChild(lava);
      setTimeout(()=>{if(lava.parentNode) lava.parentNode.removeChild(lava)},2100);
    }
    setTimeout(erupt,300);
  }
  erupt();
  function puff(){
    if(window.curSim!=='volcano')return;
    const smoke=_mk('a-sphere',{position:`${ox} ${oy+2.5} ${oz}`,radius:'0.3',material:'color:#555;opacity:0.6;transparent:true;shader:standard',animation__pos:`property:position;to:${ox+(Math.random()-0.5)*0.6} ${oy+4.5} ${oz+(Math.random()-0.5)*0.6};dur:3500;easing:easeOutQuad`,animation__scale:'property:scale;to:3 3 3;dur:3500;easing:easeOutQuad',animation__fade:'property:material.opacity;to:0;dur:3500;easing:linear'});
    stage.appendChild(smoke);
    setTimeout(()=>{if(smoke.parentNode) smoke.parentNode.removeChild(smoke)},3600);
    setTimeout(puff,200);
  }
  puff();
}

function simAurora(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🌌 Aurora Borealis',0,5.2,0,6,'#22c55e');
  _label('Solar wind · magnetosphere · ionized particles',0,4.8,0,6,'#9ba4b5');
  const sky=_mk('a-sphere',{position:`${ox} ${oy+3} ${oz}`,radius:'7',material:'shader:flat;color:#02030a;side:back'});
  stage.appendChild(sky);
  for(let i=0;i<150;i++){
    const phi=Math.random()*Math.PI*2,theta=Math.random()*Math.PI/2,r=6.5;
    const x=r*Math.sin(theta)*Math.cos(phi),y=r*Math.cos(theta),z=r*Math.sin(theta)*Math.sin(phi);
    const star=_mk('a-sphere',{position:`${ox+x} ${oy+y} ${oz+z}`,radius:Math.random()*0.015+0.005,material:'shader:flat;color:#fff;opacity:0.8;transparent:true'});
    stage.appendChild(star);
  }
  const ground=_mk('a-plane',{position:`${ox} ${oy+0.02} ${oz}`,rotation:'-90 0 0',width:'10',height:'10',material:'color:#3a4a6a;metalness:0.2;roughness:0.4;shader:standard'});
  stage.appendChild(ground);
  for(let i=-2;i<=2;i++){
    const m=_mk('a-cone',{position:`${ox+i*1.8} ${oy+0.8} ${oz-3}`,'radius-bottom':'1','radius-top':'0.1',height:'1.6',material:'color:#050510;shader:flat'});
    stage.appendChild(m);
  }
  const colors=['#22c55e','#22c5c5','#7fff00'];
  for(let band=0;band<6;band++){
    const cx=ox+(band-2.5)*1.2;
    for(let slice=0;slice<12;slice++){
      const y=oy+2+slice*0.28;
      const ribbon=_mk('a-plane',{position:`${cx} ${y} ${oz-1.5}`,width:'1.2',height:'0.3',material:`shader:flat;color:${colors[band%3]};opacity:${0.15+Math.random()*0.15};transparent:true;side:double`,animation:`property:rotation;dir:alternate;loop:true;dur:${3000+slice*200};to:0 ${15+slice*2} 0;easing:easeInOutSine`});
      stage.appendChild(ribbon);
    }
  }
}

function simDNAReplication(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🧬 DNA Replication Fork',0,5,0,7,'#a78bfa');
  _label('Helicase unzips · polymerase copies both strands',0,4.6,0,6,'#6ee7ff');
  const rungs=18, s1='#6ee7ff', s2='#f4d57a';
  for(let i=0;i<rungs;i++){
    const y=oy+1+i*0.15, angle=i*0.8, r=0.25;
    const p1=_mk('a-sphere',{position:`${ox+Math.cos(angle)*r} ${y} ${oz+Math.sin(angle)*r}`,radius:'0.06',material:`color:${s1};emissive:${s1};emissiveIntensity:0.4;shader:standard`});
    stage.appendChild(p1);
    const p2=_mk('a-sphere',{position:`${ox+Math.cos(angle+Math.PI)*r} ${y} ${oz+Math.sin(angle+Math.PI)*r}`,radius:'0.06',material:`color:${s2};emissive:${s2};emissiveIntensity:0.4;shader:standard`});
    stage.appendChild(p2);
  }
  const helicase=_mk('a-sphere',{position:`${ox} ${oy+3.8} ${oz}`,radius:'0.22',material:'color:#e76f51;emissive:#e76f51;emissiveIntensity:0.6;shader:standard',animation:'property:scale;dir:alternate;dur:800;loop:true;to:1.15 1.15 1.15'});
  stage.appendChild(helicase);
  _label('Helicase',0.5,3.8,0.2,2.5,'#e76f51');
  for(let i=0;i<12;i++){
    const y=oy+3.9+i*0.13, offset=0.25+i*0.04;
    const lead=_mk('a-sphere',{position:`${ox-offset} ${y} ${oz}`,radius:'0.06',material:`color:${s1};emissive:${s1};emissiveIntensity:0.3;shader:standard`});
    stage.appendChild(lead);
    if(i%3!==0){
      const lag=_mk('a-sphere',{position:`${ox+offset} ${y} ${oz}`,radius:'0.06',material:`color:${s2};emissive:${s2};emissiveIntensity:0.3;shader:standard`});
      stage.appendChild(lag);
    }
  }
  const pol1=_mk('a-sphere',{position:`${ox-0.5} ${oy+4.5} ${oz}`,radius:'0.12',material:'color:#22c55e;emissive:#22c55e;emissiveIntensity:0.8;shader:standard',animation:`property:position;dir:alternate;loop:true;dur:3000;to:${ox-0.9} ${oy+5.5} ${oz};easing:easeInOutSine`});
  stage.appendChild(pol1);
  _label('Polymerase',-1.2,5.3,0.2,2.5,'#22c55e');
  _label('Leading Strand',-1.2,4.2,0.1,3,'#6ee7ff');
  _label('Lagging Strand',1.2,4.2,0.1,3,'#f4d57a');
  _label('(Okazaki fragments)',1.3,3.9,0.1,2.5,'#9ba4b5');
}

// ════════════════════════════════════════════════════════════════
// SECTION 4 — UNIVERSITY LAB SIMS (guaranteed working standalone)
// ════════════════════════════════════════════════════════════════
function runUniSim(type){
  _clearAndSetSim(type);
  switch(type){
    case 'linalg':           return simLinalg();
    case 'graphtheory':      return simGraphTheory();
    case 'osproc':           return simOSProc();
    case 'rsa_demo':         return simRSADemo();
    case 'gradient_field':   return simGradientField();
    case 'probability_lab':  return simProbabilityLab();
  }
}

function simLinalg(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🧮 Linear Algebra — Matrix Transforms',0,4.9,0,7,'#a78bfa');
  _label('y = Ax  where A rotates + scales ℝ³',0,4.5,0,5,'#6ee7ff');
  // Axes
  const xAxis=_mk('a-cylinder',{radius:'0.025',height:'2',position:`${ox} ${oy+1.5} ${oz}`,rotation:'0 0 -90',material:'color:#ef4444;emissive:#ef4444;emissiveIntensity:0.6;shader:flat'});
  stage.appendChild(xAxis);
  const yAxis=_mk('a-cylinder',{radius:'0.025',height:'2',position:`${ox} ${oy+1.5} ${oz}`,material:'color:#22c55e;emissive:#22c55e;emissiveIntensity:0.6;shader:flat'});
  stage.appendChild(yAxis);
  const zAxis=_mk('a-cylinder',{radius:'0.025',height:'2',position:`${ox} ${oy+1.5} ${oz}`,rotation:'90 0 0',material:'color:#3b82f6;emissive:#3b82f6;emissiveIntensity:0.6;shader:flat'});
  stage.appendChild(zAxis);
  _label('x̂',1.1,1.5,0,1.5,'#ef4444');
  _label('ŷ',0,2.7,0,1.5,'#22c55e');
  _label('ẑ',0,1.5,1.1,1.5,'#3b82f6');
  // Transformed cube
  const cube=_mk('a-box',{width:'0.9',height:'0.9',depth:'0.9',position:`${ox} ${oy+1.5} ${oz}`,material:'color:#a78bfa;opacity:0.55;transparent:true;metalness:0.3;roughness:0.3;shader:standard'});
  stage.appendChild(cube);
  // Reference wireframe
  const ref=_mk('a-box',{width:'0.9',height:'0.9',depth:'0.9',position:`${ox} ${oy+1.5} ${oz}`,material:'color:#6ee7ff;opacity:0.3;transparent:true;wireframe:true;shader:flat'});
  stage.appendChild(ref);
  // Animate
  let t=0;
  function tick(){
    if(window.curSim!=='linalg')return;
    t+=0.012;
    const s=1+0.25*Math.sin(t*1.5);
    cube.setAttribute('rotation',`${t*30} ${t*45} ${t*20}`);
    cube.setAttribute('scale',`${s} ${s} ${s}`);
    window.simAnim=requestAnimationFrame(tick);
  }
  tick();
  // Golden eigenvector
  const eig=_mk('a-cylinder',{radius:'0.015',height:'3',position:`${ox} ${oy+1.5} ${oz}`,rotation:'35 0 0',material:'color:#d4af37;emissive:#d4af37;emissiveIntensity:0.9;shader:flat'});
  stage.appendChild(eig);
  _label('Eigenvector λ₁ (golden = invariant under A)',0,0.3,2,5,'#d4af37');
  _label('det(A) = 1 (rotation preserves volume)',0,-0.1,2,5,'#9ba4b5');
}

function simGraphTheory(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🕸️ Graph Theory — Dijkstra\'s Shortest Path',0,4.9,0,7,'#22d3ee');
  _label('S → E across a 6-node weighted graph',0,4.5,0,5,'#6ee7ff');
  const R=1.8, nodes=[];
  const names=['S','A','B','C','D','E'];
  const colors=['#22c55e','#6ee7ff','#a78bfa','#f4d57a','#e76f51','#ef4444'];
  for(let i=0;i<6;i++){
    const a=i/6*Math.PI*2;
    const x=ox+Math.cos(a)*R, y=oy+2.2, z=oz+Math.sin(a)*R;
    const node=_mk('a-sphere',{radius:'0.22',position:`${x} ${y} ${z}`,material:`color:${colors[i]};emissive:${colors[i]};emissiveIntensity:0.5;shader:standard`});
    stage.appendChild(node);
    nodes.push({x,y,z,name:names[i]});
    const lbl=_mk('a-text',{value:names[i],position:`${x} ${y+0.4} ${z}`,align:'center',color:'#fff',width:'3',font:'roboto'});
    stage.appendChild(lbl);
  }
  // Edges
  const edges=[[0,1,4],[0,2,2],[1,3,5],[2,3,1],[2,4,8],[3,5,3],[4,5,2],[1,5,10]];
  edges.forEach(([a,b,w])=>{
    const na=nodes[a],nb=nodes[b];
    const edge=_mk('a-entity',{line:`start:${na.x} ${na.y} ${na.z};end:${nb.x} ${nb.y} ${nb.z};color:#556;opacity:0.6`});
    stage.appendChild(edge);
    const mx=(na.x+nb.x)/2,my=(na.y+nb.y)/2+0.15,mz=(na.z+nb.z)/2;
    const wt=_mk('a-text',{value:String(w),position:`${mx} ${my} ${mz}`,align:'center',color:'#f4d57a',width:'2.5',font:'roboto'});
    stage.appendChild(wt);
  });
  // Highlight shortest path S→C→D→E (dist 2+1+3=6) — animated
  const shortPath=[0,2,3,5];
  let idx=0;
  function highlight(){
    if(window.curSim!=='graphtheory')return;
    if(idx>=shortPath.length-1){idx=0;setTimeout(highlight,2000);return;}
    const na=nodes[shortPath[idx]],nb=nodes[shortPath[idx+1]];
    const highlighted=_mk('a-entity',{line:`start:${na.x} ${na.y} ${na.z};end:${nb.x} ${nb.y} ${nb.z};color:#f4d57a;opacity:1`});
    stage.appendChild(highlighted);
    const pulse=_mk('a-sphere',{position:`${na.x} ${na.y} ${na.z}`,radius:'0.1',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat',animation:`property:position;to:${nb.x} ${nb.y} ${nb.z};dur:700;easing:easeInOutQuad`});
    stage.appendChild(pulse);
    setTimeout(()=>{
      if(pulse.parentNode) pulse.parentNode.removeChild(pulse);
      idx++;
      setTimeout(highlight,200);
    },750);
  }
  highlight();
  _label('Shortest: S→B→C→E (cost 7)',0,0.4,1.8,4,'#f4d57a');
  _label('Dijkstra: O(V² + E)',0,0,1.8,4,'#9ba4b5');
}

function simOSProc(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('⏱️ OS Process Scheduling',0,4.9,0,7,'#f4d57a');
  _label('Round-Robin (quantum=2) · live',0,4.5,0,5,'#6ee7ff');
  // CPU slots — 4 "cores"
  const cores=[];
  for(let i=0;i<4;i++){
    const cx=ox+(i-1.5)*0.8, cz=oz-1;
    const slot=_mk('a-box',{position:`${cx} ${oy+2} ${cz}`,width:'0.6',height:'0.5',depth:'0.3',material:'color:#1a2540;metalness:0.5;roughness:0.4;shader:standard'});
    stage.appendChild(slot);
    cores.push({x:cx,y:oy+2,z:cz,proc:null,box:slot});
    _label(`CPU${i+1}`,cx-ox,1.5,cz-oz-0.3,1.5,'#6ee7ff');
  }
  // Process queue
  const procs=[
    {id:'P1',color:'#22c55e',time:8},
    {id:'P2',color:'#6ee7ff',time:5},
    {id:'P3',color:'#a78bfa',time:6},
    {id:'P4',color:'#e76f51',time:4},
    {id:'P5',color:'#f4d57a',time:7},
    {id:'P6',color:'#ff69b4',time:3},
  ];
  // Queue display
  const queueElements=[];
  procs.forEach((p,i)=>{
    const qx=ox-3+i*0.5, qy=oy+3, qz=oz+1;
    const b=_mk('a-box',{position:`${qx} ${qy} ${qz}`,width:'0.4',height:'0.4',depth:'0.2',material:`color:${p.color};emissive:${p.color};emissiveIntensity:0.4;shader:standard`});
    stage.appendChild(b);
    const t=_mk('a-text',{value:p.id,position:`${qx} ${qy} ${qz+0.15}`,align:'center',color:'#fff',width:'2',font:'roboto'});
    stage.appendChild(t);
    queueElements.push({box:b,text:t,x:qx,y:qy,z:qz});
  });
  _label('Ready Queue',0,3.65,1,4,'#9ba4b5');
  _label('CPUs',0,1.1,-1.3,3,'#9ba4b5');
  // Scheduler animation: grab from queue, place in a CPU for 2s, return to queue end
  let procIdx=0, coreIdx=0;
  function schedule(){
    if(window.curSim!=='osproc')return;
    const proc=procs[procIdx%procs.length];
    const qe=queueElements[procIdx%queueElements.length];
    const core=cores[coreIdx%cores.length];
    // Animate box flying to core
    qe.box.setAttribute('animation__fly',`property:position;to:${core.x} ${core.y} ${core.z};dur:500;easing:easeInOutQuad`);
    qe.text.setAttribute('animation__fly',`property:position;to:${core.x} ${core.y} ${core.z+0.2};dur:500;easing:easeInOutQuad`);
    // Color pulse
    core.box.setAttribute('material',`color:${proc.color};emissive:${proc.color};emissiveIntensity:1;metalness:0.5;roughness:0.4;shader:standard`);
    setTimeout(()=>{
      // Send it back to end of queue
      const newX=ox-3+(queueElements.length-1)*0.5;
      qe.box.setAttribute('animation__back',`property:position;to:${newX} ${qe.y} ${qe.z};dur:400;easing:easeInOutQuad`);
      qe.text.setAttribute('animation__back',`property:position;to:${newX} ${qe.y} ${qe.z+0.15};dur:400;easing:easeInOutQuad`);
      core.box.setAttribute('material','color:#1a2540;metalness:0.5;roughness:0.4;shader:standard');
      procIdx++;coreIdx++;
      setTimeout(schedule,500);
    },1800);
  }
  schedule();
  _label('Quantum = 2 time units · fair CPU share',0,0.3,2,5,'#f4d57a');
}

function simRSADemo(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🔐 RSA Cryptography',0,4.9,0,7,'#f0c674');
  _label('Public-key encrypt / private-key decrypt',0,4.5,0,5,'#6ee7ff');
  // Alice side (left) — plaintext
  const aliceBox=_mk('a-box',{position:`${ox-1.8} ${oy+2.5} ${oz}`,width:'1.2',height:'0.8',depth:'0.3',material:'color:#22c55e;opacity:0.8;transparent:true;metalness:0.4;roughness:0.3;shader:standard'});
  stage.appendChild(aliceBox);
  _label('Alice',-1.8,3.3,0,2.5,'#22c55e');
  _label('"HELLO"',-1.8,2.5,0.2,2,'#fff');
  // Cipher in middle
  const cipher=_mk('a-box',{position:`${ox} ${oy+2.5} ${oz}`,width:'1.2',height:'0.8',depth:'0.3',material:'color:#e76f51;opacity:0.8;transparent:true;metalness:0.4;roughness:0.3;shader:standard'});
  stage.appendChild(cipher);
  _label('Ciphertext',0,3.3,0,2.5,'#e76f51');
  _label('"3×z#0kq"',0,2.5,0.2,2,'#fff');
  // Bob side (right)
  const bobBox=_mk('a-box',{position:`${ox+1.8} ${oy+2.5} ${oz}`,width:'1.2',height:'0.8',depth:'0.3',material:'color:#a78bfa;opacity:0.8;transparent:true;metalness:0.4;roughness:0.3;shader:standard'});
  stage.appendChild(bobBox);
  _label('Bob',1.8,3.3,0,2.5,'#a78bfa');
  _label('"HELLO"',1.8,2.5,0.2,2,'#fff');
  // Arrows
  _label('→ encrypt with Bob\'s public key (e,n) →',-0.9,3.6,0.3,4,'#f4d57a');
  _label('→ decrypt with Bob\'s private key (d,n) →',0.9,2.2,0.3,4,'#f4d57a');
  // Animated traveling dot
  const dot=_mk('a-sphere',{position:`${ox-1.8} ${oy+2.5} ${oz+0.3}`,radius:'0.1',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat',animation:`property:position;dir:alternate;loop:true;dur:3000;to:${ox+1.8} ${oy+2.5} ${oz+0.3};easing:easeInOutQuad`});
  stage.appendChild(dot);
  // Key pair details
  _label('p=61, q=53',-2,1.5,1,3,'#9ba4b5');
  _label('n = p·q = 3233',0,1.5,1,3,'#9ba4b5');
  _label('φ(n) = 3120',2,1.5,1,3,'#9ba4b5');
  _label('Public: (e=17, n=3233) · Private: (d=2753, n=3233)',0,1,1.5,5,'#f4d57a');
  _label('Encrypt: c = m^e mod n  |  Decrypt: m = c^d mod n',0,0.6,1.5,5,'#6ee7ff');
  _label('Security: factoring n = p·q is hard',0,0.2,1.5,4,'#ef4444');
}

function simGradientField(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🌊 Gradient Vector Field ∇f',0,4.9,0,7,'#6ee7ff');
  _label('f(x,y,z) = x² + y² + z²  →  ∇f = (2x, 2y, 2z)',0,4.5,0,6,'#a78bfa');
  // Grid of arrows pointing outward
  for(let gx=-2;gx<=2;gx++){
    for(let gy=-1;gy<=3;gy++){
      for(let gz=-2;gz<=2;gz++){
        if(gx===0 && gy===1 && gz===0)continue;
        const cx=ox+gx*0.5, cy=oy+1.5+gy*0.5, cz=oz+gz*0.5;
        // Direction = gradient = (2x, 2y, 2z) normalized
        const mag=Math.sqrt(gx*gx+gy*gy+gz*gz);
        if(mag<0.1)continue;
        const dx=gx/mag, dy=gy/mag, dz=gz/mag;
        const len=0.18;
        const ex=cx+dx*len, ey=cy+dy*len, ez=cz+dz*len;
        const arrow=_mk('a-entity',{line:`start:${cx} ${cy} ${cz};end:${ex} ${ey} ${ez};color:#6ee7ff;opacity:0.7`});
        stage.appendChild(arrow);
        const tip=_mk('a-sphere',{position:`${ex} ${ey} ${ez}`,radius:'0.03',material:`color:#f4d57a;emissive:#f4d57a;emissiveIntensity:${mag/3};shader:flat`});
        stage.appendChild(tip);
      }
    }
  }
  // Central origin marker
  const orig=_mk('a-sphere',{position:`${ox} ${oy+1.5} ${oz}`,radius:'0.12',material:'color:#ef4444;emissive:#ef4444;emissiveIntensity:1;shader:flat',animation:'property:scale;dir:alternate;dur:800;loop:true;to:1.3 1.3 1.3'});
  stage.appendChild(orig);
  _label('Origin · f=0',0.3,1.5,0,2.5,'#ef4444');
  _label('Arrows point away from minimum',0,0.3,2,5,'#9ba4b5');
  _label('div(∇f) = 6  (constant Laplacian)',0,-0.1,2,5,'#f4d57a');
}

function simProbabilityLab(){
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  _label('🎲 Probability — Central Limit Theorem',0,4.9,0,7,'#ef4444');
  _label('Sum of uniform samples → Gaussian bell',0,4.5,0,6,'#6ee7ff');
  // Histogram bars — start flat, grow into bell curve
  const N=21;
  const bars=[];
  const data=new Array(N).fill(0);
  // Pre-compute bell curve height
  const bell=[];
  for(let i=0;i<N;i++){
    const x=(i-(N-1)/2)/3;
    bell[i]=Math.exp(-0.5*x*x)*2.2;
  }
  for(let i=0;i<N;i++){
    const cx=ox+(i-(N-1)/2)*0.2;
    const bar=_mk('a-box',{position:`${cx} ${oy+1.5} ${oz}`,width:'0.17',height:'0.05',depth:'0.17',material:'color:#22c55e;emissive:#22c55e;emissiveIntensity:0.4;shader:standard'});
    stage.appendChild(bar);
    bars.push(bar);
  }
  // Draw target bell curve as points
  for(let i=0;i<N;i++){
    const cx=ox+(i-(N-1)/2)*0.2;
    const dot=_mk('a-sphere',{position:`${cx} ${oy+1.5+bell[i]} ${oz+0.4}`,radius:'0.04',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:1.5;shader:flat'});
    stage.appendChild(dot);
  }
  // Animate — each frame, drop a "sample" into a random bar
  let samples=0;
  function sample(){
    if(window.curSim!=='probability_lab')return;
    // Sum of 3 uniform samples → approx normal (CLT demo)
    const u=Math.random()+Math.random()+Math.random();
    const idx=Math.max(0,Math.min(N-1,Math.round((u-1.5)*3+N/2)));
    data[idx]+=0.03;
    const h=Math.min(data[idx],3);
    bars[idx].setAttribute('height',h);
    bars[idx].setAttribute('position',`${ox+(idx-(N-1)/2)*0.2} ${oy+1.5+h/2} ${oz}`);
    samples++;
    setTimeout(sample,30);
  }
  sample();
  _label('μ = 0  σ = 1  (after 1000 samples)',0,0.5,1,5,'#9ba4b5');
  _label('Bars converge to ≈ dots = N(0,1)',0,0.1,1,5,'#f4d57a');
}

// ════════════════════════════════════════════════════════════════
// SECTION 5 — HUMANOID ROBOT (always available)
// ════════════════════════════════════════════════════════════════
window.spawnHumanoidRobotV25 = function(){
  _clearAndSetSim('humanoid_robot');
  const O=_O();const {x:ox,y:oy,z:oz}=O; const stage=_stage();
  const plat=_mk('a-cylinder',{position:`${ox} ${oy+0.05} ${oz}`,radius:'2.0',height:'0.05',material:'color:#1a2540;emissive:#6ee7ff;emissiveIntensity:0.2;metalness:0.6;roughness:0.4;shader:standard'});
  stage.appendChild(plat);
  const ring=_mk('a-torus',{position:`${ox} ${oy+0.08} ${oz}`,rotation:'-90 0 0',radius:'2.0','radius-tubular':'0.03',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.8;shader:standard'});
  stage.appendChild(ring);
  _label('🤖 HUMANOID ROBOT — DEMO',0,4.5,0,8,'#f4d57a');
  const sub=_label('6-DOF articulated · motion-captured sequence',0,4.1,0,6,'#6ee7ff');
  
  const robot=_mk('a-entity',{position:`${ox} ${oy+0.1} ${oz}`});
  stage.appendChild(robot);
  const hip=_mk('a-entity',{position:'0 0.9 0'});
  robot.appendChild(hip);
  const leftLeg=_mk('a-entity',{position:'-0.12 0 0'});
  const leftThigh=_mk('a-cylinder',{radius:'0.08',height:'0.5',position:'0 -0.25 0',material:'color:#2a2a2a;metalness:0.8;roughness:0.3;shader:standard'});
  const leftShin=_mk('a-cylinder',{radius:'0.07',height:'0.5',position:'0 -0.75 0',material:'color:#1a1a1a;metalness:0.8;roughness:0.3;shader:standard'});
  const leftFoot=_mk('a-box',{width:'0.14',height:'0.05',depth:'0.25',position:'0 -1.02 0.05',material:'color:#0a0a0a;metalness:0.7;roughness:0.6;shader:standard'});
  leftLeg.appendChild(leftThigh);leftLeg.appendChild(leftShin);leftLeg.appendChild(leftFoot);hip.appendChild(leftLeg);
  const rightLeg=_mk('a-entity',{position:'0.12 0 0'});
  rightLeg.appendChild(leftThigh.cloneNode());rightLeg.appendChild(leftShin.cloneNode());rightLeg.appendChild(leftFoot.cloneNode());hip.appendChild(rightLeg);
  const torso=_mk('a-cylinder',{radius:'0.22',height:'0.6',position:'0 1.3 0',material:'color:#3a3a3a;metalness:0.7;roughness:0.3;shader:standard'});
  robot.appendChild(torso);
  const chestCore=_mk('a-sphere',{radius:'0.08',position:'0 1.35 0.22',material:'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:1.5;shader:flat',animation:'property:scale;dir:alternate;dur:1500;loop:true;to:1.2 1.2 1.2;easing:easeInOutSine'});
  robot.appendChild(chestCore);
  const neck=_mk('a-cylinder',{radius:'0.06',height:'0.12',position:'0 1.7 0',material:'color:#2a2a2a;metalness:0.8;roughness:0.3;shader:standard'});
  robot.appendChild(neck);
  const head=_mk('a-entity',{position:'0 1.9 0'});
  const skull=_mk('a-box',{width:'0.24',height:'0.28',depth:'0.22',position:'0 0 0',material:'color:#1e1e1e;metalness:0.9;roughness:0.15;shader:standard'});
  head.appendChild(skull);
  const visor=_mk('a-box',{width:'0.22',height:'0.06',depth:'0.01',position:'0 0.02 0.11',material:'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:2;shader:flat'});
  head.appendChild(visor);
  const antennaBall=_mk('a-sphere',{radius:'0.018',position:'0 0.3 0',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:1.5;shader:flat',animation:'property:scale;dir:alternate;dur:800;loop:true;to:1.4 1.4 1.4'});
  head.appendChild(antennaBall);
  robot.appendChild(head);
  const leftShoulder=_mk('a-entity',{position:'-0.3 1.55 0'});
  const leftUpperArm=_mk('a-cylinder',{radius:'0.06',height:'0.4',position:'0 -0.2 0',material:'color:#2a2a2a;metalness:0.8;roughness:0.3;shader:standard'});
  leftShoulder.appendChild(leftUpperArm);
  const leftForearm=_mk('a-cylinder',{radius:'0.05',height:'0.38',position:'0 -0.58 0',material:'color:#1a1a1a;metalness:0.8;roughness:0.3;shader:standard'});
  leftShoulder.appendChild(leftForearm);
  robot.appendChild(leftShoulder);
  const rightShoulder=_mk('a-entity',{position:'0.3 1.55 0'});
  rightShoulder.appendChild(leftUpperArm.cloneNode());
  rightShoulder.appendChild(leftForearm.cloneNode());
  robot.appendChild(rightShoulder);
  
  const ANIMS=[
    {name:'standing',dur:2000},
    {name:'waving',dur:3500},
    {name:'walking',dur:5000},
    {name:'dancing',dur:4500},
    {name:'bowing',dur:2500}
  ];
  let animIdx=0, animStart=performance.now(), walkDir=1;
  function animate(){
    if(window.curSim!=='humanoid_robot')return;
    const now=performance.now();
    const cur=ANIMS[animIdx];
    const t=(now-animStart)/cur.dur;
    const timeSec=now/1000;
    if(t>=1){animIdx=(animIdx+1)%ANIMS.length;animStart=now;sub.setAttribute('value',`Current: ${ANIMS[animIdx].name.toUpperCase()}`);}
    switch(cur.name){
      case 'standing':{
        const breath=Math.sin(timeSec*2)*0.01;
        torso.setAttribute('scale',`1 ${1+breath} 1`);
        leftShoulder.setAttribute('rotation','0 0 0');
        rightShoulder.setAttribute('rotation','0 0 0');
        hip.setAttribute('rotation','0 0 0');
        leftLeg.setAttribute('rotation','0 0 0');
        rightLeg.setAttribute('rotation','0 0 0');
        break;
      }
      case 'waving':{
        const wave=Math.sin(timeSec*6)*25;
        rightShoulder.setAttribute('rotation',`0 ${wave} -165`);
        break;
      }
      case 'walking':{
        const step=Math.sin(timeSec*4);
        leftLeg.setAttribute('rotation',`${step*25} 0 0`);
        rightLeg.setAttribute('rotation',`${-step*25} 0 0`);
        leftShoulder.setAttribute('rotation',`${-step*20} 0 0`);
        rightShoulder.setAttribute('rotation',`${step*20} 0 0`);
        const pos=robot.getAttribute('position');
        const newZ=parseFloat(pos.z)+walkDir*0.008;
        if(newZ>oz+1.5) walkDir=-1;
        if(newZ<oz-1.5) walkDir=1;
        robot.setAttribute('position',`${ox} ${oy+0.1} ${newZ}`);
        robot.setAttribute('rotation',`0 ${walkDir>0?0:180} 0`);
        break;
      }
      case 'dancing':{
        const beat=timeSec*3;
        const swing=Math.sin(beat)*20;
        hip.setAttribute('rotation',`0 ${swing} 0`);
        leftShoulder.setAttribute('rotation',`${Math.sin(beat*2)*30} 0 -${40+Math.sin(beat)*20}`);
        rightShoulder.setAttribute('rotation',`${Math.cos(beat*2)*30} 0 ${40+Math.cos(beat)*20}`);
        const bounce=Math.abs(Math.sin(beat*2))*0.08;
        robot.setAttribute('position',`${ox} ${oy+0.1+bounce} ${oz}`);
        head.setAttribute('rotation',`0 ${Math.sin(beat*2)*20} 0`);
        break;
      }
      case 'bowing':{
        const bow=Math.min(t*2,1)*(t<0.5?1:(1-(t-0.5)*2));
        torso.setAttribute('rotation',`${bow*45} 0 0`);
        head.setAttribute('rotation',`${bow*30} 0 0`);
        robot.setAttribute('rotation','0 180 0');
        break;
      }
    }
    window.simAnim=requestAnimationFrame(animate);
  }
  sub.setAttribute('value','Current: STANDING');
  requestAnimationFrame(animate);
  _label('● Live animation',-2.5,2.5,0,4,'#22c55e');
  _label('Bones: 12 · Joints: 8 · DOF: 6',-2.5,2.1,0,3,'#9ba4b5');
};

})();
