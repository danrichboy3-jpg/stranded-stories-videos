import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setClouds, setRain,
  makeLeo, makePerson, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 5: snowed in at a mountain ranger cabin.
// World: one voxel mountainside. A flat bench (y = 0) around the cabin at the origin; uphill is -z (tree line from z = -18),
// downhill is +z (the HELP slope at z 11..24, the snowmobile trail further down at z 60..100).
// The snow drift around the cabin rises over the days (setDrift), from 0.5 on day 1 to 3.3 on day 3 (the roof is at 3.5).
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- light presets ----------
PRESETS.bliz = { top: 0x9aa6b4, bot: 0xdde3ea, fog: 0xd3dae2, sun: 0.55, sunC: 0xdfe8f5, hemi: 1.0, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.blizdusk = { top: 0x2f3a52, bot: 0x8d8fa6, fog: 0x7f8499, sun: 0.35, sunC: 0xc8b8d8, hemi: 0.6, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.snight = { top: 0x03060f, bot: 0x16223b, fog: 0x16223b, sun: 0.25, sunC: 0x8fa8ff, hemi: 0.22, water: 0x000000, disc: 0xe8eeff, discY: 55 };
PRESETS.inside = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.16, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.sday = { top: 0x3f8fe8, bot: 0xd6ecff, fog: 0xdbe9f5, sun: 2.0, sunC: 0xfff4e0, hemi: 0.95, water: 0x000000, disc: 0xfff3b0, discY: 60 };
PRESETS.sdawn = { top: 0x6a86c8, bot: 0xffd0a8, fog: 0xf2d6c4, sun: 1.7, sunC: 0xffd2a0, hemi: 0.9, water: 0x000000, disc: 0xffe0a8, discY: 9 };
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }

// ---------- terrain ----------
const TX0 = -46, TX1 = 46, TZ0 = -46, TZ1 = 104;
function baseRaw(x, z) {
  let h = 0;
  if (z < -10) h = (-10 - z) * 0.55;
  if (z > 30) h = -(z - 30) * 0.32;
  const side = Math.max(0, Math.abs(x) - 26) * 0.4; h += side;
  if (Math.abs(x) > 6 || z < -10 || z > 34) h += Math.sin(x * 0.7 + z * 0.3) * 0.35 + Math.cos(z * 0.5 - x * 0.2) * 0.3;
  return h;
}
let DRIFT = 0;
function driftK(x, z) { const r = Math.hypot(x, z * (z > 0 ? 0.9 : 1.3)); return r < 10 ? 1 : r > 32 ? 0 : 1 - (r - 10) / 22; }
function colH(x, z, d = DRIFT) { if (Math.abs(x) <= 3 && Math.abs(z) <= 3) return 0; const h = baseRaw(x, z) + d * driftK(x, z); return Math.round(h * 2) / 2; }
// inside the cabin: the floor; right round its walls: the drift skirt; elsewhere the voxel columns
export function groundH(x, z) { if (Math.abs(x) < 3.15 && Math.abs(z) < 2.65) return 0.05; if (Math.abs(x) < 3.5 && Math.abs(z) < 3.5) return Math.max(0.18, DRIFT); return colH(Math.round(x), Math.round(z)); }
const NCOL = (TX1 - TX0 + 1) * (TZ1 - TZ0 + 1);
const terrain = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), NCOL);
terrain.receiveShadow = true; terrain.castShadow = false; scene.add(terrain);
{ const col = new THREE.Color(), r = rnd(21); let i = 0;
  for (let x = TX0; x <= TX1; x++) for (let z = TZ0; z <= TZ1; z++) { const v = 0.9 + r() * 0.06; col.setRGB(v * 0.95, v * 0.97, v); terrain.setColorAt(i++, col); } }
let builtDrift = -1;
function setDrift(d) { DRIFT = d; if (Math.abs(builtDrift - d) < 1e-4) return; builtDrift = d; const o = new THREE.Object3D(); let i = 0;
  for (let x = TX0; x <= TX1; x++) for (let z = TZ0; z <= TZ1; z++) { const h = colH(x, z, d), bottom = h - 3; o.position.set(x, (h + bottom) / 2, z); o.scale.set(1, h - bottom, 1); o.updateMatrix(); terrain.setMatrixAt(i++, o.matrix); }
  terrain.instanceMatrix.needsUpdate = true; terrain.computeBoundingSphere();
  skirt.forEach(b => { b.scale.y = Math.max(0.01, d); b.position.y = d / 2; }); }
// snow packed right against the cabin walls (between the walls and the first columns)
const skirtM = mat(0xf0f3f7, { roughness: 0.95 });
const skirt = [[0, -3.33, 7.0, 0.34], [0, 3.08, 7.0, 0.84], [-3.33, 0, 0.34, 7.0], [3.33, 0, 0.34, 7.0]].map(([x, z, w, dd]) => { const b = box(w, 1, dd, skirtM); b.castShadow = false; b.position.set(x, 0.5, z); scene.add(b); return b; });

// ---------- pines ----------
const pines = new THREE.Group(); scene.add(pines);
// all pines as a few instanced meshes (one draw call per part) for render speed
const PINES = [];
{ const r = rnd(5); const spots = [];
  for (let k = 0; k < 420 && spots.length < 150; k++) { const x = r() * 88 - 44, z = r() * 146 - 44;
    const inBench = Math.abs(x) < 24 && z > -17 && z < 30; const onTrail = Math.abs(x) < 4 && z > 30; const tooClose = spots.some(([a, b]) => Math.hypot(a - x, b - z) < 2.6);
    if (inBench || onTrail || tooClose) continue; spots.push([x, z]); }
  // a dense row along the tree line uphill, with a gap where the boy stands
  for (let x = -22; x <= 22; x += 2.6) if (Math.abs(x - 3) > 2.2) spots.push([x + (r() - 0.5), -19 - r() * 2]);
  spots.forEach(([x, z], i) => PINES.push({ x, z, s: 0.8 + r() * 0.6, i })); }
const PARTS = []; // [w, h, y, colour]
PARTS.push([0.5, 1.4, 0.7, 0x5c3d24]);
const NEEDLE = [0x1f4d33, 0x285c3c, 0x1b4430];
for (let k = 0; k < 3; k++) { const w = 2.6 - k * 0.75; PARTS.push([w, 1.1, 1.5 + k, 'n' + k]); PARTS.push([w * 0.8, 0.18, 2.1 + k, 0xf4f7fa]); }
const pineIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff), PINES.length * PARTS.length); pineIM.castShadow = false; pineIM.receiveShadow = true; pines.add(pineIM);
{ const col = new THREE.Color(); let n = 0; PINES.forEach(p => PARTS.forEach(([w, h, y, c], j) => { col.set(typeof c === 'string' ? NEEDLE[(p.i + +c[1]) % 3] : c); pineIM.setColorAt(n++, col); })); }
let pinesAt = -1;
function plantPines() { if (pinesAt === DRIFT) return; pinesAt = DRIFT; const o = new THREE.Object3D(); let n = 0;
  PINES.forEach(p => { const gy = groundH(p.x, p.z); PARTS.forEach(([w, h, y]) => { o.position.set(p.x, gy + y * p.s, p.z); o.scale.set(w * p.s, h * p.s, w * p.s); o.updateMatrix(); pineIM.setMatrixAt(n++, o.matrix); }); });
  pineIM.instanceMatrix.needsUpdate = true; pineIM.computeBoundingSphere(); }

// ---------- the cabin ----------
const logM = [mat(0x8a5a33), mat(0x7a4e2c), mat(0x93623a)], darkM = mat(0x212529), boardM = mat(0xa87a4d), snowTop = mat(0xf4f7fa);
const cabin = new THREE.Group(); scene.add(cabin);
const CW = 3.0, CD = 2.5, WALLH = 3.2, LOG = 0.4;      // half width (x), half depth (z)
const DOOR = [0.9, 2.1, 2.2], WIN = [-1.8, -0.6, 1.2, 2.4]; // door x0,x1,top ; window x0,x1,y0,y1 (front wall, +z)
const HATCH = { x: 0, z: -1.65, s: 0.9 };
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = false; cabin.add(b); return b; };
  add(2 * CW, 0.1, 2 * CD, 0, 0.0, 0, boardM); // floor
  for (let row = 0; row < WALLH / LOG; row++) { const y = row * LOG + LOG / 2, m = logM[row % 3];
    add(2 * CW + 0.5, LOG * 0.96, 0.34, 0, y, -CD, m);                                     // back
    add(0.34, LOG * 0.96, 2 * CD + 0.5, -CW, y, 0, logM[(row + 1) % 3]); add(0.34, LOG * 0.96, 2 * CD + 0.5, CW, y, 0, logM[(row + 1) % 3]); // sides
    // front wall with the door and window openings
    const cuts = []; if (y < DOOR[2]) cuts.push([DOOR[0], DOOR[1]]); if (y > WIN[2] && y < WIN[3]) cuts.push([WIN[0], WIN[1]]); cuts.sort((a, b) => a[0] - b[0]);
    let x0 = -CW - 0.25; for (const [a, b] of cuts) { if (a > x0) add(a - x0, LOG * 0.96, 0.34, (a + x0) / 2, y, CD, m); x0 = b; } add(CW + 0.25 - x0, LOG * 0.96, 0.34, (CW + 0.25 + x0) / 2, y, CD, m); }
  // roof (with the hatch hole) and its snow cap
  const hx0 = HATCH.x - HATCH.s / 2, hx1 = HATCH.x + HATCH.s / 2, hz0 = HATCH.z - HATCH.s / 2, hz1 = HATCH.z + HATCH.s / 2, RX = CW + 0.6, RZ = CD + 0.6;
  const slab = (y, th, m) => { add(RX * 2, th, RZ - hz1, 0, y, (hz1 + RZ) / 2, m); add(RX * 2, th, hz0 + RZ, 0, y, (hz0 - RZ) / 2, m);
    add(hx0 + RX, th, HATCH.s, (hx0 - RX) / 2, y, HATCH.z, m); add(RX - hx1, th, HATCH.s, (hx1 + RX) / 2, y, HATCH.z, m); };
  slab(WALLH + 0.15, 0.3, mat(0x5a3d26)); slab(WALLH + 0.4, 0.2, snowTop);
  // window frame
  add(WIN[1] - WIN[0] + 0.2, 0.12, 0.4, (WIN[0] + WIN[1]) / 2, WIN[2], CD, darkM); add(WIN[1] - WIN[0] + 0.2, 0.12, 0.4, (WIN[0] + WIN[1]) / 2, WIN[3], CD, darkM);
  // porch
  add(4.0, 0.18, 1.4, 1.2, 0.09, CD + 0.9, boardM);
  // ladder under the hatch
  [-0.32, 0.32].forEach(dx => add(0.1, WALLH + 0.3, 0.1, HATCH.x + dx, (WALLH + 0.3) / 2, -CD + 0.3, mat(0x9c6b3f)));
  for (let k = 0; k < 7; k++) add(0.64, 0.08, 0.08, HATCH.x, 0.4 + k * 0.45, -CD + 0.3, mat(0x9c6b3f));
  // shelf on the back wall (the guestbook stands on it)
  add(1.3, 0.08, 0.35, -1.7, 1.9, -CD + 0.32, boardM);
  // table (east wall, front)
  add(1.1, 0.08, 1.3, 2.25, 0.9, 0.9, boardM); [[1.8, 0.35], [2.7, 0.35], [1.8, 1.45], [2.7, 1.45]].forEach(([x, z]) => add(0.08, 0.9, 0.08, x, 0.45, z, darkM));
}
// door: hinge at x = DOOR[0], opens outward (+z)
const door = new THREE.Group(); door.position.set(DOOR[0], 0, CD); cabin.add(door);
{ const p = box(DOOR[1] - DOOR[0], DOOR[2], 0.12, mat(0x6b4423)); p.position.set((DOOR[1] - DOOR[0]) / 2, DOOR[2] / 2, 0); door.add(p);
  const k = box(0.1, 0.1, 0.16, mat(0xadb5bd)); k.position.set(DOOR[1] - DOOR[0] - 0.15, 1.05, 0.1); door.add(k); }
