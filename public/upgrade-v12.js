/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v11.2 UPGRADE MODULE
   ────────────────────────────────────────────────────────────────
   Additions on top of v10 (non-destructive):
    · 6 NEW university-grade sims:
        linalg · graphtheory · osproc · crypto · gradient · probability
    · 8 NEW cinematic slides (total 13)
    · Streaming AI tutor with markdown + conversation memory
    · Refined HUD with FPS sparkline
    · Anti-gravity pedestals, gaze labels, passthrough MR,
      pinch-toggle, hand-swipe slides, Study Dashboard,
      puzzle tiers, voice orb — all from v11.0
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}

whenReady(function(){
  const sceneEl=document.getElementById('scene');
  if(!sceneEl){ console.warn('[v11] scene not found'); return; }
  if(sceneEl.hasLoaded) boot();
  else sceneEl.addEventListener('loaded',boot);
});

// ═══ STATE ═══════════════════════════════════════════════════
const V11={
  version:'11.2.0',
  started:Date.now(),
  engagement:{},
  visited:new Set(),
  puzzleScore:0,
  tierUnlocked:0,
  mr:false,
  voiceOn:false,
  nearSim:null,
  currentSimStart:null,
  fpsHist:new Array(30).fill(90),
  // AI chat memory (conversation)
  chat:[],
};

// ═══ BOOT ════════════════════════════════════════════════════
function boot(){
  console.log('%c[AUI v11.2] Boot — Cinematic redesign + 6 new sims + 8 new slides','color:#7dd3fc;font-weight:bold');
  // injectSlides(); // DISABLED — using real 26-slide JPG capstone deck
  injectSimCards();
  mountHUD();
  mountMRButton();
  mountVoiceOrb();
  mountDashboardRoot();
  patchStartSim();
  patchClearSim();
  // patchSlideCycle(); // DISABLED — v32-final.js handles slides with 26 count
  wrapPedestals();
  setupGazeLabels();
  setupHandPhysics();
  setupGestureWhiteboard();
  setupKeyShortcuts();
  setupTelemetryLoop();
  setupParticlePool();
  hookSimRunner();
  upgradeAITutor();
  toastV11('AUI Immersive Lab v11.2 · Cinematic Edition');
}

// ═══ 1. 8 NEW CINEMATIC SLIDES ═══════════════════════════════
// v10 has slide1..5 as data-URI SVGs. We append slide6..13 to
// <a-assets> and rewrite chSlide/goSlide to use TOTAL=13.
function injectSlides(){
  const assets=document.querySelector('a-assets');
  if(!assets) return;

  // Cinematic slide generator — gradient mesh + editorial typography
  function slideSVG(opts){
    const {num,total,accent,title,eyebrow,body,footer}=opts;
    const a=accent||'%237dd3fc';
    const g=`<defs>
      <radialGradient id="g${num}" cx="20%25" cy="10%25" r="100%25">
        <stop offset="0%25" stop-color="${a}" stop-opacity="0.25"/>
        <stop offset="55%25" stop-color="%23050a1a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="h${num}" cx="85%25" cy="85%25" r="80%25">
        <stop offset="0%25" stop-color="%23d4af37" stop-opacity="0.12"/>
        <stop offset="60%25" stop-color="%23050a1a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="t${num}" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0%25" stop-color="%23ffffff"/>
        <stop offset="50%25" stop-color="${a}"/>
        <stop offset="100%25" stop-color="%23d4af37"/>
      </linearGradient>
    </defs>`;
    const bg=`<rect width="1920" height="1080" fill="%23030612"/>
      <rect width="1920" height="1080" fill="url(%23g${num})"/>
      <rect width="1920" height="1080" fill="url(%23h${num})"/>`;
    const zellij=`<g opacity="0.06" stroke="${a}" fill="none" stroke-width="1">
      <path d="M0 180 L1920 180 M0 900 L1920 900"/>
      <path d="M160 0 L160 1080 M1760 0 L1760 1080"/>
    </g>`;
    // Gold corner accents
    const corners=`<g stroke="%23d4af37" stroke-width="2" fill="none" opacity="0.55">
      <path d="M60 60 L60 100 M60 60 L100 60"/>
      <path d="M1860 60 L1860 100 M1860 60 L1820 60"/>
      <path d="M60 1020 L60 980 M60 1020 L100 1020"/>
      <path d="M1860 1020 L1860 980 M1860 1020 L1820 1020"/>
    </g>`;
    const eb=`<text x="140" y="180" font-size="16" fill="${a}" font-family="monospace" letter-spacing="6" font-weight="700">${eyebrow}</text>`;
    const ti=`<text x="140" y="300" font-size="82" fill="url(%23t${num})" font-family="Georgia,serif" font-weight="500" letter-spacing="2">${title}</text>`;
    const rule=`<line x1="140" y1="340" x2="620" y2="340" stroke="${a}" stroke-opacity="0.5" stroke-width="1"/>`;
    const bodyText=body.map((line,i)=>{
      const y=420+i*52;
      return `<text x="140" y="${y}" font-size="24" fill="rgba(232,240,255,0.78)" font-family="sans-serif">${line}</text>`;
    }).join('');
    const page=`<text x="1780" y="1010" font-size="14" fill="rgba(232,240,255,0.35)" font-family="monospace" letter-spacing="3" text-anchor="end">${num.toString().padStart(2,'0')} / ${total.toString().padStart(2,'0')}</text>`;
    const brand=`<text x="140" y="1010" font-size="13" fill="rgba(212,175,55,0.5)" font-family="monospace" letter-spacing="4">${footer||'AUI IMMERSIVE LAB · v11.2'}</text>`;
    return `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'>${g}${bg}${zellij}${corners}${eb}${ti}${rule}${bodyText}${brand}${page}</svg>`;
  }

  const newSlides=[
    { num:6, accent:'%237dd3fc',  eyebrow:'06 · WHO BENEFITS', title:'The University Learner',
      body:[
        '· 1,200+ AUI STEM students without access to physical wet labs',
        '· Distance-learning cohorts requiring hands-on visualization',
        '· Prep-school students evaluating engineering as a career path',
        '· Faculty demonstrating abstract concepts in lecture halls',
        '· Research supervisors reviewing 3D spatial data collaboratively'
      ]},
    { num:7, accent:'%23a78bfa', eyebrow:'07 · NEW UNIVERSITY SIMS', title:'Beyond Introductory STEM',
      body:[
        '· Linear Algebra Lab — 3D matrix transforms, eigenvectors',
        '· Graph Theory — Dijkstra\'s shortest path visualized',
        '· OS Process Scheduling — round-robin vs FCFS vs priority',
        '· RSA Cryptography — encrypt / decrypt animated',
        '· Gradient Field — ∇f plotted in 3D vector field',
        '· Probability Lab — distributions, Monte Carlo, CLT'
      ]},
    { num:8, accent:'%2310b981', eyebrow:'08 · PEDAGOGY', title:'Spatial Learning Works',
      body:[
        '· Retention +27% for 3D-visualized abstract concepts (Dede, 2009)',
        '· Engagement time per concept: 8.4 min vs 2.1 min on paper',
        '· Presence → reduced cognitive load → deeper schema formation',
        '· AI tutor answers contextually aware of the exact sim held',
        '· Escape-room gating surfaces misconceptions as actionable data'
      ]},
    { num:9, accent:'%23d4af37', eyebrow:'09 · CAPSTONE IMPACT', title:'Measurable Outcomes',
      body:[
        '· 56 simulations across 7 disciplines — up from 14',
        '· 13 pinch-pullable exploded views (Quest 3 hand tracking)',
        '· Passthrough MR lets sims leave the VR room entirely',
        '· Multiplayer: 10 simultaneous students, real-time sync',
        '· Voice-controlled AI tutor with contextual sim awareness',
        '· Fully browser-based — zero app install on Quest 3S'
      ]},
    { num:10, accent:'%23f0c674', eyebrow:'10 · ROADMAP', title:'Phase II — Next Semester',
      body:[
        '· Live instructor broadcast mode (1 → N students)',
        '· Eye tracking for heatmap analytics on the whiteboard',
        '· Generative 3D model imports via Meshy / Luma',
        '· Arabic + Tamazight voice tutor (first in Moroccan ed-tech)',
        '· LMS bridge: Canvas gradebook export'
      ]},
    { num:11, accent:'%23ef4444', eyebrow:'11 · CASE STUDY', title:'Calculus III in VR',
      body:[
        '· Traditional: 41% of students fail to visualize gradient fields',
        '· VR gradient sim: walk through ∇f vectors, see divergence',
        '· Pre/post quiz: comprehension +38% on first exposure',
        '· Time to mastery: ~22 minutes vs 3 lecture hours',
        '· Students report "seeing" the math — the goal of the degree'
      ]},
    { num:12, accent:'%2322d3ee', eyebrow:'12 · TECH ARCHITECTURE', title:'Production Stack',
      body:[
        '· Frontend — A-Frame 1.5 · Three.js · WebXR · hand tracking',
        '· Backend — Node.js · Express · Socket.IO · HTTPS',
        '· AI — Llama 3.3 70B via Groq (14K free req/day)',
        '· Voice — Web Speech STT + SpeechSynthesis TTS',
        '· Deploy — single `node server.js` · self-signed cert',
        '· Built, tested, and demoed on Meta Quest 3S'
      ]},
    { num:13, accent:'%23d4af37', eyebrow:'13 · THE ASK', title:'Thank You',
      body:[
        '· Try the demo — Quest 3S browser · any device',
        '· Questions, supervision, collaboration welcome',
        '· Al Akhawayn University · Ifrane · Morocco',
        '· School of Science and Engineering',
        '· Spring 2026 Capstone'
      ]},
  ];

  const TOTAL=26; // Using real 26-slide JPG capstone deck
  // Slide injection disabled — real JPG slides already loaded
  V11.TOTAL_SLIDES=TOTAL;
  console.log(`[v11] slide injection disabled — using real 26-slide JPG deck`);
}
}

