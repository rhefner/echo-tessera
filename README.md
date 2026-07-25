# Gaussian Splat Shooter

A no-build browser prototype generated with DeepSeek V4 Flash running on the DGX Spark cluster, then implemented and verified locally by Hermes.

## Features

- Custom WebGL gaussian splat shader using `THREE.Points`, per-splat size, color, opacity, and exponential falloff.
- Real-time deterministic procedural world generation around the player with chunk streaming and disposal.
- Desktop FPS controls: pointer lock mouse look, WASD movement, Shift sprint, Space jump.
- Android/mobile controls: left thumb movement, right thumb look, hold-to-fire FIRE button, and JUMP button.
- Mobile-safe viewport/CSS: no zoom, no scroll/bounce, safe-area handling, dynamic viewport resize.
- Mobile performance path: lower pixel ratio, chunk radius, terrain splats, spire detail, stars, and enemy count on coarse-pointer/Android devices.
- Mobile terrain mesh uses a lower segment count so splats provide detail while Android GPUs process fewer fallback-mesh triangles.
- Mobile terrain path skips the decorative wireframe overlay to save one draw call per streamed chunk while keeping the solid cyan terrain visible.
- Mobile starts with beacon trails across the full initial streamed chunk radius so the generated world reads immediately on Android Chrome.
- Three.js is vendored locally in `vendor/three.module.js`; Android Chrome no longer depends on importmaps/CDN loading.
- Game-like scene layer: procedural cloud/star skybox with sun/moon, radar, textured terrain/props, visible cover, enemy silhouettes, health markers, and a guaranteed tutorial enemy in front of the player.
- Physics/collision pass: player cylinder collision against props/cover and enemy bodies, with contact knockback/damage cooldown.
- Mobile adaptive render scale starts at a conservative 0.75x, lowers resolution toward 0.65x if FPS drops under 40, then cautiously recovers when FPS is healthy.
- Android viewport hardening: visualViewport/orientation/pageshow resize handling keeps touch hit areas and FOV aligned after rotation or browser toolbar changes.
- Touch-look dead zone filters Android thumb jitter so aiming stays steadier without changing desktop mouse feel.
- Splat-pulse rifle: click/tap/hold to fire, ray damage, glowing impact pulses.
- Procedural enemies built from gaussian splat blobs that chase the player.
- Procedural WebAudio firing, damage, and kill sounds unlocked by first touch/click.
- Death overlay with timed respawn and local high-score persistence.
- HUD for health, score, best score, chunk count, splat count, enemy count, FPS, render scale, draw calls, active bullet/pulse pools, and collider count.

## Run

```bash
cd /home/hef/gaussian-splat-shooter
python3 -m http.server 8787 --bind 0.0.0.0
```

Open on LAN: http://192.168.0.158:8787/

## Verify

```bash
node tools/static-check.mjs
node tools/scene-contract-check.mjs
node tools/perf-budget-check.mjs
/home/hef/.local/browser-libs/venv/bin/python tools/capture-snapshots.py 'http://192.168.0.158:8787/?v=verify'
```

## Notes

This is a lightweight splat-rendering shooter prototype, not a full `.ply/.splat` asset loader. The world and entities are rendered as a hybrid of procedural gaussian point splats, Android-safe low-poly geometry, and CanvasTexture VFX.

Creative direction, working title/story, Android constraints, and feature backlog live in [`DESIGN.md`](DESIGN.md). The research-backed gameplay pivot lives in [`GAME_DIRECTION.md`](GAME_DIRECTION.md): make the core loop obvious first — see gate, cross bridge, detune prisms, collect notes, open next gate.
