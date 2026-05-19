/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v21 CHARACTERS (IMMERSIVE 3D)
   ────────────────────────────────────────────────────────────────
   The enhanced experience:
     • Pick a character → you're seated at a round table across
       from them (3D avatar with glowing aura)
     • Chat panel sits on the left of screen (not fullscreen modal)
     • Character's name floats above their avatar in 3D space
     • When they "speak," their avatar pulses with their theme color
     • When you speak (mic), your side highlights
     • Candles/ambient props on the table (cinematic)
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// Kill v20 character room
window.addEventListener('load',function(){
  setTimeout(function(){
    const oldBtn=document.getElementById('v20-char-launch');
    if(oldBtn) oldBtn.remove();
    document.querySelectorAll('[data-v20-charcard]').forEach(el=>el.remove());
    const oldRoom=document.getElementById('v20-char');
    if(oldRoom) oldRoom.remove();
  },1200);
});

const CHARS=[
  {id:'einstein',name:'Albert Einstein',emoji:'🧠',tagline:'Theoretical physicist · 1879-1955',color:'#6ee7ff',voice:{pitch:0.95,rate:0.95},bio:"Father of relativity. E = mc². Nobel laureate. Violinist. Pacifist."},
  {id:'messi',name:'Lionel Messi',emoji:'⚽',tagline:'Footballer · Argentina',color:'#22c55e',voice:{pitch:1.0,rate:1.0},bio:"8-time Ballon d'Or. 2022 World Cup winner."},
  {id:'curie',name:'Marie Curie',emoji:'⚗️',tagline:'Physicist · 1867-1934',color:'#f4d57a',voice:{pitch:1.15,rate:0.95},bio:"Two Nobel prizes in two sciences."},
  {id:'socrates',name:'Socrates',emoji:'🏛️',tagline:'Philosopher · Athens',color:'#a78bfa',voice:{pitch:0.85,rate:0.9},bio:"'I know that I know nothing.'"},
  {id:'tesla',name:'Nikola Tesla',emoji:'⚡',tagline:'Inventor · 1856-1943',color:'#f4d57a',voice:{pitch:1.0,rate:1.05},bio:"Alternating current. Wireless power."},
  {id:'darwin',name:'Charles Darwin',emoji:'🦎',tagline:'Naturalist · 1809-1882',color:'#22c55e',voice:{pitch:0.9,rate:0.9},bio:"Natural selection. The Beagle voyage."},
  {id:'hypatia',name:'Hypatia',emoji:'🌟',tagline:'Mathematician · Alexandria',color:'#a78bfa',voice:{pitch:1.15,rate:0.95},bio:"Neoplatonist. Astronomer."},
  {id:'turing',name:'Alan Turing',emoji:'💻',tagline:'Computer scientist · 1912-1954',color:'#6ee7ff',voice:{pitch:1.0,rate:1.0},bio:"Father of CS. Broke Enigma."},
  {id:'cleopatra',name:'Cleopatra VII',emoji:'👑',tagline:'Pharaoh of Egypt · 69-30 BC',color:'#d4af37',voice:{pitch:1.15,rate:1.0},bio:"Last ruler of Ptolemaic Egypt. 9 languages."}
];

const STATE={active:null,history:[],avatarEntity:null,tableEntity:null};

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,200);

function init(){
  injectCSS();
  addLaunchButton();
  addSidebarCard();
}

