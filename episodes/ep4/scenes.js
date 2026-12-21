import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setClouds, setRain,
  makeLeo, makePerson, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 4: trapped in a flooding jungle cave.
// Cave (around the origin): C1 = ledge chamber (ledge on its north side, z < -3), T1 = entrance tunnel going +z with a sump,
// T2 = narrow side tunnel going east from the ledge, C2 = huge chamber with a ceiling crack near its east wall,
// chimney = open shaft at the west end of the ledge. Outside: a jungle hillside at OX (cave mouth at its foot, hole near the top).
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const smooth = e => e * e * (3 - 2 * e);

// ---------- light presets ----------
PRESETS.cave = { top: 0x000000, bot: 0x06080b, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.32, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.cavedim = { ...PRESETS.cave, hemi: 0.12 };
PRESETS.cavedark = { ...PRESETS.cave, hemi: 0.0 };
PRESETS.jday = { top: 0x5a9fd8, bot: 0xd8efe0, fog: 0xc6dccb, sun: 2.0, sunC: 0xfff1d6, hemi: 0.95, water: 0x000000, disc: 0xfff3b0, discY: 60 };
PRESETS.jstorm = { top: 0x1c2228, bot: 0x3a4642, fog: 0x3a4642, sun: 0.15, sunC: 0xaab8c0, hemi: 0.35, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.jdawn = { top: 0x7d8fb8, bot: 0xf1cfb0, fog: 0xd9d4cc, sun: 1.5, sunC: 0xffd6a8, hemi: 0.85, water: 0x000000, disc: 0xffe0a8, discY: 8 };
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }

// ---------- the cave (voxel floor + ceiling columns) ----------
const TOPY_ROCK = 45;
const CX0 = -13, CX1 = 50, CZ0 = -18, CZ1 = 26;
const CRACK = { x: 43.5, z: -5 };
function cell(x, z) { // [floor, ceiling]
  let f = 99, c = 99;
  const d1 = Math.hypot(x / 9, z / 7.5);
  if (d1 < 1) { f = 0.5; c = 6.5 + 2.5 * (1 - d1); if (d1 < 0.42 && z > -2.5) f = -1; if (z < -3) f = 1.75; }
  if (x >= -7.6 && x <= -5.9 && z >= -5.6 && z <= -4.0) { f = 1.75; c = 99; }                     // chimney shaft
  if (Math.abs(x) <= 1.6 && z > 5 && z < 24) { f = z < 8.5 ? 0.5 : z < 16 ? -2 : 0.5; c = z < 9.5 ? 3.2 : z < 11 ? 1.5 : z < 15 ? 0.0 : 3.0; } // entrance tunnel + sump
  if (z >= -6 && z <= -4.5 && x > 2 && x < 22) { f = 1.75; c = 3.8; }                               // narrow side tunnel
  const d2 = Math.hypot((x - 33) / 13, (z + 5) / 10);
  if (d2 < 1) { f = 1.75; c = 5 + 20 * (1 - d2 * d2); if (Math.abs(x - CRACK.x) < 0.6 && Math.abs(z - CRACK.z) < 3.2) c = 99; }
  return [f, c];
}
export function groundH(x, z) { const [f, c] = cell(Math.round(x), Math.round(z)); return f >= 99 ? TOPY_ROCK : f; }
const caveG = new THREE.Group();
{ const cols = [];
  for (let x = CX0; x <= CX1; x++) for (let z = CZ0; z <= CZ1; z++) { const [f, c] = cell(x, z);
    if (f >= 99 || f >= c) { cols.push([x, z, -4, TOPY_ROCK, 0]); continue; }
    cols.push([x, z, -4, f, 1]); if (c < TOPY_ROCK) cols.push([x, z, c, TOPY_ROCK, 2]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.85 }), cols.length); im.castShadow = false; im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(7);
  cols.forEach(([x, z, a, b, kind], i) => { o.position.set(x, (a + b) / 2, z); o.scale.set(1, b - a, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (kind === 1) col.setHSL(0.08 + r() * 0.02, 0.18, (b > 1.5 ? 0.36 : 0.27) + r() * 0.05); else col.setHSL(0.07 + r() * 0.03, 0.14 + r() * 0.06, 0.3 + r() * 0.08);
    im.setColorAt(i, col); });
  caveG.add(im);
  // stalactites in the big chamber and the ledge chamber
  const sm = mat(0x6b5a4a, { roughness: 0.8 }); const rr = rnd(9);
  for (let i = 0; i < 70; i++) { const big = i < 45; const x = big ? 33 + (rr() - 0.5) * 22 : (rr() - 0.5) * 14, z = big ? -5 + (rr() - 0.5) * 16 : (rr() - 0.5) * 10;
    const [f, c] = cell(Math.round(x), Math.round(z)); if (f >= c || c >= 99) continue; const L = 0.6 + rr() * (big ? 3 : 1.4);
    for (let k = 0; k < 3; k++) { const b = box(0.5 * (1 - k * 0.3), L / 3, 0.5 * (1 - k * 0.3), sm); b.position.set(x, c - L / 6 - k * L / 3, z); caveG.add(b); } }
}
scene.add(caveG);
// moonlight / daylight through the crack in C2
const crackGlow = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 6.2), new THREE.MeshBasicMaterial({ color: 0xc8d6e6, fog: false })); crackGlow.position.set(CRACK.x, TOPY_ROCK - 0.5, CRACK.z); scene.add(crackGlow);
const shaftGeo = new THREE.BoxGeometry(1.0, 1, 6.0); shaftGeo.translate(0, -0.5, 0);
const crackShaft = new THREE.Mesh(shaftGeo, new THREE.MeshBasicMaterial({ color: 0xb8c8e0, transparent: true, opacity: 0.07, depthWrite: false })); crackShaft.position.set(CRACK.x, TOPY_ROCK - 0.6, CRACK.z); crackShaft.scale.y = TOPY_ROCK - 2.2; crackShaft.rotation.z = 0.12; scene.add(crackShaft);
const crackLight = new THREE.SpotLight(0xb8c8ff, 0, 60, 0.18, 0.6, 1.0); crackLight.position.set(CRACK.x, TOPY_ROCK - 1, CRACK.z); crackLight.target.position.set(CRACK.x - 2, 1.7, CRACK.z); scene.add(crackLight, crackLight.target);

// rock steps up into the chimney
const steps = new THREE.Group(); { const m = mat(0x7a6655, { roughness: 0.9 });
  for (let i = 0; i < 26; i++) { const y = 2.1 + i * 0.62; const side = i % 2; const b = box(0.7, 0.3, 0.7, m); b.position.set(side ? -7.4 : -6.1, y, -4.8 + (i % 3 - 1) * 0.35); steps.add(b); } }
scene.add(steps);

// the flood water (one level for the ledge chamber, the entrance tunnel and the side tunnel)
const floodM = new THREE.MeshStandardMaterial({ color: 0x1b2a33, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.86 });
const flood = box(36, 1, 40, floodM); flood.castShadow = false; flood.receiveShadow = true; scene.add(flood);
function setFlood(level, brown = 0) { flood.visible = true; flood.position.set(5, (level - 6) / 2, 6); flood.scale.y = (level + 6); floodM.color.setRGB(lerp(0.105, 0.36, brown), lerp(0.165, 0.24, brown), lerp(0.2, 0.12, brown)); }
// ripple rings on the water
const rippleM = new THREE.MeshBasicMaterial({ color: 0xdfe8f0, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
const ripples = [0, 1, 2, 3, 4, 5].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 28), rippleM.clone()); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
function ripple(i, x, z, level, age, maxR = 1.6, a0 = 0.6) { const m = ripples[i]; if (age < 0 || age > 1.6) return; m.visible = true; const s = 0.1 + age / 1.6 * maxR; m.position.set(x, level + 0.03, z); m.scale.setScalar(s); m.material.opacity = a0 * (1 - age / 1.6); }

// chalk arrows (canvas texture)
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x, draw }; return t; }
const arrowTex = canvasTex(256, 128, x => { x.clearRect(0, 0, 256, 128); x.strokeStyle = '#f1f3f5'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 15;
  x.beginPath(); x.moveTo(22, 66); x.lineTo(210, 62); x.stroke(); x.beginPath(); x.moveTo(160, 22); x.lineTo(222, 62); x.lineTo(162, 104); x.stroke();
  x.globalAlpha = 0.35; x.lineWidth = 6; x.beginPath(); x.moveTo(30, 74); x.lineTo(200, 72); x.stroke(); });