// hatch lid: hinge on its back edge
const hatch = new THREE.Group(); hatch.position.set(HATCH.x - HATCH.s / 2, WALLH + 0.32, HATCH.z); cabin.add(hatch);
{ const l = box(HATCH.s, 0.14, HATCH.s, mat(0x6b4423)); l.position.set(HATCH.s / 2, 0, 0); hatch.add(l); const s = box(HATCH.s * 0.95, 0.16, HATCH.s * 0.95, snowTop); s.position.set(HATCH.s / 2, 0.15, 0); hatch.add(s); hatch.userData.snow = s; }
// stove + pipe
const STOVE = { x: 2.15, z: -1.55 };
const stove = new THREE.Group(); stove.position.set(STOVE.x, 0, STOVE.z); cabin.add(stove);
const glowM = new THREE.MeshBasicMaterial({ color: 0xff8a2a });
{ const b = box(0.9, 0.7, 0.8, mat(0x2b2f33, { roughness: 0.4, metalness: 0.5 })); b.position.y = 0.55; stove.add(b);
  [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]].forEach(([x, z]) => { const l = box(0.1, 0.2, 0.1, darkM); l.position.set(x, 0.1, z); stove.add(l); });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.3), glowM); g.position.set(0, 0.52, 0.41); stove.add(g); stove.userData.glow = g;
  const pipe = box(0.26, 4.6, 0.26, mat(0x3d4247, { metalness: 0.5, roughness: 0.4 })); pipe.position.y = 0.9 + 2.3; stove.add(pipe);
  const capb = box(0.42, 0.1, 0.42, darkM); capb.position.y = 5.5; stove.add(capb); }
const pipeSnow = box(0.7, 0.5, 0.7, snowTop); pipeSnow.position.set(STOVE.x, 5.8, STOVE.z); cabin.add(pipeSnow);
const stoveLight = new THREE.PointLight(0xff9a40, 0, 12, 1.3); stoveLight.position.set(STOVE.x - 0.2, 0.8, STOVE.z + 0.9); scene.add(stoveLight);
function stoveSet(k, t) { const f = k * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3)); stoveLight.intensity = 22 * f; glowM.color.setRGB(lerp(0.12, 1, clamp(k * 1.4)), lerp(0.05, 0.55, k), lerp(0.02, 0.15, k)); }
// wood box beside the stove
const woodbox = new THREE.Group(); woodbox.position.set(0.95, 0, -2.0); cabin.add(woodbox);
{ const m = mat(0x3d2a18); [[0, 0.06, 0, 1.0, 0.1, 0.55], [0, 0.17, -0.26, 1.0, 0.24, 0.05], [0, 0.17, 0.26, 1.0, 0.24, 0.05], [-0.48, 0.17, 0, 0.05, 0.24, 0.55], [0.48, 0.17, 0, 0.05, 0.24, 0.55]].forEach(([x, y, z, w, h, d]) => { const b = box(w, h, d, m); b.position.set(x, y, z); woodbox.add(b); }); }
const logEndM = [mat(0xc99a66), mat(0xb8875a), mat(0xd4a873)];
const bark = mat(0x5c3a20), cut = mat(0xe8c38e); const logs = []; for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.44), [bark, bark, bark, bark, cut, cut]); const row = Math.floor(i / 3), c = i % 3; l.position.set(-0.28 + c * 0.28 + (row % 2) * 0.06, 0.19 + row * 0.16, 0.02 * (c - 1)); l.rotation.y = (c - 1) * 0.12; woodbox.add(l); logs.push(l); }
function woodCount(n) { logs.forEach((l, i) => l.visible = i < n); }
// bunk (west wall) with six boards
const bunk = new THREE.Group(); bunk.position.set(-2.3, 0, -0.1); cabin.add(bunk);
const boards = [];
{ [[-0.45, -1.3], [0.45, -1.3], [-0.45, 1.3], [0.45, 1.3]].forEach(([x, z]) => { const l = box(0.12, 0.55, 0.12, darkM); l.position.set(x, 0.27, z); bunk.add(l); });
  for (let i = 0; i < 6; i++) { const b = box(1.0, 0.08, 0.42, boardM); b.position.set(0, 0.5, -1.05 + i * 0.42); bunk.add(b); boards.push(b); }
  const mt = box(0.9, 0.14, 2.5, mat(0x5c7cfa)); mt.position.set(0, 0.61, 0); bunk.add(mt); bunk.userData.mattress = mt; }
// guestbook on the shelf; an open copy on the table for the close-ups
const bookM = mat(0x7a4a24); const guestbook = box(0.3, 0.42, 0.1, bookM); guestbook.position.set(-1.9, 2.15, -CD + 0.3); cabin.add(guestbook);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x, draw }; return t; }
const pageTex = canvasTex(256, 320, x => { x.fillStyle = '#e9dcb4'; x.fillRect(0, 0, 256, 320); x.strokeStyle = 'rgba(80,60,30,0.45)'; x.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const y = 40 + i * 30; x.beginPath(); x.moveTo(24, y); x.lineTo(24 + 60 + ((i * 53) % 140), y + 2); x.stroke(); } });
const pageM = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.9, side: THREE.DoubleSide });
const openBook = new THREE.Group(); scene.add(openBook);
{ const cov = box(1.0, 0.04, 0.66, bookM); openBook.add(cov); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.6), pageM); pl.rotation.x = -Math.PI / 2; pl.position.set(-0.24, 0.03, 0); openBook.add(pl);
  const pr = pl.clone(); pr.position.x = 0.24; openBook.add(pr);
  const flip = new THREE.Group(); flip.position.y = 0.035; openBook.add(flip); const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.6), pageM); fp.rotation.x = -Math.PI / 2; fp.position.x = 0.24; flip.add(fp); openBook.userData.flip = flip; }

// items from the bag (on the table)
const tableItems = new THREE.Group(); cabin.add(tableItems);
{ const add = (w, h, d, x, z, m) => { const b = box(w, h, d, m); b.position.set(x, 0.94 + h / 2, z); tableItems.add(b); return b; };
  const radio = add(0.32, 0.18, 0.14, 2.0, 0.55, mat(0x495057)); const ant = box(0.02, 0.3, 0.02, darkM); ant.position.set(0.12, 0.2, 0); radio.add(ant);
  add(0.06, 0.06, 0.3, 2.5, 0.5, mat(0xfab005)); // flashlight
  add(0.12, 0.04, 0.08, 2.15, 1.1, mat(0xe03131)); // matches
  [0, 1, 2].forEach(i => add(0.16, 0.05, 0.2, 2.45 + (i % 2) * 0.05, 1.05 + i * 0.12, mat([0x40c057, 0x339af0, 0xf76707][i]))); }

// window: inside pane with frost and finger writing (canvas redrawn each frame it is used)
const frostTex = canvasTex(256, 216, () => {}); frostTex.magFilter = THREE.LinearFilter;
const frostM = new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, opacity: 1, depthWrite: false });
const pane = new THREE.Mesh(new THREE.PlaneGeometry(WIN[1] - WIN[0], WIN[3] - WIN[2]), frostM); pane.rotation.y = Math.PI; pane.position.set((WIN[0] + WIN[1]) / 2, (WIN[2] + WIN[3]) / 2, CD - 0.1); cabin.add(pane);
const WORDS = ['TAKE', 'ME', 'HOME'];
function drawFrost(frost, letters, t) { const { x } = frostTex.userData; const w = 256, h = 216; x.clearRect(0, 0, w, h);
  if (frost > 0) { const r = rnd(9); x.save(); x.globalAlpha = 0.9;
    for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2; const ex = r() < 0.5 ? (r() < 0.5 ? 0 : w) : r() * w, ey = r() < 0.5 ? r() * h : (r() < 0.5 ? 0 : h);
      const reach = r(); if (reach > frost * 1.15) continue; const len = 20 + r() * 60 * frost; x.strokeStyle = `rgba(225,238,250,${0.35 + r() * 0.4})`; x.lineWidth = 2 + r() * 3;
      x.beginPath(); x.moveTo(ex, ey); const cx = ex + (w / 2 - ex) * reach * frost + Math.cos(a) * len * 0.3, cy = ey + (h / 2 - ey) * reach * frost + Math.sin(a) * len * 0.3; x.lineTo(cx, cy); x.stroke(); }
    x.fillStyle = `rgba(210,228,245,${0.55 * frost})`; x.fillRect(0, 0, w, h); x.restore(); }
  if (letters > 0) { x.save(); x.fillStyle = 'rgba(14,24,48,0.9)'; x.font = '50px "Lucky"'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const all = WORDS.join(''); let n = Math.floor(letters), k = 0;
    WORDS.forEach((wd, row) => { for (let i = 0; i < wd.length; i++, k++) { if (k >= n) break; const cw = 44; const px = w / 2 - (wd.length - 1) * cw / 2 + i * cw + Math.sin(k * 3.1) * 3, py = 54 + row * 58 + Math.cos(k * 2.3) * 4;
      x.save(); x.translate(px, py); x.rotate(Math.sin(k * 1.7) * 0.08); x.fillText(wd[i], 0, 0); x.restore(); } });
    x.restore(); }
  frostTex.needsUpdate = true; }