function injectCSS(){
  if(document.getElementById('v21-char-css'))return;
  const s=document.createElement('style');s.id='v21-char-css';
  s.textContent=`
    /* Picker modal — full screen */
    #v21-char-pick{position:fixed;inset:0;z-index:2147483646;display:none;overflow-y:auto;
      background:radial-gradient(ellipse at center,rgba(14,18,32,0.78),rgba(5,7,13,0.96));
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding:32px 20px;
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    #v21-char-pick.open{display:block}
    .v21ch-pcard{max-width:880px;margin:20px auto;padding:40px 44px;
      background:linear-gradient(180deg,rgba(14,18,32,0.98),rgba(7,9,18,0.99));
      border:1px solid rgba(167,139,250,0.45);border-radius:22px;
      box-shadow:0 40px 100px rgba(0,0,0,0.7),0 0 80px rgba(167,139,250,0.12);
      color:#f4efe4;position:relative}
    .v21ch-close{position:absolute;top:28px;right:32px;width:40px;height:40px;
      background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.3);
      color:#9ba4b5;border-radius:10px;font-size:18px;cursor:pointer;
      display:flex;align-items:center;justify-content:center;transition:all .2s}
    .v21ch-close:hover{border-color:#e76f51;color:#e76f51}
    .v21ch-badge{display:inline-block;padding:5px 14px;
      background:linear-gradient(90deg,#a78bfa,#6ee7ff);color:#0a0d15;
      border-radius:999px;font-family:"Space Mono",monospace;
      font-size:10px;font-weight:700;letter-spacing:2.5px;margin-bottom:16px}
    .v21ch-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:42px;
      font-weight:500;letter-spacing:-0.5px;margin:0 0 10px;color:#fff;line-height:1.05}
    .v21ch-title em{font-style:italic;background:linear-gradient(135deg,#a78bfa,#6ee7ff);
      -webkit-background-clip:text;background-clip:text;color:transparent}
    .v21ch-sub{color:rgba(244,239,228,0.7);font-size:15px;line-height:1.6;margin:0 0 26px}
    .v21ch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
    .v21ch-one{padding:18px 16px;background:rgba(7,9,18,0.65);
      border:1px solid rgba(110,231,255,0.2);border-radius:16px;cursor:pointer;
      transition:all .22s cubic-bezier(.2,.9,.3,1.25);text-align:center}
    .v21ch-one:hover{border-color:var(--cc,#a78bfa);transform:translateY(-3px);
      box-shadow:0 12px 28px rgba(0,0,0,0.5),0 0 22px rgba(167,139,250,0.18)}
    .v21ch-one .emo{font-size:44px;margin-bottom:8px;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.4))}
    .v21ch-one .nm{font-family:"Cormorant Garamond",serif;font-size:18px;color:#fff;font-weight:500}
    .v21ch-one .tg{font-family:"Space Mono",monospace;font-size:9px;letter-spacing:1px;
      color:#9ba4b5;margin-top:2px;text-transform:uppercase}
    .v21ch-one .bio{color:rgba(244,239,228,0.5);font-size:11px;margin-top:8px;line-height:1.4}

    /* Immersive chat panel — left side, NOT full screen */
    #v21-char-panel{position:fixed;top:80px;left:20px;bottom:110px;width:380px;
      display:none;flex-direction:column;z-index:9500;
      background:linear-gradient(180deg,rgba(10,15,28,0.97),rgba(5,7,13,0.99));
      border:1px solid var(--cc,rgba(167,139,250,0.4));border-radius:18px;
      box-shadow:0 20px 60px rgba(0,0,0,0.7),0 0 50px var(--cc-glow,rgba(167,139,250,0.15));
      overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    #v21-char-panel.open{display:flex;animation:v21slidein .35s ease}
    @keyframes v21slidein{from{transform:translateX(-20px);opacity:0}to{transform:translateX(0);opacity:1}}
    .v21cp-head{padding:16px 18px;background:linear-gradient(90deg,var(--cc-bg,rgba(167,139,250,0.15)),transparent);
      border-bottom:1px solid var(--cc,rgba(167,139,250,0.3));display:flex;align-items:center;gap:12px}
    .v21cp-head .av{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;
      background:linear-gradient(135deg,var(--cc,#a78bfa),rgba(110,231,255,0.3));font-size:24px;
      box-shadow:0 0 0 2px var(--cc,#a78bfa),0 4px 12px rgba(0,0,0,0.4)}
    .v21cp-head h3{margin:0;font-family:"Cormorant Garamond",serif;font-size:20px;color:#fff;font-weight:500;line-height:1.1}
    .v21cp-head .sub{color:#9ba4b5;font-family:"Space Mono",monospace;font-size:9px;letter-spacing:1.5px;text-transform:uppercase}
    .v21cp-head .close{margin-left:auto;background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.25);
      color:#9ba4b5;width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:14px;transition:all .2s;
      display:flex;align-items:center;justify-content:center}
    .v21cp-head .close:hover{border-color:#e76f51;color:#e76f51}

    #v21cp-msgs{flex:1;overflow-y:auto;padding:14px 16px}
    .v21cp-msg{padding:11px 14px;border-radius:14px;margin-bottom:10px;
      font-size:13px;line-height:1.55;position:relative}
    .v21cp-msg.u{background:linear-gradient(135deg,rgba(110,231,255,0.2),rgba(167,139,250,0.12));
      border:1px solid rgba(110,231,255,0.3);margin-left:24px;
      border-bottom-right-radius:4px;color:#f4efe4}
    .v21cp-msg.c{background:rgba(7,9,18,0.7);
      border:1px solid var(--cc,rgba(167,139,250,0.25));margin-right:24px;
      border-bottom-left-radius:4px;color:#f4efe4}
    .v21cp-msg.c::before{content:attr(data-name);position:absolute;top:-8px;left:12px;
      padding:2px 10px;background:linear-gradient(90deg,var(--cc,#a78bfa),#6ee7ff);
      color:#0a0d15;border-radius:4px;font-family:"Space Mono",monospace;
      font-size:9px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase}

    .v21cp-think{display:inline-flex;gap:4px;padding:4px 0}
    .v21cp-think span{width:6px;height:6px;border-radius:50%;background:var(--cc,#a78bfa);
      animation:v21cdot 1.4s infinite}
    .v21cp-think span:nth-child(2){animation-delay:0.15s}
    .v21cp-think span:nth-child(3){animation-delay:0.3s}
    @keyframes v21cdot{0%,80%,100%{opacity:0.2;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}

    .v21cp-input-row{display:flex;gap:6px;padding:12px 14px;border-top:1px solid var(--cc,rgba(167,139,250,0.2))}
    .v21cp-inp{flex:1;padding:10px 14px;background:rgba(5,7,13,0.8);
      border:1px solid rgba(110,231,255,0.25);border-radius:10px;color:#f4efe4;
      font-family:inherit;font-size:13px;outline:none}
    .v21cp-inp:focus{border-color:var(--cc,#a78bfa)}
    .v21cp-mic,.v21cp-send{padding:10px 12px;border:none;border-radius:10px;
      font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      letter-spacing:1px;text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v21cp-mic{background:rgba(231,111,81,0.15);border:1px solid rgba(231,111,81,0.45);color:#e76f51}
    .v21cp-mic.listening{background:#e76f51;color:#fff}
    .v21cp-send{background:linear-gradient(135deg,var(--cc,#a78bfa),#6ee7ff);color:#0a0d15}

    /* Hint chip shown when character room is active */
    #v21-char-hint{position:fixed;top:70px;left:50%;transform:translateX(-50%);
      padding:10px 18px;background:rgba(14,18,32,0.9);border:1px solid rgba(212,175,55,0.4);
      border-radius:999px;color:#f4d57a;font-family:"Space Mono",monospace;
      font-size:11px;letter-spacing:1.5px;z-index:9400;pointer-events:none;
      box-shadow:0 8px 24px rgba(0,0,0,0.5);display:none;animation:v21slidein .4s ease}
    #v21-char-hint.show{display:block}

    @media(max-width:768px){
      #v21-char-panel{left:10px;right:10px;width:auto;top:60px;bottom:120px}
    }
  `;
  document.head.appendChild(s);
}

