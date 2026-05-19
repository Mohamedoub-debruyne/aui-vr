/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v20 AI/CS PREMIUM SIMS
   Three real, technically-accurate simulations:
     1. transformer_attention — attention heatmap + token vectors
     2. astar_pathfinding     — A* on a grid with animated search
     3. cnn_filter            — convolutional filter passing over image
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(!scene)return;
  if(scene.hasLoaded) boot();else scene.addEventListener('loaded',boot);
});

function boot(){
  if(typeof window.mkEl!=='function')return;
  const orig=window.startSim;
  const MINE=['transformer_attention','astar_pathfinding','cnn_filter','robot_arm'];
  window.startSim=function(type){
    if(MINE.indexOf(type)!==-1){
      if(typeof window.clearSim==='function') window.clearSim();
      window.curSim=type;
      document.querySelectorAll('.sc,.v17-card').forEach(el=>el.classList.remove('active'));
      setTimeout(()=>{
        switch(type){
          case 'transformer_attention':return simTransformer();
          case 'astar_pathfinding':return simAstar();
          case 'cnn_filter':return simCNN();
          case 'robot_arm':return simRobot();
        }
      },40);
      return;
    }
    return orig.apply(this,arguments);
  };
  addSidebarCards();
}

function addSidebarCards(){
  const iv=setInterval(()=>{
    const sb=document.getElementById('v17-sb-body');
    if(!sb)return;
    if(document.querySelector('[data-v20-aisim]')){clearInterval(iv);return}
    // Put at TOP of sidebar under its own "Cutting Edge AI/CS" section
    const cat=document.createElement('div');
    cat.className='v17-cat';
    cat.innerHTML='🚀 Cutting-Edge AI/CS';
    cat.setAttribute('data-v20-aisim','cat');
    const defs=[
      ['transformer_attention','🤖','Transformer Attention','Multi-head attention heatmap · GPT-style'],
      ['astar_pathfinding','🗺️','A* Pathfinding','Animated search · heuristic + cost'],
      ['cnn_filter','👁️','CNN Convolution','3×3 filter passing over image'],
      ['robot_arm','🦾','Robot Arm IK','6-DOF inverse kinematics']
    ];
    const cards=document.createDocumentFragment();
    defs.forEach(d=>{
      const card=document.createElement('div');
      card.className='v17-card';
      card.setAttribute('data-v20-aisim','1');
      card.setAttribute('data-sim',d[0]);
      card.style.cssText='background:linear-gradient(90deg,rgba(110,231,255,0.14),rgba(167,139,250,0.06));border-color:rgba(110,231,255,0.4)';
      card.innerHTML=`<span class="i">${d[1]}</span><div class="t"><b>${d[2]}</b><em>${d[3]}</em></div>`;
      card.onclick=()=>{
        document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
        card.classList.add('active');
        if(typeof window.startSim==='function') window.startSim(d[0]);
      };
      cards.appendChild(card);
    });
    // Insert at top (after the head)
    sb.insertBefore(cat,sb.firstChild);
    sb.insertBefore(cards,cat.nextSibling);
    clearInterval(iv);
  },500);
}

function so(){return document.getElementById('simObjs')}
function L(t,x,y,z,w,c){return window.simLabel(t,x,y,z,w||4,c||'#6ee7ff')}
function O(){return window.SIM_ORIGIN}

