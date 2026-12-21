import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setClouds, setRain,
  makeLeo, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';

// Episode 3: stranded in the desert with a stuck supply truck. Ground is voxel sand; the road runs along x at z = 0
// and the truck is stuck at TRUCK. East is +x (rock tower, mining camp).
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const smooth = e => e * e * (3 - 2 * e);

// ---------- desert skies ----------
PRESETS.ddawn = { top: 0x6d7fc8, bot: 0xffc58a, fog: 0xf3c79a, sun: 1.8, sunC: 0xffcf96, hemi: 0.85, water: 0x000000, disc: 0xffd27a, discY: 13 };
PRESETS.dday = { top: 0x3f8ee8, bot: 0xf6e6c8, fog: 0xf0dcb8, sun: 2.6, sunC: 0xfff0d0, hemi: 1.0, water: 0x000000, disc: 0xfff6c8, discY: 70 };
PRESETS.ddusk = { top: 0x3b3f8a, bot: 0xff9a5a, fog: 0xe8a070, sun: 1.6, sunC: 0xffa060, hemi: 0.8, water: 0x000000, disc: 0xffb060, discY: 9 };
PRESETS.dstorm = { top: 0xa8602c, bot: 0xd98b4a, fog: 0xc97a3e, sun: 0.6, sunC: 0xffb070, hemi: 0.95, water: 0x000000, disc: 0x000000, discY: -50 };
PRESETS.night.sun = 0.55; PRESETS.night.hemi = 0.32; PRESETS.night.sunC = 0x9fb4ff;
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }

// ---------- terrain ----------
const TX0 = -70, TX1 = 72, TZ0 = -46, TZ1 = 46;
const TRUCK = { x: -0.5, z: 0 };
const DUNE0 = { x: -12, z: -16 };
function rawH(x, z) {
  let h = 1.4 + 1.1 * Math.sin(x * 0.10 + z * 0.05) + 0.8 * Math.sin(z * 0.16 - x * 0.045 + 1.3) + 0.45 * Math.sin((x + z) * 0.21 + 0.7);
  const d = Math.hypot(x - DUNE0.x, (z - DUNE0.z) * 1.2); h += 5.2 * smooth(clamp(1 - d / 13));
  const road = smooth(clamp((Math.abs(z) - 2.2) / 4));
  const bed = smooth(clamp((Math.hypot(x - TRUCK.x, z) - 11) / 6));
  const edge = smooth(clamp((TX1 - x) / 12)) * smooth(clamp((x - TX0) / 12)) * smooth(clamp((TZ1 - Math.abs(z)) / 12));
  return Math.max(0, h * Math.min(road, bed) * edge);
}
export function groundH(x, z) {
  x = Math.round(x); z = Math.round(z);
  if (x < TX0 || x > TX1 || z < TZ0 || z > TZ1) return 0;
  return Math.round(rawH(x, z) * 4) / 4;
}
const terrain = new THREE.Group();
{ const cols = []; for (let x = TX0; x <= TX1; x++) for (let z = TZ0; z <= TZ1; z++) cols.push([x, z, groundH(x, z)]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), cols.length); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(31);
  cols.forEach(([x, z, h], i) => { const bottom = -3; o.position.set(x, (h + bottom) / 2, z); o.scale.set(1, h - bottom, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (Math.abs(z) <= 2 && h < 0.1) col.setHSL(0.09, 0.28, 0.56 + r() * 0.04);            // dirt road / riverbed
    else col.setHSL(0.075 + r() * 0.015, 0.6, 0.6 + h * 0.005 + r() * 0.035);
    im.setColorAt(i, col); });
  terrain.add(im); }
scene.add(terrain);
const plane = box(1600, 1, 1600, mat(0xd9a86a, { roughness: 1 })); plane.position.y = -0.5; plane.castShadow = false; scene.add(plane);
const farDunes = new THREE.Group(); { const r = rnd(17); const dm = mat(0xcf9a5c, { roughness: 1 });
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + r() * 0.1, d = 160 + r() * 80, hh = 5 + r() * 10, w = 30 + r() * 30;
    for (let k = 0; k < 3; k++) { const b = box(w * (1 - k * 0.3), hh / 3, w * 0.5 * (1 - k * 0.3), dm); b.position.set(Math.cos(a) * d, hh / 6 + k * hh / 3, Math.sin(a) * d); b.rotation.y = -a; b.castShadow = false; farDunes.add(b); } } }
scene.add(farDunes);
// highest cell of the tall dune
const DTOP = (() => { let best = { x: DUNE0.x, z: DUNE0.z, h: -1 }; for (let x = DUNE0.x - 5; x <= DUNE0.x + 5; x++) for (let z = DUNE0.z - 5; z <= DUNE0.z + 5; z++) { const h = groundH(x, z); if (h > best.h) best = { x, z, h }; } return best; })();

// ---------- sand storm ----------
const stormM = new THREE.MeshBasicMaterial({ color: 0xc8742e, transparent: true, opacity: 0.93 });
const stormWall = new THREE.Group(); { const r = rnd(41); const core = new THREE.Mesh(new THREE.BoxGeometry(40, 46, 320), stormM); core.position.set(-20, 23, 0); stormWall.add(core);
  for (let i = 0; i < 30; i++) { const s = 8 + r() * 10, hh = 34 + r() * 22; const b = new THREE.Mesh(new THREE.BoxGeometry(s, hh, s * 1.4), stormM); b.position.set(-s * 0.3 + r() * 3, hh / 2, -150 + i * 10.3 + r() * 4); stormWall.add(b); } }
scene.add(stormWall);
// wall front is at local x ~ +4; dir = +1 moves toward +x, -1 toward -x
function setWall(front, dir = 1) { stormWall.visible = true; stormWall.position.set(front, 0, 0); stormWall.rotation.y = dir > 0 ? 0 : Math.PI; }
const sand = new THREE.Group(); { const r = rnd(43); const sm = new THREE.MeshBasicMaterial({ color: 0xe8b070, transparent: true, opacity: 0.7 }); const g = new THREE.BoxGeometry(0.4, 0.05, 0.05);
  for (let i = 0; i < 420; i++) { const d = new THREE.Mesh(g, sm); d.userData.p = [r() * 36, r() * 10, r() * 36 - 18, 0.6 + r() * 0.8]; sand.add(d); } }
scene.add(sand);
function setSand(t, cx, cz, dir = 1, y0 = 0, speed = 26) { sand.visible = true;
  sand.children.forEach(d => { const [x, y, z, s] = d.userData.p; d.position.set(cx + dir * ((((x + t * speed * s) % 36) + 36) % 36 - 18), y0 + y + Math.sin(t * 3 + x) * 0.3, cz + z); }); }

// ---------- props ----------
const tire = mat(0x1a1a1a), white = mat(0xf1f3f5), grey = mat(0x495057), dark = mat(0x212529), wood = mat(0x9c6b3f), steel = mat(0xadb5bd, { metalness: 0.5, roughness: 0.35 });
function makeTruck() {
  const g = new THREE.Group(); const glass = new THREE.MeshStandardMaterial({ color: 0x9fc6e0, transparent: true, opacity: 0.2, roughness: 0.1 });
  const add = (w, h, d, m, x, y, z, par = g) => { const b = box(w, h, d, m); b.position.set(x, y, z); par.add(b); return b; };
  add(7.6, 0.35, 2.3, grey, -0.2, 0.95, 0);
  [[2.5, 1], [-1.5, 1], [-2.6, 1]].forEach(([x]) => [1.15, -1.15].forEach(z => { add(0.95, 0.95, 0.45, tire, x, 0.48, z); add(0.4, 0.4, 0.47, mat(0x868e96), x, 0.48, z); }));
  // cab (x 1.4 .. 3.6), open side windows so Leo can be seen
  add(2.2, 0.15, 2.5, grey, 2.5, 1.18, 0); add(2.35, 0.2, 2.62, white, 2.5, 3.35, 0);
  add(0.25, 1.1, 2.6, white, 3.6, 1.7, 0); add(0.6, 0.6, 2.6, white, 3.95, 1.5, 0);
  add(0.06, 1.05, 2.4, glass, 3.62, 2.75, 0);
  [1.25, -1.25].forEach(z => { add(0.15, 1.15, 0.12, white, 3.6, 2.72, z); add(0.2, 1.15, 0.12, white, 1.5, 2.72, z); add(2.2, 1.05, 0.1, white, 2.5, 1.75, z); });
  add(0.15, 2.2, 2.6, white, 1.4, 2.25, 0);
  add(0.45, 0.35, 2.3, dark, 3.32, 2.15, 0);
  const seatM = mat(0x5c3a1e); add(0.6, 0.25, 0.9, seatM, 2.0, 1.45, -0.6); add(0.15, 0.8, 0.9, seatM, 1.62, 1.9, -0.6); add(0.6, 0.25, 0.9, seatM, 2.0, 1.45, 0.6);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 6, 12), dark); wheel.position.set(2.95, 2.35, -0.6); wheel.rotation.set(0, Math.PI / 2, 0.35); g.add(wheel);
  add(0.3, 0.16, 0.36, dark, 3.2, 2.02, 0.25);
  const radioLED = add(0.02, 0.08, 0.22, new THREE.MeshBasicMaterial({ color: 0x69db7c }), 3.04, 2.03, 0.25);
  const mirror = new THREE.Group(); g.add(mirror); add(0.08, 0.08, 0.55, dark, 3.4, 2.55, -1.5, mirror); add(0.12, 0.52, 0.32, dark, 3.4, 2.6, -1.85, mirror); add(0.02, 0.44, 0.25, mat(0xdee2e6, { metalness: 0.9, roughness: 0.1 }), 3.33, 2.6, -1.85, mirror);
  const hl = new THREE.MeshBasicMaterial({ color: 0xfff3bf }); add(0.05, 0.25, 0.45, hl, 4.26, 1.55, 0.85); add(0.05, 0.25, 0.45, hl, 4.26, 1.55, -0.85);
  // cargo box (x -3.95 .. 1.3), hollow, rear doors on hinges
  add(5.25, 0.15, 2.5, grey, -1.325, 1.2, 0); add(5.25, 0.15, 2.66, white, -1.325, 4.0, 0);
  add(5.25, 2.85, 0.12, white, -1.325, 2.6, 1.27); add(5.25, 2.85, 0.12, white, -1.325, 2.6, -1.27); add(0.12, 2.85, 2.6, white, 1.3, 2.6, 0);
  const doors = [1, -1].map(s => { const p = new THREE.Group(); p.position.set(-3.95, 2.6, -1.27 * s); g.add(p); const d = box(0.1, 2.8, 1.27, mat(0xe9ecef)); d.position.z = 0.635 * s; p.add(d);
    const hd = box(0.08, 0.5, 0.08, dark); hd.position.set(-0.08, 0, 1.15 * s); p.add(hd); p.userData.s = s; return p; });
  // crates with drills and shovels
  [[-3.3, 0.55], [-3.3, -0.55], [-2.3, 0.55], [-2.3, -0.55]].forEach(([x, z], i) => { add(0.85, 0.7, 0.9, i % 2 ? wood : mat(0x8a5a2b), x, 1.63, z);
    if (i < 2) { add(0.12, 0.5, 0.12, steel, x, 2.2, z - 0.15); add(0.3, 0.2, 0.2, mat(0xf59f00), x, 2.45, z - 0.15); }
    else { add(0.06, 1.0, 0.06, wood, x, 2.4, z + 0.2); add(0.3, 0.35, 0.05, steel, x, 1.95, z + 0.2); } });
  const note = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.62), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6 })); note.position.set(2.5, 1.78, -1.31); note.rotation.y = Math.PI; g.add(note);
  const mounds = new THREE.Group(); g.add(mounds); const sm = mat(0xe0b077, { roughness: 1 });
  [[2.5, 1.2], [2.5, -1.2], [-2.05, 1.2], [-2.05, -1.2]].forEach(([x, z]) => { add(2.2, 0.55, 0.9, sm, x, 0.8, z * 1.15, mounds); add(1.4, 0.35, 0.7, sm, x - 0.2, 1.1, z * 1.25, mounds); });
  add(3.5, 0.3, 1.4, sm, -0.5, 0.75, 1.95, mounds); add(2.5, 0.25, 1.2, sm, 1.0, 0.7, -1.95, mounds);
  g.userData = { doors, mirror, radioLED, note, mounds };
  scene.add(g); return g;
}
const truck = makeTruck(); const TU = truck.userData;
function truckAt(x, buried = false, open = 0, z = 0) { truck.visible = true; truck.position.set(x, buried ? -0.55 : 0, z); truck.rotation.set(0, 0, 0); TU.mounds.visible = buried;
  TU.doors.forEach(p => p.rotation.y = -p.userData.s * open * 1.9); }
