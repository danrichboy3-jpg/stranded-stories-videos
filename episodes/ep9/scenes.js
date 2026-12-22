import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setRain, setWater,
  makeLeo, makePerson, makeGus, makeKeeper, makeFire, animFire, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 9 (Day 2 of 3): the lighthouse on the north point; the Keeper's first full episode.
// Sets (1 unit ~ 1 m, Leo ~2 units tall). Built from ep1/ep8 (same island and cast):
//   the island near the origin (beach camp at FIRE), the sandbar (Day 1 flashback);
//   the north shore and the lighthouse point at NP (shore along x, sea on +z, cliffs across the bay at +z);
//   the inside of the lighthouse at INT (round stone room, door at +z, iron stairs up to the dead lamp and the radio).
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- light presets ----------
PRESETS.fog = { top: 0x7d8792, bot: 0xb3bcc4, fog: 0xa7b0b8, sun: 1.1, sunC: 0xe8eef5, hemi: 1.05, water: 0x4c6370, disc: 0x000000, discY: -60 };
PRESETS.late = { top: 0x6f7e93, bot: 0xd9c3a6, fog: 0xc4b6a4, sun: 1.5, sunC: 0xffd9a8, hemi: 0.95, water: 0x4a6a7c, disc: 0xffd49a, discY: 14 };
PRESETS.idusk = { top: 0x2f3a6b, bot: 0xf08a4b, fog: 0xc9805a, sun: 2.0, sunC: 0xffa060, hemi: 1.15, water: 0x34506e, disc: 0xffa860, discY: 6 };
PRESETS.inight = { top: 0x03060f, bot: 0x111c33, fog: 0x0b1324, sun: 0.25, sunC: 0x8fa8ff, hemi: 0.22, water: 0x0b1d33, disc: 0xe8eeff, discY: 55 };
PRESETS.hdawn = { top: 0x7488b8, bot: 0xf3c9a3, fog: 0xd8c4b4, sun: 1.5, sunC: 0xffd2a0, hemi: 0.9, water: 0x3f6f92, disc: 0xffdca0, discY: 9 };
PRESETS.room = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.75, water: 0x000000, disc: 0x000000, discY: -60 };
function faceFov(f) { return f * 1.15; }
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }
const darkM = mat(0x212529), steel = mat(0x8a929b, { metalness: 0.5, roughness: 0.4 });

// =====================================================================
// THE ISLAND (grey sand, dark trees, a hill with a concrete tank)
// =====================================================================
const HILL = { x: -5, z: -5 }, HTOP = 5.5;
function IH(x, z) { // ground height at a block column
  x = Math.round(x); z = Math.round(z);
  const r = Math.hypot(x / 20, z / 14);
  if (r > 1.08) return -4;
  let h = r < 0.7 ? 1.4 + Math.sin(x * 0.7) * 0.15 + Math.cos(z * 0.9) * 0.15 : lerp(1.4, -0.7, (r - 0.7) / 0.38);
  const d = Math.hypot(x - HILL.x, z - HILL.z);
  if (d < 9) h = Math.max(h, 1.4 + HTOP * Math.min(1, (9 - d) / 7.2));
  if (Math.hypot(x - 1.6, z - 9.6) < 3.3) h = 1.25;   // the flat terrace around the fire
  return Math.round(h * 4) / 4;
}
const gy = (x, z) => IH(x, z);
const isl = new THREE.Group(); scene.add(isl);
{ const cols = []; for (let x = -21; x <= 21; x++) for (let z = -15; z <= 16; z++) { const h = IH(x, z); if (h > -4) cols.push([x, z, h]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), cols.length); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(21);
  cols.forEach(([x, z, h], i) => { o.position.set(x, (h - 5) / 2, z); o.scale.set(1, h + 5, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    const rr = Math.hypot(x / 20, z / 14); if (h > 2.0 || rr < 0.66) col.setHSL(0.3 + r() * 0.03, 0.25, 0.2 + r() * 0.04); else col.setHSL(0.1, 0.06, 0.55 + r() * 0.05);
    im.setColorAt(i, col); });
  isl.add(im); }
// the path from the beach up to the tank
const PATH = [[2.0, 8.6], [1.0, 6.0], [-1.0, 3.0], [-2.5, 0.0], [-3.8, -2.6], [-4.6, -4.2]];
const pathLen = (() => { let L = 0; for (let i = 1; i < PATH.length; i++) L += Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); return L; })();
function pathAt(k) { let rem = clamp(k) * pathLen; for (let i = 1; i < PATH.length; i++) { const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i]; const L = Math.hypot(bx - ax, bz - az);
  if (rem <= L) { const u = rem / L; return { x: lerp(ax, bx, u), z: lerp(az, bz, u), ry: Math.atan2(bx - ax, bz - az) }; } rem -= L; } const [x, z] = PATH[PATH.length - 1]; return { x, z, ry: Math.atan2(-0.8, -1.6) }; }
function nearPath(x, z) { for (let i = 1; i < PATH.length; i++) { const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); if (Math.hypot(x - ax - u * dx, z - az - u * dz) < 1.8) return true; } return false; }
// dark trees
const trees = new THREE.Group(); isl.add(trees);
{ const r = rnd(5); const trunkM = mat(0x3b2a1e), lm = [mat(0x1d3a2a), mat(0x24452f), mat(0x18301f)];
  let n = 0; for (let i = 0; i < 400 && n < 70; i++) { const x = -19 + r() * 38, z = -13 + r() * 25; const rr = Math.hypot(x / 20, z / 14);
    if (rr > 0.68 || nearPath(x, z) || Math.hypot(x - HILL.x, z - HILL.z) < 4.8) continue; n++;
    const t = new THREE.Group(); const s = 0.8 + r() * 0.6; const tr = box(0.4, 1.4, 0.4, trunkM); tr.position.y = 0.7; t.add(tr);
    for (let k = 0; k < 3; k++) { const l = box(2.2 - k * 0.6, 0.9, 2.2 - k * 0.6, lm[(n + k) % 3]); l.position.y = 1.6 + k * 0.8; t.add(l); }
    t.scale.setScalar(s); t.position.set(x, gy(x, z), z); t.rotation.y = r() * 3; trees.add(t); } }
// the beach fire (a neat driftwood stack)
const FIRE = { x: 1.6, z: 9.6 };
const fire = makeFire(); fire.scale.setScalar(1.25);
const stack = new THREE.Group(); fire.add(stack);
{ const dw = mat(0xc2b5a2); for (let k = 0; k < 8; k++) { const l = box(0.1, 0.12, 0.85, dw); l.position.set(Math.cos(k * 0.8) * 0.12, 0.08 + (k % 4) * 0.1, Math.sin(k * 0.8) * 0.12); l.rotation.y = k * 0.8 + (k > 3 ? 1.57 : 0); stack.add(l); } }
const fireLight = new THREE.PointLight(0xff9a4a, 0, 16, 1.2); scene.add(fireLight);
function fireOn(t, k = 1, light = 1) { fire.visible = true; fire.position.set(FIRE.x, gy(FIRE.x, FIRE.z), FIRE.z); animFire(fire, t, k); fire.userData.pl.intensity *= 0.6;
  fireLight.position.set(FIRE.x, gy(FIRE.x, FIRE.z) + 1.2, FIRE.z); fireLight.intensity = k * light * (9 + Math.sin(t * 13) * 1.2); }
// the sandbar: a long pale strip from the beach out to sea (top at y = 0)
const SB = { z0: 13, z1: 78, w: 5 };
const sandbar = new THREE.Group(); scene.add(sandbar);
{ const r = rnd(31); const n = []; for (let z = SB.z0; z <= SB.z1; z++) for (let x = -3; x <= 3; x++) { const off = Math.sin(z * 0.12) * 1.5; if (Math.abs(x) <= SB.w / 2 + (r() < 0.3 ? 1 : 0)) n.push([x + off, z, -0.02 - r() * 0.06 - (Math.abs(x) > 2 ? 0.12 : 0)]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 1 }), n.length); im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color();
  n.forEach(([x, z, h], i) => { o.position.set(x, (h - 3) / 2, z); o.scale.set(1, h + 3, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); col.setHSL(0.1, 0.1, 0.5 + r() * 0.05); im.setColorAt(i, col); });
  sandbar.add(im); }
const sbX = z => Math.sin(z * 0.12) * 1.5;
// foam: a ring around a wader's legs and the leading edge of the tide sliding over the sand
const foamM = new THREE.MeshBasicMaterial({ color: 0xe9f1f5, transparent: true, opacity: 0.75, depthWrite: false });
const rings = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.05), foamM); g.add(b); } scene.add(g); return g; });
function ringAt(i, p, level, t) { const g = rings[i]; g.visible = level > p.position.y + 0.03; if (!g.visible) return; g.position.set(p.position.x, level + 0.01, p.position.z);
  g.children.forEach((b, k) => { const a = k / 10 * 6.28 + t * 0.6; const rr = 0.34 + 0.06 * Math.sin(t * 5 + k); b.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); b.rotation.y = -a; }); }
const tideEdge = new THREE.Group(); scene.add(tideEdge);
{ const r = rnd(3); for (let k = 0; k < 50; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.35 + r() * 0.5, 0.03, 0.12), foamM); b.position.set(r() * 7 - 3.5, 0, r() * 0.6); tideEdge.add(b); } }
// fog wisps
const wisps = new THREE.Group(); scene.add(wisps);
{ const r = rnd(13); const wm = new THREE.MeshBasicMaterial({ color: 0xc8d0d8, transparent: true, opacity: 0.13, depthWrite: false });
  for (let i = 0; i < 46; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(10 + r() * 14, 1.2 + r() * 2.2, 6 + r() * 8), wm); b.userData.p = [r() * 160 - 80, 0.4 + r() * 4, r() * 160 - 60, r()]; wisps.add(b); } }
function setWisps(t, ox = 0, oz = 0) { wisps.visible = true; wisps.children.forEach(b => { const [x, y, z, s] = b.userData.p; b.position.set(ox + ((x + t * (1.0 + s)) % 160 + 160) % 160 - 80, y, oz + z); }); }

// the seaplane, tipped on one float in the lagoon (plain, no markings)
const plane = new THREE.Group(); scene.add(plane);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); plane.add(b); return b; };
  const wh = mat(0xe9ecef), st = mat(0x5c6b7a), gl = mat(0x1b263b, { roughness: 0.2 });
  add(5, 1.0, 1.0, 0, 1.9, 0, wh); add(1.2, 0.5, 0.96, 1.5, 2.45, 0, gl); add(1.4, 0.7, 0.7, -3.0, 2.1, 0, wh); add(0.8, 1.2, 0.12, -3.5, 2.8, 0, wh); add(0.6, 0.1, 2.2, -3.5, 2.2, 0, wh);
  add(1.4, 0.12, 9, 0.6, 2.7, 0, wh); add(0.3, 0.6, 0.3, 2.65, 1.9, 0, st); add(0.08, 1.4, 0.3, 2.85, 1.9, 0, darkM);
  [-1, 1].forEach(s => { add(4.6, 0.45, 0.5, 0.2, 0.25, s * 1.2, wh); add(0.1, 1.4, 0.1, 1.0, 1.0, s * 1.2, st); add(0.1, 1.4, 0.1, -0.8, 1.0, s * 1.2, st); }); }
const PLANE = { x: -27, z: 3 };

// =====================================================================
// THE SKIFF (plain, scuffed, an old outboard)
// =====================================================================
const skiff = new THREE.Group(); scene.add(skiff);
const hullM = mat(0x6e8a7a), hullM2 = mat(0x5a7062), boardM = mat(0x8a6f4e);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); skiff.add(b); return b; };
  add(4.2, 0.12, 1.5, 0, 0.06, 0, hullM2); add(4.2, 0.7, 0.12, 0, 0.4, 0.75, hullM); add(4.2, 0.7, 0.12, 0, 0.4, -0.75, hullM);
  add(0.12, 0.7, 1.5, -2.1, 0.4, 0, hullM); const bw = add(1.2, 0.7, 1.2, 2.3, 0.4, 0, hullM); bw.rotation.y = Math.PI / 4; bw.scale.z = 0.62;
  for (let i = 0; i < 6; i++) add(0.5, 0.04, 1.36, -1.6 + i * 0.62, 0.15, 0, boardM);
  add(0.4, 0.08, 1.4, 0.4, 0.5, 0, boardM); add(0.4, 0.08, 1.4, -1.2, 0.5, 0, boardM);
  add(4.25, 0.08, 0.16, 0, 0.78, 0.75, mat(0x4a5a50)); add(4.25, 0.08, 0.16, 0, 0.78, -0.75, mat(0x4a5a50));
  // the outboard motor on the stern
  add(0.55, 0.6, 0.5, -2.45, 0.95, 0, mat(0x3a3f45)); add(0.18, 1.0, 0.18, -2.45, 0.3, 0, mat(0x2b2f33)); add(0.7, 0.08, 0.08, -2.0, 0.95, 0, darkM);
  // the hole in the side (scene 5), dark, with water pushing in
  const hole = add(0.36, 0.3, 0.02, 0.6, 0.28, 0.82, new THREE.MeshBasicMaterial({ color: 0x15181b })); skiff.userData.hole = hole; hole.visible = false; }