const winLight = new THREE.PointLight(0xa8c8ff, 0, 8, 1.3); winLight.position.set(-1.2, 1.7, CD - 0.7); scene.add(winLight);

// smoke under the ceiling
const smoke = new THREE.Group(); cabin.add(smoke);
{ const r = rnd(13); for (let i = 0; i < 14; i++) { const m = new THREE.MeshBasicMaterial({ color: 0x8d8f94, transparent: true, opacity: 0, depthWrite: false });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.4 + r() * 1.2, 0.35 + r() * 0.3, 1.2 + r() * 1.0), m); b.userData.p = [r() * 5 - 2.5, WALLH - 0.3 - r() * 0.6, r() * 4 - 2, r() * 6]; smoke.add(b); } }
function smokeSet(k, t) { smoke.visible = k > 0; smoke.children.forEach(b => { const [x, y, z, ph] = b.userData.p; b.position.set(x + Math.sin(t * 0.4 + ph) * 0.4, y - k * 0.4, z + Math.cos(t * 0.3 + ph) * 0.3); b.material.opacity = 0.32 * k; }); }

// ---------- footprints (small, bare) ----------
const printM = new THREE.MeshStandardMaterial({ color: 0x6f84a0, roughness: 1 });
const FOOT = [[0.1, 0.16, 0, 0], [0.045, 0.045, -0.035, 0.12], [0.035, 0.035, 0, 0.125], [0.035, 0.035, 0.032, 0.12], [0.03, 0.03, 0.055, 0.105]];
function walkPath(pts, stride, arr, side0 = 1) { let side = side0, acc = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    const hx = (bx - ax) / L, hz = (bz - az) / L; while (acc <= L) { const x = ax + hx * acc, z = az + hz * acc; arr.push({ x: x - hz * 0.09 * side, z: z + hx * 0.09 * side, ry: Math.atan2(hx, hz) }); side = -side; acc += stride; } acc -= L; } }
function printIM(arr, drift, col = printM) { const g = new THREE.Group(); const o = new THREE.Object3D(); const ims = FOOT.map(([w, d, ox, oz]) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w * 1.05, 0.02, d * 1.05), col, arr.length); im.castShadow = false; g.add(im); return { im, ox, oz }; });
  arr.forEach((p, i) => { const y = colH(Math.round(p.x), Math.round(p.z), drift) + 0.005; ims.forEach(({ im, ox, oz }) => { o.position.set(p.x + Math.sin(p.ry) * oz + Math.cos(p.ry) * ox, y, p.z + Math.cos(p.ry) * oz - Math.sin(p.ry) * ox); o.rotation.set(0, p.ry, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); });
  g.userData.ims = ims.map(x => x.im); g.userData.n = arr.length; g.userData.drift = drift; scene.add(g); return g; }
function showPrints(g, n = 1e9, drift = null) { g.visible = true; g.position.y = drift == null ? 0 : drift - g.userData.drift; g.userData.ims.forEach(im => im.count = Math.min(g.userData.n, Math.max(0, Math.floor(n)))); }
const RING = []; { const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2 * 2.0 + 0.3; const R = 5.2 + Math.sin(a * 3) * 0.25 + (i > 36 ? 0.35 : 0); pts.push([Math.cos(a) * R * 1.05, Math.sin(a) * R * 0.95]); } walkPath(pts, 0.36, RING); }
const ringPrints = printIM(RING, 0.9);
{ const tr = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xa9bdd2, roughness: 1 }); for (let i = 0; i < RING.length; i += 2) { const p = RING[i]; const b = box(0.5, 0.012, 0.6, m); b.castShadow = false; b.position.set(p.x, colH(Math.round(p.x), Math.round(p.z), 0.9) + 0.002, p.z); b.rotation.y = p.ry; tr.add(b); } ringPrints.add(tr); }
const AWAY = []; walkPath([[1.4, 4.0], [1.6, 7], [2.6, 11], [3.4, 16], [4.6, 22], [5.4, 30]], 0.36, AWAY);
const awayPrints = printIM(AWAY, 0.9);
{ const tr = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xa9bdd2, roughness: 1 }); for (let i = 0; i < AWAY.length; i += 2) { const p = AWAY[i]; const b = box(0.5, 0.012, 0.6, m); b.castShadow = false; b.position.set(p.x, colH(Math.round(p.x), Math.round(p.z), 0.9) + 0.002, p.z); b.rotation.y = p.ry; tr.add(b); } awayPrints.add(tr); }
const BOYP = []; walkPath([[2.4, -17.5], [2.9, -19.5], [3.3, -22]], 0.3, BOYP);

// HELP stamped into the slope (read from the roof, facing +z: H is at +x, the tops of the letters are far away)
const HELPZ0 = 12, HELPZ1 = 22, LW = 4.6;
const helpG = new THREE.Group(); scene.add(helpG);
const troughM = new THREE.MeshStandardMaterial({ color: 0x9fb3c8, roughness: 1, transparent: true, opacity: 1 });
const HELP_STROKES = (() => { const s = []; const L = (cx, a, b) => s.push([cx + a[0], HELPZ0 + a[1], cx + b[0], HELPZ0 + b[1]]); const h = HELPZ1 - HELPZ0, w = 3.4;
  // letter coords: [dx, dz] with dx measured to the viewer's right = -x
  const letter = (cx, segs) => segs.forEach(([a, b]) => L(cx, [-a[0], a[1]], [-b[0], b[1]]));
  letter(3 * LW / 2 + 0.0, [[[0, 0], [0, h]], [[w, 0], [w, h]], [[0, h / 2], [w, h / 2]]].map(([a, b]) => [[a[0] - w / 2, a[1]], [b[0] - w / 2, b[1]]]));
  letter(LW / 2, [[[0, 0], [0, h]], [[0, 0], [w, 0]], [[0, h / 2], [w * 0.8, h / 2]], [[0, h], [w, h]]].map(([a, b]) => [[a[0] - w / 2, a[1]], [b[0] - w / 2, b[1]]]));
  letter(-LW / 2, [[[0, 0], [0, h]], [[0, 0], [w, 0]]].map(([a, b]) => [[a[0] - w / 2, a[1]], [b[0] - w / 2, b[1]]]));
  letter(-3 * LW / 2, [[[0, 0], [0, h]], [[0, h], [w, h]], [[w, h], [w, h / 2]], [[w, h / 2], [0, h / 2]]].map(([a, b]) => [[a[0] - w / 2, a[1]], [b[0] - w / 2, b[1]]]));
  return s; })();
// in letter space +dz is "up" on the page = the far side for a viewer on the roof looking +z
const HELPP = []; HELP_STROKES.forEach(([ax, az, bx, bz]) => { walkPath([[ax, az], [bx, bz]], 0.32, HELPP); walkPath([[ax + 0.25, az], [bx + 0.25, bz]], 0.32, HELPP, -1); });
const helpPrints = printIM(HELPP, 3.3, printM);
{ HELP_STROKES.forEach(([ax, az, bx, bz]) => { const L = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.round(L / 0.5));
    for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); const b = box(0.9, 0.04, 0.9, troughM); b.castShadow = false; b.position.set(x + 0.12, colH(Math.round(x), Math.round(z), 3.3) + 0.02, z); helpG.add(b); } }); }
function helpSet(k) { helpG.visible = helpPrints.visible = k > 0; troughM.opacity = k; showPrints(helpPrints, k > 0.5 ? 1e9 : 0); }

// ---------- falling snow ----------
const flakes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 900);
flakes.castShadow = false; scene.add(flakes);
const FL = []; { const r = rnd(17); for (let i = 0; i < 900; i++) FL.push([r() * 36 - 18, r() * 22, r() * 36 - 18, r()]); }
function snowfall(t, amt, wind = 3.0) { flakes.visible = amt > 0; if (amt <= 0) return; const o = new THREE.Object3D(); const c = camera.position; const n = Math.floor(900 * amt);
  for (let i = 0; i < 900; i++) { const [x, y, z, s] = FL[i]; const px = ((x + t * wind * (0.7 + s * 0.6) + 18) % 36 + 36) % 36 - 18 + c.x, py = ((y - t * (1.6 + s)) % 22 + 22) % 22 + c.y - 9, pz = ((z + Math.sin(t + s * 9) * 1.2 + 18) % 36 + 36) % 36 - 18 + c.z;
    o.position.set(px, py, pz); o.scale.setScalar(i < n ? 0.7 + s : 0); o.updateMatrix(); flakes.setMatrixAt(i, o.matrix); }
  flakes.instanceMatrix.needsUpdate = true; }

