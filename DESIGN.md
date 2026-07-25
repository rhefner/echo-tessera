# Echo Tessera — Working Creative Direction

> Working title, not final. The current repo is still `gaussian-splat-shooter`, but the game direction is now **Echo Tessera** until we choose a stronger name.

## Name candidates

1. Echo Tessera
2. The Folded Sky
3. Prism Hive
4. Axiom Blossom
5. Cradle of Fracture
6. Splinter Zenith
7. Rootshaper
8. Petrichor Protocol
9. The Glitch Monoliths
10. Monocle of Rust

**Current recommendation:** **Echo Tessera** — short, unusual, works with mosaic/shard imagery, and gives us a narrative excuse for gaussian splats as memory fragments.

## Core premise

You are **Kai**, a resonance echo of a dead cartographer downloaded into a small combat drone. The world was not destroyed; it was **recorded badly** by a crystalline intelligence called the **Prismatic Hive**. Reality now streams in as broken tessera shards: terrain, memory, architecture, enemies, and sound all arrive as unstable light-matter fragments.

The player does not “kill” enemies. They **detune** hostile harmonics and recover their notes to reconstruct a lost planet.

## Product direction after research

More research detail lives in [`GAME_DIRECTION.md`](GAME_DIRECTION.md). The short version:

**Echo Tessera is a five-minute mobile-friendly arcade FPS about retuning a broken stained-glass world.**

Core loop:

1. See the next resonance gate/beacon.
2. Cross a cyan bridge.
3. Detune Humming Prisms.
4. Collect Shattered Notes.
5. Fill `notes to gate: N/5`.
6. Open the gate with a big visual/audio bloom.
7. Repeat with higher combo/difficulty.

Near-term rule: stop adding lore nouns until the gate/note/enemy loop is obvious and fun within 60 seconds.

## Prototype story arc

### Act 1 — The First Note
- Kai wakes on a single generated shard.
- A corrupted mentor voice, **Architect Voss**, says: “The Hive did not destroy us. It recorded us.”
- First enemy is a visible **Humming Prism** placed directly ahead.
- Defeating it drops a **Shattered Note** and flashes one memory line.

### Act 2 — The Fractal Chorus
- More shards connect with **Resonance Bridges**.
- Enemy swarms attack in rhythmic patterns.
- The Hive is revealed as alien rather than evil: it repairs individuality by absorbing it into harmony.

### Act 3 — The Prismatic Heart
- Boss: a giant rotating dodecahedron that pulses like a heartbeat.
- Choice: detune the Heart and erase the recorded world, or harmonize with it and become a new note in the Hive.

## Visual pillars

1. **Stained glass in zero gravity** — floating faceted shards, translucent bridges, hard silhouettes.
2. **Music you can see** — bullets, enemy attacks, pickups, and deaths are visible waveforms/notes/frequencies.
3. **Low-poly with soul** — simple Android-safe meshes, but deliberate shapes/colors; no debug-looking primitives left unstyled.
4. **High contrast enemies** — enemies must have unmistakable silhouettes, markers, and health bars.
5. **Gaussian splats as memory/VFX** — atmosphere, impacts, death blooms, corruption/static, memory reconstruction; not the only geometry.

## Current implementation status

Implemented now:
- Procedural textures for terrain, props, enemies, and muzzle-flash VFX.
- Procedural cloud/star skybox with sun and moon.
- Mobile-safe local Three.js module.
- Gradient sky dome + sun.
- Solid terrain fallback with gaussian splat layer.
- Props/cover per chunk.
- Tutorial enemy in front of player.
- Enemy silhouettes, screen-space markers, health bars.
- Radar.
- Muzzle flash, procedural audio, hold-to-fire.
- Working title surfaced in browser/HUD as **Echo Tessera**.
- Mobile-cheap **Resonance Bridges**: cyan glass decks plus glow beads between shard islands.
- Per-island **Fractured Obelisk** landmarks with seeded stained-glass colors and glow rings.
- **Humming Prism** enemies now use a readable low-poly crystal silhouette: octahedron body, magenta heart, gold triangular fins, splat aura, and a proximity attack telegraph ring.
- **Shattered Notes** now drop from detuned Humming Prisms as gold/cyan low-poly musical shards, appear on radar, float for a bounded lifetime, increment a notes/frequency HUD loop, retune weapon color every 5 notes, and trigger sparse memory subtitles.
- **Echo Scars** now mark shard islands as story/navigation glyphs: shared low-poly violet hex rings and gold memory slashes near bridges/landmarks, visible on radar, chunk-local/disposable, and triggering sparse lore subtitles when approached.
- **Bridge Note Echoes** now make Resonance Bridges feel authored: crossing a bridge leaves a bounded, pooled trail of tiny cyan/gold/violet note glyphs and plays one Voss subtitle about the bridge writing back.
- **Pooled Tessera Detune Bursts** now make shots, hits, note pickups, deaths, and scar discoveries pop as expanding stained-glass spark clouds without allocating new geometries/vectors on each burst.
- **Stained-Glass Island Beacons** now crown each shard landmark with a shared low-poly octahedron/ring signal so islands read as authored destinations from a distance.
- Performance hardening now reuses temp vectors in player/enemy/marker hot loops and preserves pooled/shared enemy/note/scar geometry during cleanup instead of disposing shared assets.
- Chunk generation now reuses shared bridge deck, landmark, beacon, and prop geometries with per-mesh scale instead of allocating new Box/Cone geometry per bridge/prop/obelisk.
- Static and contract tests for mobile visibility/gameplay markers.

