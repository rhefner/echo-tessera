# DeepSeek creative guidance raw response

### Feature Concept: **Echo Scars**  
Persistent, low-poly terrain scars that act as story landmarks, navigation anchors, and subtle gameplay triggers. Each scar marks a significant event from the world’s fractured past – the first prism fall, a bridge collapse, a player’s death – and glows faintly to improve readability in the folded-sky environment.

---

### Visual Elements  
- **Geometry**: 3–5 triangles per scar (cracked circle, angular shard, or rune outline).  
- **Material**: `MeshBasicMaterial` with a small (64×64) emissive-colored PNG texture (e.g., dark blue → pale violet) on `map` + `transparent: true`. No shadows or complex lighting.  
- **Emissive glow**: Achieved by using a bright base color on the material (no shaders needed) – `color: 0xcc88ff`, plus a slight `opacity: 0.7` for blend.  
- **Placement**: 8–12 scars total, scattered across the terrain near obelisks, resonance bridges, and major paths. Each scar is a child of a `THREE.Group` for easy cleanup.

---

### Gameplay Purpose  
- **Navigation**: Scars form a subtle trail between key locations (e.g., bridge → obelisk → next area).  
- **Storytelling**: When the player walks within 8 units of a scar, a floating text label appears (e.g., *“Echo of the First Shattering”*).  
- **Tactile feedback**: Stepping exactly on a scar (distance < 3 units) triggers a brief, non-performance-heavy event: e.g., a short sound, a 0.5s camera shake (via `position.y += sin(time)`), or a floating Shattered Note pickup.  

---

### Mobile Performance Constraints  
- **Polygon budget**: ≤ 15 triangles per scar (≈ 180 total for 12 scars).  
- **Draw calls**: Use `BufferGeometry.merge()` or a shared instanced mesh (`InstancedMesh`) for all scars – single draw call.  
- **Textures**: Tiny (64×64) .png, no mipmapping (`generateMipmaps: false`).  
- **Rendering**: `depthWrite: false` on scar material (no depth sorting issues with terrain).  
- **Culling**: Add `frustumCulled: true` on the merged group.  
- **No post-processing**, no custom shaders, no particle systems (the “event” can be
