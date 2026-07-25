# Echo Tessera Game Direction Research

Last updated: 2026-07-24

## Diagnosis

The prototype has a lot of visual nouns — shards, notes, scars, bridges, prisms — but the player does not yet have a simple answer to:

1. **What am I trying to do right now?**
2. **Why is this fun for the next 30 seconds?**
3. **What got better because I played well?**
4. **What should I be excited to see next?**

That is why it currently feels like a pile of cool effects instead of a game.

## Research-backed principles

### 1. Design the player's experience backward from feeling

The MDA framework separates:

- **Mechanics** — rules/actions/data.
- **Dynamics** — behavior that emerges during play.
- **Aesthetics** — emotional response.

For Echo Tessera, the target aesthetics should be:

- **Sensation:** stained-glass explosions, musical weapon feedback, readable motion.
- **Challenge:** dodge, retune, detonate, chain pickups.
- **Discovery:** bridges/scars/notes imply a strange recorded world.
- **Narrative:** sparse memory lines explain why the world exists.

Implication: do not add mechanics unless they create one of those feelings within seconds.

Source: MDA framework, Hunicke/LeBlanc/Zubek summary: https://en.wikipedia.org/wiki/MDA_framework

### 2. Keep the first playable loop tiny

Pirate Software's game-dev guide argues against trying to build the dream game first; make something small, releasable, and feedback-driven. Echo Tessera needs one tiny vertical slice before more lore/feature layering.

Tiny loop target:

> **See beacon → cross bridge → shoot prism → collect note → retune weapon → open next bridge → repeat faster/harder.**

If a feature does not strengthen that loop, defer it.

Source: https://develop.games/

### 3. Solve every “door problem” explicitly

Liz England's “Door Problem” is a reminder that every interactive thing needs clear affordance/rules/feedback. Echo Tessera currently has many ambiguous things: bridges, scars, notes, enemies, terrain edges.

Every object needs a design contract:

| Object | Can player interact? | Readable signal | Feedback | Reward/consequence |
|---|---|---|---|---|
| Cyan bridge | yes, follow/cross | glowing line/path | note echoes, subtitle | leads to next island |
| Humming Prism | yes, shoot/avoid | magenta silhouette + telegraph ring | detune burst | note drop/score |
| Shattered Note | yes, collect | gold/cyan hovering note | sound + memory line | retune progress |
| Echo Scar | optional | violet/gold glyph | lore subtitle | world understanding |
| Locked Gate | yes, unlock | clear color/shape + HUD count | opens explosively | new loop segment |

Source: Liz England, “The Door Problem” — https://www.gamedeveloper.com/design/-quot-the-door-problem-quot-of-game-design

### 4. Visibility beats cleverness

Nielsen's usability heuristics apply directly: players need visibility of system status, consistent language, recognition over recall, and minimalist UI. Echo Tessera should use plain words until the fantasy vocabulary earns itself.

Changes implied:

- Replace “glass choir dormant” as a primary concept with clearer loop language: `notes to gate: 2/5`.
- Keep lore in subtitles, not core HUD labels.
- Always show next objective arrow/beacon.
- Make enemy warning and gate state visible immediately.

Source: Nielsen Norman Group heuristics — https://www.nngroup.com/articles/ten-usability-heuristics/

### 5. Mobile controls must be forgiving

Touch controls must be large and well-spaced. The Game Accessibility Guidelines cite ~0.96cm as a practical minimum phone target and warn that close controls must be larger.

Changes implied:

- Keep FIRE/JUMP large and separated.
- Avoid requiring precise crosshair aim early.
- Add touch-only aim assist/stagger cone.
- Make pickups forgiving with a generous collection radius.

Source: Game Accessibility Guidelines — https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced/

### 6. Maintain flow: challenge must track skill

Flow requires a balance between skill and challenge, clear goals, immediate feedback, and concentration. Echo Tessera should start easy, then raise complexity through visible rhythm.

Difficulty ramp:

1. Single prism, slow, no death pressure.
2. Two prisms, clear telegraph.
3. Bridge gate requires 5 notes.
4. Detuned elite prism appears only after first gate.
5. Timed overdrive turns player aggression into a reward, not a random state.

Source: Flow psychology summary — https://en.wikipedia.org/wiki/Flow_(psychology)

### 7. Juice makes simple mechanics feel premium

The classic “Juice It or Lose It” idea is that simple games feel better when every action has layered feedback: squash/stretch, particles, sound, screen shake, hit pause, trails, score popups. Current Echo Tessera has VFX, but they are not yet tied tightly enough to player intent.