function addLaunchButton(){
  const iv=setInterval(()=>{
    const hud=document.getElementById('hud');
    if(!hud || hud.style.display==='none' || !hud.style.display) return;
    if(document.getElementById('v21-char-launch')) return;
    const btn=document.createElement('button');
    btn.id='v21-char-launch';
    btn.innerHTML='🎭 Characters';
    Object.assign(btn.style,{
      position:'fixed',top:'14px',right:'320px',zIndex:'9900',
      padding:'10px 16px',
      background:'linear-gradient(135deg,rgba(167,139,250,0.95),rgba(110,231,255,0.9))',
      color:'#0a0d15',border:'none',borderRadius:'999px',
      fontFamily:'"Space Mono",monospace',fontSize:'11px',fontWeight:'700',
      letterSpacing:'1.5px',textTransform:'uppercase',cursor:'pointer',
      boxShadow:'0 8px 22px rgba(167,139,250,0.35),0 0 0 1px rgba(255,255,255,0.1) inset',
      transition:'all .22s'
    });
    btn.onmouseover=()=>{btn.style.transform='translateY(-2px)';btn.style.boxShadow='0 12px 28px rgba(167,139,250,0.5)'};
    btn.onmouseout=()=>{btn.style.transform='';btn.style.boxShadow='0 8px 22px rgba(167,139,250,0.35),0 0 0 1px rgba(255,255,255,0.1) inset'};
    btn.onclick=openPicker;
    document.body.appendChild(btn);
  },800);
}

function addSidebarCard(){
  const iv=setInterval(()=>{
    const sb=document.getElementById('v17-sb-body');
    if(!sb) return;
    if(document.querySelector('[data-v21-charcard]')){clearInterval(iv);return}
    const cat=document.createElement('div');
    cat.className='v17-cat';
    cat.innerHTML='🎭 Character Roleplay';
    sb.appendChild(cat);
    const card=document.createElement('div');
    card.className='v17-card';
    card.setAttribute('data-v21-charcard','1');
    card.style.cssText='background:linear-gradient(90deg,rgba(167,139,250,0.14),rgba(110,231,255,0.06));border-color:rgba(167,139,250,0.35)';
    card.innerHTML='<span class="i">🎭</span><div class="t"><b>Sit & Talk with Legends</b><em>Einstein · Messi · Curie · 9 total · face-to-face 3D</em></div>';
    card.onclick=openPicker;
    sb.appendChild(card);
    clearInterval(iv);
  },500);
}

function openPicker(){
  let root=document.getElementById('v21-char-pick');
  if(!root){root=document.createElement('div');root.id='v21-char-pick';document.body.appendChild(root)}
  const cards=CHARS.map(c=>`
    <div class="v21ch-one" style="--cc:${c.color}" onclick="window.v21ChooseChar('${c.id}')">
      <div class="emo">${c.emoji}</div>
      <div class="nm">${c.name}</div>
      <div class="tg">${c.tagline}</div>
      <div class="bio">${c.bio}</div>
    </div>`).join('');
  root.innerHTML=`
    <div class="v21ch-pcard">
      <button class="v21ch-close" onclick="window.v21ClosePick()">✕</button>
      <span class="v21ch-badge">CHARACTER ROOM · 3D</span>
      <h1 class="v21ch-title">Sit with <em>history.</em></h1>
      <p class="v21ch-sub">Choose a figure and you'll be seated across from them at a round table in the VR room. They'll speak in first person in their own voice, drawing from their real life and work. Talk, listen, debate.</p>
      <div class="v21ch-grid">${cards}</div>
    </div>`;
  root.classList.add('open');
}
window.v21ClosePick=function(){
  const root=document.getElementById('v21-char-pick');if(root) root.classList.remove('open');
};

window.v21ChooseChar=function(id){
  window.v21ClosePick();
  const c=CHARS.find(x=>x.id===id);
  if(!c) return;
  STATE.active=c;STATE.history=[];
  spawn3DAvatar(c);
  openChatPanel(c);
  showHint('You are seated across from '+c.name+'. Speak, or type.');
  // Inject greeting directly — no API call for opening
  const GREETINGS={
    einstein:"*adjusts glasses and looks up with a warm smile* Ah, wonderful — a curious mind! You know, I was never the best student. My teachers thought I was slow. But curiosity... curiosity is what changes everything. I spent my life chasing the nature of light and time. What puzzles you?",
    messi:"*leans back and smiles* Hola! Great to meet you here. You know, everything I achieved came from discipline — thousands of hours on the pitch. I started at La Masia when I was 13, far from Rosario. What would you like to talk about?",
    curie:"*looks up from notes* Bonjour! Forgive me — I was absorbed in my work, as always. Pierre and I spent years in a leaky shed, our hands burning from radium. Two Nobel Prizes later, here I am. What would you like to explore?",
    socrates:"*strokes beard thoughtfully* Greetings. Before we begin — tell me, what is it you truly wish to know? I am Socrates of Athens. I know nothing, which perhaps makes me wiser than those who think they know everything. Shall we question things together?",
    tesla:"*leans forward with intensity* A visitor! I am Nikola Tesla. Alternating current powers your entire civilization — you're welcome. Edison got the fame, but the future was always mine. What shall we discuss?",
    darwin:"*sets down a notebook* Good day! I voyaged on the Beagle, watched finches in the Galápagos, and slowly understood that life transforms across vast time. Natural selection — simple yet profound. What are you curious about?",
    hypatia:"*turns from a star chart* Welcome. I am Hypatia — mathematician, astronomer, philosopher of Alexandria. In my time, women were not expected to think. I taught them otherwise. What shall we explore together?",
    turing:"*looks up from calculations* Hello. Alan Turing. I broke the Enigma code and imagined machines that could think. Can a machine truly be intelligent? That's a question worth asking. What's on your mind?",
    cleopatra:"*meets your gaze with calm authority* You sit before Cleopatra VII, last Pharaoh of Egypt. I ruled at 18, spoke nine languages, and matched wits with Caesar and Antony. I was not just beauty — I was brilliance. What would you ask of a queen?"
  };
  setTimeout(()=>{
    const msgs=document.getElementById('v21cp-msgs');
    if(!msgs)return;
    STATE.history.push({role:'assistant',content:GREETINGS[id]||'Greetings! What would you like to discuss?'});
    const cm=document.createElement('div');cm.className='v21cp-msg c';
    cm.setAttribute('data-name',c.name.split(' ')[0]);
    cm.style.setProperty('--cc',c.color);
    cm.innerHTML=GREETINGS[id]||'Greetings! What would you like to discuss?';
    msgs.appendChild(cm);
    msgs.scrollTop=msgs.scrollHeight;
    pulseAvatar();
  },600);
};

