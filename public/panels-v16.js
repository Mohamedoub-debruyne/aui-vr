/* ════════════════════════════════════════════════════════════════
   v16 PANEL HELPER
   Ensures every panel has:
     • A visible close (✕) button
     • Proper structure so content scrolls inside
     • Sim panel opens automatically after room entry
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(!scene) return;
  if(scene.hasLoaded) init();
  else scene.addEventListener('loaded',init);
});

function init(){
  ensureCloseButtons();
  hookEnterRoom();
  addFloatingOpenSimsButton();
}

// ─── Add close (✕) buttons to every panel that doesn't have one
function ensureCloseButtons(){
  const panels=['simP','aiP','chatP','usersP','emojiP','analyticsP','annotP','slideP'];
  panels.forEach(id=>{
    const p=document.getElementById(id);
    if(!p) return;
    // Look for existing close
    let hdr=p.querySelector('.phdr');
    // simP might not have a phdr — inject one
    if(!hdr && id==='simP'){
      hdr=document.createElement('div');
      hdr.className='phdr';
      hdr.innerHTML='<span>🔬 Simulations</span><button class="x" onclick="window.tog(\''+id+'\')">✕</button>';
      p.insertBefore(hdr,p.firstChild);
      // hide the CSS pseudo-title since we now have a real header
      p.classList.add('v16-has-header');
    }
    // aiP too
    if(!hdr && id==='aiP'){
      hdr=document.createElement('div');
      hdr.className='phdr';
      hdr.innerHTML='<span>📚 AI Tutor</span><button class="x" onclick="window.tog(\''+id+'\')">✕</button>';
      p.insertBefore(hdr,p.firstChild);
      p.classList.add('v16-has-header');
    }
    // If phdr exists but has no close, add one
    if(hdr && !hdr.querySelector('.x')){
      const x=document.createElement('button');
      x.className='x';x.textContent='✕';
      x.onclick=function(){window.tog(id);};
      hdr.appendChild(x);
    }
  });

  // Hide the CSS pseudo-element title if we added a real header
  const s=document.createElement('style');
  s.textContent='#simP.v16-has-header::before, #aiP.v16-has-header::before{display:none !important}';
  document.head.appendChild(s);
}

// ─── Hook enterRoom so sim panel auto-opens
function hookEnterRoom(){
  const orig=window.enterRoom;
  if(typeof orig!=='function'){
    setTimeout(hookEnterRoom,300);
    return;
  }
  window.enterRoom=function(){
    const r=orig.apply(this,arguments);
    // Auto-open sim panel after a short delay
    setTimeout(function(){
      const simP=document.getElementById('simP');
      if(simP && (simP.style.display==='none' || !simP.style.display)){
        if(typeof window.tog==='function') window.tog('simP');
      }
    },1500);
    return r;
  };
}

// ─── Add a big floating "Open Sims" button just in case panels get lost
function addFloatingOpenSimsButton(){
  // Wait until user enters room
  window.addEventListener('load',function(){
    setInterval(function(){
      const hud=document.getElementById('hud');
      if(!hud || hud.style.display==='none' || !hud.style.display) return;
      // Hud visible = in room
      if(document.getElementById('v16-openall')) return;

      const wrap=document.createElement('div');
      wrap.id='v16-openall';
      Object.assign(wrap.style,{
        position:'fixed',top:'50%',left:'50%',transform:'translate(-50%,-50%)',
        zIndex:'9700',display:'none',gap:'12px',
        padding:'24px 28px',
        background:'linear-gradient(180deg,rgba(10,15,28,0.96),rgba(5,7,13,0.98))',
        border:'1px solid rgba(212,175,55,0.5)',borderRadius:'20px',
        boxShadow:'0 30px 80px rgba(0,0,0,0.7),0 0 60px rgba(212,175,55,0.2)',
        flexDirection:'column',alignItems:'center'
      });
      wrap.innerHTML=`
        <div style="color:#f4d57a;font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;font-weight:500;margin-bottom:4px">Quick Access</div>
        <div style="color:#9ba4b5;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:1.8px;text-transform:uppercase;margin-bottom:14px">Can't find a panel? Open it here</div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:300px">
          <button onclick="window.tog('simP');document.getElementById('v16-openall').style.display='none'" style="padding:12px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.4);border-radius:12px;color:#f4d57a;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:1px;cursor:pointer;transition:all 0.2s">🔬 Sims</button>
          <button onclick="window.tog('aiP');document.getElementById('v16-openall').style.display='none'" style="padding:12px;background:rgba(110,231,255,0.15);border:1px solid rgba(110,231,255,0.4);border-radius:12px;color:#6ee7ff;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:1px;cursor:pointer;transition:all 0.2s">📚 Tutor</button>
          <button onclick="window.tog('slideP');document.getElementById('v16-openall').style.display='none'" style="padding:12px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.4);border-radius:12px;color:#f4d57a;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:1px;cursor:pointer;transition:all 0.2s">📊 Slides</button>
          <button onclick="window.tog('chatP');document.getElementById('v16-openall').style.display='none'" style="padding:12px;background:rgba(167,139,250,0.15);border:1px solid rgba(167,139,250,0.4);border-radius:12px;color:#a78bfa;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:1px;cursor:pointer;transition:all 0.2s">💬 Chat</button>
          <button onclick="window.tog('usersP');document.getElementById('v16-openall').style.display='none'" style="padding:12px;background:rgba(110,231,255,0.15);border:1px solid rgba(110,231,255,0.4);border-radius:12px;color:#6ee7ff;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:1px;cursor:pointer;transition:all 0.2s">👥 Users</button>
          <button onclick="window.tog('analyticsP');document.getElementById('v16-openall').style.display='none'" style="padding:12px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.4);border-radius:12px;color:#f4d57a;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:1px;cursor:pointer;transition:all 0.2s">📊 Stats</button>
        </div>
        <button onclick="document.getElementById('v16-openall').style.display='none'" style="margin-top:12px;padding:8px 20px;background:transparent;border:1px solid rgba(255,255,255,0.15);border-radius:10px;color:#9ba4b5;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:1px;cursor:pointer">Close</button>
      `;
      document.body.appendChild(wrap);

      // Trigger key: press "?" or click the help chip
      document.addEventListener('keydown',function(e){
        if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA') return;
        if(e.key==='?' || e.key==='/'){
          wrap.style.display=wrap.style.display==='flex'?'none':'flex';
        }
      });

      // Override the ? chip from v15
      const helpChip=document.getElementById('v15-help-chip');
      if(helpChip){
        helpChip.onclick=function(){
          wrap.style.display=wrap.style.display==='flex'?'none':'flex';
        };
        helpChip.title='Quick panel access (press ?)';
      }
    },800);
  });
}

})();
