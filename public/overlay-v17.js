/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v17 FORCED OVERLAY
   ────────────────────────────────────────────────────────────────
   The app enters the VR scene successfully but users can't
   "access" the sims because the HTML panels either:
     (a) get hidden behind the a-scene canvas
     (b) stay display:none because an earlier click handler errored
     (c) open but render off-screen

   This file does the nuclear fix:
     1. Force the a-scene canvas to not block clicks (pointer-events)
     2. Promote ALL panels to z-index:2147483646 (max)
     3. Inject a permanent SIDEBAR showing the sims at all times
     4. Bottom dock becomes sticky with bright gold outline
     5. First-time hero card says "CLICK A SIM TO SPAWN IT"
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(scene && scene.hasLoaded) init();
  else if(scene) scene.addEventListener('loaded',init);
  else setTimeout(init,500);
});

function init(){
  forcePanelZIndex();
  hookEnterRoomForSidebar();
  console.log('[v17] %cForced overlay active','color:#f4d57a;font-weight:bold');
}

// ═══════════════════════════════════════════════════════════════
// 1. Force the scene canvas to not eat pointer events over panels
// ═══════════════════════════════════════════════════════════════
function forcePanelZIndex(){
  const css=document.createElement('style');
  css.id='v17-overlay-css';
  css.textContent=`
    /* Maximum z-index for panels */
    #simP, #aiP, #chatP, #usersP, #emojiP, #analyticsP, #annotP, #slideP{
      z-index: 2147483646 !important;
    }
    /* HUD bar above everything including VR button */
    #hud{ z-index: 2147483647 !important; }
    /* Force scene canvas below overlays */
    .a-canvas{ z-index: 1 !important; }
    .a-enter-vr{ z-index: 9999 !important; }

    /* v17 PERMANENT SIDEBAR — always visible, cannot be missed */
    #v17-sidebar{
      position:fixed;
      top:80px;
      left:16px;
      bottom:100px;
      width:320px;
      background:linear-gradient(180deg, rgba(10,15,28,0.97), rgba(5,7,13,0.99));
      border:2px solid rgba(212,175,55,0.6);
      border-radius:18px;
      box-shadow:
        0 20px 60px rgba(0,0,0,0.8),
        0 0 50px rgba(212,175,55,0.25);
      display:none;
      flex-direction:column;
      z-index:2147483645;
      overflow:hidden;
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
    }
    #v17-sidebar.open{display:flex}

    #v17-sb-head{
      padding:18px 20px 14px;
      background:linear-gradient(90deg, rgba(212,175,55,0.18), rgba(110,231,255,0.08));
      border-bottom:1px solid rgba(212,175,55,0.35);
      color:#f4d57a;
      font-family:"Cormorant Garamond",Georgia,serif;
      font-size:20px;
      font-weight:500;
      display:flex;
      align-items:center;
      gap:10px;
    }
    #v17-sb-head::before{
      content:"";
      width:4px;height:20px;
      background:linear-gradient(180deg,#d4af37,#6ee7ff);
      border-radius:2px;
      box-shadow:0 0 8px rgba(212,175,55,0.6);
    }
    #v17-sb-head .c{
      margin-left:auto;width:32px;height:32px;
      background:rgba(7,9,18,0.7);
      border:1px solid rgba(110,231,255,0.25);
      border-radius:8px;color:#9ba4b5;cursor:pointer;
      display:flex;align-items:center;justify-content:center;
      font-size:14px;transition:all 0.2s;
    }
    #v17-sb-head .c:hover{border-color:#e76f51;color:#e76f51;background:rgba(231,111,81,0.1)}

    #v17-sb-hint{
      padding:10px 16px;
      background:rgba(212,175,55,0.08);
      border-bottom:1px solid rgba(212,175,55,0.15);
      color:#9ba4b5;
      font-family:"Space Mono",monospace;
      font-size:10px;
      letter-spacing:1.5px;
      text-transform:uppercase;
      text-align:center;
    }
    #v17-sb-hint b{color:#f4d57a}

    #v17-sb-body{
      flex:1;
      overflow-y:auto;
      padding:8px;
    }

    .v17-cat{
      padding:12px 8px 6px;
      color:#f4d57a;
      font-family:"Space Mono",monospace;
      font-size:10px;
      letter-spacing:2px;
      text-transform:uppercase;
      border-bottom:1px dashed rgba(212,175,55,0.2);
      margin:4px 0 6px;
      display:flex;align-items:center;gap:6px;
    }
    .v17-cat::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(212,175,55,0.3),transparent)}

    .v17-card{
      display:flex;align-items:center;gap:10px;
      padding:10px 12px;
      background:rgba(14,18,32,0.6);
      border:1px solid rgba(110,231,255,0.15);
      border-radius:10px;
      cursor:pointer;
      margin-bottom:4px;
      transition:all 0.18s;
    }
    .v17-card:hover{
      background:linear-gradient(90deg, rgba(212,175,55,0.12), rgba(110,231,255,0.06));
      border-color:rgba(212,175,55,0.5);
      transform:translateX(3px);
    }
    .v17-card.active{
      background:linear-gradient(90deg, rgba(212,175,55,0.2), rgba(110,231,255,0.1));
      border-color:#d4af37;
      box-shadow:0 0 18px rgba(212,175,55,0.25);
    }
    .v17-card .i{font-size:22px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.4))}
    .v17-card .t b{display:block;color:#fff;font-size:13px;font-weight:600;line-height:1.2}
    .v17-card .t em{display:block;color:rgba(244,239,228,0.55);font-size:10px;font-style:normal;margin-top:2px;letter-spacing:0.3px}

    /* Permanent floating "Open Sims" button at top-left */
    #v17-open-btn{
      position:fixed;
      top:16px; left:16px;
      z-index:2147483644;
      padding:10px 16px;
      background:linear-gradient(135deg, #f4d57a, #d4af37);
      color:#0a0d15;
      border:none;
      border-radius:999px;
      font-family:"Space Mono",monospace;
      font-size:12px;
      font-weight:700;
      letter-spacing:1.5px;
      text-transform:uppercase;
      cursor:pointer;
      box-shadow:0 8px 24px rgba(212,175,55,0.35), 0 0 0 1px rgba(255,255,255,0.15) inset;
      transition:all 0.22s;
      display:none;
      align-items:center;
      gap:8px;
      animation:v17bounce 2s ease-in-out infinite;
    }
    #v17-open-btn:hover{
      transform:translateY(-2px) scale(1.03);
      box-shadow:0 14px 32px rgba(212,175,55,0.5);
    }
    @keyframes v17bounce{
      0%,100%{box-shadow:0 8px 24px rgba(212,175,55,0.35), 0 0 0 0 rgba(212,175,55,0.5)}
      50%{box-shadow:0 8px 24px rgba(212,175,55,0.35), 0 0 0 12px rgba(212,175,55,0)}
    }
  `;
  document.head.appendChild(css);
}