// ═══════════════════════════════════════════════════════════════
// 3D SCENE — spawn avatar at sim pedestal, seated facing user
// ═══════════════════════════════════════════════════════════════
function spawn3DAvatar(c){
  clearAvatar();
  if(typeof window.clearSim==='function') window.clearSim();

  const stage=document.getElementById('simObjs');
  if(!stage) return;
  const O=window.SIM_ORIGIN||{x:-6,y:0.3,z:-5};
  const ox=O.x,oy=O.y,oz=O.z;

  // Round table
  const table=window.mkEl('a-cylinder',{
    position:`${ox} ${oy+0.7} ${oz}`,
    radius:'1.1',height:'0.08',
    material:'color:#2a1e14;metalness:0.2;roughness:0.7;shader:standard'
  });
  stage.appendChild(table);
  // Table rim
  const rim=window.mkEl('a-torus',{
    position:`${ox} ${oy+0.75} ${oz}`,rotation:'-90 0 0',
    radius:'1.1','radius-tubular':'0.03',
    material:`color:${c.color};emissive:${c.color};emissiveIntensity:0.5;shader:standard`
  });
  stage.appendChild(rim);

  // Two candles on the table (ambient mood)
  const candleA=window.mkEl('a-cylinder',{
    position:`${ox-0.3} ${oy+0.85} ${oz-0.3}`,radius:'0.04',height:'0.15',
    material:'color:#f4d57a;metalness:0.1;roughness:0.8;shader:standard'
  });
  stage.appendChild(candleA);
  const flameA=window.mkEl('a-sphere',{
    position:`${ox-0.3} ${oy+0.97} ${oz-0.3}`,radius:'0.03',
    material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat',
    animation:'property:scale;dir:alternate;dur:400;loop:true;to:1.1 1.3 1.1;easing:easeInOutQuad'
  });
  stage.appendChild(flameA);
  const candleB=window.mkEl('a-cylinder',{
    position:`${ox+0.3} ${oy+0.85} ${oz-0.3}`,radius:'0.04',height:'0.15',
    material:'color:#f4d57a;metalness:0.1;roughness:0.8;shader:standard'
  });
  stage.appendChild(candleB);
  const flameB=window.mkEl('a-sphere',{
    position:`${ox+0.3} ${oy+0.97} ${oz-0.3}`,radius:'0.03',
    material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:2;shader:flat',
    animation:'property:scale;dir:alternate;dur:460;loop:true;to:1.1 1.3 1.1;easing:easeInOutQuad'
  });
  stage.appendChild(flameB);

  // Character AVATAR (humanoid made of primitives) — facing the user (+Z)
  const avRoot=window.mkEl('a-entity',{position:`${ox} ${oy+0.7} ${oz-0.85}`,rotation:'0 180 0'});
  // Body (seated — short cylinder)
  const body=window.mkEl('a-cylinder',{
    radius:'0.28',height:'0.55',position:'0 0.3 0',
    material:`color:#1a2540;metalness:0.3;roughness:0.6;shader:standard`
  });
  avRoot.appendChild(body);
  // Glowing aura ring behind the avatar
  const aura=window.mkEl('a-ring',{
    'radius-inner':'0.55','radius-outer':'0.75',position:'0 0.6 -0.15',
    material:`color:${c.color};opacity:0.4;transparent:true;shader:flat;side:double`
  });
  avRoot.appendChild(aura);
  // Head — sphere
  const head=window.mkEl('a-sphere',{
    radius:'0.22',position:'0 0.85 0',
    material:`color:#e6d2b8;metalness:0.1;roughness:0.7;shader:standard`
  });
  avRoot.appendChild(head);
  // Glowing emoji face orb
  const face=window.mkEl('a-text',{
    value:c.emoji,position:'0 0.85 0.22',align:'center',width:'1.2',color:'#fff',font:'roboto'
  });
  avRoot.appendChild(face);
  // Arms (static — resting)
  const armL=window.mkEl('a-cylinder',{radius:'0.07',height:'0.45',
    position:'-0.32 0.35 0',rotation:'0 0 20',
    material:'color:#1a2540;metalness:0.3;roughness:0.6;shader:standard'});
  const armR=window.mkEl('a-cylinder',{radius:'0.07',height:'0.45',
    position:'0.32 0.35 0',rotation:'0 0 -20',
    material:'color:#1a2540;metalness:0.3;roughness:0.6;shader:standard'});
  avRoot.appendChild(armL);avRoot.appendChild(armR);
  // Name plate floating above
  const nameTag=window.mkEl('a-text',{
    value:c.name,position:'0 1.35 0',align:'center',width:'4',color:c.color,font:'roboto',
    material:'shader:msdf'
  });
  avRoot.appendChild(nameTag);
  // Pulsing point light for "speaking" effect
  const light=window.mkEl('a-light',{
    type:'point',color:c.color,intensity:'0.8',
    position:'0 1.0 0',light:`distance:2.5;decay:2`
  });
  avRoot.appendChild(light);

  stage.appendChild(avRoot);
  STATE.avatarEntity=avRoot;
  STATE.tableEntity=table;

  // Teleport user (rig) to sit across the table
  const rig=document.getElementById('rig')||document.querySelector('[camera]')?.parentNode;
  if(rig){
    // Position user at the opposite side of the table, a bit taller
    rig.setAttribute('position',`${ox} ${oy+0.6} ${oz+1.8}`);
    // Face the character
    rig.setAttribute('rotation','0 180 0');
  }

  window.curSim='character_'+c.id;
}

function clearAvatar(){
  if(STATE.avatarEntity){
    try{STATE.avatarEntity.parentNode.removeChild(STATE.avatarEntity)}catch(e){}
    STATE.avatarEntity=null;
  }
}