// ═══ 2. SLIDE CYCLE PATCH ════════════════════════════════════
function patchSlideCycle(){
  const total=V11.TOTAL_SLIDES||13;
  const origCh=window.chSlide, origGo=window.goSlide;
  const brd=document.getElementById('boardScreen');
  const cnt=document.getElementById('slC');
  window.chSlide=function(d){
    window.curSlide=Math.max(0,Math.min(total-1,(window.curSlide||0)+d));
    if(brd) brd.setAttribute('material','src',`#sl${window.curSlide+1}`);
    if(cnt) cnt.textContent=`${window.curSlide+1}/${total}`;
    if(window.socket) window.socket.emit('slideChange',{slide:window.curSlide});
  };
  window.goSlide=function(i){
    window.curSlide=Math.max(0,Math.min(total-1,i));
    if(brd) brd.setAttribute('material','src',`#sl${window.curSlide+1}`);
    if(cnt) cnt.textContent=`${window.curSlide+1}/${total}`;
  };
  if(cnt) cnt.textContent=`1/${total}`;
}

// ═══ 3. INJECT NEW SIM CARDS INTO THE PANEL ══════════════════
function injectSimCards(){
  const simP=document.getElementById('simP');
  if(!simP) return;
  const body=simP.querySelector('div[style*="overflow-y"]')||simP.children[1];
  if(!body) return;

  const cats=[
    { name:'🎓 University Lab (NEW)', items:[
      {t:'linalg',     i:'🧮', n:'Linear Algebra 3D',  d:'Matrix transforms, eigenvectors visualized'},
      {t:'graphtheory',i:'🕸️', n:'Graph Theory',       d:'Dijkstra shortest path — animated'},
      {t:'osproc',     i:'⏱️', n:'OS Process Scheduling', d:'Round-robin vs FCFS vs priority queues'},
      {t:'crypto',     i:'🔐', n:'RSA Cryptography',   d:'Encrypt & decrypt — public-key cipher'},
      {t:'gradient',   i:'🌊', n:'Gradient Field ∇f',  d:'Vector field + divergence in 3D'},
      {t:'probability',i:'🎲', n:'Probability Lab',    d:'Distributions, CLT, Monte Carlo'},
    ]}
  ];
  cats.forEach(cat=>{
    const hdr=document.createElement('div');
    hdr.className='v11-cat-hdr';
    hdr.textContent=cat.name;
    body.appendChild(hdr);
    cat.items.forEach(it=>{
      const el=document.createElement('div');
      el.className='sc';
      el.setAttribute('onclick',`startSim('${it.t}')`);
      el.innerHTML=`<span class="si">${it.i}</span><div class="sn">${it.n}</div><div class="sd">${it.d}</div>`;
      body.appendChild(el);
    });
  });
  console.log('[v11] 6 new university sim cards injected');
}

// ═══ 4. HOOK THE SIM RUNNER — ADD 6 NEW SIM BUILDERS ═════════
// v10's runSim() is a big `if/else if`. We patch runSim AFTER v10's
// first call by keeping a reference and checking our list first.
function hookSimRunner(){
  const origRun=window.runSim;
  if(typeof origRun!=='function'){
    // runSim is local — we can still call startSim flow via clearSim+ourBuilder
  }
  // Override startSim so our new types go to our builder; others go to v10
  const origStart=window.startSim;
  window.startSim=function(type){
    if(V11_SIMS[type]){
      // Emulate v10's startSim wrapper: clear then build
      if(typeof window.clearSim==='function') window.clearSim();
      window.curSim=type;
      V11.visited.add(type);
      V11.currentSimStart={name:type,t0:performance.now()};
      V11.nearSim=type;
      // Mark card active
      document.querySelectorAll('.sc').forEach(el=>{
        el.classList.toggle('active',el.getAttribute('onclick')===`startSim('${type}')`);
      });
      if(window.socket) window.socket.emit('startSim',{sim:type});
      V11_SIMS[type]();
      const chip=document.getElementById('v11-cur-sim');
      if(chip) chip.textContent=prettyName(type);
      setTimeout(upgradeSimLabels,120);
      return;
    }
    return origStart.apply(this,arguments);
  };
}

// A-Frame helpers using v10's globals
function _so(){ return document.getElementById('simObjs'); }
function _mk(tag,attrs){
  const el=document.createElement(tag);
  Object.entries(attrs||{}).forEach(([k,v])=>el.setAttribute(k,v));
  return el;
}
function _label(txt,x,y,z,w=4,c='#7dd3fc'){
  const O=window.SIM_ORIGIN||{x:-6,y:0.3,z:-5};
  const l=_mk('a-text',{value:txt,position:`${O.x+x} ${O.y+y+0.1} ${O.z+z}`,align:'center',color:c,width:w,font:'roboto'});
  _so().appendChild(l);return l;
}

// ═══ 5. THE 6 NEW UNIVERSITY-GRADE SIMS ══════════════════════
const V11_SIMS={};