// stuck truck seen from anywhere after day 1
function stuckTruck(open = 0) { truckAt(TRUCK.x, true, open); TU.mirror.visible = false; }

function makeBottle() { const g = new THREE.Group(); const sh = box(0.16, 0.38, 0.16, new THREE.MeshStandardMaterial({ color: 0xe7f5ff, transparent: true, opacity: 0.35, roughness: 0.1 })); sh.position.y = 0.19; g.add(sh);
  const w = box(0.13, 0.3, 0.13, new THREE.MeshStandardMaterial({ color: 0x339af0, transparent: true, opacity: 0.85, roughness: 0.1 })); w.position.y = 0.16; g.add(w);
  const cap = box(0.08, 0.06, 0.08, mat(0x1971c2)); cap.position.y = 0.41; g.add(cap); const lab = box(0.165, 0.1, 0.165, mat(0xf8f9fa)); lab.position.y = 0.2; g.add(lab);
  g.userData.water = w; scene.add(g); return g; }
const bottles = [0, 1, 2, 3].map(() => makeBottle());
const dates = new THREE.Group(); { const b = box(0.45, 0.2, 0.32, mat(0x8b5a2b)); b.position.y = 0.1; dates.add(b); for (let i = 0; i < 4; i++) { const d = box(0.08, 0.06, 0.12, mat(0x4a2511)); d.position.set(-0.12 + i * 0.08, 0.23, 0); dates.add(d); } } scene.add(dates);
const tarpM = mat(0x4dabf7, { side: THREE.DoubleSide });
const tarpFold = box(0.7, 0.12, 0.45, tarpM); scene.add(tarpFold);
const flashlight = new THREE.Group(); { const b = box(0.32, 0.1, 0.1, mat(0xfab005)); flashlight.add(b); const h = box(0.08, 0.14, 0.14, mat(0x343a40)); h.position.x = 0.18; flashlight.add(h); } scene.add(flashlight);
const mapM = new THREE.MeshStandardMaterial({ color: 0xf1e3c2, roughness: 0.9 });
const mapItem = box(0.5, 0.02, 0.36, mapM); scene.add(mapItem);
const mirrorItem = new THREE.Group(); { const b = box(0.3, 0.06, 0.45, dark); mirrorItem.add(b); const gl = box(0.24, 0.07, 0.38, mat(0xdee2e6, { metalness: 0.9, roughness: 0.1 })); mirrorItem.add(gl); } scene.add(mirrorItem);
// shade tarp hung off the cargo box's right side down to the sand
const shadeTarp = box(4.2, 0.05, 3.75, tarpM); scene.add(shadeTarp);
const stakes = new THREE.Group(); [-3.0, 0.6].forEach(x => { const s = box(0.08, 0.6, 0.08, wood); s.position.set(x, 0.3, 3.95); stakes.add(s); }); scene.add(stakes);
function hangTarp(k = 1, flap = 0) { shadeTarp.visible = stakes.visible = true; shadeTarp.position.set(-1.2, lerp(3.05, 1.85, k), lerp(1.4, 2.62, k)); shadeTarp.rotation.set(lerp(0, 0.805, k) + flap, 0, 0); shadeTarp.scale.set(1, 1, lerp(0.3, 1, k)); }

// footprints: small bare child-sized prints (instanced) and Leo's boot prints
const printM = mat(0xae7e48, { roughness: 1 });
const SMALL = [], BOOT = [];
function walkPath(pts, stride, arr, extra = {}) { let side = 1, acc = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    const hx = (bx - ax) / L, hz = (bz - az) / L; while (acc <= L) { const x = ax + hx * acc, z = az + hz * acc; arr.push({ x: x - hz * 0.08 * side, z: z + hx * 0.08 * side, ry: Math.atan2(hx, hz), ...extra }); side = -side; acc += stride; } acc -= L; } }
const ring = []; for (let k = 0; k < 3; k++) for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2 + 0.6; const s = 1 + k * 0.06; ring.push([TRUCK.x + Math.cos(a) * 6 * s, Math.sin(a) * 4.3 * s]); }
const TRAIL0 = ring[ring.length - 1];
// leave the ring toward the dune top
const trailPts = []; { const [sx, sz] = [TRUCK.x - 3.6, -3.6]; for (let i = 0; i <= 20; i++) { const k = i / 20; trailPts.push([lerp(sx, DTOP.x, k) + Math.sin(k * 7) * 0.4, lerp(sz, DTOP.z, k)]); } }
walkPath(ring.concat([[TRUCK.x - 3.6, -3.6]]), 0.34, SMALL); const RING_N = SMALL.length; walkPath(trailPts, 0.34, SMALL);
const TRAIL_DIR = (() => { const L = Math.hypot(DTOP.x - trailPts[0][0], DTOP.z - trailPts[0][1]); return [(DTOP.x - trailPts[0][0]) / L, (DTOP.z - trailPts[0][1]) / L]; })();
// close-up print near the cab, and Leo's boot trail beside the small trail
const CLOSE = SMALL.reduce((b, p) => Math.hypot(p.x - 5.0, p.z + 1.8) < Math.hypot(b.x - 5.0, b.z + 1.8) ? p : b, SMALL[0]);
BOOT.push({ x: CLOSE.x + Math.cos(CLOSE.ry) * 0.3, z: CLOSE.z - Math.sin(CLOSE.ry) * 0.3, ry: CLOSE.ry + 0.15 });
walkPath(trailPts.map(([x, z]) => [x - TRAIL_DIR[1] * 0.75, z + TRAIL_DIR[0] * 0.75]), 0.5, BOOT);
function printIM(arr, parts) { const g = new THREE.Group(); const o = new THREE.Object3D(); const ims = parts.map(([w, d, ox, oz]) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, 0.012, d), printM, arr.length); im.receiveShadow = true; g.add(im); return { im, ox, oz }; });
  arr.forEach((p, i) => { const y = groundH(p.x, p.z) + 0.006; ims.forEach(({ im, ox, oz }) => { o.position.set(p.x + Math.sin(p.ry) * oz + Math.cos(p.ry) * ox, y, p.z + Math.cos(p.ry) * oz - Math.sin(p.ry) * ox); o.rotation.set(0, p.ry, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); });
  g.userData.ims = ims.map(x => x.im); scene.add(g); return g; }
const FOOT = [[0.09, 0.15, 0, 0], [0.04, 0.04, -0.035, 0.11], [0.03, 0.03, 0, 0.115], [0.03, 0.03, 0.03, 0.11], [0.025, 0.025, 0.052, 0.095]];
const smallPrints = printIM(SMALL, FOOT);
const bootPrints = printIM(BOOT, [[0.2, 0.26, 0, 0.04], [0.17, 0.1, 0, -0.17]]);
function showPrints(n = SMALL.length) { smallPrints.visible = true; smallPrints.userData.ims.forEach(im => im.count = Math.min(SMALL.length, Math.max(0, Math.floor(n)))); }
function showBoots(n = BOOT.length) { bootPrints.visible = true; bootPrints.userData.ims.forEach(im => im.count = Math.min(BOOT.length, Math.max(0, Math.floor(n)))); }
const LONE = { x: 88, z: 30 }; const lonePrint = printIM([{ x: LONE.x, z: LONE.z, ry: 0.5 }], FOOT);

// SOS in dark rocks beside the truck
const SOSP = { S: ['###', '#..', '###', '..#', '###'], O: ['###', '#.#', '#.#', '#.#', '###'] };
const sos = new THREE.Group(); { const rm = mat(0x3d2f28), rm2 = mat(0x55443a); const r = rnd(51); let n = 0;
  ['S', 'O', 'S'].forEach((L, li) => SOSP[L].forEach((row, ri) => [...row].forEach((c, ci) => { if (c !== '#') return; const b = box(0.62 + r() * 0.12, 0.3, 0.62 + r() * 0.12, n % 2 ? rm : rm2);
    b.position.set(TRUCK.x - 4.0 + li * 3.2 + ci * 0.8, 0.13, 6.4 + ri * 0.8); b.rotation.y = r() * 0.5; b.userData.order = li * 100 + ri * 3 + ci; sos.add(b); n++; }))); }
sos.children.sort((a, b) => a.userData.order - b.userData.order).forEach((b, i) => b.userData.i = i);
scene.add(sos);
function showSOS(k = 1) { sos.visible = true; const N = sos.children.length; sos.children.forEach(b => { b.visible = b.userData.i < k * N; }); }
const stoneArrow = new THREE.Group(); { const m = mat(0x4a3b33); [[0, 0], [0.5, 0], [1.0, 0], [1.5, 0], [2.0, 0], [1.6, 0.4], [1.6, -0.4], [1.25, 0.75], [1.25, -0.75]].forEach(([x, z]) => { const b = box(0.32, 0.18, 0.32, m); b.position.set(x, 0.09, z); stoneArrow.add(b); }); }
stoneArrow.position.set(4.6, 0, -3.0); scene.add(stoneArrow);

function makePlane() { const g = new THREE.Group(); const m = mat(0xf8f9fa), m2 = mat(0xe03131);
  const fus = box(5, 0.8, 0.8, m); g.add(fus); const nose = box(0.6, 0.6, 0.6, m2); nose.position.x = 2.7; g.add(nose); const wing = box(1.3, 0.15, 7, m); wing.position.set(0.5, 0.35, 0); g.add(wing);
  const tail = box(0.9, 1.1, 0.12, m2); tail.position.set(-2.3, 0.7, 0); g.add(tail); const st = box(0.8, 0.12, 2.4, m); st.position.set(-2.3, 0.2, 0); g.add(st);
  const prop = box(0.1, 1.8, 0.2, dark); prop.position.x = 3.05; g.add(prop); g.userData.prop = prop; scene.add(g); return g; }
const plane2 = makePlane();

function makeTower() { const g = new THREE.Group(); const r = rnd(61); const cs_ = [0x9c3f24, 0xb24a2b, 0x8a3520, 0xc0562f]; let y = 0, w = 9;
  for (let i = 0; i < 12; i++) { const h = 2 + r() * 1.6; const b = box(w * (0.8 + r() * 0.3), h, w * (0.8 + r() * 0.3), mat(cs_[i % 4], { roughness: 1 })); b.position.set((r() - 0.5) * 1.2, y + h / 2, (r() - 0.5) * 1.2); b.castShadow = false; g.add(b); y += h; w = Math.max(3.4, w - 0.45 + (r() - 0.6)); }
  scene.add(g); return g; }
const tower = makeTower(); const TOWER = { x: 132, z: -22 };
function showTower() { tower.visible = true; tower.position.set(TOWER.x, 0, TOWER.z); }

// rock ledge (shelter on the walk)
const LEDGE = { x: 40, z: 10 }; const LY = groundH(LEDGE.x, LEDGE.z);
const ledge = new THREE.Group(); { const m = mat(0x8f4a2c, { roughness: 1 }), m2 = mat(0xa65a36, { roughness: 1 });
  [[0, 1.2, -1.4, 5.5, 2.6, 1.6, m], [-2.2, 0.9, -0.4, 1.3, 1.8, 2.2, m2], [2.3, 0.8, -0.4, 1.2, 1.6, 2.0, m2], [0, 2.75, -0.2, 6.2, 0.7, 3.4, m2], [0.6, 3.25, -0.9, 4, 0.4, 2, m], [-1.4, 0.3, 1.6, 1.0, 0.6, 0.8, m]].forEach(([x, y, z, a, b, c, mm]) => { const k = box(a, b, c, mm); k.position.set(x, y, z); ledge.add(k); }); }
ledge.position.set(LEDGE.x, LY, LEDGE.z); scene.add(ledge);
const ledgeTarp = box(4.2, 0.05, 2.0, tarpM); scene.add(ledgeTarp);
const sandPile = box(1.8, 1, 1.4, mat(0xe0b077, { roughness: 1 })); scene.add(sandPile);

// mining camp water tower and buildings (east, flat ground)
const wtower = new THREE.Group(); { const m = mat(0x868e96), m2 = mat(0xced4da);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const l = box(0.25, 8, 0.25, m); l.position.set(x * 1.3, 4, z * 1.3); wtower.add(l); });
  const tank = box(4, 3, 4, m2); tank.position.y = 9.5; wtower.add(tank); const roof = box(4.4, 0.4, 4.4, m); roof.position.y = 11.2; wtower.add(roof);
  const lamp = box(0.7, 0.7, 0.7, new THREE.MeshBasicMaterial({ color: 0xff2d2d, fog: false })); lamp.position.y = 11.8; wtower.add(lamp);
  const pl = new THREE.PointLight(0xff3030, 0, 60, 1.2); pl.position.y = 12; wtower.add(pl); wtower.userData = { lamp, pl }; }