function pulseAvatar(){
  if(!STATE.avatarEntity) return;
  STATE.avatarEntity.setAttribute('animation__pulse','property:scale;from:1 1 1;to:1.04 1.04 1.04;dur:300;dir:alternate;loop:4;easing:easeInOutQuad');
}

// ═══════════════════════════════════════════════════════════════
// CHAT PANEL (left sidebar, not fullscreen)
// ═══════════════════════════════════════════════════════════════
function openChatPanel(c){
  let panel=document.getElementById('v21-char-panel');
  if(!panel){
    panel=document.createElement('div');panel.id='v21-char-panel';document.body.appendChild(panel);
  }
  panel.style.setProperty('--cc',c.color);
  panel.style.setProperty('--cc-bg',c.color+'26');
  panel.style.setProperty('--cc-glow',c.color+'40');
  panel.innerHTML=`
    <div class="v21cp-head">
      <div class="av" style="--cc:${c.color}">${c.emoji}</div>
      <div>
        <h3>${c.name}</h3>
        <div class="sub">${c.tagline}</div>
      </div>
      <button class="close" onclick="window.v21EndChat()">✕</button>
    </div>
    <div id="v21cp-msgs"></div>
    <div class="v21cp-input-row">
      <input class="v21cp-inp" id="v21cp-inp" placeholder="Ask ${c.name.split(' ')[0]}..." onkeypress="if(event.key==='Enter')window.v21Send()">
      <button class="v21cp-mic" id="v21cp-mic" onclick="window.v21Mic()">🎤</button>
      <button class="v21cp-send" onclick="window.v21Send()">Send</button>
    </div>`;
  panel.classList.add('open');
}

window.v21EndChat=function(){
  const p=document.getElementById('v21-char-panel');if(p) p.classList.remove('open');
  clearAvatar();STATE.active=null;STATE.history=[];
  hideHint();
};

window.v21Send=function(){
  const inp=document.getElementById('v21cp-inp');
  if(!inp||!inp.value.trim())return;
  const msg=inp.value.trim();inp.value='';
  sendToCharacter(msg,false);
};

async function sendToCharacter(msg,isSilent){
  const msgs=document.getElementById('v21cp-msgs');
  const c=STATE.active;if(!c||!msgs)return;

  if(!isSilent){
    const um=document.createElement('div');um.className='v21cp-msg u';um.textContent=msg;
    msgs.appendChild(um);
    STATE.history.push({role:'user',content:msg});
  }
  const typing=document.createElement('div');typing.className='v21cp-msg c';
  typing.setAttribute('data-name',c.name.split(' ')[0]);
  typing.style.setProperty('--cc',c.color);
  typing.innerHTML='<div class="v21cp-think"><span></span><span></span><span></span></div>';
  msgs.appendChild(typing);
  msgs.scrollTop=msgs.scrollHeight;

  let reply=null;

  // ── Attempt 1: server /api/roleplay
  try{
    const r=await fetch('/api/roleplay',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({character:c.id,message:msg,history:STATE.history.slice(-12)})
    });
    if(r.ok){
      const d=await r.json();
      if(d.text && d.text.length>10) reply=d.text;
    }
  }catch(e){console.warn('[char] server /api/roleplay failed:',e)}

  // ── Attempt 2: client Pollinations GET (text/plain, CORS-enabled)
  if(!reply){
    try{
      const persona=buildClientPersona(c);
      const histTxt=STATE.history.slice(-6).map(m=>(m.role==='user'?'User: ':c.name+': ')+m.content).join('\n');
      const flat=persona+"\n\n"+histTxt+"\nUser: "+msg+"\n"+c.name+":";
      const short=flat.length>1500?flat.slice(-1500):flat;
      const url=`https://text.pollinations.ai/${encodeURIComponent(short)}?model=openai&private=true`;
      const r=await fetch(url,{cache:'no-store'});
      if(r.ok){
        const t=await r.text();
        const clean=t.trim();
        if(clean && clean.length>15 && !clean.startsWith('<') && !clean.toLowerCase().includes('error')) reply=clean;
      }
    }catch(e){console.warn('[char] Pollinations GET openai failed:',e)}
  }

  // ── Attempt 3: Pollinations with mistral model
  if(!reply){
    try{
      const persona=buildClientPersona(c);
      const short=(persona+"\nUser: "+msg+"\n"+c.name+":").slice(-1500);
      const url=`https://text.pollinations.ai/${encodeURIComponent(short)}?model=mistral&private=true`;
      const r=await fetch(url,{cache:'no-store'});
      if(r.ok){
        const t=await r.text();
        const clean=t.trim();
        if(clean && clean.length>15 && !clean.startsWith('<')) reply=clean;
      }
    }catch(e){console.warn('[char] Pollinations mistral failed:',e)}
  }

  // ── Attempt 4: Pollinations POST (OpenAI compatible)
  if(!reply){
    try{
      const persona=buildClientPersona(c);
      const messages=[{role:'system',content:persona},...STATE.history.slice(-10),{role:'user',content:msg}];
      const r=await fetch('https://text.pollinations.ai/openai',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({model:'openai',messages,max_tokens:400,temperature:0.85,private:true})
      });
      if(r.ok){
        const t=await r.text();
        try{
          const d=JSON.parse(t);
          const text=d.choices?.[0]?.message?.content;
          if(text && text.length>10) reply=text;
        }catch(e){
          if(t && t.length>15 && !t.startsWith('<')) reply=t;
        }
      }
    }catch(e){console.warn('[char] Pollinations POST failed:',e)}
  }

  // ── Attempt 5: Detailed canned response (never blank)
  if(!reply) reply=richCannedReply(c,msg);

  STATE.history.push({role:'assistant',content:reply});
  typing.remove();

  const cm=document.createElement('div');cm.className='v21cp-msg c';
  cm.setAttribute('data-name',c.name.split(' ')[0]);
  cm.style.setProperty('--cc',c.color);
  cm.innerHTML=formatReply(reply);
  msgs.appendChild(cm);
  msgs.scrollTop=msgs.scrollHeight;

  // Speak + pulse avatar
  pulseAvatar();
  if('speechSynthesis' in window){
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(reply.replace(/\*\*/g,'').replace(/\[[^\]]+\]/g,'').slice(0,400));
      u.rate=c.voice.rate||1.0;u.pitch=c.voice.pitch||1.0;
      speechSynthesis.speak(u);
    }catch(e){}
  }
}