const bubbles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.85 }), 60); bubbles.castShadow = false; skiff.add(bubbles);
const bilge = box(4.0, 0.02, 1.36, new THREE.MeshStandardMaterial({ color: 0x3d6a78, transparent: true, opacity: 0.8, roughness: 0.1 })); bilge.castShadow = false; skiff.add(bilge);
function bubble(k, t, cx = 0.3, cz = 0, y0 = 0.16, spread = 0.5, side = false) { bubbles.visible = k > 0; if (k <= 0) return; const o = new THREE.Object3D(), r = rnd(9);
  for (let i = 0; i < 60; i++) { const ph = (t * 2.2 + r()) % 1; if (side) o.position.set(cx + (r() - 0.5) * 0.25, y0 + (r() - 0.5) * 0.15, cz - ph * 0.45); else o.position.set(cx + (r() - 0.5) * spread, y0 + ph * 0.18, cz + (r() - 0.5) * spread);
    o.scale.setScalar(i < 60 * k ? 0.6 + r() * 0.8 : 0); o.updateMatrix(); bubbles.setMatrixAt(i, o.matrix); } bubbles.instanceMatrix.needsUpdate = true; }
const SKZ = 66;
function skiffAground(t) { skiff.visible = true; skiff.position.set(sbX(SKZ) + 0.5, 0.02, SKZ); skiff.rotation.set(0.04, 0.4, 0.1); skiff.userData.hole.visible = true; }

// =====================================================================
// THE NORTH SHORE AND THE LIGHTHOUSE POINT (local coords around NP)
// =====================================================================
const NP = new THREE.Vector3(110, 0, -110);
const shoreZ = x => 2 + Math.sin(x * 0.15) * 1.2;
const PT = { x: 12, z: -1 };                                  // the black rock point
function NH(x, z) { x = Math.round(x); z = Math.round(z);
  let h = Math.min(1.3, (shoreZ(x) - z) * 0.2);
  if (z < -8) h = Math.max(h, 1.3 + Math.min(0.5, (-8 - z) * 0.1));
  const d = Math.hypot(x - PT.x, (z - PT.z) * 1.1);
  if (d < 9.5) h = Math.max(h, 2.4 - Math.max(0, d - 7.5) * 1.0);
  if (x > 22) h = Math.min(h, -2);
  return Math.round(h * 4) / 4; }
const isRock = (x, z) => Math.hypot(Math.round(x) - PT.x, (Math.round(z) - PT.z) * 1.1) < 9.5;
const ns = new THREE.Group(); ns.position.copy(NP); scene.add(ns);
{ const cols = []; for (let x = -62; x <= 24; x++) for (let z = -18; z <= 11; z++) { const h = NH(x, z); if (h > -1.0) cols.push([x, z, h]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), cols.length); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(77);
  cols.forEach(([x, z, h], i) => { o.position.set(x, (h - 5) / 2, z); o.scale.set(1, h + 5, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (isRock(x, z)) col.setHSL(0.6, 0.05, 0.11 + r() * 0.04); else if (z < -8 && h > 1.2) col.setHSL(0.3, 0.2, 0.2 + r() * 0.04); else col.setHSL(0.58, 0.04, 0.42 + r() * 0.05);
    im.setColorAt(i, col); });
  ns.add(im);
  const r2 = rnd(8); const trunkM = mat(0x3b2a1e), lm = [mat(0x1d3a2a), mat(0x18301f)];
  for (let i = 0; i < 26; i++) { const x = -40 + r2() * 46, z = -10.5 - r2() * 6; if (Math.hypot(x - PT.x, z - PT.z) < 11) continue;
    const t = new THREE.Group(); const s = 0.9 + r2() * 0.5; const tr = box(0.4, 1.4, 0.4, trunkM); tr.position.y = 0.7; t.add(tr);
    for (let k = 0; k < 3; k++) { const l = box(2.2 - k * 0.6, 0.9, 2.2 - k * 0.6, lm[(i + k) % 2]); l.position.y = 1.6 + k * 0.8; t.add(l); }
    t.scale.setScalar(s); t.position.set(x, NH(x, z), z); t.rotation.y = r2() * 3; ns.add(t); } }
function nsS(x, z) { const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0; const h = (a, b) => Math.max(NH(a, b), -0.3);
  return lerp(lerp(h(x0, z0), h(x0 + 1, z0), fx), lerp(h(x0, z0 + 1), h(x0 + 1, z0 + 1), fx), fz); }
const putN = (c, x, z, ry = 0, dy = 0) => put(c, NP.x + x, NH(x, z) + dy, NP.z + z, ry);
function camN(px, py, pz, tx, ty, tz, fov = 45) { cam(NP.x + px, nsS(px, pz) + py, NP.z + pz, NP.x + tx, nsS(tx, tz) + ty, NP.z + tz, fov); }
function camNLerp(a, b, k) { camN(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const nsW = (x, y, z) => new THREE.Vector3(NP.x + x, y, NP.z + z);
// the lighthouse: white, peeling, door facing the shore (-x), a dead lamp room on top
const LH = { x: 13.2, z: -1.2 }, LHY = 2.4, LR = 2.0;
const tower = new THREE.Group(); tower.position.set(LH.x, LHY, LH.z); ns.add(tower);
const towerDoor = new THREE.Group();
{ const white = mat(0xe9e6df, { flatShading: true }), peel = mat(0xb9b4aa), red = mat(0x9c2f2f), dark = mat(0x1d2126);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, LR, 11, 12), white); body.position.y = 5.5; body.castShadow = true; body.receiveShadow = true; tower.add(body);
  const r = rnd(4); for (let i = 0; i < 22; i++) { const a = r() * 6.28, y = 0.8 + r() * 9.5, rr = lerp(LR, 1.7, y / 11) + 0.01; const b = box(0.3 + r() * 0.5, 0.2 + r() * 0.5, 0.04, peel); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); b.rotation.y = -a + Math.PI / 2; tower.add(b); }
  const gal = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.2, 12), dark); gal.position.y = 11.1; tower.add(gal);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 8), mat(0x2b3440, { roughness: 0.2, metalness: 0.3 })); lamp.position.y = 12.0; tower.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.0, 8), red); cap.position.y = 13.3; tower.add(cap);
  const frame = box(0.12, 2.5, 1.5, dark); frame.position.set(-LR + 0.02, 1.25, 0); tower.add(frame);
  const hole = box(0.06, 2.3, 1.25, new THREE.MeshBasicMaterial({ color: 0x07080a })); hole.position.set(-LR - 0.02, 1.15, 0); tower.add(hole);
  towerDoor.position.set(-LR - 0.05, 0, -0.62); tower.add(towerDoor); const d = box(0.1, 2.3, 1.24, mat(0x5a4632)); d.position.set(0, 1.15, 0.62); towerDoor.add(d);
  const step = box(1.4, 0.3, 1.9, mat(0x6b6f74)); step.position.set(-LR - 0.6, 0.15, 0); tower.add(step); }
// the iron rail beside the door, Theo's jacket hung on it to dry
const rail = new THREE.Group(); ns.add(rail);
{ const iron = mat(0x2a2d31, { metalness: 0.6, roughness: 0.5 }); [0, 1.3, 2.6].forEach(z => { const p = box(0.08, 1.1, 0.08, iron); p.position.set(0, 0.55, z); rail.add(p); }); const b = box(0.08, 0.08, 2.7, iron); b.position.set(0, 1.1, 1.3); rail.add(b); }
rail.position.set(LH.x - LR - 1.3, LHY, LH.z + 1.3);
const jacket = new THREE.Group(); rail.add(jacket);
{ const nv = mat(0x1d2b4a); const a = box(0.75, 0.04, 0.9, nv); a.position.set(0, 1.13, 1.0); jacket.add(a); const f = box(0.05, 0.85, 0.9, nv); f.position.set(-0.2, 0.72, 1.0); jacket.add(f); const bk = box(0.05, 0.85, 0.9, nv); bk.position.set(0.2, 0.72, 1.0); jacket.add(bk);
  const env = new THREE.Group(); env.position.set(-0.24, 0.98, 0.85); jacket.add(env); const p = box(0.02, 0.16, 0.24, mat(0xf3e9d2)); env.add(p); jacket.userData.env = env; }
// three signal fires in a triangle on bare rock, between the door and the shore
const F3 = [[4.4, -1.2], [6.2, -3.4], [6.2, 1.0]];
const fires = F3.map(() => { const f = makeFire(); f.scale.setScalar(1.15); ns.add(f); const st = new THREE.Group(); f.add(st); const dw = mat(0xb5a790);
  for (let k = 0; k < 6; k++) { const l = box(0.1, 0.12, 0.8, dw); l.position.set(Math.cos(k) * 0.1, 0.08 + (k % 3) * 0.1, Math.sin(k) * 0.1); l.rotation.y = k * 1.05; st.add(l); } return f; });
const firesL = new THREE.PointLight(0xff9a4a, 0, 14, 1.4); scene.add(firesL);
function firesOn(t, ks = [1, 1, 1]) { let sum = 0; fires.forEach((f, i) => { f.visible = true; f.position.set(F3[i][0], NH(F3[i][0], F3[i][1]), F3[i][1]); animFire(f, t + i * 0.7, ks[i]); f.userData.pl.intensity *= 0.6; sum += ks[i]; });
  firesL.position.copy(nsW(5.6, LHY + 1.6, -1.2)); firesL.intensity = sum * (1.3 + Math.sin(t * 11) * 0.2); }
const smoke = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial({ color: 0x9aa0a6, transparent: true, opacity: 0.35, depthWrite: false }), 45); smoke.castShadow = false; ns.add(smoke);
function smokeAnim(t, ks = [1, 1, 1]) { smoke.visible = true; const o = new THREE.Object3D(), r = rnd(6);
  for (let i = 0; i < 45; i++) { const f = i % 3; const ph = (t * 0.25 + r()) % 1; const [fx, fz] = F3[f];
    o.position.set(fx + ph * 1.5 + Math.sin(ph * 6 + i) * 0.3, LHY + 0.8 + ph * 7, fz + ph * 0.6); o.scale.setScalar(ks[f] > 0.3 ? 0.5 + ph * 2.5 : 0); o.updateMatrix(); smoke.setMatrixAt(i, o.matrix); }
  smoke.instanceMatrix.needsUpdate = true; }
// big wet boot prints from the sea up the beach (and one on the doorstep)
const bootM = new THREE.MeshStandardMaterial({ color: 0x2a3036, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 });
function bootPrint(g, x, y, z, ry, side) { const p = new THREE.Group(); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.36), bootM); s.rotation.x = -Math.PI / 2; p.add(s);
  const heel = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), bootM); heel.rotation.x = -Math.PI / 2; heel.position.z = 0.26; p.add(heel);
  p.position.set(x + Math.cos(ry) * 0.16 * side, y, z - Math.sin(ry) * 0.16 * side); p.rotation.y = ry; g.add(p); return p; }
const PRX = -20;
const prints = new THREE.Group(); ns.add(prints);
for (let i = 0; i < 18; i++) { const z = shoreZ(PRX) + 0.6 - i * 0.62, x = PRX + Math.sin(i * 0.4) * 0.3; bootPrint(prints, x, Math.max(NH(x, z), -0.32) + 0.015, z, Math.PI, i % 2 ? 1 : -1); }
const seep = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.22), new THREE.MeshStandardMaterial({ color: 0x5a6f7c, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.45 })); seep.rotation.x = -Math.PI / 2; ns.add(seep);
const doorPrint = new THREE.Group(); ns.add(doorPrint); bootPrint(doorPrint, LH.x - LR - 0.85, LHY + 0.31, LH.z + 0.35, -Math.PI / 2 + 0.3, 0);
// the green light far out in the fog, swinging like a lantern
const seaGlow = new THREE.Group(); ns.add(seaGlow);
{ const b = box(0.35, 0.45, 0.35, new THREE.MeshBasicMaterial({ color: 0x7dff96, fog: false })); seaGlow.add(b); const h = box(0.9, 0.9, 0.9, new THREE.MeshBasicMaterial({ color: 0x3dff6a, transparent: true, opacity: 0.18, fog: false, depthWrite: false })); seaGlow.add(h); }
const seaGlowL = new THREE.PointLight(0x5dff7d, 0, 10, 1.4); seaGlow.add(seaGlowL);
// the cliffs across the bay, with a crack in the top where the boy drops out of sight
const CLZ = 58, CLTOP = 13, CRACKX = 9;
const cliffs = new THREE.Group(); ns.add(cliffs);
{ const r = rnd(12); const cm = [mat(0x3d3a38), mat(0x4a4642), mat(0x34312f)];
  for (let x = -36; x <= 46; x += 2) { if (Math.abs(x - CRACKX) < 1.1) continue; const h = CLTOP + Math.sin(x * 0.3) * 0.4 + (r() < 0.2 ? 0.5 : 0); const b = box(2.05, h + 6, 10, cm[(x / 2 + 40) % 3]); b.position.set(x, (h - 6) / 2, CLZ + 5); cliffs.add(b); }
  const crack = box(1.2, 4, 10, new THREE.MeshBasicMaterial({ color: 0x050505 })); crack.position.set(CRACKX, CLTOP - 2.5, CLZ + 5); cliffs.add(crack);
  const lip = box(90, 0.4, 1.2, mat(0x2b4a33)); lip.position.set(5, CLTOP + 0.2, CLZ + 9); cliffs.add(lip); }
const cliffY = () => CLTOP + 0.15;

