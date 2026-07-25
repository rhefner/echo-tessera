import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function functionChunk(name) {
  const start = html.indexOf(`function ${name}(`);
  if (start < 0) return '';
  const next = html.indexOf('\nfunction ', start + 1);
  return html.slice(start, next < 0 ? html.length : next);
}
const checks = [
  ['module script exists', /<script type="module">[\s\S]*<\/script>/.test(html)],
  ['local three module no importmap', /import \* as THREE from '\.\/vendor\/three\.module\.js'/.test(html) && !/type="importmap"/.test(html)],
  ['mobile-safe renderer options', /const rendererOpts = isMobile \? \{ antialias: false, alpha: false, stencil: false, depth: true \}/.test(html) && /powerPreference: 'high-performance'/.test(html)],
  ['webgl diagnostics HUD', /id="webgl"/.test(html) && /webglcontextlost/.test(html) && /renderer\.compile\(scene, camera\)/.test(html)],
  ['mobile conservative render scale cap', /const MOBILE_RENDER_SCALE = 0\.75;/.test(html) && /renderer\.setPixelRatio\(renderScale\)/.test(html)],
  ['mobile adaptive render scale', /const MOBILE_MIN_RENDER_SCALE = 0\.65;/.test(html) && /function applyRenderScale\(nextScale\)/.test(html) && /fpsValue < 40/.test(html)],
  ['fps scale HUD', /id="perf"/.test(html) && /fps \/ scale/.test(html) && /hud\.perf\.textContent/.test(html)],
  ['draw call and pool HUD', /id="perfDetail"/.test(html) && /draws \/ pools/.test(html) && /renderer\.info\.render\.calls/.test(html) && /activeBullets\.length/.test(html) && /colliders\.length/.test(html)],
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
  ['pooled tessera detune bursts', /const TESSERA_PULSE_POOL = isMobile \? 8 : 12, TESSERA_PULSE_POINTS = 90;/.test(html) && /pooled-tessera-detune-burst/.test(html) && /tesseraPulsePool\[tesseraPulseCursor\+\+ % tesseraPulsePool\.length\]/.test(html) && !/new THREE\.Vector3\(hash32\(i,1\)/.test(html)],
  ['pooled instanced bullets no per-shot mesh churn', /const BULLET_POOL = isMobile \? 18 : 28, BULLET_STRIDE = 7;/.test(html) && /new THREE\.InstancedMesh\(bulletGeom, bulletMat, BULLET_POOL\)/.test(html) && /const bulletData = new Float32Array\(BULLET_POOL \* BULLET_STRIDE\)/.test(html) && /function spawnBulletShard\(origin, dir/.test(html) && !/new THREE\.Mesh\(bulletGeom, bulletMat\)/.test(functionChunk('fire')) && !/dir\.clone\(\)/.test(functionChunk('fire'))],
  ['resonance scatter fire is capped and retune-driven', /const shards = Math\.min\(3, player\.frequency \+ \(player\.chorusTimer > 0 \? 1 : 0\)\);/.test(html) && /player\.yaw \+ spread/.test(html) && /rayDamage\(origin, dir, shards > 1 \? 0\.72 : 1\.0\)/.test(html)],
  ['touch movement smoothing', /const smoothMove = \{ x: 0, y: 0 \}/.test(html) && /smoothMove\.x \+=/.test(html)],
  ['touch look dead zone', /const LOOK_DEAD_ZONE_PX = isMobile \? 3\.5 : 0;/.test(html) && /lookDist >= LOOK_DEAD_ZONE_PX/.test(html)],
  ['game-like sky dome', /function makeSky\(\)/.test(html) && /CanvasTexture/.test(html) && /SphereGeometry\(520/.test(html)],
  ['chunk props and cover', /const propMaterials/.test(html) && /propCount = isMobile \? 3 : 6/.test(html) && /ConeGeometry/.test(html)],
  ['chunk props use shared geometry scale not per-prop churn', /const sharedPropConeGeom = new THREE\.ConeGeometry\(1, 1, 5\);/.test(html) && /const sharedPropBoxGeom = new THREE\.BoxGeometry\(1, 1, 1\);/.test(html) && /const geo = p % 3 === 0 \? sharedPropConeGeom : sharedPropBoxGeom;/.test(html) && !/new THREE\.(ConeGeometry|BoxGeometry)/.test(functionChunk('generateChunk'))],
  ['humming prism enemy silhouettes', /humming-prism-enemy/.test(html) && /enemyPrismGeom = new THREE\.OctahedronGeometry\(1\.25, 0\)/.test(html) && /enemyWingGeom = new THREE\.ConeGeometry\(0\.78, 1\.95, 3\)/.test(html) && /enemyMarker/.test(html) && /healthFill/.test(html)],
  ['humming prism attack telegraph', /enemyTelegraphGeom = new THREE\.TorusGeometry\(2\.18, 0\.055, 3, 3\)/.test(html) && /humming-prism-attack-telegraph/.test(html) && /e\.telegraph\.visible = charge > 0\.02/.test(html)],
  ['tutorial enemy spawn', /function spawnTutorialEnemy\(\)/.test(html) && /spawnTutorialEnemy\(\)/.test(html) && /tutorial: true/.test(html)],
  ['enemies spawn farther away and detonate on touch', /addScaledVector\(dir, 42\)/.test(html) && /d = \(isMobile \? 58 : 72\) \+ Math\.random\(\)\*\(isMobile \? 74 : 118\)/.test(html) && /function detonateEnemy\(e, award = false\)/.test(html) && /if \(dist < 3\.2\) \{ detonateEnemy\(e, false\); continue; \}/.test(html)],
  ['respawn clears spawn campers', /function clearSpawnCampers\(\)/.test(html) && /e\.pos\.distanceTo\(player\.pos\) < 46/.test(html) && /clearSpawnCampers\(\);\n  spawnPulse\(player\.pos/.test(html)],
  ['radar overlay', /id="radar"/.test(html) && /function updateRadar\(now\)/.test(html) && /hud\.radar/.test(html)],
  ['camera weapon viewmodel', /const weaponGroup = new THREE\.Group\(\)/.test(html) && /camera\.add\(weaponGroup\); scene\.add\(camera\)/.test(html) && /weaponBarrel/.test(html) && /depthTest: false, depthWrite: false/.test(html)],
  ['muzzle flash vfx', /function makeFlashTexture\(\)/.test(html) && /const muzzleFlash = new THREE\.Sprite/.test(html) && /function triggerMuzzleFlash\(\)/.test(html)],
  ['muzzle flash mobile scale budget', /const s = isMobile \? 0\.46 : 0\.56;/.test(html) && /0\.65 \+ \(1 - t\) \* 0\.9/.test(html)],
  ['radar does not inherit fullscreen renderer canvas CSS', /body > canvas:not\(#radar\)/.test(html) && /#radar \{[^}]*width: 92px !important;[^}]*height: 92px !important;/.test(html) && /@media \(pointer: coarse\) \{ #radar \{ width: 76px !important; height: 76px !important;/.test(html)],
  ['echo tessera title and core loop hint', /<title>Echo Tessera<\/title>/.test(html) && /<b>ECHO TESSERA<\/b>/.test(html) && /collect 5 notes → cross OPEN gate/.test(html)],
  ['resonance bridges visual path', /function makeResonanceBridge\(cx, cz, axis, seed\)/.test(html) && /bridgeDeckMaterial/.test(html) && /resonance-bridge-/.test(html) && /group\.add\(makeResonanceBridge\(cx, cz, 'x', seed\), makeResonanceBridge\(cx, cz, 'z', seed \+ 17\)\)/.test(html)],
  ['fractured obelisk landmarks', /function addShardLandmark\(group, cx, cz, seed\)/.test(html) && /fractured-obelisk-landmark/.test(html) && /landmarkMaterials/.test(html)],
  ['stained glass island beacons use shared low-poly geometry', /stained-glass-island-beacon/.test(html) && /stained-glass-beacon-crown/.test(html) && /const shardBeaconGeom = new THREE\.OctahedronGeometry\(1, 0\);/.test(html) && /const shardBeaconRingGeom = new THREE\.TorusGeometry\(1, 0\.045, 4, 12\);/.test(html)],
  ['procedural textures for terrain props enemies', /function makePatternTexture\(kind, a = 0, b = 0\)/.test(html) && /const terrainTexture = makePatternTexture\('terrain'/.test(html) && /map: terrainTexture/.test(html) && /map: propTexture/.test(html) && /map: enemyTexture/.test(html)],
  ['procedural skybox with clouds and moon', /function makeSkyboxTexture\(\)/.test(html) && /ctx\.ellipse/.test(html) && /new THREE\.SphereGeometry\(520, 32, 16\)/.test(html) && /const moon = new THREE\.Mesh/.test(html)],
  ['chunk collider registration and disposal', /const colliders = \[\]/.test(html) && /chunkColliders\.push\(collider\); colliders\.push\(collider\);/.test(html) && /for \(const c of chunk\.colliders \|\| \[\]\)/.test(html)],
  ['player physics and cylinder collision', /const PLAYER_RADIUS = 1\.0, PLAYER_HEIGHT = 2\.4;/.test(html) && /function resolveCylinderCollision\(pos, collider/.test(html) && /function resolveWorldCollision\(pos\)/.test(html) && /detonateEnemy\(e, false\)/.test(html)],
  ['typical FPS mouse look drives movement axes', /function getLookMoveAxes\(\)/.test(html) && /tmpFwd\.set\(-Math\.sin\(player\.yaw\), 0, -Math\.cos\(player\.yaw\)\)/.test(html) && /tmpRight\.set\(Math\.cos\(player\.yaw\), 0, -Math\.sin\(player\.yaw\)\)/.test(html) && /const \{ fwd, right \} = getLookMoveAxes\(\)/.test(html)],
  ['shattered notes pickup HUD loop', /notes to gate/.test(html) && /id="notes"/.test(html) && /const notePickups = \[\]/.test(html) && /function spawnShatteredNote\(center\)/.test(html) && /function collectShatteredNote\(n\)/.test(html) && /hud\.notes\.textContent = `\$\{player\.chorus\}\/5`/.test(html)],
  ['combo HUD rewards clean detune chains', /id="combo"/.test(html) && /combo: 1, bestCombo: 1/.test(html) && /player\.combo = Math\.min\(9, player\.combo \+ 1\)/.test(html) && /player\.bestCombo = Math\.max\(player\.bestCombo, player\.combo\)/.test(html) && /hud\.combo\.textContent = `x\$\{player\.combo\} \/ best x\$\{player\.bestCombo\}`/.test(html)],
  ['memory firefly notes are pooled and capped', /const NOTE_PICKUP_POOL = isMobile \? 10 : 16;/.test(html) && /const notePickupPool = \[\]/.test(html) && /pooled-memory-firefly-note/.test(html) && /notePickupPool\[notePickupCursor\+\+ % notePickupPool\.length\]/.test(html) && !/new THREE\.Group\(\)/.test(functionChunk('spawnShatteredNote')) && !/new THREE\.Vector3/.test(functionChunk('spawnShatteredNote')) && !/scene\.remove\(n\.object\)/.test(functionChunk('collectShatteredNote'))],
  ['memory subtitles after note collection', /id="memorySubtitle"/.test(html) && /const memoryLines = \[/.test(html) && /function showMemorySubtitle\(text\)/.test(html) && /updateMemorySubtitle\(dt\)/.test(html)],
  ['echo scars story glyphs', /const echoScarLines = \[/.test(html) && /function addEchoScars\(group, chunkScars, cx, cz, seed\)/.test(html) && /echo-scar-story-glyph/.test(html) && /echoScarRingGeom = new THREE\.RingGeometry\(1\.35, 1\.72, 6\)/.test(html)],
  ['echo scars proximity subtitles', /const echoScars = \[\]/.test(html) && /function updateEchoScars\(dt, now\)/.test(html) && /showMemorySubtitle\(s\.line\)/.test(html) && /updateEchoScars\(dt, now\)/.test(html)],
  ['pooled bridge note echoes', /const bridgeEchoPool = \[\]/.test(html) && /const BRIDGE_ECHO_POOL = isMobile \? 14 : 22;/.test(html) && /function isOnResonanceBridge\(x, z\)/.test(html) && /function updateBridgeEchoes\(dt, now\)/.test(html) && /pooled-bridge-note-echo/.test(html) && /updateBridgeEchoes\(dt, now\)/.test(html)],
  ['resonance gate opens after five notes and is HUD-visible', /next gate/.test(html) && /id="choir"/.test(html) && /chorus: 0, chorusTimer: 0/.test(html) && /player\.chorus = Math\.min\(5, player\.chorus \+ 1\)/.test(html) && /if \(player\.chorus >= 5\) activateGlassChoir/.test(html) && /OPEN \$\{player\.chorusTimer\.toFixed\(1\)\}s/.test(html)],
  ['objective gate arrow is HUD-visible and radar-marked', /id="gateArrow"/.test(html) && /id="gateArrowText"/.test(html) && /function getGateTarget\(out\)/.test(html) && /function updateGateArrow\(\)/.test(html) && /LOCKED GATE \$\{player\.chorus\}\/5/.test(html) && /ctx\.strokeStyle = player\.chorusTimer > 0 \? '#34d399' : '#fbbf24'/.test(html)],
  ['gate crossing advances route', /id="route"/.test(html) && /gates: 0/.test(html) && /function completeGateCrossing\(target\)/.test(html) && /player\.gates \+= 1/.test(html) && /hud\.route\.textContent = `island \$\{player\.gates \+ 1\}`/.test(html)],
  ['origin vow-stones add story as one instanced draw', /const VOW_STONE_COUNT = 4;/.test(html) && /instanced-origin-vow-stones/.test(html) && /new THREE\.InstancedMesh\(shardBeaconGeom, vowStoneMaterial, VOW_STONE_COUNT\)/.test(html) && /function updateVowStones\(dt, now\)/.test(html) && /showMemorySubtitle\(vowStoneLines\[i\]\)/.test(html)],
  ['origin vow-stones stay allocation-free in frame updates', !/new THREE\./.test(functionChunk('updateVowStones')) && /updateVowStones\(dt, now\)/.test(html) && /vowStoneMaterial\.opacity/.test(html)],
  ['star field budget offsets origin vow-stone draw', /STAR_COUNT = isMobile \? 260 : 760/.test(html)],
  ['sync beat weakpoint is state-only and HUD-visible', /id="beat"/.test(html) && /function isSyncBeat\(now\)/.test(html) && /function updateSyncBeat\(dt, now\)/.test(html) && /enemyCoreMaterial\.color\.setHex\(isSyncBeat\(now\) \? 0xfbbf24 : 0xff2d95\)/.test(html) && /best\.hp -= Math\.round\(34 \* damageScale \* \(synced \? 1\.65 : 1\)\)/.test(html) && /hud\.beat\.textContent/.test(html) && !/new THREE\./.test(functionChunk('updateSyncBeat'))],
  ['HUD writes are throttled off the render hot path', /hudLast = 0/.test(html) && /if \(now - hudLast > 100\) \{[\s\S]*hud\.perf\.textContent/.test(html)],
  ['bridge decks use shared geometry scale not per-bridge churn', /const sharedBridgeDeckGeom = new THREE\.BoxGeometry\(1, 1, 1\);/.test(html) && /new THREE\.Mesh\(sharedBridgeDeckGeom, bridgeDeckMaterial\)/.test(html) && /deck\.scale\.set\(axis === 'x' \? length : 1\.15, 0\.10, axis === 'z' \? length : 1\.15\)/.test(html) && !/new THREE\.BoxGeometry/.test(functionChunk('makeResonanceBridge'))],
  ['hot loops reuse vector temps', /tmpWish\.set\(0, 0, 0\)/.test(html) && /tmpNext\.copy\(player\.pos\)\.addScaledVector/.test(html) && /tmpEnemyTo\.copy\(player\.pos\)\.sub\(e\.pos\)/.test(html) && /tmpMarkerVec\.copy\(e\.pos\)/.test(html) && /tmpEnemyCollider\.x = e\.pos\.x/.test(html)],
  ['damage overlay uses frame timer not per-hit timeout', /let damageFlashTimer = 0;/.test(html) && /function flashDamageOverlay/.test(html) && /function updateDamageOverlay\(dt\)/.test(html) && /updateDamageOverlay\(dt\)/.test(html) && !/setTimeout\(\(\)=>hud\.damage/.test(html)],
  ['pooled/shared geometry survives cleanup', /pooledGeometries = \[enemyPrismGeom/.test(html) && /g\.userData\.sharedGeometry = true/.test(html) && /!o\.geometry\.userData\.sharedGeometry/.test(html)]
];
const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
if (failed.length) process.exit(1);
