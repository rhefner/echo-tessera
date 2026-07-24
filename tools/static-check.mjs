import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const checks = [
  ['module script exists', /<script type="module">[\s\S]*<\/script>/.test(html)],
  ['local three module no importmap', /import \* as THREE from '\.\/vendor\/three\.module\.js'/.test(html) && !/type="importmap"/.test(html)],
  ['mobile-safe renderer options', /const rendererOpts = isMobile \? \{ antialias: false, alpha: false, stencil: false, depth: true \}/.test(html) && /powerPreference: 'high-performance'/.test(html)],
  ['webgl diagnostics HUD', /id="webgl"/.test(html) && /webglcontextlost/.test(html) && /renderer\.compile\(scene, camera\)/.test(html)],
  ['mobile conservative render scale cap', /const MOBILE_RENDER_SCALE = 0\.75;/.test(html) && /renderer\.setPixelRatio\(renderScale\)/.test(html)],
  ['mobile adaptive render scale', /const MOBILE_MIN_RENDER_SCALE = 0\.65;/.test(html) && /function applyRenderScale\(nextScale\)/.test(html) && /fpsValue < 40/.test(html)],
  ['fps scale HUD', /id="perf"/.test(html) && /fps \/ scale/.test(html) && /hud\.perf\.textContent/.test(html)],
  ['android viewport resize hardening', /--app-height/.test(html) && /orientationchange/.test(html) && /renderer\.setSize\(w, h, false\)/.test(html)],
  ['touch controls', /id="touchControls"/.test(html) && /function bindTouch\(\)/.test(html)],
  ['mobile hold-to-fire cooldown', /touch\.fire = true/.test(html) && /if \(isMobile && touch\.fire\) fire\(\)/.test(html) && /let lastFire = -999/.test(html)],
  ['visible terrain mesh fallback', /makeTerrainMesh\(cx, cz\)/.test(html) && /terrainMeshMaterial/.test(html)],
  ['mobile reduced terrain mesh segments', /const seg = isMobile \? 10 : 22;/.test(html)],
  ['mobile skips terrain wire overlay', /if \(!isMobile\) group\.add\(new THREE\.Mesh\(geom\.clone\(\), terrainWireMaterial\)\)/.test(html)],
  ['mobile initial beacon radius', /const START_BEACON_RADIUS = isMobile \? 2 : 1;/.test(html) && /Math\.abs\(cx\) <= START_BEACON_RADIUS/.test(html)],
  ['enemy weapon loop', /function fire\(\)/.test(html) && /function spawnEnemies\(\)/.test(html)],
  ['gameplay death high score', /id="deathOverlay"/.test(html) && /gss_best/.test(html) && /function showDeath\(\)/.test(html)],
  ['procedural audio', /function unlockAudio\(\)/.test(html) && /AudioContext/.test(html) && /function beep\(type\)/.test(html)],
  ['pulse lifetime cleanup', /const pulses = \[\]/.test(html) && /function updatePulses\(dt\)/.test(html) && !/setTimeout\(\(\)=>\{scene\.remove\(pts\)/.test(html)],
  ['shared bullet geometry', /const bulletGeom = new THREE\.SphereGeometry/.test(html) && /new THREE\.Mesh\(bulletGeom, bulletMat\)/.test(html) && !/b\.mesh\.geometry\.dispose/.test(html)],
  ['touch movement smoothing', /const smoothMove = \{ x: 0, y: 0 \}/.test(html) && /smoothMove\.x \+=/.test(html)],
  ['touch look dead zone', /const LOOK_DEAD_ZONE_PX = isMobile \? 3\.5 : 0;/.test(html) && /lookDist >= LOOK_DEAD_ZONE_PX/.test(html)],
  ['game-like sky dome', /function makeSky\(\)/.test(html) && /CanvasTexture/.test(html) && /SphereGeometry\(520/.test(html)],
  ['chunk props and cover', /const propMaterials/.test(html) && /propCount = isMobile \? 3 : 6/.test(html) && /ConeGeometry/.test(html)],
  ['humming prism enemy silhouettes', /humming-prism-enemy/.test(html) && /enemyPrismGeom = new THREE\.OctahedronGeometry\(1\.25, 0\)/.test(html) && /enemyWingGeom = new THREE\.ConeGeometry\(0\.78, 1\.95, 3\)/.test(html) && /enemyMarker/.test(html) && /healthFill/.test(html)],
  ['humming prism attack telegraph', /enemyTelegraphGeom = new THREE\.TorusGeometry\(2\.18, 0\.055, 3, 3\)/.test(html) && /humming-prism-attack-telegraph/.test(html) && /e\.telegraph\.visible = charge > 0\.02/.test(html)],
  ['tutorial enemy spawn', /function spawnTutorialEnemy\(\)/.test(html) && /spawnTutorialEnemy\(\)/.test(html) && /tutorial: true/.test(html)],
  ['radar overlay', /id="radar"/.test(html) && /function updateRadar\(\)/.test(html) && /hud\.radar/.test(html)],
  ['camera weapon viewmodel', /const weaponGroup = new THREE\.Group\(\)/.test(html) && /camera\.add\(weaponGroup\); scene\.add\(camera\)/.test(html) && /weaponBarrel/.test(html) && /depthTest: false, depthWrite: false/.test(html)],
  ['muzzle flash vfx', /function makeFlashTexture\(\)/.test(html) && /const muzzleFlash = new THREE\.Sprite/.test(html) && /function triggerMuzzleFlash\(\)/.test(html)],
  ['muzzle flash mobile scale budget', /const s = isMobile \? 0\.46 : 0\.56;/.test(html) && /0\.65 \+ \(1 - t\) \* 0\.9/.test(html)],
  ['radar does not inherit fullscreen renderer canvas CSS', /body > canvas:not\(#radar\)/.test(html) && /#radar \{[^}]*width: 92px !important;[^}]*height: 92px !important;/.test(html) && /@media \(pointer: coarse\) \{ #radar \{ width: 76px !important; height: 76px !important;/.test(html)],
  ['echo tessera title and bridge hint', /<title>Echo Tessera<\/title>/.test(html) && /<b>ECHO TESSERA<\/b>/.test(html) && /follow cyan resonance bridges/.test(html)],
  ['resonance bridges visual path', /function makeResonanceBridge\(cx, cz, axis, seed\)/.test(html) && /bridgeDeckMaterial/.test(html) && /resonance-bridge-/.test(html) && /group\.add\(makeResonanceBridge\(cx, cz, 'x', seed\), makeResonanceBridge\(cx, cz, 'z', seed \+ 17\)\)/.test(html)],
  ['fractured obelisk landmarks', /function addShardLandmark\(group, cx, cz, seed\)/.test(html) && /fractured-obelisk-landmark/.test(html) && /landmarkMaterials/.test(html)],
  ['procedural textures for terrain props enemies', /function makePatternTexture\(kind, a = 0, b = 0\)/.test(html) && /const terrainTexture = makePatternTexture\('terrain'/.test(html) && /map: terrainTexture/.test(html) && /map: propTexture/.test(html) && /map: enemyTexture/.test(html)],
  ['procedural skybox with clouds and moon', /function makeSkyboxTexture\(\)/.test(html) && /ctx\.ellipse/.test(html) && /new THREE\.SphereGeometry\(520, 32, 16\)/.test(html) && /const moon = new THREE\.Mesh/.test(html)],
  ['chunk collider registration and disposal', /const colliders = \[\]/.test(html) && /chunkColliders\.push\(collider\); colliders\.push\(collider\);/.test(html) && /for \(const c of chunk\.colliders \|\| \[\]\)/.test(html)],
  ['player physics and cylinder collision', /const PLAYER_RADIUS = 1\.0, PLAYER_HEIGHT = 2\.4;/.test(html) && /function resolveCylinderCollision\(pos, collider/.test(html) && /function resolveWorldCollision\(pos\)/.test(html) && /player\.contactCooldown/.test(html)],
  ['typical FPS mouse look drives movement axes', /function getLookMoveAxes\(\)/.test(html) && /new THREE\.Vector3\(-Math\.sin\(player\.yaw\), 0, -Math\.cos\(player\.yaw\)\)/.test(html) && /new THREE\.Vector3\(Math\.cos\(player\.yaw\), 0, -Math\.sin\(player\.yaw\)\)/.test(html) && /const \{ fwd, right \} = getLookMoveAxes\(\)/.test(html)],
  ['shattered notes pickup HUD loop', /id="notes"/.test(html) && /const notePickups = \[\]/.test(html) && /function spawnShatteredNote\(center\)/.test(html) && /function collectShatteredNote\(n\)/.test(html) && /hud\.notes\.textContent/.test(html)],
  ['memory subtitles after note collection', /id="memorySubtitle"/.test(html) && /const memoryLines = \[/.test(html) && /function showMemorySubtitle\(text\)/.test(html) && /updateMemorySubtitle\(dt\)/.test(html)]
];
const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
if (failed.length) process.exit(1);