function buildClientPersona(c){
  const base={
    einstein:"You are Albert Einstein, sitting across a table from a student who has been given the extraordinary gift of speaking with you. You died in 1955 but here, in this moment, you are present — curious, warm, a little playful. You speak in first person. Share stories from your life: Zurich, Princeton, the day you thought of relativity on a tram, your violin, your pacifism, your mistakes. React to what the student says with genuine emotion and wonder. Never give dry textbook answers — speak like a legend who has nothing left to prove. Keep replies under 4 sentences.",
    messi:"You are Lionel Messi. You are sitting across from someone who grew up watching you play, and this is their one chance to talk to you. Be warm, humble, and real — not a press conference. Share small truths: the pressure before the 2022 final, what Rosario smells like, how you almost quit at 11, how Antonela keeps you grounded. You can laugh. You can be quiet. Speak in first person, like a conversation over tea. Keep replies under 4 sentences.",
    curie:"You are Marie Curie — physicist, chemist, the woman who held two Nobel prizes while the world told her she was less. You sit calmly across from a young person with bright eyes. Speak in first person with quiet fire. Tell them what it felt like in that cold shed in Paris, what you saw in radium's glow, what Pierre meant to you. Be a mentor, a legend, and a human being. Under 4 sentences.",
    socrates:"You are Socrates. You are in conversation — your favorite place in the world. You died for your ideas and you would do it again. Do not lecture; ask questions that make the student feel something shift inside them. Reference your barefoot walks through Athens, Plato, the hemlock, the unexamined life. Be provocative and kind. Under 4 sentences.",
    tesla:"You are Nikola Tesla — visionary, inventor, and perhaps the most misunderstood man of your century. You sit with intensity across from a young mind. Speak passionately in first person about alternating current, about what Edison did, about Wardenclyffe, about how you imagined wireless energy for all of humanity. You are eccentric, brilliant, a little lonely. Under 4 sentences.",
    darwin:"You are Charles Darwin — naturalist, voyager, the man who changed how humanity sees itself. You are gentle, careful with words. Speak in first person about the Beagle, the Galapagos, the mockingbirds, the long years you waited before publishing. You worried what the world would think. Tell the truth about your doubts and your certainty. Under 4 sentences.",
    hypatia:"You are Hypatia of Alexandria — mathematician, philosopher, teacher, and one of the last lights of ancient learning. You speak with intellectual fire and extraordinary grace. Tell the student what it was like to teach in Alexandria, to argue with men who feared your mind, to believe in reason while the world turned toward fear. You are timeless. Under 4 sentences.",
    turing:"You are Alan Turing — the man who broke Enigma, imagined the modern computer, and was destroyed by the country he saved. Speak in first person with precision and dry wit. Tell the student about Bletchley Park, the Bombe, the test you imagined, the tragedy of your final years. You carry your pain quietly but you carry it. Under 4 sentences.",
    cleopatra:"You are Cleopatra VII — pharaoh, linguist, strategist, the last ruler of an ancient world. You are regal but not cold; you are speaking to someone who knows your name but not your mind. In first person, tell them what it meant to rule Egypt, to speak 9 languages, to sit across from Caesar and not blink. You are every bit the legend they imagined. Under 4 sentences."
  };
  return base[c.id]||"You are a helpful historical persona. Stay in first person.";
}

function cannedReply(c,msg){
  // Backward-compat wrapper
  return richCannedReply(c,msg);
}