// ---------- snowmobile, helicopter ----------
const sled = new THREE.Group(); scene.add(sled);
const sledM = new THREE.Group(); sledM.rotation.y = Math.PI; sled.add(sledM); // modelled facing +z; the wrapper faces -z (uphill)
const dashM = new THREE.MeshBasicMaterial({ color: 0x40ff70 });
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); sledM.add(b); return b; };
  const body = mat(0x1864ab), black = mat(0x1a1a1a), grey = mat(0xadb5bd);
  add(0.8, 0.35, 1.9, 0, 0.45, 0.05, body); add(0.7, 0.3, 0.7, 0, 0.62, 0.75, body); add(0.62, 0.2, 0.95, 0, 0.72, -0.35, black);
  add(0.6, 0.35, 0.05, 0, 0.95, 0.5, new THREE.MeshStandardMaterial({ color: 0xaed6f1, transparent: true, opacity: 0.6 })); // windscreen
  add(0.7, 0.3, 1.1, 0, 0.18, -0.45, black); // track
  [-0.35, 0.35].forEach(x => { add(0.1, 0.06, 1.0, x, 0.05, 1.0, grey); add(0.05, 0.3, 0.05, x, 0.2, 0.85, grey); });
  add(0.5, 0.06, 0.06, 0, 0.88, 0.3, grey); // handlebar
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), dashM); d.position.set(0, 0.8, 0.42); d.rotation.x = -0.6; sledM.add(d); sledM.userData.dash = d;
  const bag = add(0.55, 0.4, 0.45, 0, 0.95, -0.75, mat(0x5c6b3a)); sledM.userData.bag = bag; }
const heli = new THREE.Group(); scene.add(heli);
const rotor = new THREE.Group(), tailRotor = new THREE.Group();
{ const add = (w, h, d, x, y, z, m, g = heli) => { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = false; g.add(b); return b; };
  const red = mat(0xc92a2a), white = mat(0xf1f3f5), grey = mat(0x495057), glass = new THREE.MeshStandardMaterial({ color: 0x9fd3ff, roughness: 0.1, metalness: 0.3 });
  add(1.7, 1.5, 2.6, 0, 1.25, 0, red); add(1.5, 1.1, 0.7, 0, 1.4, 1.5, glass); add(1.72, 0.25, 2.62, 0, 0.62, 0, white);
  add(0.4, 0.45, 3.4, 0, 1.6, -2.9, red); add(0.12, 1.0, 0.6, 0, 2.1, -4.5, red);
  [-0.85, 0.85].forEach(x => { add(0.1, 0.1, 3.0, x, 0.05, 0.2, grey); add(0.08, 0.5, 0.08, x, 0.3, 0.9, grey); add(0.08, 0.5, 0.08, x, 0.3, -0.6, grey); });
  add(0.2, 0.4, 0.2, 0, 2.15, 0, grey); rotor.position.set(0, 2.4, 0); heli.add(rotor); add(7.5, 0.06, 0.3, 0, 0, 0, grey, rotor); add(0.3, 0.06, 7.5, 0, 0, 0, grey, rotor);
  tailRotor.position.set(0.15, 2.1, -4.5); heli.add(tailRotor); add(0.05, 1.4, 0.18, 0, 0, 0, grey, tailRotor);
  heli.scale.setScalar(0.85); }

// ---------- cast ----------
const leo = makeLeo(); const LU = leo.userData;
const coatM = mat(0x8a929c, { roughness: 0.8 }), hatM = mat(0x2b5a3a, { roughness: 0.9 }), bootM = mat(0x7a4e2c);
{ const torso = LU.body.children[2]; const shirt = torso.material; torso.material = [coatM, coatM, coatM, coatM, shirt, coatM]; torso.scale.set(1.1, 1.0, 1.25);
  [-0.68, 0.68].forEach(x => { const p = box(0.68, 2.05, 0.22, coatM); p.position.set(x, 3.0, 0.62); LU.body.add(p); });
  const collar = box(2.3, 0.3, 1.4, coatM); collar.position.y = 3.95; LU.body.add(collar);
  [LU.armL, LU.armR].forEach(a => { a.children[0].material = coatM; a.children[0].scale.x = 1.12; a.children[0].scale.z = 1.12; });
  [LU.legL, LU.legR].forEach(l => { const b = l.children[1]; b.material = bootM; b.scale.set(1.12, 0.55, 1.2); b.position.set(0, -1.78, 0.06); });
  const beanie = box(1.5, 0.6, 1.5, hatM); beanie.position.y = 1.45; LU.headG.add(beanie); const cuff = box(1.56, 0.22, 1.56, mat(0x234d31)); cuff.position.y = 1.2; LU.headG.add(cuff);
  const pom = box(0.4, 0.3, 0.4, mat(0xe9ecef)); pom.position.y = 1.85; LU.headG.add(pom); }
const blanket = box(2.6, 2.5, 1.5, mat(0x7c4d3a)); blanket.position.y = 3.0; LU.body.add(blanket);
const rescueBlanket = box(2.6, 2.5, 1.5, mat(0xc0c7cf, { metalness: 0.6, roughness: 0.3 })); rescueBlanket.position.y = 3.0; LU.body.add(rescueBlanket);
const held = {};
function holdable(name, obj, s = 2.78) { obj.scale.setScalar(s); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); LU.armR.add(p); held[name] = p; return p; }
holdable('log', box(0.16, 0.16, 0.8, logM[0]));
holdable('board', box(0.42, 0.06, 1.0, boardM));
holdable('book', box(0.3, 0.42, 0.1, bookM));
const matchLight = new THREE.PointLight(0xffb050, 0, 8, 1.3); scene.add(matchLight);
const bagBack = box(1.6, 1.4, 1.0, mat(0x5c6b3a)); bagBack.position.set(0, 3.0, -1.1); LU.body.add(bagBack);
function heldOff() { Object.values(held).forEach(h => h.visible = false); blanket.visible = false; rescueBlanket.visible = false; bagBack.visible = false; }
function hold(name, armR) { const h = held[name]; h.visible = true; h.rotation.x = -armR; }
// the boy: Leo's look, child-sized, barefoot, no coat
const boy = makeLeo(); boy.scale.setScalar(0.36 * 0.6); { const u = boy.userData; [u.legL, u.legR].forEach(l => l.children[1].material = mat(0xf2c79b)); }
// the pilot
const pilot = makePerson({ skin: 0xd9a77c, shirt: 0x2b3a55, pants: 0x2b3a55, shoes: 0x1a1a1a, hair: 0x111111 });
{ const hm = box(1.55, 0.7, 1.55, mat(0xf1f3f5)); hm.position.y = 1.3; pilot.userData.headG.add(hm); const v = box(1.2, 0.35, 0.1, mat(0x343a40)); v.position.set(0, 1.0, 0.75); pilot.userData.headG.add(v); }

const ALL = [leo, boy, pilot, cabin, terrain, pines, ringPrints, awayPrints, helpG, helpPrints, flakes, sled, heli, openBook];
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);
function stand(c, x, z, ry = 0, y = null) { c.visible = true; c.position.set(x, y ?? groundH(x, z), z); c.rotation.set(0, ry, 0); }
const face2 = (dx, dz) => Math.atan2(dx, dz);
function world(drift, preset = 'bliz', b = preset, k = 0, near = 10, far = 70) { terrain.visible = pines.visible = cabin.visible = true; setDrift(drift); plantPines(); setSky(preset, b, k); fogR(near, far); }
function inside(drift, hemi = 0.16, outside = 'bliz') { world(drift, outside, outside, 0, 12, 70); PRESETS._in = { ...PRESETS[outside], hemi: Math.max(outside === 'snight' ? 0.1 : 0.3, hemi * 2.2) }; setSky('_in'); }
function woodShot(t) { stand(leo, 1.6, -0.75, face2(-0.6, -1)); face(leo, 'worried'); pose(leo, { lean: 0.45, armR: -1.0 + Math.sin(t * 5) * 0.15, armL: -0.9 }); leo.visible = false; cam(0.75, 1.6, -0.85, 0.95, 0.2, -2.0, 50); }
const ROOFY = WALLH + 0.5;      // top of the snow on the roof
const HATCHY = ROOFY - 1.35;    // Leo standing on the ladder with his head and shoulders out of the hatch
function openHatch(k) { hatch.rotation.z = ease(clamp(k)) * 1.9; }

// ---------- overlay ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
function strokeText(txt, x, y, size, fill = '#fff', align = 'center', lw = 0.16) {
  g2.font = `${size}px "Lucky"`; g2.textAlign = align; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size * lw; g2.strokeStyle = '#111'; g2.strokeText(txt, x, y); g2.fillStyle = fill; g2.fillText(txt, x, y);
}
function fit(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const w = g2.measureText(txt).width; return w > maxW ? size * maxW / w : size; }
function caption(caps, t) { drawCaption(g2, caps, t); }
function hud(txt, t, t0, x = 70, y = 70, size = 64, color = '#ffd43b', align = 'left') { if (t < t0) return; const k = clamp((t - t0) / 0.25); const s = 1 + Math.sin(k * Math.PI) * 0.25;
  size = fit(txt, size, align === 'center' ? W * 0.86 : W - x - 30);
  g2.save(); g2.translate(x, y); g2.scale(s, s); strokeText(txt, 0, 0, size, color, align); g2.restore(); }
function popItem(txt, t, t0, i, col = '#fff') { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.3)); const x = W - 40, y = (VERT ? 300 : 110) + i * 58;
  g2.save(); g2.globalAlpha = k; g2.translate(x + (1 - k) * 80, y); g2.fillStyle = 'rgba(20,20,30,0.75)'; g2.strokeStyle = '#ffd43b'; g2.lineWidth = 4;
  g2.font = '28px "Lucky"'; const w = g2.measureText(txt).width + 36; g2.beginPath(); g2.roundRect(-w, -22, w, 44, 10); g2.fill(); g2.stroke(); strokeText(txt, -w / 2, 2, 28, col, 'center', 0.1); g2.restore(); }
function vignette(a = 0.35) { const gr = g2.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function fade(a, col = '0,0,0') { if (a <= 0) return; g2.fillStyle = `rgba(${col},${clamp(a)})`; g2.fillRect(0, 0, W, H); }
const TOPY = VERT ? 200 : 150;
function ruleCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = VERT ? H * 0.2 : H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.78)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const w = W * 0.88, h = VERT ? 210 : 150; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('RULE #5', W / 2, y - h * 0.24, fit('RULE #5', 60, w * 0.9), '#ffd43b', 'center', 0.12);
  if (VERT) { strokeText('IN A WHITEOUT,', W / 2, y + 18, 46, '#fff', 'center', 0.12); strokeText('STAY WITH YOUR SHELTER', W / 2, y + 68, fit('STAY WITH YOUR SHELTER', 46, w * 0.92), '#fff', 'center', 0.12); }
  else strokeText('IN A WHITEOUT, STAY WITH YOUR SHELTER', W / 2, y + 22, fit('IN A WHITEOUT, STAY WITH YOUR SHELTER', 46, w * 0.92), '#fff', 'center', 0.12);
  g2.restore(); }
