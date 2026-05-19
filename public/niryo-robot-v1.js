/* ═══ NIRYO ONE ROBOT DISPLAY — v1 ═══
   Handles model loading, scaling, animation, and info overlay
   for the Niryo One 6-axis robotic arm display in the VR room.
*/

(function(){
  'use strict';

  // Wait for scene to load
  const scene = document.getElementById('scene');
  if(!scene) return;

  function initNiryoDisplay(){
    const robotEl = document.getElementById('niryo-glb');
    if(!robotEl) return;

    // Handle model loaded — auto-scale to fit pedestal
    robotEl.addEventListener('model-loaded', function(e){
      console.log('[Niryo] Robot model loaded successfully');
      const mesh = robotEl.getObject3D('mesh');
      if(!mesh) return;

      // Compute bounding box to auto-scale
      const box = new THREE.Box3().setFromObject(mesh);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      
      // Target height ~1.5m on pedestal
      const targetHeight = 1.5;
      const scaleFactor = targetHeight / maxDim;
      
      robotEl.setAttribute('scale', `${scaleFactor} ${scaleFactor} ${scaleFactor}`);
      
      // Center model on pedestal
      const center = box.getCenter(new THREE.Vector3());
      robotEl.setAttribute('position', {
        x: -center.x * scaleFactor,
        y: 0.52 - (box.min.y * scaleFactor),
        z: -center.z * scaleFactor
      });

      // Apply metallic material override for visual quality
      mesh.traverse(function(child){
        if(child.isMesh && child.material){
          const mat = child.material;
          if(Array.isArray(mat)){
            mat.forEach(m => {
              m.metalness = 0.6;
              m.roughness = 0.35;
              m.needsUpdate = true;
            });
          } else {
            mat.metalness = 0.6;
            mat.roughness = 0.35;
            mat.needsUpdate = true;
          }
        }
      });

      console.log(`[Niryo] Auto-scaled: ${scaleFactor.toFixed(2)}x, size: ${size.x.toFixed(3)} x ${size.y.toFixed(3)} x ${size.z.toFixed(3)}`);
    });

    // Handle model error
    robotEl.addEventListener('model-error', function(e){
      console.warn('[Niryo] Failed to load robot GLB:', e.detail);
      // Show fallback placeholder
      const parent = document.getElementById('niryo-robot-display');
      if(!parent) return;

      // Create a primitive robot arm as fallback
      const fallback = document.createElement('a-entity');
      fallback.setAttribute('position', '0 0.52 0');
      
      // Base
      const base = document.createElement('a-cylinder');
      base.setAttribute('radius', '0.3');
      base.setAttribute('height', '0.15');
      base.setAttribute('material', 'color:#333;metalness:0.8;roughness:0.2');
      fallback.appendChild(base);

      // Joint 1
      const j1 = document.createElement('a-cylinder');
      j1.setAttribute('position', '0 0.25 0');
      j1.setAttribute('radius', '0.08');
      j1.setAttribute('height', '0.4');
      j1.setAttribute('material', 'color:#22d3ee;metalness:0.7;roughness:0.3');
      fallback.appendChild(j1);

      // Joint 2
      const j2 = document.createElement('a-cylinder');
      j2.setAttribute('position', '0.15 0.55 0');
      j2.setAttribute('radius', '0.06');
      j2.setAttribute('height', '0.35');
      j2.setAttribute('rotation', '0 0 -30');
      j2.setAttribute('material', 'color:#a78bfa;metalness:0.7;roughness:0.3');
      fallback.appendChild(j2);

      // Joint 3
      const j3 = document.createElement('a-cylinder');
      j3.setAttribute('position', '0.35 0.8 0');
      j3.setAttribute('radius', '0.05');
      j3.setAttribute('height', '0.3');
      j3.setAttribute('rotation', '0 0 15');
      j3.setAttribute('material', 'color:#22d3ee;metalness:0.7;roughness:0.3');
      fallback.appendChild(j3);

      // Gripper
      const grip = document.createElement('a-box');
      grip.setAttribute('position', '0.35 1.0 0');
      grip.setAttribute('width', '0.12');
      grip.setAttribute('height', '0.08');
      grip.setAttribute('depth', '0.06');
      grip.setAttribute('material', 'color:#4ade80;metalness:0.6;roughness:0.3');
      fallback.appendChild(grip);

      fallback.setAttribute('animation', 'property:rotation;to:0 360 0;dur:20000;easing:linear;loop:true');
      parent.appendChild(fallback);
      
      // Remove broken glb entity
      robotEl.parentNode.removeChild(robotEl);
      console.log('[Niryo] Fallback primitive robot arm created');
    });
  }

  // Init when scene is ready
  if(scene.hasLoaded){
    initNiryoDisplay();
  } else {
    scene.addEventListener('loaded', initNiryoDisplay);
  }

  // Add robot info to the sim panel if it exists
  function addRobotToSimPanel(){
    const simP = document.getElementById('simP');
    if(!simP) return;

    // Check if already added
    if(document.getElementById('niryo-sim-card')) return;

    // Find the engineering category or create entry
    const card = document.createElement('div');
    card.id = 'niryo-sim-card';
    card.className = 'sc';
    card.style.borderColor = 'rgba(34,211,238,0.3)';
    card.style.background = 'rgba(34,211,238,0.06)';
    card.innerHTML = `
      <span class="si">🤖</span>
      <div class="sn" style="color:#22d3ee">Niryo One Robot</div>
      <div class="sd">6-axis robotic arm — GLB model on display pedestal</div>
    `;
    card.onclick = function(){
      // Teleport camera near the robot
      const rig = document.getElementById('rig');
      if(rig){
        rig.setAttribute('position', '6 0 -3.5');
        const cam = document.getElementById('cam');
        if(cam) cam.setAttribute('look-controls', 'enabled:true');
      }
      if(typeof toast === 'function') toast('📍 Moved to Niryo Robot display');
    };

    // Insert at top of sim panel content
    const firstChild = simP.querySelector('.sc') || simP.firstChild;
    if(firstChild){
      simP.insertBefore(card, firstChild);
    } else {
      simP.appendChild(card);
    }
  }

  // Try adding to sim panel after a short delay
  setTimeout(addRobotToSimPanel, 2000);
  
})();