scene.add(wtower);
function blink(t, on = 1) { const lit = Math.sin(t * 3.2) > 0; wtower.userData.lamp.material.color.set(lit ? 0xff2d2d : 0x3a0b0b); wtower.userData.pl.intensity = lit ? 40 * on : 0; return lit; }
const camp = new THREE.Group(); { [[8, 0, 4, 6, 3, 5, 0xdee2e6], [14, 0, -3, 8, 3.5, 4, 0xced4da], [5, 0, -8, 3, 2.5, 3, 0xadb5bd]].forEach(([x, y, z, a, b, c, col]) => { const k = box(a, b, c, mat(col)); k.position.set(x, b / 2, z); camp.add(k); }); }
scene.add(camp);
const GRX = 96; // gravel road along z
const gravel = box(3.4, 0.06, 260, mat(0x8d8577, { roughness: 1 })); scene.add(gravel);
const roadside = new THREE.Group(); { const r = rnd(71); const m = mat(0xd2a06a); for (let i = 0; i < 40; i++) { const b = box(1 + r() * 3, 0.3 + r() * 0.9, 1 + r() * 3, m); b.position.set(GRX + (r() > 0.5 ? 1 : -1) * (4 + r() * 25), 0.2, -60 + r() * 120); roadside.add(b); } }
scene.add(roadside);

function makePickup() { const g = new THREE.Group(); const gm = mat(0x2f9e44), gm2 = mat(0x2b8a3e);
  const add = (w, h, d, m, x, y, z) => { const b = box(w, h, d, m); b.position.set(x, y, z); g.add(b); return b; };
  add(5.2, 0.9, 2.2, gm, 0, 1.0, 0); add(2.0, 1.1, 2.1, gm2, 0.6, 2.0, 0); add(0.05, 0.8, 1.9, mat(0x1d2b36), 1.62, 2.05, 0);
  [1.06, -1.06].forEach(z => add(1.6, 0.6, 0.05, mat(0x1d2b36), 0.6, 2.1, z));
  [[1.7, 1], [1.7, -1], [-1.7, 1], [-1.7, -1]].forEach(([x, z]) => add(0.85, 0.85, 0.4, tire, x, 0.43, z * 1.05));
  add(0.08, 0.5, 2.1, gm2, -2.55, 1.5, 0); add(0.06, 0.2, 0.5, new THREE.MeshBasicMaterial({ color: 0xfff3bf }), 2.62, 1.15, 0.7); add(0.06, 0.2, 0.5, new THREE.MeshBasicMaterial({ color: 0xfff3bf }), 2.62, 1.15, -0.7);
  scene.add(g); return g; }
const pickup = makePickup();
const dust = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0xd9b48a, transparent: true, opacity: 0.6 }); for (let i = 0; i < 14; i++) dust.add(box(0.7, 0.7, 0.7, m)); } scene.add(dust);
function puff(x, z, age) { dust.visible = age > 0 && age < 2.5; if (!dust.visible) return; dust.position.set(x, 0, z);
  dust.children.forEach((b, i) => { const a = i / 14 * Math.PI * 2; const r = 0.6 + age * 1.3; b.position.set(Math.cos(a) * r, 0.3 + age * 0.5 + (i % 3) * 0.3, Math.sin(a) * r * 0.7); b.scale.setScalar(0.6 + age * 0.8); b.material.opacity = 0.6 * (1 - age / 2.5); }); }

// mining camp office (scene 10)
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x, draw }; return t; }
const wallMapTex = canvasTex(512, 340, x => { x.fillStyle = '#f1e3c2'; x.fillRect(0, 0, 512, 340); x.strokeStyle = '#c9a56b'; x.lineWidth = 3;
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 30 + i * 36); for (let k = 0; k <= 16; k++) x.lineTo(k * 32, 30 + i * 36 + Math.sin(k * 0.9 + i) * 8); x.stroke(); }
  x.setLineDash([10, 8]); x.strokeStyle = '#6b4423'; x.lineWidth = 5; x.beginPath(); x.moveTo(20, 240); x.lineTo(200, 230); x.lineTo(420, 160); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#9c3f24'; x.fillRect(330, 120, 18, 40); x.fillStyle = '#1c7ed6'; x.fillRect(420, 140, 34, 34); x.strokeStyle = '#e03131'; x.lineWidth = 6; x.beginPath(); x.arc(190, 232, 18, 0, 7); x.stroke(); });
const photoTex = canvasTex(400, 300, x => { x.fillStyle = '#f8f9fa'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#e0ad72'; x.fillRect(14, 14, 372, 272);
  x.fillStyle = '#c99a62'; for (let i = 0; i < 30; i++) x.fillRect((i * 97) % 360 + 20, (i * 53) % 250 + 20, 30, 6);
  x.fillStyle = '#8d8577'; x.fillRect(14, 240, 372, 34); // road
  x.fillStyle = '#f1f3f5'; x.fillRect(250, 40, 100, 50); x.fillRect(330, 52, 34, 38); x.fillStyle = '#212529'; [262, 300, 344].forEach(px => x.fillRect(px, 86, 14, 12));
  x.fillStyle = '#7a5230'; for (let i = 0; i < 14; i++) { const k = i / 13; const px = lerp(90, 270, k) + (i % 2 ? 6 : -6), py = lerp(236, 104, k); x.save(); x.translate(px, py); x.rotate(0.9); x.fillRect(-4, -7, 8, 13); x.fillRect(-4, -11, 3, 3); x.fillRect(1, -11, 3, 3); x.restore(); } });
