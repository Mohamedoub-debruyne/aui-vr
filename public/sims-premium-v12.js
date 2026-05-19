/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v12 PREMIUM SIMULATIONS
   ────────────────────────────────────────────────────────────────
   Six research-grade simulations for university showcase:
     1. nn_training       — live training of a small NN (loss + weights)
     2. quantum_qubit     — Bloch sphere + superposition + measurement
     3. raft_consensus    — distributed systems, leader election
     4. crypto_rsa        — RSA key exchange with live number theory
     5. linalg_matrix     — 3D matrix transformation playground
     6. compiler_pipeline — lexer→parser→IR→assembly (SAL-style)
   ────────────────────────────────────────────────────────────────
   Each simulation:
     • uses the v10 helpers (mkEl, simLabel, so(), SIM_ORIGIN, ox/oy/oz)
     • registers on the SIM_ORIGIN pedestal (x:-6, y:0.3, z:-5)
     • cleans up via curSim/simAnim, respects clearSim()
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}
whenReady(function(){
  const sceneEl=document.getElementById('scene');
  if(!sceneEl){console.warn('[v12 sims] scene not found');return;}
  if(sceneEl.hasLoaded) boot();
  else sceneEl.addEventListener('loaded',boot);
});

function boot(){
  // Need v10's helpers — bail if not present
  if(typeof window.mkEl!=='function' || !window.SIM_ORIGIN){
    console.warn('[v12 sims] v10 helpers missing');return;
  }

  const origStartSim=window.startSim;
  const origRunSim=window.runSim;
  const PREMIUM_SIMS=['nn_training','quantum_qubit','raft_consensus','crypto_rsa','linalg_matrix','compiler_pipeline'];

  // Wrap startSim to handle premium sims
  window.startSim=function(type){
    if(PREMIUM_SIMS.indexOf(type)!==-1){
      if(typeof window.clearSim==='function') window.clearSim();
      window.curSim=type;
      document.querySelectorAll('.sc').forEach(el=>el.classList.remove('active'));
      const btn=document.querySelector(`[onclick*="startSim('${type}')"]`);
      if(btn) btn.classList.add('active');
      setTimeout(()=>buildPremium(type),40);
      return;
    }
    return origStartSim.apply(this,arguments);
  };

  // also wrap runSim for server-sync paths
  if(typeof origRunSim==='function'){
    window.runSim=function(type){
      if(PREMIUM_SIMS.indexOf(type)!==-1){
        if(typeof window.clearSim==='function') window.clearSim();
        window.curSim=type;
        setTimeout(()=>buildPremium(type),40);
        return;
      }
      return origRunSim.apply(this,arguments);
    };
  }

  // Register the cards in the sim panel
  addPremiumCards();
}

function so(){return document.getElementById('simObjs')}
function mk(tag,attrs){return window.mkEl(tag,attrs||{})}
function L(txt,x,y,z,w,c){return window.simLabel(txt,x,y,z,w||4,c||'#6ee7ff')}
function O(){return window.SIM_ORIGIN}

// ───────────────────────────────────────────────────────────────
// Inject premium sim cards into the sim panel
// ───────────────────────────────────────────────────────────────
function addPremiumCards(){
  const panel=document.getElementById('simP');
  if(!panel) return;
  // Section divider
  const wrap=document.createElement('div');
  wrap.style.cssText='padding:16px;border-top:1px solid rgba(212,175,55,0.18);background:linear-gradient(180deg,rgba(212,175,55,0.04),transparent)';
  wrap.innerHTML=`
    <div style="font-family:'Cormorant Garamond',serif;font-size:18px;color:#f4d57a;margin-bottom:4px;font-weight:500">
      ✦ University Research Lab
    </div>
    <div style="font-family:'Space Mono',monospace;font-size:10px;color:#9ba4b5;letter-spacing:2px;margin-bottom:12px">
      GRADUATE-LEVEL · 6 SIMS
    </div>
    <div class="v12-premium-grid" style="display:grid;grid-template-columns:1fr;gap:6px">
      ${premiumCards()}
    </div>`;
  panel.appendChild(wrap);

  // Style the premium cards to match v11 "sc" cards
  const cards=wrap.querySelectorAll('.sc');
  cards.forEach(c=>{
    c.style.borderColor='rgba(212,175,55,0.28)';
    c.style.background='linear-gradient(180deg,rgba(212,175,55,0.06),rgba(110,231,255,0.03))';
  });
}

function premiumCards(){
  const defs=[
    ['nn_training','🧠','Neural Network Training','Live gradient descent — watch weights update in 3D'],
    ['quantum_qubit','⚛️','Quantum Qubit Lab','Bloch sphere · superposition · measurement collapse'],
    ['raft_consensus','🗳️','Raft Consensus','Distributed leader election across 5 nodes'],
    ['crypto_rsa','🔐','RSA Cryptography','Prime-based key exchange with live math'],
    ['linalg_matrix','🧮','Matrix Transformations','Rotate, scale, shear — eigenvectors in 3D'],
    ['compiler_pipeline','⚙️','Compiler Pipeline','Lexer → Parser → IR → Assembly (SAL-style)']
  ];
  return defs.map(d=>`
    <div class="sc" onclick="startSim('${d[0]}')" style="border-color:rgba(212,175,55,.28);background:linear-gradient(180deg,rgba(212,175,55,.06),rgba(110,231,255,.03))">
      <span class="si">${d[1]}</span>
      <div class="sn" style="color:#f4d57a">${d[2]}</div>
      <div class="sd">${d[3]}</div>
    </div>`).join('');
}

