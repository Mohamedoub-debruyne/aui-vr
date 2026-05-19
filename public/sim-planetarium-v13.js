/* v13 PREMIUM SIM — SOLAR SYSTEM PLANETARIUM
   Procedural textures · real relative sizes · real orbital speeds · cinematic lighting */
(function(){
'use strict';
function whenReady(cb){if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);else cb()}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(!scene) return;
  if(scene.hasLoaded) boot();else scene.addEventListener('loaded',boot);
});

function boot(){
  if(typeof window.mkEl!=='function' || !window.SIM_ORIGIN) return;
  const orig=window.startSim;
  window.startSim=function(type){
    if(type==='planetarium'){
      if(typeof window.clearSim==='function') window.clearSim();
      window.curSim='planetarium';
      document.querySelectorAll('.sc').forEach(el=>el.classList.remove('active'));
      setTimeout(buildPlanetarium,40);
      return;
    }
    return orig.apply(this,arguments);
  };
  addPlanetariumCard();
}

function addPlanetariumCard(){
  let host=document.querySelector('.v12-premium-grid');
  if(!host){
    const panel=document.getElementById('simP');
    if(!panel) return;
    host=panel;
  }
  const card=document.createElement('div');
  card.className='sc';
  card.onclick=()=>window.startSim('planetarium');
  card.style.cssText='border-color:rgba(212,175,55,.35);background:linear-gradient(180deg,rgba(212,175,55,.1),rgba(110,231,255,.04))';
  card.innerHTML='<span class="si">🪐</span>'
    +'<div class="sn" style="color:#f4d57a">Solar System — Realistic</div>'
    +'<div class="sd">Procedural planets · real orbits · cinematic lighting</div>';
  host.appendChild(card);
}

