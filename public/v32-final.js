/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v32 FINAL
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
console.log('[v32] FINAL boot');

const ROOM={FRONT_Z:-11,BACK_Z:11,LEFT_X:-14,RIGHT_X:14,CEIL_Y:7,WALL_MID_Y:3.5,WALL_H:7,FLOOR_W:28,FLOOR_D:26};
const TOTAL_SLIDES=26;

/* ── 1) HUD ────────────────────────────────────────────────── */
function installHud(){
  if(document.getElementById('v32-hud-css'))return;
  const s=document.createElement('style');s.id='v32-hud-css';
  s.textContent=`#hud{position:fixed!important;bottom:18px!important;left:50%!important;transform:translateX(-50%)!important;z-index:9000!important;background:linear-gradient(180deg,rgba(10,15,32,.85),rgba(5,8,20,.95))!important;backdrop-filter:blur(28px)!important;border:1px solid rgba(120,140,200,.18)!important;border-radius:14px!important;padding:6px 8px!important;gap:0!important;box-shadow:0 16px 50px rgba(0,0,0,.55)!important;flex-wrap:nowrap!important;max-width:min(99vw,1200px)!important;width:max-content!important;align-items:center!important;justify-content:center!important}#hud .hb{background:0 0!important;border:none!important;color:rgba(220,225,240,.78)!important;padding:8px 10px!important;border-radius:9px!important;cursor:pointer!important;font-size:11px!important;font-family:Inter,sans-serif!important;font-weight:500!important;transition:all .16s!important;display:inline-flex!important;align-items:center!important;gap:6px!important;white-space:nowrap!important}#hud .hb:hover{background:rgba(110,130,200,.14)!important;color:#fff!important}#hud .hb.on{background:rgba(110,90,255,.22)!important;color:#c4b5fd!important}#hud .hb svg{width:14px;height:14px;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}#hud .hb.danger{color:rgba(255,160,140,.85)!important}#hud .hb.accent{color:rgba(180,200,255,.95)!important}#hud .hdv{width:1px!important;height:18px!important;background:linear-gradient(180deg,transparent,rgba(120,140,200,.18),transparent)!important;margin:0 1px!important;flex-shrink:0}@media(max-width:760px){#hud .hb span.lbl{display:none}#hud .hb{padding:9px!important;gap:0!important}}`;
  document.head.appendChild(s);
  const I={sit:'<svg viewBox="0 0 24 24"><path d="M5 9V6a3 3 0 013-3h8a3 3 0 013 3v3"/><path d="M3 11h18"/><path d="M5 11l1 8h12l1-8"/></svg>',react:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/></svg>',slides:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>',sims:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.5 4.5L14 10M4.5 19.5L10 14M19.5 19.5L14 14M4.5 4.5L10 10"/></svg>',tutor:'<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',chat:'<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',users:'<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',notes:'<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',hand:'<svg viewBox="0 0 24 24"><path d="M18 11V6a2 2 0 00-4 0v5M14 10V4a2 2 0 00-4 0v6M10 10.5V6a2 2 0 00-4 0v8"/></svg>',invite:'<svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22 6 12 13 2 6"/></svg>',explode:'<svg viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83"/></svg>',stats:'<svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',home:'<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'};
  function go(){const h=document.getElementById('hud');if(!h)return;h.querySelectorAll('.hb').forEach(b=>{const t=(b.textContent||'').trim();let ic='',lb='';if(/Sit|Stand/i.test(t)){ic=I.sit;lb='Sit'}else if(/React|Emoji/i.test(t)){ic=I.react;lb='React'}else if(/Slides/i.test(t)){ic=I.slides;lb='Slides'}else if(/Sims/i.test(t)){ic=I.sims;lb='Sims'}else if(/Tutor/i.test(t)){ic=I.tutor;lb='Tutor'}else if(/Chat/i.test(t)){ic=I.chat;lb='Chat'}else if(/Users/i.test(t)){ic=I.users;lb='Users'}else if(/Notes/i.test(t)){ic=I.notes;lb='Notes'}else if(/Hand/i.test(t)){ic=I.hand;lb='Hand'}else if(/Invite/i.test(t)){ic=I.invite;lb='Invite'}else if(/Explode/i.test(t)){ic=I.explode;lb='Explode';b.classList.add('danger')}else if(/Stats/i.test(t)){ic=I.stats;lb='Stats'}else if(/Home/i.test(t)){ic=I.home;lb='Home';b.classList.add('accent')}if(ic)b.innerHTML=`${ic}<span class="lbl">${lb}</span>`})}
  go();setInterval(go,3000);
}

/* ── 2) 26 SLIDES ─────────────────────────────────────────── */
function installSlides(){
  const a=document.querySelector('a-assets');if(!a){setTimeout(installSlides,500);return;}
  for(let i=1;i<=30;i++){const o=document.getElementById('sl'+i);if(o)o.remove();}
  for(let i=1;i<=TOTAL_SLIDES;i++){const m=document.createElement('img');m.id='sl'+i;m.src=`/slides-capstone/slide-${String(i).padStart(2,'0')}.jpg`;m.crossOrigin='anonymous';a.appendChild(m);}
  const b=document.getElementById('boardScreen');
  if(b){const p=b.parentElement;if(p){while(p.firstChild)p.firstChild.remove();p.setAttribute('position',`0 3.2 ${ROOM.FRONT_Z+.15}`);p.setAttribute('rotation','0 0 0');const SW=10,SH=5.6;const bk=document.createElement('a-box');bk.setAttribute('width',SW+.5);bk.setAttribute('height',SH+.5);bk.setAttribute('depth','.12');bk.setAttribute('material','color:#080810;roughness:.15;metalness:.3');p.appendChild(bk);const sc=document.createElement('a-plane');sc.id='boardScreen';sc.setAttribute('width',SW);sc.setAttribute('height',SH);sc.setAttribute('position','0 0 .07');sc.setAttribute('material','src:#sl1;shader:flat');p.appendChild(sc);const gm='color:#d4af37;emissive:#d4af37;emissiveIntensity:.3;metalness:.7;roughness:.3';const mk=(pos,w,h,d)=>{const x=document.createElement('a-box');x.setAttribute('position',pos);x.setAttribute('width',w);x.setAttribute('height',h);x.setAttribute('depth',d);x.setAttribute('material',gm);return x};const fW=SW+.55,fH=SH+.55;p.appendChild(mk(`0 ${fH/2} .08`,fW,.08,.1));p.appendChild(mk(`0 ${-fH/2} .08`,fW,.08,.1));p.appendChild(mk(`${fW/2} 0 .08`,.08,fH,.1));p.appendChild(mk(`${-fW/2} 0 .08`,.08,fH,.1));const gl=document.createElement('a-box');gl.setAttribute('position',`0 ${-fH/2-.15} .05`);gl.setAttribute('width',fW);gl.setAttribute('height','.04');gl.setAttribute('depth','.04');gl.setAttribute('material','color:#6366f1;emissive:#6366f1;emissiveIntensity:.6');p.appendChild(gl)}}
  window.slide=function(d){window.curSlide=window.curSlide??0;window.curSlide=Math.max(0,Math.min(TOTAL_SLIDES-1,window.curSlide+d));const b=document.getElementById('boardScreen');if(b)b.setAttribute('material','src',`#sl${window.curSlide+1}`);const c=document.getElementById('slC');if(c)c.textContent=`${window.curSlide+1}/${TOTAL_SLIDES}`;try{window.socket?.emit('slideChange',{slide:window.curSlide})}catch(e){}};
  window.goSlide=function(i){window.curSlide=Math.max(0,Math.min(TOTAL_SLIDES-1,i));const b=document.getElementById('boardScreen');if(b)b.setAttribute('material','src',`#sl${window.curSlide+1}`);const c=document.getElementById('slC');if(c)c.textContent=`${window.curSlide+1}/${TOTAL_SLIDES}`};
  const ct=document.getElementById('slC');if(ct)ct.textContent=`${(window.curSlide??0)+1}/${TOTAL_SLIDES}`;
  const scene=document.querySelector('a-scene');if(scene)scene.querySelectorAll('a-text').forEach(t=>{if(t.getAttribute('value')==='AUI VR'){const p=t.getAttribute('position');if(p&&Math.abs(p.y-5.1)<1.5){t.setAttribute('position',`0 6.3 ${ROOM.FRONT_Z+.2}`);t.setAttribute('value','AUI VR — Immersive Lab');t.setAttribute('color','#a78bfa');t.setAttribute('width','10')}}});
  console.log('[v32] 26 slides installed');
}

/* ── 3) CHAT FIX ──────────────────────────────────────────── */
function fixChat(){
  const inp=document.getElementById('chatI');if(!inp){setTimeout(fixChat,1000);return;}
  window.sendChat=function(){const i=document.getElementById('chatI');const m=(i?.value||'').trim();if(!m)return;try{window.analytics&&window.analytics.chatMessages++}catch(e){}if(window.socket?.connected)window.socket.emit('chatMsg',{msg:m,name:window.myName||'Guest'});const d=document.getElementById('chatMs');if(d){const el=document.createElement('div');el.className='cm';const t=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});el.innerHTML=`<span class="cn">${window.myName||'You'}</span> <span class="ct">${t}</span><br>${m}`;d.appendChild(el);d.scrollTop=d.scrollHeight}i.value=''};
  const btn=inp.nextElementSibling;if(btn?.tagName==='BUTTON')btn.onclick=e=>{e.preventDefault();e.stopPropagation();window.sendChat()};
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();window.sendChat()}};
  console.log('[v32] chat fixed');
}