// ───────────────────────────────────────────────────────────────
// Dispatch
// ───────────────────────────────────────────────────────────────
function buildPremium(type){
  const stage=so();if(!stage) return;
  const {x:ox,y:oy,z:oz}=O();
  switch(type){
    case 'nn_training':      return simNNTraining(stage,ox,oy,oz);
    case 'quantum_qubit':    return simQuantum(stage,ox,oy,oz);
    case 'raft_consensus':   return simRaft(stage,ox,oy,oz);
    case 'crypto_rsa':       return simRSA(stage,ox,oy,oz);
    case 'linalg_matrix':    return simLinalg(stage,ox,oy,oz);
    case 'compiler_pipeline':return simCompiler(stage,ox,oy,oz);
  }
}

// ═══════════════════════════════════════════════════════════════
// 1. NEURAL NETWORK TRAINING — live loss curve + weight bars
// ═══════════════════════════════════════════════════════════════
function simNNTraining(stage,ox,oy,oz){
  L('Neural Network Training — Live Gradient Descent',0,4.9,0,8,'#f4d57a');
  L('Binary classifier · 2-4-1 · learning XOR',0,4.5,0,6,'#6ee7ff');

  // 3 layer structure: 2 input, 4 hidden, 1 output
  const layers=[2,4,1];
  const layerX=[-2,0,2];
  const neurons=[];
  const weights=[];

  layers.forEach((n,li)=>{
    const row=[];
    for(let i=0;i<n;i++){
      const y=(i-(n-1)/2)*0.55+2.5;
      const sphere=mk('a-sphere',{
        position:`${ox+layerX[li]} ${oy+y} ${oz}`,
        radius:'0.18',
        material:'color:#1a2540;emissive:#6ee7ff;emissiveIntensity:0.4;metalness:0.3;roughness:0.2'
      });
      stage.appendChild(sphere);
      row.push({el:sphere,x:ox+layerX[li],y:oy+y,z:oz,act:0});
    }
    neurons.push(row);
  });

  // Weight lines between layers
  for(let li=0;li<layers.length-1;li++){
    for(let i=0;i<neurons[li].length;i++){
      for(let j=0;j<neurons[li+1].length;j++){
        const a=neurons[li][i], b=neurons[li+1][j];
        const line=mk('a-entity',{
          line:`start:${a.x} ${a.y} ${a.z};end:${b.x} ${b.y} ${b.z};color:#6ee7ff;opacity:0.3`
        });
        stage.appendChild(line);
        weights.push({el:line,a,b,w:(Math.random()-0.5)*2,from:i,to:j,layer:li});
      }
    }
  }

  // Loss display
  const lossLbl=L('Loss: 0.693',0,0.8,1.2,5,'#e76f51');
  const epochLbl=L('Epoch: 0',0,0.4,1.2,4,'#9ba4b5');

  // Loss curve background + bars
  const curveX=-3.2;const curveY=1.2;const curveZ=1.2;
  const curveBars=[];const maxBars=40;
  for(let i=0;i<maxBars;i++){
    const b=mk('a-box',{
      position:`${ox+curveX+i*0.08} ${oy+curveY} ${oz+curveZ}`,
      width:'0.07',height:'0.02',depth:'0.07',
      material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.5;shader:flat'
    });
    stage.appendChild(b);
    curveBars.push(b);
  }
  L('TRAINING LOSS',curveX+1.6,2.1,1.2,3,'#f4d57a');

  // XOR training data
  const X=[[0,0],[0,1],[1,0],[1,1]];
  const Y=[0,1,1,0];
  let epoch=0;const lr=0.15;
  // Initialize all weights
  const W1=[[Math.random()-.5,Math.random()-.5],[Math.random()-.5,Math.random()-.5],[Math.random()-.5,Math.random()-.5],[Math.random()-.5,Math.random()-.5]];
  const b1=[0,0,0,0];
  const W2=[Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()-.5];
  let b2=0;
  function sig(x){return 1/(1+Math.exp(-x))}
  function dsig(y){return y*(1-y)}

  let lossHistory=[];
  let step=0;
  function train(){
    if(window.curSim!=='nn_training') return;

    let totalLoss=0;
    // Mini-batch: one epoch = all 4 XOR samples
    for(let k=0;k<X.length;k++){
      const xi=X[k];const yi=Y[k];
      // Forward
      const h=[];
      for(let j=0;j<4;j++){
        let z=b1[j];
        for(let i=0;i<2;i++) z+=xi[i]*W1[j][i];
        h.push(sig(z));
      }
      let z2=b2;
      for(let j=0;j<4;j++) z2+=h[j]*W2[j];
      const yhat=sig(z2);
      // Loss (BCE)
      const eps=1e-8;
      totalLoss+=-(yi*Math.log(yhat+eps)+(1-yi)*Math.log(1-yhat+eps));
      // Backprop
      const dz2=yhat-yi;
      for(let j=0;j<4;j++){
        const dh=dz2*W2[j]*dsig(h[j]);
        for(let i=0;i<2;i++) W1[j][i]-=lr*dh*xi[i];
        b1[j]-=lr*dh;
        W2[j]-=lr*dz2*h[j];
      }
      b2-=lr*dz2;

      // Visualize activation
      neurons[0][0].el.setAttribute('material','emissiveIntensity',0.2+xi[0]*0.9);
      neurons[0][1].el.setAttribute('material','emissiveIntensity',0.2+xi[1]*0.9);
      for(let j=0;j<4;j++) neurons[1][j].el.setAttribute('material','emissiveIntensity',0.2+h[j]*0.9);
      neurons[2][0].el.setAttribute('material','emissiveIntensity',0.2+yhat*0.9);
    }
    const avgLoss=totalLoss/X.length;
    epoch++;
    lossHistory.push(avgLoss);
    if(lossHistory.length>maxBars) lossHistory.shift();

    // Update loss bars
    const maxL=Math.max(...lossHistory,0.05);
    lossHistory.forEach((l,i)=>{
      const h=Math.max(l/maxL*1.2,0.02);
      curveBars[i].setAttribute('height',h);
      curveBars[i].setAttribute('position',`${ox+curveX+i*0.08} ${oy+curveY+h/2} ${oz+curveZ}`);
    });

    // Update weight line opacity based on |w|
    weights.forEach(w=>{
      let val=0;
      if(w.layer===0) val=W1[w.to][w.from];
      else val=W2[w.from];
      const op=Math.min(0.12+Math.abs(val)*0.6,1.0);
      const c=val>0?'#6ee7ff':'#e76f51';
      w.el.setAttribute('line',`start:${w.a.x} ${w.a.y} ${w.a.z};end:${w.b.x} ${w.b.y} ${w.b.z};color:${c};opacity:${op}`);
    });

    lossLbl.setAttribute('value',`Loss: ${avgLoss.toFixed(4)}`);
    epochLbl.setAttribute('value',`Epoch: ${epoch}`);

    step++;
    // Reset if converged
    if(epoch>300){
      epoch=0;lossHistory=[];
      for(let j=0;j<4;j++){for(let i=0;i<2;i++) W1[j][i]=Math.random()-.5;b1[j]=0;}
      for(let j=0;j<4;j++) W2[j]=Math.random()-.5;b2=0;
    }
    window.simAnim=setTimeout(train,60);
  }
  train();
}