const noteTex = canvasTex(512, 188, x => { x.clearRect(0, 0, 512, 188); x.strokeStyle = '#495057'; x.fillStyle = '#495057'; x.font = '62px "Lucky"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.globalAlpha = 0.85; x.fillText('WALKED EAST', 256, 60); x.fillText('- LEO', 256, 140); x.globalAlpha = 0.4; x.lineWidth = 2; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(40 + i * 37, 20); x.lineTo(60 + i * 37, 26); x.stroke(); } });
const windowTex = canvasTex(256, 160, x => { const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#5aa0e8'); g.addColorStop(0.6, '#f3dfb8'); g.addColorStop(0.61, '#d9a86a'); g.addColorStop(1, '#c98f52'); x.fillStyle = g; x.fillRect(0, 0, 256, 160); });
const room = new THREE.Group(); const fanBlades = new THREE.Group();
{ const fl = box(12, 0.2, 10, mat(0x8d6e52)); fl.position.y = -0.1; room.add(fl); const wl = box(12, 7, 0.3, mat(0xe9dcc4)); wl.position.set(0, 3.5, -3.2); room.add(wl);
  const side = box(0.3, 7, 10, mat(0xdccfb4)); side.position.set(-4.2, 3.5, 0); room.add(side); const side2 = side.clone(); side2.position.x = 4.2; room.add(side2);
  const back = box(12, 7, 0.3, mat(0xe9dcc4)); back.position.set(0, 3.5, 3.6); room.add(back); const ceil = box(12, 0.2, 10, mat(0xf1e9d8)); ceil.position.y = 4.6; room.add(ceil);
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), new THREE.MeshStandardMaterial({ map: wallMapTex, roughness: 0.9 })); wm.position.set(-1.0, 2.5, -3.04); room.add(wm);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: windowTex })); win.position.set(2.4, 2.6, -3.04); room.add(win);
  const frame = box(2.0, 0.1, 0.1, wood); frame.position.set(2.4, 2.0, -3.0); room.add(frame);
  const table = box(2.6, 0.12, 1.4, wood); table.position.set(0, 0.82, 0); room.add(table); [[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]].forEach(([x, z]) => { const l = box(0.12, 0.8, 0.12, wood); l.position.set(x, 0.4, z); room.add(l); });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.47), new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.7 })); photo.rotation.x = -Math.PI / 2; photo.rotation.z = 0.12; photo.position.set(0.1, 0.885, 0.1); room.add(photo);
  const mugT = box(0.16, 0.2, 0.16, mat(0xe9ecef)); mugT.position.set(-0.7, 0.98, 0.2); room.add(mugT);
  const rod = box(0.06, 0.5, 0.06, dark); rod.position.set(0, 4.3, 0.3); room.add(rod); fanBlades.position.set(0, 4.05, 0.3); for (let i = 0; i < 4; i++) { const b = box(1.4, 0.04, 0.22, wood); b.position.x = 0.7; const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; p.add(b); fanBlades.add(p); } room.add(fanBlades);
  const lamp = new THREE.PointLight(0xffe2b8, 20, 14); lamp.position.set(0.3, 4.0, 1.0); room.add(lamp); }
scene.add(room);

// ---------- cast ----------
const leo = makeLeo(); const LU = leo.userData;
const bootM = mat(0x8a5a2b);
[LU.legL, LU.legR].forEach(l => { const b = l.children[1]; b.material = bootM; b.scale.set(1.12, 0.48, 1.18); b.position.set(0, -1.8, 0.06); });
{ const cap = box(1.46, 0.36, 1.46, mat(0xc8a46e)); cap.position.y = 1.45; LU.headG.add(cap); const brim = box(1.3, 0.1, 0.7, mat(0xb38f5a)); brim.position.set(0, 1.3, 0.9); LU.headG.add(brim); }
const roll = box(1.7, 0.5, 0.5, tarpM); roll.position.set(0, 3.7, -0.78); LU.body.add(roll);
const mask = box(1.36, 0.55, 0.14, mat(0xf76707)); mask.position.set(0, 0.38, 0.68); LU.headG.add(mask);
const wrap = box(2.5, 2.5, 1.45, tarpM); wrap.position.y = 3.0; LU.body.add(wrap);
const blanket = box(2.5, 2.4, 1.4, mat(0x7c8aa0)); blanket.position.y = 3.0; LU.body.add(blanket);
const heldMap = box(1.9, 1.3, 0.05, mapM); heldMap.position.set(0, 3.2, 1.35); heldMap.rotation.x = -0.45; LU.body.add(heldMap);
const held = {};
function holdable(name, obj, s = 2.78) { scene.remove(obj); obj.scale.setScalar(s); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); LU.armR.add(p); held[name] = p; return p; }
holdable('bottle', makeBottle()); holdable('mirror', mirrorItem.clone()); holdable('light', flashlight.clone());
{ const c = new THREE.Group(); const b = box(0.24, 0.3, 0.12, mat(0x5c940d)); b.position.y = 0.15; c.add(b); const cp = box(0.08, 0.08, 0.08, dark); cp.position.y = 0.33; c.add(cp); scene.add(c); holdable('canteen', c); }
held.mirror.children[0].rotation.x = Math.PI / 2;
function heldOff() { Object.values(held).forEach(h => h.visible = false); roll.visible = mask.visible = wrap.visible = blanket.visible = heldMap.visible = false; }
function hold(name, armR) { const h = held[name]; h.visible = true; h.rotation.x = -armR; }
const beamGeo = new THREE.CylinderGeometry(1.4, 0.08, 1, 12, 1, true); beamGeo.translate(0, 0.5, 0); beamGeo.rotateX(Math.PI / 2);
const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff3bf, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })); scene.add(beam);
// pickup driver: grey cap, sunglasses, red vest
const driver = makeLeo(); { const u = driver.userData; u.body.children[2].material = mat(0xc92a2a); u.armL.children[0].material.color.set(0xdee2e6); u.legL.children[0].material.color.set(0x5c5f66);
  u.headG.children[1].material.color.set(0x343a40); const cap = box(1.48, 0.36, 1.48, mat(0x868e96)); cap.position.y = 1.45; u.headG.add(cap); const brim = box(1.3, 0.1, 0.7, mat(0x6c757d)); brim.position.set(0, 1.3, 0.9); u.headG.add(brim);
  const gl = box(1.15, 0.24, 0.1, new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6, roughness: 0.2 })); gl.position.set(0, 0.78, 0.68); u.headG.add(gl); }
// search leader: short black hair, yellow hard hat
const boss = makeLeo(); { const u = boss.userData; u.body.children[2].material.color.set(0x4c6ef5); u.legL.children[0].material.color.set(0x343a40); u.headG.children[1].material.color.set(0x111111);
  u.headG.children[2].material.color.set(0x111111); u.headG.children[2].scale.y = 0.5; u.headG.children[2].position.y = 1.15;
  const hat = box(1.55, 0.45, 1.55, mat(0xfcc419)); hat.position.y = 1.5; u.headG.add(hat); const hb = box(1.8, 0.1, 1.8, mat(0xfab005)); hb.position.y = 1.3; u.headG.add(hb);
  const vest = box(2.06, 1.4, 1.06, mat(0xfd7e14)); vest.position.y = 3.2; u.body.add(vest); }

function stand(x, z, ry = 0, y = null) { leo.visible = true; leo.position.set(x, y ?? groundH(x, z), z); leo.rotation.set(0, ry, 0); }
const face2 = (dx, dz) => Math.atan2(dx, dz);
function sitDown() { leo.position.y -= 0.25; }
// Leo in the driver's seat of the truck at (tx, ty)
function inCab(tx, ty = 0) { stand(tx + 2.05, -0.6, Math.PI / 2, ty + 1.21); }

const ALL = [leo, driver, boss, terrain, plane, farDunes, stormWall, sand, truck, ...bottles, dates, tarpFold, flashlight, mapItem, mirrorItem, shadeTarp, stakes, smallPrints, bootPrints, lonePrint, sos, stoneArrow,
  plane2, tower, ledge, ledgeTarp, sandPile, wtower, camp, gravel, roadside, pickup, dust, room, beam];
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);
function desert() { terrain.visible = plane.visible = farDunes.visible = true; }

// ---------- overlay ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
function strokeText(txt, x, y, size, fill = '#fff', align = 'center', lw = 0.16) {
  g2.font = `${size}px "Lucky"`; g2.textAlign = align; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size * lw; g2.strokeStyle = '#111'; g2.strokeText(txt, x, y); g2.fillStyle = fill; g2.fillText(txt, x, y);
}
function fit(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const w = g2.measureText(txt).width; return w > maxW ? size * maxW / w : size; }
function wrapT(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g2.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
function caption(caps, t) {
  const c = caps.find(c => t >= c.start - 0.05 && t < c.end + 0.3); if (!c) return;
  const size = VERT ? 46 : 40, lines = wrapT(c.text.toUpperCase(), size, W * 0.86); const k = ease(prog(t, c.start - 0.05, c.start + 0.12));
  const baseY = VERT ? H * 0.70 : H - 70; lines.forEach((l, i) => { g2.save(); g2.globalAlpha = k; strokeText(l, W / 2, baseY - (lines.length - 1 - i) * 48 + (1 - k) * 10, size, '#fff'); g2.restore(); });
}
function hud(txt, t, t0, x = 70, y = 70, size = 64, color = '#ffd43b', align = 'left') { if (t < t0) return; const k = clamp((t - t0) / 0.25); const s = 1 + Math.sin(k * Math.PI) * 0.25;
  size = fit(txt, size, align === 'center' ? W * 0.86 : W - x - 30);
  g2.save(); g2.translate(x, y); g2.scale(s, s); strokeText(txt, 0, 0, size, color, align); g2.restore(); }
function popItem(txt, t, t0, i, col = '#fff') { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.3)); const x = W - 40, y = (VERT ? 170 : 110) + i * 58;
  g2.save(); g2.globalAlpha = k; g2.translate(x + (1 - k) * 80, y); g2.fillStyle = 'rgba(20,20,30,0.75)'; g2.strokeStyle = '#ffd43b'; g2.lineWidth = 4;
  g2.font = '28px "Lucky"'; const w = g2.measureText(txt).width + 36; g2.beginPath(); g2.roundRect(-w, -22, w, 44, 10); g2.fill(); g2.stroke(); strokeText(txt, -w / 2, 2, 28, col, 'center', 0.1); g2.restore(); }