const arrowM = new THREE.MeshStandardMaterial({ map: arrowTex, transparent: true, roughness: 0.9, depthWrite: false });
// find the rock face from (x0,z0) going along angle a; returns the point just in front of it and the inward angle
function wallAt(x0, z0, a, y) { for (let d = 0; d < 30; d += 0.05) { const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; const [f, c] = cell(Math.round(x), Math.round(z)); if (f >= c || f > y || c < y) return { x: x0 + Math.cos(a) * (d - 0.06), z: z0 + Math.sin(a) * (d - 0.06) }; } return { x: x0, z: z0 }; }
function makeArrow(x0, z0, a, y, rotZ = 0, s = 0.9) { const p = wallAt(x0, z0, a, y); const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), arrowM); m.position.set(p.x, y, p.z);
  m.rotation.set(0, -a - Math.PI / 2, 0); m.rotateZ(rotZ); caveG.add(m); m.userData.y = y; return m; }
// arrows round the ledge chamber, low ones and high ones, all pointing toward the entrance tunnel
const wallArrows = [[0.4, 0.85, 0], [0.9, 1.3, 0.3], [2.4, 0.8, -0.2], [2.7, 1.25, 0], [2.05, 1.0, 0.2], [0.1, 1.35, -0.1]].map(([a, y, rz]) => makeArrow(0, 0.5, a, y, rz));
const hookArrow = wallArrows[0]; hookArrow.scale.setScalar(1.35);
const forkArrow = makeArrow(4, -5.25, -Math.PI / 2, 2.6, 0, 0.8); // at the side-tunnel mouth (drawn in scene 3)
const chimneyArrows = [0, 1, 2, 3].map(i => makeArrow(-6.5, -4.6, Math.PI, 2.6 + i * 1.5, Math.PI / 2, 0.8)); // on the chimney wall, pointing up

// small wet bare footprints
const printM = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.05, metalness: 0.4 });
function walkPath(pts, stride, arr) { let side = 1, acc = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    const hx = (bx - ax) / L, hz = (bz - az) / L; while (acc <= L) { const x = ax + hx * acc, z = az + hz * acc; arr.push({ x: x - hz * 0.08 * side, z: z + hx * 0.08 * side, ry: Math.atan2(hx, hz) }); side = -side; acc += stride; } acc -= L; } }
const FOOT = [[0.09, 0.15, 0, 0], [0.04, 0.04, -0.035, 0.11], [0.03, 0.03, 0, 0.115], [0.03, 0.03, 0.03, 0.11], [0.025, 0.025, 0.052, 0.095]];
function printIM(arr) { const g = new THREE.Group(); const o = new THREE.Object3D(); const ims = FOOT.map(([w, d, ox, oz]) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, 0.012, d), printM, arr.length); g.add(im); return { im, ox, oz }; });
  arr.forEach((p, i) => { const y = groundH(p.x, p.z) + 0.007; ims.forEach(({ im, ox, oz }) => { o.position.set(p.x + Math.sin(p.ry) * oz + Math.cos(p.ry) * ox, y, p.z + Math.cos(p.ry) * oz - Math.sin(p.ry) * ox); o.rotation.set(0, p.ry, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); });
  g.userData.ims = ims.map(x => x.im); g.userData.n = arr.length; scene.add(g); return g; }
const LEDGE = { x: 0, z: -4.6 };
const P1 = []; walkPath([[0.9, -4.0], [2.2, -4.6], [3.6, -5.2], [8, -5.3], [21, -5.2], [26, -5.0], [38, -5.4], [42.4, -5.0]], 0.34, P1);
const ledgePrints = printIM(P1);
function showPrints(n = 1e9) { ledgePrints.visible = true; ledgePrints.userData.ims.forEach(im => im.count = Math.min(P1.length, Math.max(0, Math.floor(n)))); }

// ---------- props ----------
const dark = mat(0x212529), white = mat(0xf1f3f5);
const items = new THREE.Group(); const ITEMS = [];
{ const add = (o, x, z) => { o.position.set(x, 0, z); items.add(o); ITEMS.push(o); return o; };
  const bat = () => { const g = new THREE.Group(); const b = box(0.12, 0.08, 0.24, mat(0x343a40)); b.position.y = 0.04; g.add(b); const t = box(0.122, 0.082, 0.06, mat(0xe8590c)); t.position.set(0, 0.04, 0.1); g.add(t); return g; };
  add(bat(), -0.85, -0.15); add(bat(), -0.6, -0.15);
  const bot = new THREE.Group(); { const b = box(0.16, 0.38, 0.16, new THREE.MeshStandardMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.6, roughness: 0.1 })); b.position.y = 0.19; bot.add(b); const c = box(0.09, 0.06, 0.09, mat(0x1971c2)); c.position.y = 0.41; bot.add(c); } add(bot, -0.25, -0.2);
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const b = box(0.32, 0.05, 0.12, mat(0xd9480f)); b.position.y = 0.025; g.add(b); add(g, 0.15, -0.3 + i * 0.16); }
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 16), mat(0xe8c170)); rope.rotation.x = Math.PI / 2; rope.position.y = 0.06; const rg = new THREE.Group(); rg.add(rope); add(rg, 0.65, -0.1);
  const wh = new THREE.Group(); { const b = box(0.18, 0.07, 0.07, mat(0xfab005)); b.position.y = 0.035; wh.add(b); } add(wh, 0.95, 0.2);
  const ch = new THREE.Group(); { const b = box(0.06, 0.06, 0.22, white); b.position.y = 0.03; ch.add(b); } add(ch, 1.2, 0.05); }
scene.add(items);
const tape = new THREE.Group(); { const t = box(0.08, 0.01, 10, mat(0xfcc419)); t.position.set(0, 0.02, 0); tape.add(t); const c = box(0.3, 0.25, 0.3, mat(0xfab005)); c.position.set(0, 0.13, -5); tape.add(c); } scene.add(tape);
const notebook = box(0.5, 0.04, 0.36, mat(0x2b8a3e)); scene.add(notebook);

// ---------- outside: jungle hillside ----------
const OX = 400;
const MOUTH = { x: 0, z: 19.4 }, HOLE = { x: 0.5, z: -6 };
function extRaw(x, z) {
  let h = 15 * smooth(clamp((22 - z) / 42)) + 0.9 * Math.sin(x * 0.21 + z * 0.13) + 0.6 * Math.sin(x * 0.4 - z * 0.3);
  if (z < 19.5 && Math.abs(x) < 9) h = Math.max(h, 4.2 + (z < 15 ? (15 - z) * 0.3 : 0));
  const valley = smooth(clamp((Math.abs(x) - 1) / 8)); if (z > 20) h *= 0.15 + 0.85 * valley;
  return Math.max(0, h);
}
export function extH(x, z) { x = Math.round(x); z = Math.round(z); if (Math.abs(x) > 46 || Math.abs(z) > 46) return 0; return Math.round(extRaw(x, z) * 2) / 2; }
const ext = new THREE.Group();
{ const cols = []; for (let x = -46; x <= 46; x++) for (let z = -46; z <= 46; z++) cols.push([x, z, extH(x, z)]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), cols.length); im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(21);
  cols.forEach(([x, z, h], i) => { o.position.set(OX + x, (h - 3) / 2, z); o.scale.set(1, h + 3, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (z > 15 && z < 20.5 && Math.abs(x) < 9 && h > 2) col.setHSL(0.08, 0.12, 0.4 + r() * 0.06); else col.setHSL(0.27 + r() * 0.06, 0.5, 0.3 + r() * 0.07);
    im.setColorAt(i, col); });
  ext.add(im);
  const gp = box(1600, 1, 1600, mat(0x2f6b2f, { roughness: 1 })); gp.position.set(OX, -0.6, 0); gp.castShadow = false; ext.add(gp);
  const r2 = rnd(33); const trunkM = mat(0x5c3d24), leafMs = [0x2b8a3e, 0x37b24d, 0x237032, 0x40c057].map(c => mat(c, { roughness: 0.9 }));
  for (let i = 0; i < 120; i++) { const x = (r2() - 0.5) * 90, z = (r2() - 0.5) * 90; if (Math.abs(x) < 5 && z > -12) continue; if (Math.hypot(x - HOLE.x, z - HOLE.z) < 4) continue;
    const h = extH(x, z), th = 4 + r2() * 5; const t = box(0.6, th, 0.6, trunkM); t.position.set(OX + x, h + th / 2, z); ext.add(t);
    for (let k = 0; k < 3; k++) { const s = 3.2 - k * 0.8 + r2(); const l = box(s, 1.2, s, leafMs[(i + k) % 4]); l.position.set(OX + x + (r2() - 0.5) * 0.6, h + th + k * 0.9 - 0.4, z + (r2() - 0.5) * 0.6); ext.add(l); } }
  // the cave mouth: a dark hole in the rock face, with a rocky frame
  const hole = box(2.8, 3.0, 0.4, new THREE.MeshBasicMaterial({ color: 0x050505 })); hole.position.set(OX + MOUTH.x, 1.5, MOUTH.z); ext.add(hole);
  const rm = mat(0x6c6156); [[-1.7, 1.6, 0.8, 3.4], [1.7, 1.6, 0.8, 3.4], [0, 3.35, 4.2, 0.7]].forEach(([x, y, w, h]) => { const b = box(w, h, 0.8, rm); b.position.set(OX + x, y, MOUTH.z + 0.2); ext.add(b); });
  // the hole near the top
  const hy = extH(HOLE.x, HOLE.z); const top = box(1.5, 0.1, 1.5, new THREE.MeshBasicMaterial({ color: 0x050505 })); top.position.set(OX + HOLE.x, hy + 0.06, HOLE.z); ext.add(top);
  [[-1.05, 0], [1.05, 0], [0, -1.05], [0, 1.05]].forEach(([dx, dz]) => { const b = box(dx ? 0.6 : 2.7, 0.5, dz ? 0.6 : 2.1, rm); b.position.set(OX + HOLE.x + dx, hy + 0.2, HOLE.z + dz); ext.add(b); }); }