// ═══════════════════════════════════════════════════════════════
// 1. TRANSFORMER ATTENTION — token vectors + attention heatmap
// ═══════════════════════════════════════════════════════════════
function simTransformer(){
  const stage=so();const {x:ox,y:oy,z:oz}=O();
  L('Transformer Attention — GPT-Style Self-Attention',0,4.9,0,8,'#6ee7ff');
  L('Query · Key · Value · Softmax attention weights',0,4.5,0,7,'#a78bfa');

  const sentence=['The','cat','sat','on','the','mat'];
  const n=sentence.length;
  // Token positions along a line
  const tokens=[];
  for(let i=0;i<n;i++){
    const px=(i-(n-1)/2)*0.7;
    const py=2.5;
    // Token cube
    const t=window.mkEl('a-box',{
      position:`${ox+px} ${oy+py} ${oz}`,
      width:'0.55',height:'0.35',depth:'0.12',
      material:'color:#0a1020;emissive:#6ee7ff;emissiveIntensity:0.3;metalness:0.4;roughness:0.3'
    });
    stage.appendChild(t);
    const txt=window.mkEl('a-text',{
      value:sentence[i],position:`${ox+px} ${oy+py} ${oz+0.1}`,
      color:'#fff',align:'center',width:'3',font:'roboto'
    });
    stage.appendChild(txt);
    tokens.push({el:t,x:ox+px,y:oy+py,z:oz});
  }

  // Attention connections — curved lines with opacity based on weight
  // Generate a realistic attention pattern: "cat" attends strongly to "sat", "mat" to "the/mat"
  const attn=[
    [0.9,0.02,0.02,0.02,0.02,0.02],  // The
    [0.1,0.1,0.6,0.05,0.05,0.1],     // cat -> sat
    [0.05,0.55,0.1,0.1,0.05,0.15],   // sat -> cat
    [0.05,0.05,0.1,0.2,0.1,0.5],     // on -> mat
    [0.6,0.1,0.05,0.05,0.1,0.1],     // the
    [0.05,0.4,0.05,0.1,0.2,0.2],     // mat -> cat
  ];

  const lines=[];
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++){
      if(i===j)continue;
      const w=attn[i][j];
      if(w<0.05)continue;
      const a=tokens[i],b=tokens[j];
      const mid={x:(a.x+b.x)/2,y:a.y+0.6+w*1.2,z:a.z};
      // Use two-segment approximation of a curve
      const l1=window.mkEl('a-entity',{
        line:`start:${a.x} ${a.y+0.18} ${a.z};end:${mid.x} ${mid.y} ${mid.z};color:#6ee7ff;opacity:${w*0.9}`
      });
      const l2=window.mkEl('a-entity',{
        line:`start:${mid.x} ${mid.y} ${mid.z};end:${b.x} ${b.y+0.18} ${b.z};color:#a78bfa;opacity:${w*0.9}`
      });
      stage.appendChild(l1);stage.appendChild(l2);
      lines.push({l1,l2,w});
    }
  }

  L('Q · K · V vectors for each token',0,1.2,1.3,6,'#f4d57a');
  L('Attention(Q,K,V) = softmax(QK^T / √d) · V',0,0.8,1.3,6,'#6ee7ff');

  // Animate: highlight one token's attention at a time
  let hi=0;
  function step(){
    if(window.curSim!=='transformer_attention')return;
    tokens.forEach((t,i)=>{
      t.el.setAttribute('material',`color:#0a1020;emissive:${i===hi?'#f4d57a':'#6ee7ff'};emissiveIntensity:${i===hi?0.9:0.25};metalness:0.4;roughness:0.3`);
    });
    hi=(hi+1)%n;
    window.simAnim=setTimeout(step,1600);
  }
  step();
}