// =====================================================================
// INSIDE THE LIGHTHOUSE (local coords around INT; door at +z)
// =====================================================================
const INT = new THREE.Vector3(-420, 0, 420), R = 3.0;
const room = new THREE.Group(); room.position.copy(INT); scene.add(room);
const doorSlab = new THREE.Group(), slitPl = new THREE.Group();
const stoneM = mat(0x7d7a72, { roughness: 0.95 }), stoneM2 = mat(0x6e6b64, { roughness: 0.95 });
const SEG = 18, segW = 2 * (R + 0.2) * Math.tan(Math.PI / SEG) + 0.08;
const thetaK = k => Math.PI / 2 + k * 2 * Math.PI / SEG;
{ for (let k = 0; k < SEG; k++) { const th = thetaK(k); const cx = Math.cos(th) * (R + 0.2), cz = Math.sin(th) * (R + 0.2);
    for (let j = 0; j < 9; j++) { if (k === 0 && j < 2) continue; const b = box(segW, j === 1 && k === 0 ? 1.0 : 1.4, 0.4, (j + k) % 2 ? stoneM : stoneM2);
      b.position.set(cx, j * 1.4 + 0.7 + (k === 0 && j === 1 ? 0.6 : 0), cz); b.rotation.y = -th - Math.PI / 2; room.add(b); } }
  const lintel = box(segW, 0.4, 0.4, stoneM); lintel.position.set(0, 2.5, R + 0.2); room.add(lintel);
  doorSlab.position.set(0, 0, R + 0.05); room.add(doorSlab); const d = box(1.2, 2.3, 0.12, mat(0x5a4632)); d.position.y = 1.15; doorSlab.add(d);
  [0.5, 1.6].forEach(y => { const s = box(1.22, 0.12, 0.14, mat(0x3e2f20)); s.position.set(0, y, -0.02); doorSlab.add(s); });
  // the slit window (segment 5)
  const th = thetaK(5); slitPl.position.set(Math.cos(th) * (R - 0.01), 2.1, Math.sin(th) * (R - 0.01)); slitPl.rotation.y = -th - Math.PI / 2; room.add(slitPl);
  const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.3), new THREE.MeshBasicMaterial({ color: 0x1b2a44 })); sl.rotation.y = Math.PI; slitPl.add(sl); slitPl.userData.m = sl.material;
  const floor = box(6.6, 0.1, 6.6, new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.22, metalness: 0.15 })); floor.position.y = -0.05; floor.receiveShadow = true; room.add(floor);
  const r = rnd(3); for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4 + r() * 0.8, 0.3 + r() * 0.6), new THREE.MeshStandardMaterial({ color: 0x23282d, roughness: 0.05, metalness: 0.3 })); p.rotation.x = -Math.PI / 2; p.position.set(r() * 4 - 2, 0.006, r() * 4 - 2); room.add(p); }
  const ceil = box(6.6, 0.3, 6.6, stoneM2); ceil.position.y = 12.7; room.add(ceil);
  const lens = box(1.4, 1.2, 1.4, mat(0x39424d, { roughness: 0.2, metalness: 0.4 })); lens.position.y = 11.6; room.add(lens);
  // driftwood wedged under the door
  const dw = mat(0x9c8d78); [[-0.3, 0.2], [0.25, -0.15], [0.0, 0.05]].forEach(([x, ry], i) => { const l = box(0.14, 0.14, 1.1, dw); l.position.set(x, 0.08 + i * 0.03, R - 0.6); l.rotation.set(0.12, ry, 0); room.add(l); }); }
// the iron stairs spiralling up the wall
const STEPS = 26, th0 = Math.PI / 2 - 0.6, dth = -0.42, rise = 0.37;   // from the right of the door, round the +x wall, up over the group
const stepTh = i => th0 + i * dth, stepY = i => (i + 1) * rise;
{ const iron = mat(0x2f3338, { metalness: 0.6, roughness: 0.5 }); for (let i = 0; i < STEPS; i++) { const th = stepTh(i); const s = box(1.15, 0.08, 0.55, iron); s.position.set(Math.cos(th) * 2.35, stepY(i), Math.sin(th) * 2.35); s.rotation.y = -th; room.add(s);
  } }
function stepPos(i) { const th = stepTh(i); return { x: INT.x + Math.cos(th) * 2.35, y: INT.y + stepY(i) + 0.04, z: INT.z + Math.sin(th) * 2.35, ry: Math.atan2(Math.sin(th), -Math.cos(th)) }; }
// the old radio on a shelf at the top of the stairs (no batteries: the box is open and empty)
const RTH = stepTh(STEPS - 1) - 0.55, RY = stepY(STEPS - 1) + 0.9;
const radio = new THREE.Group(); room.add(radio);
const dialM = new THREE.MeshStandardMaterial({ color: 0x3a3a30, emissive: 0x000000 });
const needle = box(0.015, 0.13, 0.02, mat(0x111111));
{ const sx = Math.cos(RTH) * 2.65, sz = Math.sin(RTH) * 2.65; const shelf = box(1.2, 0.08, 0.6, mat(0x6b4f35)); shelf.position.set(sx, RY - 0.05, sz); shelf.rotation.y = -RTH - Math.PI / 2; room.add(shelf);
  radio.position.set(Math.cos(RTH) * 2.6, RY, Math.sin(RTH) * 2.6); radio.rotation.y = Math.atan2(-Math.cos(RTH), -Math.sin(RTH));
  const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); radio.add(b); return b; };
  const wood = mat(0x6e4b2e), dust = mat(0x8a7d6c);
  add(0.8, 0.5, 0.38, 0, 0.25, 0, wood); add(0.82, 0.03, 0.4, 0, 0.5, 0, dust);
  for (let i = 0; i < 5; i++) add(0.3, 0.025, 0.01, 0.17, 0.14 + i * 0.06, 0.195, mat(0x221a12));       // the speaker grille
  const dial = add(0.22, 0.22, 0.02, -0.2, 0.27, 0.195, dialM); needle.position.set(-0.2, 0.27, 0.21); radio.add(needle);
  add(0.06, 0.06, 0.04, -0.2, 0.08, 0.2, mat(0x2a2a2a)); add(0.06, 0.06, 0.04, 0.05, 0.08, 0.2, mat(0x2a2a2a));
  add(0.34, 0.03, 0.2, 0.1, 0.505, -0.04, mat(0x15110d));                                                // the empty battery box on top
  const lid = add(0.34, 0.2, 0.02, 0.1, 0.6, -0.15, wood); lid.rotation.x = -0.25;
  add(0.03, 0.03, 0.03, 0.0, 0.52, -0.04, steel); add(0.03, 0.03, 0.03, 0.2, 0.52, -0.04, steel); }      // two bare contacts
const radioL = new THREE.PointLight(0x5dff7d, 0, 11, 1.2); room.add(radioL);
const radioHalo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), new THREE.MeshBasicMaterial({ color: 0x3dff6a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })); room.add(radioHalo);
const radioW = () => { radio.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0.3, 0).applyMatrix4(radio.matrixWorld); };
const battW = () => { radio.updateWorldMatrix(true, false); return new THREE.Vector3(0.1, 0.5, -0.04).applyMatrix4(radio.matrixWorld); };
const dialW = () => { radio.updateWorldMatrix(true, false); return new THREE.Vector3(-0.2, 0.27, 0.2).applyMatrix4(radio.matrixWorld); };
function radioOn(t, k) { dialM.emissive.set(0x3dff6a); dialM.emissiveIntensity = k * (1.4 + Math.sin(t * 23) * 0.3); dialM.color.set(k > 0 ? 0x9dffb0 : 0x3a3a30); needle.rotation.z = k * (0.4 + Math.sin(t * 9) * 0.25 + Math.sin(t * 31) * 0.1);
  const p = radioW(); radioL.position.set(p.x - Math.cos(RTH) * 0.6, p.y + 0.2, p.z - Math.sin(RTH) * 0.6); radioL.intensity = k * (9 + Math.sin(t * 17) * 1.5); radioHalo.visible = k > 0.05; radioHalo.position.set(p.x - INT.x, p.y - INT.y, p.z - INT.z); radioHalo.material.opacity = 0.22 * k * (0.85 + Math.sin(t * 23) * 0.15); }
// the green light that leaks under the door
const glowTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(140,255,160,0.95)'); g.addColorStop(0.35, 'rgba(70,255,110,0.45)'); g.addColorStop(1, 'rgba(40,255,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const underDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.6), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); underDoor.rotation.x = -Math.PI / 2; room.add(underDoor);
const doorG = new THREE.PointLight(0x5dff7d, 0, 7, 1.3); room.add(doorG);
const gapLine = box(1.2, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: 0xa8ffb8 })); gapLine.position.set(0, 0.03, R - 0.0); room.add(gapLine);
function doorGlow(t, k) { underDoor.visible = k > 0; gapLine.visible = k > 0; if (k <= 0) return; const fl = 0.85 + Math.sin(t * 7) * 0.08 + Math.sin(t * 19) * 0.05;
  underDoor.scale.set(1, k, 1); underDoor.position.set(0, 0.012, R - 1.3 * k); underDoor.material.opacity = fl; doorG.position.set(0, 0.25, R - 0.25); doorG.intensity = k * 3.2 * fl; }
// knocks: the door jumps in its frame
function knock(t, times) { let s = 0; times.forEach(k => { if (t > k && t < k + 0.35) s = Math.max(s, Math.exp(-(t - k) * 12)); }); doorSlab.position.z = R + 0.05 - s * 0.06; doorSlab.rotation.z = s * 0.015; return s; }
const roomLight = new THREE.PointLight(0xbcd0ff, 0, 10, 1.2); room.add(roomLight);
const dayDoorL = new THREE.PointLight(0xfff0d8, 0, 10, 1.1); room.add(dayDoorL);
PRESETS.indark = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.32, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.inday = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.85, water: 0x000000, disc: 0x000000, discY: -60 };
function inside(dark = true) { setSky(dark ? 'indark' : 'inday'); fogR(40, 90); room.visible = true; doorSlab.rotation.y = 0;
  if (dark) { roomLight.position.set(0.6, 2.6, -0.4); roomLight.intensity = 1.6; slitPl.userData.m.color.set(0x1b2a44); } else { dayDoorL.position.set(0, 1.6, R - 0.6); dayDoorL.intensity = 4; roomLight.position.set(0, 10.5, 0); roomLight.intensity = 3.5; slitPl.userData.m.color.set(0xc9d3dc); } }
const iw = (x, y, z) => new THREE.Vector3(INT.x + x, INT.y + y, INT.z + z);
function putI(c, x, z, ry = 0, y = 0) { put(c, INT.x + x, INT.y + y, INT.z + z, ry); }
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// =====================================================================
// CAST
// =====================================================================
const leo = makeLeo(); const LU = leo.userData;
const shirtM = LU.body.children[2].material, pantsM = LU.legL.children[0].material;
function leoWet(v) { shirtM.color.set(v ? 0xc4520a : 0xf76707); pantsM.color.set(v ? 0x15599a : 0x1c7ed6); }
const coatM = mat(0x6c757d, { roughness: 0.7 });
const coat = new THREE.Group(); LU.body.add(coat);
{ const inv = new THREE.MeshBasicMaterial({ visible: false });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(2.14, 2.06, 1.14), [coatM, coatM, coatM, coatM, inv, coatM]); shell.position.y = 3.0; shell.castShadow = true; coat.add(shell);
  [-0.68, 0.68].forEach(x => { const p = box(0.66, 2.06, 0.12, coatM); p.position.set(x, 3.0, 0.58); coat.add(p); });
  const collar = box(2.3, 0.3, 1.3, coatM); collar.position.y = 3.95; coat.add(collar);
  const skirt = box(2.16, 0.55, 1.16, coatM); skirt.position.y = 1.85; coat.add(skirt);
  [LU.armL, LU.armR].forEach(a => { const s = box(1.03, 1.16, 1.03, coatM); s.position.y = -0.56; a.add(s); s.userData.coat = true; }); }
function coatOn(v) { coat.visible = v; [LU.armL, LU.armR].forEach(a => a.children.forEach(c => { if (c.userData.coat) c.visible = v; })); }
// Leo's backpack (on his back, or held over his head)
const packM = mat(0x2b2f36);
const pack = new THREE.Group(); LU.body.add(pack);
{ const b = box(1.7, 1.9, 0.8, packM); b.position.set(0, 3.0, -0.95); pack.add(b); const f = box(1.2, 0.8, 0.2, mat(0x3a3f47)); f.position.set(0, 2.6, -1.4); pack.add(f); }
const packUp = box(1.9, 0.8, 1.7, packM); packUp.position.set(0, 6.3, 0.1); LU.body.add(packUp);
function addScar(p) { const s = box(0.3, 0.06, 0.03, mat(0xc77b6b)); s.position.set(0.2, 0.2, 0.66); s.rotation.z = 0.25; s.castShadow = false; p.userData.headG.add(s); return s; }
addScar(leo);
const held = {};
function holdable(person, name, obj, s = 2.78, arm = 'armR') { obj.scale.setScalar(s / (person.userData.wScale || 1)); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); person.userData[arm].add(p); held[name] = p; p.visible = false; return p; }
function holdOn(name, armRot) { const h = held[name]; h.visible = true; h.rotation.x = -armRot; }
{ const ph = new THREE.Group(); const b = box(0.08, 0.012, 0.16, darkM); ph.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), new THREE.MeshBasicMaterial({ color: 0x8fb8ff })); s.rotation.x = -Math.PI / 2; s.position.y = 0.007; ph.add(s); holdable(leo, 'phone', ph); }
{ const tk = new THREE.Group(); const p = box(0.14, 0.006, 0.07, mat(0xd9c9a0)); tk.add(p); holdable(leo, 'ticket', tk); }
{ const e = new THREE.Group(); const p = box(0.16, 0.01, 0.1, mat(0xf3e9d2)); e.add(p); const s = box(0.035, 0.014, 0.035, mat(0x2f9e44, { emissive: 0x0b3d18 })); s.position.y = 0.008; e.add(s); holdable(leo, 'envelope', e); }
const boy = makeLeo(); boy.scale.setScalar(0.36 * 0.6); { const u = boy.userData; [u.legL, u.legR].forEach(l => l.children[1].material = mat(0xf2c79b)); } addScar(boy);
{ const st = box(0.03, 0.5, 0.03, mat(0x8a6a4a)); holdable(boy, 'bstick', st, 2.78 / 0.6); held.bstick.children[0].position.y = -0.05; }
const boyGlow = new THREE.PointLight(0xffc890, 0, 2.6, 1.5); boy.add(boyGlow); boyGlow.position.set(0, 5, 4);
// Gus: hat, duffel, Gloria the flare, Kevin (Ruth's mug) when he boils the water
const gus = makeGus(); gus.userData.wScale = 1.22;
const duffel = box(0.9, 0.9, 2.6, mat(0x3b5a3a)); duffel.position.set(1.3, 3.9, -0.2); duffel.rotation.x = 0.2; gus.userData.body.add(duffel);
{ const f = new THREE.Group(); const b = box(0.09, 0.5, 0.09, mat(0xff6a1a)); b.position.y = 0.12; f.add(b); const c = box(0.1, 0.08, 0.1, mat(0x1a1a1a)); c.position.y = 0.4; f.add(c); holdable(gus, 'gloria', f); }
{ const hm = mat(0x2b8a3e); const h = box(0.4, 0.14, 0.4, hm); holdable(gus, 'hat', h); }
// Ruth: about 70, short white hair, round glasses, olive fleece over a red checked shirt, tan trousers, binoculars, walking stick
const ruth = makePerson({ skin: 0xf0c8a8, shirt: 0x5f6b33, pants: 0xc8ad7f, shoes: 0x5c3d1e, hair: 0xeef0f2, brows: 0xc9cdd1, height: 0.9, width: 0.95, belt: null });
{ const u = ruth.userData; const fr = mat(0x2a2a2a);
  [-0.23, 0.23].forEach(x => { [[0, 0.16, 0.36, 0.05], [0, -0.16, 0.36, 0.05], [0.16, 0, 0.05, 0.36], [-0.16, 0, 0.05, 0.36]].forEach(([dx, dy, w, h]) => { const b = box(w, h, 0.04, fr); b.position.set(x + dx, 0.74 + dy, 0.67); b.castShadow = false; u.headG.add(b); }); });
  const br = box(0.12, 0.04, 0.04, fr); br.position.set(0, 0.78, 0.67); u.headG.add(br);
  const collar = box(2.04, 0.35, 1.04, mat(0xb23a3a)); collar.position.set(0, 3.85, 0); u.body.add(collar);
  const bin = new THREE.Group(); u.body.add(bin); u.bin = bin; const bm = mat(0x16181b);
  [-0.32, 0.32].forEach(x => { const b = box(0.5, 0.7, 0.55, bm); b.position.set(x, 0, 0); bin.add(b); }); const mid = box(0.25, 0.3, 0.3, bm); bin.add(mid);
  const strap = box(2.1, 0.12, 1.15, bm); strap.position.set(0, 3.95, 0); u.body.add(strap); }