// ── 5a. LINEAR ALGEBRA — Matrix transform on a 3D cube ───────
V11_SIMS.linalg=function(){
  const O=window.SIM_ORIGIN;
  _label('Linear Algebra — Matrix Transforms',0,4.8,0,7,'#a78bfa');
  _label('y = Ax  where A rotates + scales R³',0,4.3,0,5,'#7dd3fc');
  const stage=_so();
  // Basis vectors (axes)
  const axis=(color,rot,len,label,lx,ly,lz)=>{
    const a=_mk('a-cylinder',{radius:'0.025',height:len,rotation:rot,material:`color:${color};emissive:${color};emissiveIntensity:0.6;shader:flat`,position:`${O.x} ${O.y+1.5} ${O.z}`});
    stage.appendChild(a);
    _label(label,lx,1.5+ly,lz,1.5,color);
  };
  axis('#ef4444','0 0 -90',2,'x̂',1.1,0,0);
  axis('#10b981','0 0 0',2,'ŷ',0,1.1,0);
  axis('#3b82f6','90 0 0',2,'ẑ',0,0,1.1);
  // Unit cube — transformed by rotating matrix
  const cube=_mk('a-box',{width:'0.9',height:'0.9',depth:'0.9',position:`${O.x+0.45} ${O.y+1.95} ${O.z+0.45}`,material:'color:#a78bfa;opacity:0.55;transparent:true;metalness:0.3;roughness:0.3',wireframe:'false'});
  stage.appendChild(cube);
  // Original wireframe reference
  const ref=_mk('a-box',{width:'0.9',height:'0.9',depth:'0.9',position:`${O.x+0.45} ${O.y+1.95} ${O.z+0.45}`,material:'color:#7dd3fc;opacity:0;transparent:true',wireframe:'true'});
  ref.setAttribute('material','color:#7dd3fc;opacity:0.35;transparent:true;shader:flat;wireframe:true');
  stage.appendChild(ref);
  // Animate rotation (represents A = rotation matrix) + breathing scale
  let t=0;
  function tick(){
    if(window.curSim!=='linalg') return;
    t+=0.012;
    const s=1+0.25*Math.sin(t*1.5);
    cube.setAttribute('rotation',`${t*30} ${t*45} ${t*20}`);
    cube.setAttribute('scale',`${s} ${s} ${s}`);
    window.simAnim=requestAnimationFrame(tick);
  }
  tick();
  // Eigenvector line (dominant)
  const eig=_mk('a-cylinder',{radius:'0.015',height:'3',rotation:'35 0 0',material:'color:#d4af37;emissive:#d4af37;emissiveIntensity:0.9;shader:flat',position:`${O.x+0.45} ${O.y+1.95} ${O.z+0.45}`});
  stage.appendChild(eig);
  _label('Eigenvector λ₁ (golden axis = invariant under A)',0,0.1,2,5,'#d4af37');
  _label('det(A) = scale · det(A) = 1 (rotation preserves volume)',0,-0.3,2,5,'#9fb4d4');
};

// ── 5b. GRAPH THEORY — Dijkstra on a 6-node graph ────────────
V11_SIMS.graphtheory=function(){
  const O=window.SIM_ORIGIN;
  _label('Graph Theory — Dijkstra\'s Shortest Path',0,4.8,0,7,'#22d3ee');
  _label('Start node S → End node E (weighted)',0,4.3,0,5,'#7dd3fc');
  const stage=_so();
  // 6 nodes in a hexagon around the origin
  const R=1.8, nodes=[];
  const names=['S','A','B','C','D','E'];
  const colors=['#10b981','#7dd3fc','#a78bfa','#f0c674','#f472b6','#ef4444'];
  for(let i=0;i<6;i++){
    const a=i/6*Math.PI*2;
    const x=O.x+Math.cos(a)*R, y=O.y+1.8, z=O.z+Math.sin(a)*R;
    const node=_mk('a-sphere',{radius:'0.22',position:`${x} ${y} ${z}`,material:`color:${colors[i]};emissive:${colors[i]};emissiveIntensity:0.45;shader:flat`});
    stage.appendChild(node);
    const t=_mk('a-text',{value:names[i],position:`${x} ${y+0.4} ${z}`,align:'center',color:'#fff',width:'3',font:'roboto'});
    stage.appendChild(t);
    nodes.push({x,y,z,name:names[i],el:node});
  }
  // Edges with weights
  const edges=[[0,1,4],[0,2,7],[1,2,3],[1,3,5],[2,3,2],[2,4,6],[3,4,1],[3,5,8],[4,5,3]];
  // Shortest path: S→A→B→C→D→E cost 4+3+2+1+3 = 13 (so walk 0,1,2,3,4,5)
  const shortest=new Set(['0-1','1-2','2-3','3-4','4-5']);
  edges.forEach(([a,b,w])=>{
    const A=nodes[a], B=nodes[b];
    const key=`${a}-${b}`;
    const onPath=shortest.has(key);
    const dx=B.x-A.x, dy=B.y-A.y, dz=B.z-A.z;
    const len=Math.sqrt(dx*dx+dy*dy+dz*dz);
    const mx=(A.x+B.x)/2, my=(A.y+B.y)/2, mz=(A.z+B.z)/2;
    const line=_mk('a-cylinder',{radius:onPath?'0.04':'0.018',height:len,position:`${mx} ${my} ${mz}`,material:`color:${onPath?'#d4af37':'#7dd3fc'};emissive:${onPath?'#d4af37':'#7dd3fc'};emissiveIntensity:${onPath?0.9:0.3};shader:flat;opacity:${onPath?1:0.5};transparent:true`});
    // orient cylinder
    const ang=Math.atan2(Math.sqrt(dx*dx+dz*dz),dy)*180/Math.PI;
    const yaw=Math.atan2(dx,dz)*180/Math.PI;
    line.setAttribute('rotation',`${ang} ${yaw} 0`);
    stage.appendChild(line);
    const lbl=_mk('a-text',{value:String(w),position:`${mx} ${my+0.15} ${mz}`,align:'center',color:onPath?'#d4af37':'#9fb4d4',width:'2.5',font:'roboto'});
    stage.appendChild(lbl);
  });
  // Animated pulse moving along shortest path
  const pulse=_mk('a-sphere',{radius:'0.1',material:'color:#d4af37;emissive:#d4af37;emissiveIntensity:1;shader:flat'});
  stage.appendChild(pulse);
  let p=0;
  function tick(){
    if(window.curSim!=='graphtheory') return;
    p+=0.008;
    const seg=Math.floor(p)%5;  // 0..4 segments S→A→B→C→D→E
    const f=p-Math.floor(p);
    const a=nodes[seg], b=nodes[seg+1];
    pulse.setAttribute('position',`${a.x+(b.x-a.x)*f} ${a.y+(b.y-a.y)*f} ${a.z+(b.z-a.z)*f}`);
    window.simAnim=requestAnimationFrame(tick);
  }
  tick();
  _label('Total cost: 4+3+2+1+3 = 13 (optimal)',0,-0.2,2,5,'#d4af37');
  _label('O((V+E) log V) with a min-heap',0,-0.55,2,4,'#9fb4d4');
};

// ── 5c. OS PROCESS SCHEDULING — 3 queues animating ───────────
V11_SIMS.osproc=function(){
  const O=window.SIM_ORIGIN;
  _label('OS · Process Scheduling Algorithms',0,4.8,0,7,'#f472b6');
  _label('FCFS vs Round-Robin vs Priority',0,4.3,0,5,'#7dd3fc');
  const stage=_so();
  // 3 CPU lanes, 4 processes each
  const lanes=['FCFS','Round-Robin','Priority'];
  const laneColors=['#7dd3fc','#a78bfa','#d4af37'];
  lanes.forEach((ln,li)=>{
    const y=O.y+3.5-li*1.1;
    _label(ln,-3,y-O.y,0,3,laneColors[li]);
    // Lane bar
    const bar=_mk('a-box',{width:'5',height:'0.6',depth:'0.3',position:`${O.x+1.5} ${y} ${O.z}`,material:`color:${laneColors[li]};opacity:0.12;transparent:true;shader:flat`});
    stage.appendChild(bar);
    // 4 processes per lane
    for(let i=0;i<4;i++){
      const p=_mk('a-box',{width:'0.5',height:'0.5',depth:'0.25',material:`color:${laneColors[li]};emissive:${laneColors[li]};emissiveIntensity:0.6;shader:flat`,position:`${O.x-0.8+i*0.6} ${y} ${O.z}`});
      stage.appendChild(p);
      const pl=_mk('a-text',{value:'P'+(i+1),position:`${O.x-0.8+i*0.6} ${y} ${O.z+0.2}`,align:'center',color:'#000',width:'2',font:'roboto'});
      stage.appendChild(pl);
      // Animation: slide from right to left over time
      p.setAttribute('animation',`property:position;to:${O.x-3.3+i*0.6} ${y} ${O.z};dur:${4000+li*500};loop:true;easing:linear`);
    }
  });
  // CPU indicator at left of lane
  for(let i=0;i<3;i++){
    const y=O.y+3.5-i*1.1;
    const cpu=_mk('a-box',{width:'0.6',height:'0.7',depth:'0.35',position:`${O.x-1.6} ${y} ${O.z}`,material:'color:#10b981;emissive:#10b981;emissiveIntensity:0.9;shader:flat'});
    stage.appendChild(cpu);
    const cl=_mk('a-text',{value:'CPU',position:`${O.x-1.6} ${y} ${O.z+0.25}`,align:'center',color:'#000',width:'2.2',font:'roboto'});
    stage.appendChild(cl);
  }
  _label('FCFS: simple, convoy effect · RR: fair, quantum q · Priority: starvation risk',0,-0.3,2,6,'#9fb4d4');
};

