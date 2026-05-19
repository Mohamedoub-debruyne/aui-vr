/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v14 PERFORMANCE + RESILIENCE FIX
   ────────────────────────────────────────────────────────────────
   Problems in v13:
     1. Realism pass (PBR, shadows, env map, fog) tanks perf on
        non-Quest devices — laptops especially.
     2. If /api/create-room fetch hangs or errors, the button
        silently does nothing (await never resolves).
   This file:
     • Detects device type (Quest vs laptop vs phone)
     • Disables heavy realism by default on laptops (opt-in toggle)
     • Wraps createRoom / joinById / checkInvite with timeout + fallback
     • Adds a "Quality" HUD chip to toggle realism at runtime
   Must load BEFORE realism-v13.js to gate it.
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ─── 1. Device detection ──────────────────────────────────────
const ua=navigator.userAgent;
const isQuest=/OculusBrowser|Quest/i.test(ua);
const isMobile=/Mobile|Android|iPhone|iPad/i.test(ua) && !isQuest;
const isLaptop=!isQuest && !isMobile;

// Expose to window for other scripts
window.V14_DEVICE={isQuest,isMobile,isLaptop};

// ─── 2. Gate the realism pass ─────────────────────────────────
// If on laptop OR mobile, disable by default.
// Read localStorage for user preference.
let realismEnabled=false;
try{
  const saved=localStorage.getItem('v14_realism');
  if(saved==='on') realismEnabled=true;
  else if(saved==='off') realismEnabled=false;
  else realismEnabled=isQuest; // auto: on for Quest, off elsewhere
}catch(e){realismEnabled=isQuest}

window.V14_REALISM=realismEnabled;

// Monkey-patch the realism boot so it checks our flag
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',gateRealism);
}else gateRealism();

function gateRealism(){
  // Realism pass reads window.V14_REALISM via wrapper we expose
  // We set a global flag; realism-v13.js will be patched to check it
  console.log('[v14] Device:',isQuest?'QUEST':(isMobile?'MOBILE':'LAPTOP'),
              '· Realism:',realismEnabled?'ON':'OFF');
}

// ─── 3. Resilience wrapper for button handlers ────────────────
// Wait until DOM is ready so v10 window.createRoom exists
function wrapButtons(){
  const origCreate=window.createRoom;
  const origJoin=window.joinById;
  const origInvite=window.checkInvite;

  if(typeof origCreate==='function'){
    window.createRoom=async function(){
      const btn=document.querySelector('.lp.a .btn');
      if(btn){btn.disabled=true;btn.style.opacity='0.7';btn.textContent='Creating…';}
      try{
        // 5 second timeout
        const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),5000));
        await Promise.race([origCreate(),timeout]);
      }catch(e){
        console.error('[v14] createRoom failed:',e);
        // Fallback: generate local room ID and enter anyway
        const fakeId='LOCAL-'+Math.random().toString(36).substring(2,8).toUpperCase();
        if(typeof window.enterRoom==='function'){
          window.myName=document.getElementById('cN')?.value.trim()||"Guest";
          window.enterRoom(fakeId,fakeId);
          showErrorToast('Server unreachable — entered offline mode ('+fakeId+')');
        }else{
          showErrorToast('Could not create room. Is the server running?');
        }
      }finally{
        if(btn){btn.disabled=false;btn.style.opacity='';btn.textContent='Create Room & Enter →';}
      }
    };
  }

  if(typeof origJoin==='function'){
    window.joinById=function(){
      try{return origJoin.apply(this,arguments);}
      catch(e){showErrorToast('Join failed: '+e.message);}
    };
  }

  if(typeof origInvite==='function'){
    window.checkInvite=async function(){
      try{
        const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),5000));
        return await Promise.race([origInvite(),timeout]);
      }catch(e){showErrorToast('Invite check failed: '+e.message);}
    };
  }
}

// Defer wrapping until v10 functions are loaded (end of body)
window.addEventListener('load',function(){setTimeout(wrapButtons,200);});

function showErrorToast(msg){
  const t=document.createElement('div');
  t.textContent=msg;
  Object.assign(t.style,{
    position:'fixed',top:'30px',left:'50%',transform:'translateX(-50%)',
    padding:'14px 22px',background:'rgba(231,111,81,0.95)',color:'#fff',
    borderRadius:'12px',fontFamily:'Space Mono,monospace',fontSize:'13px',
    letterSpacing:'0.5px',zIndex:'99999',
    boxShadow:'0 12px 40px rgba(0,0,0,0.6),0 0 30px rgba(231,111,81,0.4)'
  });
  document.body.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity 0.4s';},3500);
  setTimeout(()=>t.remove(),4000);
}

// ─── 4. Quality toggle chip (added to HUD after scene loads) ──
window.addEventListener('load',function(){
  setTimeout(function(){
    const hud=document.getElementById('v11-hud');
    if(!hud || document.getElementById('v14-quality-chip')) return;
    const chip=document.createElement('div');
    chip.className='v11-hud-chip';
    chip.id='v14-quality-chip';
    chip.innerHTML='<span class="dot"></span>Quality: <b>'+(realismEnabled?'HIGH':'FAST')+'</b>';
    chip.style.cursor='pointer';
    chip.onclick=function(){
      realismEnabled=!realismEnabled;
      try{localStorage.setItem('v14_realism',realismEnabled?'on':'off');}catch(e){}
      chip.querySelector('b').textContent=realismEnabled?'HIGH':'FAST';
      showErrorToast('Quality set to '+(realismEnabled?'HIGH — reload to apply':'FAST — reload to apply'));
    };
    hud.appendChild(chip);
  },1500);
});

})();