// ═══════════════════════════════════════════════════════════════
// 2. QUANTUM QUBIT LAB — Bloch sphere, superposition, measurement
// ═══════════════════════════════════════════════════════════════
function simQuantum(stage,ox,oy,oz){
  L('Quantum Qubit — Bloch Sphere',0,4.9,0,7,'#a78bfa');
  L('|ψ⟩ = α|0⟩ + β|1⟩ · gates: H · X · Z',0,4.5,0,6,'#6ee7ff');

  // Bloch sphere
  const cy=2.4;
  const sphere=mk('a-sphere',{
    position:`${ox} ${oy+cy} ${oz}`,radius:'1.1',
    material:'color:#6ee7ff;opacity:0.12;transparent:true;metalness:0.1;roughness:0.1;shader:standard'
  });
  stage.appendChild(sphere);

  // Wireframe rings
  ['0 0 0','90 0 0','0 0 90'].forEach((rot,i)=>{
    const ring=mk('a-ring',{
      'radius-inner':'1.08','radius-outer':'1.12',
      position:`${ox} ${oy+cy} ${oz}`,
      rotation:rot,
      material:`color:${['#6ee7ff','#a78bfa','#f4d57a'][i]};opacity:0.5;transparent:true;shader:flat;side:double`
    });
    stage.appendChild(ring);
  });

  // |0⟩ and |1⟩ poles
  const pole0=mk('a-sphere',{position:`${ox} ${oy+cy+1.1} ${oz}`,radius:'0.06',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:1;shader:flat'});
  const pole1=mk('a-sphere',{position:`${ox} ${oy+cy-1.1} ${oz}`,radius:'0.06',material:'color:#e76f51;emissive:#e76f51;emissiveIntensity:1;shader:flat'});
  stage.appendChild(pole0);stage.appendChild(pole1);
  const t0=mk('a-text',{value:'|0⟩',position:`${ox+0.18} ${oy+cy+1.25} ${oz}`,color:'#f4d57a',width:'2.5',align:'left'});
  const t1=mk('a-text',{value:'|1⟩',position:`${ox+0.18} ${oy+cy-1.25} ${oz}`,color:'#e76f51',width:'2.5',align:'left'});
  stage.appendChild(t0);stage.appendChild(t1);

  // State vector — starts at |0⟩ (theta=0)
  let theta=0, phi=0;
  const vec=mk('a-entity',{position:`${ox} ${oy+cy} ${oz}`});
  stage.appendChild(vec);
  const arrow=mk('a-cylinder',{radius:'0.025',height:'1.0',position:'0 0.5 0',material:'color:#a78bfa;emissive:#a78bfa;emissiveIntensity:0.8;shader:flat'});
  const tip=mk('a-cone',{position:'0 1.05 0','radius-bottom':'0.08','radius-top':'0',height:'0.18',material:'color:#a78bfa;emissive:#a78bfa;emissiveIntensity:0.9;shader:flat'});
  vec.appendChild(arrow);vec.appendChild(tip);

  // Probability bars
  const pLbl=L('P(|0⟩) = 1.00 · P(|1⟩) = 0.00',0,0.6,1.4,6,'#6ee7ff');
  const bar0=mk('a-box',{position:`${ox-1.4} ${oy+1.0} ${oz+1.2}`,width:'0.25',height:'1',depth:'0.1',material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.5;shader:flat'});
  const bar1=mk('a-box',{position:`${ox+1.4} ${oy+1.0} ${oz+1.2}`,width:'0.25',height:'0.02',depth:'0.1',material:'color:#e76f51;emissive:#e76f51;emissiveIntensity:0.5;shader:flat'});
  stage.appendChild(bar0);stage.appendChild(bar1);

  // Gate indicator
  const gateLbl=L('Gate: IDLE',0,4.1,0,5,'#9ba4b5');

  // Animate: cycle H gate → X gate → Z gate → measure
  const sequence=[
    {g:'H',theta:Math.PI/2,phi:0,t:3000},   // Hadamard: superposition
    {g:'X',theta:Math.PI/2,phi:Math.PI,t:3000},
    {g:'Z',theta:Math.PI/2,phi:0,t:3000},
    {g:'MEASURE',measure:true,t:2500},
  ];
  let si=0;let nextAt=performance.now()+500;let measuring=false;let measuredAt=0;

  function updateVector(){
    // Spherical → Cartesian; A-Frame Y-up
    const r=1.0;
    const x=r*Math.sin(theta)*Math.cos(phi);
    const y=r*Math.cos(theta);
    const z=r*Math.sin(theta)*Math.sin(phi);
    // rotate vec entity so its +Y aligns with (x,y,z)
    const len=Math.sqrt(x*x+y*y+z*z)||1;
    const rx=Math.atan2(z, y)*180/Math.PI;
    const rz=-Math.atan2(x, Math.sqrt(y*y+z*z))*180/Math.PI;
    vec.setAttribute('rotation',`${rx} 0 ${rz}`);
    // probabilities
    const p0=Math.cos(theta/2)**2;
    const p1=1-p0;
    bar0.setAttribute('height',Math.max(p0*1.2,0.02));
    bar0.setAttribute('position',`${ox-1.4} ${oy+0.5+p0*0.6} ${oz+1.2}`);
    bar1.setAttribute('height',Math.max(p1*1.2,0.02));
    bar1.setAttribute('position',`${ox+1.4} ${oy+0.5+p1*0.6} ${oz+1.2}`);
    pLbl.setAttribute('value',`P(|0⟩) = ${p0.toFixed(2)} · P(|1⟩) = ${p1.toFixed(2)}`);
  }
  updateVector();

  function loop(){
    if(window.curSim!=='quantum_qubit') return;
    const now=performance.now();
    if(now>=nextAt){
      const step=sequence[si];
      si=(si+1)%sequence.length;
      gateLbl.setAttribute('value',`Gate: ${step.g}`);
      if(step.measure){
        measuring=true;measuredAt=now;
        const p0=Math.cos(theta/2)**2;
        const collapsed=Math.random()<p0?0:Math.PI;
        // animate to collapsed state
        const startTheta=theta;
        const dur=900;
        const tween=()=>{
          if(window.curSim!=='quantum_qubit') return;
          const k=Math.min((performance.now()-measuredAt)/dur,1);
          theta=startTheta+(collapsed-startTheta)*k;
          updateVector();
          if(k<1) requestAnimationFrame(tween);
        };
        tween();
        gateLbl.setAttribute('value',`Gate: MEASURED → |${collapsed===0?'0':'1'}⟩`);
        nextAt=now+step.t;
      } else {
        // animate to target
        const t0=theta, p0=phi, t1=step.theta, p1=step.phi;
        const dur=800;const ts=now;
        const tween=()=>{
          if(window.curSim!=='quantum_qubit') return;
          const k=Math.min((performance.now()-ts)/dur,1);
          theta=t0+(t1-t0)*k;
          phi=p0+(p1-p0)*k;
          updateVector();
          if(k<1) requestAnimationFrame(tween);
        };
        tween();
        nextAt=now+step.t;
      }
    }
    window.simAnim=requestAnimationFrame(loop);
  }
  loop();
}

// ═══════════════════════════════════════════════════════════════
// 3. RAFT CONSENSUS — 5 nodes, leader election + log replication
// ═══════════════════════════════════════════════════════════════
function simRaft(stage,ox,oy,oz){
  L('Raft Consensus — Distributed Systems',0,4.9,0,7,'#6ee7ff');
  L('5 nodes · leader election · log replication',0,4.5,0,6,'#a78bfa');

  const N=5;
  const nodes=[];
  const radius=1.8;
  for(let i=0;i<N;i++){
    const ang=i/N*Math.PI*2-Math.PI/2;
    const x=Math.cos(ang)*radius, z=Math.sin(ang)*radius;
    const node=mk('a-sphere',{
      position:`${ox+x} ${oy+2.2} ${oz+z}`,radius:'0.32',
      material:'color:#1a2540;emissive:#6ee7ff;emissiveIntensity:0.3;metalness:0.5;roughness:0.2'
    });
    stage.appendChild(node);
    const lbl=mk('a-text',{
      value:`N${i}`,position:`${ox+x} ${oy+2.7} ${oz+z}`,
      color:'#6ee7ff',align:'center',width:'3'
    });
    stage.appendChild(lbl);
    const termLbl=mk('a-text',{
      value:'term:0',position:`${ox+x} ${oy+1.65} ${oz+z}`,
      color:'#9ba4b5',align:'center',width:'2.5'
    });
    stage.appendChild(termLbl);
    nodes.push({el:node,lbl,termLbl,x:ox+x,y:oy+2.2,z:oz+z,state:'follower',term:0,log:[],alive:true});
  }

  const stateLbl=L('State: Election in progress…',0,0.9,1.2,6,'#f4d57a');
  let leader=-1, term=0, stepT=0;

  function colorFor(s){
    if(s==='leader') return '#f4d57a';
    if(s==='candidate') return '#a78bfa';
    return '#6ee7ff';
  }
  function paint(){
    nodes.forEach((n,i)=>{
      if(!n.alive){
        n.el.setAttribute('material','emissive:#444;emissiveIntensity:0.2;color:#222;roughness:1');
        n.termLbl.setAttribute('value','DOWN');return;
      }
      const c=colorFor(n.state);
      const ei=n.state==='leader'?0.9:0.35;
      n.el.setAttribute('material',`color:#1a2540;emissive:${c};emissiveIntensity:${ei};metalness:0.5;roughness:0.2`);
      n.termLbl.setAttribute('value',`term:${n.term} · log:${n.log.length}`);
      n.lbl.setAttribute('color',c);
    });
  }

  // Heartbeat/message particles
  function pulse(fromIdx,toIdx,color){
    const f=nodes[fromIdx], t=nodes[toIdx];
    const p=mk('a-sphere',{
      position:`${f.x} ${f.y} ${f.z}`,radius:'0.07',
      material:`color:${color};emissive:${color};emissiveIntensity:1;shader:flat`
    });
    stage.appendChild(p);
    const dur=500;const t0=performance.now();
    const tween=()=>{
      const k=Math.min((performance.now()-t0)/dur,1);
      p.setAttribute('position',`${f.x+(t.x-f.x)*k} ${f.y+(t.y-f.y)*k} ${f.z+(t.z-f.z)*k}`);
      if(k<1) requestAnimationFrame(tween);
      else p.parentNode&&p.parentNode.removeChild(p);
    };
    tween();
  }

  function election(){
    term++;
    // pick random alive candidate
    const alive=nodes.filter(n=>n.alive);
    if(alive.length===0) return;
    const cand=alive[Math.floor(Math.random()*alive.length)];
    const ci=nodes.indexOf(cand);
    cand.state='candidate';cand.term=term;
    stateLbl.setAttribute('value',`Election: N${ci} candidate · term ${term}`);
    paint();
    // request votes
    let votes=1;
    nodes.forEach((n,i)=>{if(i!==ci&&n.alive){pulse(ci,i,'#a78bfa');setTimeout(()=>{votes++;if(votes>N/2 && cand.state==='candidate'){becomeLeader(ci)}},500+Math.random()*200);}});
  }
  function becomeLeader(idx){
    if(leader!==-1) nodes[leader].state='follower';
    leader=idx;
    nodes.forEach((n,i)=>{n.state=(i===idx)?'leader':'follower';n.term=term});
    stateLbl.setAttribute('value',`LEADER: N${idx} · term ${term}`);
    paint();
  }

  function heartbeat(){
    if(leader<0) return;
    const ldr=nodes[leader];
    if(!ldr.alive){leader=-1;return}
    // append random log entry occasionally
    if(Math.random()<0.4){
      const cmd='SET x='+Math.floor(Math.random()*100);
      ldr.log.push({term,cmd});
      nodes.forEach((n,i)=>{
        if(i!==leader&&n.alive){
          pulse(leader,i,'#f4d57a');
          setTimeout(()=>{n.log.push({term,cmd});paint();},500);
        }
      });
    } else {
      // plain heartbeat
      nodes.forEach((n,i)=>{if(i!==leader&&n.alive) pulse(leader,i,'#6ee7ff')});
    }
  }

  function chaos(){
    // 10% chance to kill / revive a node
    if(Math.random()<0.1){
      const i=Math.floor(Math.random()*N);
      nodes[i].alive=!nodes[i].alive;
      if(i===leader&&!nodes[i].alive){leader=-1;stateLbl.setAttribute('value','LEADER LOST · Re-electing…')}
      paint();
    }
  }

  // Start election
  setTimeout(election,1200);

  function loop(){
    if(window.curSim!=='raft_consensus') return;
    stepT++;
    if(leader<0 && stepT%40===0){election()}
    if(leader>=0 && stepT%20===0){heartbeat()}
    if(stepT%140===0){chaos()}
    window.simAnim=setTimeout(loop,50);
  }
  paint();
  loop();
}

// ═══════════════════════════════════════════════════════════════
// 4. RSA CRYPTOGRAPHY — live prime keygen + encryption
// ═══════════════════════════════════════════════════════════════
function simRSA(stage,ox,oy,oz){
  L('RSA Cryptography — Prime Number Magic',0,4.9,0,7,'#f4d57a');
  L('p, q → n = p·q · φ(n) = (p-1)(q-1) · e, d',0,4.5,0,6,'#6ee7ff');

  // Alice and Bob boxes
  const aliceBox=mk('a-box',{position:`${ox-1.8} ${oy+2.5} ${oz}`,width:'1.6',height:'2',depth:'0.1',material:'color:#0e6a4b;opacity:0.85;transparent:true;metalness:0.3;roughness:0.4'});
  const bobBox=mk('a-box',{position:`${ox+1.8} ${oy+2.5} ${oz}`,width:'1.6',height:'2',depth:'0.1',material:'color:#7c2d12;opacity:0.85;transparent:true;metalness:0.3;roughness:0.4'});
  stage.appendChild(aliceBox);stage.appendChild(bobBox);
  stage.appendChild(mk('a-text',{value:'ALICE',position:`${ox-1.8} ${oy+3.6} ${oz}`,color:'#f4d57a',align:'center',width:'3'}));
  stage.appendChild(mk('a-text',{value:'BOB',position:`${ox+1.8} ${oy+3.6} ${oz}`,color:'#f4d57a',align:'center',width:'3'}));

  const alicePQ=mk('a-text',{value:'p=?  q=?',position:`${ox-1.8} ${oy+3.1} ${oz+0.06}`,color:'#fff',align:'center',width:'3'});
  const aliceN =mk('a-text',{value:'n=?',position:`${ox-1.8} ${oy+2.8} ${oz+0.06}`,color:'#6ee7ff',align:'center',width:'2.8'});
  const alicePhi=mk('a-text',{value:'φ(n)=?',position:`${ox-1.8} ${oy+2.5} ${oz+0.06}`,color:'#6ee7ff',align:'center',width:'2.6'});
  const aliceED=mk('a-text',{value:'e=?  d=?',position:`${ox-1.8} ${oy+2.2} ${oz+0.06}`,color:'#a78bfa',align:'center',width:'2.8'});
  const alicePub=mk('a-text',{value:'PUBLIC (n, e)',position:`${ox-1.8} ${oy+1.8} ${oz+0.06}`,color:'#f4d57a',align:'center',width:'2.6'});
  stage.appendChild(alicePQ);stage.appendChild(aliceN);stage.appendChild(alicePhi);stage.appendChild(aliceED);stage.appendChild(alicePub);

  const bobMsg   =mk('a-text',{value:'message: ?',position:`${ox+1.8} ${oy+3.1} ${oz+0.06}`,color:'#fff',align:'center',width:'3'});
  const bobCipher=mk('a-text',{value:'c = mᵉ mod n',position:`${ox+1.8} ${oy+2.7} ${oz+0.06}`,color:'#a78bfa',align:'center',width:'2.8'});
  const bobCVal  =mk('a-text',{value:'c = ?',position:`${ox+1.8} ${oy+2.4} ${oz+0.06}`,color:'#6ee7ff',align:'center',width:'2.6'});
  stage.appendChild(bobMsg);stage.appendChild(bobCipher);stage.appendChild(bobCVal);

  const decLbl=L('Decryption: m = cᵈ mod n',0,1.0,1.4,6,'#f4d57a');

  // Helpers
  function isPrime(n){if(n<2) return false;for(let i=2;i*i<=n;i++) if(n%i===0) return false;return true}
  function rndPrime(min,max){let p;do{p=Math.floor(Math.random()*(max-min))+min}while(!isPrime(p));return p}
  function gcd(a,b){return b===0?a:gcd(b,a%b)}
  function modExp(b,e,m){let r=1;b=b%m;while(e>0){if(e&1) r=(r*b)%m;e=e>>1;b=(b*b)%m}return r}
  function modInv(e,phi){let [g,x]=extGcd(e,phi);return ((x%phi)+phi)%phi}
  function extGcd(a,b){if(b===0) return [a,1,0];const [g,x1,y1]=extGcd(b,a%b);return [g,y1,x1-Math.floor(a/b)*y1]}

  let stage_=0;let phase=0;
  function step(){
    if(window.curSim!=='crypto_rsa') return;
    phase++;
    if(phase%20===0){
      stage_=(stage_+1)%6;
      if(stage_===0){
        const p=rndPrime(11,29), q=rndPrime(31,59);
        const n=p*q, phi=(p-1)*(q-1);
        let e=3;while(gcd(e,phi)!==1) e+=2;
        const d=modInv(e,phi);
        const m=Math.floor(Math.random()*(n-5))+2;
        const c=modExp(m,e,n);
        const dec=modExp(c,d,n);
        window._rsa={p,q,n,phi,e,d,m,c,dec};
        alicePQ.setAttribute('value',`p=${p}  q=${q}`);
        aliceN.setAttribute('value','n=?');
        alicePhi.setAttribute('value','φ(n)=?');
        aliceED.setAttribute('value','e=?  d=?');
        bobMsg.setAttribute('value','message: ?');
        bobCVal.setAttribute('value','c = ?');
        decLbl.setAttribute('value','Decryption: waiting…');
      } else if(stage_===1){
        aliceN.setAttribute('value',`n=${window._rsa.n}`);
      } else if(stage_===2){
        alicePhi.setAttribute('value',`φ(n)=${window._rsa.phi}`);
      } else if(stage_===3){
        aliceED.setAttribute('value',`e=${window._rsa.e}  d=${window._rsa.d}`);
      } else if(stage_===4){
        bobMsg.setAttribute('value',`message: ${window._rsa.m}`);
        bobCVal.setAttribute('value',`c = ${window._rsa.c}`);
        // flying packet
        const p=mk('a-sphere',{position:`${ox+1.8} ${oy+2.5} ${oz+0.2}`,radius:'0.08',material:'color:#a78bfa;emissive:#a78bfa;emissiveIntensity:1;shader:flat'});
        stage.appendChild(p);
        const t0=performance.now();const dur=1400;
        const tw=()=>{
          const k=Math.min((performance.now()-t0)/dur,1);
          p.setAttribute('position',`${ox+1.8-3.6*k} ${oy+2.5+Math.sin(k*Math.PI)*0.4} ${oz+0.2}`);
          if(k<1) requestAnimationFrame(tw);else p.parentNode&&p.parentNode.removeChild(p);
        };tw();
      } else if(stage_===5){
        decLbl.setAttribute('value',`m = ${window._rsa.c}^${window._rsa.d} mod ${window._rsa.n} = ${window._rsa.dec}  ✓`);
      }
    }
    window.simAnim=setTimeout(step,100);
  }
  step();
}

// ═══════════════════════════════════════════════════════════════
// 5. LINEAR ALGEBRA — matrix transformations in 3D
// ═══════════════════════════════════════════════════════════════
function simLinalg(stage,ox,oy,oz){
  L('Linear Algebra — Matrix Transformations',0,4.9,0,7,'#6ee7ff');
  L('rotation · scaling · shear · eigenvectors',0,4.5,0,6,'#a78bfa');

  // Unit cube made of small spheres (5x5x5 lattice)
  const N=5;const dots=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let k=0;k<N;k++){
    const x=(i/(N-1)-0.5)*1.4;
    const y=(j/(N-1)-0.5)*1.4+2.5;
    const z=(k/(N-1)-0.5)*1.4;
    const isEdge=(i===0||i===N-1)+(j===0||j===N-1)+(k===0||k===N-1)>=2;
    const s=mk('a-sphere',{
      position:`${ox+x} ${oy+y} ${oz+z}`,
      radius:isEdge?'0.04':'0.025',
      material:`color:${isEdge?'#f4d57a':'#6ee7ff'};emissive:${isEdge?'#f4d57a':'#6ee7ff'};emissiveIntensity:0.7;shader:flat`
    });
    stage.appendChild(s);
    dots.push({el:s,ox:x,oy:y-2.5,oz:z});
  }

  // Basis vectors i, j, k
  function basisArrow(dir,color,label){
    const e=mk('a-entity',{position:`${ox} ${oy+2.5} ${oz}`});
    const cyl=mk('a-cylinder',{radius:'0.03',height:'1',material:`color:${color};emissive:${color};emissiveIntensity:0.8;shader:flat`,position:'0 0.5 0'});
    const cone=mk('a-cone',{'radius-bottom':'0.08','radius-top':'0',height:'0.2',position:'0 1.1 0',material:`color:${color};emissive:${color};emissiveIntensity:0.9;shader:flat`});
    e.appendChild(cyl);e.appendChild(cone);
    stage.appendChild(e);
    return e;
  }
  const bI=basisArrow([1,0,0],'#e76f51','i'); // +x
  const bJ=basisArrow([0,1,0],'#6ee7ff','j'); // +y
  const bK=basisArrow([0,0,1],'#a78bfa','k'); // +z
  bI.setAttribute('rotation','0 0 -90');
  bK.setAttribute('rotation','90 0 0');

  const matLbl=L('M = I (identity)',0,0.9,1.4,6,'#f4d57a');
  const detLbl=L('det(M) = 1.00',0,0.4,1.4,5,'#9ba4b5');

  // Cycle transforms
  const transforms=[
    {name:'Identity',m:()=>[[1,0,0],[0,1,0],[0,0,1]],dur:2500},
    {name:'Scale 1.5x',m:()=>[[1.5,0,0],[0,1.5,0],[0,0,1.5]],dur:3000},
    {name:'Rotate Y 90°',m:t=>{const c=Math.cos(t),s=Math.sin(t);return [[c,0,s],[0,1,0],[-s,0,c]]},dur:3500,parametric:true,end:Math.PI/2},
    {name:'Shear X',m:t=>[[1,t,0],[0,1,0],[0,0,1]],dur:3000,parametric:true,end:1.0},
    {name:'Rotation XY',m:t=>{const c=Math.cos(t),s=Math.sin(t);return [[c,-s,0],[s,c,0],[0,0,1]]},dur:3500,parametric:true,end:Math.PI*2},
  ];
  let ti=0;let t0=performance.now();

  function apply(M){
    dots.forEach(d=>{
      const x=M[0][0]*d.ox+M[0][1]*d.oy+M[0][2]*d.oz;
      const y=M[1][0]*d.ox+M[1][1]*d.oy+M[1][2]*d.oz;
      const z=M[2][0]*d.ox+M[2][1]*d.oy+M[2][2]*d.oz;
      d.el.setAttribute('position',`${ox+x} ${oy+y+2.5} ${oz+z}`);
    });
    // det
    const det=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
    detLbl.setAttribute('value',`det(M) = ${det.toFixed(2)}`);
  }

  function loop(){
    if(window.curSim!=='linalg_matrix') return;
    const now=performance.now();
    const tf=transforms[ti];
    const k=Math.min((now-t0)/tf.dur,1);
    matLbl.setAttribute('value',`M = ${tf.name}`);
    let M;
    if(tf.parametric){
      // lerp parameter from 0 to tf.end
      const param=tf.end*k;
      M=tf.m(param);
    } else {
      const target=tf.m();
      const id=[[1,0,0],[0,1,0],[0,0,1]];
      M=id.map((r,i)=>r.map((v,j)=>v+(target[i][j]-v)*k));
    }
    apply(M);
    if(k>=1){ti=(ti+1)%transforms.length;t0=now+500;}
    window.simAnim=requestAnimationFrame(loop);
  }
  loop();
}

// ═══════════════════════════════════════════════════════════════
// 6. COMPILER PIPELINE — source → tokens → AST → IR → asm
// ═══════════════════════════════════════════════════════════════
function simCompiler(stage,ox,oy,oz){
  L('Compiler Pipeline — Lexer → Parser → Codegen',0,4.9,0,7,'#f4d57a');
  L('SAL-style · front-end to back-end in 3D',0,4.5,0,6,'#6ee7ff');

  // 5 stages as floating panels in a line
  const stages=[
    {name:'SOURCE',   color:'#6ee7ff',content:'x = 2 + 3 * 4'},
    {name:'LEXER',    color:'#a78bfa',content:'IDENT(x)\nASSIGN(=)\nINT(2)\nPLUS(+)\nINT(3)\nSTAR(*)\nINT(4)'},
    {name:'PARSER',   color:'#f4d57a',content:'Assign\n├─ x\n└─ Add\n   ├─ 2\n   └─ Mul\n      ├─ 3\n      └─ 4'},
    {name:'IR',       color:'#e76f51',content:'%t0 = 3 * 4\n%t1 = 2 + %t0\nstore x, %t1'},
    {name:'ASM',      color:'#f4d57a',content:'MOV R1, #3\nMUL R1, R1, #4\nADD R1, R1, #2\nSTR R1, [x]'}
  ];

  const panels=[];
  stages.forEach((s,i)=>{
    const xPos=(i-(stages.length-1)/2)*1.45;
    const bg=mk('a-box',{
      position:`${ox+xPos} ${oy+2.6} ${oz}`,
      width:'1.3',height:'2.1',depth:'0.04',
      material:`color:#0c1220;opacity:0.9;transparent:true;metalness:0.2;roughness:0.3`
    });
    const border=mk('a-box',{
      position:`${ox+xPos} ${oy+2.6} ${oz+0.025}`,
      width:'1.36',height:'2.16',depth:'0.01',
      material:`color:${s.color};opacity:0.5;transparent:true;shader:flat`
    });
    const title=mk('a-text',{
      value:s.name,position:`${ox+xPos} ${oy+3.5} ${oz+0.05}`,
      color:s.color,align:'center',width:'2.8',font:'roboto'
    });
    const body=mk('a-text',{
      value:s.content,position:`${ox+xPos} ${oy+2.6} ${oz+0.05}`,
      color:'#e6f0ff',align:'center',width:'1.8',font:'roboto',
      'baseline':'center'
    });
    stage.appendChild(bg);stage.appendChild(border);stage.appendChild(title);stage.appendChild(body);
    panels.push({bg,border,title,body,x:ox+xPos,y:oy+2.6,z:oz});
  });

  // Arrow connectors
  for(let i=0;i<panels.length-1;i++){
    const a=panels[i], b=panels[i+1];
    const arrow=mk('a-cone',{
      position:`${(a.x+b.x)/2} ${a.y} ${a.z}`,
      rotation:'0 0 -90',
      'radius-bottom':'0.08','radius-top':'0',height:'0.2',
      material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.6;shader:flat'
    });
    stage.appendChild(arrow);
  }

  // Animate highlight through pipeline
  let hi=0;
  function step(){
    if(window.curSim!=='compiler_pipeline') return;
    panels.forEach((p,i)=>{
      if(i===hi){
        p.border.setAttribute('material',`color:${stages[i].color};opacity:1;shader:flat`);
        p.bg.setAttribute('material',`color:#152036;opacity:0.95;transparent:true`);
      } else {
        p.border.setAttribute('material',`color:${stages[i].color};opacity:0.35;shader:flat`);
        p.bg.setAttribute('material',`color:#0c1220;opacity:0.85;transparent:true`);
      }
    });
    hi=(hi+1)%panels.length;
    window.simAnim=setTimeout(step,1600);
  }
  step();

  L('x = 2 + 3 * 4  →  (precedence: * before +)',0,1.0,1.2,5,'#9ba4b5');
  L('4 stages + 1 output · each box is a pure function',0,0.6,1.2,5,'#9ba4b5');
}

})();