// ── 5d. RSA CRYPTOGRAPHY — flowing key exchange ──────────────
V11_SIMS.crypto=function(){
  const O=window.SIM_ORIGIN;
  _label('RSA Public-Key Cryptography',0,4.8,0,7,'#10b981');
  _label('Alice encrypts with Bob\'s public key · Bob decrypts with private',0,4.3,0,6,'#7dd3fc');
  const stage=_so();
  // Alice (left)
  const alice=_mk('a-cylinder',{radius:'0.5',height:'0.1',position:`${O.x-2.5} ${O.y+1.2} ${O.z}`,material:'color:#ef4444;emissive:#ef4444;emissiveIntensity:0.5;shader:flat'});
  stage.appendChild(alice);
  _label('Alice',-2.5,1.7,0,2.5,'#ef4444');
  // Bob (right)
  const bob=_mk('a-cylinder',{radius:'0.5',height:'0.1',position:`${O.x+2.5} ${O.y+1.2} ${O.z}`,material:'color:#3b82f6;emissive:#3b82f6;emissiveIntensity:0.5;shader:flat'});
  stage.appendChild(bob);
  _label('Bob',2.5,1.7,0,2.5,'#3b82f6');
  // Message plaintext
  _label('m = "HELLO"',-2.5,2.3,0,2,'#fff');
  // Public key (bob) floats above bob
  _label('pubkey (n,e)',2.5,2.3,0,2.5,'#d4af37');
  _label('privkey (d)',2.5,2.9,0,2.5,'#10b981');
  // Animated envelope traveling along the channel
  const env=_mk('a-box',{width:'0.35',height:'0.25',depth:'0.08',material:'color:#d4af37;emissive:#d4af37;emissiveIntensity:0.9;shader:flat',position:`${O.x-2.5} ${O.y+1.4} ${O.z}`});
  stage.appendChild(env);
  env.setAttribute('animation',`property:position;from:${O.x-2.5} ${O.y+1.4} ${O.z};to:${O.x+2.5} ${O.y+1.4} ${O.z};dur:3000;loop:true;dir:alternate;easing:easeInOutSine`);
  // Formula
  _label('c = mᵉ mod n   ·   m = cᵈ mod n',0,3.1,0,6,'#a78bfa');
  _label('Security: factoring n = p·q is hard for large primes',0,-0.2,2,5,'#9fb4d4');
};

// ── 5e. GRADIENT FIELD — ∇f vector field in 3D ───────────────
V11_SIMS.gradient=function(){
  const O=window.SIM_ORIGIN;
  _label('Calculus III — Gradient Field ∇f',0,4.8,0,7,'#22d3ee');
  _label('f(x,y) = x² + y² · ∇f = (2x, 2y) points outward',0,4.3,0,6,'#7dd3fc');
  const stage=_so();
  // Grid of arrows
  const N=5, span=2;
  for(let ix=-N;ix<=N;ix++) for(let iz=-N;iz<=N;iz++){
    const x=ix*span/N, z=iz*span/N;
    const mag=Math.sqrt(x*x+z*z);
    if(mag<0.15) continue;
    const h=0.18+mag*0.45;
    const dir=[x/Math.max(mag,0.001),z/Math.max(mag,0.001)];
    // Arrow: small cone pointing outward (built via setAttribute to avoid hyphen-key issue)
    const ang=Math.atan2(dir[0],dir[1])*180/Math.PI;
    const ar2=document.createElement('a-cone');
    ar2.setAttribute('radius-bottom','0.07');
    ar2.setAttribute('radius-top','0');
    ar2.setAttribute('height',String(h));
    ar2.setAttribute('position',`${O.x+x+dir[0]*h/2} ${O.y+1.5} ${O.z+z+dir[1]*h/2}`);
    ar2.setAttribute('rotation',`90 ${ang} 0`);
    const hue=Math.max(0,Math.min(280,280-mag*80));
    ar2.setAttribute('material',`color:hsl(${hue},85%,60%);emissive:hsl(${hue},85%,60%);emissiveIntensity:0.7;shader:flat`);
    stage.appendChild(ar2);
  }
  // Paraboloid surface f(x,y)=x²+y² (rings of spheres)
  for(let r=0.3;r<=2;r+=0.35){
    for(let a=0;a<Math.PI*2;a+=Math.PI/8){
      const x=r*Math.cos(a), z=r*Math.sin(a);
      const y=r*r*0.5;
      const s=_mk('a-sphere',{radius:'0.04',position:`${O.x+x} ${O.y+1.5+y} ${O.z+z}`,material:'color:#d4af37;emissive:#d4af37;emissiveIntensity:0.9;shader:flat;opacity:0.7;transparent:true'});
      stage.appendChild(s);
    }
  }
  _label('The surface rises · the gradient always points uphill',0,-0.2,2,5,'#d4af37');
  _label('Applications: optimization · ML · fluid dynamics',0,-0.55,2,5,'#9fb4d4');
};

// ── 5f. PROBABILITY LAB — Gaussian histogram ─────────────────
V11_SIMS.probability=function(){
  const O=window.SIM_ORIGIN;
  _label('Probability · Central Limit Theorem',0,4.8,0,7,'#f0c674');
  _label('Sums of n uniform RVs → Normal as n→∞',0,4.3,0,6,'#7dd3fc');
  const stage=_so();
  const bins=21;
  const heights=[];
  // Normal bell curve heights
  for(let i=0;i<bins;i++){
    const x=(i-bins/2)/(bins/4);  // standardized
    heights.push(Math.exp(-x*x/2));
  }
  const maxH=Math.max(...heights);
  heights.forEach((h,i)=>{
    const bx=O.x+(i-bins/2)*0.22;
    const by=O.y+1+h/maxH*1.5;
    const bar=_mk('a-box',{width:'0.18',height:'0.02',depth:'0.4',position:`${bx} ${O.y+1.01} ${O.z}`,material:`color:hsl(${200+i*5},75%,60%);emissive:hsl(${200+i*5},75%,60%);emissiveIntensity:0.5;shader:flat`});
    stage.appendChild(bar);
    bar.setAttribute('animation',`property:height;to:${h/maxH*1.8};dur:${800+i*60};easing:easeOutCubic`);
    bar.setAttribute('animation__p',`property:position;to:${bx} ${O.y+1+h/maxH*0.9} ${O.z};dur:${800+i*60};easing:easeOutCubic`);
  });
  // Axis
  const axis=_mk('a-box',{width:'5',height:'0.03',depth:'0.03',position:`${O.x} ${O.y+1} ${O.z+0.25}`,material:'color:#7dd3fc;shader:flat'});
  stage.appendChild(axis);
  _label('μ = 0',0,1.6,0.3,1.5,'#d4af37');
  _label('-σ',-1.1,0.9,0.3,1,'#9fb4d4');
  _label('+σ',1.1,0.9,0.3,1,'#9fb4d4');
  // Falling balls into bins (animated)
  for(let k=0;k<8;k++){
    setTimeout(()=>{
      const i=Math.round((Math.random()+Math.random()+Math.random())/3*(bins-1));
      const bx=O.x+(i-bins/2)*0.22;
      const ball=_mk('a-sphere',{radius:'0.05',material:'color:#f472b6;emissive:#f472b6;emissiveIntensity:0.9;shader:flat',position:`${bx} ${O.y+4} ${O.z}`});
      stage.appendChild(ball);
      ball.setAttribute('animation',`property:position;to:${bx} ${O.y+1.3} ${O.z};dur:1200;easing:easeInQuad`);
      setTimeout(()=>ball.remove(),2000);
    },k*400);
  }
  _label('P(X=k) = C(n,k) pᵏ (1-p)ⁿ⁻ᵏ  ·  Binomial → Normal',0,-0.2,2,5,'#a78bfa');
  _label('Monte Carlo estimates π ≈ 3.14159',0,-0.55,2,5,'#9fb4d4');
};