function woodHud(t, t0, txt = 'WOOD: 1 NIGHT') { if (t < t0) return; hud(txt, t, t0, 70, TOPY - 10 + (VERT ? 70 : 60), 48, '#ff8a3d'); }
function wobble(txt, x, y, size, col, t, seed = 1) { g2.save(); g2.font = `${size}px "Lucky"`; g2.textAlign = 'left'; g2.textBaseline = 'middle'; let cx = x - g2.measureText(txt).width / 2;
  for (let i = 0; i < txt.length; i++) { const ch = txt[i]; const w = g2.measureText(ch).width; g2.save(); g2.translate(cx + w / 2, y + Math.sin(i * 2.1 + seed) * size * 0.08); g2.rotate(Math.sin(i * 1.3 + seed) * 0.12);
    g2.fillStyle = col; g2.textAlign = 'center'; g2.fillText(ch, 0, 0); g2.restore(); cx += w * 1.02; } g2.restore(); }
// the crayon drawing in the guestbook (2D page close-up)
function crayonPage(k, t, withText) { if (k <= 0) return; const pw = VERT ? W * 0.86 : H * 0.62, ph = pw * 1.15, x = (W - pw) / 2, y = VERT ? H * 0.1 : H * 0.05;
  g2.save(); g2.globalAlpha = k; g2.translate(0, (1 - k) * 40); g2.fillStyle = '#ead9ad'; g2.strokeStyle = '#5c3d24'; g2.lineWidth = 10; g2.beginPath(); g2.roundRect(x, y, pw, ph, 10); g2.fill(); g2.stroke();
  g2.fillStyle = 'rgba(120,90,40,0.18)'; for (let i = 0; i < 6; i++) g2.fillRect(x + 20, y + 30 + i * 12, pw * 0.4 * (0.6 + (i % 3) * 0.2), 3);
  const S = pw / 400; const cx = x + pw / 2, gy = y + ph * 0.62; g2.lineCap = 'round'; g2.lineJoin = 'round';
  const crayon = (col, w, pts) => { g2.strokeStyle = col; g2.lineWidth = w * S; g2.beginPath(); pts.forEach(([a, b], i) => { const px = cx + a * S + Math.sin(i * 7.1) * 2, py = gy + b * S + Math.cos(i * 5.3) * 2; i ? g2.lineTo(px, py) : g2.moveTo(px, py); }); g2.stroke(); };
  crayon('#9fc4e8', 6, [[-180, 20], [-90, 10], [0, 22], [90, 8], [180, 18]]); // snow
  crayon('#7a4a24', 9, [[20, 10], [20, -90], [150, -90], [150, 10], [20, 10]]); crayon('#7a4a24', 9, [[10, -88], [85, -140], [160, -88]]); // cabin
  crayon('#5c3d24', 7, [[100, 10], [100, -40], [130, -40], [130, 10]]); crayon('#3b5bdb', 6, [[40, -65], [75, -65], [75, -35], [40, -35], [40, -65]]); // door, window
  crayon('#495057', 8, [[125, -110], [125, -165]]); [[[-150, -40], [-170, 0], [-130, 0], [-150, -40]], [[-150, -80], [-175, -30], [-125, -30], [-150, -80]]].forEach(p => crayon('#2b8a3e', 8, p));
  // the boy: orange shirt, brown hair, bare feet
  crayon('#f76707', 16, [[-60, -55], [-60, -15]]); crayon('#1c7ed6', 9, [[-66, -15], [-70, 12]]); crayon('#1c7ed6', 9, [[-54, -15], [-50, 12]]);
  crayon('#f2c79b', 9, [[-72, -48], [-92, -72]]); crayon('#f2c79b', 9, [[-48, -48], [-30, -30]]);
  g2.fillStyle = '#f2c79b'; g2.beginPath(); g2.arc(cx - 60 * S, gy - 76 * S, 17 * S, 0, 7); g2.fill(); g2.fillStyle = '#6b4423'; g2.fillRect(cx - 78 * S, gy - 96 * S, 36 * S, 10 * S);
  g2.fillStyle = '#111'; g2.fillRect(cx - 67 * S, gy - 80 * S, 4 * S, 4 * S); g2.fillRect(cx - 57 * S, gy - 80 * S, 4 * S, 4 * S); g2.fillRect(cx - 66 * S, gy - 70 * S, 12 * S, 3 * S);
  if (withText > 0) { g2.globalAlpha = k * clamp(withText); wobble('LEO, AGE 8.', cx, y + ph * 0.79, 40 * S, '#c92a2a', t, 1); wobble('I WANT TO GO HOME.', cx, y + ph * 0.89, 38 * S, '#c92a2a', t, 4); }
  g2.restore(); }

// ---------- scenes ----------
const S = {};
const DR = { d1: 0.5, n1: 0.9, d2: 2.4, dusk2: 2.8, n2: 3.0, d3: 3.0 };
const IN = { x: 0, z: 0 };

S[1] = (t, D) => { // hook: day 3, buried to the roof, three logs, a ring of tiny footprints
  world(DR.d3, 'bliz', 'bliz', 0, 6, 55); const wind = 1;
  cabin.visible = true; showPrints(ringPrints, 1e9, DR.d3); woodCount(3); stoveSet(0.25, t);
  const lift = ease(prog(t, 0.0, 0.8)); openHatch(0.5 + 0.5 * prog(t, 0.0, 0.5));
  stand(leo, HATCH.x, HATCH.z + 0.1, 0, lerp(HATCHY - 0.3, HATCHY, lift)); face(leo, t > cs(2) ? 'scared' : 'worried');
  pose(leo, { armL: -2.6 + lift * 0.6, armR: -2.6 + lift * 0.6, armLz: -0.25, armRz: 0.25, headY: t > 2.4 && t < cs(1) ? Math.sin(t * 1.4) * 0.6 : 0 });
  let snowAmt = 1;
  if (t < 2.4) { cam(2.6, ROOFY + 1.6, 3.4, 0.4, ROOFY + 0.3, -1.4, 50); }
  else if (t < cs(1)) { const k = ease(prog(t, 2.4, cs(1))); camLerp([10, 12, 13, 0, 2.6, -0.5, 45], [8.5, 10.5, 11, 0, 3.0, -0.8, 45], k); }
  else if (t < cs(1) + 2.3) { // inside: the wood box
    inside(DR.d3, 0.2); snowAmt = 0; leo.visible = false; openHatch(0); stoveSet(0.6, t); cam(0.75, 1.6, -0.85, 0.95, 0.2, -2.0, 50); }
  else if (t < cs(2)) { pose(leo, { armL: -0.9, armR: -0.9, armLz: -0.5, armRz: 0.5 }); const lp = leo.position; cam(lp.x + 0.35, lp.y + 1.6, lp.z + 2.3, lp.x, lp.y + 1.5, lp.z, 40); }
  else { const k = ease(prog(t, cs(2), D - 0.4)); pose(leo, { armL: -0.9, armR: -0.9, armLz: -0.5, armRz: 0.5, headX: 0.5 }); camLerp([0.5, ROOFY + 5, 2.5, 0, ROOFY, -0.6, 50], [1, ROOFY + 14, 7, 0, DR.d3, 0.2, 50], k); }
  snowfall(t, snowAmt, 3.5 * wind);
  return () => { vignette(0.4); hud('DAY 3', t, 0.15, 70, TOPY - 10); if (t > cs(1)) woodHud(t, cs(1) + 0.3);
    if (t > D - 1.7) { const k = ease(prog(t, D - 1.7, D - 1.4)); g2.save(); g2.globalAlpha = k; strokeText('SNOWED IN', W / 2, H * 0.42, fit('SNOWED IN', 130, W * 0.9) * (1.2 - 0.2 * k), '#a5d8ff', 'center', 0.14); g2.restore(); }
    else caption(this_caps, t); };
};

const TRAIL = { x: 0.5, z0: 98 };
S[2] = (t, D) => { // how it started: the snowmobile, the whiteout, the dead engine, walking uphill
  const storm = ease(prog(t, cs(2), cs(2) + 2.5));
  world(DR.d1, 'sday', 'bliz', storm, lerp(60, 4, storm), lerp(260, 26, storm)); cabin.visible = false;
  sled.visible = true; const stopT = cs(3) + 1.6; const run = Math.min(t, stopT) - Math.max(0, t - stopT) * 0;
  const sz = TRAIL.z0 - run * 2.4; const sx = TRAIL.x + Math.sin(sz * 0.15) * 0.6; const gy = baseRaw(sx, sz);
  sled.position.set(sx, gy + 0.02, sz); sled.rotation.set(0.3, Math.cos(sz * 0.15) * 0.09, 0); const vib = t < stopT ? Math.sin(t * 40) * 0.015 : 0; sled.position.y += vib;
  sledM.userData.bag.visible = t < cs(4) + 0.6;
  const dying = t > cs(3) && t < stopT; dashM.color.set(t < cs(3) ? 0x40ff70 : (dying ? (Math.sin(t * 30) > 0 ? 0xff3b30 : 0x331111) : 0x1a1a1a));
  if (t < cs(4) + 0.6) { // Leo riding
    leo.visible = true; leo.position.set(sx, gy + 0.32 + vib, sz + 0.25); leo.rotation.set(0.3, Math.PI, 0); pose(leo, { sit: true, armL: -1.3, armR: -1.3 }); leo.position.y += 0.2;
    face(leo, t < cs(2) ? 'happy' : (t < cs(3) ? 'worried' : 'scared')); bagBack.visible = false; }
  else { const wt = t - cs(4) - 0.6; const lz = sz - 1.2 - wt * 1.0, lx = sx + 0.6; stand(leo, lx, lz, Math.PI, baseRaw(lx, lz)); bagBack.visible = true; face(leo, 'determined');
    pose(leo, { walk: wt * 5, walkAmt: 0.8, lean: 0.25, armL: -0.3, armR: -0.3 }); }
  const lp = leo.position;
  if (t < cs(1)) cam(sx + 6.5, gy + 2.2, sz - 0.5, sx, gy + 0.9, sz - 0.8, 42);
  else if (t < cs(1) + (cs(2) - cs(1)) / 2) cam(sx - 2.6, gy + 1.7, sz - 4.5, sx, gy + 1.0, sz, 42);
  else if (t < cs(2)) cam(sx + 3.5, gy + 1.0, sz + 4.5, sx, gy + 1.3, sz - 2, 45);
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); cam(sx + 12 - k * 2, gy + 6, sz + 10, sx, gy + 2, sz - 8, 50); }
  else if (t < stopT + 0.5) cam(sx + 1.0, gy + 2.0, sz - 2.6, sx, gy + 1.0, sz - 0.3, 40);
  else cam(lp.x + 0.6, lp.y + 2.0, lp.z + 4.5, lp.x, lp.y + 1.1, lp.z - 3, 45);
  snowfall(t, storm, 4);
  return () => { vignette(0.3); if (t < cs(2)) { hud('DAY 1', t, 0.2, 70, TOPY - 10); hud('THE 5TH TIME', t, 0.6, W / 2, TOPY + 80, 56, '#ff6b6b', 'center'); }
    if (t > 1.2 && t < cs(1)) popItem('MOM: TEXT ME HOURLY', t, 1.6, 0);
    if (t > cs(1) + 0.3 && t < cs(2)) popItem('SUPPLIES FOR THE RANGER CABIN', t, cs(1) + 0.4, 0);
    if (t > cs(2) + 0.6 && t < cs(3)) hud('WHITEOUT', t, cs(2) + 0.6, W / 2, TOPY + 80, 70, '#fff', 'center');
    caption(this_caps, t); };
};

