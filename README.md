# Gaussian Splat Shooter

A no-build browser prototype generated with DeepSeek V4 Flash running on the DGX Spark cluster, then implemented and verified locally by Hermes.

## Features

- Custom WebGL gaussian splat shader using `THREE.Points`, per-splat size, color, opacity, and exponential falloff.
- Real-time deterministic procedural world generation around the player with chunk streaming and disposal.
- Desktop FPS controls: pointer lock mouse look, WASD movement, Shift sprint, Space jump.
- Android/mobile controls: left thumb movement, right thumb look, FIRE and JUMP buttons.
- Mobile-safe viewport/CSS: no zoom, no scroll/bounce, safe-area handling, dynamic viewport resize.
- Mobile performance path: lower pixel ratio, chunk radius, terrain splats, spire detail, stars, and enemy count on coarse-pointer/Android devices.
- Splat-pulse rifle: click/tap to fire, ray damage, glowing impact pulses.
- Procedural enemies built from gaussian splat blobs that chase the player.
- HUD for health, score, chunk count, splat count, and enemy count.

## Run

```bash
cd /home/hef/gaussian-splat-shooter
python3 -m http.server 8787
```

Open: http://127.0.0.1:8787/

## Notes

This is a lightweight splat-rendering shooter prototype, not a full `.ply/.splat` asset loader. The world and entities are rendered as thousands of procedural gaussian point splats in real time.