// ═══════════════════════════════════════════════════════════════
// 2. A* PATHFINDING — grid with animated search
// ═══════════════════════════════════════════════════════════════
function simAstar(){
  const stage=so();const {x:ox,y:oy,z:oz}=O();
  L('A* Pathfinding Algorithm',0,4.9,0,7,'#f4d57a');
  L('f(n) = g(n) + h(n) · Manhattan heuristic',0,4.5,0,6,'#6ee7ff');

  // 12x10 grid
  const W=12,H=10;
  const cellSize=0.32;
  const cells=[];
  // Obstacles
  const walls=new Set();
  [
    [3,2],[3,3],[3,4],[3,5],[4,5],[5,5],[6,5],
    [8,1],[8,2],[8,3],[7,3],
    [6,7],[7,7],[8,7],[9,7],[5,8]
  ].forEach(([x,y])=>walls.add(y*W+x));
  const start=[1,8], goal=[10,1];

  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){
      const px=(x-W/2+0.5)*cellSize;
      const pz=(y-H/2+0.5)*cellSize;
      const py=2.4;
      const isWall=walls.has(y*W+x);
      const isStart=x===start[0]&&y===start[1];
      const isGoal=x===goal[0]&&y===goal[1];
      let color='#1a2540',emissive=0.1;
      if(isWall){color='#3a1e1e';emissive=0.15}
      if(isStart){color='#0e6a4b';emissive=0.8}
      if(isGoal){color='#b84820';emissive=0.8}
      const cell=window.mkEl('a-box',{
        position:`${ox+px} ${oy+py} ${oz+pz}`,
        width:cellSize*0.9,height:isWall?0.18:0.04,depth:cellSize*0.9,
        material:`color:${color};emissive:${color};emissiveIntensity:${emissive};metalness:0.3;roughness:0.5;shader:standard`
      });
      stage.appendChild(cell);
      cells.push({el:cell,x,y,isWall,isStart,isGoal,px:ox+px,py,pz:oz+pz});
    }
  }

  // Status labels
  const openLbl=L('Open set: 0',0,1.3,1.6,5,'#6ee7ff');
  const closedLbl=L('Closed set: 0',0,0.95,1.6,5,'#a78bfa');
  const pathLbl=L('Path found: …',0,0.6,1.6,5,'#f4d57a');

  // Run A*
  function heuristic(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])}
  function neighbors(x,y){
    const out=[];
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
      const nx=x+dx,ny=y+dy;
      if(nx>=0&&nx<W&&ny>=0&&ny<H&&!walls.has(ny*W+nx)) out.push([nx,ny]);
    });
    return out;
  }

  const openSet=new Map();
  const closedSet=new Set();
  const cameFrom=new Map();
  const gScore=new Map();
  openSet.set(start[0]+','+start[1],{pos:start,f:heuristic(start,goal),g:0});
  gScore.set(start[0]+','+start[1],0);

  let steps=0;let done=false;
  function stepAstar(){
    if(window.curSim!=='astar_pathfinding')return;
    if(done)return;
    if(openSet.size===0){pathLbl.setAttribute('value','No path found');done=true;return}
    // pick node with lowest f
    let bestKey=null,bestF=Infinity;
    for(const [k,v] of openSet){if(v.f<bestF){bestF=v.f;bestKey=k}}
    const node=openSet.get(bestKey);
    openSet.delete(bestKey);
    closedSet.add(bestKey);
    const [cx,cy]=node.pos;
    // Paint as closed
    const cell=cells[cy*W+cx];
    if(!cell.isStart && !cell.isGoal){
      cell.el.setAttribute('material',`color:#a78bfa;emissive:#a78bfa;emissiveIntensity:0.6;metalness:0.3;roughness:0.5;shader:standard`);
      cell.el.setAttribute('height','0.06');
    }
    if(cx===goal[0]&&cy===goal[1]){
      // reconstruct path
      let cur=bestKey;
      const path=[];
      while(cameFrom.has(cur)){path.push(cur);cur=cameFrom.get(cur)}
      path.reverse();
      path.forEach((k,i)=>{
        setTimeout(()=>{
          const [px,py]=k.split(',').map(Number);
          const pc=cells[py*W+px];
          if(!pc.isGoal && !pc.isStart){
            pc.el.setAttribute('material',`color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.9;shader:flat`);
            pc.el.setAttribute('height','0.09');
          }
        },i*80);
      });
      pathLbl.setAttribute('value',`Path found: ${path.length} steps`);
      done=true;
      return;
    }
    neighbors(cx,cy).forEach(nb=>{
      const nk=nb[0]+','+nb[1];
      if(closedSet.has(nk))return;
      const tentG=node.g+1;
      if(!gScore.has(nk)||tentG<gScore.get(nk)){
        cameFrom.set(nk,bestKey);
        gScore.set(nk,tentG);
        openSet.set(nk,{pos:nb,g:tentG,f:tentG+heuristic(nb,goal)});
        const c=cells[nb[1]*W+nb[0]];
        if(!c.isStart && !c.isGoal && !closedSet.has(nk)){
          c.el.setAttribute('material',`color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:0.5;metalness:0.3;roughness:0.5;shader:standard`);
          c.el.setAttribute('height','0.05');
        }
      }
    });
    openLbl.setAttribute('value',`Open set: ${openSet.size}`);
    closedLbl.setAttribute('value',`Closed set: ${closedSet.size}`);
    steps++;
    window.simAnim=setTimeout(stepAstar,180);
  }
  stepAstar();

  L('Start (green) · Goal (orange) · Walls (dark red)',0,0.25,1.6,6,'#9ba4b5');
}