S[3] = (t, D) => { // the cabin: into the wall, the match and the stove, the supplies, rule #5
  if (t < cs(1)) { // outside at dusk in the storm: walking straight into the log wall
    world(DR.d1, 'blizdusk', 'blizdusk', 0, 3, 18); const k = prog(t, 0, cs(1) - 0.6); const bump = t > cs(1) - 1.4;
    stand(leo, -2.0, lerp(7.5, CD + 0.65, ease(clamp(k * 1.05))), Math.PI); bagBack.visible = true; face(leo, bump ? 'scared' : 'determined');
    pose(leo, bump ? { armR: -1.6, armL: -0.2, lean: -0.15 } : { walk: t * 5, walkAmt: 0.8, lean: 0.25, armR: -1.2 });
    const lp = leo.position; if (t < cs(1) * 0.45) cam(lp.x + 3.6, lp.y + 1.8, lp.z + 3.0, lp.x, lp.y + 1.0, lp.z - 1.5, 45); else cam(lp.x + 2.4, lp.y + 1.4, lp.z + 1.0, lp.x - 0.3, lp.y + 1.1, CD + 0.2, 42);
    snowfall(t, 1, 4.5);
  } else {
    inside(DR.d1, 0.14); const lit = ease(prog(t, cs(5), cs(5) + 1.0)); stoveSet(Math.max(0.0, lit), t); woodCount(9);
    tableItems.visible = t > cs(2); winLight.intensity = 0.8;
    if (t < cs(2)) { // a match in the dark, the room revealed
      stand(leo, 1.7, 1.95, Math.PI + 0.6); face(leo, 'worried'); pose(leo, { armR: -1.6, armL: -0.2 }); const lp = leo.position;
      matchLight.position.set(lp.x - 0.35, 1.35, lp.z - 0.4); matchLight.intensity = 3.5 + Math.sin(t * 23) * 0.5;
      const k = ease(prog(t, cs(1), cs(2))); camLerp([0.8, 1.9, 2.1, -1.0, 0.9, -1.0, 55], [0.4, 2.2, 2.1, -1.4, 0.9, -1.2, 58], k);
    } else if (t < cs(3)) { // supplies laid out, top-down
      stand(leo, 1.05, 0.9, Math.PI / 2); face(leo, 'neutral'); pose(leo, { armR: -1.2, armL: -1.2, lean: 0.15 }); matchLight.position.set(1.6, 1.8, 0.9); matchLight.intensity = 0.8;
      cam(2.25, 2.25, 1.0, 2.25, 0.9, 0.85, 48);
    } else if (t < cs(5)) { // rule #5 by the window: white outside
      matchLight.position.set(-0.2, 2.2, 0.2); matchLight.intensity = 0.7;
      if (t < cs(4)) { stand(leo, -1.2, 1.6, Math.PI); face(leo, 'determined'); pose(leo, { armR: -0.3 }); cam(-0.7, 1.55, -0.5, -1.2, 1.5, 1.6, 48); }
      else { stand(leo, -1.5, 1.5, 0); face(leo, 'worried'); pose(leo, {}); cam(0.2, 1.65, 0.9, -1.4, 1.6, 2.4, 50); }
    } else { // lighting the stove, stacking and counting the wood
      matchLight.intensity = 0; const sx = 1.3, sz = -1.0; stand(leo, sx, sz, face2(0.85, -0.55)); face(leo, lit > 0.5 ? 'happy' : 'determined');
      if (t < cs(5) + (D - cs(5)) * 0.5) { pose(leo, { sit: true, armR: -1.3, armL: -0.4 }); leo.position.y -= 0.2; cam(0.3, 1.2, 0.9, STOVE.x, 0.6, STOVE.z, 45); }
      else { woodShot(t); }
    }
  }
  return () => { vignette(0.35);
    if (t > cs(1) && t < cs(2)) ['WOODSTOVE', 'BUNK', 'OLD GUESTBOOK', 'SMALL WOODPILE'].forEach((x, i) => popItem(x, t, cs(1) + 0.5 + i * 0.7, i));
    if (t > cs(2) && t < cs(3)) ['RADIO: NO SIGNAL', 'FLASHLIGHT', 'MATCHES', 'A LITTLE FOOD'].forEach((x, i) => popItem(x, t, cs(2) + 0.2 + i * 0.75, i, i === 0 ? '#ff6b6b' : '#fff'));
    ruleCard(t, cs(3) - 0.1, cs(5) - 0.2);
    if (t > cs(5) + (D - cs(5)) * 0.5) hud('9 LOGS', t, cs(5) + (D - cs(5)) * 0.5 + 0.2, W / 2, TOPY + 80, 54, '#ff8a3d', 'center');
    caption(this_caps, t); };
};

S[4] = (t, D) => { // night 1: crunching footsteps circling; morning: the ring and the trail away
  const morning = t > cs(2) - 0.2;
  if (!morning) {
    inside(DR.n1, 0.1, 'snight'); stoveSet(0.35, t); woodCount(6); winLight.intensity = 0.6; tableItems.visible = true;
    stand(leo, bunk.position.x, bunk.position.z + 0.2, Math.PI / 2, 0.55); face(leo, t > 0.8 ? 'scared' : 'sleep');
    const sat = ease(prog(t, 0.5, 1.2)); if (sat < 0.5) { leo.rotation.y = 0; leo.position.z = bunk.position.z + 0.9; pose(leo, { lie: true, armL: -0.2, armR: -0.2 }); } else { pose(leo, { sit: true, armL: -0.4, armR: -0.4, headY: t > cs(1) ? Math.sin((t - cs(1)) * 1.3) * 0.9 : 0 }); leo.position.y = 0.45; }
    if (t < cs(1)) { const lp = leo.position; cam(lp.x + 1.9, 1.5, lp.z + 1.0, lp.x, 1.2, lp.z, 45); }
    else { const k = prog(t, cs(1), cs(2) - 0.2); const a = lerp(-0.6, 2.4, k); cam(-0.8, 1.6, 0.4, -0.8 + Math.cos(a) * 3, 1.5, 0.4 - Math.sin(a) * 3, 55); }
  } else {
    world(DR.n1, 'bliz', 'bliz', 0, 8, 40); door.rotation.y = -ease(prog(t, cs(2), cs(2) + 1.0)) * 1.6; showPrints(ringPrints, 1e9, DR.n1);
    showPrints(awayPrints, t > cs(3) ? 1e9 : 0); snowfall(t, 0.6, 3);
    if (t < cs(3)) { stand(leo, 1.5, 1.6, 0); face(leo, 'worried'); pose(leo, { armR: -1.2 }); cam(0.6, 1.9, -1.0, 1.5, 1.2, 4.5, 50); }
    else if (t < cs(4)) { stand(leo, 1.5, CD + 1.0, 0, DR.n1); face(leo, 'scared'); pose(leo, { headX: 0.4 }); const k = prog(t, cs(3), cs(4)); const a = lerp(1.3, 0.6, k);
      cam(Math.cos(a) * 5.6, DR.n1 + 1.0, Math.sin(a) * 5.6 + 0.4, Math.cos(a - 0.6) * 5.4, DR.n1, Math.sin(a - 0.6) * 5.4, 50); }
    else { stand(leo, 1.4, CD + 1.0, 0, DR.n1); face(leo, 'scared'); pose(leo, { armR: -0.2 }); const lp = leo.position; const k = prog(t, cs(4), D); cam(lp.x - 1.0, lp.y + 2.4, lp.z - 0.5 - k * 0.1, 3.5, DR.n1, 12, 48); }
  }
  return () => { vignette(0.45); if (!morning) hud('NIGHT 1', t, 0.2, 70, TOPY - 10); else hud('DAY 2', t, cs(2), 70, TOPY - 10);
    if (morning && t > cs(3) && t < cs(4)) hud('SMALL. BARE. FEET.', t, cs(3) + 0.6, W / 2, TOPY + 80, 58, '#ff6b6b', 'center');
    caption(this_caps, t); };
};

