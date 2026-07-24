## Implementation Plan

### 1. Pulse Lifetime Array (Replace setTimeout)

**Current Problem:** `spawnPulse` uses `setTimeout` for cleanup, causing memory leaks on rapid fire.

**Changes:**
- Add pulse array: `const pulses = [];`
- In `spawnPulse`, push `{ points, createdAt: performance.now(), duration: 220 }` instead of setTimeout
- In game loop, iterate pulses backwards, remove when `performance.now() - p.createdAt > p.duration`, dispose geometry

**Pitfall:** Must call `scene.remove(p.points)` AND `p.points.geometry.dispose()` to prevent GPU memory leak.

### 2. Point-Based Bullets / Shared Geometry

**Current Problem:** New SphereGeometry per bullet = GC pressure.

**Changes:**
- Create shared geometry: `const bulletGeom = new THREE.SphereGeometry(0.12, 6, 4);` (lower poly for mobile)
- Use `bulletGeom` for all bullets
- Add `bulletMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 })` shared
- Bullet struct: `{ mesh, dir, life, hit }` — mesh uses shared geom+mat

**Pitfall:** Don't call `dispose()` on shared geometry. Only remove from scene.

### 3. Death Overlay / High Score

**Changes:**
- Add `let highScore = parseInt(localStorage.getItem('gss_high') || '0');`
- Show high score in HUD: add `<div class="row"><span>best</span><span id="high">0</span></div>`
- On player death (`health <= 0`):
  - Show death overlay: `document.getElementById('deathOverlay').style.display = 'flex'`
  - Update high score if beaten, save to localStorage
  - Add "Tap to restart" button
- Add CSS for death overlay (fixed, fullscreen, dark bg, white text, z-index 999)

**Pitfall:** Must stop game loop or set `gameOver = true` to prevent further updates. Reset player state on restart.

### 4. Procedural WebAudio

**Changes:**
- Create AudioContext: `const audioCtx = new (window.AudioContext || window.webkitAudioContext)();`
- Fire sound: `function playFireSound() { ... }` — create OscillatorNode (sawtooth, 800Hz→200Hz over 80ms), gain envelope, connect to destination
- Hit sound: shorter burst, higher pitch (1200Hz→400Hz, 60ms)
- Death sound: low rumble (100Hz→30Hz, 300ms)
- On mobile, resume AudioContext on first user interaction

**Pitfall:** AudioContext must be resumed after user gesture on mobile. Use `audioCtx.resume()` in touchstart handler.

### 5. Touch Smoothing

**Current Problem:** Raw touch delta causes jittery camera.

**Changes:**
- Add `touch.look.smoothX = 0, touch.look.smoothY = 0`
- In touchmove, apply exponential smoothing: `touch.look.smoothX += (rawDeltaX - touch.look.smoothX) * 0.3`
- Use smoothed values for camera rotation
- Add dead zone: ignore deltas < 2px

**Pitfall:** Must reset smooth values on touchend to prevent drift.

---

## Exact Code Changes (Minimal)

### Pulse Array (replace setTimeout in spawnPulse)
```js
// Add at top with other arrays
const pulses = [];

// In spawnPulse, replace setTimeout with:
pulses.push({ points: pts, createdAt: performance.now(), duration: 220 });

// In game loop (animate function):
for (let i = pulses.length - 1; i >= 0; i--) {
  if (performance.now() - pulses[i].createdAt > pulses[i].duration) {
    scene.remove(pulses[i].points);
    pulses[i].points.geometry.dispose();
    pulses.splice(i, 1);
  }
}
```

### Shared Bullet Geometry
```js
// At top
const bulletGeom = new THREE.SphereGeometry(0.12, 6, 4);
const bulletMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

// In fire():
const mesh = new THREE.Mesh(bulletGeom, bulletMat);
```

### Death Overlay
```html
<!-- Add after #damage div -->
<div id="deathOverlay" style="display:none;position:fixed;inset:0;background:#000000cc;color:white;z-index:999;flex-direction:column;align-items:center;justify-content:center;font-size:24px;pointer-events:auto;">
  <div>YOU DIED</div>
  <div id="finalScore">Score: 0</div>
  <div id="highScoreDisplay">Best: 0</div>
  <button id="restartBtn" style="margin-top:20px;padding:12px 24px;border-radius:12px;background:#67e8f9;border:none;font-size:18px;">TAP TO RESTART</button>
</div>
```

```js
// Add high score logic
let highScore = parseInt(localStorage.getItem('gss_high') || '0');
document.getElementById('high').textContent = highScore;

// On death:
function gameOver() {
  game