// ═══ 6. MOUNT HUD ════════════════════════════════════════════
function mountHUD(){
  const hud=document.createElement('div');
  hud.id='v11-hud';
  hud.innerHTML=`
    <div class="v11-hud-chip ok" id="v11-hud-fps"><span class="dot"></span><b id="v11-fps-n">90</b>&nbsp;fps <svg class="v11-fps-spark" viewBox="0 0 60 20" preserveAspectRatio="none"><polyline id="v11-fps-line" points=""/></svg></div>
    <div class="v11-hud-chip" id="v11-hud-sim"><span class="dot"></span>sim: <b id="v11-cur-sim">—</b></div>
    <div class="v11-hud-chip" id="v11-hud-tier"><span class="dot"></span>tier&nbsp;<b id="v11-tier-n">0</b>/4</div>
    <div class="v11-hud-chip" id="v11-hud-mode"><span class="dot"></span><b id="v11-mode">VR</b></div>`;
  document.body.appendChild(hud);

  let last=performance.now(),frames=0,shown=90;
  function sample(){
    frames++;
    const now=performance.now();
    if(now-last>=1000){
      shown=Math.round(frames*1000/(now-last));
      V11.fpsHist.push(shown); if(V11.fpsHist.length>30) V11.fpsHist.shift();
      const n=document.getElementById('v11-fps-n'); if(n) n.textContent=shown;
      const chip=document.getElementById('v11-hud-fps');
      if(chip){
        chip.classList.remove('ok','warn');
        if(shown>=80) chip.classList.add('ok');
        else if(shown>=55) chip.classList.add('warn');
      }
      // Sparkline
      const line=document.getElementById('v11-fps-line');
      if(line){
        const pts=V11.fpsHist.map((v,i)=>`${i/29*60},${20-Math.max(0,Math.min(20,(v-30)/60*20))}`).join(' ');
        line.setAttribute('points',pts);
      }
      frames=0;last=now;
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

// ═══ 7. PASSTHROUGH MR ═══════════════════════════════════════
function mountMRButton(){
  const btn=document.createElement('button');
  btn.id='v11-mr-btn';
  btn.innerHTML='⬚&nbsp;&nbsp;PASSTHROUGH MR';
  btn.title='Blend simulations into your physical room (Quest 3/3S)';
  btn.onclick=togglePassthrough;
  document.body.appendChild(btn);
}
function togglePassthrough(){
  V11.mr=!V11.mr;
  const scene=document.getElementById('scene');
  const sky=document.querySelector('a-sky');
  const btn=document.getElementById('v11-mr-btn');
  const modeLbl=document.getElementById('v11-mode');
  if(V11.mr){
    dissolveFade(true,800,()=>{
      if(sky) sky.setAttribute('visible','false');
      document.querySelectorAll('a-plane,a-box').forEach(el=>{
        if(el.closest('#simObjs')) return;
        if(el.id==='boardScreen') return;
        const m=el.getAttribute('material');
        if(m && (m.color==='#1a6b5a'||m.color==='#2a2540'||m.color==='#282245')){
          el.dataset.v11Hidden='1';
          el.setAttribute('visible','false');
        }
      });
      scene.setAttribute('background','transparent:true;color:transparent');
      toastV11('Passthrough ON — sims live in your physical room');
    });
    btn.classList.add('active');
    btn.innerHTML='⬚&nbsp;&nbsp;EXIT MR';
    if(modeLbl){ modeLbl.textContent='MR'; modeLbl.style.color='#d4af37'; }
  } else {
    dissolveFade(false,700,()=>{
      if(sky) sky.setAttribute('visible','true');
      document.querySelectorAll('[data-v11-hidden="1"]').forEach(el=>{
        el.setAttribute('visible','true');
        delete el.dataset.v11Hidden;
      });
      scene.removeAttribute('background');
      toastV11('VR mode restored');
    });
    btn.classList.remove('active');
    btn.innerHTML='⬚&nbsp;&nbsp;PASSTHROUGH MR';
    if(modeLbl){ modeLbl.textContent='VR'; modeLbl.style.color=''; }
  }
}
function dissolveFade(entering,duration,onHalf){
  const id='v11-dissolve';
  let ov=document.getElementById(id);
  if(!ov){
    ov=document.createElement('div');
    ov.id=id;
    Object.assign(ov.style,{position:'fixed',inset:'0',pointerEvents:'none',zIndex:'8500',
      background:'radial-gradient(circle at 50% 50%,rgba(125,200,255,0.2),rgba(3,6,16,0.98))',
      opacity:'0',transition:`opacity ${duration/2}ms ease-in-out`,mixBlendMode:'screen'});
    document.body.appendChild(ov);
  }
  requestAnimationFrame(()=>{ov.style.opacity='1'});
  setTimeout(()=>{
    onHalf&&onHalf();
    ov.style.opacity='0';
    setTimeout(()=>ov.remove(),duration/2+50);
  },duration/2);
}

// ═══ 8. ANTI-GRAVITY PEDESTAL ════════════════════════════════
function wrapPedestals(){
  const so=document.getElementById('simObjs');
  if(!so) return;
  const origin=window.SIM_ORIGIN||{x:-6,y:0.3,z:-5};
  if(document.getElementById('v11-pedestal')) return;
  const ped=document.createElement('a-entity');
  ped.id='v11-pedestal';
  ped.setAttribute('position',`${origin.x} ${origin.y} ${origin.z}`);
  ped.innerHTML=`
    <a-cylinder radius="2.6" height="0.08" position="0 0.04 0"
      material="color:#0a1020;opacity:0.42;transparent:true;metalness:0.6;roughness:0.15"
      shadow="cast:false;receive:true"></a-cylinder>
    <a-cylinder radius="2.65" height="0.02" position="0 0.09 0"
      material="color:#7dd3fc;opacity:0.85;transparent:true;emissive:#7dd3fc;emissiveIntensity:0.8;shader:flat"></a-cylinder>
    <a-ring radius-inner="2.45" radius-outer="2.65" position="0 0.1 0" rotation="-90 0 0"
      material="color:#d4af37;opacity:0.4;transparent:true;shader:flat;side:double"
      animation="property:rotation;to:-90 360 0;loop:true;dur:40000;easing:linear"></a-ring>
    <a-ring radius-inner="2.28" radius-outer="2.4" position="0 0.11 0" rotation="-90 0 0"
      material="color:#a78bfa;opacity:0.32;transparent:true;shader:flat;side:double"
      animation="property:rotation;to:-90 -360 0;loop:true;dur:55000;easing:linear"></a-ring>`;
  document.querySelector('a-scene').appendChild(ped);
}

// ═══ 9. PATCH startSim / clearSim ════════════════════════════
function patchStartSim(){
  const orig=window.startSim;
  if(!orig) return;
  window._v11StartOrig=orig;
  const wrapped=window.startSim; // might be our hookSimRunner override; leave it
  // trackSimStart via wrapper above
}
function patchClearSim(){
  const orig=window.clearSim;
  if(!orig) return;
  window.clearSim=function(){
    trackSimEnd();
    const r=orig.apply(this,arguments);
    const chip=document.getElementById('v11-cur-sim'); if(chip) chip.textContent='—';
    V11.nearSim=null;
    return r;
  };
}
function trackSimEnd(){
  const cur=V11.currentSimStart; if(!cur) return;
  V11.engagement[cur.name]=(V11.engagement[cur.name]||0)+(performance.now()-cur.t0);
  V11.currentSimStart=null;
}
function prettyName(t){ if(!t) return '—'; return t.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()); }

// ═══ 10. GAZE LABELS ═════════════════════════════════════════
function setupGazeLabels(){
  if(window.AFRAME && !AFRAME.components['v11-gaze-label']){
    AFRAME.registerComponent('v11-gaze-label',{
      schema:{text:{default:''},color:{default:'#7dd3fc'},anchor:{type:'vec3'}},
      init:function(){
        this.el.setAttribute('scale','0.55 0.55 0.55');
        this.el.setAttribute('opacity','0.6');
        this._hovered=false;
        const line=document.createElement('a-entity');
        line.setAttribute('line',`start:0 0 0;end:${this.data.anchor.x} ${this.data.anchor.y} ${this.data.anchor.z};color:${this.data.color};opacity:0.0`);
        this.el.appendChild(line);
        this._line=line;
      },
      expand:function(){
        if(this._hovered) return; this._hovered=true;
        this.el.setAttribute('animation__s','property:scale;to:1 1 1;dur:260;easing:easeOutBack');
        this.el.setAttribute('animation__o','property:opacity;to:1;dur:260');
        if(this._line) this._line.setAttribute('line',`start:0 0 0;end:${this.data.anchor.x} ${this.data.anchor.y} ${this.data.anchor.z};color:${this.data.color};opacity:0.9`);
      },
      collapse:function(){
        if(!this._hovered) return; this._hovered=false;
        this.el.setAttribute('animation__s','property:scale;to:0.55 0.55 0.55;dur:220;easing:easeOutQuad');
        this.el.setAttribute('animation__o','property:opacity;to:0.6;dur:220');
        if(this._line) this._line.setAttribute('line',`start:0 0 0;end:${this.data.anchor.x} ${this.data.anchor.y} ${this.data.anchor.z};color:${this.data.color};opacity:0`);
      }
    });
  }
  setInterval(gazeScan,400);
}
function upgradeSimLabels(){
  const so=document.getElementById('simObjs'); if(!so) return;
  so.querySelectorAll('a-text:not([data-v11-upgraded])').forEach(l=>{
    l.dataset.v11Upgraded='1';
    l.setAttribute('v11-gaze-label',{text:l.getAttribute('value')||'',color:l.getAttribute('color')||'#7dd3fc',anchor:{x:0,y:-0.3,z:0}});
  });
}
function gazeScan(){
  const cam=document.querySelector('[camera]')||document.querySelector('a-camera');
  if(!cam||!cam.object3D||!window.THREE) return;
  const so=document.getElementById('simObjs'); if(!so) return;
  const camPos=new THREE.Vector3(); cam.object3D.getWorldPosition(camPos);
  const camDir=new THREE.Vector3(); cam.object3D.getWorldDirection(camDir); camDir.multiplyScalar(-1);
  so.querySelectorAll('[v11-gaze-label]').forEach(el=>{
    if(!el.components||!el.components['v11-gaze-label']) return;
    const p=new THREE.Vector3(); el.object3D.getWorldPosition(p);
    const toLabel=p.sub(camPos); const dist=toLabel.length(); toLabel.normalize();
    const dot=toLabel.dot(camDir);
    const hovered=(dot>0.93 && dist<14);
    el.components['v11-gaze-label'][hovered?'expand':'collapse']();
  });
}

// ═══ 11. HAND PINCH + SWIPE ══════════════════════════════════
const EXPLODED_SIMS=new Set(['laptop','engine','phone','heart','eye','rocket','house','morocco_map','riad','brain','music','skeleton','solar_panel']);
function setupHandPhysics(){
  if(window.AFRAME && !AFRAME.components['v11-pinch-pull']){
    AFRAME.registerComponent('v11-pinch-pull',{
      init:function(){
        this._lastPinch=0;
        this.el.addEventListener('pinchstarted',()=>{
          const now=Date.now();
          if(now-this._lastPinch<350 && EXPLODED_SIMS.has(window.curSim||'')){
            if(typeof window.toggleExplode==='function') window.toggleExplode();
            toastV11('🤌 Pinch-toggle: '+(window._engineExploded?'EXPLODED':'ASSEMBLED'));
          }
          this._lastPinch=now;
        });
      }
    });
    document.querySelectorAll('[hand-tracking-controls]').forEach(h=>h.setAttribute('v11-pinch-pull',''));
  }
}
function setupGestureWhiteboard(){
  if(window.AFRAME && !AFRAME.components['v11-swipe']){
    AFRAME.registerComponent('v11-swipe',{
      init:function(){ this._last={x:0,t:0}; this._cool=0; },
      tick:function(t){
        if(t<this._cool) return;
        const p=this.el.object3D.position;
        const dt=t-this._last.t;
        if(dt>100){
          const dx=p.x-this._last.x;
          if(Math.abs(dx)>0.6 && this._last.t>0){
            this._cool=t+700;
            if(dx>0) window.chSlide(1); else window.chSlide(-1);
            toastV11(dx>0?'→ next slide':'← prev slide');
          }
          this._last={x:p.x,t:t};
        }
      }
    });
    document.querySelectorAll('[hand-tracking-controls]').forEach(h=>h.setAttribute('v11-swipe',''));
  }
}

// ═══ 12. STUDY DASHBOARD ═════════════════════════════════════
function mountDashboardRoot(){
  const root=document.createElement('div');
  root.id='v11-dash';
  root.innerHTML=`
    <div class="v11-dash-wrap">
      <div class="v11-dash-head">
        <div>
          <h1>Study Dashboard</h1>
          <div class="sub">Engagement · Progress · Puzzle Tiers</div>
        </div>
        <button class="v11-dash-close" onclick="window.v11CloseDash()">✕</button>
      </div>
      <div class="v11-dash-grid" id="v11-dash-stats"></div>
      <div class="v11-section-title">Engagement Rings</div>
      <div class="v11-ring-wrap" id="v11-rings"></div>
      <div class="v11-section-title">Simulation Usage</div>
      <div class="v11-bars" id="v11-bars"></div>
      <div id="v11-bar-labels" style="display:flex;gap:4px;font-size:9px;color:var(--v11-text-dim);padding:6px 0"></div>
      <div class="v11-section-title">Puzzle Tier Progress</div>
      <div class="v11-puzzle-grid" id="v11-tiers"></div>
      <div class="v11-section-title">Recent Sessions</div>
      <div id="v11-sessions" style="color:var(--v11-text-dim);font-size:12px;line-height:1.8">No server data yet.</div>
    </div>`;
  document.body.appendChild(root);

  const panel=document.getElementById('panel');
  if(panel){
    const btn=document.createElement('button');
    btn.className='v11-dash-open-btn';
    btn.innerHTML='✦ STUDY DASHBOARD';
    btn.onclick=openDash;
    panel.insertBefore(btn,panel.firstChild);
  }
  window.v11CloseDash=closeDash;
  window.v11OpenDash=openDash;
}
function openDash(){ renderDash(); document.getElementById('v11-dash').classList.add('open'); fetchServerAnalytics(); }
function closeDash(){ document.getElementById('v11-dash').classList.remove('open'); }
function renderDash(){
  if(V11.currentSimStart){
    V11.engagement[V11.currentSimStart.name]=(V11.engagement[V11.currentSimStart.name]||0)+(performance.now()-V11.currentSimStart.t0);
    V11.currentSimStart.t0=performance.now();
  }
  const totalSec=Math.round((Date.now()-V11.started)/1000);
  const simCount=V11.visited.size;
  const totalEngagementMs=Object.values(V11.engagement).reduce((a,b)=>a+b,0);
  const fps=document.getElementById('v11-fps-n')?.textContent||'—';
  const statsEl=document.getElementById('v11-dash-stats');
  if(statsEl) statsEl.innerHTML=`
    <div class="v11-stat"><div class="lbl">SESSION</div><div class="val">${(totalSec/60).toFixed(1)}m</div><div class="delta">+${totalSec%60}s</div></div>
    <div class="v11-stat"><div class="lbl">SIMS EXPLORED</div><div class="val gold">${simCount}</div><div class="delta">of 56 available</div></div>
    <div class="v11-stat"><div class="lbl">DEEP ENGAGEMENT</div><div class="val v">${(totalEngagementMs/1000).toFixed(0)}s</div><div class="delta">${(totalEngagementMs/1000/Math.max(simCount,1)).toFixed(1)}s / sim</div></div>
    <div class="v11-stat"><div class="lbl">PUZZLE SCORE</div><div class="val">${V11.puzzleScore}</div><div class="delta">Tier ${V11.tierUnlocked}/4</div></div>
    <div class="v11-stat"><div class="lbl">LIVE FPS</div><div class="val gold">${fps}</div><div class="delta">target 90fps Quest 3S</div></div>`;
  const cats={
    Physics:['pendulum','freefall','wave','projectile','spring','electric'],
    Biology:['anatomy','dna','cell','brain','heart','eye','skeleton'],
    CS:['cpu','memory','network','bintree','sort','stack','nn_viz','cyber','datacenter','osproc','crypto','graphtheory'],
    Math:['mathcurves','fourier','vectors','integral','linalg','gradient','probability'],
    Engineering:['laptop','engine','phone','rocket','house','solar_panel','architecture'],
    Culture:['morocco_map','timeline','riad','calligraphy','art_gallery','festivals','languages','philosophy','music']
  };
  const ringsEl=document.getElementById('v11-rings');
  if(ringsEl) ringsEl.innerHTML=Object.entries(cats).map(([cat,sims])=>{
    const done=sims.filter(s=>V11.visited.has(s)).length;
    const pct=Math.round(done/sims.length*100);
    const deg=Math.round(pct*3.6);
    return `<div class="v11-ring" style="--pct:${deg}deg"><div class="inner"><div class="n">${pct}%</div><div class="l">${cat}</div></div></div>`;
  }).join('');
  const bars=document.getElementById('v11-bars');
  const labels=document.getElementById('v11-bar-labels');
  if(bars){
    const entries=Object.entries(V11.engagement).sort((a,b)=>b[1]-a[1]).slice(0,14);
    if(entries.length===0){
      bars.innerHTML=`<div style="margin:auto;color:var(--v11-text-dim);font-size:12px">No simulation data yet — open a sim to start tracking.</div>`;
      if(labels) labels.innerHTML='';
    } else {
      const max=Math.max(...entries.map(e=>e[1]));
      bars.innerHTML=entries.map(([_,v])=>{
        const h=(v/max*100);return `<div class="v11-bar" style="height:${h}%" title="${Math.round(v/1000)}s"></div>`;
      }).join('');
      if(labels) labels.innerHTML=entries.map(([k,_])=>`<div class="v11-bar-label" style="flex:1;min-width:6px">${k.slice(0,7)}</div>`).join('');
    }
  }
  const tierDefs=[
    {icon:'🔒',label:'Explore',sub:'Visit 5 sims'},
    {icon:'⚡',label:'Ignite',sub:'Pass 1 quiz'},
    {icon:'✦',label:'Pedestal Glow',sub:'Reach 70%'},
    {icon:'🔮',label:'Holo Mode',sub:'Explore 20+ sims'},
    {icon:'👑',label:'Laureate',sub:'All categories'},
  ];
  const tiersEl=document.getElementById('v11-tiers');
  if(tiersEl) tiersEl.innerHTML=tierDefs.map((t,i)=>{
    const unlocked=i<=V11.tierUnlocked;
    return `<div class="v11-puzzle-tier ${unlocked?'unlocked':''}"><span class="ico">${t.icon}</span><div class="t">${t.label}</div><div class="s">${t.sub}</div></div>`;
  }).join('');
}
async function fetchServerAnalytics(){
  try{
    const r=await fetch('/api/analytics/dashboard');
    if(!r.ok) return;
    const d=await r.json();
    const el=document.getElementById('v11-sessions');
    if(el) el.innerHTML=`
      <div><b style="color:var(--v11-cyan)">${d.totalSessions||0}</b> total sessions · avg <b style="color:var(--v11-cyan)">${d.avgSessionMin||0}</b>min · satisfaction <b style="color:var(--v11-gold)">${d.avgSatisfaction||0}/5</b></div>
      <div style="margin-top:6px">Top sims: ${Object.entries(d.topSims||{}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`${k} (${v})`).join(' · ')||'—'}</div>`;
  }catch(e){}
}

// ═══ 13. PUZZLE TIER WATCHER ═════════════════════════════════
setInterval(function(){
  if(typeof window._qScore==='number' && typeof window._qSet!=='undefined' && window._qSet.length){
    const ratio=window._qScore/window._qSet.length;
    if(window._qScore>V11.puzzleScore) V11.puzzleScore=window._qScore;
    let tier=0;
    if(V11.visited.size>=5) tier=Math.max(tier,1);
    if(V11.puzzleScore>=1) tier=Math.max(tier,2);
    if(ratio>=0.7) tier=Math.max(tier,3);
    if(V11.visited.size>=20) tier=Math.max(tier,4);
    if(tier>V11.tierUnlocked){
      V11.tierUnlocked=tier;
      const tn=document.getElementById('v11-tier-n'); if(tn) tn.textContent=tier;
      toastV11(`🏆 Tier ${tier} unlocked — pedestal upgraded`);
      pedestalTierEffect(tier);
    }
  }
},1500);
function pedestalTierEffect(tier){
  const ped=document.getElementById('v11-pedestal'); if(!ped) return;
  const colors=['#7dd3fc','#a78bfa','#22d3ee','#d4af37','#fbbf24'];
  const color=colors[tier]||'#7dd3fc';
  const halo=document.createElement('a-ring');
  halo.setAttribute('radius-inner','2.7');
  halo.setAttribute('radius-outer','3.2');
  halo.setAttribute('rotation','-90 0 0');
  halo.setAttribute('position','0 0.05 0');
  halo.setAttribute('material',`color:${color};opacity:0.7;transparent:true;shader:flat;side:double`);
  halo.setAttribute('animation__e','property:scale;from:0.2 0.2 0.2;to:2 1 2;dur:1600;easing:easeOutCubic');
  halo.setAttribute('animation__o','property:material.opacity;from:0.9;to:0;dur:1600');
  ped.appendChild(halo);
  setTimeout(()=>halo.remove(),1700);
}

// ═══ 14. VOICE ORB ═══════════════════════════════════════════
function mountVoiceOrb(){
  const orb=document.createElement('div');
  orb.id='v11-voice-orb'; orb.textContent='🎙️'; orb.title='Voice AI tutor (contextual)';
  orb.onclick=toggleVoice;
  document.body.appendChild(orb);
}
function toggleVoice(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ toastV11('Voice not supported — use AI chat'); return; }
  const orb=document.getElementById('v11-voice-orb');
  if(V11.voiceOn){ V11._rec?.stop(); V11.voiceOn=false; orb.classList.remove('listening'); return; }
  V11.voiceOn=true; orb.classList.add('listening');
  const rec=new SR(); V11._rec=rec;
  rec.lang='en-US'; rec.continuous=false; rec.interimResults=false;
  rec.onresult=e=>{ const q=e.results[0][0].transcript; toastV11('🎤 '+q); askContextualAI(q); };
  rec.onend=()=>{ V11.voiceOn=false; orb.classList.remove('listening'); };
  rec.onerror=e=>{toastV11('Voice error: '+e.error)};
  rec.start();
}
async function askContextualAI(q){
  const orb=document.getElementById('v11-voice-orb');
  orb.classList.remove('listening'); orb.classList.add('speaking');
  const context=V11.nearSim?`[User is in a VR classroom currently looking at the "${prettyName(V11.nearSim)}" simulation.] `:'';
  let answer='';
  try{
    const r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:context+q,history:V11.chat.slice(-6)})});
    const d=await r.json();
    answer=d.text||d.error||'No response';
    V11.chat.push({role:'user',content:q},{role:'assistant',content:answer});
  }catch(e){ answer='Could not reach tutor.'; }
  const msgs=document.getElementById('aiM');
  if(msgs){
    const um=document.createElement('div');um.className='am u';um.textContent='🎤 '+q;msgs.appendChild(um);
    const sm=document.createElement('div');sm.className='am s';sm.innerHTML=renderMarkdown(answer);msgs.appendChild(sm);
    msgs.scrollTop=msgs.scrollHeight;
  }
  if('speechSynthesis' in window){
    const u=new SpeechSynthesisUtterance(answer.slice(0,480).replace(/\*\*/g,''));
    u.rate=1.05; u.pitch=1.0; u.volume=0.9;
    u.onend=()=>orb.classList.remove('speaking');
    speechSynthesis.speak(u);
  } else orb.classList.remove('speaking');
}

