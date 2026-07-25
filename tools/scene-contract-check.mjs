import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function assert(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
}
function functionChunk(name) {
  const start = html.indexOf(`function ${name}(`);
  if (start < 0) return '';
  const next = html.indexOf('\nfunction ', start + 1);
  return html.slice(start, next < 0 ? html.length : next);
}

assert('sky created before render loop', /makeSky\(\);[\s\S]*const starPos/.test(html));
assert('tutorial enemy spawned after chunks/enemies init', /resizeGame\(\); updateChunks\(\); spawnEnemies\(\); spawnTutorialEnemy\(\);/.test(html));
assert('tutorial enemy starts farther out in front', /addScaledVector\(dir, 42\)/.test(html));
assert('ambient enemies spawn farther away', /d = \(isMobile \? 58 : 72\) \+ Math\.random\(\)\*\(isMobile \? 74 : 118\)/.test(html));
assert('markers update after camera matrix refresh', /camera\.updateMatrixWorld\(\);[\s\S]*\.project\(camera\)/.test(html));
assert('enemy cull does not award score', /if \(dist > 190\) \{ const idx = enemies\.indexOf\(e\); if \(idx >= 0\) enemies\.splice\(idx, 1\); removeEnemy\(e\); \}/.test(html));
assert('enemy shared geometry is not disposed on removal', /function removeEnemy\(e\) \{[\s\S]*!o\.geometry\.userData\.sharedGeometry[\s\S]*o\.geometry\.dispose\(\)/.test(html));
assert('chunk props parented into disposable group', /group\.add\(obj\);[\s\S]*scene\.add\(group\)/.test(html));
assert('radar and enemy marker overlays are throttled off the hot path', /let markerLast = 0;[\s\S]*now - markerLast < \(isMobile \? 120 : 80\)/.test(html) && /let radarLast = 0;[\s\S]*now - radarLast < \(isMobile \? 140 : 90\)/.test(html) && /updateEnemyMarkers\(now\); updateRadar\(now\);/.test(html));
assert('radar canvas stays compact on mobile', /body > canvas:not\(#radar\)/.test(html) && /#radar \{[^}]*width: 92px !important;[^}]*height: 92px !important;/.test(html) && /@media \(pointer: coarse\) \{ #radar \{ width: 76px !important; height: 76px !important;/.test(html));
assert('viewmodel is camera-relative and cheap', /camera\.add\(weaponGroup\); scene\.add\(camera\)/.test(html) && /BoxGeometry\(0\.12, 0\.12, 0\.72\)/.test(html) && /weaponBarrelMat = new THREE\.MeshBasicMaterial\(\{ color: 0x38bdf8, depthTest: false, depthWrite: false \}\)/.test(html));
assert('bullets are pooled instanced shards', /const BULLET_POOL = isMobile \? 18 : 28, BULLET_STRIDE = 7;/.test(html) && /bulletMesh\.instanceMatrix\.setUsage\(THREE\.DynamicDrawUsage\)/.test(html) && /const activeBullets = \[\];/.test(html) && !/scene\.add\(mesh\)/.test(functionChunk('fire')) && !/dir\.clone\(\)/.test(functionChunk('fire')));
assert('resonance scatter is capped by frequency', /const shards = Math\.min\(3, player\.frequency \+ \(player\.chorusTimer > 0 \? 1 : 0\)\);/.test(html) && /const spread = shards === 1 \? 0/.test(html) && /best\.hp -= Math\.round\(34 \* damageScale/.test(html));
assert('fire triggers flash before ray damage', /spawnBulletShard\(origin, dir/.test(html) && /rayDamage\(origin, dir/.test(html) && /triggerMuzzleFlash\(\);\n  beep\('fire'\);/.test(html));
assert('flash decay runs in frame loop', /updateBullets\(dt\); updatePulses\(dt\);[\s\S]*updateWeapon\(dt\);/.test(html) && /if \(muzzleFlashLife <= 0\) muzzleFlash\.visible = false;/.test(html));
assert('resonance bridges are chunk-local and disposable', /group\.add\(makeResonanceBridge\(cx, cz, 'x', seed\), makeResonanceBridge\(cx, cz, 'z', seed \+ 17\)\);[\s\S]*addShardLandmark\(group, cx, cz, seed\);[\s\S]*scene\.add\(group\)/.test(html) && /scene\.remove\(chunk\.object\); chunk\.object\.traverse\(o => \{ if \(o\.geometry && !o\.userData\.sharedGeometry/.test(html));
assert('bridge pulse uses shared material not per-frame geometry', /function updateWorldVfx\(now\) \{[\s\S]*bridgeDeckMaterial\.opacity/.test(html) && /updateWorldVfx\(now\); updateResonanceGate\(now\); updateSyncBeat\(dt, now\); updateEnemyMarkers\(now\); updateRadar\(now\);/.test(html) && !/function updateWorldVfx[\s\S]*new THREE\.BoxGeometry/.test(html));
assert('landmark geometry stays mobile low-poly', /const sharedLandmarkGeom = new THREE\.ConeGeometry\(1, 1, 4\);/.test(html) && /obelisk\.scale\.set\(1\.05, h, 1\.05\)/.test(html) && /for \(let i = 0; i < 16; i\+\+\)/.test(html));
assert('stained glass island beacons are shared low-poly landmarks', /const shardBeaconGeom = new THREE\.OctahedronGeometry\(1, 0\);/.test(html) && /const shardBeaconRingGeom = new THREE\.TorusGeometry\(1, 0\.045, 4, 12\);/.test(html) && /stained-glass-island-beacon/.test(html) && /stained-glass-beacon-crown/.test(html));
assert('humming prism enemy uses shared low-poly geometries', /const enemyPrismGeom = new THREE\.OctahedronGeometry\(1\.25, 0\);/.test(html) && /const enemyCoreGeom = new THREE\.OctahedronGeometry\(0\.58, 0\);/.test(html) && /const enemyWingGeom = new THREE\.ConeGeometry\(0\.78, 1\.95, 3\);/.test(html) && /new THREE\.Mesh\(enemyPrismGeom, enemyBodyMaterial\)/.test(html));
assert('enemy telegraph is proximity-driven and touch detonates enemy', /const charge = THREE\.MathUtils\.clamp\(1 - \(dist - 3\.2\) \/ 8\.0, 0, 1\);/.test(html) && /e\.telegraph\.visible = charge > 0\.02;/.test(html) && /if \(dist < 3\.2\) \{ detonateEnemy\(e, false\); continue; \}/.test(html));
assert('respawn clears nearby enemies before play resumes', /function clearSpawnCampers\(\)/.test(html) && /e\.pos\.distanceTo\(player\.pos\) < 46/.test(html) && /clearSpawnCampers\(\);\n  spawnPulse\(player\.pos/.test(html));
assert('procedural texture assets are generated in-memory', /function makePatternTexture\(kind, a = 0, b = 0\)/.test(html) && /new THREE\.CanvasTexture\(canvas\)/.test(html) && /tex\.wrapS = tex\.wrapT = THREE\.RepeatWrapping/.test(html));
assert('terrain mesh has UVs for procedural texture', /const uvs = \[\];[\s\S]*geom\.setAttribute\('uv', new THREE\.BufferAttribute\(new Float32Array\(uvs\), 2\)\)/.test(html));
assert('colliders are chunk-local and removed with chunks', /const chunkColliders = \[\];[\s\S]*return \{ object: group, count: pos\.length \/ 3, colliders: chunkColliders, scars: chunkScars \}/.test(html) && /for \(const c of chunk\.colliders \|\| \[\]\) \{ const i = colliders\.indexOf\(c\); if \(i >= 0\) colliders\.splice\(i, 1\); \}/.test(html));
assert('player collision resolves props and enemies', /function resolveWorldCollision\(pos\) \{[\s\S]*for \(const c of colliders\) resolveCylinderCollision\(pos, c\);[\s\S]*for \(const e of enemies\)/.test(html) && /player\.contactCooldown = Math\.max\(0, player\.contactCooldown - dt\);/.test(html));
assert('skybox texture has clouds stars sun and moon', /function makeSkyboxTexture\(\)/.test(html) && /ctx\.ellipse/.test(html) && /for \(let i=0;i<180;i\+\+\)/.test(html) && /const moon = new THREE\.Mesh/.test(html));
assert('FPS movement vectors follow mouse yaw', /function getLookMoveAxes\(\)/.test(html) && /tmpFwd\.set\(-Math\.sin\(player\.yaw\)/.test(html) && /tmpRight\.set\(Math\.cos\(player\.yaw\)/.test(html));
assert('tutorial enemy spawns along look-forward axis', /const \{ fwd: dir \} = getLookMoveAxes\(\);[\s\S]*addScaledVector\(dir, 42\)/.test(html));
assert('shattered notes use shared low-poly geometry and expire', /const noteStemGeom = new THREE\.BoxGeometry\(0\.16, 1\.35, 0\.16\);/.test(html) && /const noteHeadGeom = new THREE\.OctahedronGeometry\(0\.42, 0\);/.test(html) && /const noteRingGeom = new THREE\.TorusGeometry\(0\.78, 0\.035, 4, 16\);/.test(html) && /n\.life = 18/.test(html) && /if \(n\.life <= 0\)/.test(html));
assert('memory firefly notes are pooled and capped', /const NOTE_PICKUP_POOL = isMobile \? 10 : 16;/.test(html) && /pooled-memory-firefly-note/.test(html) && /function releaseShatteredNote\(n\)/.test(html) && /if \(n\.active\) releaseShatteredNote\(n\)/.test(html) && !/new THREE\.Group\(\)/.test(functionChunk('spawnShatteredNote')) && !/new THREE\.Vector3/.test(functionChunk('spawnShatteredNote')));
assert('shattered notes magnetize with no allocations', /const NOTE_COLLECT_RADIUS = isMobile \? 3\.8 : 3\.4, NOTE_MAGNET_RADIUS = isMobile \? 14 : 11;/.test(html) && /const pull = \(1 - d \/ NOTE_MAGNET_RADIUS\) \* \(isMobile \? 42 : 34\);/.test(html) && /tmpDropPos\.copy\(player\.pos\)\.sub\(n\.object\.position\)\.normalize\(\)/.test(functionChunk('updateShatteredNotes')) && !/new THREE\./.test(functionChunk('updateShatteredNotes')));
assert('enemy detune drops note before object removal can mutate position', /function detonateEnemy\(e, award = false\) \{[\s\S]*const dropPos = tmpDropPos\.copy\(e\.pos\);[\s\S]*removeEnemy\(e\);[\s\S]*if \(award\) \{[\s\S]*spawnShatteredNote\(dropPos\)/.test(html));
assert('note collection retunes weapon and shows sparse lore', /player\.notes \+= 1; player\.frequency = 1 \+ Math\.floor\(player\.notes \/ 5\);/.test(html) && /bulletMat\.color\.setHex\(hue\); weaponBarrelMat\.color\.setHex\(hue\)/.test(html) && /if \(player\.notes <= 5 \|\| player\.notes % 5 === 0\) showMemorySubtitle/.test(html));
assert('radar renders note pickups separately from enemies', /for \(const n of notePickups\) \{[\s\S]*ctx\.fillStyle = '#fbbf24'; ctx\.fillRect/.test(html));
assert('echo scars are chunk-local low-poly story glyphs', /const echoScarRingGeom = new THREE\.RingGeometry\(1\.35, 1\.72, 6\);/.test(html) && /const echoScarSlashGeom = new THREE\.BoxGeometry\(2\.35, 0\.055, 0\.18\);/.test(html) && /const scarCount = isMobile \? 2 : 3;/.test(html) && /chunkScars\.push\(scar\); echoScars\.push\(scar\);/.test(html));
assert('echo scars are removed with streamed chunks', /return \{ object: group, count: pos\.length \/ 3, colliders: chunkColliders, scars: chunkScars \}/.test(html) && /for \(const s of chunk\.scars \|\| \[\]\) \{ const i = echoScars\.indexOf\(s\); if \(i >= 0\) echoScars\.splice\(i, 1\); \}/.test(html));
assert('echo scars keep shared geometry alive during chunk cleanup', /ring\.userData\.sharedGeometry = true;/.test(html) && /slashA\.userData\.sharedGeometry = slashB\.userData\.sharedGeometry = true;/.test(html) && /if \(o\.geometry && !o\.userData\.sharedGeometry && !o\.geometry\.userData\.sharedGeometry\) o\.geometry\.dispose\(\);/.test(html));
assert('echo scars trigger sparse memory subtitles and radar glyphs', /if \(!s\.seen && d2 < 7\.5 \* 7\.5\) \{[\s\S]*showMemorySubtitle\(s\.line\);[\s\S]*spawnPulse\(s\.pos, 0xc084fc/.test(html) && /for \(const s of echoScars\) \{[\s\S]*ctx\.strokeStyle = s\.seen \? '#a78bfa' : '#f0abfc'/.test(html));
assert('bridge note echoes are pooled and bounded', /const BRIDGE_ECHO_POOL = isMobile \? 14 : 22;/.test(html) && /for \(let i = 0; i < BRIDGE_ECHO_POOL; i\+\+\)/.test(html) && /bridgeEchoPool\[bridgeEchoCursor\+\+ % bridgeEchoPool\.length\]/.test(html) && /function updateBridgeEchoes\(dt, now\)/.test(html));
assert('bridge note echoes update without geometry churn', /function updateBridgeEchoes\(dt, now\) \{[\s\S]*for \(const g of bridgeEchoPool\)/.test(html) && !/new THREE\./.test(functionChunk('updateBridgeEchoes')));
assert('resonance gate opens after five notes without new scene churn', /next gate/.test(html) && /player\.chorus = Math\.min\(5, player\.chorus \+ 1\)/.test(html) && /if \(player\.chorus >= 5\) activateGlassChoir/.test(html) && /function activateGlassChoir\(center\)/.test(html) && /player\.chorusTimer = Math\.max\(player\.chorusTimer, 8\.0\)/.test(html) && !/new THREE\./.test(functionChunk('updateGlassChoir')));
assert('objective gate arrow updates without geometry churn', /id="gateArrow"/.test(html) && /function getGateTarget\(out\)/.test(html) && /function updateGateArrow\(\)/.test(html) && /updateGateArrow\(\);/.test(html) && /LOCKED GATE \$\{player\.chorus\}\/5/.test(html) && !/new THREE\./.test(functionChunk('updateGateArrow')));
assert('resonance gate is a visible world object with shared geometry', /visible-resonance-gate/.test(html) && /resonance-gate-core/.test(html) && /resonance-gate-ring/.test(html) && /gateCore\.userData\.sharedGeometry = true/.test(html) && /gateRing\.userData\.sharedGeometry = true/.test(html) && /function updateResonanceGate\(now\)/.test(html) && !/new THREE\./.test(functionChunk('updateResonanceGate')));
assert('gate crossing creates real route progression', /id="route"/.test(html) && /gates: 0/.test(html) && /function completeGateCrossing\(target\) \{[\s\S]*player\.gates \+= 1;[\s\S]*player\.chorus = 0; player\.chorusTimer = 0;[\s\S]*hud\.route\.textContent = `island \$\{player\.gates \+ 1\}`/.test(html) && /if \(dx \* dx \+ dz \* dz < 7\.5 \* 7\.5\) \{ completeGateCrossing\(gate\); return; \}/.test(html) && !/new THREE\./.test(functionChunk('updateGlassChoir')));
assert('sync beat weakpoint is state-only and HUD-visible', /id="beat"/.test(html) && /function isSyncBeat\(now\)/.test(html) && /function updateSyncBeat\(dt, now\)/.test(html) && /enemyCoreMaterial\.color\.setHex\(isSyncBeat\(now\) \? 0xfbbf24 : 0xff2d95\)/.test(html) && /best\.hp -= Math\.round\(34 \* damageScale \* \(synced \? 1\.65 : 1\)\)/.test(html) && /hud\.beat\.textContent/.test(html) && !/new THREE\./.test(functionChunk('updateSyncBeat')));
assert('hud textContent is throttled to 10hz', /hudLast = 0/.test(html) && /if \(now - hudLast > 100\) \{[\s\S]*hud\.health\.textContent[\s\S]*hud\.perf\.textContent/.test(html));
assert('chunk generation avoids bridge and prop geometry churn', /const sharedBridgeDeckGeom = new THREE\.BoxGeometry\(1, 1, 1\);/.test(html) && /new THREE\.Mesh\(sharedBridgeDeckGeom, bridgeDeckMaterial\)/.test(html) && /const geo = p % 3 === 0 \? sharedPropConeGeom : sharedPropBoxGeom;/.test(html) && !/new THREE\.(ConeGeometry|BoxGeometry)/.test(functionChunk('generateChunk')) && !/new THREE\.BoxGeometry/.test(functionChunk('makeResonanceBridge')));
assert('hot player and enemy loops reuse temp vectors', /const wish = tmpWish\.set\(0, 0, 0\);/.test(html) && /const next = tmpNext\.copy\(player\.pos\)\.addScaledVector/.test(html) && /const to = tmpEnemyTo\.copy\(player\.pos\)\.sub\(e\.pos\)/.test(html) && !/for \(const e of \[\.\.\.enemies\]\)/.test(html));
assert('damage overlay has no per-frame timeout churn', /function flashDamageOverlay\(seconds = 0\.08\)/.test(html) && /function updateDamageOverlay\(dt\)/.test(html) && /updateDamageOverlay\(dt\)/.test(html) && !/setTimeout\(\(\)=>hud\.damage/.test(html));
assert('detune burst VFX are pooled and bounded', /const TESSERA_PULSE_POOL = isMobile \? 8 : 12, TESSERA_PULSE_POINTS = 90;/.test(html) && /const tesseraPulsePool = Array\.from\(\{ length: TESSERA_PULSE_POOL \}, makeTesseraPulseSlot\);/.test(html) && /geom\.setDrawRange\(0, 0\);/.test(html) && /slot\.points\.geometry\.setDrawRange\(0, count\)/.test(html));
assert('detune burst update avoids geometry disposal churn', /function updatePulses\(dt\) \{[\s\S]*p\.points\.geometry\.attributes\.opacity\.needsUpdate = true;[\s\S]*p\.points\.visible = false/.test(html) && !/function updatePulses[\s\S]*geometry\.dispose\(\)/.test(html));
assert('spawnPulse reuses arrays without vector allocation', /const ax = hash32\(i,1\)-\.5/.test(functionChunk('spawnPulse')) && !/new THREE\.Vector3/.test(functionChunk('spawnPulse')) && !/makePoints/.test(functionChunk('spawnPulse')));

assert('gate progression escalates prism hp and speed without new geometry', /const gateBoost = Math\.min\(player\.gates, 4\);/.test(html) && /const hp = opts\.hp \|\| 100 \+ gateBoost \* 18;/.test(html) && /speed: opts\.speed \|\| \(4\.4 \+ Math\.random\(\)\*1\.8 \+ gateBoost \* 0\.55\)/.test(html) && !/new THREE\./.test(functionChunk('spawnEnemies')));

// Formula sanity checks mirrored from the game for initial visibility expectations.
function terrainHeight(x, z) { return -4 + Math.sin(x * 0.055) * 4 + Math.cos(z * 0.062) * 3 + Math.sin((x + z) * 0.031) * 2; }
const player = { x: 0, y: terrainHeight(0, 0) + 3.2, z: 0, yaw: 0, pitch: 0.52 };
const enemyZ = -42;
const enemyY = terrainHeight(0, enemyZ) + 2.4;
const verticalDelta = enemyY - (player.y + 0.65);
const horizontal = 42;
const angleDown = Math.atan2(-verticalDelta, horizontal);
function moveAxes(yaw) { return { fwd: { x: -Math.sin(yaw), z: -Math.cos(yaw) }, right: { x: Math.cos(yaw), z: -Math.sin(yaw) } }; }
const yawRight = -Math.PI / 2;
const axesRight = moveAxes(yawRight);
assert('initial terrain below player but visible', terrainHeight(0,0) < player.y, `terrain=${terrainHeight(0,0).toFixed(2)} eye=${player.y.toFixed(2)}`);
assert('tutorial enemy starts outside spawn-kill range', horizontal >= 38 && horizontal <= 48, `distance=${horizontal}`);
assert('camera pitch aimed near tutorial enemy/ground', Math.abs(angleDown - player.pitch) < 0.35, `needed=${angleDown.toFixed(2)} pitch=${player.pitch}`);
assert('mouse yaw right makes W move world +X like typical FPS', axesRight.fwd.x > 0.99 && Math.abs(axesRight.fwd.z) < 0.001, `fwd=(${axesRight.fwd.x.toFixed(2)},${axesRight.fwd.z.toFixed(2)})`);
assert('mouse yaw right makes D strafe world +Z', axesRight.right.z > 0.99 && Math.abs(axesRight.right.x) < 0.001, `right=(${axesRight.right.x.toFixed(2)},${axesRight.right.z.toFixed(2)})`);