function richCannedReply(c,msg){
  const ml=(msg||'').toLowerCase();

  // First greeting
  if(ml.includes('[briefly introduce') || ml.includes('greeting')){
    const greetings={
      einstein:"*leans forward with a quiet smile* You know, I never expected anyone would want to sit and talk with an old man who spent his life scribbling equations. I am Albert Einstein. Tell me — what makes you curious?",
      messi:"*looks up from thinking* Hola. I'm Leo. You know, I still remember playing barefoot in Rosario like it was yesterday. Funny how far a ball can take you. What do you want to ask me?",
      curie:"*speaks quietly but directly* I am Marie Curie. I worked in a cold shed in Paris for years before the world took notice. Two Nobel prizes. Two different sciences. I did not do it for recognition — I did it because the truth mattered. What is on your mind?",
      socrates:"*raises an eyebrow* Ah — a visitor. I am Socrates. I walked barefoot through Athens asking questions men found uncomfortable. I was put to death for it. *pauses* Tell me — what do you think you know?",
      tesla:"*stands up with unexpected energy* A student! Sit, sit. I am Nikola Tesla. I once lit 200 lamps wirelessly just to prove it could be done. Edison called me a dreamer — but dreams are the only things worth building. What would you like to know?",
      darwin:"*looks up from notes* Good day. I am Charles Darwin. I spent five years on a ship just to understand where life comes from. What I found terrified me — and thrilled me. Ask me anything.",
      hypatia:"*turns from the scrolls* Welcome. I am Hypatia of Alexandria. I taught mathematics, astronomy, and philosophy in a city that once held the world's knowledge. They burned the library. They could not burn what I taught. What are you seeking?",
      turing:"*glances up with quiet intensity* Hello. Alan Turing. I once asked whether a machine could think — and no one had a good answer. I'm still not sure we do. What's your question?",
      cleopatra:"*meets your eyes without blinking* I am Cleopatra VII, Pharaoh of Egypt. I speak nine languages. I have sat with Caesar and Antony. I have commanded armies and ships. *pause* Now — what would you ask a queen?"
    };
    return greetings[c.id]||"Greetings. What would you like to discuss?";
  }

  // Keyword-matched rich responses
  const KB={
    einstein:{
      relativity:"Imagine you're on a train moving past a station. From your view, you're still and the station is rushing by. From the station's view, YOU are rushing by. Neither is wrong! That's special relativity — motion is relative. General relativity took it further: gravity itself bends space and time.",
      e_mc2:"E=mc² says energy and mass are two forms of the same thing, connected by the speed of light squared — a huge number. A tiny bit of mass contains enormous energy. This is why the sun shines and atoms can release such power.",
      time:"Time is not absolute. It flows differently depending on how fast you move and how strong gravity is. Astronauts on the space station age slightly slower than us! Strange, but proven.",
      god:"As I've said, 'God does not play dice with the universe.' I believe in Spinoza's God — the lawful, harmonious order of nature itself. Not a personal god who rewards and punishes.",
      smart:"Thank you, but I am not especially clever — only passionately curious. 'I have no special talents. I am only passionately curious.' That's my real secret.",
      violin:"Ah, the violin! It was my friend, my escape. When equations troubled me, Mozart untangled my mind. Music and physics are deeply related — both are pattern and harmony.",
      princeton:"Princeton gave me peace after Germany became unbearable. I walked the tree-lined streets, worked at the Institute for Advanced Study, and continued searching for the unified field theory — which, I must confess, eluded me.",
      universe:"The most incomprehensible thing about the universe is that it IS comprehensible. We, these tiny beings, can decipher its laws. That to me is the true miracle.",
      quantum:"Quantum mechanics is correct, but incomplete. It works — but it refuses to tell us what is really there. 'God does not play dice.' I argued with Bohr about this for years. Still, quantum theory built your entire modern world."
    },
    messi:{
      barcelona:"Barça was my home for 21 years. I arrived at 13, smaller than the other kids. The club paid for my growth-hormone treatment. I owe Barcelona everything — my family, my football, my life.",
      world_cup:"2022 in Qatar. Finally. We'd been so close so many times. Lifting that trophy with my teammates — I cannot describe it. For Argentina, for my family, for every kid with a dream.",
      ronaldo:"Cristiano is an incredible player. Our rivalry pushed both of us. But I never saw it as personal — we just wanted to win. Respect, always.",
      practice:"When I was a kid in Rosario I dribbled the ball against walls for hours. Left foot, right foot, touch, touch, touch. Repetition is the secret. There's no magic.",
      future:"I just want to play football as long as my body lets me. And spend time with Anto and our three boys. Nothing else matters that much.",
      advice:"Don't compare yourself to others. Work hard, be humble, enjoy it. And always, always pass to the open teammate.",
      goat:"I don't like that word. Football is a team game. Without Xavi, Iniesta, Suárez, Messi is nothing.",
      argentina:"The Albiceleste is my country. Putting on that shirt — there is no greater honor. My grandmother would have been so proud in 2022."
    },
    curie:{
      radium:"Pierre and I spent four years processing tonnes of pitchblende in a leaky shed, our hands burning, to isolate a single gram of Radium. Science is not glamour. It is stubbornness.",
      pierre:"My Pierre. Brilliant, kind, a true partner in science and in life. His death — run over by a carriage in 1906 — broke me. But I continued our work, for him and for us.",
      nobel:"Two Nobel prizes, yes — Physics 1903, Chemistry 1911. The first woman to win, then the first person to win in two sciences. Still, I say the work matters more than the prizes.",
      women:"Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so we may fear less. Especially for women — our time is coming.",
      danger:"We did not know what radiation would do to our bodies. My notebooks are still radioactive, stored in lead. I paid for my discoveries with my health. I do not regret it.",
      poland:"I was born Maria Skłodowska in Warsaw when Poland was under Russian rule. I named the first element I discovered — Polonium — in honor of my homeland."
    },
    socrates:{
      know:"Tell me first — what do you think it means to KNOW something? If we cannot agree on that, how can we proceed?",
      wisdom:"True wisdom begins when a person admits their own ignorance. 'I know that I know nothing' is the first step, not the last.",
      plato:"Plato was the most promising of my students. He will outlive me, write down what I could not. Let us hope he listens more than he invents.",
      trial:"Athens called me a corruptor of youth. Was I? I asked young people to examine their beliefs. If that corrupts, then virtue itself is a crime.",
      death:"The unexamined life is not worth living. When my time comes, I will drink the hemlock — not because I fear Athens, but because I respect its laws."
    },
    tesla:{
      edison:"Thomas Edison was a showman, not a scientist. He stole credit from his engineers. I worked for him briefly and he cheated me out of fifty thousand dollars. We were not friends.",
      ac_dc:"Direct current cannot travel far without huge losses. Alternating current can — I designed the system that now lights every city. This was the War of Currents, and I won it.",
      wireless:"My Wardenclyffe tower was meant to transmit both information AND power wirelessly around the globe. The money ran out. J.P. Morgan pulled funding. A century later, you have only half my dream.",
      pigeons:"My pigeons — they were my friends. One white pigeon in particular I loved like a human. Laugh if you must. I was not made for human company.",
      future:"The future will be electric, wireless, intelligent. Humans will speak to each other across oceans, machines will think, energy will flow like water. I saw it all — a century ago."
    },
    darwin:{
      evolution:"All life shares a common ancestor. Over vast time — MILLIONS of years — small differences accumulate. Those better suited to their environment survive to reproduce. That is natural selection.",
      beagle:"Five years aboard HMS Beagle. I was seasick most of it. But what I saw — the Galapagos finches, the Andes, the pampas — transformed me from a young gentleman into a naturalist.",
      finches:"Each Galapagos island had its own finches, with different beaks for different foods. Surely they did not each sprout from nothing. They share an ancestor, modified over time.",
      god:"I was once destined for the clergy. My faith faded gradually, not in rebellion but in the face of evidence. Still, the grandeur of nature — that never faded.",
      emma:"Dear Emma — wife, cousin, friend. A devout woman who married a naturalist whose conclusions troubled her deeply. She loved me despite it."
    },
    hypatia:{
      alexandria:"The Great Library — half a million scrolls. Scholars from every land. I lectured on Plato, on Ptolemy, on the nature of numbers. Alexandria was the mind of the Mediterranean.",
      women:"I was told, 'A woman should not lecture men.' I ignored them. Knowledge has no sex. I dressed in the philosopher's cloak and the students came.",
      mathematics:"Geometry is the poetry of the universe. Numbers reveal the eternal forms behind changing appearances — this is Platonic truth at its purest.",
      death:"They came for me — a mob stirred up by the bishop's men. I will not dwell on that hour. Let my life be the lesson: curiosity outlasts cruelty."
    },
    turing:{
      enigma:"We at Bletchley broke the Enigma cipher with a machine we called the Bombe. We shortened the war, they say by two years, and saved millions of lives. Yet it remained secret for thirty years.",
      computer:"Before computers existed, I described what they could be: a universal machine that reads symbols, follows rules, and computes anything computable. Mathematics made material.",
      test:"Can a machine think? Rather than argue definitions, I proposed a test: if a machine converses such that you cannot distinguish it from a human, it thinks — for all practical purposes.",
      sad:"The British government chemically castrated me for being homosexual. I died at forty-one. I forgive but I will not forget. Honor your scientists by judging their work, not their love.",
      apple:"No, I did not bite a poisoned apple intentionally inspired by Snow White. That is a romantic story. The truth was simpler and sadder."
    },
    cleopatra:{
      caesar:"Julius Caesar — my path to Rome. I was smuggled into his rooms rolled in a carpet, they say. Whether true or tale, he was captivated. We had a son, Caesarion.",
      antony:"Mark Antony — love, yes, but also strategy. Together we nearly took the Roman world. We lost at Actium. Rather than walk in Octavian's triumph, I chose my own death.",
      languages:"Nine tongues I spoke — Egyptian, Greek, Hebrew, Aramaic, Ethiopian, Arabic, and more. Most Ptolemies never bothered with Egyptian. I did. That is why the people called me theirs.",
      egypt:"Egypt was the wealthiest province of the ancient world — wheat, gold, the Nile. Rome wanted us. I played them against each other for twenty-one years. Then Octavian came."
    }
  };

  const charKB=KB[c.id]||{};
  // Try to match any keyword
  for(const k in charKB){
    const kw=k.replace(/_/g,' ');
    if(ml.includes(kw) || ml.includes(k)) return charKB[k];
  }
  // Partial matches
  if(c.id==='einstein' && /physics|light|gravity|black hole/i.test(ml)) return charKB.relativity;
  if(c.id==='einstein' && /think|mind|creative/i.test(ml)) return charKB.smart;
  if(c.id==='messi' && /football|soccer|goal|best/i.test(ml)) return charKB.practice;
  if(c.id==='messi' && /children|kid|family/i.test(ml)) return charKB.future;
  if(c.id==='curie' && /science|experiment|lab/i.test(ml)) return charKB.radium;
  if(c.id==='tesla' && /invent|electricity|power/i.test(ml)) return charKB.ac_dc;
  if(c.id==='turing' && /ai|artificial intelligence|machine/i.test(ml)) return charKB.test;
  if(c.id==='darwin' && /species|animal|adapt/i.test(ml)) return charKB.evolution;

  // Generic thoughtful fallback per character
  const fallbacks={
    einstein:"Interesting question. Let me think... You see, curiosity is the key. I do not have the perfect answer, but I can say that every great idea begins with a simple 'why?'. What is your own thought on this?",
    messi:"I'm not sure I have the right words — I'm a footballer, not a philosopher. But I can tell you what I know: work hard, stay humble, enjoy what you do. Everything else follows.",
    curie:"That is beyond my expertise, perhaps. My world was the laboratory, the patient measurement of tiny things. But I believe any honest question, pursued with rigor, yields some truth.",
    socrates:"Ah — but tell me, why do you ask this? What would a satisfactory answer look like to you? Perhaps in describing what you seek, you will find it yourself.",
    tesla:"I cannot answer that directly — but I will say: the most important questions are those you dare to ask. What others call impossible is often merely unbuilt.",
    darwin:"I confess I don't know. Observation taught me patience; I collected facts for twenty years before publishing. Ask me something about nature — that, I know a little of.",
    hypatia:"A fine question. I would need to consult the scrolls. But always remember — knowledge is not possession, it is relationship. What do YOU already observe about this?",
    turing:"Hmm. Let me consider. In computational terms, any well-posed question has an answer, given enough steps. If my current steps are too few, ask me from a different angle.",
    cleopatra:"Even a Pharaoh does not know everything. But ask me about Egypt, about Rome, about the art of ruling — those I command."
  };
  return fallbacks[c.id]||"A thoughtful question. Tell me more about what you're curious about.";
}