scene.add(ext);
const HOLEY = extH(HOLE.x, HOLE.z);
const pond = box(14, 0.4, 9, new THREE.MeshStandardMaterial({ color: 0x6b4f2e, roughness: 0.2, metalness: 0.2 })); pond.position.set(OX, 0.15, 24.5); scene.add(pond);
const stream = box(2.4, 0.2, 6, new THREE.MeshStandardMaterial({ color: 0x7a5a32, roughness: 0.2 })); stream.position.set(OX, 0.12, 22.5); scene.add(stream);
const mist = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: 0xf1ece4, transparent: true, opacity: 0.18, depthWrite: false }); const r = rnd(5);
  for (let i = 0; i < 18; i++) { const b = box(14 + r() * 14, 1.5, 6 + r() * 6, m); b.position.set(OX + (r() - 0.5) * 70, 3 + r() * 8, (r() - 0.5) * 60); mist.add(b); } }
scene.add(mist);

// ---------- cast ----------
const leo = makeLeo(); const LU = leo.userData;
const bootM = mat(0x8a5a2b);
[LU.legL, LU.legR].forEach(l => { const b = l.children[1]; b.material = bootM; b.scale.set(1.12, 0.48, 1.18); b.position.set(0, -1.8, 0.06); });
function addHelmet(u, col) { const g = new THREE.Group(); const h = box(1.5, 0.5, 1.5, mat(col)); h.position.y = 1.5; g.add(h); const r = box(1.62, 0.1, 1.62, mat(col)); r.position.y = 1.28; g.add(r);
  const lampBody = box(0.42, 0.32, 0.22, dark); lampBody.position.set(0, 1.48, 0.8); g.add(lampBody); const lens = new THREE.MeshBasicMaterial({ color: 0xfff3bf });
  const ln = box(0.32, 0.22, 0.05, lens); ln.position.set(0, 1.48, 0.92); g.add(ln); u.headG.add(g); return { g, lens }; }
const LH = addHelmet(LU, 0xf1f3f5);
const lamp = new THREE.SpotLight(0xfff1cc, 40, 40, 0.5, 0.55, 1.3); lamp.position.set(0, 1.48, 0.95); LU.headG.add(lamp);
lamp.target.position.set(0, 0.2, 12); LU.headG.add(lamp.target); lamp.castShadow = false;
const beamGeo = new THREE.CylinderGeometry(1.6, 0.12, 1, 14, 1, true); beamGeo.translate(0, 0.5, 0); beamGeo.rotateX(Math.PI / 2);
const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff3bf, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
beam.position.set(0, 1.48, 0.95); beam.scale.set(1, 1, 18); beam.rotation.x = 0.06; LU.headG.add(beam);
const fill = new THREE.PointLight(0xffe0b0, 0, 14, 1.2); scene.add(fill);
function fillAt(x, y, z, i = 6) { fill.position.set(x, y, z); fill.intensity = i; }
const faceFill = new THREE.PointLight(0xffe2b0, 0, 3, 1.5); faceFill.position.set(0, -0.4, 2.2); LU.headG.add(faceFill); // light bouncing back from the rock, for close-ups
// lamp state: k = 1 full white, 0.5 yellow, 0.2 orange, 0 off
function lampSet(k, beamOn = true) { const on = k > 0.01; lamp.intensity = on ? 40 * Math.pow(k, 1.4) : 0; beam.visible = on && beamOn; faceFill.intensity = on ? 3 * k : 0;
  const c = new THREE.Color().setRGB(1, lerp(0.55, 0.95, clamp(k * 1.3)), lerp(0.15, 0.8, clamp((k - 0.3) * 1.5))); lamp.color.copy(c); beam.material.color.copy(c); LH.lens.color.copy(on ? c : new THREE.Color(0x333333));
  beam.scale.set(lerp(0.6, 1, k), lerp(0.6, 1, k), 18 * lerp(0.4, 1, k)); }
const blanket = box(2.5, 2.4, 1.4, mat(0x7c8aa0)); blanket.position.y = 3.0; LU.body.add(blanket);
const held = {};
function holdable(name, obj, s = 2.78) { obj.scale.setScalar(s); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); LU.armR.add(p); held[name] = p; return p; }
holdable('whistle', box(0.18, 0.07, 0.07, mat(0xfab005)));
holdable('battery', box(0.12, 0.08, 0.24, mat(0x343a40)));
holdable('chalk', box(0.06, 0.06, 0.22, white));
holdable('bar', box(0.32, 0.05, 0.12, mat(0xd9480f)));
holdable('tape', box(0.3, 0.25, 0.3, mat(0xfab005)));
function heldOff() { Object.values(held).forEach(h => h.visible = false); blanket.visible = false; }
function hold(name, armR) { const h = held[name]; h.visible = true; h.rotation.x = -armR; }
const fallBat = box(0.12 * 2.78 * 0.36, 0.08 * 2.78 * 0.36, 0.24 * 2.78 * 0.36, mat(0x343a40)); scene.add(fallBat);

// the guide: short black braid, green jacket, yellow helmet
const guide = makePerson({ skin: 0xd9a77c, shirt: 0x2f9e44, pants: 0x495057, shoes: 0x5c3d24, hair: 0x111111, height: 0.95, width: 0.95 });
const GH = addHelmet(guide.userData, 0xfcc419);
{ const br = box(0.35, 1.3, 0.3, mat(0x111111)); br.position.set(0, 0.2, -0.82); guide.userData.headG.add(br); }
const guideLamp = new THREE.SpotLight(0xfff1cc, 0, 30, 0.5, 0.6, 1.3); guideLamp.position.set(0, 1.48, 0.95); guide.userData.headG.add(guideLamp); guideLamp.target.position.set(0, 0, 10); guide.userData.headG.add(guideLamp.target);
// rescue team in red jackets
const team = [0xd9a77c, 0xf2c79b, 0x8d5a3b].map((sk, i) => { const p = makePerson({ skin: sk, shirt: 0xe03131, pants: 0x343a40, shoes: 0x1a1a1a, hair: [0x5a3a1e, 0x868e96, 0x111111][i], height: [1.05, 1.0, 0.97][i] });
  addHelmet(p.userData, [0xf1f3f5, 0xfcc419, 0xf1f3f5][i]); const l = new THREE.SpotLight(0xfff1cc, 0, 30, 0.55, 0.6, 1.3); l.position.set(0, 1.48, 0.95); p.userData.headG.add(l); l.target.position.set(0, 0, 10); p.userData.headG.add(l.target); p.userData.lamp = l; return p; });
// the boy: Leo's look, child-sized, barefoot
const boy = makeLeo(); boy.scale.setScalar(0.36 * 0.6); { const u = boy.userData; [u.legL, u.legR].forEach(l => l.children[1].material = mat(0xf2c79b)); }
const boyLight = new THREE.PointLight(0xc8d8ff, 0, 8, 1.2); scene.add(boyLight);

