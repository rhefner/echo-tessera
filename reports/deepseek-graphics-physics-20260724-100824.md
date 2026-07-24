## Implementation Pass: Procedural Characters + Collision Physics

### Feature List:
1. **Procedural enemy character** (low-poly humanoid from shared geometries)
2. **Player collision** (sphere vs terrain/obstacles)
3. **Simple physics** (velocity-based movement with friction)
4. **Procedural texture** for characters (canvas-based)
5. **Improved skybox** (gradient with procedural clouds)

### Code to Add/Replace:

```javascript
// === PROCEDURAL CHARACTER TEXTURE ===
function makeCharacterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  
  // Body gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, '#2a4a7a');
  grad.addColorStop(0.5, '#4a7aaa');
  grad.addColorStop(1, '#1a3a5a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  
  // Circuit patterns
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const x = 8 + Math.random() * 48;
    const y = 8 + Math.random() * 48;
    ctx.beginPath();
    ctx.arc(x, y, 4 + Math.random() * 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  
  // Glow dots
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = `rgba(103, 232, 249, ${0.3 + Math.random() * 0.5})`;
    ctx.beginPath();
    ctx.arc(8 + Math.random() * 48, 8 + Math.random() * 48, 1 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const characterTexture = makeCharacterTexture();

// === ENEMY CHARACTER MESH ===
function makeEnemyCharacter() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    map: characterTexture,
    roughness: 0.6,
    metalness: 0.3,
    emissive: new THREE.Color(0x67e8f9),
    emissiveIntensity: 0.15
  });
  
  // Body (cylinder)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 1.4, 8), material);
  body.position.y = 0.7;
  group.add(body);
  
  // Head (sphere)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), material);
  head.position.y = 1.6;
  group.add(head);
  
  // Arms (cylinders)
  const armMat = material.clone();
  armMat.emissiveIntensity = 0.3;
  for (let side = -1; side <= 1; side += 2) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.8, 6), armMat);
    arm.position.set(side * 0.7, 0.9, 0);
    arm.rotation.z = side * 0.3;
    group.add(arm);
  }
  
  // Legs
  for (let side = -1; side <= 1; side += 2) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.6, 6), material);
    leg.position.set(side * 0.25, 0.3, 0);
    group.add(leg);
  }
  
  // Glow aura (points)
  const glowPos = [], glowCol = [], glowSize = [], glowOpa = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    glowPos.push(Math.cos(angle) * 0.8, 0.7 + Math.sin(angle * 2) * 0.3, Math.sin(angle) * 0.8);
    glowCol.push(0.4, 0.9, 1.0);
    glowSize.push(2.5);
    glowOpa.push(0.4);
  }
  group.add(makePoints(glowPos, glowCol, glowSize, glowOpa, glowMaterial));
  
  group.scale.set(0.8, 0.8, 0.8);
  return group;
}

// === REPLACE makeEnemy to use character mesh ===
function makeEnemy(x, z, opts = {}) {
  const group = makeEnemyCharacter();
  group.position.set(x, terrainHeight(x, z) + 2.3, z);
  scene.add(group);
  
  const e = {
    pos: new THREE.Vector3(x, terrainHeight(x, z) + 2.3, z),
    vel: new THREE.Vector3(),
    object: group,
    hp: opts.hp || 80,
    speed: opts.speed || 2.8,
    humPhase: Math.random() * Math.PI * 2,
    tutorial: opts.tutorial || false,
    radius: 0.6
  };
  return e;
}

// === PLAYER COLLISION SYSTEM ===
const playerRadius = 0.5;
const playerHeight = 1.8;

function checkPlayerCollision(newPos) {
  // Terrain collision
  const groundY = terrainHeight(newPos.x, newPos.z) + 2.4;
  if (newPos.y < groundY) {
    newPos.y = groundY;
    player.vel.y = 0;
  }
  
  // Enemy collision (push enemies away)
  for (const e of enemies) {
    const dx = newPos.x - e.pos.x;
    const dz = newPos.z - e.pos.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    const minDist = playerRadius + e.radius;
    
    if (dist < minDist && dist > 0.01) {
      const overlap = minDist - dist;
      const nx = dx / dist;
      const nz = dz / dist;
      
      // Push player back
      newPos.x += nx * overlap * 0.5;
      newPos.z += nz * overlap * 0.5;
      
      // Push enemy back
      e.pos.x -= nx * overlap * 0.5;
      e.pos.z -= nz * overlap * 0.5;
      
      // Apply damage to player on contact
      if (!player.invulnerable) {
        player.hp -= 10;
        player.invulnerable = true;
        setTimeout(() => { player.invulnerable = false; }, 500);
        spawnPulse(player.pos, 0xff4444, 30);
      }
    }
  }
  
  return newPos;
}

// === UPDATE PLAYER WITH COLLISION ===
function updatePlayer(dt) {
  const fwd = new THREE.Vector3(Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, Math.sin(player.yaw));
  const wish = new THREE.Vector3();
  
  if (keys.has('KeyW')) wish.add(fwd);
  if (keys.has('KeyS')) wish.sub(fwd);
  if (keys.has('KeyD')) wish.add(right);
  if (keys.has('KeyA')) wish.sub(right);
  
  if (isMobile && touch.move.id !== null) {
    smoothMove.x += (touch.move.x - smoothMove.x) * 0.30;
    smoothMove.y += (touch.move.y - smoothMove.y) * 0.30;
    wish.addScaledVector(fwd, -smoothMove.y);
    wish.addScaledVector(right, smoothMove.x);
  }
  
  if (wish.lengthSq()) {
    wish.normalize().multiplyScalar(
      (keys.has('ShiftLeft') || (isMobile && Math.hypot(smoothMove.x, smoothMove.y) > .82)) ? 22 : 13
    );
  }
  
  // Physics: acceleration + friction
  const friction = 0.85;
  player.vel.x = player.vel.x * friction + wish.x * (1 - friction);
  player.vel.z = player.vel.z * friction + wish.z * (1 - friction);
  player.vel.y -= 28 * dt;
  
  const newPos = player.pos.clone().addScaledVector(player.vel, dt);
  player.pos.copy(checkPlayerCollision(newPos));
  
  camera.position.copy(player.pos).add(new THREE.Vector3(0, 0.65, 0));
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
}

// === IMPROVED SKYBOX WITH CLOUDS ===
function makeSky() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Gradient sky
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0.00, '#050816');
  g.addColorStop(0.20, '#0b2a4a');
  g.addColorStop(0.45, '#256d85');
  g.addColorStop