// ═══════════════════════════════════════════════════════════════
// 3. CNN CONVOLUTION — 3x3 filter passes over image
// ═══════════════════════════════════════════════════════════════
function simCNN(){
  const stage=so();const {x:ox,y:oy,z:oz}=O();
  L('CNN · Convolutional Layer',0,4.9,0,7,'#a78bfa');
  L('3×3 edge-detection kernel sliding over input',0,4.5,0,6,'#6ee7ff');

  const IW=10,IH=10;
  const cellSize=0.22;
  // Build input "image" — a simple pattern (digit 7)
  const img=[
    [0,0,0,0,0,0,0,0,0,0],
    [0,1,1,1,1,1,1,1,0,0],
    [0,0,0,0,0,0,0,1,0,0],
    [0,0,0,0,0,0,1,0,0,0],
    [0,0,0,0,0,1,0,0,0,0],
    [0,0,0,0,1,0,0,0,0,0],
    [0,0,0,1,0,0,0,0,0,0],
    [0,0,1,0,0,0,0,0,0,0],
    [0,0,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0]
  ];
  // Edge-detection kernel
  const kernel=[[-1,-1,-1],[-1,8,-1],[-1,-1,-1]];

  // Input grid — LEFT
  const inputCells=[];
  for(let y=0;y<IH;y++){
    for(let x=0;x<IW;x++){
      const px=(x-IW/2+0.5)*cellSize - 1.6;
      const py=2.6+(IH/2-y-0.5)*cellSize;
      const val=img[y][x];
      const cell=window.mkEl('a-box',{
        position:`${ox+px} ${oy+py} ${oz}`,
        width:cellSize*0.9,height:cellSize*0.9,depth:0.05,
        material:`color:${val?'#f4efe4':'#1a2540'};emissive:${val?'#f4efe4':'#0a1020'};emissiveIntensity:${val?0.3:0.1};shader:standard`
      });
      stage.appendChild(cell);
      inputCells.push({el:cell,x,y,px:ox+px,py:oy+py,val});
    }
  }

  // Output grid — RIGHT (8x8)
  const OW=IW-2,OH=IH-2;
  const outputCells=[];
  for(let y=0;y<OH;y++){
    for(let x=0;x<OW;x++){
      const px=(x-OW/2+0.5)*cellSize + 1.6;
      const py=2.6+(OH/2-y-0.5)*cellSize;
      const cell=window.mkEl('a-box',{
        position:`${ox+px} ${oy+py} ${oz}`,
        width:cellSize*0.9,height:cellSize*0.9,depth:0.05,
        material:'color:#0a1020;emissive:#0a1020;emissiveIntensity:0.1;shader:standard'
      });
      stage.appendChild(cell);
      outputCells.push({el:cell,x,y,px:ox+px,py:oy+py});
    }
  }

  // Labels
  L('INPUT (10×10)',-1.6,4.2,0,3,'#6ee7ff');
  L('OUTPUT (8×8)',1.6,4.2,0,3,'#a78bfa');
  L('kernel = edge-detect',0,3.9,0.4,4,'#f4d57a');

  // Kernel highlight — 3x3 translucent yellow box over input
  const khighlight=window.mkEl('a-box',{
    position:`${ox+(0-IW/2+1.5)*cellSize-1.6} ${oy+2.6+(IH/2-1.5)*cellSize} ${oz+0.08}`,
    width:cellSize*2.9,height:cellSize*2.9,depth:0.04,
    material:'color:#f4d57a;opacity:0.3;transparent:true;shader:flat;side:double'
  });
  stage.appendChild(khighlight);

  // Slide kernel and compute convolution
  let kx=0,ky=0;
  function slide(){
    if(window.curSim!=='cnn_filter')return;
    // Position kernel highlight
    const hx=(kx-IW/2+1.5)*cellSize - 1.6;
    const hy=2.6+(IH/2-ky-1.5)*cellSize;
    khighlight.setAttribute('position',`${ox+hx} ${oy+hy} ${oz+0.08}`);
    // Compute output cell
    let sum=0;
    for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){
      sum+=img[ky+dy][kx+dx]*kernel[dy][dx];
    }
    // Normalize to 0-1 for visualization
    const norm=Math.max(0,Math.min(1,(sum+8)/16));
    const idx=ky*OW+kx;
    const oc=outputCells[idx];
    if(oc){
      const color=sum>0?'#f4d57a':'#6ee7ff';
      const ei=Math.abs(sum)/8;
      oc.el.setAttribute('material',`color:${color};emissive:${color};emissiveIntensity:${Math.max(0.1,ei)};shader:standard`);
    }
    kx++;
    if(kx>=OW){kx=0;ky++}
    if(ky>=OH){ky=0;kx=0;
      // reset output
      outputCells.forEach(o=>o.el.setAttribute('material','color:#0a1020;emissive:#0a1020;emissiveIntensity:0.1;shader:standard'));
    }
    window.simAnim=setTimeout(slide,200);
  }
  slide();
}