/* ── 4) REMOVE WHITEBOARD ─────────────────────────────────── */
function removeWhiteboard(){
  const scene=document.querySelector('a-scene');if(!scene)return;
  scene.querySelectorAll('a-text').forEach(t=>{if((t.getAttribute('value')||'').includes('Whiteboard')){const p=t.closest('a-entity[position]');if(p&&p!==scene)p.remove()}});
  console.log('[v32] whiteboard removed');
}

/* ── 5) FIX CHARACTERS — override v21ChooseChar to use canned greetings ── */
function fixCharacters(){
  const GREETINGS={
    einstein:"*adjusts glasses* Ah, wonderful — a curious mind! You know, I was never the best student. My teachers thought I was slow. But curiosity... curiosity is what changes everything. I spent my life chasing the nature of light and time. What puzzles you? Physics, the universe, or perhaps life itself?",
    messi:"*leans back and smiles* Hola! Great to meet you here. People ask me about talent, but everything I achieved came from discipline — thousands of hours on the pitch. I started at La Masia when I was 13, far from Rosario. What would you like to talk about? Football, life, overcoming challenges?",
    curie:"*looks up from notes* Bonjour! Forgive me, I was absorbed in my work — as always. Pierre and I spent years in that leaky shed, our hands burning from radium. Two Nobel Prizes later, here I am. What would you like to explore? Science, perseverance, breaking barriers?",
    socrates:"*strokes beard thoughtfully* Greetings, young one. Before we begin — tell me, what is it you truly wish to know? I am Socrates of Athens. I know nothing, which makes me wiser than those who think they know everything. Shall we question things together?",
    tesla:"*surrounded by electrical sparks* A visitor drawn to innovation! I am Nikola Tesla. Alternating current powers your entire civilization — you're welcome. Edison got the fame, but the future was always mine. What shall we discuss? Electricity, invention, the dreams of tomorrow?",
    darwin:"*adjusts naturalist's hat* Good day! Charles Darwin here. I voyaged on the Beagle, watched finches in the Galápagos, and slowly understood that life transforms across vast stretches of time. Natural selection — simple yet profound. What are you curious about?",
    hypatia:"*stands before a star chart* Welcome to Alexandria. I am Hypatia — mathematician, astronomer, philosopher. In my time, women were not expected to think. I taught them otherwise. What shall we explore together?",
    turing:"*taps on a mechanical device* Hello. Alan Turing. I broke the Enigma code at Bletchley Park and imagined machines that could think. Can a machine truly be intelligent? That's a question worth asking. What's on your mind?",
    cleopatra:"*sits regally on throne* You stand before Cleopatra VII, last Pharaoh of Egypt. I ruled when I was 18, spoke nine languages, and matched wits with Caesar and Antony. I was not just beauty — I was brilliance. What would you ask of a queen?"
  };

  // Override v21ChooseChar so the greeting uses our canned text, not the API
  function patchChooseChar(){
    if(!window.v21ChooseChar)return false;
    if(window._v32CharPatched)return true;
    window._v32CharPatched=true;

    const origChoose=window.v21ChooseChar;
    window.v21ChooseChar=function(id){
      // Close picker
      if(typeof window.v21ClosePick==='function')window.v21ClosePick();

      // Find character data — reach into the CHARS array from characters-v21
      // We need to replicate the spawn + panel open + greeting flow but skip the API call for greeting
      // Call the original but intercept the sendToCharacter call
      
      // Strategy: temporarily make fetch fail so it falls through to canned reply
      // Then after greeting is shown, restore fetch
      
      // Actually simpler: just call original, then immediately replace the greeting text
      origChoose.call(window, id);

      // After a delay, replace whatever the API returned with our canned greeting
      const greeting=GREETINGS[id]||GREETINGS.einstein||"Greetings! What would you like to discuss?";
      
      // Poll for the message to appear, then replace it
      let attempts=0;
      const fixer=setInterval(()=>{
        attempts++;
        if(attempts>40){clearInterval(fixer);return;}// give up after 8s
        const msgs=document.getElementById('v21cp-msgs');
        if(!msgs)return;
        const charMsgs=msgs.querySelectorAll('.v21cp-msg.c');
        if(charMsgs.length===0)return; // not yet
        const lastMsg=charMsgs[charMsgs.length-1];
        // Check if it still has the thinking animation or is the boring tutor text
        const text=lastMsg.textContent||'';
        if(lastMsg.querySelector('.v21cp-think'))return; // still loading
        // Replace if it contains the boring tutor text OR any initial text
        if(text.includes('VR study tutor')||text.includes('ready to guide you through')||text.includes('mathematics, physics')||attempts>15){
          lastMsg.innerHTML=greeting;
          clearInterval(fixer);
        }
      },200);
    };
    console.log('[v32] v21ChooseChar patched with immersive greetings');
    return true;
  }

  // Keep trying until the function exists
  if(!patchChooseChar()){
    let tries=0;
    const iv=setInterval(()=>{tries++;if(patchChooseChar()||tries>30)clearInterval(iv)},500);
  }
}