function ruthBin(up) { const b = ruth.userData.bin; if (up) { b.position.set(0, 4.75, 1.0); b.rotation.x = Math.PI / 2; } else { b.position.set(0, 3.0, 0.82); b.rotation.x = 0; } }
{ const st = box(0.05, 1.2, 0.05, mat(0x6b4a2b)); holdable(ruth, 'rstick', st, 2.78 / 0.95); held.rstick.children[0].position.y = -0.08; }
holdable(ruth, 'bottle', box(0.07, 0.2, 0.07, mat(0xa5d8ff, { transparent: true, opacity: 0.6 })), 2.78 / 0.95);
// Theo: about 25, thin, short black hair, navy pilot's jacket over a white shirt, grey trousers, a silver watch
const theo = makePerson({ skin: 0xd9a77c, shirt: 0x1d2b4a, pants: 0x7a8088, shoes: 0x212529, hair: 0x111111, height: 1.04, width: 0.88, belt: null });
{ const u = theo.userData; const sh = box(0.7, 1.4, 0.06, mat(0xf1f3f5)); sh.position.set(0, 3.3, 0.52); u.body.add(sh);
  const watch = box(1.02, 0.28, 1.02, mat(0xdee2e6, { metalness: 0.8, roughness: 0.25, emissive: 0x2a2e33 })); watch.position.set(0, -1.55, 0); u.armL.add(watch); }
const PEOPLE = [leo, boy, gus, ruth, theo];

// ---------- camera helpers ----------
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz + Math.cos(T_ * 53) * s); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const camO = (o) => (px, py, pz, tx, ty, tz, fov) => cam(o.x + px, o.y + py, o.z + pz, o.x + tx, o.y + ty, o.z + tz, fov);
// a camera looking at a person's face from `d` in front (+ side offset), at their head height
function faceCam(p, d = 1.0, fov = 32, side = 0, up = 0) { d *= 1.65; side *= 1.3; fov = faceFov(fov); const u = p.userData; u.headG.updateWorldMatrix(true, false); const hp = new THREE.Vector3(0, 0.7, 0).applyMatrix4(u.headG.matrixWorld);
  const ry = p.rotation.y; cam(hp.x + Math.sin(ry) * d + Math.cos(ry) * side, hp.y + up, hp.z + Math.cos(ry) * d - Math.sin(ry) * side, hp.x, hp.y - 0.02, hp.z, fov); }
function gs(x, z) { const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0; const h = (a, b) => Math.max(IH(a, b), 0);
  return lerp(lerp(h(x0, z0), h(x0 + 1, z0), fx), lerp(h(x0, z0 + 1), h(x0 + 1, z0 + 1), fx), fz); }
// camI: like cam(), but both heights are above the ground (or the sea) under the camera and the target
function camI(px, py, pz, tx, ty, tz, fov = 45) { cam(px, gs(px, pz) + py, pz, tx, gs(tx, tz) + ty, tz, fov); }
function camILerp(a, b, k) { camI(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);
function put(c, x, y, z, ry = 0) { scene.add(c); c.visible = true; c.position.set(x, y, z); c.rotation.set(0, ry, 0); }
const putG = (c, x, z, ry = 0, dy = 0) => put(c, x, gy(x, z) + dy, z, ry);
function putIn(c, g, x, y, z, ry = 0) { g.add(c); c.visible = true; c.position.set(x, y, z); c.rotation.set(0, ry, 0); }
function look(o = {}) { coatOn(!!o.coat); pack.visible = o.pack ?? true; packUp.visible = !!o.packUp; if (o.packUp) pack.visible = false; leoWet(!!o.wet); gus.userData.hat.visible = o.hat ?? true; duffel.visible = o.duffel ?? true; ruthBin(!!o.bin); }
function walkP(p, t, amt = 0.7, rate = 6, extra = {}) { pose(p, { walk: t * rate, walkAmt: amt, ...extra }); }
function island_(preset, b = preset, k = 0, near = 20, far = 140, lvl = -0.3, rough = 0.7) { setSky(preset, b, k); fogR(near, far); water.visible = true; setWater(T_, lvl, rough); isl.visible = true; sandbar.visible = true; plane.visible = true; plane.position.set(PLANE.x, lvl - 0.1, PLANE.z); plane.rotation.set(0.22, 0.9, 0.05); }
const _v = new THREE.Vector3();

// ---------- overlay ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
function strokeText(txt, x, y, size, fill = '#fff', align = 'center', lw = 0.16) {
  g2.font = `${size}px "Lucky"`; g2.textAlign = align; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size * lw; g2.strokeStyle = '#111'; g2.strokeText(txt, x, y); g2.fillStyle = fill; g2.fillText(txt, x, y); }
function fit(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const w = g2.measureText(txt).width; return w > maxW ? size * maxW / w : size; }
function caption(caps, t) { drawCaption(g2, caps, t); }
function hud(txt, t, t0, x = 70, y = 70, size = 64, color = '#ffd43b', align = 'left') { if (t < t0) return; const k = clamp((t - t0) / 0.25); const s = 1 + Math.sin(k * Math.PI) * 0.25;
  size = fit(txt, size, align === 'center' ? W * 0.86 : W - x - 30); g2.save(); g2.translate(x, y); g2.scale(s, s); strokeText(txt, 0, 0, size, color, align); g2.restore(); }
function vignette(a = 0.35) { const gr = g2.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function fade(a, col = '0,0,0') { if (a <= 0) return; g2.fillStyle = `rgba(${col},${clamp(a)})`; g2.fillRect(0, 0, W, H); }
const TOPY = VERT ? 200 : 150;
// a name tag pointing at a person on screen
function nameTag(txt, p, t, t0, t1, color = '#ffd43b') { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.25)) * (1 - ease(prog(t, t1 - 0.2, t1)));
  p.userData.headG.updateWorldMatrix(true, false); _v.set(0, 1.9, 0).applyMatrix4(p.userData.headG.matrixWorld).project(camera);
  if (_v.z > 1) return; const x = clamp((_v.x * 0.5 + 0.5) * W, 120, W - 120), y = clamp((-_v.y * 0.5 + 0.5) * H - 20, VERT ? 330 : 110, H * 0.5);
  g2.save(); g2.globalAlpha = k; g2.translate(x, y); g2.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); const s = VERT ? 54 : 46; g2.font = `${s}px "Lucky"`; const w = g2.measureText(txt).width + 36;
  g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = color; g2.lineWidth = 5; g2.beginPath(); g2.roundRect(-w / 2, -s * 0.62, w, s * 1.24, 14); g2.fill(); g2.stroke();
  g2.beginPath(); g2.moveTo(-12, s * 0.62); g2.lineTo(12, s * 0.62); g2.lineTo(0, s * 0.62 + 18); g2.closePath(); g2.fillStyle = color; g2.fill(); strokeText(txt, 0, 2, s, '#fff', 'center', 0.1); g2.restore(); }
// the words in the sand (a canvas texture on the beach)
const sandTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x: c.getContext('2d') }; return t; })();
const sandWrite = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), new THREE.MeshBasicMaterial({ map: sandTex, transparent: true, depthWrite: false })); sandWrite.rotation.x = -Math.PI / 2; scene.add(sandWrite);
const WRITE = { x: 4.4, z: 13.0 }, BOYW = { x: 6.2, z: 13.0 };
function drawSand(k, wash) { const { x } = sandTex.userData; x.clearRect(0, 0, 512, 160); x.lineCap = 'round'; x.lineJoin = 'round';
  const words = ["DON'T", 'TRUST']; x.font = '62px "Lucky"'; x.textBaseline = 'middle'; let cx = 18; const n = Math.floor(k * 14);
  let shown = 0; words.forEach(w => { for (const ch of w) { if (shown++ >= n) break; x.strokeStyle = 'rgba(40,32,24,0.85)'; x.lineWidth = 5; x.strokeText(ch, cx, 80); cx += x.measureText(ch).width + 2; } cx += 22; });
  if (n > 11) { x.globalAlpha = 1 - wash; x.strokeStyle = 'rgba(40,32,24,0.85)'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx, 60); x.lineTo(cx + 18, 100); x.lineTo(cx + 34, 62); x.lineTo(cx + 52, 100); x.moveTo(cx + 70, 98); x.lineTo(cx + 74, 60); x.stroke(); x.globalAlpha = 1; }
  sandTex.needsUpdate = true; }
function sleepers(t, theoThere = true) { const P = [[leo, 2.2], [gus, 0.9], [ruth, -0.6], [theo, -2.0]];
  P.forEach(([p, a]) => { const x = FIRE.x + Math.sin(a) * 1.7, z = FIRE.z + Math.cos(a) * 1.7; putG(p, x, z, a + Math.PI / 2, 0.05); pose(p, { lie: true }); face(p, 'sleep'); p.rotation.set(0, a + Math.PI / 2, 0); });
  if (!theoThere) theo.visible = false; }
const nook = box(0.9, 0.03, 1.9, mat(0x6f6a62)); scene.add(nook);

// ---------- ep9 cast extras ----------
const keeper = makeKeeper(); const KU = keeper.userData;
const theoShirt = theo.userData.body.children[2].material;
function theoJacket(on) { theoShirt.color.set(on ? 0x1d2b4a : 0xf1f3f5); }
{ const nb = new THREE.Group(); const p = box(0.12, 0.02, 0.17, mat(0xe9e2cf)); nb.add(p); const c = box(0.125, 0.01, 0.175, mat(0x5c3d1e)); c.position.y = -0.012; nb.add(c); holdable(ruth, 'logbook', nb, 2.78 / 0.95); }
{ const w = new THREE.Group(); [[-0.12, 0], [0, 0.03], [0.12, -0.02], [0.05, 0.09]].forEach(([x, y], i) => { const l = box(0.06, 0.06, 0.55, mat(0x9c8d78)); l.position.set(x, y, 0.1); l.rotation.y = i * 0.2 - 0.3; w.add(l); }); holdable(theo, 'wood', w, 2.78 / 0.88); }
const woodPile = new THREE.Group(); scene.add(woodPile);
{ [[0, 0], [0.2, 0.15], [-0.15, 0.2], [0.1, -0.2]].forEach(([x, z], i) => { const l = box(0.12, 0.12, 0.9, mat(0x9c8d78)); l.position.set(x, 0.06 + (i > 1 ? 0.1 : 0), z); l.rotation.y = i * 0.7; woodPile.add(l); }); }
// Gus's duffel on the ground, unzipped and empty
const duffelG = new THREE.Group(); ns.add(duffelG);
{ const g = mat(0x3b5a3a); const b = box(1.0, 0.45, 0.42, g); b.position.y = 0.22; duffelG.add(b); const open = box(0.8, 0.02, 0.22, new THREE.MeshBasicMaterial({ color: 0x0c0f0c })); open.position.y = 0.455; duffelG.add(open);
  const z1 = box(0.82, 0.03, 0.04, mat(0x999999)); z1.position.set(0, 0.46, 0.13); duffelG.add(z1); const z2 = z1.clone(); z2.position.z = -0.13; duffelG.add(z2); const flap = box(0.8, 0.02, 0.25, g); flap.position.set(0, 0.5, 0.3); flap.rotation.x = 0.9; duffelG.add(flap); }
