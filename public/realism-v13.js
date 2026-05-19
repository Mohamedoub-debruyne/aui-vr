/* v13 REALISM PASS — PBR materials, ACES tone mapping, cinematic lighting */
(function(){
'use strict';
function whenReady(cb){if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);else cb()}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(!scene) return;
  if(scene.hasLoaded) boot();else scene.addEventListener('loaded',boot);
});

function boot(){
  if(window.V14_REALISM===false){
    console.log('[v13 realism] %cSKIPPED (FAST mode — toggle in HUD)','color:#e76f51');
    // Still add light ambient so scene isn't black
    const scene=document.getElementById('scene');
    if(scene && !document.querySelector('a-light[type="ambient"]')){
      const amb=document.createElement('a-light');
      amb.setAttribute('type','ambient');
      amb.setAttribute('color','#ffffff');
      amb.setAttribute('intensity','0.7');
      scene.appendChild(amb);
    }
    return;
  }
  upgradeRenderer();upgradeLighting();addFog();upgradeGroundAndSky();upgradeMaterials();
  console.log('[v13 realism] %cCinematic pass applied','color:#f4d57a;font-weight:bold');
}

function upgradeRenderer(){
  const scene=document.getElementById('scene');
  const renderer=scene.renderer;
  if(!renderer){console.warn('[v13] no renderer yet');return}
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  if('useLegacyLights' in renderer) renderer.useLegacyLights=false;
  if('physicallyCorrectLights' in renderer) renderer.physicallyCorrectLights=true;
}

function upgradeLighting(){
  const scene=document.getElementById('scene');
  document.querySelectorAll('a-light').forEach(l=>{
    const type=l.getAttribute('type');
    if(type==='ambient') l.setAttribute('intensity','0.25');
    else l.setAttribute('intensity','0.4');
  });
  if(!document.getElementById('v13-sun')){
    const sun=document.createElement('a-light');
    sun.id='v13-sun';
    sun.setAttribute('type','directional');
    sun.setAttribute('color','#fff4e0');
    sun.setAttribute('intensity','2.2');
    sun.setAttribute('position','-5 10 6');
    sun.setAttribute('light','castShadow:true;shadowMapWidth:2048;shadowMapHeight:2048;shadowCameraLeft:-15;shadowCameraRight:15;shadowCameraTop:15;shadowCameraBottom:-15;shadowBias:-0.0005');
    scene.appendChild(sun);
    const fill=document.createElement('a-light');
    fill.id='v13-fill';fill.setAttribute('type','directional');
    fill.setAttribute('color','#a0c4ff');fill.setAttribute('intensity','0.6');
    fill.setAttribute('position','5 6 -4');scene.appendChild(fill);
    const rim=document.createElement('a-light');
    rim.id='v13-rim';rim.setAttribute('type','point');
    rim.setAttribute('color','#d4af37');rim.setAttribute('intensity','1.2');
    rim.setAttribute('position','-6 2.5 -5');
    rim.setAttribute('light','distance:12;decay:2');scene.appendChild(rim);
    const amb=document.createElement('a-light');
    amb.id='v13-amb';amb.setAttribute('type','ambient');
    amb.setAttribute('color','#4060a0');amb.setAttribute('intensity','0.35');
    scene.appendChild(amb);
  }
}

function addFog(){
  const scene=document.getElementById('scene');
  const threeScene=scene.object3D;
  if(!threeScene.fog) threeScene.fog=new THREE.FogExp2(0x0a0f1c, 0.018);
}

function upgradeGroundAndSky(){
  const floor=document.querySelector('a-plane[rotation="-90 0 0"]');
  if(floor){
    floor.setAttribute('material','color:#0a1020;metalness:0.5;roughness:0.45;shader:standard');
    floor.setAttribute('shadow','receive:true');
  }
  const sky=document.querySelector('a-sky');
  if(sky){
    const c=document.createElement('canvas');
    c.width=1024;c.height=512;
    const ctx=c.getContext('2d');
    const g=ctx.createLinearGradient(0,0,0,512);
    g.addColorStop(0,'#0a0f1c');g.addColorStop(0.55,'#1a2540');
    g.addColorStop(0.85,'#4a3a2c');g.addColorStop(1,'#2a1f18');
    ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
    ctx.fillStyle='#ffffff';
    for(let i=0;i<280;i++){
      const x=Math.random()*1024, y=Math.random()*300;
      const size=Math.random()*1.3+0.3;
      ctx.globalAlpha=Math.random()*0.8+0.2;
      ctx.fillRect(x,y,size,size);
    }
    ctx.fillStyle='#f4d57a';
    for(let i=0;i<30;i++){
      ctx.globalAlpha=Math.random()*0.7+0.3;
      ctx.fillRect(Math.random()*1024,Math.random()*250,1.5,1.5);
    }
    ctx.globalAlpha=1;
    const tex=new THREE.CanvasTexture(c);
    tex.mapping=THREE.EquirectangularReflectionMapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    try{
      if(sky.object3DMap && sky.object3DMap.mesh){
        sky.object3DMap.mesh.material.map=tex;
        sky.object3DMap.mesh.material.needsUpdate=true;
      }
      const scene=document.getElementById('scene').object3D;
      scene.environment=tex;
    }catch(e){console.warn('[v13] sky upgrade failed',e)}
  }
}

function upgradeMaterials(){
  const seen=new WeakSet();
  function pass(){
    const root=document.getElementById('scene').object3D;
    root.traverse(obj=>{
      if(!obj.isMesh || seen.has(obj)) return;
      const m=obj.material;
      if(!m) return;
      if(m.isMeshStandardMaterial){
        if(m.metalness===undefined || m.metalness===0){
          const c=m.color;
          const lum=0.3*c.r+0.59*c.g+0.11*c.b;
          m.metalness=lum<0.3?0.45:0.15;
          m.roughness=lum<0.3?0.4:0.6;
          m.needsUpdate=true;
        }
      }
      seen.add(obj);
    });
  }
  setTimeout(pass,500);
  setInterval(pass,3000);
}
})();