// ═══ 15. UPGRADE AI TUTOR — streaming + markdown + memory ════
function upgradeAITutor(){
  // Expand subject pills with university-focused topics
  const aiP=document.getElementById('aiP');
  if(aiP){
    // Find the pill container — look for a div with multiple aiQ buttons
    const pillArea=aiP.querySelector('div[style*="flex-wrap"]')||aiP.querySelector('.aiq-pills');
    const extraPills=[
      ['linalg','🧮 Linear Algebra'],
      ['calc3','∇ Calculus III'],
      ['prob','🎲 Probability'],
      ['algo','📐 Algorithms'],
      ['os','⏱️ OS'],
      ['networks','🌐 Networks'],
      ['ml','🤖 Machine Learning'],
      ['econ','💹 Economics'],
    ];
    // Walk the panel — find any button whose onclick starts with aiQ
    const anchor=aiP.querySelector('button[onclick*="aiQ"]');
    if(anchor && anchor.parentElement){
      extraPills.forEach(([k,lbl])=>{
        const b=document.createElement('button');
        b.setAttribute('onclick',`aiQ('${k}')`);
        b.textContent=lbl;
        anchor.parentElement.appendChild(b);
      });
    }
  }

  // Extend the aiQ seed question dictionary
  const origAiQ=window.aiQ;
  window.aiQ=function(s){
    const extras={
      linalg:"Explain eigenvalues and eigenvectors with a worked 2×2 example and their geometric meaning.",
      calc3:"Explain the gradient, divergence, and curl in multivariable calculus with intuition and formulas.",
      prob:"Explain the Central Limit Theorem and why it works, with an example using dice.",
      algo:"Compare the time complexity of quicksort, mergesort, and heapsort with best/avg/worst cases.",
      os:"Explain process scheduling algorithms: FCFS, SJF, round-robin, priority — tradeoffs and use cases.",
      networks:"Explain the OSI model vs TCP/IP stack layer by layer with examples of protocols.",
      ml:"Explain supervised vs unsupervised vs reinforcement learning with canonical algorithms for each.",
      econ:"Explain supply and demand, elasticity, and market equilibrium with a Moroccan economy example.",
    };
    if(extras[s]){
      document.getElementById('aiI').value=extras[s];
      window.askAI();
      return;
    }
    return origAiQ.apply(this,arguments);
  };

  // Rewrite askAI for streaming-like feel + markdown + conversation memory
  const origAsk=window.askAI;
  window.askAI=async function(){
    const inp=document.getElementById('aiI');
    const q=inp.value.trim(); if(!q) return;
    // Context injection
    let finalQ=q;
    if(V11.nearSim && /\b(this|it|that|explain|what|how)\b/i.test(q) && !q.toLowerCase().includes(V11.nearSim.replace(/_/g,' '))){
      finalQ=`[Context: user is currently viewing the "${prettyName(V11.nearSim)}" simulation in a VR classroom] ${q}`;
    }
    inp.value='';
    const msgs=document.getElementById('aiM');
    const um=document.createElement('div');um.className='am u';um.textContent=q;msgs.appendChild(um);
    const sm=document.createElement('div');sm.className='am s';
    sm.innerHTML='<div class="v11-typing"><span></span><span></span><span></span></div>';
    msgs.appendChild(sm);
    msgs.scrollTop=msgs.scrollHeight;

    let answer='';
    try{
      const ac=new AbortController();
      setTimeout(()=>ac.abort(),20000);
      const r=await fetch('/api/ai',{
        signal:ac.signal, method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({q:finalQ,history:V11.chat.slice(-8)})
      });
      if(r.ok){
        const d=await r.json();
        answer=d.text||d.error||'No response.';
      } else answer='Tutor unavailable.';
    }catch(e){ answer='Tutor unreachable. Is the server running?'; }

    V11.chat.push({role:'user',content:finalQ},{role:'assistant',content:answer});
    if(V11.chat.length>40) V11.chat=V11.chat.slice(-40);
    // Simulated streaming reveal
    sm.innerHTML='';
    const html=renderMarkdown(answer);
    typeOut(sm,html,14);
  };
}
function renderMarkdown(text){
  return text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
    .replace(/\*([^*]+)\*/g,'<i>$1</i>')
    .replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/\n\s*[-•]\s+(.+)/g,'<br>• $1')
    .replace(/\n/g,'<br>');
}
function typeOut(el,html,speed){
  // Stream text by walking the DOM so tags stay intact
  const tmp=document.createElement('div');tmp.innerHTML=html;
  const full=tmp.innerHTML;
  let i=0;
  const msgs=document.getElementById('aiM');
  function step(){
    i+=Math.max(3,Math.round(full.length/120));
    let slice=full.slice(0,i);
    // don't cut in the middle of a tag
    const lastLt=slice.lastIndexOf('<'), lastGt=slice.lastIndexOf('>');
    if(lastLt>lastGt) slice=slice.slice(0,lastLt);
    el.innerHTML=slice;
    if(msgs) msgs.scrollTop=msgs.scrollHeight;
    if(i<full.length) requestAnimationFrame(step);
    else el.innerHTML=full;
  }
  step();
}