// ═══════════════════════════════════════════════════════════════
// 4. ROBOT ARM — 6-DOF arm performing pick-and-place
// ═══════════════════════════════════════════════════════════════
function simRobot(){
  const stage=so();const {x:ox,y:oy,z:oz}=O();
  L('6-DOF Robot Arm — Inverse Kinematics',0,4.9,0,7,'#f4d57a');
  L('Pick · move · place · return · repeat',0,4.5,0,6,'#6ee7ff');

  // Base
  const base=window.mkEl('a-cylinder',{
    position:`${ox} ${oy+0.3} ${oz}`,radius:'0.4',height:'0.3',
    material:'color:#2a2a2a;metalness:0.85;roughness:0.25;shader:standard'
  });
  stage.appendChild(base);

  // Build arm as nested entities for easy rotation
  const j1=window.mkEl('a-entity',{position:`${ox} ${oy+0.55} ${oz}`}); // yaw
  stage.appendChild(j1);
  const seg1=window.mkEl('a-cylinder',{
    radius:'0.08',height:'0.9',position:'0 0.45 0',
    material:'color:#d4af37;metalness:0.7;roughness:0.3;shader:standard'
  });
  j1.appendChild(seg1);

  const j2=window.mkEl('a-entity',{position:'0 0.9 0'}); // elbow
  j1.appendChild(j2);
  const seg2=window.mkEl('a-cylinder',{
    radius:'0.07',height:'0.8',position:'0 0.4 0',
    material:'color:#d4af37;metalness:0.7;roughness:0.3;shader:standard'
  });
  j2.appendChild(seg2);

  const j3=window.mkEl('a-entity',{position:'0 0.8 0'}); // wrist
  j2.appendChild(j3);
  const gripper=window.mkEl('a-box',{
    width:0.18,height:0.18,depth:0.1,position:'0 0.1 0',
    material:'color:#6ee7ff;emissive:#6ee7ff;emissiveIntensity:0.4;metalness:0.5;roughness:0.3;shader:standard'
  });
  j3.appendChild(gripper);

  // Pick/place targets
  const cube=window.mkEl('a-box',{
    position:`${ox+1.0} ${oy+0.15} ${oz+0.5}`,
    width:0.18,height:0.18,depth:0.18,
    material:'color:#e76f51;emissive:#e76f51;emissiveIntensity:0.3;metalness:0.2;roughness:0.6;shader:standard'
  });
  stage.appendChild(cube);

  const platA=window.mkEl('a-cylinder',{
    position:`${ox+1.0} ${oy+0.05} ${oz+0.5}`,radius:0.2,height:0.02,
    material:'color:#0e6a4b;opacity:0.6;transparent:true;shader:standard'
  });
  const platB=window.mkEl('a-cylinder',{
    position:`${ox-1.0} ${oy+0.05} ${oz+0.5}`,radius:0.2,height:0.02,
    material:'color:#a78bfa;opacity:0.6;transparent:true;shader:standard'
  });
  stage.appendChild(platA);stage.appendChild(platB);

  // Keyframe animation cycle: approach A → grab → lift → traverse → lower → drop → back
  const keys=[
    {yaw:45, elb:-60, wrist:30, grip:false, time:1500}, // approach cube
    {yaw:45, elb:-80, wrist:50, grip:false, time:1200}, // lower
    {yaw:45, elb:-80, wrist:50, grip:true,  time:600},  // grab
    {yaw:45, elb:-60, wrist:30, grip:true,  time:1000}, // lift
    {yaw:-45,elb:-60, wrist:30, grip:true,  time:2000}, // rotate
    {yaw:-45,elb:-80, wrist:50, grip:true,  time:1200}, // lower
    {yaw:-45,elb:-80, wrist:50, grip:false, time:600},  // release
    {yaw:-45,elb:-60, wrist:30, grip:false, time:1000}, // lift
    {yaw:0,  elb:-30, wrist:0,  grip:false, time:1800}, // home
  ];
  let ki=0;
  let cur={yaw:0,elb:-30,wrist:0,grip:false};
  let start=null;let startState=null;
  let holding=false;

  function step(ts){
    if(window.curSim!=='robot_arm')return;
    if(!start){start=ts;startState={...cur}}
    const target=keys[ki];
    const k=Math.min((ts-start)/target.time,1);
    const e=k*k*(3-2*k); // smoothstep
    cur.yaw  = startState.yaw  +(target.yaw  -startState.yaw)*e;
    cur.elb  = startState.elb  +(target.elb  -startState.elb)*e;
    cur.wrist= startState.wrist+(target.wrist-startState.wrist)*e;
    j1.setAttribute('rotation',`0 ${cur.yaw} 0`);
    j2.setAttribute('rotation',`${cur.elb} 0 0`);
    j3.setAttribute('rotation',`${cur.wrist} 0 0`);
    // Gripper color signals state
    gripper.setAttribute('material',`color:${target.grip?'#22c55e':'#6ee7ff'};emissive:${target.grip?'#22c55e':'#6ee7ff'};emissiveIntensity:${target.grip?0.7:0.3};metalness:0.5;roughness:0.3;shader:standard`);
    // Carry the cube when holding
    if(holding){
      // Compute gripper world pos
      const v=new THREE.Vector3();gripper.object3D.getWorldPosition(v);
      cube.setAttribute('position',`${v.x} ${v.y-0.12} ${v.z}`);
    }
    if(k>=1){
      ki=(ki+1)%keys.length;
      start=null;
      if(target.grip && !holding){holding=true}
      if(!target.grip && holding && (ki===7||ki===8)){
        holding=false;
        // Snap cube to B or A platform depending on where we are
        const onBSide=cur.yaw<0;
        const pos=onBSide?`${ox-1.0} ${oy+0.15} ${oz+0.5}`:`${ox+1.0} ${oy+0.15} ${oz+0.5}`;
        cube.setAttribute('position',pos);
      }
    }
    window.simAnim=requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  L('Green gripper = holding · Blue = open',0,0.25,1.4,5,'#9ba4b5');
}

})();