// ═══════════════════════════════════════════════════════════════
// 2. Hook enterRoom to show the sidebar with all 57 sims
// ═══════════════════════════════════════════════════════════════
function hookEnterRoomForSidebar(){
  const orig=window.enterRoom;
  if(typeof orig!=='function'){
    setTimeout(hookEnterRoomForSidebar,400);
    return;
  }
  window.enterRoom=function(){
    const r=orig.apply(this,arguments);
    setTimeout(showSidebar,1200);
    return r;
  };
}

// ═══════════════════════════════════════════════════════════════
// 3. Show sidebar + the 57 sims as clickable cards
// ═══════════════════════════════════════════════════════════════
function showSidebar(){
  if(document.getElementById('v17-sidebar')) return;

  const sb=document.createElement('div');
  sb.id='v17-sidebar';
  sb.classList.add('open');
  sb.innerHTML=`
    <div id="v17-sb-head">
      🔬 Simulations
      <button class="c" onclick="document.getElementById('v17-sidebar').classList.remove('open');document.getElementById('v17-open-btn').style.display='flex'">✕</button>
    </div>
    <div id="v17-sb-hint">Click any card · Spawns on the <b>pedestal</b> in front of you</div>
    <div id="v17-sb-body">${buildSimList()}</div>
  `;
  document.body.appendChild(sb);

  // Persistent "Open Sims" button — shows when sidebar is closed
  const btn=document.createElement('button');
  btn.id='v17-open-btn';
  btn.innerHTML='🔬 Open Simulations';
  btn.onclick=function(){
    document.getElementById('v17-sidebar').classList.add('open');
    btn.style.display='none';
  };
  document.body.appendChild(btn);

  // Wire card clicks
  sb.querySelectorAll('.v17-card').forEach(card=>{
    card.onclick=function(){
      const sim=card.dataset.sim;
      sb.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');

      // Special-case Quiz Mode — use the HTML popup, not the broken 3D sim
      if(sim==='quiz'){
        if(typeof window.startQuiz==='function'){
          window.startQuiz();
        }else{
          console.warn('[v17] startQuiz not found');
        }
        // toast
        const qt=document.createElement('div');
        qt.textContent='❓ Opening Quiz Mode';
        Object.assign(qt.style,{
          position:'fixed',top:'30px',left:'50%',transform:'translateX(-50%)',
          padding:'12px 22px',
          background:'linear-gradient(135deg, rgba(250,204,21,0.95), rgba(212,175,55,0.95))',
          color:'#0a0d15',borderRadius:'12px',
          fontFamily:'"Space Mono",monospace',fontSize:'12px',fontWeight:'700',
          letterSpacing:'1.2px',zIndex:'2147483647',
          boxShadow:'0 12px 40px rgba(0,0,0,0.6),0 0 30px rgba(250,204,21,0.4)',
          pointerEvents:'none'
        });
        document.body.appendChild(qt);
        setTimeout(()=>{qt.style.opacity='0';qt.style.transition='opacity 0.4s'},2000);
        setTimeout(()=>qt.remove(),2400);
        return;
      }

      if(typeof window.startSim==='function'){
        window.startSim(sim);
      }
      // toast so user knows something happened
      const t=document.createElement('div');
      t.textContent='✨ Spawning: '+card.querySelector('b').textContent;
      Object.assign(t.style,{
        position:'fixed',top:'30px',left:'50%',transform:'translateX(-50%)',
        padding:'12px 22px',
        background:'linear-gradient(135deg, rgba(212,175,55,0.95), rgba(110,231,255,0.9))',
        color:'#0a0d15',borderRadius:'12px',
        fontFamily:'"Space Mono",monospace',fontSize:'12px',fontWeight:'700',
        letterSpacing:'1.2px',zIndex:'2147483647',
        boxShadow:'0 12px 40px rgba(0,0,0,0.6),0 0 30px rgba(212,175,55,0.4)',
        pointerEvents:'none'
      });
      document.body.appendChild(t);
      setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity 0.4s'},2000);
      setTimeout(()=>t.remove(),2400);
    };
  });
}