const camIn = camO(INT);
const ALL = [...PEOPLE, keeper, isl, sandbar, tideEdge, wisps, plane, skiff, fire, ns, room, woodPile, sandWrite, nook, smoke, seep];

// ---------- ep9 overlays ----------
function ruleCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const w = W * 0.92, h = VERT ? 250 : 165; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('RULE #9', W / 2, y - h * 0.28, fit('RULE #9', 60, w * 0.9), '#ffd43b', 'center', 0.12);
  const L = VERT ? ['THREE OF ANYTHING', 'MEANS HELP'] : ['THREE OF ANYTHING MEANS HELP'];
  L.forEach((l, i) => strokeText(l, W / 2, y + (VERT ? 10 : 22) + i * 56, fit(l, VERT ? 50 : 44, w * 0.9), '#fff', 'center', 0.12));
  g2.restore(); }
// Mr. Vale's note (in Theo's pocket) and Ruth's logbook page
function paperCard(k, t, mode) { if (k <= 0) return; g2.save(); g2.globalAlpha = k;
  if (mode === 'env') { const pw = W * (VERT ? 0.8 : 0.5), ph = pw * 0.62, x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.46) - ph / 2, u = pw / 100;
    g2.translate(W / 2, y + ph / 2); g2.rotate(-0.05); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
    g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph); g2.fillStyle = '#f3e9d2'; g2.fillRect(x, y, pw, ph);
    g2.strokeStyle = 'rgba(150,130,95,0.6)'; g2.lineWidth = 0.6 * u; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x + pw / 2, y + ph * 0.55); g2.lineTo(x + pw, y); g2.stroke();
    g2.fillStyle = '#2f9e44'; g2.beginPath(); g2.arc(x + pw / 2, y + ph * 0.55, 8 * u, 0, 7); g2.fill(); g2.fillStyle = '#1f6f30'; g2.beginPath(); g2.arc(x + pw / 2, y + ph * 0.55, 5 * u, 0, 7); g2.fill();
    g2.strokeStyle = '#f3e9d2'; g2.lineWidth = 1.2 * u; g2.beginPath(); g2.moveTo(x + pw / 2 - 5 * u, y + ph * 0.5); g2.lineTo(x + pw / 2 + 1 * u, y + ph * 0.56); g2.lineTo(x + pw / 2 - 2 * u, y + ph * 0.62); g2.stroke(); g2.restore(); return; }
  const note = mode === 'note'; const pw = W * (VERT ? 0.86 : 0.56), ph = pw * (note ? 0.62 : 0.66), x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.46) - ph / 2;
  g2.translate(W / 2, y + ph / 2); g2.rotate(note ? 0.02 : -0.03); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
  g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph); const u = pw / 100;
  g2.textAlign = 'center'; g2.textBaseline = 'middle';
  if (note) { g2.fillStyle = '#f5ecd7'; g2.fillRect(x, y, pw, ph); g2.strokeStyle = 'rgba(160,140,100,0.5)'; g2.lineWidth = 0.4 * u; g2.strokeRect(x + 3 * u, y + 3 * u, pw - 6 * u, ph - 6 * u);
    g2.fillStyle = '#2f9e44'; g2.beginPath(); g2.arc(x + pw / 2, y + 9 * u, 4.5 * u, 0, 7); g2.fill(); g2.fillStyle = '#1f6f30'; g2.beginPath(); g2.arc(x + pw / 2, y + 9 * u, 2.6 * u, 0, 7); g2.fill();
    g2.strokeStyle = '#f5ecd7'; g2.lineWidth = 0.8 * u; g2.beginPath(); g2.moveTo(x + pw / 2 - 3 * u, y + 7 * u); g2.lineTo(x + pw / 2 + 1 * u, y + 10 * u); g2.lineTo(x + pw / 2 - 1 * u, y + 12 * u); g2.stroke();   // the seal, already broken
    const txt = ['Fly her in. Wait.', "Don't ask about the child."]; const shown = Math.floor(clamp(t / 2.2) * 44);
    g2.fillStyle = '#1b2a3a'; g2.font = `italic ${8 * u}px Georgia, "Times New Roman", serif`;
    let c = 0; txt.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown - c)); c += l.length; g2.fillText(s, x + pw / 2 - (g2.measureText(l).width - g2.measureText(s).width) / 2, y + ph * (0.48 + i * 0.22)); });
  } else { g2.fillStyle = '#efe8d4'; g2.fillRect(x, y, pw, ph); g2.strokeStyle = 'rgba(80,120,190,0.35)'; g2.lineWidth = 0.3 * u; for (let i = 1; i < 9; i++) { g2.beginPath(); g2.moveTo(x, y + i * ph / 9); g2.lineTo(x + pw, y + i * ph / 9); g2.stroke(); }
    g2.strokeStyle = 'rgba(200,60,60,0.5)'; g2.beginPath(); g2.moveTo(x + 12 * u, y); g2.lineTo(x + 12 * u, y + ph); g2.stroke();
    g2.fillStyle = '#3a3a3a'; g2.font = `italic ${5.6 * u}px Georgia, "Times New Roman", serif`; g2.textAlign = 'left';
    ['Night 1 - light - north point', 'Night 2 - light - north point', 'Night 3 - light - north point', 'Night 4 - light - north point', 'Night 5 - light - north point'].forEach((l, i) => g2.fillText(l, x + 15 * u, y + (i + 1.5) * ph / 9));
    if (t > 0.9) { g2.strokeStyle = '#e03131'; g2.lineWidth = 0.9 * u; g2.beginPath(); g2.ellipse(x + 62 * u, y + 3.5 * ph / 9, 24 * u, 26 * u, 0, 0, 7 * clamp((t - 0.9) / 0.6)); g2.stroke(); } }
  g2.restore(); }
// binocular and slit-window masks (black outside the view)
const maskC = document.createElement('canvas'); maskC.width = W; maskC.height = H; const mg = maskC.getContext('2d');
function binoMask() { mg.globalCompositeOperation = 'source-over'; mg.fillStyle = '#000'; mg.fillRect(0, 0, W, H); mg.globalCompositeOperation = 'destination-out';
  const r = VERT ? W * 0.42 : H * 0.42, cy = VERT ? H * 0.4 : H * 0.5, dx = VERT ? r * 0.55 : r * 0.72; [-dx, dx].forEach(d => { mg.beginPath(); mg.arc(W / 2 + d, cy, r, 0, 7); mg.fill(); });
  g2.drawImage(maskC, 0, 0); }
function slitMask() { mg.globalCompositeOperation = 'source-over'; mg.fillStyle = '#0b0d10'; mg.fillRect(0, 0, W, H); mg.globalCompositeOperation = 'destination-out';
  const w = VERT ? W * 0.3 : W * 0.16, h = VERT ? H * 0.62 : H * 0.8; mg.beginPath(); mg.roundRect((W - w) / 2, (VERT ? H * 0.42 : H * 0.5) - h / 2, w, h, 8); mg.fill(); g2.drawImage(maskC, 0, 0); }
// a faded flashback look
function flashback(a = 0.65) { g2.save(); g2.globalCompositeOperation = 'saturation'; g2.fillStyle = `rgba(128,128,128,${a})`; g2.fillRect(0, 0, W, H); g2.restore(); g2.fillStyle = 'rgba(20,24,30,0.18)'; g2.fillRect(0, 0, W, H); }
function endCard(t, t0) { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.35)); g2.save(); g2.translate(W / 2, H * 0.28); g2.scale(k, k);
  strokeText('DAY 3 NEXT...', 0, -95, fit('DAY 3 NEXT...', 74, W * 0.86), '#ffd43b', 'center');
  g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }

// =====================================================================
// SCENES
// =====================================================================
const S = {};
const moonL = new THREE.PointLight(0xaabbe0, 0, 10, 1.0); scene.add(moonL);
function north_(preset, b = preset, k = 0, near = 20, far = 140, lvl = -0.3, rough = 0.6) { setSky(preset, b, k); fogR(near, far); water.visible = true; setWater(T_, lvl, rough); ns.visible = true; }
function ashFire() { fire.visible = true; fire.position.set(FIRE.x, gy(FIRE.x, FIRE.z), FIRE.z); animFire(fire, 0, 0); fire.userData.pl.intensity = 0; }
// inside: the four against the back wall, facing the door
const INP = [[leo, -1.53, -1.58], [gus, -2.06, -0.77], [ruth, -0.68, -2.09], [theo, 0.30, -2.18]];
function in4(sit = false) { INP.forEach(([p, x, z]) => { const k = sit ? 0.95 : 1; putI(p, x * k, z * k, faceTo(x, z, 0, R)); if (sit) { pose(p, { sit: true, armL: -0.7, armR: -0.7 }); p.position.y -= 0.25; } else pose(p, { armL: -0.15, armR: -0.15 }); }); }
const knocks1 = D => { const a = cs(2); const b = Math.max(a + 2.3, D - 1.9); return [0.15, 0.85, 1.55, a + 0.05, a + 0.6, a + 1.15, b, b + 0.55, b + 1.1]; };
const knocks12 = () => [cs(3) + 0.55, cs(3) + 1.15, cs(3) + 1.75];
const inLeo = () => INP[0];

S[1] = (t, D) => { // hook: green light under the door, three slow knocks, then three more; the four faces in the glow
  inside(true); look({ pack: false, hat: false, duffel: false }); theoJacket(true); in4(false);
  const s = knock(t, knocks1(D)); shake = s * 0.025; doorGlow(t, lerp(0.35, 1, ease(prog(t, 0, 1.2))));
  pose(gus, { armL: -1.2, armR: -1.3 }); holdOn('hat', -1.3); pose(leo, { armL: -0.1, armR: -0.1, headX: -0.05 });
  INP.forEach(([p]) => face(p, 'scared')); face(leo, t < cs(2) ? 'worried' : 'scared');
  if (t < Math.min(2.3, cs(1))) { const k = prog(t, 0, 2.3); camIn(0.3, 0.22, 0.1 + k * 0.5, 0, 0.1, R, 52); }                 // low on the wet floor: the light slides in
  else if (t < cs(1)) camIn(0.85, 1.0, 1.1, 0, 1.0, R, 44);                                                                   // the door jumps
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); camIn(-1.5 + k * 0.3, 2.5, 0.0, 0.1, 0, 1.9, 44); }                   // the light across the wet stone, the boots at the edge
  else if (t < cs(2) + 1.9) camIn(0.55, 1.25, 1.35, 0, 1.2, R, 38);
  else { const k = ease(prog(t, cs(2) + 1.9, D)); camIn(0.4, 1.35, 1.8, -0.95, 1.05, -1.5, lerp(24, 50, k)); }                    // pull back: four faces in the green glow
  return () => { vignette(0.5); if (!VERT) hud('DAY 2', t, 0.15, 70, TOPY - 10); hud('NIGHT', t, 0.45, VERT ? W / 2 : 70, VERT ? TOPY + 70 : TOPY + 55, 50, '#9dffb0', VERT ? 'center' : 'left'); caption(this_caps, t); };
};

S[2] = (t, D) => { // recap: the island; the sunken skiff; the fire on the empty beach; DON'T TRUST; Theo's empty place; dawn, Theo out of the trees
  const mid = (cs(1) + cs(2)) / 2; look({ coat: false, pack: false, hat: true, duffel: false }); theoJacket(true);
  if (t < cs(1)) { island_('fog', 'fog', 0, 30, 160, -0.3, 0.7); setWisps(t, 0, 10); const k = prog(t, 0, cs(1)); cam(34 - k * 6, 9, 52 - k * 4, 0, 2.5, 0, 38); }
  else if (t < mid) { island_('fog', 'fog', 0, 14, 90, 0.2, 0.8); setWisps(t, 0, 30); skiffAground(t); bubble(1, t, 0.6, 1.0, 0.28, 0.2, true); const k = prog(t, cs(1), mid); cam(sbX(SKZ) + 4.5 - k, 1.5, SKZ + 4, sbX(SKZ), 0.4, SKZ, 40); }
  else if (t < cs(2)) { island_('late', 'late', 0, 22, 120, 0.62, 0.8); fireOn(t, 1, 1.2); const k = prog(t, mid, cs(2)); camI(4.6 - k * 0.5, 1.6, 14.6, FIRE.x, 0.8, FIRE.z, 42); }
  else if (t < cs(3)) { island_('inight', 'inight', 0, 14, 100, -0.5, 0.5); sandWrite.visible = true; moonL.position.set(WRITE.x + 0.5, 2.6, WRITE.z + 0.5); moonL.intensity = 5;
    sandWrite.position.set(WRITE.x, gy(WRITE.x, WRITE.z) + 0.02, WRITE.z); sandWrite.rotation.set(-Math.PI / 2, 0, Math.PI); drawSand(1, 0); camera.up.set(0, 0, 1); cam(WRITE.x, gy(WRITE.x, WRITE.z) + 3.2, WRITE.z - 0.01, WRITE.x, 0, WRITE.z, 40); }
  else if (t < cs(4)) { island_('inight', 'inight', 0, 14, 100, -0.5, 0.5); fireOn(t, 0.45, 1.3); sleepers(t, false); nook.visible = true; const at = -2.0; const nx = FIRE.x + Math.sin(at) * 1.7, nz = FIRE.z + Math.cos(at) * 1.7;
    nook.position.set(nx, gy(FIRE.x, FIRE.z) + 0.02, nz); nook.rotation.y = at + Math.PI / 2; const k = ease(prog(t, cs(3), cs(4))); camI(FIRE.x - 1.0, 2.6 - k * 0.4, FIRE.z + 3.8 - k * 0.6, nx, 0.3, nz, 40); }
  else { island_('hdawn', 'hdawn', 0, 25, 130, 0.0, 0.4); ashFire(); const k = ease(prog(t, cs(4) + 0.6, D));
    putG(leo, FIRE.x + 0.4, FIRE.z + 0.9, -2.6); face(leo, 'worried'); pose(leo, { armL: -0.2, armR: -0.2 });
    putG(theo, lerp(-1.8, -0.6, k), lerp(5.0, 6.6, k), 0.6); walkP(theo, t, 0.55, 5); holdOn('wood', -1.3); pose(theo, { walk: t * 5, walkAmt: 0.5, armL: -1.3, armR: -1.3 }); face(theo, 'neutral');
    if (t < cs(4) + 2.0) camI(4.4, 1.8, 13.2, -0.6, 1.0, 6.0, 40); else camI(3.2, 1.6, 10.6, theo.position.x, 1.1, theo.position.z, 32); }
  return () => { vignette(0.4); if (t > cs(1) && t < cs(4)) { flashback(0.6); hud('YESTERDAY', t, cs(1) + 0.05, W / 2, TOPY - 10, 62, '#ffd43b', 'center'); }
    if (t > cs(4)) hud('DAY 2', t, cs(4) + 0.1, W / 2, TOPY - 10, 70, '#ffd43b', 'center'); caption(this_caps, t); };
};