function stand(x, z, ry = 0, y = null) { leo.visible = true; leo.position.set(x, y ?? groundH(x, z), z); leo.rotation.set(0, ry, 0); }
function place(p, x, z, ry = 0, y = null, outside = false) { p.visible = true; p.position.set(x, y ?? (outside ? extH(x - OX, z) : groundH(x, z)), z); p.rotation.set(0, ry, 0); }
const face2 = (dx, dz) => Math.atan2(dx, dz);
function sitDown(c = leo) { c.position.y -= 0.25; }
function cave(preset = 'cave', near = 6, far = 42) { caveG.visible = steps.visible = true; setSky(preset); fogR(near, far); }
function outside(a = 'jday', b = a, k = 0) { ext.visible = true; mist.visible = true; setSky(a, b, k); fogR(30, 170); }

const ALL = [leo, guide, ...team, boy, caveG, crackGlow, crackShaft, steps, flood, ...ripples, ledgePrints, items, tape, notebook, fallBat, ext, pond, stream, mist];
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);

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
// battery bar in the corner
function battery(k, t, t0, x = W - 60, y = 70) { if (t < t0) return; const w = 110, h = 46; g2.save(); g2.translate(x - w, y - h / 2); g2.lineWidth = 6; g2.strokeStyle = '#fff'; g2.fillStyle = 'rgba(0,0,0,0.5)';
  g2.beginPath(); g2.roundRect(0, 0, w, h, 8); g2.fill(); g2.stroke(); g2.fillStyle = '#fff'; g2.fillRect(w, h * 0.3, 8, h * 0.4);
  g2.fillStyle = k > 0.5 ? '#69db7c' : k > 0.2 ? '#ffd43b' : '#ff6b6b'; g2.fillRect(6, 6, Math.max(0, (w - 12) * k), h - 12); g2.restore(); }
// "the same footprints": a sandy inset of the ring around the truck in the desert
function desertInset(k) { if (k <= 0) return; const w = W * 0.56, h = w * 0.62, x = (W - w) / 2, y = VERT ? H * 0.16 : H * 0.1;
  g2.save(); g2.globalAlpha = k; g2.translate(0, (1 - k) * 30); g2.fillStyle = '#e0ad72'; g2.strokeStyle = '#fff'; g2.lineWidth = 8; g2.beginPath(); g2.roundRect(x, y, w, h, 14); g2.fill(); g2.stroke();
  g2.save(); g2.beginPath(); g2.roundRect(x, y, w, h, 14); g2.clip();
  g2.fillStyle = '#f1f3f5'; g2.fillRect(x + w * 0.38, y + h * 0.43, w * 0.24, h * 0.16); g2.fillStyle = '#343a40'; g2.fillRect(x + w * 0.4, y + h * 0.57, w * 0.05, h * 0.05); g2.fillRect(x + w * 0.55, y + h * 0.57, w * 0.05, h * 0.05);
  g2.fillStyle = '#7a5230'; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; const px = x + w / 2 + Math.cos(a) * w * 0.34, py = y + h / 2 + Math.sin(a) * h * 0.36; g2.save(); g2.translate(px, py); g2.rotate(a + Math.PI); g2.fillRect(-4, -6, 8, 12); g2.restore(); }
  g2.restore(); strokeText('THE DESERT', x + w / 2, y + h - 26, 30, '#fff', 'center', 0.12); g2.restore(); }
// side-by-side: my notebook and the wall
function handwriting(k) { if (k <= 0) return; const pw = W * 0.4, ph = pw * 0.8, y = VERT ? H * 0.17 : H * 0.12;
  const panel = (x, bg, label, chalk) => { g2.fillStyle = bg; g2.strokeStyle = '#fff'; g2.lineWidth = 6; g2.beginPath(); g2.roundRect(x, y, pw, ph, 12); g2.fill(); g2.stroke();
    g2.strokeStyle = chalk ? '#f1f3f5' : '#1c3f8a'; g2.lineWidth = chalk ? 10 : 6; g2.lineCap = 'round'; g2.lineJoin = 'round';
    const ax = x + pw * 0.2, ay = y + ph * 0.42; g2.beginPath(); g2.moveTo(ax, ay); g2.lineTo(ax + pw * 0.55, ay - 4); g2.moveTo(ax + pw * 0.42, ay - ph * 0.14); g2.lineTo(ax + pw * 0.57, ay - 4); g2.lineTo(ax + pw * 0.42, ay + ph * 0.12); g2.stroke();
    g2.font = `${pw * 0.18}px "Lucky"`; g2.fillStyle = chalk ? '#f1f3f5' : '#1c3f8a'; g2.textAlign = 'center'; g2.fillText('UP', x + pw / 2, y + ph * 0.75);
    strokeText(label, x + pw / 2, y + ph + 34, 32, '#fff', 'center', 0.12); };
  g2.save(); g2.globalAlpha = k; panel(W * 0.07, '#fff9db', 'MY NOTEBOOK', false); panel(W * 0.53, '#3b322b', 'THE WALL', true); strokeText('=', W / 2, y + ph / 2, 70, '#ffd43b', 'center', 0.12); g2.restore(); }
// cold breeze lines
function breeze(t, a) { if (a <= 0) return; g2.save(); g2.strokeStyle = `rgba(190,220,255,${0.55 * a})`; g2.lineWidth = 5; g2.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const ph = ((t * 0.7 + i * 0.37) % 1); const y = H * (0.25 + i * 0.07), x = W * (1.05 - ph * 1.2); g2.beginPath(); g2.moveTo(x, y); g2.quadraticCurveTo(x - 60, y - 20, x - 140, y + 4); g2.stroke(); } g2.restore(); }

// ---------- scenes ----------
const S = {};
// water levels: ledge top is 1.75
const LV = { day1: 0.3, night1: 0.42, day2a: 0.8, day2b: 1.15, hook: 1.25, night2a: 1.85, night2b: 2.25 };
// Leo on the ledge facing south over the water
const LX = LEDGE.x, LZ = LEDGE.z;

S[1] = (t, D) => { // hook: day 2, the water creeping up, the lamp flickering
  cave('cave'); const lv = LV.hook - 0.35 + 0.35 * prog(t, 0, D); setFlood(lv); wallArrows.forEach(a => a.visible = true);
  const flick = (t > cs(1) && t < cs(1) + 1.6 && Math.sin(t * 37) > 0.3) ? 0.25 : 0.8; lampSet(flick);
  stand(LX, LZ + 0.2, 0); sitDown(); const tap = t > cs(1) && t < cs(1) + 1.6; face(leo, t > cs(1) ? 'scared' : 'worried');
  pose(leo, { sit: true, armL: -0.5, armR: tap ? -3.0 + Math.sin(t * 18) * 0.15 : -0.5, armRz: tap ? 0.35 : 0, headX: t < cs(1) ? 0.35 : 0 });
  if (t < cs(1)) { const p = hookArrow.position; const k = ease(prog(t, 0, cs(1))); const a = Math.atan2(p.z - 0.5, p.x);
    const cx = p.x - Math.cos(a) * (1.7 - k * 0.4), cz = p.z - Math.sin(a) * (1.7 - k * 0.4) + 0.35; fillAt(lerp(cx, p.x, 0.5), lv + 1.0, lerp(cz, p.z, 0.5), 5);
    cam(cx, lv + 0.3, cz, p.x, hookArrow.userData.y - 0.05, p.z, 40); }
  else if (t < cs(2)) { const lp = leo.position; cam(lp.x + 0.15, lp.y + 0.85, lp.z + 1.75, lp.x, lp.y + 1.35, lp.z, 40); }
  else { const k = ease(prog(t, cs(2), D)); cam(5 + k * 0.5, 5.2, 3.8, LX, 1.6, LZ, 50); }
  return () => { vignette(0.45); hud('DAY 2', t, 0.25); if (t > cs(1)) { hud('BATTERY: 1 HOUR', t, cs(1) + 0.2, 70, 140, 48, '#ff6b6b'); battery(tap && flick < 0.5 ? 0.05 : 0.2, t, cs(1) + 0.2); }
    if (t > D - 1.7) { const k = ease(prog(t, D - 1.7, D - 1.4)); g2.save(); g2.globalAlpha = k; const sz = fit('TRAPPED IN A FLOODING CAVE', 96, W * 0.9);
      if (VERT) { strokeText('TRAPPED IN A', W / 2, H * 0.36, fit('TRAPPED IN A', 104, W * 0.9) * (1.2 - 0.2 * k), '#fff', 'center', 0.14); strokeText('FLOODING CAVE', W / 2, H * 0.45, fit('FLOODING CAVE', 104, W * 0.9) * (1.2 - 0.2 * k), '#74c0fc', 'center', 0.14); }
      else strokeText('TRAPPED IN A FLOODING CAVE', W / 2, H * 0.42, sz * (1.2 - 0.2 * k), '#74c0fc', 'center', 0.14); g2.restore(); }
    else caption(this_caps, t); };
};