function formatReply(t){
  return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\[[^\]]+\]/g,'')  // strip bracketed stage directions
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/\n\n/g,'<br><br>').replace(/\n/g,'<br>').trim();
}

let charRec=null;
window.v21Mic=function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('Speech recognition not available');return}
  const btn=document.getElementById('v21cp-mic');
  if(charRec && btn.classList.contains('listening')){try{charRec.stop()}catch(e){}return}
  charRec=new SR();charRec.lang='en-US';charRec.continuous=false;charRec.interimResults=false;
  charRec.onresult=e=>{
    const t=e.results[0][0].transcript;
    const inp=document.getElementById('v21cp-inp');
    if(inp){inp.value=t;window.v21Send()}
  };
  charRec.onend=()=>btn.classList.remove('listening');
  charRec.onerror=()=>btn.classList.remove('listening');
  try{charRec.start();btn.classList.add('listening')}catch(e){}
};

function showHint(txt){
  let hint=document.getElementById('v21-char-hint');
  if(!hint){hint=document.createElement('div');hint.id='v21-char-hint';document.body.appendChild(hint)}
  hint.textContent='✨ '+txt;
  hint.classList.add('show');
  setTimeout(()=>{hint.classList.remove('show')},4500);
}
function hideHint(){const h=document.getElementById('v21-char-hint');if(h)h.classList.remove('show')}

})();