function vignette(a = 0.35) { const gr = g2.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function fade(a, col = '0,0,0') { if (a <= 0) return; g2.fillStyle = `rgba(${col},${clamp(a)})`; g2.fillRect(0, 0, W, H); }
function heat(a) { if (a <= 0) return; const gr = g2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(255,190,90,${a * 0.5})`); gr.addColorStop(1, `rgba(255,140,40,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function arrow(x, y, len, col = '#ffd43b') { g2.save(); g2.strokeStyle = '#111'; g2.lineWidth = 16; g2.lineCap = 'round'; const path = () => { g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x + len, y); g2.moveTo(x + len - 22, y - 20); g2.lineTo(x + len, y); g2.lineTo(x + len - 22, y + 20); };
  path(); g2.stroke(); g2.strokeStyle = col; g2.lineWidth = 8; path(); g2.stroke(); g2.restore(); }
const _v = new THREE.Vector3();
function screenOf(obj, off = [0, 0, 0]) { obj.getWorldPosition(_v); _v.x += off[0]; _v.y += off[1]; _v.z += off[2]; _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H, _v.z < 1]; }
function glint(x, y, s) { g2.save(); g2.translate(x, y); g2.fillStyle = 'rgba(255,255,240,0.95)'; g2.shadowColor = '#fff'; g2.shadowBlur = 30;
  g2.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? s * 0.18 : s; g2.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g2.fill(); g2.restore(); }
const TOPY = VERT ? 200 : 150;

// ---------- scenes ----------
const S = {};
const HOOK = { x: 22, z: -20 }, HD = [0.55, 0.83];

S[1] = (t, D) => { // hook: dawn of day 4, last bottle against the rising sun
  setSky('ddawn', 'dday', 0.12 * prog(t, 0, D)); fogR(50, 280); desert();
  const stopT = cs(1) - 0.2, resumeT = cs(2) - 0.1; const walkT = t < stopT ? t : t < resumeT ? stopT : stopT + (t - resumeT);
  const x = HOOK.x + HD[0] * walkT * 0.8, z = HOOK.z + HD[1] * walkT * 0.8;
  const walking = t < stopT || t > resumeT; roll.visible = true;
  if (walking) { stand(x, z, face2(HD[0], HD[1])); const ph = t * 6; const aR = Math.sin(ph) * 0.5; pose(leo, { walk: ph, walkAmt: 1, armR: aR }); hold('bottle', aR); face(leo, 'determined'); }
  else { stand(x, z, face2(-HD[0], -HD[1])); const up = ease(prog(t, stopT, stopT + 0.6)); const aR = lerp(0, -2.5, up); pose(leo, { armR: aR, armL: 0, headX: -0.25 * up }); hold('bottle', aR); face(leo, 'worried'); }
  const lp = leo.position;
  if (t < stopT) { const k = ease(prog(t, 0, stopT)); cam(lp.x - 3.2 - k * 10, lp.y + 2.2 + k * 20, lp.z + 3.4 + k * 2, lp.x, lp.y + 1.1 - k * 0.9, lp.z, 42); }
  else if (t < resumeT) { leo.updateMatrixWorld(true); held.bottle.children[0].getWorldPosition(_v); const b = _v.clone(); cam(b.x + HD[0] * 1.5 + HD[1] * 0.35, b.y - 0.25, b.z + HD[1] * 1.5 - HD[0] * 0.35, b.x, b.y + 0.15, b.z, 34); }
  else cam(lp.x + HD[0] * 3.6 + 0.6, lp.y + 0.35, lp.z + HD[1] * 3.6 - 0.3, lp.x, lp.y + 1.2, lp.z, 44);
  return () => { heat(0.08); vignette(0.4); hud('DAY 4', t, 0.25); hud('40 MILES', t, 1.4, 70, 140, 50, '#fff'); hud('WATER: 1 BOTTLE', t, cs(1) + 0.3, 70, 205, 46, '#4dabf7');
    if (t > D - 1.7) { const k = ease(prog(t, D - 1.7, D - 1.4)); g2.save(); g2.globalAlpha = k; const sz = fit('STRANDED IN THE DESERT', 96, W * 0.9); strokeText('STRANDED IN THE DESERT', W / 2, H * 0.42, sz * (1.2 - 0.2 * k), '#ffd8a8', 'center', 0.14); g2.restore(); }
    else caption(this_caps, t); };
};

S[2] = (t, D) => { // how it started: the truck, the wall of sand, stuck in the riverbed
  desert(); const stopT = cs(4) + 2.0; const v = 4.5;
  const tx = t < stopT ? TRUCK.x - (stopT - t) * v + Math.max(0, stopT - t - 0) * 0 : TRUCK.x;
  const storm = ease(prog(t, cs(4) - 0.5, cs(4) + 1.2)) * (1 - ease(prog(t, cs(5) - 0.6, cs(5) + 0.3)));
  if (t < cs(5) - 0.3) { setSky('dday', 'dstorm', storm); fogR(lerp(60, 2, storm), lerp(300, 34, storm)); } else { setSky('dstorm', 'dday', ease(prog(t, cs(5) - 0.3, cs(5) + 0.5))); fogR(60, 300); }
  const buried = t > cs(5) - 0.3; truckAt(tx, buried);
  if (t < cs(4) + 1.5) setWall(tx - 46 + Math.max(0, t - cs(3)) * 9.5, 1);
  if (storm > 0.3) setSand(t, tx, 0, 1);
  shake = (t < stopT ? 0.012 : 0) + storm * 0.05;
  const lpos = () => leo.position;
  if (t < cs(1)) { inCab(tx); face(leo, 'happy'); pose(leo, { sit: true, armL: -1.2, armR: -1.2 + Math.sin(t * 2) * 0.05 }); cam(tx + 4.2, 2.75, -3.6, tx + 2.05, 2.5, -0.6, 36); }
  else if (t < cs(2)) { inCab(tx); face(leo, 'neutral'); pose(leo, { sit: true, armL: -1.2, armR: -1.2 }); const k = ease(prog(t, cs(1), cs(2))); cam(tx + 14 - k * 3, 6 + k, 18, tx + 1, 1.6, 0, 42); }
  else if (t < cs(3)) { inCab(tx); face(leo, 'neutral'); pose(leo, { sit: true, armL: -1.2, armR: -1.2 }); cam(tx + 1.58, 2.85, 0.3, tx + 12, 2.0, -0.2, 52); }
  else if (t < cs(4)) { inCab(tx); const look = t > cs(3) + 1.6; face(leo, look ? 'scared' : 'worried'); pose(leo, { sit: true, armL: -1.2, armR: -1.2, headY: look ? 0.9 : 0.4 });
    if (!look) cam(tx + 4.8, 3.3, -3.6, tx - 30, 7, 0, 42); else cam(tx + 3.3, 2.7, -1.9, tx + 2.05, 2.55, -0.6, 34); }
  else if (t < cs(5)) { if (t < stopT) { inCab(tx); face(leo, 'scared'); pose(leo, { sit: true, armL: -1.2, armR: -1.2 }); } cam(tx + 8, 4, 11, tx + 1, 1.8, 0, 46); }
  else if (t < cs(6)) { stand(TRUCK.x + 0.3, -3.3, face2(1, 1)); face(leo, 'worried'); pose(leo, { headX: 0.35, armL: 0, armR: 0 }); const k = ease(prog(t, cs(5), cs(6)));
    cam(TRUCK.x + 7.5 + k * 0.6, 2.6, -8.5, TRUCK.x + 1.2, 0.7, -2.0, 44); }
  else { inCab(TRUCK.x, -0.55); const tap = Math.max(0, Math.sin((t - cs(6)) * 7)); face(leo, 'worried'); pose(leo, { sit: true, armL: -0.3, armR: -1.35 - tap * 0.15, armRz: 0.15, headY: -0.35 });
    TU.radioLED.material.color.set(Math.sin(t * 40) > 0 ? 0x69db7c : 0x2b8a3e); cam(TRUCK.x + 3.25, 2.25, 0.95, TRUCK.x + 2.3, 1.75, -0.35, 46); }
  return () => { vignette(0.3); if (t > cs(1) && t < cs(3)) hud('3 MONTHS LATER', t, cs(1) + 0.1, W / 2, TOPY, 60, '#fff', 'center'); if (t > cs(3)) hud('DAY 1', t, cs(3) + 0.1); caption(this_caps, t); };
};

const IC = { x: TRUCK.x + 0.8, z: 4.1 };
const ITEMS = [[bottles[0], -0.75, -0.3], [bottles[1], -0.45, -0.3], [bottles[2], -0.15, -0.3], [bottles[3], 0.15, -0.3], [dates, 0.6, -0.3], [tarpFold, -0.6, 0.35], [flashlight, -0.05, 0.35], [mapItem, 0.45, 0.35], [mirrorItem, 0.95, 0.35]];
function layItems(t, times) { ITEMS.forEach(([o, x, z], i) => { const t0 = times[i]; if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.3)); o.visible = true; o.position.set(IC.x + x, (1 - k) * 0.5 + (o === flashlight ? 0.05 : o === mapItem ? 0.01 : o === mirrorItem ? 0.03 : o === tarpFold ? 0.06 : 0), IC.z + z); o.rotation.set(0, 0, 0); });
  bottles.forEach(b => b.userData.water.visible = true); }

S[3] = (t, D) => { // taking stock at midday
  setSky('dday'); fogR(60, 300); desert();
  const open = ease(prog(t, 0.5, 1.6)); stuckTruck(t < cs(1) ? open : 1);
  const L1 = this_caps[1] || { start: 0, end: 1 }, L2 = this_caps[2] || { start: 0, end: 1 };
  const s1 = (L1.end - L1.start) / 5, s2 = (L2.end - L2.start) / 4;
  const times = [0, 1, 2, 3, 4].map(i => L1.start + i * s1).concat([0, 1, 2, 3].map(i => L2.start + i * s2));
  if (t < cs(1)) { stand(TRUCK.x - 5.3, 1.4, Math.PI / 2); face(leo, t > cs(0) + 2 ? 'worried' : 'neutral'); pose(leo, { armL: -0.4 * (1 - open), armR: -1.0 * (1 - open) - 0.1 }); cam(TRUCK.x - 9.2, 2.3, 2.2, TRUCK.x - 3.2, 1.3, -0.2, 42); }
  else if (t < cs(3)) { layItems(t, times); cam(IC.x + 0.1, 2.6, IC.z + 1.5, IC.x + 0.1, 0, IC.z, 42); }
  else { const hk = ease(prog(t, cs(5) - 0.6, cs(5) + 1.0)); if (t > cs(5) - 0.6) hangTarp(hk); ITEMS.slice(0, 5).forEach(([o, x, z]) => { o.visible = true; o.position.set(TRUCK.x - 3.0 + x * 0.5, 0, 3.3 + z * 0.5); });
    if (t < cs(5) + 1.0) { stand(TRUCK.x - 1.2, 3.0, face2(0.3, 1)); face(leo, 'worried'); pose(leo, { armR: -2.9, armRz: 0.5, headX: -0.15 }); }
    else { stand(TRUCK.x - 1.2, 2.4, Math.PI / 2); face(leo, 'sleep'); pose(leo, { lie: true, armL: -0.1, armR: -0.1 }); leo.position.y += 0.05; }
    if (t < cs(5)) cam(TRUCK.x + 7, 3.2, 11, TRUCK.x - 1, 1.6, 1.5, 44); else cam(TRUCK.x + 5.5, 1.6, 8.5, TRUCK.x - 1.2, 0.8, 2.3, 42); }
  return () => { heat(t > cs(3) ? 0.12 : 0.05); vignette(0.25);
    if (t < cs(1)) { popItem('DRILLS', t, 1.8, 0); popItem('SHOVELS', t, 2.4, 1); popItem('WATER: 0', t, cs(0) + 2.6, 2, '#ff6b6b'); }
    else if (t < cs(3)) ['WATER x4', '', '', '', 'BAG OF DATES', 'TARP', 'FLASHLIGHT', 'MAP', 'DOOR MIRROR'].forEach((x, i) => { if (x) popItem(x, t, times[i], i < 4 ? 0 : i - 3); });
    if (t > cs(3) && t < cs(5) + 0.4) { hud('RULE #3:', t, cs(3) + 0.2, W / 2, TOPY - 20, 56, '#fff', 'center'); hud('REST IN THE SHADE AT MIDDAY', t, cs(3) + 0.8, W / 2, TOPY + 50, 60, '#ffa94d', 'center');
      if (t > cs(4) + 0.2) { hud('MOVE IN THE COOL MORNING AND EVENING', t, cs(4) + 0.2, W / 2, TOPY + 118, 38, '#fff', 'center'); hud('KEEP YOUR SKIN COVERED', t, cs(4) + 1.2, W / 2, TOPY + 166, 38, '#fff', 'center'); } }
    caption(this_caps, t); };
};