S[3] = (t, D) => { // dawn camp: Theo's firewood and his too-wide smile; Ruth's logbook; the north point; the goal
  island_('hdawn', 'hdawn', 0, 25, 130, 0.0, 0.4); ashFire(); look({ coat: false, pack: false, hat: true, duffel: true }); theoJacket(true);
  const drop = t > cs(1) - 0.3; woodPile.visible = drop; woodPile.position.set(FIRE.x - 0.5, gy(FIRE.x, FIRE.z) + 0.02, FIRE.z - 1.0);
  const tk = ease(prog(t, 0, Math.min(2.0, cs(1) - 0.4))); const tx = lerp(-0.4, FIRE.x - 0.4, tk), tz = lerp(6.8, FIRE.z - 1.7, tk);
  putG(theo, tx, tz, faceTo(tx, tz, FIRE.x, FIRE.z)); if (!drop) { holdOn('wood', -1.3); pose(theo, { walk: t * 5, walkAmt: tk < 1 ? 0.5 : 0, armL: -1.3, armR: -1.3 }); } else pose(theo, { armL: -0.2, armR: -0.2, headX: t > cs(1) ? 0.15 : 0 });
  face(theo, t < cs(2) ? 'happy' : 'neutral');
  if (t > cs(5)) { putG(theo, FIRE.x - 0.9, FIRE.z + 1.7, Math.PI - 0.6); pose(theo, { armL: -0.2, armR: -0.2 }); }
  putG(ruth, FIRE.x + 1.3, FIRE.z - 0.3, faceTo(FIRE.x + 1.3, FIRE.z - 0.3, FIRE.x - 0.4, FIRE.z - 1.6)); const point = t > cs(5);
  if (point) pose(ruth, { armR: -2.3, armRz: 0.4, armL: -1.0 }); else { pose(ruth, { sit: true, armR: -1.3, armL: -1.05, headX: t > cs(2) && t < cs(2) + 1.2 ? 0 : 0.35 }); ruth.position.y -= 0.25; holdOn('logbook', -1.3); }
  if (point) ruth.rotation.y = Math.PI + 0.35; face(ruth, 'determined');
  putG(leo, FIRE.x + 0.2, FIRE.z + 1.1, Math.PI - 0.4); pose(leo, { armL: -0.2, armR: -0.2 }); face(leo, t > cs(5) ? 'determined' : 'neutral');
  putG(gus, FIRE.x + 1.9, FIRE.z + 1.3, Math.PI - 0.9); pose(gus, { armL: -0.3, armR: -0.3 }); face(gus, 'neutral');
  if (t < Math.min(2.2, cs(1))) camI(FIRE.x + 2.8, 1.5, FIRE.z - 2.6, tx, 1.0, tz, 42);
  else if (t < cs(1)) faceCam(theo, 1.0, 32, 0.15);                                                         // the smile that doesn't fit
  else if (t < cs(2)) faceCam(theo, 1.15, 34, -0.25);
  else if (t < cs(3)) { if (t < cs(2) + 1.3) camI(FIRE.x + 0.6, 1.8, FIRE.z - 3.4, FIRE.x + 0.4, 0.4, FIRE.z - 0.8, 42); else faceCam(ruth, 1.0, 34, 0.25, 0.1); }   // the wood, then Ruth
  else if (t < cs(4)) faceCam(leo, 0.95, 32, -0.2);
  else if (t < cs(5)) camI(FIRE.x + 2.4, 1.6, FIRE.z + 0.6, FIRE.x + 1.3, 0.6, FIRE.z - 0.3, 38);
  else { const k = prog(t, cs(5), D); camI(FIRE.x - 1.6 + k * 0.3, 1.6, FIRE.z - 2.8, FIRE.x + 1.3, 1.3, FIRE.z - 0.3, 42); }                      // looking north, past the hill
  return () => { vignette(0.3); if (t > cs(4) + 0.4 && t < cs(5)) paperCard(ease(prog(t, cs(4) + 0.4, cs(4) + 0.7)), t - cs(4) - 0.4, 'log');
    if (t > cs(5)) { hud('GOAL:', t, cs(5) + 0.3, W / 2, TOPY - 10, 60, '#ffd43b', 'center'); hud('REACH THE LIGHTHOUSE', t, cs(5) + 0.5, W / 2, TOPY + (VERT ? 66 : 56), 54, '#fff', 'center'); }
    caption(this_caps, t); };
};

// the four in single file along the north shore (Gus leads)
const FILE = [[gus, 0], [leo, 1.7], [ruth, 3.3], [theo, 4.8]];
function file4(lead, t, moving, o = {}) { FILE.forEach(([p, d]) => { const x = lead - d, z = -3.4 + Math.sin(x * 0.3) * 0.2; putN(p, x, z, Math.PI / 2); if (moving) walkP(p, t + d, 0.6, 5.5); else pose(p, { armL: -0.2, armR: -0.2 }); }); }
S[4] = (t, D) => { // fog; big wet boot prints that start in the sea; a green light swinging far out
  north_('fog', 'fog', 0, 7, 62, -0.3, 0.5); setWisps(t, NP.x, NP.z - 10); look({ coat: false, pack: true, hat: true, duffel: true }); theoJacket(true); prints.visible = true;
  const lead = lerp(-34, -21.4, ease(prog(t, 0, cs(1) + 0.4))); const stop = t > cs(1) + 0.4; file4(lead, t, !stop);
  if (stop) { pose(gus, { armL: -0.2, armR: -0.6, headX: 0.45 }); pose(leo, { headX: 0.3 }); }
  FILE.forEach(([p]) => face(p, t > cs(1) ? 'worried' : 'neutral')); if (t > cs(4)) FILE.forEach(([p]) => face(p, 'scared'));
  const pi = 9, pp = prints.children[pi].position; seep.visible = t > cs(2) - 0.2 && t < cs(3) + 0.5; seep.position.set(pp.x, pp.y + 0.006, pp.z); seep.scale.set(1, 0.4 + 0.6 * ease(prog(t, cs(2), cs(3))), 1);
  seaGlow.visible = true; seaGlow.position.set(-27 + Math.sin(t * 1.3) * 0.5, 0.9 + Math.abs(Math.cos(t * 1.3)) * 0.15, 21); seaGlowL.intensity = 3;
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camN(lead - 9 + k * 4, 2.6, 6.5, lead - 3, 0.9, -3.4, 44); }                      // four small figures in the fog
  else if (t < cs(1) + 1.7) camN(-17.2, 1.7, -1.6, -21.4, 1.1, -3.4, 44);                                                     // Gus stops
  else if (t < cs(2)) camN(-16.8, 4.2, -1.2, -20.2, 0, -2.0, 46);                                                            // the prints across their path
  else if (t < cs(3)) cam(NP.x + pp.x + 0.5, pp.y + 0.75, NP.z + pp.z + 0.55, NP.x + pp.x, pp.y, NP.z + pp.z, 36);           // a deep print, water seeping in
  else if (t < cs(4)) { const k = ease(prog(t, cs(3), cs(4))); camNLerp([-18.8, 1.2, -2.0, -20, 0, 0.5, 42], [-18.6, 1.0, 1.6, -20.2, -0.2, 3.8, 40], k); }   // along the prints to the waterline
  else { const k = prog(t, cs(4), D); camN(-19.5 - k * 0.4, 1.6, -2.0, -27, 0.6, 21, 30 - k * 4); }                         // over their shoulders: the green light out at sea
  return () => { vignette(0.45); caption(this_caps, t); };
};

S[5] = (t, D) => { // Gary: Gus names the footprints; Ruth calls it a stupid name, then walks a lot faster
  north_('fog', 'fog', 0, 7, 62, -0.3, 0.5); setWisps(t, NP.x, NP.z - 10); look({ coat: false, pack: true, hat: t < 0.9, duffel: true }); theoJacket(true); prints.visible = true;
  file4(-21.4, t, false); FILE.forEach(([p]) => face(p, 'worried'));
  const off = ease(prog(t, 0.1, 0.9)); pose(gus, { armR: t < 0.9 ? -2.8 * off : -1.25, armL: -0.2, headX: t > cs(1) ? 0.15 : 0.3 }); if (t >= 0.9) holdOn('hat', -1.25); face(gus, t > cs(1) ? 'determined' : 'worried');
  const go = t > cs(2) + 1.6; const rk = ease(prog(t, cs(2) + 1.6, D)); if (go) { const x = lerp(-24.7, -14, rk); putN(ruth, x, -2.6, Math.PI / 2); walkP(ruth, t, 0.9, 10, { lean: 0.15 }); holdOn('rstick', -0.6); }
  else { pose(ruth, { armR: -0.2 }); } face(ruth, 'determined');
  if (t < cs(1)) faceCam(gus, 1.35, 34, 0.25);
  else if (t < cs(2)) faceCam(gus, 1.05, 32, -0.25);
  else if (t < cs(2) + 1.6) faceCam(ruth, 0.9, 32, 0.15);
  else camN(-16.2, 2.0, 2.6, -19.5, 0.9, -3.0, 46);
  return () => { vignette(0.4); caption(this_caps, t); };
};
prints.children[9].userData.headG = prints.children[9];

S[6] = (t, D) => { // the lighthouse; the dead lamp and the radio with no batteries; three fires; Rule #9
  look({ coat: false, pack: true, hat: false, duffel: true }); theoJacket(true);
  const inT = t > cs(1) && t < cs(3);
  if (inT) { inside(false); doorSlab.rotation.y = -1.3; const k = ease(prog(t, cs(1), cs(2) + 0.6)); const i = Math.floor(lerp(12, 23, k)); const sp = stepPos(i), sn = stepPos(Math.min(25, i + 1));
    put(leo, lerp(sp.x, sn.x, (lerp(12, 23, k) % 1)), lerp(sp.y, sn.y, (lerp(12, 23, k) % 1)), lerp(sp.z, sn.z, (lerp(12, 23, k) % 1)), sp.ry); walkP(leo, t, 0.5, 5); face(leo, 'worried');
    const rw = radioW(), bw = battW();
    if (t < (cs(1) + cs(2)) / 2) camIn(0.2, 0.6, 0.3, leo.position.x - INT.x, leo.position.y + 0.8, leo.position.z - INT.z, 54);       // up the spiral stairs
    else if (t < cs(2)) cam(rw.x - Math.cos(RTH) * 1.4, rw.y + 0.35, rw.z - Math.sin(RTH) * 1.4, rw.x, rw.y, rw.z, 36);             // the dusty radio
    else cam(bw.x - Math.cos(RTH) * 0.5, bw.y + 0.55, bw.z - Math.sin(RTH) * 0.5, bw.x, bw.y, bw.z, 34); }                         // no batteries
  else { north_('late', 'late', 0, 30, 170, -0.3, 0.5); setWisps(t * 0.6, NP.x, NP.z - 20);
    const lit = [0, 1, 2].map(i => ease(prog(t, cs(3) + 0.8 + i * 1.0, cs(3) + 1.2 + i * 1.0))); if (t > cs(3)) { firesOn(t, lit); smokeAnim(t, lit); }
    if (t < cs(1)) { const k = ease(prog(t, 0.3, cs(1))); FILE.forEach(([p, d], i) => { const x = lerp(-2, 5.5, k) - d * 0.8, z = -1.8 + (i % 2) * 0.9; putN(p, x, z, Math.PI / 2); walkP(p, t + d, 0.6, 5.5); face(p, 'neutral'); });
      camNLerp([-4, 0.9, 5, LH.x, 6.5, LH.z, 46], [-1, 0.9, 6, LH.x, 8.5, LH.z, 40], k); }                                      // the lighthouse rising out of the fog
    else { const gi = clamp(Math.floor(prog(t, cs(3) + 0.3, cs(3) + 3.2) * 3), 0, 2); const [fx, fz] = F3[gi];
      putN(gus, fx - 0.9, fz + 0.5, faceTo(fx - 0.9, fz + 0.5, fx, fz)); pose(gus, t < cs(4) ? { sit: true, lean: 0.5, armL: -1.2, armR: -1.2 } : { armL: -0.3, armR: -0.3 }); if (t < cs(4)) gus.position.y -= 0.2; face(gus, 'determined');
      putN(leo, 9.0, 1.6, -2.2); putN(ruth, 9.6, -3.4, -1.0); putN(theo, 8.0, -4.6, -0.6); [leo, ruth, theo].forEach(p => { pose(p, { armL: -0.2, armR: -0.2 }); face(p, 'neutral'); });
      if (t < cs(4)) camN(1.6, 7.8, -1.0, 5.6, 0, -1.2, 44);                                                                  // high: the fires catching one by one
      else if (t < cs(5)) camN(0.8, 2.0, 4.8, 5.6, 1.1, -1.2, 42);
      else { const k = prog(t, cs(5), D); camN(-7 - k * 2, 3.2, 9, 9, 4.5 + k, -1.5, 46); } } }                                // three columns of smoke beside the tower
  return () => { vignette(0.3); ruleCard(t, cs(4) + 0.1, D - 0.2); caption(this_caps, t); };
};