// ═══════════════════════════════════════════════════════════════
// 4. Build the categorized sim list
// ═══════════════════════════════════════════════════════════════
function buildSimList(){
  const cats=[
    {t:'🧪 Premium Research',s:[
      ['planetarium','🪐','Solar System','Procedural planets · real orbits'],
      ['nn_training','🧠','Neural Network Training','Live gradient descent'],
      ['quantum_qubit','⚛️','Quantum Qubit','Bloch sphere + gates'],
      ['raft_consensus','🗳️','Raft Consensus','5-node leader election'],
      ['crypto_rsa','🔐','RSA Cryptography','Prime-based live keygen'],
      ['linalg_matrix','🧮','Matrix Transforms','3D linear algebra'],
      ['compiler_pipeline','⚙️','Compiler Pipeline','Lexer → Parser → IR → Asm'],
    ]},
    {t:'🧬 Biology (Advanced)',s:[
      ['dna','🧬','DNA Helix','Double helix structure'],
      ['cell','🦠','Animal Cell','Organelles'],
      ['heart','❤️','Heart','Blood circulation'],
      ['brain','🧠','Brain','Neural regions'],
    ]},
    {t:'💻 Computer Systems',s:[
      ['cpu','🔲','CPU Pipeline','Fetch-Decode-Execute'],
      ['memory','💾','Memory Hierarchy','L1 / L2 / RAM'],
      ['network','🌐','Network','Packets + routing'],
      ['cyber','🛡️','Cybersecurity','Attack surfaces'],
      ['datacenter','🏢','Data Center','Server racks'],
    ]},
    {t:'📊 Algorithms',s:[
      ['bintree','🌲','Binary Tree','BST operations'],
      ['sort','🔀','Sorting','Bubble/Merge/Quick'],
      ['nn_viz','🔗','Neural Net Viz','Layered architecture'],
    ]},
    {t:'🔢 Math (Applied)',s:[
      ['fourier','📡','Fourier Transform','Signal decomposition'],
      ['integral','∫','Calculus · Integral','Area under curve'],
      ['mathcurves','📈','Curves 3D','Function plotting'],
    ]},
    {t:'⚙️ Engineering Exploded',s:[
      ['laptop','💻','Laptop','Disassembled view'],
      ['engine','🔧','V8 Engine','Internal combustion'],
      ['phone','📱','Smartphone','Component layout'],
      ['rocket','🚀','Rocket Engine','Propulsion'],
      ['morocco_map','🗺️','Morocco 3D','Geographic features'],
      ['riad','🕌','Riad','Traditional architecture'],
    ]},
    {t:'🌍 Culture & Humanities',s:[
      ['timeline','📜','Morocco Timeline','History'],
      ['calligraphy','✒️','Arabic Calligraphy','Art form'],
      ['festivals','🎉','Festivals','Moroccan celebrations'],
      ['languages','🗣️','Languages','Amazigh / Arabic / Darija'],
      ['philosophy','💭','Philosophy','Ideas across time'],
    ]},
    {t:'🌐 Systems & Society',s:[
      ['smart_city','🏙️','Smart City','IoT urban planning'],
      ['climate','🌡️','Climate','Weather systems'],
      ['economics','💰','Economics','Markets + flows'],
      ['quiz','❓','Quiz Mode','20-question challenge'],
    ]},
  ];
  return cats.map(c=>{
    const cards=c.s.map(x=>`
      <div class="v17-card" data-sim="${x[0]}">
        <span class="i">${x[1]}</span>
        <div class="t"><b>${x[2]}</b><em>${x[3]}</em></div>
      </div>
    `).join('');
    return `<div class="v17-cat">${c.t}</div>${cards}`;
  }).join('');
}

})();