/* ── 6) WALLS ─────────────────────────────────────────────── */
function fixWalls(){
  const sc=document.querySelector('a-scene');if(!sc){setTimeout(fixWalls,500);return;}if(document.getElementById('v32-wf'))return;
  sc.querySelectorAll('a-plane').forEach(p=>{const m=p.getAttribute('material');if(!m)return;const s=typeof m==='string'?m:Object.entries(m).map(([k,v])=>`${k}:${v}`).join(';');if(!/side\s*:/.test(s))p.setAttribute('material',s+';side:double')});
  sc.querySelectorAll('a-box').forEach(b=>{const p=b.getAttribute('position');if(!p)return;const m=b.getAttribute('material');if(!m)return;const s=typeof m==='string'?m:JSON.stringify(m);if(!/6366f1/.test(s))return;const h=parseFloat(b.getAttribute('height')||0);if(h>.1)return;const x=p.x??0,y=p.y??0,z=p.z??0;if(Math.abs(z+9.5)<1.5&&Math.abs(y-4.98)<.5&&Math.abs(x)<1)b.setAttribute('position',`0 ${ROOM.CEIL_Y} ${ROOM.FRONT_Z+.1}`);if(Math.abs(z-9.5)<1.5&&Math.abs(y-4.98)<.5&&Math.abs(x)<1)b.setAttribute('position',`0 ${ROOM.CEIL_Y} ${ROOM.BACK_Z-.1}`);if(Math.abs(x+12)<3&&Math.abs(y-4.98)<.5&&Math.abs(z)<1)b.setAttribute('position',`${ROOM.LEFT_X+.1} ${ROOM.CEIL_Y} 0`);if(Math.abs(x-12)<3&&Math.abs(y-4.98)<.5&&Math.abs(z)<1)b.setAttribute('position',`${ROOM.RIGHT_X-.1} ${ROOM.CEIL_Y} 0`)});
  const mk=document.createElement('a-entity');mk.id='v32-wf';sc.appendChild(mk);
}

