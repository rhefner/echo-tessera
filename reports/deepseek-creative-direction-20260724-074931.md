# PROJECT: ECHO TESSERA
**Creative Direction Document v0.1 | Android Chrome WebGL Prototype**

---

## 10 TITLE CANDIDATES
1. Echo Tessera
2. Axiom Blossom
3. Cradle of Fracture
4. Prism Hive
5. The Glitch Monoliths
6. Rootshaper
7. Splinter Zenith
8. Petrichor Protocol
9. Monocle of Rust
10. The Folded Sky

**Recommended Title:** *Echo Tessera* — "tessera" meaning a small tile/mosaic piece; "echo" for the reverberating memory fragments central to the story.

---

## CORE PREMISE
You are **Kai**, a "Resonance Echo" — the surviving memory-ghost of a dead cartographer, downloaded into a **Tessera Drone** (a 3-armed floating sphere with a single camera eye). The **Prismatic Hive**, a hyper-intelligent crystalline alien civilization, has shattered reality into floating "Tessera Shards" (hexagonal floating islands). You must **shoot, absorb, and recombine** these shards to reconstruct the memory of your lost planet, while fending off the Hive's defensive "Harmonic Guardians" (enemies made of sound and light).

**Key weirdness:** You don't *kill* enemies — you **detune** them. Enemies are musical chords that attack in rhythmic patterns. Your gun shoots "Discordant Frequencies." Defeated enemies drop "Shattered Notes" that you collect to unlock new frequencies.

---

## 3-ACT LIGHTWEIGHT STORY

**Act 1: "The First Note"** (Prototype scope)
- Kai awakens on a single Tessera Shard. A fragmented voice (your dead mentor, "Architect Voss") guides you. Voss explains: *"The Hive didn't destroy us. They *recorded* us. Every shard is a memory. Shoot the dissonance. Listen for the harmony."*
- First enemy: **Humming Prism** (a floating crystal that pulses in 4/4 time). Defeat it, absorb its note, unlock the **"Memory Fragment: The Garden"** — a brief, dreamlike visual flash of a purple forest.

**Act 2: "The Fractal Chorus"** (Future update)
- Multiple shards connect via "Resonance Bridges" (translucent walkways). The Hive sends **Cacophony Swarms** (small, fast enemies that attack in syncopated patterns). Kai discovers the Hive is **not malevolent** — they are a hive-mind that *cannot comprehend individual consciousness*. They see Kai as a "broken song" they must repair by absorbing you.

**Act 3: "The Final Frequency"** (Endgame)
- Confront the **Prismatic Heart** — a giant, rotating dodecahedron that pulses like a heartbeat. Kai must choose: **detune the Heart** (destroying the Hive's memory of your planet) or **harmonize with it** (merging your consciousness into the Hive, becoming a new "Note" in their song). The choice determines the color palette of the final shard.

---

## VISUAL PILLARS
1. **"Stained Glass in Zero Gravity"** — Every shard has translucent, faceted edges. Lighting passes through them like cathedral windows.
2. **"Music You Can See"** — Enemy attacks leave visible afterimages of soundwave patterns (sine waves, sawtooth, square). Your bullets are glowing note heads (♪, ♫, ♬).
3. **"Low-Poly with Soul"** — Fallback geometry uses ~200 triangles per object. But every surface has a **"ghost texture"** — a faint, shimmering caustic light that moves as if underwater.
4. **"Limited Palette, Maximum Contrast"** — Primary palette: deep violet (#2B0F4C), cyan (#00F0FF), and gold (#FFD700). Enemies are always one of these three colors, but *slightly off* — a wrong note.

**Gaussian Splat VFX** (prototype-friendly):
- Enemy death: 3-5 splats of colored particles that *hang in the air* for 0.5 seconds, then dissolve like smoke.
- Shard collection: A single, large splat that expands like a blooming flower, then shrinks.
- Player hit: A brief, jagged splat of static (like a corrupted video frame).

---

## ENEMY FACTIONS

### 1. Harmonic Guardians (Core enemies)
- **Humming Prism** (basic): A floating crystal that shoots 3 slow, homing note-bullets. Dies in 2 hits. Drops 1 Shattered Note.
- **Cacophony Swarm** (fast): 5-7 small, disc-shaped enemies that orbit you. They don't shoot — they *dash* into you. Must be detuned in quick succession (combo system).
- **Resonance Anchor** (tank): A large, stationary crystal that pulses a shockwave every 4 beats. Must be flanked; destroys shards it sits on.

### 2. The Hive's "Echoes" (Boss faction)
- **The Mirror**: A silver, humanoid figure that *copies your last movement*. Shoot it to reveal its true form: a screaming face made of shattered glass.
- **The Conductor**: A floating, baton-wielding entity that *speeds up or slows down* the music of the level. Everything moves to its tempo.

### 3. Neutral / Environmental
- **Memory Flakes**: Tiny, passive, shimmering particles. Collect 10 to unlock a "Memory Fragment" (a single sentence of story, displayed as a subtitle).
- **Dissonance Crystals**: Red, spiky crystals that explode if you get too close. Can be shot to create shrapnel that damages enemies.

---

## PROGRESSION LOOP

1. **Enter Shard** → Shoot enemies → Collect Shattered Notes
2. **Every 10 Notes** → Unlock a new Frequency (weapon upgrade)
3. **Every 3 Frequencies** → Unlock a new Memory Fragment (story)
4. **Frequencies** (5 total):
   - **Sine** (default): Straight, fast projectile
   - **Sawtooth** (unlock 1): Spread shot (3 projectiles)
   - **Square** (unlock 2): Piercing shot (goes through enemies)
   - **Triangle** (unlock 3): Homing shot (locks onto nearest enemy)
   - **Noise** (unlock 4): Chaotic burst (random direction, high damage)
5. **After all 5 Frequencies** → Boss trigger: *"The Prismatic Heart"* appears.

---

## ANDROID-FRIENDLY ART CONSTRAINTS

| Constraint | Implementation |
|---|---|
| **Polycount** | Max 500 triangles per visible object. Use instancing for swarms. |
| **Texture size** | No textures > 256x256. Use procedural shaders instead. |
| **Draw calls** | Max 50 per frame. Combine static geometry (shards) into single mesh. |
| **Particle count** | Max 200 particles active at once. Gaussian splats count as 1 particle each. |
| **Audio** | Use Web Audio API. No MP3/OGG files over 100KB. Generate sounds procedurally (oscillators). |
| **Touch input** | Left half of screen = movement (virtual joystick). Right half = aim + shoot (tap to fire, drag to aim). |
| **Memory** | Keep 3 shards loaded at once. Unload off-screen shards. |
| **Fallback** | If `Three.js` fails or device is low-end, render with **CSS 3D transforms** + flat colored polygons. |

---

## NEXT 6 CONCRETE IN-GAME FEATURES (Buildable in 2 weeks)

1. **Resonance Bridges**: Translucent, sine-wave-shaped walkways that connect shards. Player walks on them automatically (no jumping). Bridges *pulse* to the beat of the background music.

2. **Note Combo System