Add juice where it matters:

- Hit confirm: tiny hit-stop/frame pulse, prism flash, health-chip flying off.
- Kill confirm: detune burst + note drop + pitch-rising chime.
- Pickup: note arcs into HUD, counter bumps.
- Gate open: bridge blooms forward like a musical staff.

Accessible reference page found through GDC Vault metadata was unreliable, but the design pattern is industry-standard and consistent with current game-feel practice.

### 8. Performance is design, especially on Android

Unity's draw-call guidance is engine-specific but general: fewer draw calls means less CPU→GPU submission work, better frame times, less heat, and better battery life. Android's game optimization docs emphasize finding bottlenecks and sustainable performance.

Echo Tessera rules:

- Prefer shared geometry/materials and instancing/pools.
- No unbounded particles.
- No new geometry in frame/enemy/bullet loops.
- Keep `index.html < 80KB` for now; hard fail at `100KB`.
- Treat screenshots + perf HUD as part of every feature review.

Sources:
- Unity draw-call optimization — https://docs.unity3d.com/Manual/optimizing-draw-calls.html
- Android game optimization — https://developer.android.com/games/optimize/overview

## New product direction

### Genre statement

**Echo Tessera is a five-minute mobile-friendly arcade FPS about retuning a broken stained-glass world.**

### One-sentence pitch

Shoot musical crystal enemies, collect their notes, and open glowing resonance gates before the Prismatic Hive turns the islands into a chorus.

### Core loop

1. **Orient:** a bright resonance gate/beacon shows the next island.
2. **Move:** cross cyan bridges while note echoes trail behind you.
3. **Fight:** prisms approach with obvious rhythm/telegraph.
4. **Detune:** shooting shatters enemies into readable note pickups.
5. **Collect:** notes retune the weapon and fill the gate meter.
6. **Release:** gate opens with a satisfying bloom and spawns the next island/wave.
7. **Escalate:** harder prism patterns, faster score multiplier, richer memory fragments.

### Moment-to-moment fun target

- Movement should feel like skating over broken glass, not walking across random terrain.
- Shooting should feel like plucking/striking a musical string.
- Enemies should feel like readable rhythm hazards, not generic blobs.
- Pickups should feel magnetic and rewarding.
- The next goal should always be visible.

## Concrete implementation pivot

### Phase A — Make it make sense

1. Replace confusing primary HUD with:
   - `notes to gate: N/5`
   - `combo: xN`
   - `next gate: OPEN / LOCKED`
2. Add a visible **Resonance Gate** on/near each island.
3. Gate opens after 5 notes.
4. Open gate activates the next bridge/island target.
5. Add objective arrow/radar highlight for gate.

### Phase B — Make combat addictive

1. Add combo/multiplier for consecutive detunes without taking contact.
2. Add magnetized note pickups so kills immediately feed the loop.
3. Add enemy hit feedback: flash, tiny pause, chip VFX.
4. Add overdrive as a deliberate reward: 5-note gate fill triggers 8 seconds of faster fire/extra shard.

### Phase C — Make it visually pleasing

1. Reduce random noise in favor of authored-looking islands.
2. Use a 3-color palette per island: cyan path, magenta danger, gold reward.
3. Add strong silhouette hierarchy:
   - Gate: tallest/brightest object.
   - Enemy: magenta moving triangle/crystal.
   - Pickup: gold/cyan small floating note.
4. Add low-cost background depth: distant ghost islands and glass moon.

### Phase D — Make it replayable

1. Five-minute score attack.
2. Clear wave/gate progression.
3. Best score and best combo.
4. Optional daily seed later.

## Defer / stop doing for now

- More lore systems before the loop is clear.
- More enemy types before one enemy is fun.
- More decorative props before the gate/goal is readable.
- Shader-heavy effects on mobile.
- More terminology in HUD.

## Acceptance tests for “fun enough v1”

A first-time player should be able to answer within 10 seconds:

1. Where do I go?
2. What do I shoot?
3. What did shooting do?
4. What did collecting do?
5. How do I get to the next island?

A 60-second run should contain:

- At least one enemy kill.
- At least one note collection.
- At least one gate opening.
- At least one visible escalation.
- No unexplained instant death.

## Next build recommendation

Implement **Resonance Gate v1** before anything else:

- Gate object visible from spawn.
- HUD says `notes to gate 0/5`.
- Enemy note drops fill it.
- Gate opens and emits a cyan/gold bloom.
- Objective text changes to `cross the open gate`.
- Overdrive starts on open.

This will give the game a reason to exist moment-to-moment.