/* ── 7) COLLISION ─────────────────────────────────────────── */
function addCollision(){
  const sc=document.querySelector('a-scene');if(!sc){setTimeout(addCollision,500);return;}if(document.getElementById('v32-col'))return;
  if(!AFRAME.components['wall-clamp'])AFRAME.registerComponent('wall-clamp',{tick:function(){const p=this.el.object3D.position;if(p.x<ROOM.LEFT_X+1)p.x=ROOM.LEFT_X+1;if(p.x>ROOM.RIGHT_X-1)p.x=ROOM.RIGHT_X-1;if(p.z<ROOM.FRONT_Z+1)p.z=ROOM.FRONT_Z+1;if(p.z>ROOM.BACK_Z-1)p.z=ROOM.BACK_Z-1;if(p.y<0)p.y=0;if(p.y>2)p.y=0}});
  const r=document.getElementById('rig');if(r&&!r.hasAttribute('wall-clamp'))r.setAttribute('wall-clamp','');
  const mk=document.createElement('a-entity');mk.id='v32-col';sc.appendChild(mk);
}

/* ── 8) LIGHTING ──────────────────────────────────────────── */
function fixLight(){const sc=document.querySelector('a-scene');if(!sc||document.getElementById('v32-lt'))return;const a=document.createElement('a-entity');a.id='v32-lt';a.setAttribute('light','type:ambient;color:#d8d4f5;intensity:.55');sc.appendChild(a);const d=document.createElement('a-entity');d.setAttribute('light','type:directional;color:#fff;intensity:.5;castShadow:false');d.setAttribute('position','0 10 0');sc.appendChild(d)}