S[4] = (t, D) => { // the cold night; footprints in the morning
  desert(); stuckTruck(); hangTarp(1); const LX = TRUCK.x - 1.2, LZ = 1.85;
  if (t < cs(2)) { const n = ease(prog(t, 0, 1.4)); setSky('ddusk', 'night', n); fogR(40, 260);
    stand(LX, LZ, 0); wrap.visible = true; face(leo, t > cs(1) + 0.5 ? 'scared' : 'worried'); pose(leo, { sit: true, armL: -0.3, armR: -0.3, headY: t > cs(1) + 0.5 ? -1.0 : 0, headX: Math.sin(t * 40) * 0.02 }); sitDown(); leo.position.x += Math.sin(t * 37) * 0.01;
    if (t > cs(1) + 1.4) { beam.visible = true; beam.position.set(LX - 0.3, 0.75, LZ + 0.3); beam.lookAt(LX - 9, 0.3, LZ + 4); beam.scale.set(1, 1, 9); }
    if (t < cs(1)) { const k = ease(prog(t, 0, cs(1))); cam(TRUCK.x + 6.5 + k, 1.0, 4.6, TRUCK.x - 1.2, 2.0 + k, 1.2, 52); }
    else cam(LX - 0.5, 0.85, LZ + 1.6, LX - 0.05, 1.0, LZ, 40); }
  else { setSky('ddawn'); fogR(50, 280); showPrints(); const k = ease(prog(t, cs(2), D)); cam(TRUCK.x + 0.01, 20 + k * 5, 2.5 + k, TRUCK.x, 0, 0.2, 45); }
  return () => { vignette(0.5); if (t > 0.9 && t < cs(2)) hud('NIGHT 1', t, 0.9, 70, 70, 64, '#a5d8ff'); if (t > cs(2)) hud('DAY 2', t, cs(2) + 0.3); caption(this_caps, t); };
};

S[5] = (t, D) => { // following the tracks up the dune
  setSky('dday'); fogR(60, 320); desert(); stuckTruck(); hangTarp(1); showPrints(); showTower(); const [dx, dz] = TRAIL_DIR;
  const T0 = trailPts[0], walk = prog(t, cs(1), cs(2) + 0.8);
  const bootN = BOOT.length - 1; showBoots(t < cs(1) ? 1 : 1 + walk * bootN);
  if (t < cs(1)) { const b0 = BOOT[0]; const L0 = Math.hypot(b0.x - CLOSE.x, b0.z - CLOSE.z), ex = (b0.x - CLOSE.x) / L0, ez = (b0.z - CLOSE.z) / L0; stand(b0.x + ex * 0.6, b0.z + ez * 0.6, face2(-ex, -ez)); face(leo, 'worried'); pose(leo, { lean: 0.55, headX: 0.5, armL: -0.6, armR: -0.6 });
    const p = BOOT[0]; cam(CLOSE.x - ex * 1.1 + ez * 0.25, 0.85, CLOSE.z - ez * 1.1 - ex * 0.25, (CLOSE.x + p.x) / 2, 0.15, (CLOSE.z + p.z) / 2, 42); }
  else if (t < cs(2) + 0.8) { const x = lerp(T0[0], DTOP.x, walk) - dz * 0.75, z = lerp(T0[1], DTOP.z, walk) + dx * 0.75; stand(x, z, face2(dx, dz)); face(leo, 'determined'); pose(leo, { walk: t * 6, walkAmt: 1 });
    const lp = leo.position; cam(lp.x - dx * 5 + dz * 2.2, lp.y + 5.5, lp.z - dz * 5 - dx * 2.2, lp.x + dx * 2, lp.y + 0.6, lp.z + dz * 2, 46); }
  else if (t < cs(3)) { stand(DTOP.x + dx * 0.9 - dz * 0.75, DTOP.z + dz * 0.9 + dx * 0.75, face2(dx, dz)); face(leo, 'worried'); pose(leo, { headX: 0.45, headY: Math.sin(t * 1.2) * 0.4 });
    cam(DTOP.x - dx * 3.4 + dz * 1.5, DTOP.h + 3.2, DTOP.z - dz * 3.4 - dx * 1.5, DTOP.x + dx * 0.4, DTOP.h, DTOP.z + dz * 0.4, 42); }
  else if (t < cs(4)) { stand(DTOP.x, DTOP.z, face2(dx, dz) + Math.sin(t * 0.8) * 0.8); face(leo, 'worried'); pose(leo, { headY: Math.sin(t * 1.5) * 0.5 });
    const a = (t - cs(3)) * 0.35 + 0.5; cam(DTOP.x + Math.cos(a) * 10, DTOP.h + 4, DTOP.z + Math.sin(a) * 10, DTOP.x, DTOP.h + 0.8, DTOP.z, 44); }
  else { const tw = [TOWER.x - DTOP.x, TOWER.z - DTOP.z]; const L = Math.hypot(...tw), ux = tw[0] / L, uz = tw[1] / L; stand(DTOP.x, DTOP.z, face2(ux, uz));
    if (t < cs(5)) { face(leo, 'happy'); pose(leo, { armR: -1.6, headX: -0.05 }); cam(DTOP.x - ux * 3.6 - uz * 1.2, DTOP.h + 3.4, DTOP.z - uz * 3.6 + ux * 1.2, TOWER.x, 6, TOWER.z, 32); }
    else { heldMap.visible = true; face(leo, 'determined'); pose(leo, { armL: -1.25, armR: -1.25, headX: 0.35 }); cam(DTOP.x - ux * 1.2 + uz * 0.7, DTOP.h + 2.4, DTOP.z - uz * 1.2 - ux * 0.7, DTOP.x + ux * 1.5, DTOP.h + 0.6, DTOP.z + uz * 1.5, 42); } }
  return () => { vignette(0.25); hud('DAY 2', t, 0.2);
    if (t > cs(4) + 0.6 && t < cs(5)) { const [sx, sy, ok] = screenOf(tower, [0, 30, 0]); if (ok) { const y = clamp(sy, 120, H * 0.5); hud('MINING CAMP', t, cs(4) + 0.6, clamp(sx, 200, W - 200), y - 10, 48, '#ffd43b', 'center'); if (t > cs(4) + 0.9) arrow(clamp(sx, 200, W - 200) - 70, y + 45, 140); } }
    if (t > cs(5)) { const k = ease(prog(t, cs(5), cs(5) + 0.4)); const bw = W * 0.74, bh = VERT ? H * 0.28 : H * 0.42, bx = (W - bw) / 2, by = VERT ? H * 0.14 : H * 0.17;
      g2.save(); g2.globalAlpha = k; g2.fillStyle = '#f1e3c2'; g2.strokeStyle = '#6b4423'; g2.lineWidth = 6; g2.beginPath(); g2.roundRect(bx, by, bw, bh, 12); g2.fill(); g2.stroke();
      g2.setLineDash([14, 10]); g2.strokeStyle = '#6b4423'; g2.lineWidth = 6; g2.beginPath(); g2.moveTo(bx + bw * 0.06, by + bh * 0.8); g2.lineTo(bx + bw * 0.3, by + bh * 0.72); g2.lineTo(bx + bw * 0.86, by + bh * 0.42); g2.stroke(); g2.setLineDash([]);
      g2.strokeStyle = '#e03131'; g2.lineWidth = 7; const xx = bx + bw * 0.3, yy = by + bh * 0.72; g2.beginPath(); g2.moveTo(xx - 14, yy - 14); g2.lineTo(xx + 14, yy + 14); g2.moveTo(xx + 14, yy - 14); g2.lineTo(xx - 14, yy + 14); g2.stroke();
      g2.fillStyle = '#9c3f24'; g2.fillRect(bx + bw * 0.66, by + bh * 0.3, bw * 0.04, bh * 0.25); g2.fillStyle = '#1c7ed6'; g2.fillRect(bx + bw * 0.82, by + bh * 0.3, bw * 0.08, bh * 0.16);
      strokeText('YOU', xx, yy + 40, 30, '#fff', 'center', 0.12); strokeText('MINING CAMP', bx + bw * 0.62, by + bh * 0.15, fit('MINING CAMP', 40, bw * 0.5), '#ffd43b', 'center', 0.12); arrow(bx + bw * 0.62 + fit('MINING CAMP', 40, bw * 0.5) * 3.4, by + bh * 0.15, 50);
      g2.restore(); }
    caption(this_caps, t); };
};