S[2] = (t, D) => { // how it started: the jungle, the new tunnel, the storm, the flooded entrance
  if (t < cs(2)) { // outside, arriving
    outside('jday'); const k = prog(t, 0, cs(2)); const z = lerp(36, 21.2, k);
    place(guide, OX - 0.6, z - 1.2, Math.PI, null, true); face(guide, 'happy'); pose(guide, { walk: t * 5, walkAmt: 0.8 });
    stand(OX + 0.7, z + 0.3, Math.PI, extH(0.7, z + 0.3)); face(leo, 'happy'); pose(leo, { walk: t * 5 + 1, walkAmt: 0.8 }); lampSet(0);
    if (t < cs(1)) cam(OX + 16, 9, 44, OX, 5, 18, 50); else cam(OX + 3.5, 2.4, z + 5.5, OX, 1.6, z - 3, 44);
  } else if (t < cs(4)) { // inside: tape measure in the side tunnel, then the guide heads back
    cave('cave'); setFlood(-0.5); lampSet(1); guideLamp.intensity = 30; tape.visible = true; tape.position.set(12, groundH(12, -5.25), -5.25); tape.rotation.y = Math.PI / 2;
    if (t < cs(3)) { stand(16.5, -5.25, Math.PI / 2); face(leo, 'happy'); pose(leo, { lean: 0.35, armR: -1.1, armL: -0.9 }); hold('tape', -1.1);
      place(guide, 8.5, -5.25, Math.PI / 2); face(guide, 'neutral'); pose(guide, { armR: -0.6 }); notebook.visible = false;
      const lp = leo.position; cam(lp.x - 2.0, lp.y + 1.7, lp.z + 0.55, lp.x + 1.5, lp.y + 0.2, lp.z, 46); }
    else { const k = prog(t, cs(3), cs(4)); stand(27, -5, -Math.PI / 2 + 0.6); face(leo, 'happy'); pose(leo, { armR: -0.4 + (k < 0.4 ? -2.2 + Math.sin(t * 12) * 0.4 : 0) });
      place(guide, lerp(24, 19, ease(prog(t, cs(3) + 0.8, cs(4)))), -5.2, k < 0.3 ? Math.PI / 2 : -Math.PI / 2); face(guide, 'happy'); pose(guide, k < 0.3 ? { armR: -2.6 + Math.sin(t * 10) * 0.4 } : { walk: t * 5, walkAmt: 0.8 });
      cam(31, 3.6, -1.5, 23, 2.4, -5.2, 46); }
  } else if (t < cs(5)) { // outside: the storm
    outside('jstorm'); fogR(10, 90); setRain(t, true, { x: OX, z: 22 }); setFlash(Math.sin(t * 2.3) > 0.97 ? 1 : 0); stream.visible = pond.visible = true; stream.scale.y = 1 + prog(t, cs(4), cs(5)) * 2;
    const k = ease(prog(t, cs(4), cs(5))); cam(OX + 6 - k * 2, 2.2 + k, 31, OX, 1.6, MOUTH.z, 46);
  } else { // back at the entrance tunnel: brown water up to the roof
    cave('cave'); const k = ease(prog(t, cs(5), cs(5) + 1.5)); setFlood(lerp(-0.6, 0.3, k), 1); lampSet(1);
    const run = ease(prog(t, cs(5), cs(5) + 1.0)); stand(0, lerp(1.5, 7.6, run), 0); face(leo, run < 1 ? 'determined' : 'scared'); pose(leo, run < 1 ? { walk: t * 9, walkAmt: 1, lean: 0.2 } : { lean: -0.25, armL: -0.6, armR: -0.6, armLz: -0.4, armRz: 0.4 });
    for (let i = 0; i < 3; i++) ripple(i, (i - 1) * 0.6, 10 + i * 0.4, 0.3, ((t * 0.9 + i * 0.5) % 1.6), 1.2, 0.35);
    const lp = leo.position; if (t < cs(5) + 1.0) cam(lp.x + 1.5, 2.1, lp.z - 4, lp.x, 1.2, lp.z + 2, 50); else { fillAt(0, 2.2, 9.5, 6); cam(0.5, 0.85, 10.6, lp.x, lp.y + 0.9, lp.z, 55); }
  }
  return () => { vignette(0.3); if (t < cs(2)) hud('2 MONTHS LATER', t, cs(0) + 0.3, W / 2, TOPY, 60, '#fff', 'center'); if (t > cs(2)) hud('DAY 1', t, cs(2) + 0.1); caption(this_caps, t); };
};

S[3] = (t, D) => { // taking stock above the flood
  cave('cave'); setFlood(LV.day1); lampSet(1); wallArrows.forEach(a => a.visible = true);
  const L0 = this_caps[0] || { start: 0, end: 1 }, L1 = this_caps[1] || { start: 0, end: 1 };
  const times = [0, 1, 2].map(i => L0.start + i * (L0.end - L0.start) / 3).concat([0, 1, 2, 3].map(i => L1.start + i * (L1.end - L1.start) / 4));
  const idxT = [times[0], times[0], times[2], times[3], times[3], times[3], times[4], times[5], times[6]]; // battery x2, water, bars x3, rope, whistle, chalk
  if (t < cs(2)) { items.visible = true; items.position.set(LX - 0.4, 1.75, LZ + 0.4); ITEMS.forEach((o, i) => { o.visible = t > idxT[i]; o.position.y = (1 - ease(prog(t, idxT[i], idxT[i] + 0.3))) * 0.4; });
    fillAt(LX - 0.3, 3.6, LZ + 0.7, 7);
    const k = ease(prog(t, 0, cs(2))); cam(LX - 0.35, 1.75 + 3.1 - k * 0.4, LZ + 0.4 + 0.9, LX - 0.4, 1.75, LZ + 0.35, 42); }
  else if (t < cs(4)) { const draw = prog(t, cs(3) + 0.2, cs(3) + 1.8); forkArrow.visible = t > cs(3); forkArrow.scale.set(Math.max(0.01, draw), 1, 1);
    stand(4.1, -4.75, Math.PI); face(leo, 'determined'); const aR = -1.9 + (t > cs(3) ? Math.sin(t * 9) * 0.15 : 0); pose(leo, { armR: aR, armRz: 0.25, headX: -0.1 }); hold('chalk', aR);
    fillAt(5.5, 3.2, -4.8, 5);
    if (t < cs(3)) { const lp = leo.position; cam(lp.x + 2.3, lp.y + 1.6, lp.z + 2.4, lp.x, lp.y + 1.2, lp.z - 0.4, 46); }
    else { const p = forkArrow.position; cam(p.x - 0.4, p.y + 0.15, p.z + 1.5, p.x, p.y, p.z, 40); } }
  else { forkArrow.visible = true; const k = ease(prog(t, cs(4), cs(4) + 1.6)); stand(LX, LZ, 0, lerp(1.2, 1.75, k)); face(leo, 'worried');
    if (k < 1) pose(leo, { armL: -2.6, armR: -2.6, lean: 0.4 }); else { pose(leo, { sit: true, armL: -0.5, armR: -0.5 }); sitDown(); }
    const kk = ease(prog(t, cs(4), D)); cam(4.5 + kk, 4.8, 4, LX, 1.7, LZ, 50); }
  return () => { vignette(0.35);
    if (t < cs(2)) ['BATTERY', 'BATTERY', 'WATER', 'GRANOLA x3', '', '', 'ROPE', 'WHISTLE', 'CHALK'].forEach((x, i) => { if (x) popItem(x, t, idxT[i], i < 2 ? 0 : i < 6 ? i - 1 : i - 3); });
    if (t > cs(2) && t < cs(4)) { hud('RULE #4:', t, cs(2) + 0.2, W / 2, TOPY - 20, 56, '#fff', 'center'); hud('UNDERGROUND, MARK EVERY TURN', t, cs(2) + 0.8, W / 2, TOPY + 50, 58, '#ffa94d', 'center');
      hud('SO YOU CAN FIND YOUR WAY BACK', t, cs(2) + 1.6, W / 2, TOPY + 112, 38, '#fff', 'center'); }
    caption(this_caps, t); };
};