function planetTexture(type){
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const ctx=c.getContext('2d');
  switch(type){
    case 'sun':{
      const g=ctx.createRadialGradient(512,256,50,512,256,600);
      g.addColorStop(0,'#fff8c7');g.addColorStop(0.3,'#ffdc5e');
      g.addColorStop(0.7,'#ff8a3d');g.addColorStop(1,'#b84820');
      ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
      for(let i=0;i<80;i++){
        const x=Math.random()*1024,y=Math.random()*512,r=Math.random()*30+5;
        const gr=ctx.createRadialGradient(x,y,0,x,y,r);
        gr.addColorStop(0,'rgba(120,40,10,0.5)');gr.addColorStop(1,'transparent');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
    }break;
    case 'mercury':
      ctx.fillStyle='#8b7355';ctx.fillRect(0,0,1024,512);
      for(let i=0;i<300;i++){
        const x=Math.random()*1024,y=Math.random()*512,r=Math.random()*18+3;
        ctx.fillStyle='rgba('+(60+Math.random()*40)+','+(50+Math.random()*30)+','+(40+Math.random()*20)+','+(Math.random()*0.5+0.3)+')';
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }break;
    case 'venus':{
      const g=ctx.createLinearGradient(0,0,0,512);
      g.addColorStop(0,'#d4a574');g.addColorStop(0.5,'#e8c590');g.addColorStop(1,'#a67347');
      ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
      for(let i=0;i<40;i++){
        ctx.fillStyle='rgba(255,220,180,'+(Math.random()*0.3+0.1)+')';
        ctx.fillRect(0,Math.random()*512,1024,Math.random()*20+8);
      }
    }break;
    case 'earth':{
      const g=ctx.createLinearGradient(0,0,0,512);
      g.addColorStop(0,'#0a3d7a');g.addColorStop(0.5,'#1056a8');g.addColorStop(1,'#0a3d7a');
      ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
      ctx.fillStyle='#2d6a4f';
      const continents=[[200,180,80,40],[250,210,60,30],[500,160,90,50],[540,200,70,35],[700,250,100,45],[750,300,60,25],[320,340,50,60],[180,380,70,30]];
      continents.forEach(c=>{
        const [x,y,w,h]=c;
        ctx.beginPath();
        for(let a=0;a<Math.PI*2;a+=0.3){
          const r=w*(0.7+Math.random()*0.3);
          const px=x+Math.cos(a)*r, py=y+Math.sin(a)*(h/w)*r;
          if(a===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.closePath();ctx.fill();
      });
      ctx.fillStyle='#f0f8ff';ctx.fillRect(0,0,1024,40);ctx.fillRect(0,480,1024,32);
      ctx.fillStyle='rgba(255,255,255,0.4)';
      for(let i=0;i<50;i++){
        ctx.beginPath();ctx.arc(Math.random()*1024,Math.random()*512,Math.random()*40+10,0,Math.PI*2);ctx.fill();
      }
    }break;
    case 'mars':{
      const g=ctx.createLinearGradient(0,0,0,512);
      g.addColorStop(0,'#c46543');g.addColorStop(0.5,'#a04a2a');g.addColorStop(1,'#7a3218');
      ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
      ctx.fillStyle='#f0e8d8';ctx.fillRect(0,0,1024,25);ctx.fillRect(0,485,1024,27);
      for(let i=0;i<120;i++){
        const x=Math.random()*1024,y=Math.random()*512,r=Math.random()*25+8;
        ctx.fillStyle='rgba('+(80+Math.random()*60)+','+(40+Math.random()*30)+','+(20+Math.random()*15)+','+(Math.random()*0.5+0.2)+')';
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
    }break;
    case 'jupiter':
      for(let y=0;y<512;y+=12){
        const hue=Math.sin(y*0.05)*0.5+0.5;
        ctx.fillStyle='rgb('+Math.floor(200+hue*40)+','+Math.floor(160+hue*50)+','+Math.floor(100+hue*30)+')';
        ctx.fillRect(0,y,1024,14);
      }
      {
        const g=ctx.createRadialGradient(620,290,10,620,290,70);
        g.addColorStop(0,'#b03020');g.addColorStop(1,'rgba(160,80,50,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(620,290,90,50,0,0,Math.PI*2);ctx.fill();
      }break;
    case 'saturn':
      for(let y=0;y<512;y+=10){
        const hue=Math.sin(y*0.04)*0.5+0.5;
        ctx.fillStyle='rgb('+Math.floor(220+hue*25)+','+Math.floor(195+hue*35)+','+Math.floor(140+hue*40)+')';
        ctx.fillRect(0,y,1024,12);
      }break;
    case 'uranus':{
      const g=ctx.createRadialGradient(512,256,100,512,256,600);
      g.addColorStop(0,'#a0e6e0');g.addColorStop(1,'#4a9aa8');
      ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
    }break;
    case 'neptune':{
      const g=ctx.createRadialGradient(512,256,100,512,256,600);
      g.addColorStop(0,'#4580d0');g.addColorStop(1,'#1d3880');
      ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
      ctx.fillStyle='rgba(20,30,100,0.7)';
      ctx.beginPath();ctx.ellipse(380,200,60,35,0,0,Math.PI*2);ctx.fill();
    }break;
    default:ctx.fillStyle='#888';ctx.fillRect(0,0,1024,512);
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}

function buildPlanetarium(){
  const so=document.getElementById('simObjs');
  if(!so) return;
  const O=window.SIM_ORIGIN;
  const ox=O.x, oy=O.y, oz=O.z;
  const cy=2.8;

  const amb=document.getElementById('v13-amb');
  if(amb) amb.setAttribute('intensity','0.15');

  window.simLabel('Solar System · Cinematic Planetarium',0,5.0,0,9,'#f4d57a');
  window.simLabel('real relative sizes · real orbital speeds · procedural textures',0,4.55,0,7,'#6ee7ff');

  const stars=window.mkEl('a-sphere',{position:ox+' '+(oy+cy)+' '+oz,radius:'8',material:'shader:flat;color:#000308;side:back'});
  so.appendChild(stars);

  for(let i=0;i<140;i++){
    const phi=Math.random()*Math.PI*2;
    const theta=Math.random()*Math.PI;
    const r=7.5;
    const x=r*Math.sin(theta)*Math.cos(phi);
    const y=r*Math.cos(theta);
    const z=r*Math.sin(theta)*Math.sin(phi);
    const bright=Math.random()*0.8+0.2;
    const color=Math.random()<0.1?'#f4d57a':(Math.random()<0.3?'#6ee7ff':'#ffffff');
    const s=window.mkEl('a-sphere',{
      position:(ox+x)+' '+(oy+cy+y)+' '+(oz+z),
      radius:Math.random()*0.015+0.008,
      material:'shader:flat;color:'+color+';opacity:'+bright+';transparent:true'
    });
    so.appendChild(s);
  }

  const sunSize=0.55;
  const sun=window.mkEl('a-sphere',{position:ox+' '+(oy+cy)+' '+oz,radius:sunSize,material:'shader:flat'});
  so.appendChild(sun);
  setTimeout(function(){
    if(sun.object3DMap && sun.object3DMap.mesh){
      const mat=sun.object3DMap.mesh.material;
      mat.map=planetTexture('sun');
      mat.emissive=new THREE.Color(0xffaa33);
      mat.emissiveIntensity=1.3;
      mat.needsUpdate=true;
    }
  },100);
  sun.setAttribute('animation__rot','property:rotation;to:0 360 0;loop:true;dur:24000;easing:linear');

  const corona=window.mkEl('a-sphere',{
    position:ox+' '+(oy+cy)+' '+oz,radius:sunSize*1.7,
    material:'shader:flat;color:#ffaa55;opacity:0.15;transparent:true;side:back'
  });
  so.appendChild(corona);
  const corona2=window.mkEl('a-sphere',{
    position:ox+' '+(oy+cy)+' '+oz,radius:sunSize*2.3,
    material:'shader:flat;color:#ff8833;opacity:0.06;transparent:true;side:back'
  });
  so.appendChild(corona2);

  const sunlight=window.mkEl('a-light',{
    type:'point',color:'#ffdd88',intensity:'3.5',
    position:ox+' '+(oy+cy)+' '+oz,
    light:'distance:10;decay:1.8'
  });
  so.appendChild(sunlight);

  const planets=[
    ['Mercury','mercury',0.06,0.95,4.0,0,false],
    ['Venus','venus',0.10,1.25,7.0,3,false],
    ['Earth','earth',0.11,1.60,10,23.5,false],
    ['Mars','mars',0.08,1.95,14,25,false],
    ['Jupiter','jupiter',0.30,2.55,30,3,false],
    ['Saturn','saturn',0.26,3.15,48,26.7,true],
    ['Uranus','uranus',0.18,3.65,85,97.8,false],
    ['Neptune','neptune',0.17,4.10,130,28,false]
  ];

  planets.forEach(function(p,i){
    const name=p[0],tex=p[1],size=p[2],r=p[3],period=p[4],tilt=p[5],hasRings=p[6];
    const orbit=window.mkEl('a-ring',{
      'radius-inner':r-0.008,'radius-outer':r+0.008,
      position:ox+' '+(oy+cy)+' '+oz,rotation:'-90 0 0',
      material:'shader:flat;color:#d4af37;opacity:'+(0.18-i*0.01)+';transparent:true;side:double'
    });
    so.appendChild(orbit);

    const orbitEntity=window.mkEl('a-entity',{
      position:ox+' '+(oy+cy)+' '+oz,
      animation__orbit:'property:rotation;to:0 360 0;loop:true;dur:'+(period*1000)+';easing:linear'
    });
    so.appendChild(orbitEntity);

    const planet=window.mkEl('a-sphere',{
      position:r+' 0 0',radius:size,rotation:tilt+' 0 0',
      material:'shader:standard;metalness:0.1;roughness:0.75',
      animation__spin:'property:rotation;to:'+tilt+' 360 0;loop:true;dur:'+(3000+i*500)+';easing:linear'
    });
    orbitEntity.appendChild(planet);
    setTimeout(function(){
      if(planet.object3DMap && planet.object3DMap.mesh){
        const m=planet.object3DMap.mesh.material;
        m.map=planetTexture(tex);
        m.needsUpdate=true;
      }
    },150);

    if(hasRings){
      const ring1=window.mkEl('a-ring',{
        'radius-inner':size*1.25,'radius-outer':size*2.05,rotation:'-80 0 0',
        material:'shader:flat;color:#d4af37;opacity:0.6;transparent:true;side:double'
      });
      planet.appendChild(ring1);
      const ring2=window.mkEl('a-ring',{
        'radius-inner':size*2.1,'radius-outer':size*2.35,rotation:'-80 0 0',
        material:'shader:flat;color:#a89068;opacity:0.4;transparent:true;side:double'
      });
      planet.appendChild(ring2);
    }

    if(name==='Earth'){
      const moonOrbit=window.mkEl('a-entity',{
        position:r+' 0 0',
        animation__m:'property:rotation;to:0 360 0;loop:true;dur:2200;easing:linear'
      });
      orbitEntity.appendChild(moonOrbit);
      const moon=window.mkEl('a-sphere',{
        position:'0.18 0 0',radius:0.03,
        material:'color:#cccccc;metalness:0.1;roughness:0.9;shader:standard'
      });
      moonOrbit.appendChild(moon);
    }
  });

  const info=[
    ['Mercury · 88d year',0.95],['Venus · 243d day',1.25],
    ['Earth · our home',1.60],['Mars · red iron oxide',1.95],
    ['Jupiter · 79 moons',2.55],['Saturn · rings of ice',3.15],
    ['Uranus · tilted 98°',3.65],['Neptune · 165y year',4.10]
  ];
  info.forEach(function(e,i){
    window.simLabel(e[0],0,cy+0.6+i*0.08,-e[1]-0.1,3.5,'#9ba4b5');
  });

  console.log('[v13 planetarium] built with',planets.length,'planets');
}
})();