## Immediate creative backlog

1. **Replace generic terrain with shard islands**
   - Shape chunks into floating tessera plates with visible edges.
   - Add abyss/void below instead of endless solid ground.

2. **Humming Prism enemy type**
   - Implemented first pass: triangular/crystal silhouette, beat pulsing, and a red triangular telegraph ring before contact damage.
   - Next: vary elites with different fin counts/colors and attack rhythms.

3. **Shattered Notes pickup loop**
   - Implemented first pass: enemies drop gold/cyan note pickups with shared low-poly note geometry.
   - HUD tracks notes/frequency.
   - Every 5 notes changes weapon color/frequency and advances the memory subtitle cadence.
   - Next: make frequency tiers affect enemy stagger rhythm or bridge activation gates.

4. **Resonance Bridges**
   - Procedural sine-wave bridges between nearby chunk centers.
   - Add visual goal/pathing so the world has structure.
   - Bridge Note Echoes are implemented as a cheap “music you can see” crossing reward; future bridge mechanics should reuse that pool rather than spawning new meshes per frame.

5. **Memory subtitle system**
   - On first kill or pickup: show one short lore line.
   - Keep it diegetic and sparse.
   - Echo Scars now add place-based lore lines so islands feel recorded/haunted rather than randomly generated.

6. **Android packaging path**
   - Keep all assets local and small.
   - Maintain no-build web version for iteration.
   - Later package as Trusted Web Activity/PWA or Capacitor wrapper after controls/performance stabilize.

## Android constraints

- Keep visible objects below ~500 triangles each.
- Keep draw calls low; prefer shared materials/geometries.
- Use procedural CanvasTextures only at small sizes.
- Keep particles/splats bounded and cleaned in the frame loop.
- Every feature must pass:
  - `node --check` on extracted module
  - `node tools/static-check.mjs`
  - `node tools/scene-contract-check.mjs`
  - LAN HTTP fetch

## Research notes

Useful game-design principle from quick research: readable enemy design relies on distinct silhouettes, clear visual language, and telegraphed attacks. For this project that means: enemies cannot remain anonymous point clouds; each enemy type needs a simple mesh silhouette plus color/marker/behavior language.

DeepSeek guidance 2026-07-24: prioritize low-poly resonance bridges and island landmarks over shader-heavy effects for the next visible pass. Accepted: use seeded fractured obelisks and pulsing cyan bridges to make chunks read as authored shard islands. Rejected/deferred: custom bridge shaders and point lights because the no-build Android path should avoid extra shader/debug complexity and mobile light cost for now.

DeepSeek access note 2026-07-24T162438Z: this cron run attempted targeted DeepSeek guidance for the Humming Prism enemy pass, but local security approval gating blocked both the `.run` URL and raw LAN IP POST from executing autonomously. Proceeded with the pass using the existing design principle already recorded above: readable enemies need distinct silhouettes, color language, and telegraphed attacks. Accepted implementation: shared low-poly octahedra/cones/torus ring. Rejected/deferred: shader-driven enemy materials or per-enemy dynamic lights due to Android/no-build constraints.

DeepSeek access note 2026-07-24T171234Z: this cron run attempted targeted DeepSeek guidance for Shattered Notes pickups and memory subtitles, but the `.run` endpoint again paused on security approval. Proceeded from DESIGN.md: visible music-as-pickup, sparse diegetic lore, shared low-poly meshes, radar readability, and bounded pickup lifetime for mobile.

DeepSeek guidance 2026-07-24T180230Z: targeted guidance suggested **Echo Scars** as cheap persistent terrain/story landmarks. Accepted: shared low-poly glyphs, proximity lore subtitle, radar visibility, chunk-local cleanup, and no shaders/postprocessing. Adjusted: used procedural `RingGeometry`/`BoxGeometry` instead of PNG textures to keep the no-build/local-asset path simple and Android-safe.

DeepSeek guidance 2026-07-24T185342Z: targeted guidance suggested a **Resonant Trail / Note Echo** on bridges using a preallocated object pool. Accepted: pooled bridge note glyphs, note/frequency color language, a single sparse subtitle, and tests proving bounded pool size and no geometry churn in the update loop. Rejected/deferred: long-lived dense trails, shader fades, and unbounded per-footstep allocations because Android Chrome draw-call and allocation budgets are already tight.

DeepSeek guidance 2026-07-24T194631Z: targeted guidance suggested replacing per-chunk Box/Cone creation with shared or instanced geometry and adding stained-glass island beacons. Accepted in a low-risk form: shared bridge/prop/landmark/beacon geometries plus visible octahedron beacon crowns. Deferred full `InstancedMesh` conversion because current chunk-local cleanup and radar/story systems are mesh/group based; shared geometry removes allocation churn without a larger architectural rewrite.

DeepSeek guidance 2026-07-24T203557Z: targeted guidance suggested recycled feedback particles to add game-feel while avoiding allocations. Accepted as **Pooled Tessera Detune Bursts**: preallocated Points geometries with reusable typed arrays now handle shot/hit/pickup/death/scar bursts. Adjusted from the suggested InstancedMesh opacity path because the existing splat shader already supports per-point opacity/size and preserves the stained-glass Gaussian memory aesthetic with less code risk.