S[6] = (t, D) => { // signals: SOS, the plane, the last bottle
  desert(); stuckTruck(); hangTarp(1); showPrints(); const dusk = t > cs(5);
  if (dusk) { setSky('ddusk'); fogR(50, 260); } else { setSky('dday'); fogR(60, 300); }
  showSOS(t < cs(1) ? 0 : t < cs(2) ? prog(t, cs(1), cs(2) - 0.3) : 1);
  const px = t < cs(4) ? lerp(-110, 30, prog(t, cs(2), cs(4))) : lerp(30, 150, prog(t, cs(4), cs(5) + 1)), pz = t < cs(4) ? -40 : lerp(-40, -150, prog(t, cs(4), cs(5) + 1));
  plane2.visible = t > cs(2) && t < cs(5); plane2.position.set(px, 34, pz); plane2.rotation.y = t < cs(4) ? 0 : -0.6; plane2.userData.prop.rotation.x = t * 40;
  const SX = TRUCK.x + 3.5, SZ = 6.0;
  if (t < cs(1)) { stand(TRUCK.x - 1.2, 2.1, face2(1, 0.6)); face(leo, 'determined'); pose(leo, { sit: true, armL: -0.5, armR: -0.5 }); sitDown(); cam(TRUCK.x + 5.5, 0.9, 3.0, TRUCK.x - 1.2, 0.9, 2.0, 42); }
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2) - 0.3); stand(TRUCK.x - 4 + k * 8.8, 5.6 + Math.sin(k * 20) * 0.3, face2(1, 0)); face(leo, 'determined'); pose(leo, { walk: t * 7, walkAmt: 0.8, armL: -1.0, armR: -1.0, lean: 0.25 });
    cam(TRUCK.x + 0.5, 22, 15, TRUCK.x + 0.5, 0, 5.5, 45); }
  else if (t < cs(3)) { stand(SX, SZ, face2(-0.6, -1)); face(leo, 'happy'); pose(leo, { headX: -0.7, armR: -2.8 + Math.sin(t * 10) * 0.4, armL: -2.8 + Math.cos(t * 10) * 0.4 }); cam(SX + 3.6, 1.1, SZ + 1.4, lerp(SX, px, 0.5), lerp(1.6, 30, 0.5), lerp(SZ, pz, 0.5), 62); }
  else if (t < cs(4)) { stand(SX, SZ, face2(-0.3, -1)); const aR = -2.3; face(leo, 'determined'); pose(leo, { armR: aR + Math.sin(t * 12) * 0.1, armL: 0, headX: -0.4 }); hold('mirror', aR);
    const lp = leo.position, fx = -0.287, fz = -0.958; cam(lp.x + fx * 2.0 + 0.958 * 1.0, lp.y + 1.3, lp.z + fz * 2.0 - 0.287 * 1.0, lp.x + 0.958 * 0.45, lp.y + 1.75, lp.z - 0.287 * 0.45, 42); }
  else if (t < cs(5)) { stand(SX, SZ, face2(1, -1)); face(leo, 'worried'); pose(leo, { headX: -0.3, armR: -0.2 }); const lp = leo.position; cam(lp.x - 3.0, lp.y + 0.9, lp.z + 1.0, px, 34, pz, 44); }
  else { bottles.forEach((b, i) => { b.visible = true; b.position.set(TRUCK.x + 4.6 + i * 0.32, 0, -1.7); b.rotation.set(0, 0, 0); b.userData.water.visible = i === 3; });
    stand(TRUCK.x + 5.1, -3.2, 0); face(leo, 'worried'); pose(leo, { sit: true, armL: -0.5, armR: -0.5, headX: 0.4 }); sitDown();
    cam(TRUCK.x + 5.1, 1.0, 0.4, TRUCK.x + 5.1, 0.6, -2.0, 42); }
  return () => { vignette(0.3); if (t > cs(2) - 0.2) hud('DAY 3', t, cs(2) - 0.2);
    if (t > cs(3) && t < cs(4)) { const [sx, sy, ok] = screenOf(held.mirror); const f = 0.5 + 0.5 * Math.sin(t * 25); if (ok) glint(sx, sy, 40 + f * 50); }
    if (t > cs(5)) hud('WATER: 1 BOTTLE', t, cs(5) + 0.4, W / 2, TOPY, 64, '#ff6b6b', 'center'); caption(this_caps, t); };
};

S[7] = (t, D) => { // the note, the night walk, the second storm
  desert();
  if (t < cs(2)) { setSky('ddusk'); fogR(50, 260); stuckTruck(); hangTarp(1); showPrints(); showSOS(1); showTower();
    const arrK = prog(t, cs(1) + 2.2, cs(1) + 3.2); stoneArrow.visible = t > cs(1) + 2.2; stoneArrow.children.forEach((b, i) => b.visible = i < arrK * 9.9);
    TU.note.visible = t > cs(1) + 0.3; TU.note.material.map = noteTex; TU.note.material.opacity = clamp((t - cs(1) - 0.3) / 1.2);
    if (t < cs(1)) { stand(TRUCK.x + 4, -2.4, face2(-1, -1.4)); face(leo, 'determined'); pose(leo, {}); cam(TRUCK.x + 9, 2.0, 2.5, TRUCK.x + 1, 2.0, -3, 44); }
    else if (t < cs(1) + 2.2) { stand(TRUCK.x + 3.6, -2.2, Math.PI); face(leo, 'determined'); pose(leo, { armR: -1.6 + Math.sin(t * 14) * 0.15 }); cam(TRUCK.x + 2.6, 1.3, -3.6, TRUCK.x + 2.6, 1.2, -1.3, 40); }
    else { stand(stoneArrow.position.x - 0.8, stoneArrow.position.z + 0.9, face2(1, -0.5)); face(leo, 'determined'); pose(leo, { lean: 0.5, armR: -0.9, armL: -0.6 }); const p = stoneArrow.position; cam(p.x + 0.9, 3.2, p.z + 3.0, p.x + 1.0, 0, p.z, 40); } }
  else if (t < cs(3)) { setSky('night'); fogR(40, 300); showTower(); const k = prog(t, cs(2), cs(3)); stand(14 + k * 8, 8, Math.PI / 2); roll.visible = true; face(leo, 'determined'); pose(leo, { walk: t * 5, walkAmt: 0.9 });
    const lp = leo.position; cam(lp.x - 5.5, lp.y + 0.35, lp.z + 3.4, lp.x + 30, lp.y + 3.5, lp.z - 6, 48); }
  else { ledge.visible = true; const storm = ease(prog(t, cs(4), cs(5) + 1.2)); setSky('ddawn', 'dstorm', storm); fogR(lerp(50, 4, storm), lerp(280, 55, storm)); showTower(); ledgeTarp.visible = true;
    const flap = t > cs(4) ? Math.sin(t * 22) * 0.12 * (0.4 + storm) : 0; ledgeTarp.position.set(LEDGE.x, LY + 2.4 - (t > cs(5) ? 0.2 : 0), LEDGE.z + 1.4); ledgeTarp.rotation.set(0.55 + flap, 0, flap * 0.5);
    if (t > cs(4)) setWall(LEDGE.x + 95 - (t - cs(4)) * 7, -1); if (storm > 0.4) setSand(t, LEDGE.x, LEDGE.z, -1, LY);
    if (t < cs(4) - 0.6) { const k = prog(t, cs(3), cs(4) - 0.6); stand(LEDGE.x + lerp(-4, -0.6, k), LEDGE.z + lerp(4, 0.2, k), face2(1, -1)); face(leo, 'worried'); pose(leo, k < 1 ? { walk: t * 5, walkAmt: 0.8, lean: k * 0.4 } : {});
      cam(LEDGE.x - 9, LY + 3.5, LEDGE.z + 9, LEDGE.x + 10, LY + 3, LEDGE.z - 2, 42); }
    else if (t < cs(5)) { stand(LEDGE.x, LEDGE.z + 0.3, Math.PI / 2); face(leo, t > cs(4) + 0.6 ? 'scared' : 'sleep'); pose(leo, { lie: true, headX: t > cs(4) + 0.6 ? 0.5 : 0 }); leo.position.y += 0.05;
      cam(LEDGE.x + 0.4, LY + 1.4, LEDGE.z + 3.8, LEDGE.x - 0.2, LY + 0.7, LEDGE.z + 0.4, 42); }
    else { const tw = [TOWER.x - LEDGE.x, TOWER.z - LEDGE.z]; const L = Math.hypot(...tw), ux = tw[0] / L, uz = tw[1] / L; stand(LEDGE.x + 0.4, LEDGE.z + 3.0, face2(ux, uz)); face(leo, 'scared'); pose(leo, { armL: -0.5, armR: -0.5, armLz: -0.3, armRz: 0.3 });
      const lp = leo.position; cam(lp.x - ux * 4.5 - uz * 0.6, lp.y + 2.0, lp.z - uz * 4.5 + ux * 0.6, lp.x + ux * 20, lp.y + 3.5, lp.z + uz * 20, 44); } }
  return () => { vignette(0.4); if (t > cs(2) && t < cs(3)) hud('NIGHT 3', t, cs(2) + 0.2, 70, 70, 64, '#a5d8ff'); if (t > cs(3)) hud('DAY 4', t, cs(3) + 0.2); caption(this_caps, t); };
};

S[8] = (t, D) => { // riding out the storm, then a light in the dusk
  desert(); ledgeTarp.visible = false; ledge.visible = true;
  const clear = ease(prog(t, cs(2) - 0.5, cs(2) + 1.5)); const night = ease(prog(t, cs(4), D));
  if (clear < 1) setSky('dstorm', 'ddusk', clear); else setSky('ddusk', 'night', night * 0.6);
  fogR(lerp(1.2, 60, clear), lerp(16, 300, clear));
  if (clear < 0.95) setSand(t, LEDGE.x, LEDGE.z + 2, -1, LY, 30);
  const pile = ease(prog(t, cs(1), cs(2))); sandPile.visible = true; sandPile.position.set(LEDGE.x + 0.4, LY + 0.1 * (0.3 + pile), LEDGE.z + 1.0); sandPile.scale.set(1, 0.2 + pile * 0.65, 1);
  wtower.visible = true; wtower.position.set(150, 0, 8); const lit = blink(t, prog(t, cs(4), cs(4) + 0.3));
  shake = clear < 0.9 ? 0.02 : 0;
  if (t < cs(2) + 0.6) { stand(LEDGE.x, LEDGE.z + 0.15, 0); mask.visible = true; face(leo, t > cs(1) ? 'worried' : 'scared'); pose(leo, { sit: true, armL: -0.9, armR: -0.9, armLz: 0.5, armRz: -0.5 }); sitDown();
    if (t < cs(1)) cam(LEDGE.x + 0.5, LY + 1.0, LEDGE.z + 2.2, LEDGE.x, LY + 0.9, LEDGE.z, 40); else cam(LEDGE.x + 1.6, LY + 1.5, LEDGE.z + 3.6, LEDGE.x + 0.1, LY + 0.5, LEDGE.z + 0.5, 42); }
  else if (t < cs(3)) { stand(LEDGE.x + 0.6, LEDGE.z + 2.2, face2(0.4, 1)); face(leo, 'worried'); pose(leo, { headX: -0.1 }); cam(LEDGE.x + 5, LY + 2.6, LEDGE.z + 9, LEDGE.x, LY + 1.4, LEDGE.z, 44); }
  else if (t < cs(4)) { const a = (t - cs(3)) * 0.75; stand(LEDGE.x + 2, LEDGE.z + 4, a * 1.2 + 1); face(leo, 'worried'); pose(leo, { headY: Math.sin(t * 2) * 0.3 }); const lp = leo.position; cam(lp.x + Math.cos(a) * 7, lp.y + 2.4, lp.z + Math.sin(a) * 7, lp.x, lp.y + 1.0, lp.z, 44); }
  else { stand(LEDGE.x + 2, LEDGE.z + 4, face2(150 - LEDGE.x, 8 - LEDGE.z)); face(leo, 'happy'); const lp = leo.position;
    if (t < cs(4) + 2.6) cam(lp.x - 0.5, lp.y + 1.8, lp.z + 0.5, 150, 11.8, 8, 7); else cam(lp.x - 3.0, lp.y + 1.6, lp.z + 2.4, 150, 8, 8, 40); }
  return () => { vignette(0.45); if (clear < 0.5) fade(0.12 * (1 - clear), '200,110,40'); if (t < cs(2)) hud('STORM', t, 0.2, 70, 70, 64, '#ffa94d'); if (t > cs(3)) hud('DUSK', t, cs(3) + 0.2); caption(this_caps, t); };
};