const STEP = { x: LH.x - LR - 0.6, z: LH.z };
S[7] = (t, D) => { // Gloria is gone; one wet boot print in the dust; Gus sits down like someone let the air out of him
  north_('late', 'late', 0, 30, 170, -0.3, 0.5); firesOn(t); smokeAnim(t); look({ coat: false, pack: false, hat: false, duffel: false }); theoJacket(false); jacket.visible = true; jacket.userData.env.visible = true;
  duffelG.visible = true; duffelG.position.set(LH.x - LR - 1.6, LHY, LH.z - 1.7); duffelG.rotation.y = 0.2; doorPrint.visible = true;
  const sat = t > cs(3) + 0.3; if (!sat) { putN(gus, LH.x - LR - 2.5, LH.z - 1.7, Math.PI / 2); pose(gus, { sit: true, lean: 0.6, armL: -1.4, armR: t > cs(1) ? -1.0 : -1.4 + Math.sin(t * 9) * 0.2 }); gus.position.y -= 0.2; }
  else { put(gus, NP.x + STEP.x - 0.2, LHY + 0.3, NP.z + STEP.z - 0.5, -Math.PI / 2 - 0.2); const k = ease(prog(t, cs(3) + 0.3, cs(3) + 0.9)); pose(gus, { sit: true, lean: 0.35 * k, armL: -1.2, armR: -1.3, headX: 0.35 * k }); holdOn('hat', -1.3); }
  face(gus, sat ? 'worried' : (t > cs(1) ? 'scared' : 'neutral'));
  putN(leo, 8.4, -0.2, Math.PI / 2 + 0.6); pose(leo, { armL: -0.2, armR: -0.2, headX: t > cs(2) && t < cs(3) ? 0.4 : 0 }); face(leo, t > cs(2) ? 'worried' : 'neutral');
  putN(ruth, 8.0, 2.6, 1.4); putN(theo, 6.8, 2.4, 1.8); [ruth, theo].forEach(p => pose(p, { armL: -0.2, armR: -0.2 }));
  const dp = duffelG.position, pr = doorPrint.children[0].position;
  if (t < cs(1)) camN(dp.x - 2.8, 1.4, dp.z + 1.5, dp.x, 0.4, dp.z - 0.4, 42);
  else if (t < cs(2)) cam(NP.x + dp.x + 0.8, dp.y + 1.2, NP.z + dp.z + 0.25, NP.x + dp.x, dp.y + 0.4, NP.z + dp.z, 34);   // the empty corner of the bag
  else if (t < cs(3)) { const k = ease(prog(t, cs(2), cs(2) + 1.0)); cam(NP.x + pr.x - 0.9, pr.y + lerp(1.4, 0.75, k), NP.z + pr.z + 0.5, NP.x + lerp(dp.x, pr.x, k), lerp(dp.y + 0.3, pr.y, k), NP.z + lerp(dp.z, pr.z, k), 34); }   // down to the single print
  else if (t < cs(4)) camN(STEP.x - 3.0, 1.3, STEP.z - 2.8, STEP.x, 0.9, STEP.z - 0.4, 42);
  else faceCam(gus, 1.25, 34, 0.2, -0.1);
  return () => { vignette(0.35); caption(this_caps, t); };
};

S[8] = (t, D) => { // Theo's jacket on the rail; a cream envelope with green wax; "Fly her in. Wait. Don't ask about the child."; Theo goes white
  const flash = t > cs(3) && t < cs(3) + 1.3;
  if (flash) { island_('inight', 'inight', 0, 14, 100, -0.5, 0.5); sandWrite.visible = true; moonL.position.set(WRITE.x + 0.5, 2.6, WRITE.z + 0.5); moonL.intensity = 5;
    sandWrite.position.set(WRITE.x, gy(WRITE.x, WRITE.z) + 0.02, WRITE.z); sandWrite.rotation.set(-Math.PI / 2, 0, Math.PI); drawSand(1, 0); camera.up.set(0, 0, 1); cam(WRITE.x, gy(WRITE.x, WRITE.z) + 3.0, WRITE.z - 0.01, WRITE.x, 0, WRITE.z, 40);
    return () => { flashback(0.6); vignette(0.5); caption(this_caps, t); }; }
  north_('late', 'idusk', prog(t, 0, D) * 0.3, 30, 170, -0.3, 0.5); firesOn(t); smokeAnim(t); look({ coat: false, pack: false, hat: false, duffel: false }); theoJacket(false); jacket.visible = true;
  const took = t > cs(1) - 0.3; jacket.userData.env.visible = !took; const rp = rail.position;
  const ak = ease(prog(t, cs(1) - 1.2, cs(1) - 0.4)); const lx = lerp(rp.x - 1.4, rp.x - 0.9, ak), lz = lerp(rp.z + 2.6, rp.z + 1.0, ak); putN(leo, lx, lz, Math.PI / 2 + (t > cs(4) ? -1.3 : 0)); const up = t > cs(4);
  if (took) { pose(leo, { armR: up ? -2.2 : -1.3, armL: -0.3, headX: up ? 0 : 0.3 }); holdOn('envelope', up ? -2.2 : -1.3); } else pose(leo, { armR: -0.9, armL: -0.2 });
  face(leo, t > cs(3) ? 'determined' : 'worried');
  const tx = rp.x - 1.6, tz = rp.z - 2.6; putN(theo, tx, tz, faceTo(tx, tz, lx, lz)); pose(theo, { armL: -0.2, armR: -0.2 }); face(theo, up ? 'scared' : 'neutral');
  putN(ruth, 8.0, 2.8, 1.2); putN(gus, STEP.x - 0.4, STEP.z - 0.9, -1.6); [ruth, gus].forEach(p => pose(p, { armL: -0.2, armR: -0.2 }));
  const jw = nsW(rp.x - 0.24, rp.y + 0.95, rp.z + 0.85);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(jw.x - 0.85 + k * 0.25, jw.y + 0.2, jw.z - 0.55, jw.x, jw.y, jw.z, 34); }                // something cream in the pocket
  else if (t < cs(2)) faceCam(leo, 1.3, 38, 0.3);   // the green wax seal
  else if (t < cs(3)) faceCam(leo, 1.4, 40, 0.3);
  else if (t < cs(4)) faceCam(leo, 0.95, 32, -0.2);
  else if (t < cs(4) + 1.0) camN(lx - 2.2, 1.5, lz - 2.2, (lx + tx) / 2, 1.2, (lz + tz) / 2, 42);
  else faceCam(theo, 0.95, 32, 0.15);
  return () => { vignette(0.35); if (t > cs(1) && t < cs(2)) { g2.fillStyle = 'rgba(0,0,0,0.3)'; g2.fillRect(0, 0, W, H); paperCard(ease(prog(t, cs(1), cs(1) + 0.3)), t - cs(1), 'env'); }
    if (t > cs(2) && t < cs(3) + 0.05) { g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(0, 0, W, H); paperCard(ease(prog(t, cs(2), cs(2) + 0.3)), t - cs(2), 'note'); } caption(this_caps, t); };
};

S[9] = (t, D) => { // dusk, the three fires behind: Theo's confession; Ruth's long stare; something followed him through the trees
  const n = prog(t, 0, D); north_('idusk', 'idusk', 0, 30, 170, -0.3, 0.5); firesOn(t); smokeAnim(t); look({ coat: false, pack: false, hat: false, duffel: false }); theoJacket(false);
  jacket.visible = true; jacket.userData.env.visible = false;
  const tx = STEP.x - 0.3, tz = STEP.z - 0.2; put(theo, NP.x + tx, LHY + 0.3, NP.z + tz, -Math.PI / 2 - 0.15); const glance = t > cs(4) + 1.0;
  pose(theo, { sit: true, armL: -1.2, armR: -1.2, headX: glance ? 0 : 0.4, headY: glance ? 0.9 : 0 }); face(theo, glance ? 'scared' : 'worried');
  putN(ruth, tx - 2.0, tz - 0.8, faceTo(tx - 2.0, tz - 0.8, tx, tz)); pose(ruth, { armR: -0.4 }); holdOn('rstick', -0.4); face(ruth, 'determined');
  putN(leo, tx - 2.2, tz + 1.2, faceTo(tx - 2.2, tz + 1.2, tx, tz)); putN(gus, tx - 3.0, tz + 1.6, faceTo(tx - 3.0, tz + 1.6, tx, tz)); [leo, gus].forEach(p => { pose(p, { armL: -0.2, armR: -0.2 }); face(p, 'worried'); });
  if (t < cs(1)) faceCam(theo, 1.0, 32, 0.2, 0.05);
  else if (t < cs(2)) camN(tx + 0.3, 2.0, tz + 2.8, tx - 3.5, 0.6, tz - 1.2, 46);                                                     // the doorstep, the three fires beyond
  else if (t < cs(3)) faceCam(theo, 0.9, 30, -0.2, 0.05);
  else if (t < cs(4)) faceCam(ruth, 0.95, 32, 0.15);
  else if (t < cs(4) + 2.4) faceCam(theo, 1.05, 34, -0.3, 0.05);
  else { const k = prog(t, cs(4) + 2.4, D); camN(tx - 0.2, 2.6, tz - 2.2, -6, 1.6, -13 + k, 30 - k * 4); }                          // the trees, very still
  return () => { vignette(0.4); caption(this_caps, t); };
};

S[10] = (t, D) => { // binoculars: the boy runs along the cliff edge; the tall man with the green lantern walks behind; the boy is gone; the man turns
  north_('idusk', 'idusk', 0.2, 30, 220, -0.3, 0.5); firesOn(t); smokeAnim(t); look({ coat: false, pack: false, hat: false, duffel: false, bin: t > 0.8 && t < cs(1) + 0.4 }); theoJacket(true);
  const rx = PT.x - 2.5, rz = 5.0; putN(ruth, rx, rz, 0.15); const binUp = t > 0.8 && t < cs(1) + 0.4;
  pose(ruth, binUp ? { armL: -2.1, armR: -2.1, armLz: 0.3, armRz: -0.3 } : (t > cs(1) ? { armR: -1.4 } : { armR: -0.4 })); face(ruth, t > 0.8 ? 'scared' : 'neutral');
  putN(leo, rx + 1.3, rz - 0.6, -0.4); pose(leo, t > cs(1) + 0.6 ? { armL: -2.1, armR: -2.1, armLz: 0.3, armRz: -0.3 } : { armL: -0.2, armR: -0.2 }); face(leo, 'worried');
  putN(gus, rx - 1.2, rz - 1.4, 0.3); putN(theo, rx + 2.4, rz - 2.0, -0.3); [gus, theo].forEach(p => { pose(p, { armL: -0.2, armR: -0.2 }); face(p, 'worried'); });
  // across the bay
  const run = prog(t, cs(2) - 0.5, cs(5) + 0.6); const bx = lerp(-7, CRACKX, run); const gone = t > cs(5) + 0.6; const drop = prog(t, cs(5) + 0.6, cs(5) + 1.0);
  put(boy, NP.x + bx, cliffY() - drop * 1.6, NP.z + CLZ + 0.9, Math.PI / 2); walkP(boy, t, gone ? 0 : 0.9, 12); boy.visible = drop < 1; boyGlow.intensity = 0.6;
  const kx = lerp(-21, CRACKX - 7.5, prog(t, cs(2), cs(6))); const turn = ease(prog(t, cs(6) + 0.6, cs(6) + 2.4));
  keeper.visible = true; put(keeper, NP.x + kx, cliffY(), NP.z + CLZ + 1.0, lerp(Math.PI / 2, Math.PI, turn)); walkP(keeper, t, turn > 0 ? 0 : 0.35, 2.6); KU.lanternLight.intensity = 1.6;
  const eye = nsW(rx + 0.6, NH(rx, rz) + 1.9, rz + 0.2);
  const look_ = (x, y = cliffY() + 1.0, fov = 6) => cam(eye.x, eye.y, eye.z, NP.x + x, y, NP.z + CLZ + 0.9, fov);
  if (t < cs(1)) { if (t < 0.9) faceCam(ruth, 1.4, 36, 0.3); else faceCam(ruth, 1.5, 38, 0.7, 0.1); }
  else if (t < cs(2)) camN(rx + 3.0, 1.5, rz + 1.0, rx + 0.6, 1.2, rz - 0.2, 40);
  else if (t < cs(3)) look_(bx + 0.4, cliffY() + 0.7, 5);                                                         // the boy running, barefoot and fast
  else if (t < cs(4)) { const k = ease(prog(t, cs(3), cs(3) + 1.6)); look_(lerp(bx - 4, kx, k), cliffY() + 1.4, 7); }             // back along the edge: the tall man
  else if (t < cs(5)) look_(kx + 0.3, cliffY() + 1.8, 4.2);                                                        // the lantern burning green
  else if (t < cs(6)) look_(CRACKX - 0.6, cliffY() + 0.5, 5);                                                      // into the crack, gone
  else look_(kx, cliffY() + 2.0, lerp(5.5, 3.2, ease(prog(t, cs(6), D))));                                          // he turns and looks straight at us
  return () => { vignette(0.35); if (t > cs(2)) binoMask(); caption(this_caps, t); };
};