/* ── 9) WALL ART ──────────────────────────────────────────── */
function installArt(){
  const sc=document.querySelector('a-scene'),as=document.querySelector('a-assets');if(!sc||!as){setTimeout(installArt,500);return;}if(document.getElementById('v32-art'))return;
  if(!document.getElementById('mcityFlag')){const i=document.createElement('img');i.id='mcityFlag';i.src='/man-city-flag.png';i.crossOrigin='anonymous';as.appendChild(i)}
  if(!document.getElementById('kingMorocco')){const i=document.createElement('img');i.id='kingMorocco';i.src='/king-morocco.png';i.crossOrigin='anonymous';as.appendChild(i)}
  sc.querySelectorAll('a-entity').forEach(e=>{const p=e.getAttribute('position'),r=e.getAttribute('rotation');if(p&&r&&Math.abs(p.x+11.85)<.5&&Math.abs(p.y-2.8)<.5&&Math.abs(p.z-3)<.5)e.setAttribute('visible',false)});
  const w=document.createElement('a-entity');w.id='v32-art';
  const fr=(c)=>{const f=document.createElement('a-entity');f.setAttribute('position',c.p);f.setAttribute('rotation',c.r);const bk=document.createElement('a-plane');bk.setAttribute('width',c.w);bk.setAttribute('height',c.h);bk.setAttribute('material','color:#2d1b0e;shader:flat;side:double');f.appendChild(bk);const tr=document.createElement('a-plane');tr.setAttribute('width',c.w*.96);tr.setAttribute('height',c.h*.94);tr.setAttribute('material','color:#d4af37;shader:flat;side:double');tr.setAttribute('position','0 0 .005');f.appendChild(tr);const im=document.createElement('a-plane');im.setAttribute('width',c.w*.9);im.setAttribute('height',c.h*.88);im.setAttribute('material',`src:#${c.s};shader:flat;side:double`);im.setAttribute('position','0 0 .01');f.appendChild(im);return f};
  w.appendChild(fr({p:`-8 3 ${ROOM.BACK_Z-.05}`,r:'0 180 0',w:2.6,h:1.8,s:'moroccoFlag'}));
  w.appendChild(fr({p:`8 3 ${ROOM.BACK_Z-.05}`,r:'0 180 0',w:2.4,h:2,s:'kingMorocco'}));
  w.appendChild(fr({p:`${ROOM.RIGHT_X-.05} 3 6`,r:'0 -90 0',w:3,h:2,s:'mcityFlag'}));
  sc.appendChild(w);
}

/* ── 10) POSTERS — bigger, flush ──────────────────────────── */
function fixPosters(){
  const sc=document.querySelector('a-scene');if(!sc)return;
  sc.querySelectorAll('a-entity').forEach(e=>{const p=e.getAttribute('position'),r=e.getAttribute('rotation');if(!p||!r)return;if(Math.abs(p.z-9.3)<.5&&Math.abs(p.y-2.5)<.5&&Math.abs(r.y-180)<1){e.setAttribute('position',`${p.x} 2.8 ${ROOM.BACK_Z-.06}`);const boxes=e.querySelectorAll('a-box');if(boxes[0]){boxes[0].setAttribute('width','5');boxes[0].setAttribute('height','3.8')}const planes=e.querySelectorAll('a-plane');if(planes[0]){planes[0].setAttribute('width','4.8');planes[0].setAttribute('height','3.6')}}});
  // Dedup zellige
  const seen={};sc.querySelectorAll('a-box').forEach(b=>{const p=b.getAttribute('position');if(!p)return;const m=b.getAttribute('material');if(!m)return;const s=typeof m==='string'?m:JSON.stringify(m);if(!/1a6b5a/.test(s)&&!/DAA520/.test(s))return;const k=`${(p.x??0).toFixed(1)}_${(p.y??0).toFixed(1)}_${(p.z??0).toFixed(1)}`;if(seen[k])b.remove();else seen[k]=true});
}