S[9] = (t, D) => { // the walk to the light; rescue on the gravel road
  desert(); gravel.visible = roadside.visible = camp.visible = wtower.visible = true; gravel.position.set(GRX, 0.03, 0); wtower.position.set(GRX + 18, 0, -16); camp.position.set(GRX + 18, 0, -16);
  const dawn = ease(prog(t, cs(2) - 0.6, cs(2) + 0.6)); setSky('night', 'ddawn', dawn); fogR(50, 300); blink(t, 1 - dawn);
  const stopT = cs(3) + 2.2; const pz = t < stopT ? lerp(48, 4.2, ease(prog(t, cs(3), stopT))) : 4.2; pickup.visible = t > cs(3); pickup.position.set(GRX + 1.2, 0, pz); pickup.rotation.y = Math.PI / 2;
  puff(GRX + 1.2, pz + 2.5, t - stopT + 0.5);
  if (t < cs(2)) { const k = prog(t, 0, cs(2)); stand(lerp(GRX - 26, GRX - 9, k), -4 + k * 2, face2(1, -0.3)); roll.visible = true; face(leo, 'determined'); pose(leo, { walk: t * 3.6, walkAmt: 0.7, lean: 0.12, headX: 0.15 });
    const lp = leo.position; if (t < cs(1)) cam(lp.x - 9, 3.5, lp.z + 10, GRX + 10, 4, -12, 46); else cam(lp.x + 0.5, 1.4, lp.z + 6, lp.x + 0.6, 1.0, lp.z, 40); }
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); stand(lerp(GRX - 3, GRX - 1.0, k), -0.4, face2(1, 0)); face(leo, 'worried'); pose(leo, { walk: t * 3.6, walkAmt: k < 0.95 ? 0.7 : 0 }); roll.visible = true;
    const lp = leo.position; cam(GRX + 2.4, 0.9, 3.8, lp.x, 1.0, lp.z, 40); }
  else if (t < cs(4)) { stand(GRX - 1.0, -0.4, face2(0.3, 1)); face(leo, t > stopT ? 'happy' : 'worried'); pose(leo, t > stopT ? { armR: -2.6 } : { headX: -0.05 }); roll.visible = true; cam(GRX - 7, 2.6, -6, GRX, 1.2, 3, 44); }
  else { driver.visible = true; driver.position.set(GRX + 0.2, 0, 0.2); driver.rotation.y = face2(-1.2, -0.6); face(driver, 'happy'); pose(driver, { armR: t < cs(4) + 1.2 ? -1.3 : -0.3 });
    stand(GRX - 1.0, -0.4, face2(1.2, 0.6)); face(leo, t > cs(4) + 1.6 ? 'happy' : 'worried'); const sip = ease(prog(t, cs(4) + 1.4, cs(4) + 2.2)); const aR = t < cs(4) + 1.0 ? -1.2 : -1.4 - sip * 1.2; pose(leo, { armR: aR, headX: -sip * 0.35 }); if (t > cs(4) + 0.8) hold('canteen', aR);
    { const k = ease(prog(t, cs(4), D)); cam(GRX - 0.4 + 0.45 * (6 - k * 1.5), 2.0, -0.1 - 0.89 * (6 - k * 1.5), GRX - 0.4, 1.2, -0.1, 40); } }
  return () => { vignette(0.4); if (t > cs(2)) hud('DAY 5', t, cs(2) + 0.3); caption(this_caps, t); };
};

S[10] = (t, D) => { // the twist at the mining camp
  const outside = t > cs(5) + 1.0;
  if (!outside) { room.visible = true; water.visible = false; setSky('dday'); fanBlades.rotation.y = t * 3;
    stand(1.3, 0.9, face2(-2.6, -1.5), 0); blanket.visible = true; face(leo, t > cs(3) ? 'scared' : t > cs(2) ? 'worried' : 'neutral'); pose(leo, { armR: -1.1, armL: -0.9 });
    boss.visible = true; boss.position.set(-1.4, 0, -0.7); boss.rotation.y = face2(2.7, 1.6); face(boss, t > cs(2) ? 'worried' : 'neutral'); pose(boss, { armR: t > cs(1) && t < cs(2) ? -1.0 : -0.2, armL: 0 });
    if (t < cs(1)) cam(3.0, 2.8, 3.0, -0.4, 1.1, -0.6, 52);
    else if (t < cs(2)) cam(0.1, 1.75, 0.13, 0.1, 0.88, 0.1, 40);
    else if (t < cs(3)) cam(2.5, 0.6, -1.2, 1.3, 0.35, 0.9, 42);
    else if (t < cs(4)) { const lp = leo.position; cam(lp.x - 1.1, 1.85, lp.z - 1.6, lp.x, 1.7, lp.z, 40); }
    else if (t < cs(5)) cam(3.0, 2.8, 3.0, -0.4, 1.1, -0.6, 52);
    else { const lp = leo.position; const k = ease(prog(t, cs(5), cs(5) + 1)); camLerp([lp.x - 1.1, 1.85, lp.z - 1.6, lp.x, 1.72, lp.z, 40], [lp.x - 0.7, 1.82, lp.z - 1.0, lp.x, 1.75, lp.z, 32], k); } }
  else { desert(); setSky('ddusk'); fogR(40, 260); lonePrint.visible = true; const k = ease(prog(t, cs(5) + 1.0, D)); cam(LONE.x + 0.9 - k * 0.3, 0.5 - k * 0.15, LONE.z + 0.8 - k * 0.25, LONE.x, 0.02, LONE.z, 38); }
  return () => { vignette(0.5);
    if (t > cs(3) && t < cs(4)) { hud('NOBODY LIVES', t, cs(3) + 0.1, W / 2, TOPY, 66, '#fff', 'center'); hud('OUT THERE', t, cs(3) + 0.5, W / 2, TOPY + 76, 66, '#ff6b6b', 'center'); }
    if (t > cs(4) && t < cs(5) + 0.2) { const k = ease(prog(t, cs(4), cs(4) + 0.3)); g2.save(); g2.translate(W / 2, H / 2 - 40); g2.scale(k, k);
      const sz = fit('SUBSCRIBE FOR MORE', 54, W * 0.8); g2.font = `${sz}px "Lucky"`; const w = g2.measureText('SUBSCRIBE FOR MORE').width + 60;
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-w / 2, -50, w, 100, 18); g2.fill(); strokeText('SUBSCRIBE FOR MORE', 0, 4, sz, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: 1 BOTTLE LEFT
  setSky('ddawn', 'dday', 0.25); fogR(50, 280); desert(); const x = HOOK.x + 3, z = HOOK.z + 4; stand(x, z, face2(-0.9, 1)); roll.visible = true;
  face(leo, 'worried'); const aR = -2.2; pose(leo, { armR: aR, armL: -0.2, headX: -0.15 }); hold('bottle', aR);
  const lp = leo.position;
  if (VERT) cam(lp.x - 2.0, lp.y + 1.3, lp.z + 3.2, lp.x - 0.5, lp.y + 1.5, lp.z, 50); else cam(lp.x - 2.2, lp.y + 1.4, lp.z + 2.6, lp.x - 1.3, lp.y + 1.5, lp.z + 0.2, 46);
  return () => { heat(0.1); vignette(0.5); g2.save();
    if (VERT) { g2.translate(W / 2, H * 0.17); strokeText('1 BOTTLE', 0, 0, fit('1 BOTTLE', 140, W * 0.92), '#fff', 'center', 0.14); strokeText('LEFT', 0, 140, 140, '#ff3b3b', 'center', 0.14); }
    else { g2.translate(W * 0.27, H * 0.33); g2.rotate(-0.06); strokeText('1 BOTTLE', 0, 0, 120, '#fff', 'center', 0.14); strokeText('LEFT', 0, 140, 150, '#ff3b3b', 'center', 0.14); } g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips
  setSky('ddusk'); fogR(50, 260); desert(); stuckTruck(); hangTarp(1);
  stand(TRUCK.x + 3.0, 2.6, face2(0.4, 1)); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  const lp = leo.position; cam(lp.x + 1.6, lp.y + 1.4, lp.z + 5.4, lp.x - 0.6, lp.y + 1.5, lp.z, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};

let this_caps = [];
export let TIMING = [];
export async function init() {
  await document.fonts.load('40px "Lucky"');
  [wallMapTex, photoTex, noteTex, windowTex].forEach(tx => { tx.userData.draw(tx.userData.x); tx.needsUpdate = true; });
  TIMING = await (await fetch(new URL('./timing.json', import.meta.url))).json();
  let acc = 0; TIMING.forEach(s => { s.t0 = acc; acc += s.duration; }); return acc;
}
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; heldOff(); [leo, driver, boss].forEach(c => { face(c, 'neutral'); c.rotation.set(0, 0, 0); });
  setFlash(0); setRain(t, false); setClouds(T, 0); fogR(80, 320); shake = 0;
  TU.mirror.visible = true; TU.note.visible = false; TU.radioLED.material.color.set(0x69db7c); stoneArrow.children.forEach(b => b.visible = true);
  bottles.forEach(b => b.userData.water.visible = true); blink(0, 0);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  water.visible = false;
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