S[11] = (t, D) => { // fog and cold rain; the fires hiss out one by one; the door shut and wedged; nobody slept
  look({ coat: false, pack: false, hat: false, duffel: false }); theoJacket(true);
  if (t < cs(2)) { north_('storm', 'night', prog(t, 0, cs(2)) * 0.6, 8, 70, -0.3, 0.9); setWisps(t * 1.5, NP.x, NP.z - 10); setRain(t, true, { x: NP.x + 7, z: NP.z - 1 });
    const ks = [0, 1, 2].map(i => 1 - ease(prog(t, cs(1) + 0.4 + i * 1.0, cs(1) + 0.9 + i * 1.0))); firesOn(t, ks); smokeAnim(t, ks);
    if (t < cs(1)) { const k = prog(t, 0, cs(1)); camN(-3 - k, 3.0, 7, LH.x - 2, 3.5, LH.z, 44); }
    else camN(1.6, 7.8, -1.0, 5.6, 0, -1.2, 44); }
  else { inside(true); const slam = ease(prog(t, cs(2) + 0.6, cs(2) + 1.0)); doorSlab.rotation.y = -1.3 * (1 - slam); shake = t > cs(2) + 1.0 && t < cs(2) + 1.3 ? 0.03 : 0;
    if (t < cs(3)) { INP.forEach(([p, x, z], i) => { const k = ease(prog(t, cs(2), cs(2) + 0.8)); putI(p, lerp(x * 0.5, x, k), lerp(1.6, z, k), faceTo(x, z, 0, R) + Math.PI * (1 - k)); walkP(p, t + i, k < 1 ? 0.5 : 0, 6); face(p, 'worried'); });
      camIn(0.4, 3.2, -0.6, 0, 0.6, R - 0.4, 50); }
    else { in4(true); INP.forEach(([p]) => face(p, 'worried')); const k = prog(t, cs(3), D); camIn(0.6, 2.2 - k * 0.3, 1.7 - k * 0.3, -0.95, 0.5, -1.4, 48); } }
  return () => { vignette(0.45); if (t > cs(3)) hud('NIGHT 2', t, cs(3) + 0.1, 70, TOPY - 10); caption(this_caps, t); };
};

S[12] = (t, D) => { // midnight: ticking; Theo's watch is silent; the ticking is outside the door; three knocks, green light under the door
  inside(true); look({ coat: false, pack: false, hat: false, duffel: false }); theoJacket(true); in4(true);
  const kn = knocks12(); const s = knock(t, kn); shake = s * 0.02; doorGlow(t, ease(prog(t, cs(3) + 0.4, cs(3) + 1.6)));
  INP.forEach(([p]) => face(p, t > cs(2) ? 'scared' : 'worried')); face(leo, t < cs(1) ? 'worried' : (t > cs(2) ? 'scared' : 'neutral'));
  if (t > cs(1) && t < cs(2)) pose(theo, { sit: true, armL: -1.9, armLz: -0.6, armR: -0.7, headX: 0.3 }); if (t > cs(2)) INP.forEach(([p]) => { p.userData.headG.rotation.set(0, 0, 0); });
  if (t < cs(1)) faceCam(leo, 0.9, 32, 0.25, 0.05);
  else if (t < cs(2)) { if (t < cs(1) + 1.3) faceCam(leo, 1.1, 34, -0.25); else faceCam(theo, 1.6, 40, 0.45, -0.1); }   // the silent watch
  else if (t < cs(3)) { const k = ease(prog(t, cs(2), cs(3))); camIn(0.1, 1.15, lerp(-0.9, 1.0, k), 0, 1.05, R, 42); }            // slow push in on the door
  else if (t < cs(3) + 2.3) { const k = prog(t, cs(3), cs(3) + 2.3); camIn(0.3, 0.22, 0.4 + k * 0.4, 0, 0.1, R, 52); }               // the knocks; green light spilling in
  else camIn(0.5, 1.3, 1.6, -0.95, 0.65, -1.5, 40);
  return () => { vignette(0.55); hud('12:00 AM', t, 0.2, 70, TOPY - 10); caption(this_caps, t); };
};

S[13] = (t, D) => { // footsteps circle the tower; a green glow walks back into the sea; Gus's hat, very slowly; nobody opens that door
  const out = t > cs(1) && t < cs(2);
  look({ coat: false, pack: false, hat: false, duffel: false }); theoJacket(true);
  if (out) { north_('inight', 'inight', 0, 10, 70, -0.3, 0.5); setWisps(t, NP.x, NP.z); const k = prog(t, cs(1), cs(2) + 1.0);
    const kz = lerp(shoreZ(-1) - 1.5, shoreZ(-1) + 5.5, k); const ky = Math.max(NH(-1, kz), -0.3) - Math.max(0, kz - shoreZ(-1) - 0.5) * 0.3;
    keeper.visible = true; put(keeper, NP.x - 1, ky, NP.z + kz, 0); walkP(keeper, t, 0.35, 2.6); KU.lanternLight.intensity = 6; keeper.visible = ky > -2.4;
    const eye = nsW(LH.x - 1.2, LHY + 5.0, LH.z + 1.5); cam(eye.x, eye.y, eye.z, NP.x - 1, -0.2, NP.z + shoreZ(-1) + 1.5, 22);
    return () => { slitMask(); vignette(0.4); caption(this_caps, t); }; }
  inside(true); in4(true); INP.forEach(([p]) => face(p, 'scared'));
  const hatK = ease(prog(t, cs(2) + 0.4, cs(3) - 0.2)); const on = t > cs(3) - 0.2;
  gus.userData.hat.visible = on; if (!on) { pose(gus, { sit: true, armR: lerp(-1.2, -3.0, hatK), armL: lerp(-0.7, -2.9, hatK), headX: 0.1 }); holdOn('hat', lerp(-1.2, -3.0, hatK)); }
  if (t > cs(3)) { pose(gus, { sit: true, armL: -0.7, armR: -0.7, headZ: 0.25 }); face(gus, 'determined'); face(leo, 'worried'); }
  if (t > cs(4)) { pose(ruth, { sit: true, armL: -0.7, armR: -0.7, headX: Math.max(0, Math.sin((t - cs(4)) * 5)) * 0.35 }); face(ruth, 'determined'); }
  INP.forEach(([p]) => { if (p !== gus || t > cs(3)) p.position.y = p.position.y; });
  if (t < cs(1)) { const a = t * 0.55 + 1.0; camIn(Math.cos(a) * 0.6, 1.7, Math.sin(a) * 0.6, Math.cos(a) * 3, 1.1, Math.sin(a) * 3, 54); }   // the camera follows the footsteps round the walls
  else if (t < cs(3)) faceCam(gus, 1.15, 34, 0.25, 0.05);
  else if (t < cs(4)) { const g = gus.position, r = ruth.position; camIn((g.x + r.x) / 2 - INT.x + 0.2, 1.25, (g.z + r.z) / 2 - INT.z + 2.0, (g.x + r.x) / 2 - INT.x - 0.4, 0.75, (g.z + r.z) / 2 - INT.z, 40); }
  else faceCam(ruth, 0.95, 32, -0.15, 0.05);
  return () => { vignette(0.5); caption(this_caps, t); };
};

S[14] = (t, D) => { // the dead radio crackles at the top of the stairs; its dial glows green; no batteries; "Good evening, Leo. Tomorrow is Thursday."
  inside(true); look({ coat: false, pack: false, hat: true, duffel: false }); theoJacket(true); roomLight.intensity = 0.9;
  const rk = ease(prog(t, 0.2, 1.2)); radioOn(t, rk); doorG.position.set(Math.cos(RTH) * 1.4, RY + 0.4, Math.sin(RTH) * 1.4); doorG.distance = 14; doorG.intensity = rk * 7;
  const climb = t > cs(2); const ci = climb ? lerp(16, 24, ease(prog(t, cs(2), cs(3)))) : 0;
  if (!climb) { in4(false); INP.forEach(([p]) => { pose(p, { armL: -0.2, armR: -0.2, headX: -0.55 }); face(p, 'scared'); p.rotation.y += 0.5; }); }
  else { const i = Math.floor(ci), f = ci % 1, a = stepPos(i), b = stepPos(Math.min(25, i + 1)); put(leo, lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f), a.ry); walkP(leo, t, ci < 24 ? 0.5 : 0, 5); face(leo, 'scared');
    if (ci >= 24) { const rw = radioW(); leo.rotation.y = Math.atan2(rw.x - leo.position.x, rw.z - leo.position.z); pose(leo, { armL: -0.2, armR: -0.2 }); }
    [[gus, -1.7, -0.9], [ruth, -0.6, -1.7], [theo, 0.4, -1.5]].forEach(([p, x, z]) => { putI(p, x, z, 0); pose(p, { headX: -0.6 }); face(p, 'scared'); }); }
  const rw = radioW(), bw = battW(), dw = dialW();
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camIn(0.15, 0.45 + k * 0.3, 0.1, rw.x - INT.x, rw.y - INT.y, rw.z - INT.z, 56); }             // low, up the spiral to the green glow
  else if (t < cs(2)) { if (t < cs(1) + 1.2) cam(dw.x - Math.cos(RTH) * 0.8, dw.y + 0.15, dw.z - Math.sin(RTH) * 0.8, dw.x, dw.y, dw.z, 34); else cam(bw.x - Math.cos(RTH) * 0.5, bw.y + 0.55, bw.z - Math.sin(RTH) * 0.5, bw.x, bw.y, bw.z, 34); }   // the dial; the empty battery box
  else if (t < cs(3)) camIn(0.0, 0.6, 0.0, leo.position.x - INT.x, leo.position.y - INT.y + 0.9, leo.position.z - INT.z, 54);
  else if (t < cs(4)) { if (t < cs(3) + 1.4) cam(dw.x - Math.cos(RTH) * 0.45, dw.y + 0.05, dw.z - Math.sin(RTH) * 0.45, dw.x, dw.y, dw.z, 30); else faceCam(leo, 0.9, 32, 0.2); }   // the needle twitching; Leo lit green
  else { const k = ease(prog(t, cs(4), D)); cam(lerp(dw.x - Math.cos(RTH) * 1.2, INT.x, k), lerp(dw.y + 0.2, INT.y + 1.2, k), lerp(dw.z - Math.sin(RTH) * 1.2, INT.z, k), rw.x, rw.y, rw.z, 40); }
  return () => { vignette(0.5); endCard(t, cs(4) + 0.2); if (t < cs(4) + 0.2) caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: DON'T OPEN IT: the four pressed to the wall, green light under the door
  inside(true); look({ pack: false, hat: false, duffel: false }); theoJacket(true); in4(false); doorGlow(1.0, 1.0); INP.forEach(([p]) => face(p, 'scared'));
  pose(leo, { armL: -0.4, armR: -0.4 }); pose(gus, { armL: -1.2, armR: -1.3 }); holdOn('hat', -1.3);
  doorG.distance = 10; doorG.intensity = 7;
  if (VERT) camIn(1.5, 0.9, 2.2, -1.2, 1.0, -1.3, 50); else camIn(1.7, 0.85, 2.3, -2.2, 1.0, -0.9, 50);
  return () => { vignette(0.5);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.25), H * (VERT ? 0.14 : 0.2)); g2.rotate(-0.04); strokeText("DON'T", 0, 0, fit("DON'T", VERT ? 130 : 130, VERT ? W * 0.9 : W * 0.5), '#fff', 'center', 0.14);
    strokeText('OPEN IT', 0, VERT ? 125 : 130, fit('OPEN IT', VERT ? 140 : 150, VERT ? W * 0.9 : W * 0.55), '#ff3b3b', 'center', 0.14); g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips: Leo and Gus wave from the beach by the fire
  island_('late', 'late', 0, 24, 130, 0.62, 0.7); fireOn(t + 3, 1, 1.2); look({ coat: false, wet: false, hat: true, duffel: false, pack: false });
  putG(leo, FIRE.x - 0.8, FIRE.z + 1.2, 0.3); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4 });
  putG(gus, FIRE.x + 0.9, FIRE.z + 1.4, -0.2); face(gus, 'happy'); pose(gus, { armL: -2.8 + Math.sin(t * 8 + 1) * 0.4 });
  camI(FIRE.x + 0.4, 1.8, FIRE.z + 6.5, FIRE.x, 1.4, FIRE.z, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};

let this_caps = [];
export let TIMING = [];
export async function init() {
  await document.fonts.load('40px "Lucky"');
  TIMING = await (await fetch(new URL('./timing.json', import.meta.url))).json();
  let acc = 0; TIMING.forEach(s => { s.t0 = acc; acc += s.duration; }); return acc;
}
const LIGHTS = [fireLight, boyGlow, moonL, firesL, seaGlowL, radioL, doorG, roomLight, dayDoorL];
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.visible = false; });
  Object.values(held).forEach(h => h.visible = false); bubbles.visible = false; bilge.visible = false; skiff.userData.hole.visible = false;
  [prints, doorPrint, duffelG, seaGlow, jacket, ...fires].forEach(o => o.visible = false); jacket.userData.env.visible = true; rail.visible = true; smoke.visible = false; underDoor.visible = false; gapLine.visible = false;
  PEOPLE.forEach(c => { face(c, 'neutral'); scene.add(c); c.rotation.set(0, 0, 0); pose(c, {}); }); scene.add(keeper); keeper.rotation.set(0, 0, 0); pose(keeper, {}); KU.lanternLight.intensity = 0;
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0; camera.up.set(0, 1, 0); tideEdge.rotation.set(0, 0, 0); duffel.position.set(1.3, 3.9, -0.2); duffel.rotation.set(0.2, 0, 0);
  doorSlab.position.set(0, 0, R + 0.05); doorSlab.rotation.set(0, 0, 0); radioHalo.visible = false; dialM.emissiveIntensity = 0; dialM.color.set(0x3a3a30); needle.rotation.z = 0;
  LIGHTS.forEach(l => l.intensity = 0); doorG.distance = 7;
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  LIGHTS.forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