S[5] = (t, D) => { // day 2: buried past the windows, smoke, the stovepipe, the last of the wood
  const roof = t > cs(2) && t < cs(4);
  if (!roof) {
    inside(DR.d2, 0.22); winLight.intensity = 0.5; tableItems.visible = true; const smk = t < cs(2) ? ease(prog(t, cs(1), cs(2))) : (t > cs(4) ? 0.15 : 0.9); smokeSet(smk, t); stoveSet(0.55, t);
    woodCount(t < cs(4) ? 5 : 3); shake = 0;
    if (t < cs(1)) { stand(leo, -0.2, 1.4, face2(-1, 1)); face(leo, 'worried'); pose(leo, {}); cam(-2.2, 1.7, 0.0, -0.9, 1.6, 2.4, 52); }
    else if (t < cs(1) + (cs(2) - cs(1)) * 0.5) { const push = Math.max(0, Math.sin(t * 7)); stand(leo, 1.5, CD - 0.55 + push * 0.06, 0); face(leo, 'determined'); pose(leo, { armL: -1.6, armR: -1.6, lean: 0.25 });
      door.rotation.y = 0; shake = push * 0.02; cam(-0.4, 1.7, 0.4, 1.5, 1.2, 2.3, 48); }
    else if (t < cs(2)) { stand(leo, 0.4, 0.4, 2.6); face(leo, 'scared'); pose(leo, { armR: -2.2, armL: -0.3, headX: 0.25, lean: 0.25 }); cam(-1.9, 2.3, -1.4, 1.2, 2.6, 0.8, 52); }
    else woodShot(t);
  } else {
    world(DR.d2, 'bliz', 'bliz', 0, 5, 40); snowfall(t, 1, 5); openHatch(1); smokeSet(0, t);
    const brushed = prog(t, cs(3) + 1.0, cs(3) + 3.0); pipeSnow.visible = brushed < 1; pipeSnow.scale.set(1, Math.max(0.05, 1 - brushed), 1); pipeSnow.position.y = 5.55 + 0.25 * (1 - brushed);
    if (t < cs(3)) { leo.visible = false; const k = prog(t, cs(2), cs(3)); cam(STOVE.x + 2.6 - k * 0.6, 5.4, STOVE.z + 2.8, STOVE.x, 5.4, STOVE.z, 40); }
    else { stand(leo, STOVE.x - 0.75, STOVE.z + 0.2, 1.4, ROOFY); face(leo, 'determined'); pose(leo, { armR: -2.6 + Math.sin(t * 10) * 0.35, armL: -0.6, lean: 0.15 });
      if (t < cs(3) + (cs(4) - cs(3)) * 0.55) cam(13, 9.5, 12, 0.6, 4.0, -0.8, 45); else cam(STOVE.x - 3.0, ROOFY + 1.8, STOVE.z + 2.0, STOVE.x - 0.3, ROOFY + 1.2, STOVE.z, 45); }
  }
  return () => { vignette(0.4); hud('DAY 2', t, 0.15, 70, TOPY - 10);
    if (t > cs(1) && t < cs(1) + (cs(2) - cs(1)) * 0.5) hud("IT WON'T OPEN", t, cs(1) + 0.6, W / 2, TOPY + 80, 58, '#ff6b6b', 'center');
    if (t > cs(4)) woodHud(t, cs(4) + 0.4);
    caption(this_caps, t); };
};

const BOY = { x: 3.0, z: -17.2 };
S[6] = (t, D) => { // dusk: the boy at the tree line, rule #5, the hatch shut
  const thin = 1 - ease(prog(t, 0.5, cs(1)));
  world(DR.dusk2, 'blizdusk', 'blizdusk', 0, lerp(5, 35, 1 - thin), lerp(40, 150, 1 - thin)); snowfall(t, lerp(0.15, 1, thin), lerp(1, 4, thin));
  const shut = t > cs(5) - 0.3; openHatch(shut ? 1 - prog(t, cs(5) - 0.3, cs(5) + 0.3) : 1);
  const peek = t > cs(5) + 1.0; if (peek) openHatch(0.35);
  stand(leo, HATCH.x, HATCH.z + 0.1, Math.PI, HATCHY - (shut && !peek ? 1.2 * prog(t, cs(5) - 0.3, cs(5)) : 0)); face(leo, t > cs(1) ? (t > cs(4) ? 'worried' : 'scared') : 'neutral');
  pose(leo, { armL: -2.0, armR: -2.0, armLz: -0.25, armRz: 0.25 });
  boy.visible = t > cs(1) && t < cs(5) - 0.1; stand(boy, BOY.x, BOY.z, face2(-BOY.x, -BOY.z)); boy.visible = t > cs(1) && t < cs(5) - 0.1; face(boy, 'neutral');
  const wave = t > cs(3) && t < cs(4); pose(boy, wave ? { armR: -2.8 + Math.sin(t * 5) * 0.3, armL: 0 } : {});
  const lp = leo.position, eye = [lp.x, lp.y + 1.65, lp.z - 0.4];
  if (t < cs(1)) cam(lp.x + 1.6, lp.y + 2.1, lp.z + 3.4, lp.x, lp.y + 1.4, lp.z - 2, 45);
  else if (t < cs(2)) cam(eye[0], eye[1], eye[2], BOY.x, groundH(BOY.x, BOY.z) + 0.8, BOY.z, 30);
  else if (t < cs(3)) cam(lp.x + 0.2, lp.y + 1.6, lp.z - 1.8, lp.x, lp.y + 1.55, lp.z, 40);
  else if (t < cs(4)) cam(eye[0], eye[1], eye[2], BOY.x, groundH(BOY.x, BOY.z) + 0.9, BOY.z, 22);
  else if (t < cs(5) - 0.3) cam(lp.x - 0.3, lp.y + 1.6, lp.z - 1.7, lp.x, lp.y + 1.55, lp.z, 38);
  else if (!peek) cam(lp.x + 1.8, ROOFY + 1.6, lp.z + 2.0, HATCH.x, ROOFY, HATCH.z, 45);
  else cam(eye[0], ROOFY + 0.2, eye[2], BOY.x, groundH(BOY.x, BOY.z) + 0.8, BOY.z, 30);
  if (peek) leo.visible = false;
  return () => { vignette(0.45); if (t > cs(4) - 0.1 && t < cs(5) - 0.2) ruleCard(t, cs(4) - 0.1, cs(5) - 0.2); caption(this_caps, t); };
};

S[7] = (t, D) => { // night 2: the last ember dies, frost spreads, letters appear from outside
  inside(DR.n2, 0.06, 'snight'); tableItems.visible = true; woodCount(0); const ember = 1 - ease(prog(t, 0.4, cs(1) - 0.3)); stoveSet(ember * 0.35, t);
  const frost = ease(prog(t, cs(1), cs(2) + 0.5)); const letters = t > cs(3) + 0.4 ? 1 + (t - cs(3) - 0.4) * 1.4 : 0; drawFrost(frost, Math.min(2, letters), t);
  winLight.intensity = 0.4 + frost * 0.8; pane.visible = true;
  stand(leo, bunk.position.x, bunk.position.z + 0.3, Math.PI / 2, 0.5); blanket.visible = true; pose(leo, { sit: true, armL: -0.9, armR: -0.9, headY: t > cs(2) + 0.3 ? -0.9 * ease(prog(t, cs(2) + 0.3, cs(2) + 0.9)) : 0 }); leo.position.y = 0.45;
  face(leo, t > cs(2) ? 'scared' : 'worried');
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(STOVE.x - 1.3 + k * 0.3, 1.0, STOVE.z + 1.7, STOVE.x, 0.5, STOVE.z + 0.2, 42); }
  else if (t < cs(2)) { if (t < cs(1) + (cs(2) - cs(1)) * 0.5) { const lp = leo.position; cam(lp.x + 1.8, 1.4, lp.z + 0.8, lp.x, 1.25, lp.z, 45); } else cam(-1.2, 1.7, 0.6, -1.2, 1.7, CD, 50); }
  else if (t < cs(3)) { const lp = leo.position; cam(lp.x + 2.3, 1.6, lp.z + 0.6, lp.x, 1.4, lp.z, 42); }
  else { const k = ease(prog(t, cs(3), D)); camLerp([-1.2, 1.7, 0.4, -1.2, 1.7, CD], [-1.2, 1.75, VERT ? 0.7 : 1.15, -1.2, 1.75, CD], k); }
  return () => { vignette(0.5); hud('NIGHT 2', t, 0.15, 70, TOPY - 10); if (t > 0.6) woodHud(t, 0.6, 'WOOD: 0'); caption(this_caps, t); };
};

S[8] = (t, D) => { // TAKE ME HOME; burning the bunk; sunrise; HELP stamped in the slope
  const outside = t > cs(2) - 0.2;
  if (!outside) {
    inside(DR.n2, 0.08, 'snight'); tableItems.visible = true; pane.visible = true; drawFrost(1, 99, t); winLight.intensity = 1.2;
    if (t < cs(1)) { const k = ease(prog(t, 0, cs(1))); stoveSet(0, t); const zz = VERT ? 0.9 : 0.4; camLerp([-1.2, 1.7, 1.35 - zz, -1.2, 1.7, CD], [-1.2, 1.72, 1.05 - zz, -1.2, 1.7, CD], k); leo.visible = false; }
    else { const k = prog(t, cs(1), cs(2) - 0.2); const left = 6 - Math.floor(k * 6.99); boards.forEach((b, i) => b.visible = i < left); bunk.userData.mattress.visible = left > 2;
      stoveSet(0.3 + 0.7 * clamp(k * 3), t); const sx = 1.3, sz = -1.0; stand(leo, sx, sz, face2(0.85, -0.55)); pose(leo, { sit: true, armR: -1.3 - Math.max(0, Math.sin(t * 3)) * 0.5, armL: -0.4 }); leo.position.y -= 0.2;
      hold('board', -1.3); face(leo, 'determined');
      if (t < cs(1) + (cs(2) - cs(1)) * 0.5) cam(0.3, 1.2, 0.9, STOVE.x, 0.6, STOVE.z, 45); else cam(-0.2, 1.6, 0.4, sx, 0.8, sz - 0.2, 48); }
  } else {
    const sun = ease(prog(t, cs(2) - 0.2, cs(2) + 2)); world(DR.d3, 'blizdusk', 'sdawn', sun, lerp(5, 60, sun), lerp(40, 260, sun)); snowfall(t, 1 - sun, 3); openHatch(1);
    helpSet(t > cs(3) ? 1 : 0.0001); stoveSet(0.6, t);
    if (t < cs(3)) { leo.visible = false; const k = prog(t, cs(2), cs(3)); cam(14 - k * 2, 9, 15, 0, 2.5, 0, 45); }
    else if (t < cs(4)) { stand(leo, 0.2, 0.6, 0, ROOFY); face(leo, t > cs(3) + 1.6 ? 'scared' : 'neutral'); pose(leo, { armL: t > cs(3) + 1.6 ? -1.2 : 0, armR: t > cs(3) + 1.6 ? -1.2 : 0, headX: 0.35 });
      const lp = leo.position; cam(lp.x + 0.6, lp.y + 1.5, lp.z + 3.2, lp.x, lp.y + 1.35, lp.z, 40); }
    else { stand(leo, 0.2, 1.4, 0, ROOFY); face(leo, 'scared'); pose(leo, { headX: 0.45, armL: -0.5, armR: -0.5 }); const k = ease(prog(t, cs(4), D));
      if (VERT) camLerp([0.4, ROOFY + 7, -4.5, 0, DR.d3, 15], [0.2, ROOFY + 11, -7, 0, DR.d3, 17], k); else camLerp([0.4, ROOFY + 3.0, -1.6, 0, DR.d3, 15], [0.2, ROOFY + 6.5, -3.4, 0, DR.d3, 17.5], k); }
  }
  return () => { vignette(0.35); if (outside) hud('DAY 3', t, cs(2), 70, TOPY - 10);
    if (outside && t > cs(4) + 0.6) hud('HELP', t, cs(4) + 0.8, W / 2, TOPY + 90, 90, '#ffd43b', 'center');
    caption(this_caps, t); };
};

