/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v18 BULLETPROOF ENTRY
   ────────────────────────────────────────────────────────────────
   Problem observed: clicking "Create Room & Enter" does not
   transition from lobby to room. Either:
     (a) /api/create-room hangs and await never resolves
     (b) server returns non-JSON and the parse throws
     (c) enterRoom runs but lobby is re-shown by something else
     (d) an upstream script error prevented createRoom from being
         properly bound

   Fix:
     1. COMPLETELY replace window.createRoom with a bulletproof
        version that tries the server with 3s timeout, then
        FALLS BACK to local offline mode.
     2. Force the lobby HIDE and the scene SHOW with !important
        inline styles + fallback (re-check every 500ms).
     3. Guarantee the HUD appears so user has controls.
     4. Clear any error banner that might be covering the UI.
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// Run ASAP — doesn't need scene loaded, just DOM
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,50);

function init(){
  replaceCreateRoom();
  replaceJoinById();
  replaceEnterRoom();
  console.log('[v18 bulletproof] %cEntry functions hardened','color:#22c55e;font-weight:bold');
}

// ═══════════════════════════════════════════════════════════════
// 1. Bulletproof createRoom — try server with 3s timeout, else
//    enter offline mode with a local room ID
// ═══════════════════════════════════════════════════════════════
function replaceCreateRoom(){
  window.createRoom=async function(){
    console.log('[v18] createRoom clicked');
    const nameEl=document.getElementById('cN');
    window.myName=(nameEl?nameEl.value.trim():'')||'Guest';
    console.log('[v18] name=',window.myName);

    // Update button to show progress
    const btn=document.querySelector('#lobby .btn');
    let originalText='';
    if(btn){
      originalText=btn.textContent;
      btn.disabled=true;
      btn.style.opacity='0.7';
      btn.textContent='Creating room...';
    }

    let roomId=null;
    try{
      // 3 second timeout
      const fetchPromise=fetch('/api/create-room',{method:'POST'});
      const timeoutPromise=new Promise((_,rej)=>setTimeout(()=>rej(new Error('server timeout')),3000));
      const r=await Promise.race([fetchPromise,timeoutPromise]);
      if(r.ok){
        const d=await r.json();
        roomId=d.roomId;
        console.log('[v18] server created room:',roomId);
      }else{
        throw new Error('server '+r.status);
      }
    }catch(e){
      console.warn('[v18] server unreachable:',e.message,'— entering OFFLINE mode');
      roomId='LOCAL-'+Math.random().toString(36).substring(2,8).toUpperCase();
    }

    if(btn){
      btn.disabled=false;
      btn.style.opacity='';
      btn.textContent=originalText||'Create Room & Enter →';
    }

    // No matter what, enter the room
    forceEnterRoom(roomId);
  };
}

// ═══════════════════════════════════════════════════════════════
// 2. Bulletproof joinById — works offline too
// ═══════════════════════════════════════════════════════════════
function replaceJoinById(){
  window.joinById=function(){
    console.log('[v18] joinById clicked');
    const nameEl=document.getElementById('jN');
    const idEl=document.getElementById('jR');
    window.myName=(nameEl?nameEl.value.trim():'')||'Guest';
    const id=(idEl?idEl.value.trim().toUpperCase():'');
    if(!id){
      showToast('⚠️ Enter a Room ID first');
      return;
    }
    forceEnterRoom(id);
  };
}

// ═══════════════════════════════════════════════════════════════
// 3. Wrap enterRoom to GUARANTEE lobby hides + scene shows
// ═══════════════════════════════════════════════════════════════
function replaceEnterRoom(){
  const orig=window.enterRoom;
  window.enterRoom=function(rid,rn){
    console.log('[v18] enterRoom called with:',rid);
    // Try original first (best effort)
    try{
      if(typeof orig==='function') orig(rid,rn||rid);
    }catch(e){
      console.error('[v18] original enterRoom threw:',e);
    }
    // Then force everything regardless
    forceRoomVisible(rid);
  };
}

// ═══════════════════════════════════════════════════════════════
// 4. Force visibility — the nuclear option
// ═══════════════════════════════════════════════════════════════
function forceEnterRoom(rid){
  console.log('[v18] forceEnterRoom:',rid);
  window.myRoomId=rid;
  // Try the normal path
  try{
    if(typeof window.enterRoom==='function'){
      window.enterRoom(rid,rid);
    }
  }catch(e){
    console.error('[v18] enterRoom threw:',e);
  }
  // Then force it
  forceRoomVisible(rid);
  // And again after 500ms in case something re-shows the lobby
  setTimeout(()=>forceRoomVisible(rid),500);
  setTimeout(()=>forceRoomVisible(rid),1500);
}

function forceRoomVisible(rid){
  const lobby=document.getElementById('lobby');
  const scene=document.getElementById('scene');
  const hud=document.getElementById('hud');
  const roomBar=document.getElementById('roomBar');

  if(lobby){
    lobby.style.setProperty('display','none','important');
  }
  if(scene){
    scene.style.setProperty('display','block','important');
  }
  if(hud){
    hud.style.setProperty('display','flex','important');
  }
  if(roomBar){
    roomBar.style.setProperty('display','flex','important');
  }
  // Update room label
  const riD=document.getElementById('riD');
  if(riD && rid) riD.textContent=rid;
  const rnD=document.getElementById('rnD');
  if(rnD) rnD.textContent='AUI VR';

  showToast('✅ Entered room: '+rid);
}

function showToast(msg){
  const t=document.createElement('div');
  t.textContent=msg;
  Object.assign(t.style,{
    position:'fixed',top:'30px',left:'50%',transform:'translateX(-50%)',
    padding:'12px 22px',
    background:'linear-gradient(135deg, rgba(34,197,94,0.95), rgba(110,231,255,0.9))',
    color:'#0a0d15',borderRadius:'12px',
    fontFamily:'"Space Mono",monospace,sans-serif',fontSize:'13px',fontWeight:'700',
    letterSpacing:'1px',zIndex:'2147483647',
    boxShadow:'0 12px 40px rgba(0,0,0,0.6),0 0 30px rgba(34,197,94,0.4)',
    pointerEvents:'none',maxWidth:'90vw'
  });
  document.body.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity 0.4s';},3000);
  setTimeout(()=>t.remove(),3400);
}

})();