S[4] = (t, D) => { // night 1: lamp off, the dark, the splashes, the footprints
  cave('cavedim'); setFlood(LV.night1); wallArrows.forEach(a => a.visible = true);
  const off = t > cs(0) + 1.8 && t < cs(3) + 0.1; lampSet(off ? 0 : 1);
  stand(LX, LZ, 0); sitDown(); face(leo, t > cs(2) ? 'scared' : 'worried');
  const sweep = t > cs(3) ? Math.sin((t - cs(3)) * 2.2) * 0.9 * (1 - prog(t, cs(4) - 0.6, cs(4))) : 0;
  pose(leo, { sit: true, armL: -0.5, armR: t < cs(0) + 1.8 ? -2.9 : t < cs(2) ? -1.6 : -0.5, armRz: t < cs(0) + 1.8 ? 0.35 : 0, headY: t > cs(4) ? 1.15 : sweep, headX: t > cs(4) ? 0.55 : 0 });
  if (t > cs(3)) showPrints();
  if (t < cs(1)) { const lp = leo.position; cam(lp.x + 0.3, lp.y + 0.9, lp.z + 2.0, lp.x, lp.y + 1.3, lp.z, 40); }
  else if (t < cs(3)) { const lp = leo.position; cam(lp.x + 0.2, lp.y + 1.0, lp.z + 1.4, lp.x, lp.y + 1.2, lp.z, 40); for (let i = 0; i < 2; i++) ripple(i, lp.x + 1.6 + i * 0.3, lp.z + 2.0 - i * 0.4, LV.night1, t - cs(2) - 0.3 - i * 1.2, 1.4, 0.25); }
  else if (t < cs(4)) { const lp = leo.position; cam(lp.x - 2.0, lp.y + 2.4, lp.z + 4.2, lp.x + 1.2, lp.y + 0.6, lp.z, 50); }
  else { const k = ease(prog(t, cs(4), D)); const a = P1[2], b = P1[14]; cam(lerp(a.x - 0.4, b.x - 0.5, k), 2.45, lerp(a.z + 1.2, b.z + 1.1, k), lerp(a.x + 0.4, b.x + 1.5, k), 1.75, lerp(a.z, b.z, k), 42); }
  return () => { vignette(0.5);
    if (t > cs(1) - 0.2 && t < cs(3) + 0.1) { fade(t > cs(2) ? 0.8 : 1); if (t > cs(2) + 0.3) { const k = 0.5 + 0.5 * Math.sin(t * 6); g2.save(); g2.globalAlpha = 0.12 * k; g2.fillStyle = '#9ab'; g2.beginPath(); g2.ellipse(W * 0.66, H * 0.55, 70 + (t * 40) % 60, 14, 0, 0, 7); g2.fill(); g2.restore(); } }
    hud('NIGHT 1', t, 0.3, 70, 70, 64, '#a5d8ff'); caption(this_caps, t); };
};

S[5] = (t, D) => { // following the prints to the big chamber and the crack of light
  cave('cave', 8, 70); setFlood(LV.night1); lampSet(1); showPrints(); crackGlow.visible = crackShaft.visible = true; crackLight.intensity = 30;
  if (t < cs(1)) { stand(2.0, -4.2, face2(1, -0.4)); face(leo, 'scared'); pose(leo, { lean: 0.5, headX: 0.6 }); const lp = leo.position; cam(lp.x + 1.8, lp.y + 1.6, lp.z + 1.4, lp.x + 1.2, lp.y + 0.05, lp.z - 0.6, 46); }
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); stand(lerp(5, 19, k), -5.25, Math.PI / 2 + 0.9); face(leo, 'worried'); pose(leo, { walk: t * 4, walkAmt: 0.5, armL: -0.3, armR: -0.3 }); leo.rotation.y = Math.PI / 2 - 0.15; const lp = leo.position;
    cam(lp.x - 2.4, lp.y + 1.5, lp.z + 0.25, lp.x + 2, lp.y + 1.0, lp.z - 0.1, 52); }
  else if (t < cs(3)) { stand(26, -5, Math.PI / 2); face(leo, 'scared'); pose(leo, { headX: -0.7 }); const k = ease(prog(t, cs(2), cs(3))); cam(22, 3.5, -3, lerp(36, CRACK.x, k), lerp(4, TOPY_ROCK - 2, k), CRACK.z, 55); }
  else if (t < cs(4)) { stand(41.2, -5.3, Math.PI / 2); face(leo, 'worried'); pose(leo, { headX: 0.5, lean: 0.2 }); const lp = leo.position; cam(lp.x - 3.2, lp.y + 2.4, lp.z + 2.4, lp.x + 1.4, lp.y + 0.3, lp.z, 46); }
  else { stand(41.2, -5.3, -Math.PI / 2); face(leo, 'worried'); pose(leo, { headX: -0.5, headY: 0.4 }); const lp = leo.position; cam(lp.x - 9, lp.y + 1.5, lp.z + 6, lp.x + 1, lp.y + 8, lp.z, 55); }
  return () => { vignette(0.5); if (t < cs(1)) { desertInset(ease(prog(t, 0.3, 0.8)) * (1 - ease(prog(t, cs(1) - 0.4, cs(1))))); }
    if (t > cs(0) + 1.2 && t < cs(2)) hud('THE SAME FOOTPRINTS', t, cs(0) + 1.2, W / 2, VERT ? H * 0.5 : H * 0.16, 54, '#ffd43b', 'center');
    hud('NIGHT 1', t, 0.1, 70, 70, 52, '#a5d8ff'); caption(this_caps, t); };
};

S[6] = (t, D) => { // day 2: arrows under water, the dropped battery, the whistle
  cave('cave'); const lv = t < cs(1) ? lerp(LV.day2a, LV.day2b, ease(prog(t, 0, cs(1)))) : LV.day2b + 0.1 * prog(t, cs(1), D); setFlood(lv); wallArrows.forEach(a => a.visible = true); lampSet(t > cs(1) + 0.6 && t < cs(1) + 1.6 ? 0 : 0.85);
  stand(LX, LZ, 0); face(leo, 'worried');
  if (t < cs(1)) { pose(leo, { sit: true }); sitDown(); const p = wallArrows[2].position; const a = Math.atan2(p.z - 0.5, p.x); fillAt(lerp(p.x, 0, 0.3), lv + 1.2, lerp(p.z, 0.5, 0.3), 7); cam(p.x - Math.cos(a) * 2.2, lv + 0.6, p.z - Math.sin(a) * 2.2, p.x, lv + 0.1, p.z, 42); }
  else if (t < cs(2)) { const aR = -2.6; pose(leo, { armR: aR, armRz: 0.3, armL: -1.0, headX: 0.25 }); hold('battery', -1.2); face(leo, 'determined'); const lp = leo.position; cam(lp.x + 0.6, lp.y + 1.5, lp.z + 1.2, lp.x + 0.1, lp.y + 1.5, lp.z, 40); }
  else if (t < cs(3)) { pose(leo, { armR: -1.0, armL: -1.0, headX: 0.7, lean: 0.4 }); face(leo, 'scared');
    const k = prog(t, cs(2), cs(2) + 2.4); const fx = LX + 0.8, fz = LZ + 2.6; fallBat.visible = k < 0.98; fallBat.position.set(lerp(LX + 0.5, fx, k), lerp(2.3, lv, k * k), lerp(LZ + 0.6, fz, k)); fallBat.rotation.set(k * 5, k * 3, 0);
    if (k >= 0.98) for (let i = 0; i < 3; i++) ripple(i, fx, fz, lv, t - (cs(2) + 2.4) - i * 0.3, 1.3, 0.55);
    cam(LX + 2.4, lv + 0.7, LZ + 3.4, fx, lv + 0.25, fz, 40); }
  else if (t < cs(4)) { const blow = Math.sin((t - cs(3)) * 2.2) > -0.3; pose(leo, { armR: -2.3, armRz: 0.4, headX: -0.15 }); hold('whistle', -2.3); face(leo, blow ? 'determined' : 'worried');
    const k = ease(prog(t, cs(3), cs(4))); cam(5 - k * 0.5, 5.0, 3.5, LX, 2.0, LZ, 52); }
  else { pose(leo, { sit: true, headX: 0.3 }); sitDown(); face(leo, 'worried'); cam(LX + 3.5, lv + 0.35, LZ + 4.2, LX, 1.9, LZ, 44); }
  return () => { vignette(0.4); hud('DAY 2', t, 0.2);
    if (t > cs(2) + 2.4 && t < cs(4)) hud('BATTERIES: 0 SPARE', t, cs(2) + 2.4, W / 2, TOPY + (VERT ? 60 : 0), 56, '#ff6b6b', 'center');
    if (t > cs(3) && t < cs(4)) { for (let i = 0; i < 3; i++) { const a = ((t - cs(3)) * 0.8 + i / 3) % 1; g2.save(); g2.strokeStyle = `rgba(255,212,59,${0.6 * (1 - a)})`; g2.lineWidth = 6; g2.beginPath(); g2.arc(W / 2, H * 0.38, 40 + a * W * 0.4, -2.6, -0.5); g2.stroke(); g2.restore(); } }
    caption(this_caps, t); };
};