/* ── 11) RIG LOCK ─────────────────────────────────────────── */
function lockRig(){const r=document.getElementById('rig');if(!r||r.dataset.v32L)return;r.dataset.v32L='1';r.setAttribute('rotation','0 0 0');const o=r.setAttribute.bind(r);r.setAttribute=function(n,v,...a){if(n==='rotation')return o('rotation','0 0 0');return o(n,v,...a)};setInterval(()=>{if(r.object3D)r.object3D.rotation.set(0,0,0)},1500)}

/* ── 12) BUTTONS ──────────────────────────────────────────── */
function ensureBtn(){
  if((typeof window.openTest==='function')&&!document.getElementById('v32-exit')){const b=document.createElement('button');b.id='v32-exit';b.innerHTML='🎓 EXIT TEST';Object.assign(b.style,{position:'fixed',top:'14px',right:'180px',zIndex:'9900',padding:'10px 18px',background:'linear-gradient(135deg,rgba(231,111,81,.95),rgba(212,175,55,.9))',color:'#0a0d15',border:'none',borderRadius:'999px',fontFamily:'monospace',fontSize:'11px',fontWeight:'700',letterSpacing:'1.5px',cursor:'pointer'});b.onclick=()=>window.openTest();document.body.appendChild(b)}
  const hc=typeof window.openCharPicker==='function'||typeof window.v24OpenChar==='function'||typeof window.openCharacterPicker==='function';
  if(hc&&!document.getElementById('v32-char')){const b=document.createElement('button');b.id='v32-char';b.innerHTML='🎭 CHARACTERS';Object.assign(b.style,{position:'fixed',top:'14px',right:'330px',zIndex:'9900',padding:'10px 18px',background:'linear-gradient(135deg,rgba(167,139,250,.95),rgba(110,231,255,.9))',color:'#0a0d15',border:'none',borderRadius:'999px',fontFamily:'monospace',fontSize:'11px',fontWeight:'700',letterSpacing:'1.5px',cursor:'pointer'});b.onclick=()=>{window.openCharPicker?.()??window.v24OpenChar?.()??window.openCharacterPicker?.()};document.body.appendChild(b)}
}

/* ── 13) STOP SIM ─────────────────────────────────────────── */
function stopBtn(){
  if(window.curSim&&!document.getElementById('v32-stop')){const b=document.createElement('button');b.id='v32-stop';b.innerHTML='⏹ STOP SIMULATION';Object.assign(b.style,{position:'fixed',top:'70px',right:'180px',zIndex:'9899',padding:'12px 22px',background:'linear-gradient(135deg,rgba(239,68,68,.95),rgba(185,28,28,.95))',color:'#fff',border:'2px solid rgba(255,255,255,.18)',borderRadius:'12px',fontFamily:'monospace',fontSize:'13px',fontWeight:'700',cursor:'pointer',boxShadow:'0 8px 26px rgba(239,68,68,.55)'});b.onclick=()=>{window.stopSim?.();window.clearSim?.();b.remove()};document.body.appendChild(b)}
  else if(!window.curSim)document.getElementById('v32-stop')?.remove();
}

/* ── BOOT ─────────────────────────────────────────────────── */
window.addEventListener('load',()=>{
  setTimeout(installHud,1500);
  setTimeout(installSlides,2000);
  setTimeout(fixWalls,2500);
  setTimeout(addCollision,2800);
  setTimeout(fixLight,3000);
  setTimeout(installArt,3200);
  setTimeout(removeWhiteboard,3400);
  setTimeout(fixPosters,3500);
  setTimeout(lockRig,3800);
  setTimeout(fixChat,4000);
  setTimeout(fixCharacters,4200);
  setTimeout(ensureBtn,4500);
  setTimeout(ensureBtn,7000);
  setInterval(stopBtn,2000);
});
const obs=new MutationObserver(()=>{const h=document.getElementById('hud');if(h&&h.style.display!=='none'&&!h.querySelector('svg'))installHud()});
obs.observe(document.body,{attributes:true,subtree:true,attributeFilter:['style']});
})();
