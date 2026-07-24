## Suggested Feature: Muzzle Flash VFX on Player Shoot

### Rationale
A quick, stylized muzzle flash adds immediate visual punch to shooting without heavy resources. It’s highly visible, cheap (single sprite, no extra draw calls after setup), and easy to verify.

### Implementation Hints

1. **Create a sprite or small geometry** – Use a `THREE.Sprite` with a simple circular gradient texture (drawn via canvas or a hardcoded `THREE.DataTexture`). Alternatively, a small `THREE.Mesh` with `SpriteMaterial` for performance.

2. **Attach to weapon/camera** – Position the sprite at the weapon muzzle (e.g., 0.5 units in front of camera, slightly offset). Use `sprite.lookAt(camera.position)` or set it as child of camera with local offset.

3. **Trigger on shoot** – When `shoot()` is called (likely from touch/click handlers), set `sprite.visible = true`, then after ~80ms set transparent/scale to zero via a `setTimeout` or `requestAnimationFrame` loop.

4. **Smooth decay** – Optionally animate opacity from 1.0 to 0.0 linearly over 8 frames (≈130ms at 60fps). That’s visually satisfying and cheap.

5. **Performance** – No particles, single sprite. Avoid alpha blending heavy textures; use a simple white circle with color tint via `material.color`.

### Acceptance Checks (Static/Contract Tests)

```javascript
// 1. Muzzle flash sprite exists and is hidden initially
assert(flashSprite !== undefined, "flashSprite should be defined");
assert(flashSprite.visible === false, "flashSprite should start hidden");

// 2. On shoot(), flash becomes visible
const wasVisible = flashSprite.visible;
player.shoot(); // triggers flash
assert(flashSprite.visible === true, "flashSprite should become visible after shoot");

// 3. Flash auto-hides after timeout (use fake timer)
jest.useFakeTimers();
player.shoot();
jest.advanceTimersByTime(150); // after decay period
assert(flashSprite.visible === false, "flashSprite should auto-hide after 150ms");

// 4. Muzzle position matches weapon offset (relative to camera)
const worldPos = new THREE.Vector3();
flashSprite.getWorldPosition(worldPos);
const expectedOffset = new THREE.Vector3(0.3, -0.2, -0.5); // example
// check distance from camera + local offset
assert(worldPos.distanceTo(camera.position.clone().add(expectedOffset)) < 0.1, "flash should be near weapon offset");
```

### Visual Impact
- **Before**: no feedback on shoot, enemy just disappears.
- **After**: each shot pops a bright flash that quickly fades, giving weight to the action. Combine with existing procedural audio for satisfying “pew” + flash sync.

### Why No Build Tools/Assets
- Texture generated inline via Canvas or a `Uint8Array` (e.g., a radial gradient as a 32x32 data texture).
- No external files, no webpack, no dependencies beyond Three.js.

This single feature is testable, cheap, and immediately improves game feel.