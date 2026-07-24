## Targeted Patch Plan: Mobile Game Feel

### 1. Sky Gradient Dome (replace star field)
**Location:** After line 435 (star field creation)
**Change:** Replace star field with a gradient sky dome using a simple MeshBasicMaterial with CanvasTexture

```javascript
// Replace lines 433-435 with:
// Sky dome - gradient from dark blue to light cyan
const skyCanvas = document.createElement('canvas');
skyCanvas.width = 2; skyCanvas.height = 256;
const ctx = skyCanvas.getContext('2d');
const gradient = ctx.createLinearGradient(0, 0, 0, 256);
gradient.addColorStop(0, '#0a1628');    // dark space
gradient.addColorStop(0.3, '#1a3a5c');  // deep blue
gradient.addColorStop(0.6, '#4a8ab5');  // mid blue
gradient.addColorStop(0.85, '#87ceeb'); // light sky
gradient.addColorStop(1, '#b0e0ff');    // horizon
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 2, 256);
const skyTexture = new THREE.CanvasTexture(skyCanvas);
const skyGeo = new THREE.SphereGeometry(500, 16, 12);
const skyMat = new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide });
const skyDome = new THREE.Mesh(skyGeo, skyMat);
scene.add(skyDome);
```

### 2. Terrain Color Improvement
**Location:** Line 204
**Change:** Replace solid cyan with earth-toned gradient

```javascript
// Replace line 204 with:
const terrainMeshMaterial = new THREE.MeshBasicMaterial({ 
  color: 0x4a7c59, // muted green
  transparent: true, 
  opacity: isMobile ? 0.85 : 0.65, 
  side: THREE.DoubleSide, 
  wireframe: false 
});
```

### 3. Visible Props/Cover (simple boxes)
**Location:** After line 288 (end of generateChunk)
**Add:** Simple cover objects using MeshBasicMaterial

```javascript
// Add after line 288, before return:
// Simple cover props - low poly boxes
const propCount = isMobile ? 2 : 4;
for (let p = 0; p < propCount; p++) {
  const px = cx * CHUNK + (hash32(seed, p, 50) - 0.5) * CHUNK * 0.7;
  const pz = cz * CHUNK + (hash32(seed, p, 51) - 0.5) * CHUNK * 0.7;
  const ph = terrainHeight(px, pz);
  const boxGeo = new THREE.BoxGeometry(1.5, 2.5, 1.5);
  const boxMat = new THREE.MeshBasicMaterial({ 
    color: new THREE.Color().setHSL(0.08 + hash32(seed, p, 52) * 0.05, 0.3, 0.35),
    transparent: true,
    opacity: 0.8
  });
  const box = new THREE.Mesh(boxGeo, boxMat);
  box.position.set(px, ph + 1.25, pz);
  box.rotation.y = hash32(seed, p, 53) * Math.PI * 2;
  group.add(box);
}
```

### 4. Guaranteed First Enemy in Front
**Location:** Line 506 (after spawnEnemies())
**Add:** Force spawn one enemy directly in front

```javascript
// After line 506, add:
// Guarantee first enemy visible in front
const frontDir = new THREE.Vector3(Math.sin(player.yaw), 0, -Math.cos(player.yaw));
const frontPos = player.pos.clone().add(frontDir.multiplyScalar(25));
const frontEnemy = makeEnemy(frontPos.x, frontPos.z);
frontEnemy.hp = 150; // tougher tutorial enemy
enemies.push(frontEnemy);
```

### 5. Enemy Silhouette/Marker (health bar + arrow)
**Location:** After line 420 (end of makeEnemy)
**Add:** Return additional visual elements

```javascript
// Modify makeEnemy to return health bar and marker
// Replace return line 420 with:
const marker = document.createElement('div');
marker.style.cssText = 'position:fixed;width:8px;height:8px;background:#ff4444;border-radius:50%;pointer-events:none;z-index:100;';
document.body.appendChild(marker);

const healthBar = document.createElement('div');
healthBar.style.cssText = 'position:fixed;width:40px;height:4px;background:#333;pointer-events:none;z-index:100;';
const healthFill = document.createElement('div');
healthFill.style.cssText = 'height:100%;background:#ff4444;width:100%;';
healthBar.appendChild(healthFill);
document.body.appendChild(healthBar);

return { 
  object: points, 
  pos: base, 
  hp: 100, 
  radius: 2.8, 
  speed: 5 + Math.random() * 2,
  marker: marker,
  healthBar: healthBar,
  healthFill: healthFill
};
```

### 6. Radar/Direction Cues (HUD overlay)
**Location:** After line 506 (after spawnEnemies)
**Add:** Radar canvas overlay

```javascript
// Add radar canvas
const radarCanvas = document.createElement('canvas');
radarCanvas.width = 80; radarCanvas.height = 80;
radarCanvas.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:100;border-radius:50%;border:2px solid rgba(255,255,255,0.3);';
document.body.appendChild(radarCanvas);
const radarCtx = radarCanvas.getContext('2d');

// Add to frame loop (after line 492)
// Draw radar
radarCtx.clearRect(0, 0, 80, 80);
radarCtx.fillStyle = 'rgba(0,0,0,0.5)';
radarCtx.beginPath();
radarCtx.arc(40, 40, 38, 0, Math.PI * 2);
radarCtx.fill();

// Player dot
radarCtx.fillStyle = '#00ff00';
radarCtx.beginPath();
radarCtx.arc(40, 40, 3, 0, Math.PI * 2);
radarCtx.fill();

// Enemy dots
for (const e of enemies) {
  const dx = e.pos.x - player.pos.x;
  const dz = e.pos
