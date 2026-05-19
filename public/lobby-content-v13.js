/* v13 LOBBY CONTENT ENHANCER — adds tagline, stats, feature pills */
(function(){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',inject);
  else inject();
  function inject(){
    const logo=document.querySelector('#lobby .logo');
    if(!logo) return;
    if(logo.querySelector('.logo-tagline')) return;
    const tag=document.createElement('div');
    tag.className='logo-tagline';
    tag.innerHTML='Walk inside a neural network.<br>Hold a qubit in your hand.<br>Learn where <em>knowledge becomes space.</em>';
    logo.appendChild(tag);
    const stats=document.createElement('div');
    stats.className='logo-stats';
    stats.innerHTML='<div class="st"><div class="st-n">57</div><div class="st-l">Simulations</div></div>'
      +'<div class="st"><div class="st-n">13</div><div class="st-l">Exploded</div></div>'
      +'<div class="st"><div class="st-n">10</div><div class="st-l">Per Room</div></div>';
    logo.appendChild(stats);
    const feats=document.createElement('div');
    feats.className='logo-features';
    feats.innerHTML='<div class="fp"><b>VR</b>Quest 3S</div>'
      +'<div class="fp"><b>MR</b>Passthrough</div>'
      +'<div class="fp"><b>AI</b>Llama 3.3 70B</div>'
      +'<div class="fp"><b>✋</b>Hand Tracking</div>'
      +'<div class="fp"><b>🎙️</b>Voice Tutor</div>'
      +'<div class="fp"><b>90</b>fps Target</div>';
    logo.appendChild(feats);
  }
})();
