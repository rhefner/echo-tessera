import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const checks = [
  ['module script exists', /<script type="module">[\s\S]*<\/script>/.test(html)],
  ['mobile render scale cap', /const MOBILE_RENDER_SCALE = 0\.85;/.test(html) && /renderer\.setPixelRatio\(renderScale\)/.test(html)],
  ['mobile adaptive render scale', /const MOBILE_MIN_RENDER_SCALE = 0\.65;/.test(html) && /function applyRenderScale\(nextScale\)/.test(html) && /fpsValue < 35/.test(html)],
  ['fps scale HUD', /id="perf"/.test(html) && /fps \/ scale/.test(html) && /hud\.perf\.textContent/.test(html)],
  ['android viewport resize hardening', /--app-height/.test(html) && /orientationchange/.test(html) && /renderer\.setSize\(w, h, false\)/.test(html)],
  ['touch controls', /id="touchControls"/.test(html) && /function bindTouch\(\)/.test(html)],
  ['mobile hold-to-fire cooldown', /touch\.fire = true/.test(html) && /if \(isMobile && touch\.fire\) fire\(\)/.test(html) && /let lastFire = -999/.test(html)],
  ['visible terrain mesh fallback', /makeTerrainMesh\(cx, cz\)/.test(html) && /terrainMeshMaterial/.test(html)],
  ['mobile skips terrain wire overlay', /if \(!isMobile\) group\.add\(new THREE\.Mesh\(geom\.clone\(\), terrainWireMaterial\)\)/.test(html)],
  ['enemy weapon loop', /function fire\(\)/.test(html) && /function spawnEnemies\(\)/.test(html)]
];
const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
if (failed.length) process.exit(1);