S[7] = (t, D) => { // night 2: water over the ledge, the lamp dies, splashes in the dark
  cave('cavedim'); const lv = lerp(LV.night2a, LV.night2b, ease(prog(t, 0, cs(2) + 1))); setFlood(lv);
  const die = prog(t, cs(1) + 0.3, cs(2) - 0.3); const flick = die > 0.75 && Math.sin(t * 41) > 0 ? 0.4 : 1; const lk = die >= 1 ? 0 : lerp(0.85, 0.18, die) * flick; lampSet(lk);
  stand(LX, LZ, 0); face(leo, t > cs(1) ? 'scared' : 'worried'); pose(leo, { armL: -0.3, armR: -0.3, armLz: -0.25, armRz: 0.25, headX: t < cs(1) ? 0.6 : 0 });
  const lp = leo.position;
  if (t < cs(1)) cam(lp.x + 0.9, lv + 0.45, lp.z + 1.6, lp.x, lv + 0.1, lp.z, 40);
  else if (t < cs(2)) { const k = ease(prog(t, cs(1), cs(2))); cam(lp.x + 0.15, lp.y + 1.35, lp.z + 2.2 - k * 0.5, lp.x, lp.y + 1.5, lp.z, 40); }
  else if (t < cs(3)) { const k = ease(prog(t, cs(2), cs(3))); cam(lp.x + 3.2 - k * 0.6, lv + 1.6, lp.z + 3.4, lp.x, lv + 0.6, lp.z, 46); }
  else { for (let i = 0; i < 4; i++) { const t0 = cs(3) + 0.3 + i * 0.75; ripple(i, lp.x + 5 - i * 1.1, lp.z + 1.6 - i * 0.25, lv, t - t0, 1.0, 0.7); } cam(lp.x - 0.8, lv + 0.5, lp.z + 0.9, lp.x + 4, lv + 0.2, lp.z + 1.4, 48); }
  return () => { vignette(0.55); fade(t > cs(2) - 0.3 && t < cs(2) + 0.6 ? 1 : t > cs(3) ? 0.5 : t > cs(2) ? 0.72 : 0);
    hud('NIGHT 2', t, 0.2, 70, 70, 64, '#a5d8ff'); if (t > cs(1)) { hud(die >= 1 ? 'BATTERY: 0%' : 'BATTERY: ' + Math.round(lerp(12, 0, die)) + '%', t, cs(1) + 0.1, 70, 140, 48, '#ff6b6b'); battery(Math.max(0, 0.12 * (1 - die)), t, cs(1) + 0.1); }
    caption(this_caps, t); };
};

S[8] = (t, D) => { // in the dark: the breeze, the wall, the steps, the chimney (faint blue "sense" view)
  cave('cavedark', 3, 22); setFlood(LV.night2b); lampSet(0); boyLight.visible = true; boyLight.color.set(0x5c7cfa);
  const lp = () => leo.position;
  if (t < cs(2)) { stand(LX, LZ, t < cs(1) ? 0 : -Math.PI / 2); face(leo, t < cs(1) ? 'scared' : 'worried'); pose(leo, { armL: -0.3, armR: -0.3, headX: -0.1 });
    boyLight.position.set(LX + 1.5, 3.5, LZ + 2.5); boyLight.intensity = 6;
    if (t < cs(1)) cam(lp().x + 0.2, lp().y + 1.4, lp().z + 2.0, lp().x, lp().y + 1.5, lp().z, 40); else cam(LX + 2.5, 3.4, LZ + 2.6, -6.7, 3.5, -4.8, 46); }
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); stand(lerp(LX, -5.3, k), -5.7, -Math.PI / 2); face(leo, 'determined'); pose(leo, { walk: t * 3, walkAmt: 0.5, armR: -1.5, armRz: -0.4, armL: -0.2 });
    boyLight.position.set(lp().x + 0.5, 3.2, lp().z + 2); boyLight.intensity = 6; cam(lp().x + 0.6, lp().y + 1.3, lp().z + 2.4, lp().x - 0.5, lp().y + 0.9, lp().z, 44); }
  else if (t < cs(4)) { stand(-5.4, -5.3, -Math.PI / 2 - 0.4); face(leo, 'determined'); pose(leo, { armR: -2.5, armL: -2.2, headX: -0.5 }); boyLight.position.set(-5, 3.6, -3.6); boyLight.intensity = 6;
    cam(-3.6, 2.8, -3.3, -6.6, 2.7, -4.9, 44); }
  else { const k = prog(t, cs(4), D); stand(-6.75, -4.8, 0, 2.0 + k * 9); face(leo, 'determined'); pose(leo, { armL: -3.0 + Math.sin(t * 4) * 0.3, armR: -3.0 - Math.sin(t * 4) * 0.3, walk: t * 4, walkAmt: 0.4 });
    boyLight.position.set(-6.75, leo.position.y + 2, -3.6); boyLight.intensity = 5; setSky('cavedark'); cam(-6.75, leo.position.y - 2.2, -4.3, -6.75, leo.position.y + 6, -4.8, 60); }
  return () => { fade(0.15, '10,20,60'); vignette(0.7); breeze(t, t < cs(2) ? 1 : 0.6);
    if (t > cs(1) && t < cs(3)) hud('A BREEZE = AN OPENING', t, cs(1) + 0.3, W / 2, TOPY, 58, '#a5d8ff', 'center'); caption(this_caps, t); };
};

S[9] = (t, D) => { // out at dawn on the hillside; the team below; the blanket
  const inside = t < cs(0) + 1.4;
  if (inside) { cave('cavedark', 30, 120); setSky('jdawn'); scene.fog.color.set(0x000000); const k = prog(t, 0, cs(0) + 1.4); stand(-6.75, -4.8, 0, 36 + k * 6); face(leo, 'determined'); pose(leo, { armL: -3.0, armR: -3.0 });
    cam(-6.75, 28 + k * 6, -4.6, -6.75, 60, -4.8, 60); }
  else { outside('jdawn'); pond.visible = stream.visible = true; stream.scale.y = 1;
    const tx = [-1.5, 0.3, 2.0, -3.2]; [guide, ...team].forEach((p, i) => { place(p, OX + tx[i], 31 - (i % 2) * 0.8, Math.PI, null, true); face(p, t > cs(3) + 0.8 ? 'happy' : 'worried');
      pose(p, t > cs(3) + 0.8 ? { headX: -0.5, armR: i === 0 ? -2.8 + Math.sin(t * 10) * 0.3 : -0.2 } : { headY: (i - 1.5) * 0.3 }); });
    if (t < cs(4)) { const hy = HOLEY; const up = ease(prog(t, cs(0) + 1.4, cs(0) + 2.4)); stand(OX + HOLE.x, HOLE.z, 0, hy - 1.6 + up * 0.9); face(leo, t > cs(1) ? 'happy' : 'worried');
      pose(leo, { armL: -2.0, armR: t > cs(3) && t < cs(4) ? -2.3 : -2.0, armLz: -0.6, armRz: 0.6, headX: t > cs(2) ? 0.35 : -0.1 }); if (t > cs(3)) hold('whistle', -2.3);
      const lp = leo.position;
      if (t < cs(1)) cam(lp.x + 0.6, hy + 1.1, lp.z + 3.0, lp.x, hy + 0.9, lp.z, 42);
      else if (t < cs(2)) { const k = ease(prog(t, cs(1), cs(2))); cam(lp.x + 3.5 + k, hy + 2.6 + k, lp.z - 4.5, OX, 1.5, 24, 52); }
      else if (t < cs(3)) cam(lp.x - 0.4, hy + 2.6, lp.z - 2.2, OX, 0.5, 26, 42);
      else { const cz = 36.5, cy = extH(-4, cz) + 1.6; cam(OX - 4, cy, cz, lerp(OX - 0.5, lp.x, 0.55), lerp(1.8, hy + 1, 0.55), lerp(30.6, lp.z, 0.55), 40); } }
    else { stand(OX + 8.8, 28, face2(-0.6, 1), extH(8.8, 28)); blanket.visible = true; face(leo, 'happy'); const bite = Math.sin(t * 3) > 0.6; pose(leo, { sit: true, armR: bite ? -2.4 : -1.6, armL: -0.4 }); sitDown(); hold('bar', bite ? -2.4 : -1.6);
      const lp = leo.position, fx = Math.sin(leo.rotation.y), fz = Math.cos(leo.rotation.y); cam(lp.x + fx * 2.3 + fz * 0.5, lp.y + 1.1, lp.z + fz * 2.3 - fx * 0.5, lp.x, lp.y + 1.0, lp.z, 40); } }
  return () => { vignette(0.3); if (!inside) hud('DAY 3', t, cs(0) + 1.5); caption(this_caps, t); };
};

