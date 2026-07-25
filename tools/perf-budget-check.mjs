import { existsSync, readFileSync, statSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const indexBytes = statSync(new URL('../index.html', import.meta.url)).size;
const script = html.match(/<script type="module">([\s\S]*)<\/script>/)?.[1] || '';
const frameChunk = script.slice(script.indexOf('function frame('), script.indexOf('function resizeGame('));
const updateBulletsChunk = script.slice(script.indexOf('function updateBullets('), script.indexOf('function updatePulses('));
const updateEnemiesChunk = script.slice(script.indexOf('function updateEnemies('), script.indexOf('function clearSpawnCampers('));
const fireChunk = script.slice(script.indexOf('function fire('), script.indexOf('function rayDamage('));

const budgets = [
  ['index.html <= 100KB hard budget', indexBytes <= 100_000, `${indexBytes} bytes`],
  ['index.html <= 80KB current target', indexBytes <= 80_000, `${indexBytes} bytes`],
  ['mobile enemy cap <= 4', (() => { const m = /MAX_ENEMIES = isMobile \? ([0-9]+) : ([0-9]+);/.exec(html); return m && Number(m[1]) <= 4; })(), /MAX_ENEMIES = isMobile \? [0-9]+ : [0-9]+;/.exec(html)?.[0] || 'missing'],
  ['mobile render scale cap <= 0.75', /const MOBILE_RENDER_SCALE = 0\.75;/.test(html), 'MOBILE_RENDER_SCALE'],
  ['adaptive render floor >= 0.65', /const MOBILE_MIN_RENDER_SCALE = 0\.65;/.test(html), 'MOBILE_MIN_RENDER_SCALE'],
  ['draw call HUD uses renderer.info.render.calls', /renderer\.info\.render\.calls/.test(html) && /id="perfDetail"/.test(html), 'perfDetail'],
  ['bullet pool is instanced and bounded', /const BULLET_POOL = isMobile \? 18 : 28/.test(html) && /new THREE\.InstancedMesh\(bulletGeom, bulletMat, BULLET_POOL\)/.test(html), 'BULLET_POOL'],
  ['detune burst VFX pool is bounded', /const TESSERA_PULSE_POOL = isMobile \? 8 : 12/.test(html), 'TESSERA_PULSE_POOL'],
  ['frame loop has no geometry allocation', !/new THREE\.(?:BufferGeometry|Mesh|Points|Sprite|Vector[234]|Color|Matrix4|Quaternion|BoxGeometry|ConeGeometry|SphereGeometry|TorusGeometry|OctahedronGeometry)/.test(frameChunk), 'frame loop'],
  ['enemy loop has no geometry allocation', !/new THREE\.(?:BufferGeometry|Mesh|Points|Sprite|BoxGeometry|ConeGeometry|SphereGeometry|TorusGeometry|OctahedronGeometry)/.test(updateEnemiesChunk), 'updateEnemies'],
  ['bullet loop has no geometry allocation', !/new THREE\.(?:BufferGeometry|Mesh|Points|Sprite|BoxGeometry|ConeGeometry|SphereGeometry|TorusGeometry|OctahedronGeometry)/.test(updateBulletsChunk), 'updateBullets'],
  ['fire path has no per-shot mesh churn', !/new THREE\.Mesh\(/.test(fireChunk) && !/new THREE\.BufferGeometry\(/.test(fireChunk), 'fire'],
  ['screenshot capture script exists in repo', existsSync(new URL('capture-snapshots.py', import.meta.url)), 'tools/capture-snapshots.py'],
];

let failed = false;
for (const [name, ok, detail] of budgets) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} :: ${detail}`);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