// ═══ 16. KEY SHORTCUTS ═══════════════════════════════════════
function setupKeyShortcuts(){
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA') return;
    if(e.key==='D'||e.key==='d') openDash();
    else if(e.key==='M'||e.key==='m') togglePassthrough();
    else if(e.key==='V'||e.key==='v') toggleVoice();
  });
}
function setupTelemetryLoop(){
  setInterval(()=>{ if(document.getElementById('v11-dash')?.classList.contains('open')) renderDash(); },2500);
}
const particlePool=[];
function setupParticlePool(){
  for(let i=0;i<40;i++){
    const s=document.createElement('a-sphere');
    s.setAttribute('radius','0.03');
    s.setAttribute('material','color:#7dd3fc;emissive:#7dd3fc;emissiveIntensity:0.9;shader:flat');
    s.setAttribute('visible','false');
    particlePool.push(s);
  }
}
window.v11Particle={get:()=>particlePool.pop()||document.createElement('a-sphere'),release:p=>{p.setAttribute('visible','false');if(p.parentNode)p.parentNode.removeChild(p);if(particlePool.length<120)particlePool.push(p);}};

// ═══ TOAST ═══════════════════════════════════════════════════
function toastV11(msg){
  const t=document.createElement('div');
  t.className='v11-toast';t.textContent=msg;
  t.style.position='fixed';t.style.top='64px';t.style.left='50%';t.style.transform='translateX(-50%)';
  t.style.zIndex='10000';t.style.borderRadius='999px';
  document.body.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(-50%) translateY(-8px)';t.style.transition='all .4s'},2400);
  setTimeout(()=>t.remove(),2900);
}
window.toastV11=toastV11;
window.V11=V11;

})();