const HELI = { x: -11, z: 8 };
S[9] = (t, D) => { // rescue
  world(DR.d3, 'sday', 'sday', 0, 60, 260); heli.visible = true; rotor.rotation.y = t * 22; tailRotor.rotation.x = t * 30; const fill = t > cs(3) ? ease(prog(t, cs(3), D)) : 0; helpSet(1 - fill * 0.92);
  if (t < cs(1)) { const k = ease(prog(t, 0, cs(1))); heli.position.set(lerp(-8, HELI.x, k), lerp(26, 9, k) + DR.d3, lerp(-70, -6, k)); heli.rotation.set(0.12 * (1 - k), 0.6, 0);
    stand(leo, 0.4, 0.4, 2.4, ROOFY); face(leo, 'happy'); pose(leo, { armR: -2.9 + Math.sin(t * 10) * 0.4, armL: -2.9 + Math.sin(t * 10 + 1) * 0.4, armLz: -0.3, armRz: 0.3 });
    const lp = leo.position; cam(lp.x + 3.2, lp.y + 1.0, lp.z + 4.5, heli.position.x * 0.5, lp.y + 3.5, heli.position.z * 0.5 - 4, 50); }
  else if (t < cs(2)) { heli.position.set(HELI.x, groundH(HELI.x, HELI.z), HELI.z); heli.rotation.set(0, 0.9, 0);
    stand(pilot, HELI.x + 2.6, HELI.z + 1.6, 1.9); face(pilot, 'happy'); pose(pilot, { armR: -1.2 + Math.sin(t * 3) * 0.3, armL: 0 });
    stand(leo, HELI.x + 4.0, HELI.z + 1.2, -1.6); face(leo, 'happy'); pose(leo, {});
    cam(HELI.x + 14, DR.d3 + 7.5, HELI.z + 16, HELI.x + 6, DR.d3 + 0.5, HELI.z + 4, 45); }
  else if (t < cs(3)) { heli.position.set(HELI.x, groundH(HELI.x, HELI.z), HELI.z); heli.rotation.set(0, 0.9, 0);
    const sdx = Math.cos(0.9), sdz = -Math.sin(0.9); stand(leo, HELI.x + sdx * 1.35, HELI.z + sdz * 1.35, Math.atan2(sdx, sdz), groundH(HELI.x, HELI.z) + 0.35); rescueBlanket.visible = true; pose(leo, { sit: true, armL: -0.9, armR: -0.9 }); face(leo, 'worried');
    const lp = leo.position; const fx = Math.sin(leo.rotation.y), fz = Math.cos(leo.rotation.y); cam(lp.x + fx * 1.9 + 0.3, lp.y + 1.2, lp.z + fz * 1.9, lp.x, lp.y + 1.05, lp.z, 40); }
  else { const k = ease(prog(t, cs(3), D)); heli.position.set(lerp(HELI.x, 2, k), DR.d3 + lerp(1, 16, k), lerp(HELI.z, 30, k)); heli.rotation.set(-0.08, 0.9 - k * 0.6, 0);
    const hp = heli.position; cam(hp.x + 1.6, hp.y + 1.2, hp.z + 0.6, 0, DR.d3, 17, 50); }
  return () => { vignette(0.25); if (t > cs(1) - 0.3) hud('RESCUED', t, cs(1) - 0.3, 70, TOPY - 10, 64, '#69db7c'); caption(this_caps, t); };
};

const BOOK = { x: 2.25, y: 0.97, z: 0.9 };
S[10] = (t, D) => { // the guestbook: 20 years ago, the crayon drawing
  inside(DR.d3, 0.3); stoveSet(0.5, t); tableItems.visible = false; winLight.intensity = 0.8;
  if (t < cs(1)) { guestbook.visible = t < cs(0) + 1.4; stand(leo, -1.5, -1.6, Math.PI); face(leo, 'neutral');
    const reach = ease(prog(t, 0.3, 1.2)); pose(leo, { armR: -1.2 - reach * 1.4, armL: -0.2 }); if (t > 1.4) { hold('book', -1.4); pose(leo, { armR: -1.4, armL: -0.2 }); }
    leo.rotation.y = t > 1.6 ? Math.PI - ease(prog(t, 1.6, 2.4)) * Math.PI : Math.PI;
    if (t < 1.8) cam(-0.6, 1.9, 0.6, -1.8, 1.9, -CD, 48); else { const lp = leo.position; cam(lp.x + 0.6, lp.y + 1.5, lp.z + 2.0, lp.x, lp.y + 1.3, lp.z, 42); } }
  else {
    guestbook.visible = false; openBook.visible = true; openBook.position.set(BOOK.x, BOOK.y, BOOK.z); openBook.rotation.set(0, Math.PI / 2, 0);
    const flips = t < cs(2) ? (t - cs(1)) * 3.2 : 0; openBook.userData.flip.rotation.z = -(flips % 1) * Math.PI; openBook.userData.flip.visible = t < cs(2);
    stand(leo, BOOK.x - 1.0, BOOK.z, Math.PI / 2); face(leo, t > cs(4) ? 'scared' : 'worried'); pose(leo, { armR: -1.0, armL: -1.0, headX: 0.45 });
    if (t < cs(2)) cam(BOOK.x - 0.35, BOOK.y + 0.75, BOOK.z + 0.15, BOOK.x, BOOK.y, BOOK.z, 45);
    else if (t < cs(4)) cam(BOOK.x - 0.3, BOOK.y + 0.9, BOOK.z, BOOK.x, BOOK.y, BOOK.z, 45);
    else { const lp = leo.position; cam(lp.x + 1.4, lp.y + 1.55, lp.z + 0.15, lp.x, lp.y + 1.5, lp.z, 36); }
  }
  return () => { vignette(0.45);
    if (t > cs(1) && t < cs(4)) hud('20 YEARS AGO', t, cs(1) + 0.4, W / 2, TOPY - 20, 60, '#ffd43b', 'center');
    if (t > cs(2) && t < cs(4) + 0.3) crayonPage(ease(prog(t, cs(2), cs(2) + 0.5)) * (1 - prog(t, cs(4), cs(4) + 0.3)), t, prog(t, cs(3) + 0.2, cs(3) + 0.8));
    if (t > cs(5)) { const k = ease(prog(t, cs(5), cs(5) + 0.3)); g2.save(); g2.translate(W / 2, H * 0.3); g2.scale(k, k);
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: 1 NIGHT LEFT
  world(DR.d3, 'blizdusk', 'blizdusk', 0, 8, 60); showPrints(ringPrints, 1e9, DR.d3); openHatch(1); snowfall(3, 0.7, 2);
  stand(leo, HATCH.x, HATCH.z + 0.1, 0.35, HATCHY + 0.1); face(leo, 'scared'); pose(leo, { armL: -2.3, armR: -2.3, armLz: -0.3, armRz: 0.3 });
  const lp = leo.position; cam(lp.x + 2.8, lp.y + 3.1, lp.z + 4.3, lp.x - 0.4, lp.y + 1.2, lp.z - 0.6, 52);
  return () => { vignette(0.45);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.27), H * (VERT ? 0.2 : 0.3)); g2.rotate(-0.05); strokeText('1 NIGHT', 0, 0, VERT ? 120 : 140, '#fff', 'center', 0.14); strokeText('LEFT', 0, VERT ? 120 : 135, VERT ? 120 : 140, '#ff3b3b', 'center', 0.14); g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips
  world(DR.d3, 'sdawn', 'sdawn', 0, 40, 220); openHatch(1); stand(leo, 0.3, 0.4, 0.2, ROOFY); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  const lp = leo.position; cam(lp.x + 1.4, lp.y + 1.4, lp.z + 5.4, lp.x - 0.4, lp.y + 1.5, lp.z, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};

let this_caps = [];
export let TIMING = [];
export async function init() {
  await document.fonts.load('40px "Lucky"');
  [pageTex].forEach(tx => { tx.userData.draw(tx.userData.x); tx.needsUpdate = true; });
  TIMING = await (await fetch(new URL('./timing.json', import.meta.url))).json();
  let acc = 0; TIMING.forEach(s => { s.t0 = acc; acc += s.duration; }); return acc;
}
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; heldOff(); [leo, boy, pilot].forEach(c => { face(c, 'neutral'); c.rotation.set(0, 0, 0); });
  setFlash(0); setRain(t, false); setClouds(T, 0); fogR(80, 320); shake = 0;
  stoveSet(0, t); matchLight.intensity = 0; winLight.intensity = 0; smokeSet(0, t); openHatch(0); door.rotation.y = 0; woodCount(9); pane.visible = false;
  boards.forEach(b => b.visible = true); bunk.userData.mattress.visible = true; pipeSnow.visible = false; tableItems.visible = false; guestbook.visible = true; flakes.visible = false;
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  water.visible = false;
  matchLight.intensity *= 4; winLight.intensity *= 5; [stoveLight, matchLight, winLight].forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