S[10] = (t, D) => { // the twist: arrows up the chimney, my handwriting, the boy at the bottom of the hole
  if (t < cs(3)) { cave('cave'); setFlood(LV.day1); team.forEach(p => p.userData.lamp.intensity = 30); lampSet(0);
    place(team[0], -3.5, -5.0, -Math.PI / 2 - 0.3); place(team[1], -2.2, -4.2, -Math.PI / 2 - 0.6); place(team[2], -1.2, -5.4, -Math.PI / 2); [0, 1, 2].forEach(i => { face(team[i], 'worried'); pose(team[i], { headX: t > cs(1) ? -0.6 : 0, armR: i === 0 && t > cs(1) ? -2.6 : -0.2 }); });
    chimneyArrows.forEach(a => a.visible = true);
    if (t < cs(1)) { const k = ease(prog(t, 0, cs(1))); cam(3.5 - k, 3.2, 1.2, -4, 2.2, -4.8, 50); }
    else if (t < cs(2)) { const k = ease(prog(t, cs(1), cs(2))); cam(-5.3, 2.6 + k * 2.5, -3.2, -6.75, 3.4 + k * 3, -4.9, 46); }
    else cam(-5.3, 4.5, -3.2, -6.75, 5.0, -4.9, 46); }
  else { const fall = t > cs(4); if (!fall || t > cs(4) + 3.2) { outside('jdawn'); stand(OX + HOLE.x + 1.6, HOLE.z + 1.4, face2(-1, -0.8), extH(HOLE.x + 1.6, HOLE.z + 1.4)); face(leo, t > cs(4) ? 'scared' : 'worried'); pose(leo, { headX: t < cs(4) ? 0.7 : 0.1, lean: t < cs(4) ? 0.35 : 0 });
      const lp = leo.position; if (t < cs(4)) cam(lp.x + 0.79 * 2.6 + 0.62 * 1.2, lp.y + 2.6, lp.z - 0.62 * 2.6 + 0.79 * 1.2, OX + HOLE.x + 0.4, HOLEY + 0.6, HOLE.z + 0.5, 44); else { const k = ease(prog(t, cs(4) + 3.2, D)), fx = Math.sin(leo.rotation.y), fz = Math.cos(leo.rotation.y), d = 2.0 - k * 0.5; cam(lp.x + fx * d + fz * 0.3, lp.y + 1.55, lp.z + fz * d - fx * 0.3, lp.x, lp.y + 1.5, lp.z, 40); } }
    else { cave('cavedark', 30, 80); setFlood(LV.day1); const blink = t < cs(4) + 2.6; boy.visible = blink; boy.position.set(-6.75, 1.75, -4.8); boy.rotation.y = 0; face(boy, 'happy');
      pose(boy, { armR: -2.8 + Math.sin(t * 8) * 0.4, headX: -0.6 }); boyLight.visible = true; boyLight.color.set(0xd0dcff); boyLight.position.set(-6.5, 4.0, -3.9); boyLight.intensity = blink ? 3 : 0;
      cam(-6.6, 12, -3.8, -6.75, 2.2, -4.8, 26); } }
  return () => { vignette(t > cs(4) && t < cs(4) + 3.2 ? 0.85 : 0.45);
    if (t > cs(2) && t < cs(3)) { handwriting(ease(prog(t, cs(2), cs(2) + 0.4))); hud('I NEVER DREW THEM', t, cs(2) + 1.2, W / 2, VERT ? H * 0.5 : H * 0.83, 60, '#ff6b6b', 'center'); }
    if (t > cs(5) && t < D - 0.5) { const k = ease(prog(t, cs(5), cs(5) + 0.3)); g2.save(); g2.translate(W / 2, VERT ? H * 0.3 : H * 0.2); g2.scale(k, k);
      const sz = fit('SUBSCRIBE FOR MORE', 54, W * 0.8); g2.font = `${sz}px "Lucky"`; const w = g2.measureText('SUBSCRIBE FOR MORE').width + 60;
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-w / 2, -50, w, 100, 18); g2.fill(); strokeText('SUBSCRIBE FOR MORE', 0, 4, sz, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: 1 HOUR LIGHT
  cave('cave'); setFlood(LV.hook + 0.2); lampSet(0.9); wallArrows.forEach(a => a.visible = true); stand(LX + 0.3, LZ + 0.3, 0.5); face(leo, 'scared'); pose(leo, { armR: -3.0, armRz: 0.35, armL: -0.4, headX: -0.1 });
  const lp = leo.position;
  if (VERT) cam(lp.x + 0.4, lp.y + 1.0, lp.z + 2.6, lp.x + 0.2, lp.y + 1.2, lp.z, 50); else cam(lp.x + 1.5, lp.y + 1.2, lp.z + 2.4, lp.x - 0.9, lp.y + 1.3, lp.z, 46);
  return () => { vignette(0.55); g2.save();
    if (VERT) { g2.translate(W / 2, H * 0.15); strokeText('1 HOUR', 0, 0, fit('1 HOUR', 150, W * 0.92), '#fff', 'center', 0.14); strokeText('LIGHT', 0, 150, 150, '#ffd43b', 'center', 0.14); }
    else { g2.translate(W * 0.25, H * 0.32); g2.rotate(-0.06); strokeText('1 HOUR', 0, 0, 130, '#fff', 'center', 0.14); strokeText('LIGHT', 0, 150, 150, '#ffd43b', 'center', 0.14); } g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips
  outside('jdawn'); pond.visible = stream.visible = true; stand(OX + 9, 30, face2(0.3, 1), extH(9, 30)); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  const lp = leo.position; cam(lp.x + 1.4, lp.y + 1.4, lp.z + 5.4, lp.x - 0.4, lp.y + 1.5, lp.z, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};

let this_caps = [];
export let TIMING = [];
export async function init() {
  await document.fonts.load('40px "Lucky"');
  [arrowTex].forEach(tx => { tx.userData.draw(tx.userData.x); tx.needsUpdate = true; });
  TIMING = await (await fetch(new URL('./timing.json', import.meta.url))).json();
  let acc = 0; TIMING.forEach(s => { s.t0 = acc; acc += s.duration; }); return acc;
}
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; heldOff(); [leo, guide, ...team, boy].forEach(c => { face(c, 'neutral'); c.rotation.set(0, 0, 0); });
  setFlash(0); setRain(t, false); setClouds(T, 0); fogR(80, 320); shake = 0;
  lampSet(0); fill.intensity = 0; guideLamp.intensity = 0; team.forEach(p => p.userData.lamp.intensity = 0); crackLight.intensity = 0; boyLight.intensity = 0; boyLight.visible = false;
  wallArrows.forEach(a => a.visible = false); forkArrow.visible = false; forkArrow.scale.set(1, 1, 1); chimneyArrows.forEach(a => a.visible = false); ripples.forEach(r => r.visible = false);
  ITEMS.forEach(o => { o.visible = true; o.position.y = 0; }); stream.scale.y = 1;
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  water.visible = false;
  [lamp, fill, faceFill, guideLamp, crackLight, boyLight, ...team.map(p => p.userData.lamp)].forEach(l => { l.visible = l.intensity > 0 && (l !== boyLight || boyLight.visible); });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
