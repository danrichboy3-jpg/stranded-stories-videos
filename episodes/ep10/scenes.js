import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setRain, setWater,
  makeLeo, makePerson, makeGus, makeKeeper, makeFire, animFire, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 10 (Day 3 of 3): the ridge at low tide, three matches, the white house on the far hill, Gloria, the coast guard.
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
const HILL = { x: -5, z: -5 }, HTOP = 5.5, FH = { x: 14, z: -3 }, FHTOP = 3.2;
function IH(x, z) { // ground height at a block column
  x = Math.round(x); z = Math.round(z);
  const r = Math.hypot(x / 20, z / 14);
  if (r > 1.08) return -4;
  let h = r < 0.7 ? 1.4 + Math.sin(x * 0.7) * 0.15 + Math.cos(z * 0.9) * 0.15 : lerp(1.4, -0.7, (r - 0.7) / 0.38);
  const d = Math.hypot(x - HILL.x, z - HILL.z);
  if (d < 9) h = Math.max(h, 1.4 + HTOP * Math.min(1, (9 - d) / 6.0));   // ep10: a wider bald top (flat within 3)
  const df = Math.hypot(x - FH.x, z - FH.z); if (df < 6) h = Math.max(h, 1.4 + FHTOP * Math.min(1, (6 - df) / 3.5));   // the far hill (white house)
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
    if (rr > 0.68 || nearPath(x, z) || Math.hypot(x - HILL.x, z - HILL.z) < 5.6 || Math.hypot(x - FH.x, z - FH.z) < 4.2) continue; n++;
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

// =====================================================================
// EP10 SETS AND PROPS
// =====================================================================
const TOPG = gy(HILL.x, HILL.z);
const FP = { x: HILL.x + 0.7, z: HILL.z - 1.0 };                        // the hilltop fire
const HP = { leo: [-1.7, -2.3], ruth: [-0.6, -2.5], theo: [0.5, -2.4], gus: [1.7, -2.1] };   // the four on the hilltop, facing the sea (-z)
function hill4(turn = 0) { [[leo, 'leo'], [ruth, 'ruth'], [theo, 'theo'], [gus, 'gus']].forEach(([p, k]) => { const [dx, dz] = HP[k]; putG(p, HILL.x + dx, HILL.z + dz, Math.PI + turn); pose(p, { armL: -0.2, armR: -0.2 }); }); }
const hw = (k) => new THREE.Vector3(HILL.x + HP[k][0], TOPG, HILL.z + HP[k][1]);
// the concrete tank on the shoulder of the hill (from Day 1)
const tank = new THREE.Group(); isl.add(tank);
{ const conc = mat(0x9a9a94), conc2 = mat(0x8a8a84); const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); tank.add(b); return b; };
  add(3.2, 2.0, 2.6, 0, 1.0, 0, conc); add(3.3, 0.15, 2.7, 0, 2.05, 0, conc2); add(1.0, 0.12, 1.0, 0.6, 2.18, 0, conc2); }
const TANK = { x: HILL.x - 1.9, z: HILL.z + 1.7 }; tank.position.set(TANK.x, gy(TANK.x, TANK.z), TANK.z); tank.rotation.y = 0.5;
// a treeline on the landward side of the hill, where the boy stands
const B13 = { x: HILL.x - 6.2, z: HILL.z + 0.6 };
{ const r = rnd(44); const trunkM = mat(0x3b2a1e), lm = [mat(0x1d3a2a), mat(0x24452f), mat(0x18301f)];
  [[-7.6, -1.2], [-7.2, 2.4], [-8.4, 0.8], [-6.8, -2.8], [-8.8, -2.2], [-7.0, 4.0], [-9.4, 2.9]].forEach(([dx, dz], n) => { const x = HILL.x + dx, z = HILL.z + dz;
    const t = new THREE.Group(); const s = 0.95 + r() * 0.4; const tr = box(0.4, 1.4, 0.4, trunkM); tr.position.y = 0.7; t.add(tr);
    for (let k = 0; k < 3; k++) { const l = box(2.2 - k * 0.6, 0.9, 2.2 - k * 0.6, lm[(n + k) % 3]); l.position.y = 1.6 + k * 0.8; t.add(l); }
    t.scale.setScalar(s); t.position.set(x, gy(x, z), z); t.rotation.y = r() * 3; trees.add(t); }); }
// the white house on the far hill: two storeys, a long balcony facing our hill (-x), a smoking chimney, every window lit
const HY = gy(FH.x, FH.z);
const house = new THREE.Group(); isl.add(house); house.position.set(FH.x, HY, FH.z); house.rotation.y = -Math.PI / 2;
const winMs = [];
{ const wh = mat(0xf1f1ec), roofM = mat(0x3d434a), dk = mat(0x2a2e33); const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); house.add(b); return b; };
  add(5.2, 3.6, 3.0, 0, 1.8, 0, wh); add(5.6, 0.25, 3.4, 0, 3.7, 0, roofM);
  const r1 = add(5.6, 0.25, 2.0, 0, 4.15, 0.75, roofM); r1.rotation.x = 0.55; const r2 = add(5.6, 0.25, 2.0, 0, 4.15, -0.75, roofM); r2.rotation.x = -0.55;
  add(0.55, 1.5, 0.55, 1.7, 4.6, -0.6, mat(0x8a8a84));
  for (let row = 0; row < 2; row++) for (let c = 0; c < 4; c++) { const m = new THREE.MeshBasicMaterial({ color: 0xffd36b, fog: false }); winMs.push(m);
    if (row === 0 && c === 1) { add(0.7, 1.3, 0.05, -0.65, 0.65, 1.52, dk); continue; }
    add(0.62, 0.72, 0.05, -1.95 + c * 1.3, 1.0 + row * 1.75, 1.52, m); }
  add(5.6, 0.12, 1.1, 0, 1.95, 2.05, wh); add(5.6, 0.45, 0.07, 0, 2.25, 2.58, wh);
  for (let i = 0; i < 8; i++) add(0.08, 0.5, 0.08, -2.7 + i * 0.77, 2.25, 2.58, wh);
  add(0.12, 1.9, 0.12, -2.7, 0.95, 2.55, wh); add(0.12, 1.9, 0.12, 2.7, 0.95, 2.55, wh); }
function houseLights(n) { winMs.forEach((m, i) => m.color.set(i < n ? 0xffd36b : 0x15181c)); }
const chimW = () => { house.updateWorldMatrix(true, false); return new THREE.Vector3(1.7, 5.4, -0.6).applyMatrix4(house.matrixWorld); };
const hsmoke = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), new THREE.MeshBasicMaterial({ color: 0xc9ccd0, transparent: true, opacity: 0.45, depthWrite: false }), 60); hsmoke.castShadow = false; scene.add(hsmoke);
// smoke columns: 0-29 the chimney, 30-59 our hilltop fire
function smokeCol(i0, base, t, k, h = 7, drift = 1.4, size = 1) { const o = new THREE.Object3D(), r = rnd(i0 + 3);
  for (let i = i0; i < i0 + 30; i++) { const ph = (t * 0.22 + r()) % 1; o.position.set(base.x + ph * drift + Math.sin(ph * 5 + i) * 0.2, base.y + ph * h, base.z + ph * 0.4); o.scale.setScalar(k > 0.05 ? (0.4 + ph * 2.2) * size : 0); o.updateMatrix(); hsmoke.setMatrixAt(i, o.matrix); }
  hsmoke.instanceMatrix.needsUpdate = true; hsmoke.visible = true; }
function smokes(t, chim, fireK) { for (let i = 0; i < 60; i++) hsmoke.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); if (chim) smokeCol(0, chimW(), t, 1, 5, 1.2, 0.8); if (fireK > 0) smokeCol(30, new THREE.Vector3(FP.x, gy(FP.x, FP.z) + 0.7, FP.z), t, fireK, 9, 2.4, 0.7 + fireK * 0.5); }
// the hilltop fire (reuses the beach fire and its driftwood stack)
function hillFire(t, k) { fire.visible = true; fire.position.set(FP.x, gy(FP.x, FP.z), FP.z); animFire(fire, t, k); fire.userData.pl.intensity *= 0.6;
  fireLight.position.set(FP.x, gy(FP.x, FP.z) + 1.2, FP.z); fireLight.intensity = k * (9 + Math.sin(t * 13) * 1.2); }
// the grey patrol boat with an orange stripe (no words, crest or numbers); bow along local +x
const pboat = new THREE.Group(); scene.add(pboat);
const cabinWin = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
{ const grey = mat(0x8d969e), dk = mat(0x4a5259), or = mat(0xf76707), deck = mat(0x5f676e), wh = mat(0xdfe3e6); const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); pboat.add(b); return b; };
  add(10, 1.6, 3.4, 0, 0.5, 0, grey); const bw = add(2.4, 1.6, 2.4, 5.0, 0.5, 0, grey); bw.rotation.y = Math.PI / 4; bw.scale.z = 0.7;
  add(10.04, 0.3, 3.44, 0, 0.95, 0, or); add(9.8, 0.1, 3.2, -0.2, 1.32, 0, deck);
  for (let i = 0; i < 9; i++) [-1.62, 1.62].forEach(z => add(0.07, 0.85, 0.07, -4.6 + i * 1.05, 1.75, z, dk)); [-1.62, 1.62].forEach(z => add(8.6, 0.07, 0.07, -0.4, 2.17, z, dk));
  add(0.07, 0.85, 0.07, -4.9, 1.75, 0, dk); add(0.07, 0.07, 3.24, -4.9, 2.17, 0, dk);
  add(3.2, 1.8, 2.6, 1.6, 2.25, 0, wh); add(3.4, 0.15, 2.8, 1.6, 3.2, 0, dk);
  add(0.05, 0.6, 2.2, 3.22, 2.6, 0, cabinWin); [-1.31, 1.31].forEach(z => add(2.6, 0.5, 0.05, 1.6, 2.6, z, cabinWin)); add(0.05, 0.6, 1.6, -0.02, 2.6, 0, cabinWin);
  add(0.15, 2.2, 0.15, 1.2, 4.3, 0, dk); add(0.5, 0.4, 0.5, 2.7, 3.5, 0, dk);
  [-1.15, 1.15].forEach(z => add(3.4, 0.45, 0.6, -2.7, 1.6, z, dk)); }
const deckL = new THREE.PointLight(0xfff0d0, 0, 12, 1.0); pboat.add(deckL); deckL.position.set(-2.5, 3.6, 0);
const SLp = new THREE.Vector3(2.95, 3.5, 0);
const spot = new THREE.SpotLight(0xfff4d6, 0, 140, 0.11, 0.5, 0.6); scene.add(spot); scene.add(spot.target);
const beam = new THREE.Group(); scene.add(beam);
{ const g = new THREE.CylinderGeometry(0.12, 2.6, 1, 16, 1, true); g.translate(0, 0.5, 0); g.rotateX(Math.PI / 2);
  beam.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))); }
const spotHalo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0.9, fog: false })); scene.add(spotHalo);
function boatAt(x, z, ry, y = -0.35) { pboat.visible = true; pboat.position.set(x, y, z); pboat.rotation.set(0, ry, 0); }
function searchlight(target, k = 1, I = 60) { pboat.updateMatrixWorld(); const s = SLp.clone().applyMatrix4(pboat.matrixWorld);
  spot.position.copy(s); spot.target.position.copy(target); spot.intensity = k * I; beam.visible = k > 0; beam.position.copy(s); beam.lookAt(target); beam.scale.set(1, 1, s.distanceTo(target));
  spotHalo.visible = k > 0; spotHalo.position.copy(s); }
// the rock ridge from the lighthouse point to the island (north-shore coords: x from 20 to 46, sea both sides), and the island side beyond
const RZ = -1; const ridgeY = x => 0.05 + Math.sin(x * 1.3) * 0.08 + Math.sin(x * 0.37) * 0.06;
const ridge = new THREE.Group(); ns.add(ridge);
{ const cols = []; for (let x = 19; x <= 46; x++) for (let z = -2; z <= 0; z++) cols.push([x, z, ridgeY(x) - (z !== RZ ? 0.2 : 0)]);
  for (let x = 47; x <= 66; x++) for (let z = -13; z <= 11; z++) { const h = Math.min(2.4, (x - 46) * 0.28 + 0.15) - Math.abs(z) * 0.04; cols.push([x, z, Math.round(h * 4) / 4]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.5 }), cols.length); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(57);
  cols.forEach(([x, z, h], i) => { o.position.set(x, (h - 4) / 2, z); o.scale.set(1, h + 4, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (x <= 46) col.setHSL(r() < 0.3 ? 0.28 : 0.55, r() < 0.3 ? 0.35 : 0.08, 0.1 + r() * 0.04); else if (h > 1.2) col.setHSL(0.3, 0.22, 0.2 + r() * 0.04); else col.setHSL(0.6, 0.05, 0.14 + r() * 0.05);
    im.setColorAt(i, col); });
  ridge.add(im); }
const putR = (c, x, z, ry = 0, dy = 0) => put(c, NP.x + x, (x <= 46.5 ? ridgeY(x) + 0.05 : Math.min(2.4, (Math.round(x) - 46) * 0.28 + 0.15) - Math.abs(Math.round(z)) * 0.04) + dy, NP.z + z, ry);
// spray: a burst of white water
const spray = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: 0xf1f6f8, transparent: true, opacity: 0.85, depthWrite: false }), 90); spray.castShadow = false; scene.add(spray);
function sprayBursts(list, t) { const o = new THREE.Object3D(); let n = 0;
  list.forEach(([wx, wy, wz, t0, size = 1], j) => { const k = (t - t0) / 1.4; const r = rnd(11 + j);
    for (let i = 0; i < 30 && n < 90; i++, n++) { if (k < 0 || k > 1) { o.scale.setScalar(0); } else { const a = r() * 6.28, sp = (0.5 + r()) * size;
        o.position.set(wx + Math.cos(a) * sp * k * 2.2, wy + (3.5 + r() * 2) * size * k - 4.5 * k * k * size, wz + Math.sin(a) * sp * k * 2.2 + k * 1.5); o.scale.setScalar((1 - k) * (0.6 + r()) * size); }
      o.updateMatrix(); spray.setMatrixAt(n, o.matrix); } });
  for (; n < 90; n++) { o.scale.setScalar(0); o.updateMatrix(); spray.setMatrixAt(n, o.matrix); } spray.instanceMatrix.needsUpdate = true; spray.visible = true; }
// the rope (Steve): loops round each of the four, segments between them, and a coil
const ropeM = mat(0xb08d57);
const ropeSeg = Array.from({ length: 6 }, () => { const b = box(0.05, 0.05, 1, ropeM); b.castShadow = false; scene.add(b); return b; });
const waistW = p => { p.updateWorldMatrix(true, true); return new THREE.Vector3(0, 2.2, 0.3).applyMatrix4(p.userData.body.matrixWorld); };
function ropeLine(people, sag = 0.12) { const pts = people.map(waistW); ropeSeg.forEach(s => s.visible = false);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], s = ropeSeg[i - 1]; s.visible = true; s.position.copy(a).add(b).multiplyScalar(0.5); s.position.y -= sag; s.lookAt(b.x, b.y - sag * 0.5, b.z); s.scale.z = a.distanceTo(b) + 0.05; } }
const loops = [leo, gus, ruth, theo].map(p => { const b = box(2.14, 0.16, 1.14, ropeM); b.position.y = 2.25; p.userData.body.add(b); b.visible = false; return b; });
function loopsOn(v) { loops.forEach(l => l.visible = v); }
function makeCoil() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.32 - i * 0.02, 0.05, 5, 14), ropeM); r.rotation.x = Math.PI / 2; r.position.y = 0.05 + i * 0.09; r.castShadow = true; g.add(r); } return g; }
const coil = makeCoil(); scene.add(coil);
holdable(gus, 'coil', (() => { const c = makeCoil(); c.scale.setScalar(0.5); c.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(c); return g; })());
// matches: the plastic bag, and one match with a flame
{ const g = new THREE.Group(); const b = box(0.12, 0.02, 0.16, new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.45, roughness: 0.1 })); g.add(b);
  [-0.03, 0, 0.03].forEach(x => { const s = box(0.01, 0.012, 0.09, mat(0xd8c49a)); s.position.set(x, 0, 0); g.add(s); const h = box(0.016, 0.016, 0.02, mat(0xb3261e)); h.position.set(x, 0, 0.05); g.add(h); }); holdable(gus, 'bag', g); }
const matchFlame = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 0.035), new THREE.MeshBasicMaterial({ color: 0xffd25a }));
{ const g = new THREE.Group(); const s = box(0.012, 0.012, 0.11, mat(0xd8c49a)); g.add(s); const h = box(0.018, 0.018, 0.02, mat(0xb3261e)); h.position.z = 0.06; g.add(h); matchFlame.position.z = 0.09; g.add(matchFlame); holdable(gus, 'match', g, 2.78, 'armR'); }
const matchL = new THREE.PointLight(0xffb050, 0, 4, 1.5); scene.add(matchL);
function matchOn(k, t) { matchFlame.visible = k > 0.02; matchFlame.scale.setScalar(0.3 + k * (1 + Math.sin(t * 40) * 0.15)); if (k > 0.02) { matchFlame.updateWorldMatrix(true, false); matchL.position.setFromMatrixPosition(matchFlame.matrixWorld); } matchL.intensity = k * 2.5; }
// Gloria: the held flare's cap and tip; a second Gloria standing on the flat stone
const gl = held.gloria.children[0], glCap = gl.children[1];
const glTip = () => { gl.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0.42, 0).applyMatrix4(gl.matrixWorld); };
const gloriaStone = new THREE.Group(); scene.add(gloriaStone);
{ const st = box(1.3, 0.35, 1.0, mat(0x6b6f74)); st.position.y = 0.17; gloriaStone.add(st); const f = box(0.09 * 2.78, 0.5 * 2.78, 0.09 * 2.78, mat(0xff6a1a)); f.position.y = 0.35 + 0.7; gloriaStone.add(f);
  const c = box(0.1 * 2.78, 0.08 * 2.78, 0.1 * 2.78, mat(0x1a1a1a)); c.position.y = 0.35 + 1.5; gloriaStone.add(c);
  [[0.12, 0.6], [-0.1, 0.95]].forEach(([x, y]) => { const s = box(0.03, 0.18, 0.02, mat(0x7a3a10)); s.position.set(x, 0.35 + y, 0.13); gloriaStone.add(s); }); }
gloriaStone.scale.setScalar(0.36);
const STONE = { x: HILL.x + 1.4, z: HILL.z - 5.6 };
// small bare footprints circling the stone and leading into the trees (-x)
const bareM = new THREE.MeshStandardMaterial({ color: 0x1e1a14, roughness: 0.6, transparent: true, opacity: 0.9 });
const bare = new THREE.Group(); scene.add(bare);
{ const add = (x, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.24), bareM); p.rotation.set(-Math.PI / 2, 0, ry); p.position.set(x, gs(x, z) + 0.03, z); bare.add(p); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, r = 0.75 + (i % 2) * 0.1; add(STONE.x + Math.cos(a) * r, STONE.z + Math.sin(a) * r, -a); }
  for (let i = 0; i < 16; i++) { const x = STONE.x - 0.9 - i * 0.42, z = STONE.z + 0.3 + i * 0.22 + (i % 2) * 0.12; add(x, z, Math.PI / 2 - 0.45); } }
// the lit flare: red light, a white-hot core, red smoke
const flareL = new THREE.PointLight(0xff2a1a, 0, 30, 1.1); scene.add(flareL);
const flareCore = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xffe0d8, fog: false })); scene.add(flareCore);
const flareHalo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(flareHalo);
const fsmoke = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), new THREE.MeshBasicMaterial({ color: 0xe07a70, transparent: true, opacity: 0.45, depthWrite: false }), 40); fsmoke.castShadow = false; scene.add(fsmoke);
function flareOn(k, t, I = 12) { const p = glTip(); const fl = 0.85 + Math.sin(t * 37) * 0.1 + Math.sin(t * 23) * 0.06; flareL.position.copy(p); flareL.position.y += 0.3; flareL.intensity = k * I * fl;
  flareCore.visible = flareHalo.visible = fsmoke.visible = k > 0.02; if (k <= 0.02) return; flareCore.position.copy(p); flareCore.scale.setScalar(0.6 + k * 0.6 * fl); flareHalo.position.copy(p); flareHalo.scale.setScalar(k * (0.9 + fl * 0.5));
  const o = new THREE.Object3D(), r = rnd(17); for (let i = 0; i < 40; i++) { const ph = (t * 0.5 + r()) % 1; o.position.set(p.x + ph * 1.8 + Math.sin(ph * 6 + i) * 0.15, p.y + ph * 3.2, p.z + ph * 0.5); o.scale.setScalar(k * (0.3 + ph * 2.0)); o.updateMatrix(); fsmoke.setMatrixAt(i, o.matrix); }
  fsmoke.instanceMatrix.needsUpdate = true; }
// grey blankets (scenes 14-15)
const blanketM = mat(0x8c939a, { roughness: 0.9 });
const blankets = [leo, gus, ruth, theo].map(p => { const u = p.userData, g = new THREE.Group(); u.body.add(g);
  const sh = box(2.35, 2.3, 1.35, blanketM); sh.position.y = 3.0; g.add(sh); const hood = box(1.65, 1.0, 0.45, blanketM); hood.position.set(0, 4.35, -0.6); g.add(hood);
  const sl = [u.armL, u.armR].map(a => { const s = box(1.08, 1.6, 1.08, blanketM); s.position.y = -0.7; a.add(s); return s; }); g.userData.sl = sl; g.visible = false; sl.forEach(s => s.visible = false); return g; });
function blanketsOn(v) { blankets.forEach(b => { b.visible = v; b.userData.sl.forEach(s => s.visible = v); }); }
// the coast guard crewman (one-off) and the captain (hand only)
const crew = makePerson({ skin: 0x6b4428, shirt: 0xf76707, pants: 0x1d2b4a, shoes: 0x111111, hair: 0x2a2a2a, brows: 0x2a2a2a, beard: 0x9a9a9a, hat: 0x1d2b4a, hatBrim: 0.12, height: 1.02, width: 1.02, belt: null });
{ const cb = new THREE.Group(); const b = box(0.16, 0.012, 0.22, mat(0x6b4f35)); cb.add(b); const p = box(0.15, 0.01, 0.2, mat(0xdfe9f0)); p.position.y = 0.008; cb.add(p); holdable(crew, 'clip', cb); }
const capt = makePerson({ skin: 0xe0b08a, shirt: 0x1d2b4a, pants: 0x1d2b4a, shoes: 0x111111, hair: 0x6b6b6b, hat: 0x1d2b4a, hatBrim: 0.12, belt: null });
{ const e = new THREE.Group(); const p = box(0.16, 0.01, 0.1, mat(0xf3e9d2)); e.add(p); holdable(theo, 'tenv', e, 2.78 / 0.88); }
{ const tt = new THREE.Group(); const p = box(0.18, 0.006, 0.13, mat(0xf8f9fa)); tt.add(p); holdable(theo, 'tide', tt, 2.78 / 0.88); }
const BOATP = { x: -3, z: -50 };   // the boat on the night run home: bow away from the island, stern (local -x) facing +z
const bw_ = (x, y, z) => { pboat.updateMatrixWorld(); return new THREE.Vector3(x, y, z).applyMatrix4(pboat.matrixWorld); };
function putB(c, x, z, ry = 0, y = 1.37) { const p = bw_(x, y, z); put(c, p.x, p.y, p.z, ry + pboat.rotation.y); }
function camB(px, py, pz, tx, ty, tz, fov = 45) { const a = bw_(px, py, pz), b = bw_(tx, ty, tz); cam(a.x, a.y, a.z, b.x, b.y, b.z, fov); }
function boatNight() { setSky('inight'); fogR(40, 260); water.visible = true; setWater(T_, -0.3, 0.6); isl.visible = true; boatAt(BOATP.x, BOATP.z, Math.PI / 2); deckL.intensity = 6; cabinWin.color.set(0xffe8a3); }
const EXTRA = [pboat, beam, spotHalo, coil, gloriaStone, bare, hsmoke, spray, flareCore, flareHalo, fsmoke, crew, capt, ...ropeSeg];

// ---------- ep10 overlays ----------
function paper(k, rot, draw, o = {}) { if (k <= 0) return; const wf = o.w ? (VERT ? o.w : o.w * 0.8) : (VERT ? 0.86 : 0.42), asp = o.a ?? 0.66;
  g2.save(); g2.globalAlpha = k; const pw = W * wf, ph = pw * asp, x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.5) - ph / 2, u = pw / 100;
  g2.translate(W / 2, y + ph / 2); g2.rotate(rot); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
  g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph); g2.fillStyle = o.bg || '#efe8d4'; g2.fillRect(x, y, pw, ph);
  if (o.lined) { g2.strokeStyle = 'rgba(80,120,190,0.35)'; g2.lineWidth = 0.3 * u; for (let i = 1; i < 9; i++) { g2.beginPath(); g2.moveTo(x, y + i * ph / 9); g2.lineTo(x + pw, y + i * ph / 9); g2.stroke(); }
    g2.strokeStyle = 'rgba(200,60,60,0.5)'; g2.beginPath(); g2.moveTo(x + 12 * u, y); g2.lineTo(x + 12 * u, y + ph); g2.stroke(); }
  draw(x, y, pw, ph, u); g2.restore(); }
const hand = u => `italic ${u}px Georgia, "Times New Roman", serif`;
function tideCard(k, t) { paper(k, -0.03, (x, y, pw, ph, u) => { g2.fillStyle = '#222'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = `bold ${6 * u}px Arial, sans-serif`; g2.fillText('TIDES', x + pw / 2, y + 9 * u);
  const rows = [['06:10', '1.8'], ['12:00', '0.1'], ['18:20', '1.9'], ['00:40', '0.3']]; g2.font = `${6.5 * u}px "Courier New", monospace`;
  rows.forEach(([a, b], i) => { g2.fillText(a, x + pw * 0.33, y + (22 + i * 11) * u); g2.fillText(b, x + pw * 0.68, y + (22 + i * 11) * u); });
  if (t > 0.6) { g2.strokeStyle = '#e03131'; g2.lineWidth = 1.1 * u; g2.beginPath(); g2.ellipse(x + pw * 0.33, y + 33 * u, 14 * u, 5.5 * u, 0, 0, 7 * clamp((t - 0.6) / 0.6)); g2.stroke(); } }, { bg: '#f8f9fa', a: 0.62 }); }
function logCard(k, t, mode) { paper(k, -0.03, (x, y, pw, ph, u) => { g2.fillStyle = '#3a3a3a'; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.font = hand(6.2 * u);
  if (mode === 'useless') { g2.fillText('THEO: USELESS', x + 16 * u, y + 2.5 * ph / 9);
    if (t > 0.5) { g2.strokeStyle = '#3a3a3a'; g2.lineWidth = 0.9 * u; const w = g2.measureText('THEO: USELESS').width; g2.beginPath(); g2.moveTo(x + 15 * u, y + 2.5 * ph / 9); g2.lineTo(x + 15 * u + w * clamp((t - 0.5) / 0.4), y + 2.5 * ph / 9); g2.stroke(); }
    const s = 'SLIGHTLY LESS USELESS'; const n = Math.floor(clamp((t - 1.0) / 1.4) * s.length); g2.fillStyle = '#1c4fa0'; g2.fillText(s.slice(0, n), x + 16 * u, y + 4.5 * ph / 9); }
  else if (mode === 'far') { ['Night 1 - light - FAR HILL', 'Night 2 - light - FAR HILL', 'Night 3 - light - FAR HILL', 'Night 4 - light - FAR HILL'].forEach((l, i) => g2.fillText(l, x + 15 * u, y + (i + 1.5) * ph / 9));
    if (t > 0.9) { g2.strokeStyle = '#e03131'; g2.lineWidth = 0.9 * u; g2.beginPath(); g2.ellipse(x + 74 * u, y + 3.0 * ph / 9, 17 * u, 30 * u, 0, 0, 7 * clamp((t - 0.9) / 0.6)); g2.stroke(); } }
  else { g2.font = hand(8 * u); const s = 'GLORIA SHONE.'; const n = Math.floor(clamp(t / 1.2) * s.length); g2.fillText(s.slice(0, n), x + 18 * u, y + 3.5 * ph / 9); } }, { lined: true }); }
function chartCard(k, t) { paper(k, 0.02, (x, y, pw, ph, u) => { g2.fillStyle = '#cfe6f2'; g2.fillRect(x + 3 * u, y + 3 * u, pw - 6 * u, ph - 6 * u);
  g2.strokeStyle = 'rgba(40,80,120,0.35)'; g2.lineWidth = 0.3 * u; for (let i = 1; i < 10; i++) { g2.beginPath(); g2.moveTo(x + i * pw / 10, y + 3 * u); g2.lineTo(x + i * pw / 10, y + ph - 3 * u); g2.stroke(); } for (let i = 1; i < 7; i++) { g2.beginPath(); g2.moveTo(x + 3 * u, y + i * ph / 7); g2.lineTo(x + pw - 3 * u, y + i * ph / 7); g2.stroke(); }
  g2.fillStyle = 'rgba(30,60,100,0.7)'; g2.font = `${3.6 * u}px Arial`; g2.textAlign = 'center'; const r = rnd(5); for (let i = 0; i < 26; i++) g2.fillText(String(40 + Math.floor(r() * 160)), x + (8 + r() * 84) * u, y + (8 + r() * 50) * u);
  g2.strokeStyle = 'rgba(40,80,120,0.6)'; g2.lineWidth = 0.4 * u; const cx = x + 86 * u, cy = y + 14 * u; g2.beginPath(); g2.arc(cx, cy, 7 * u, 0, 7); g2.stroke(); g2.beginPath(); g2.moveTo(cx, cy - 9 * u); g2.lineTo(cx, cy + 9 * u); g2.moveTo(cx - 9 * u, cy); g2.lineTo(cx + 9 * u, cy); g2.stroke();
  if (t > 0.5) { g2.strokeStyle = '#e03131'; g2.lineWidth = 0.8 * u; g2.setLineDash([2 * u, 1.5 * u]); g2.beginPath(); g2.arc(x + pw * 0.45, y + ph * 0.5, 10 * u * clamp((t - 0.5) / 0.4 + 0.2), 0, 7); g2.stroke(); g2.setLineDash([]);
    g2.fillStyle = '#e03131'; g2.font = `bold ${4.5 * u}px Arial`; g2.fillText('?', x + pw * 0.45, y + ph * 0.5); } }, { bg: '#f1f3f5', a: 0.62 }); }
function photoCard(k, t) { paper(k, -0.04, (x, y, pw, ph, u) => { const ix = x + 4 * u, iy = y + 4 * u, iw = pw - 8 * u, ih = ph - 8 * u;
  const gr = g2.createLinearGradient(0, iy, 0, iy + ih); gr.addColorStop(0, '#8fa9c4'); gr.addColorStop(1, '#dfe7ee'); g2.fillStyle = gr; g2.fillRect(ix, iy, iw, ih);
  g2.fillStyle = '#6c7a89'; g2.beginPath(); g2.moveTo(ix, iy + ih); g2.lineTo(ix + iw * 0.25, iy + ih * 0.25); g2.lineTo(ix + iw * 0.5, iy + ih * 0.62); g2.lineTo(ix + iw * 0.72, iy + ih * 0.12); g2.lineTo(ix + iw, iy + ih * 0.55); g2.lineTo(ix + iw, iy + ih); g2.closePath(); g2.fill();
  g2.fillStyle = '#f8f9fa'; [[0.25, 0.25], [0.72, 0.12]].forEach(([a, b]) => { g2.beginPath(); g2.moveTo(ix + iw * (a - 0.09), iy + ih * (b + 0.17)); g2.lineTo(ix + iw * a, iy + ih * b); g2.lineTo(ix + iw * (a + 0.09), iy + ih * (b + 0.17)); g2.closePath(); g2.fill(); });
  g2.fillStyle = '#f1f3f5'; g2.fillRect(ix, iy + ih * 0.82, iw, ih * 0.18);
  const sx = ix + iw * 0.6, sy = iy + ih * 0.46; g2.fillStyle = '#495057'; g2.fillRect(sx, sy, iw * 0.16, ih * 0.12); g2.fillStyle = '#343a40'; g2.beginPath(); g2.moveTo(sx - 2 * u, sy); g2.lineTo(sx + iw * 0.08, sy - ih * 0.07); g2.lineTo(sx + iw * 0.16 + 2 * u, sy); g2.closePath(); g2.fill();
  g2.fillStyle = '#ffd36b'; [0.2, 0.5, 0.8].forEach(f => g2.fillRect(sx + iw * 0.16 * f - 1.2 * u, sy + ih * 0.04, 2.4 * u, 2.4 * u));
  g2.strokeStyle = '#495057'; g2.lineWidth = 0.8 * u; g2.beginPath(); g2.moveTo(sx + iw * 0.16, sy + ih * 0.02); g2.lineTo(ix + iw * 0.98, iy + ih * 0.3); g2.stroke(); }, { bg: '#ffffff', a: 0.7, w: VERT ? 0.8 : 0.5 }); }
function noteCard(k, t) { paper(k, 0.02, (x, y, pw, ph, u) => { g2.strokeStyle = 'rgba(160,140,100,0.5)'; g2.lineWidth = 0.4 * u; g2.strokeRect(x + 3 * u, y + 3 * u, pw - 6 * u, ph - 6 * u);
  const L = ['You came for him, Leo.', 'Next time, come alone.']; const shown = Math.floor(clamp(t / 2.4) * 44); g2.fillStyle = '#1b2a3a'; g2.font = hand(8 * u); g2.textAlign = 'center'; g2.textBaseline = 'middle';
  let c = 0; L.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown - c)); c += l.length; g2.fillText(s, x + pw / 2 - (g2.measureText(l).width - g2.measureText(s).width) / 2, y + ph * (0.38 + i * 0.26)); }); }, { bg: '#f5ecd7', a: 0.5 }); }
function ruleCard10(t, t0, t1) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const w = W * 0.92, h = VERT ? 300 : 165; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('RULE #10', W / 2, y - h * 0.3, fit('RULE #10', 60, w * 0.9), '#ffd43b', 'center', 0.12);
  const L = VERT ? ['SAVE YOUR FLARE UNTIL', 'RESCUERS CAN', 'SEE OR HEAR YOU'] : ['SAVE YOUR FLARE UNTIL RESCUERS', 'CAN SEE OR HEAR YOU'];
  L.forEach((l, i) => strokeText(l, W / 2, y + (VERT ? -10 : 8) + i * (VERT ? 54 : 48), fit(l, VERT ? 48 : 42, w * 0.9), '#fff', 'center', 0.12));
  g2.restore(); }
function endCard10(t, t0) { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.35)); g2.save(); g2.translate(W / 2, H * 0.28); g2.scale(k, k);
  g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -70, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, -16, 58, '#fff', 'center', 0.1);
  strokeText('FOR THE 9TH TIME', 0, 80, fit('FOR THE 9TH TIME', 64, W * 0.86), '#ffd43b', 'center'); g2.restore(); }
function hudStack(t, items) { items.forEach(([txt, t0, t1, y, size, color]) => { if (t >= t0 && t < t1) hud(txt, t, t0, W / 2, y, size, color, 'center'); }); }

// =====================================================================
// SCENES
// =====================================================================
// a camera in front of person p (along their facing), looking at a point (a prop in their hands)
function frontCam(p, tg, d = 0.9, side = 0.3, up = 0.2, fov = 32) { const ry = p.rotation.y; cam(tg.x + Math.sin(ry) * d + Math.cos(ry) * side, tg.y + up, tg.z + Math.cos(ry) * d - Math.sin(ry) * side, tg.x, tg.y, tg.z, fov); }
// a camera behind person p, over their shoulder, looking at a world point
function behindCam(p, tg, back = 2.0, side = 0.7, up = 2.1, fov = 30) { const dx = tg.x - p.position.x, dz = tg.z - p.position.z, L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L;
  cam(p.position.x - fx * back - fz * side, p.position.y + up, p.position.z - fz * back + fx * side, tg.x, tg.y, tg.z, fov); }
function top_(preset, b = preset, k = 0, rough = 0.7) { island_(preset, b, k, 30, 220, -0.3, rough); }
const shoreT = (k) => new THREE.Vector3(lerp(-14, 10, k), 0.6, lerp(-15.5, -17, k));

S[1] = (t, D) => { // hook: the boat turning away at dusk, its light sliding off the shore; the four waving; Gloria dripping in Gus's shaking hand
  top_('idusk'); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true); hill4(); hillFire(t, 0.3); smokes(t, false, 0.5);
  [leo, ruth, theo].forEach((p, i) => { pose(p, { armL: -2.6 + Math.sin(t * 7 + i) * 0.5, armR: -2.6 + Math.sin(t * 7 + i + 1.6) * 0.5, headX: -0.1 }); face(p, 'scared'); });
  pose(gus, { armR: -1.45 + Math.sin(t * 31) * 0.06, armL: -0.3 }); holdOn('gloria', -1.45 + Math.sin(t * 31) * 0.06); face(gus, 'worried');
  const k = prog(t, 0, D); boatAt(lerp(-4, 16, k), lerp(-36, -44, k), 0.25 + k * 0.35); searchlight(shoreT(clamp(k * 1.4)), 1);
  const g = hw('gus');
  if (t < cs(1)) { const kk = prog(t, 0, cs(1)); cam(g.x + 0.75, g.y + 2.05, g.z + 1.2, pboat.position.x - 3 + kk * 2, 0.6, pboat.position.z, 34); }          // over Gus's shoulder: the light moving away
  else if (t < cs(2)) { const kk = prog(t, cs(1), cs(2)); cam(HILL.x + 9 - kk * 2, TOPG - 1.2, HILL.z - 17, HILL.x, TOPG + 1.0, HILL.z - 2.2, 32); }     // four tiny figures on the bare hill
  else { const p = glTip(); const kk = prog(t, cs(2), D); cam(p.x + 0.55 - kk * 0.15, p.y + 0.15, p.z - 0.85 + kk * 0.2, p.x, p.y - 0.1, p.z, 30); }          // Gloria dripping, his hand shaking
  return () => { vignette(0.45); hud('DAY 3', t, 0.15, VERT ? W / 2 : 70, TOPY - 10, 70, '#ffd43b', VERT ? 'center' : 'left'); caption(this_caps, t); };
};

S[2] = (t, D) => { // recap: the island in fog; the boot prints; Theo's envelope; the radio glowing; Leo at the slit window at dawn; THURSDAY
  look({ coat: false, pack: false, hat: true, duffel: false }); theoJacket(true);
  if (t < cs(1)) { island_('fog', 'fog', 0, 30, 160, -0.3, 0.7); setWisps(t, 0, 10); const k = prog(t, 0, cs(1)); cam(34 - k * 6, 9, 52 - k * 4, 0, 2.5, 0, 38); }
  else if (t < cs(2)) { north_('fog', 'fog', 0, 7, 62, -0.3, 0.5); setWisps(t, NP.x, NP.z - 10); prints.visible = true; const k = prog(t, cs(1), cs(2)); camNLerp([-18.8, 1.2, -2.0, -20, 0, 0.5, 42], [-18.6, 1.0, 1.6, -20.2, -0.2, 3.8, 40], k); }
  else if (t < cs(3)) { north_('late', 'late', 0, 30, 170, -0.3, 0.5); jacket.visible = true; jacket.userData.env.visible = true; const rp = rail.position; const jw = nsW(rp.x - 0.24, rp.y + 0.95, rp.z + 0.85);
    const k = prog(t, cs(2), cs(3)); cam(jw.x - 0.85 + k * 0.25, jw.y + 0.2, jw.z - 0.55, jw.x, jw.y, jw.z, 34); }
  else if (t < cs(4)) { inside(true); radioOn(t, 1); const dw = dialW(); const k = prog(t, cs(3), cs(4)); cam(dw.x - Math.cos(RTH) * (0.9 - k * 0.3), dw.y + 0.15, dw.z - Math.sin(RTH) * (0.9 - k * 0.3), dw.x, dw.y, dw.z, 34); }
  else { inside(false); slitPl.userData.m.color.set(0xffd2a0); dayDoorL.intensity = 1.2; roomLight.intensity = 1.6; const th = thetaK(5); const lx = Math.cos(th) * (R - 0.75), lz = Math.sin(th) * (R - 0.75);
    putI(leo, lx, lz, Math.atan2(Math.cos(th), Math.sin(th))); pose(leo, { armL: -0.2, armR: -0.2 }); face(leo, t > cs(5) ? 'determined' : 'worried'); roomLight.position.set(lx * 0.6, 2.4, lz * 0.6);
    if (t < cs(5)) camIn(lx * 0.25 + 1.0, 1.5, lz * 0.25 + 0.6, lx, 1.35, lz, 40); else { leo.rotation.y += Math.PI; faceCam(leo, 0.95, 32, 0.2); } }
  return () => { vignette(0.4); if (t > cs(1) && t < cs(4)) flashback(0.6); if (t > cs(1) && t < cs(2) + 0.4) { hud('YESTERDAY', t, cs(1) + 0.05, W / 2, TOPY - 10, 62, '#ffd43b', 'center'); }
    if (t > cs(2) + 0.4 && t < cs(3)) { g2.fillStyle = 'rgba(0,0,0,0.3)'; g2.fillRect(0, 0, W, H); paperCard(ease(prog(t, cs(2) + 0.4, cs(2) + 0.7)), t - cs(2), 'env'); }
    if (t > cs(4)) hud('THURSDAY', t, cs(4) + 0.6, W / 2, TOPY - 10, 76, '#ffd43b', 'center'); caption(this_caps, t); };
};

S[3] = (t, D) => { // storm: the door rattling; the radio an empty box; the path under white water; Leo's tired face; the goal
  look({ pack: false, hat: true, duffel: false }); theoJacket(true);
  const surf = t > cs(2) && t < cs(3) || t > cs(4);
  if (!surf) { inside(false); slitPl.userData.m.color.set(0x8796a5); dayDoorL.intensity = 1.6; roomLight.intensity = 1.8; in4(false); INP.forEach(([p]) => face(p, 'worried'));
    const rat = Math.sin(t * 23) * 0.5 + Math.sin(t * 37) * 0.5; doorSlab.rotation.z = rat * 0.012; doorSlab.position.z = R + 0.05 - Math.abs(rat) * 0.03;
    if (t < cs(1)) { if (t < 2.0) camIn(0.7, 1.1, 1.2, 0, 1.1, R, 40); else camIn(-0.4, 1.4, 0.4, 0.2, 1.0, R, 50); }
    else if (t < cs(2)) { const bw = battW(); cam(bw.x - Math.cos(RTH) * 0.5, bw.y + 0.55, bw.z - Math.sin(RTH) * 0.5, bw.x, bw.y, bw.z, 34); }
    else { face(leo, 'worried'); pose(leo, { armL: -0.2, armR: -0.2, headX: 0.15 }); if (t < cs(3) + 2.2) faceCam(leo, 0.95, 32, -0.2); else faceCam(leo, 1.25, 36, 0.3); } }
  else { north_('storm', 'storm', 0, 12, 110, 0.65, 1.3); setRain(t, true, { x: NP.x + 30, z: NP.z - 1 });
    const bursts = []; for (let i = 0; i < 4; i++) { const ph = (t * 0.45 + i * 0.27) % 1, x = 22 + i * 6 + (i % 2) * 2; bursts.push([NP.x + x, 0.5, NP.z + RZ, t - ph / 0.45 * 0 - ph * 1.4, 1.1]); } sprayBursts(bursts, t);
    if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); camN(16.5, 3.0 + k * 0.4, -2.6, 34, 0.4, RZ, 46); }                                        // from the doorstep: the path under breaking water
    else { const k = prog(t, cs(4), D); camN(18 - k, 4.5, -5, 56, 2.0, 0, 40); } }                                                                // the island beyond, the goal
  return () => { vignette(0.4); if (t > cs(4)) { hud('GOAL:', t, cs(4) + 0.3, W / 2, TOPY - 10, 60, '#ffd43b', 'center'); hud('HIGH HILL BEFORE DARK', t, cs(4) + 0.5, W / 2, TOPY + (VERT ? 66 : 56), 54, '#fff', 'center'); }
    caption(this_caps, t); };
};

S[4] = (t, D) => { // the tide table; Ruth arms crossed; Theo looks at the floor, then up
  inside(false); slitPl.userData.m.color.set(0x8796a5); dayDoorL.intensity = 1.6; roomLight.intensity = 1.8; look({ pack: false, hat: true, duffel: false }); theoJacket(true); in4(false);
  const tx = 0.3, tz = -0.9; putI(theo, tx, tz, faceTo(tx, tz, -1.2, -1.5)); const rx = -0.95, rz = -1.6; putI(ruth, rx, rz, faceTo(rx, rz, tx, tz));
  pose(theo, { armR: -1.3, armL: -1.3, headX: t > cs(3) && t < cs(4) ? 0.45 : 0.1 }); holdOn('tide', -1.3); face(theo, t > cs(4) ? 'determined' : 'worried');
  pose(ruth, { armL: -1.4, armR: -1.4, armLz: 0.75, armRz: -0.75 }); face(ruth, 'determined'); face(leo, 'neutral'); face(gus, 'neutral');
  if (t < cs(1)) camIn(1.4, 1.5, 1.8, -0.6, 0.9, -1.3, 46);
  else if (t < cs(2)) faceCam(theo, 1.0, 32, 0.2);
  else if (t < cs(3)) faceCam(theo, 1.5, 40, -0.4, 0.1);
  else if (t < cs(4)) { if (t < cs(3) + 1.6) faceCam(ruth, 1.0, 32, 0.2); else camIn(1.2, 1.4, 1.6, -0.4, 0.9, -1.3, 42); }
  else faceCam(theo, 0.9, 30, -0.15);
  return () => { vignette(0.35); if (t > cs(2) && t < cs(3)) { g2.fillStyle = 'rgba(0,0,0,0.3)'; g2.fillRect(0, 0, W, H); tideCard(ease(prog(t, cs(2), cs(2) + 0.3)), t - cs(2)); }
    hudStack(t, [['LOW TIDE 12:00', cs(1) + 0.6, cs(2), TOPY - 10, 62, '#ffd43b'], ['15 MIN', cs(2) + 0.4, cs(3), TOPY - 10, 70, '#ffd43b']]); caption(this_caps, t); };
};

S[5] = (t, D) => { // Steve: the rope under the stairs, the knots, the loops; noon, the sea pulls back from the ridge
  look({ pack: true, hat: true, duffel: false }); theoJacket(true);
  if (t < cs(2)) { inside(false); slitPl.userData.m.color.set(0xb9c4ce); dayDoorL.intensity = 2.2; roomLight.intensity = 2.2;
    const st = stepPos(1); const cxI = st.x - INT.x - 0.4, czI = st.z - INT.z + 0.3;
    if (t < cs(1)) { const k = ease(prog(t, 0.2, cs(1) - 0.3)); in4(false); putI(gus, lerp(cxI + 0.7, cxI + 1.5, k), lerp(czI - 0.4, czI - 1.0, k), faceTo(cxI, czI, cxI + 1.5, czI - 1.0) + Math.PI); pose(gus, { lean: 0.5 * (1 - k), armL: -1.2, armR: -1.2 });
      coil.visible = true; const cw = held.coil; coil.position.set(INT.x + lerp(cxI, cxI + 1.0, k), 0.02, INT.z + lerp(czI, czI - 0.6, k)); face(gus, 'happy');
      if (t < cs(1) * 0.5) camIn(cxI - 1.6, 0.9, czI + 1.4, cxI + 0.3, 0.5, czI - 0.2, 44); else faceCam(gus, 1.2, 34, 0.3); }
    else { in4(false); loopsOn(t > cs(1) + 1.5); [leo, ruth, theo].forEach(p => face(p, 'neutral')); const g = gus.position;
      pose(gus, { armL: -1.3, armR: -1.3 }); holdOn('coil', -1.3); face(gus, 'determined'); ropeLine([gus, leo, ruth, theo], 0.25);
      if (t < cs(1) + 1.6) { gus.userData.armR.updateWorldMatrix(true, false); const hp = held.coil.getWorldPosition(new THREE.Vector3()); cam(hp.x + 0.5, hp.y + 0.35, hp.z + 0.9, hp.x, hp.y, hp.z, 32); }   // the big hands tying a knot
      else camIn(1.4, 1.5, 1.8, -0.9, 0.7, -1.4, 46); } }
  else { north_('storm', 'late', prog(t, cs(2), D) * 0.6, 20, 150, lerp(0.6, -0.45, ease(prog(t, cs(2) + 0.6, D - 0.4))), 0.8); loopsOn(true);
    const k = prog(t, cs(2), D); camN(17.5 + k, 2.6, -4.5, 32, 0.0, RZ, 44); }                                                                  // the black ridge surfacing out of the foam
  return () => { vignette(0.35); if (t > cs(2)) hud('12:00', t, cs(2) + 0.3, W / 2, TOPY - 10, 76, '#ffd43b', 'center'); caption(this_caps, t); };
};

// the four on the ridge, roped (Gus leads at +x)
const RIDGE4 = [[gus, 0], [leo, 1.9], [ruth, 3.7], [theo, 5.5]];
S[6] = (t, D) => { // the crossing: a wave takes Ruth off her feet; Theo drops flat and grabs her; Gus hauls them up; the ridge goes under behind them
  const lvl = t < cs(4) ? -0.45 : lerp(-0.45, 0.6, ease(prog(t, cs(4) + 1.0, D)));
  north_('storm', 'late', 0.55, 20, 160, lvl, 0.9); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true); loopsOn(true);
  const hit = cs(1) + 1.2, safe = cs(4) + 0.2;
  const lead = t < safe ? lerp(24, 36.5, ease(prog(t, 0, hit))) : lerp(36.5, 49.5, ease(prog(t, safe, safe + 2.2)));
  RIDGE4.forEach(([p, d]) => { putR(p, lead - d * (t > safe ? 0.9 : 1), RZ + 0.05, Math.PI / 2); walkP(p, t + d, t < hit || t > safe ? 0.55 : 0, 5); face(p, t > hit ? 'scared' : 'determined'); });
  const fall = ease(prog(t, hit, hit + 0.5)), back = ease(prog(t, cs(3) + 0.3, cs(4) - 0.2));
  if (t > hit && t < safe) { const rx = lead - 3.7; putR(ruth, rx, RZ + 0.05 + lerp(0, 1.0, fall) * (1 - back), Math.PI / 2, -0.25 * fall * (1 - back));
    if (back < 1) { pose(ruth, { lie: true, armL: -2.6, armR: -2.6 }); ruth.rotation.set(0, Math.PI, 0); } face(ruth, 'scared');
    if (t > cs(2)) { putR(theo, rx + 0.0, RZ - 0.25 + 0.0 * back, Math.PI, 0); if (back < 0.7) { pose(theo, { lie: true, armL: -2.8, armR: -2.8 }); theo.rotation.set(0, 0, 0); theo.position.z = NP.z + RZ - 1.1; } face(theo, 'determined'); }
    if (t > cs(3)) { pose(gus, { lean: -0.35, armL: -1.4, armR: -1.4 }); face(gus, 'determined'); gus.rotation.y = -Math.PI / 2; } }
  ropeLine(RIDGE4.map(r => r[0]), 0.15);
  sprayBursts([[NP.x + lead - 3.7, 0.3, NP.z + RZ - 1.0, hit - 0.25, 1.4], [NP.x + lead - 1.2, 0.2, NP.z + RZ - 1.2, hit + 0.1, 0.9], [NP.x + 30, 0.2, NP.z + RZ - 1.0, cs(4) + 1.2, 1.0], [NP.x + 38, 0.2, NP.z + RZ - 1.0, cs(4) + 1.8, 1.0]], t);
  shake = t > hit && t < hit + 0.5 ? 0.04 : 0;
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camN(lead - 3.5, 1.6, RZ - 7 + k, lead - 2.5, 0.8, RZ, 44); }                                   // side tracking shot of the line on the ridge
  else if (t < hit + 0.6) camN(lead - 6.5, 1.3, RZ - 4.5, lead - 3.0, 0.5, RZ, 44);                                                           // the wave hits
  else if (t < cs(3)) { const r = ruth.position; cam(r.x + 2.4, 1.5, r.z - 3.0, r.x, 0.2, r.z - 0.4, 36); }                                     // Theo's hand on her fleece
  else if (t < cs(4)) { if (t < cs(3) + 1.6) faceCam(gus, 1.3, 36, 0.4); else camN(lead + 3, 1.4, RZ - 4, lead - 3, 0.4, RZ, 46); }          // Gus digging in, the rope taut
  else { const k = prog(t, cs(4), D); camN(52 + k, 3.0, RZ - 6, 34, 0.0, RZ, 44); }                                                         // the ridge going under behind them
  return () => { vignette(0.35); caption(this_caps, t); };
};

S[7] = (t, D) => { // soaked on the island rocks: Gus pats Steve; Ruth's logbook; Theo's small smile
  north_('late', 'late', 0, 30, 170, 0.6, 0.6); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true);
  const gx = 52, gz = -1.5; putR(gus, gx, gz, -1.9); pose(gus, { sit: true, lean: 0.35, armR: t < cs(1) ? -1.0 + Math.abs(Math.sin(t * 6)) * 0.4 : -0.9, armL: -0.9 }); gus.position.y -= 0.3;
  coil.visible = true; const cw = nsW(gx - 0.75, 0, gz - 0.25); coil.position.set(cw.x, gus.position.y + 0.3, cw.z); face(gus, 'happy');
  putR(ruth, 50.6, 0.6, Math.PI * 0.75); pose(ruth, { armR: -1.3, armL: -1.05, headX: 0.35 }); holdOn('logbook', -1.3); face(ruth, 'determined');
  putR(theo, 49.6, -2.6, Math.PI * 0.2); pose(theo, { armL: -0.2, armR: -0.2 }); face(theo, t > cs(3) ? 'happy' : 'neutral');
  putR(leo, 50.2, -0.8, Math.PI / 2 + 0.4); pose(leo, { armL: -0.2, armR: -0.2 }); face(leo, 'happy');
  if (t < cs(1)) frontCam(gus, coil.position.clone().add(new THREE.Vector3(0, 0.4, 0)), 1.8, 0.6, 0.9, 40);
  else if (t < cs(2)) faceCam(gus, 1.05, 32, 0.2);
  else if (t < cs(3)) faceCam(ruth, 1.2, 36, -0.3);
  else faceCam(theo, 0.95, 30, 0.2);
  return () => { vignette(0.3); if (t > cs(2) + 0.3 && t < cs(3)) logCard(ease(prog(t, cs(2) + 0.3, cs(2) + 0.6)), t - cs(2) - 0.3, 'useless'); caption(this_caps, t); };
};

S[8] = (t, D) => { // three matches; the climb past the tank to the bald hill; the pile; match one dies; match two blows out
  const climb = t > cs(1) && t < cs(2); top_('late', 'late', 0, 0.7); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true);
  if (climb) { const k = ease(prog(t, cs(1), cs(2) + 0.3)); [[gus, 0], [leo, 0.07], [ruth, 0.14], [theo, 0.21]].forEach(([p, d]) => { const q = pathAt(clamp(0.45 + k * 0.55 - d)); putG(p, q.x, q.z, q.ry); walkP(p, t + d * 10, 0.6, 5.5); face(p, 'determined'); });
    const q = pathAt(clamp(0.45 + k * 0.55)); camI(q.x + 4.5, 2.6, q.z + 3.5, q.x - 0.5, 1.0, q.z - 0.5, 44); smokes(t, false, 0);
    return () => { vignette(0.3); caption(this_caps, t); }; }
  hillFire(t, 0); hill4(); const gx = FP.x + 0.75, gz = FP.z - 0.25; putG(gus, gx, gz, faceTo(gx, gz, FP.x, FP.z)); pose(gus, { sit: true, lean: 0.55, armL: -1.2, armR: -1.3 }); gus.position.y -= 0.25; face(gus, 'worried');
  [leo, ruth, theo].forEach(p => { p.rotation.y = faceTo(p.position.x, p.position.z, FP.x, FP.z); face(p, 'worried'); });
  if (t < cs(1)) { pose(gus, { armR: -1.4, armL: -0.3, headX: 0.35 }); holdOn('bag', -1.4); const hp = held.bag.getWorldPosition(new THREE.Vector3()); if (t < 2.2) frontCam(gus, hp, 0.8, 0.25, 0.25, 30); else faceCam(gus, 1.1, 34, -0.25); }
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); [leo, theo].forEach((p, i) => { pose(p, { lean: 0.5 + Math.sin(t * 5 + i) * 0.1, armL: -1.2, armR: -1.2 }); }); camI(FP.x + 2.8 - k * 0.4, 1.7, FP.z + 2.4, FP.x, 0.4, FP.z, 42); }
  else { const m1 = t < cs(4); const t0 = m1 ? cs(3) + 0.4 : cs(4) + 0.5; const life = m1 ? 1.1 : 1.6; const fk = t < t0 ? 0 : (t < t0 + life ? (m1 ? 0.6 - (t - t0) * 0.5 : 1.0) : 0);
    holdOn('match', -1.15); pose(gus, { sit: true, lean: 0.55, armL: -1.2, armR: -1.15 }); matchOn(fk, t);
    const mp = held.match.getWorldPosition(new THREE.Vector3()); if (m1) { if (t < t0 + 1.6) frontCam(gus, mp, 0.7, 0.25, -0.1, 34); else faceCam(gus, 1.0, 32, 0.25); }
    else { if (t < t0 + 1.4) frontCam(gus, mp, 0.7, -0.25, -0.1, 34); else { const k = prog(t, t0 + 1.4, D); camI(FP.x - 2.6, 1.4 + k * 0.4, FP.z + 1.8, FP.x, 0.6, FP.z, 42); } } }
  smokes(t, false, 0);
  return () => { vignette(0.3); const m1d = cs(3) + 0.4 + 1.1, m2d = cs(4) + 0.5 + 1.6;
    hudStack(t, [['3 MATCHES', 0.3, m1d, TOPY - 10, 66, '#ffd43b'], ['2', m1d, m2d, TOPY - 10, 96, '#ffd43b'], ['1', m2d, D + 1, TOPY - 10, 96, '#ff6b6b']]); if (t < cs(1) || t > cs(2)) caption(this_caps, t); else caption(this_caps, t); };
};

const eyeW = () => { const p = hw('leo'); return new THREE.Vector3(p.x + 0.1, p.y + 1.9, p.z + 0.3); };
const HOUSEW = () => new THREE.Vector3(FH.x - 0.4, HY + 2.0, FH.z);
S[9] = (t, D) => { // binoculars to the far hill; the logbook (every light from the same spot); the white house, smoke, every window lit; Leo lowers the binoculars
  top_('late', 'idusk', prog(t, 0, D) * 0.25); look({ pack: true, hat: true, duffel: false, wet: true, bin: t > 0.6 && t < cs(1) }); theoJacket(true); hillFire(t, 0); hill4();
  [[leo, 1.3, -1.9], [ruth, 1.3, 0.6], [theo, -0.1, -2.7], [gus, -0.2, 0.2]].forEach(([p, dx, dz]) => putG(p, FP.x + dx, FP.z + dz, Math.PI / 2 + 0.12));
  houseLights(7); smokes(t, true, 0); gus.rotation.y = faceTo(gus.position.x, gus.position.z, FP.x, FP.z); pose(gus, { armL: -0.2, armR: -0.2 });
  const binUp = t > 0.6 && t < cs(1); pose(ruth, binUp ? { armL: -2.1, armR: -2.1, armLz: 0.3, armRz: -0.3 } : { armR: -1.3, armL: -1.05, headX: 0.3 }); if (!binUp) holdOn('logbook', -1.3); face(ruth, 'determined');
  const lb = t > cs(2) - 0.2 && t < cs(4) + 0.6; pose(leo, lb ? { armL: -2.1, armR: -2.1, armLz: 0.3, armRz: -0.3 } : { armL: -0.2, armR: -0.2 }); face(leo, t > cs(4) ? 'scared' : 'worried');
  [theo].forEach(p => face(p, 'worried'));
  const e = new THREE.Vector3(FP.x + 2.0, TOPG + 1.9, FP.z - 1.9), hwp = HOUSEW(); if (t > cs(2) && t < cs(4)) leo.visible = false;
  if (t < cs(1)) { if (t < 0.9) faceCam(ruth, 1.5, 38, 0.3); else faceCam(ruth, 1.6, 38, 0.1, 0.1); }
  else if (t < cs(2)) faceCam(ruth, 1.6, 40, 0.2, 0.2);
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); cam(e.x, e.y, e.z, hwp.x, hwp.y - 0.2, hwp.z, lerp(24, 19, k)); }                                    // binocular view: a white house, a long balcony
  else if (t < cs(4)) { const k = prog(t, cs(3), cs(4)); cam(e.x, e.y, e.z, hwp.x, hwp.y + 0.9, hwp.z, lerp(17, 14, k)); }                                // the smoke, every window lit
  else { if (t < cs(4) + 1.2) faceCam(leo, 1.4, 36, 0.4); else faceCam(leo, 0.95, 30, -0.2); }
  return () => { vignette(0.35); if (t > cs(1) && t < cs(2)) logCard(ease(prog(t, cs(1), cs(1) + 0.3)), t - cs(1), 'far'); if (t > cs(2) && t < cs(4)) binoMask(); caption(this_caps, t); };
};

S[10] = (t, D) => { // the last match inside the hat; the fire catches; an engine; the boat rounds the headland, searchlight sweeping; Leo's relief; a thin grey line, and the boat keeps going
  top_('late', 'idusk', 0.45 + prog(t, 0, D) * 0.35); look({ pack: true, hat: t > cs(1) + 1, duffel: false, wet: true }); theoJacket(true); hill4();
  const fk = ease(prog(t, cs(0) + 0.5 + 1.2, cs(2))) * 0.75; hillFire(t, t < cs(1) ? 0 : fk); smokes(t, false, t > cs(1) ? 0.3 + fk * 0.3 : 0);
  const gx = FP.x + 0.75, gz = FP.z - 0.25;
  if (t < cs(2)) { putG(gus, gx, gz, faceTo(gx, gz, FP.x, FP.z)); pose(gus, t < cs(1) ? { sit: true, lean: 0.55, armL: -1.25, armR: -1.15 } : { sit: true, lean: 0.1, armL: -0.6, armR: -0.6 }); gus.position.y -= 0.25; face(gus, 'determined'); }
  if (t < cs(1)) { holdOn('match', -1.15); holdOn('hat', -1.25); matchOn(ease(prog(t, 0.6, 0.9)), t); }
  [leo, ruth, theo].forEach(p => { p.rotation.y = faceTo(p.position.x, p.position.z, FP.x, FP.z); face(p, 'worried'); });
  const bk = prog(t, cs(2) + 0.5, D + 2); boatAt(lerp(-46, -8, bk), lerp(-30, -38, bk), lerp(-0.1, 0.2, bk)); const sk = prog(t, cs(3), D); searchlight(new THREE.Vector3(lerp(-30, -6, sk) + Math.sin(t * 0.9) * 4, 0.3, lerp(-22, -17, sk)), t > cs(3) ? 1 : 0);
  if (t > cs(2)) { [leo, ruth, theo, gus].forEach(p => { p.rotation.y = Math.PI - 0.3; }); if (t > cs(4)) { face(leo, 'happy'); face(ruth, 'happy'); } }
  if (t > cs(3)) [leo, ruth, theo].forEach((p, i) => pose(p, { armL: -2.6 + Math.sin(t * 7 + i) * 0.5, armR: -2.6 + Math.sin(t * 7 + i + 1.6) * 0.5 }));
  const mp = held.match.getWorldPosition(new THREE.Vector3());
  if (t < cs(1)) frontCam(gus, mp, 0.7, 0.25, -0.1, 34);                                                                   // the match inside the hat
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); camI(FP.x - 2.4, 1.3 + k * 0.2, FP.z + 1.8, FP.x, 0.4, FP.z, 40); }                            // small flames climbing
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); cam(HILL.x - 0.4, TOPG + 2.7, HILL.z + 0.4, lerp(-40, -30, k), 1.0, -32, 30); }   // whip to the sea
  else if (t < cs(4)) { const p = pboat.position; cam(HILL.x - 1, TOPG + 1.8, HILL.z - 2.6, p.x + 2, 1.0, p.z, 22); }                                   // the grey boat rounding the headland
  else if (t < cs(5)) faceCam(leo, 1.0, 32, 0.2);
  else { const p = pboat.position; cam(p.x - 6, 3.0, p.z - 5, HILL.x, TOPG + 1.5, HILL.z, 26); }                                                     // from the boat's side: the thin smoke on the hill
  return () => { vignette(0.35); hudStack(t, [['THURSDAY', cs(4) + 0.2, cs(5), TOPY - 10, 76, '#ffd43b'], ['1 HR TO DARK', cs(5) + 0.3, D + 1, TOPY - 10, 66, '#ff6b6b']]); caption(this_caps, t); };
};

S[11] = (t, D) => { // Leo runs down to the rocks and stops; Gloria upright on a flat stone; small bare footprints in a circle, into the trees
  top_('idusk', 'idusk', 0, 0.6); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true); hill4(); hillFire(t, 0.7); smokes(t, false, 0.6);
  gloriaStone.visible = true; gloriaStone.position.set(STONE.x, gs(STONE.x, STONE.z), STONE.z); gloriaStone.rotation.y = 0.3; bare.visible = true;
  const k = ease(prog(t, 0, cs(1) - 0.2)); const lx = lerp(HILL.x - 1.0, STONE.x - 0.2, k), lz = lerp(HILL.z - 2.6, STONE.z + 1.6, k); putG(leo, lx, lz, k < 1 ? Math.atan2(STONE.x - 0.2 - HILL.x + 1.0, STONE.z + 1.6 - HILL.z + 2.6) : Math.PI + 0.2);
  leo.position.y = gs(lx, lz); walkP(leo, t, k < 1 ? 0.9 : 0, 11, { lean: k < 1 ? 0.15 : 0 }); face(leo, t > cs(0) + 1.6 ? 'scared' : 'determined');
  if (t > cs(3)) { leo.rotation.y = -Math.PI / 2 - 0.3; face(leo, 'worried'); }
  const s = gloriaStone.position;
  if (t < cs(1)) { if (t < cs(1) * 0.55) camI(lx + 2.0, 1.4, lz - 2.8, lx, 0.9, lz, 44); else faceCam(leo, 1.2, 34, 0.3); }
  else if (t < cs(2)) { const kk = ease(prog(t, cs(1), cs(2))); cam(s.x + lerp(1.4, 0.6, kk), s.y + 0.55, s.z - lerp(1.6, 0.8, kk), s.x, s.y + 0.35, s.z, 34); }             // slow push in on the flare
  else if (t < cs(3)) { camera.up.set(0, 0, -1); const kk = prog(t, cs(2), cs(3)); cam(s.x - 0.8 - kk * 1.8, s.y + 3.0, s.z + 0.5 + kk * 0.6, s.x - 0.8 - kk * 1.8, s.y, s.z + 0.5 + kk * 0.6, 44); }   // top-down: the footprints
  else { if (t < cs(3) + 1.2) faceCam(leo, 1.0, 32, 0.25); else camI(lx + 1.6, 1.6, lz + 1.0, B13.x, 1.5, B13.z, 40); }
  return () => { vignette(0.4); caption(this_caps, t); };
};

S[12] = (t, D) => { // the bigger emergency: Gus's face; the boat turning away; Rule #10; arm's length, pointed away; the cap; nothing; then red; the searchlight swings back and finds them
  top_('idusk', 'dusk', prog(t, 0, D) * 0.4, 0.6); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true); hill4(); hillFire(t, 0.6); smokes(t, false, 0.6);
  const lit = cs(5) + (cs(6) - cs(5)) * 0.42; const lk = ease(prog(t, lit, lit + 0.35)); const capOff = t > cs(5) + 0.4;
  glCap.visible = !capOff; const out = t > cs(3) + 0.6; pose(gus, out ? { armR: -2.2, armRz: 0.25, armL: -0.3, headY: 0.25 } : { armR: -1.0, armL: -0.4, headX: 0.25 }); holdOn('gloria', out ? -2.2 : -1.0); held.gloria.rotation.z = out ? -0.25 : 0;
  face(gus, t > lit ? 'happy' : (t < cs(1) ? 'scared' : 'determined')); flareOn(lk, t);
  [leo, ruth, theo].forEach(p => face(p, t > lit ? 'happy' : 'worried'));
  const turn = t < cs(6) ? prog(t, 0, cs(6)) : 1; const back = ease(prog(t, cs(6), cs(6) + 1.6));
  boatAt(lerp(-6, 10, turn), lerp(-38, -44, turn), 0.3 + turn * 0.5 - back * 0.6);
  const st = shoreT(clamp(0.4 + turn * 0.8)); const tg = st.clone().lerp(new THREE.Vector3(HILL.x + 0.5, TOPG + 1.0, HILL.z - 2.3), back); searchlight(tg, 1, t > cs(6) + 2 ? 70 : 45);
  if (t < cs(1)) faceCam(gus, 1.05, 32, 0.2);
  else if (t < cs(2)) { const p = pboat.position; cam(HILL.x + 0.4, TOPG + 1.9, HILL.z - 2.4, p.x, 1.0, p.z + 4, 26); }                                     // the light sliding off the shore
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); faceCam(gus, 1.6 + k * 0.3, 40, -0.5, 0.15); }
  else if (t < cs(4)) camI(HILL.x + 0.2, 1.6, HILL.z - 4.6, HILL.x + 1.4, 1.3, HILL.z - 2.1, 40);                                                         // arm's length, pointed away
  else if (t < cs(5)) faceCam(gus, 0.95, 30, 0.15);
  else if (t < lit + 1.2) { const p = glTip(); cam(p.x - 0.8, p.y + 0.1, p.z - 0.9, p.x, p.y, p.z, 32); }                                                // the cap; nothing; then red
  else if (t < cs(6)) camI(HILL.x - 0.6, 1.55, HILL.z - 4.4, HILL.x, 1.3, HILL.z - 2.3, 44);                                                           // red light washing over four faces
  else { const p = pboat.position; cam(p.x - 3, 2.6, p.z + 4, HILL.x, TOPG + 1.2, HILL.z, 22); }                                                         // from the sea: a red star on the hill, the light swinging onto it
  return () => { vignette(0.4); ruleCard10(t, cs(2) + 0.1, cs(3) + 0.2); caption(this_caps, t); };
};

S[13] = (t, D) => { // Gus cries like a man at a wedding; Ruth writes it down; the boy at the edge of the trees; Leo's hand; the boy points at the white house and is gone
  top_('dusk', 'night', prog(t, 0, D) * 0.35, 0.6); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true); hill4(); hillFire(t, 0.6); smokes(t, false, 0.5); houseLights(7);
  glCap.visible = false; pose(gus, { armR: -2.9, armL: -0.4 + Math.sin(t * 6) * 0.2, headX: -0.15 }); holdOn('gloria', -2.9); face(gus, 'happy'); flareOn(1, t);
  boatAt(2, -36, -0.2); searchlight(new THREE.Vector3(HILL.x + 0.5, TOPG + 1.0, HILL.z - 2.3), 1, 30);
  pose(ruth, { armR: -1.3, armL: -1.05, headX: 0.35 }); holdOn('logbook', -1.3); face(ruth, 'happy'); face(theo, 'happy');
  const tr = t > cs(3); const bx = B13.x + (t > cs(4) + 0.5 ? -0.5 : 0) * ease(prog(t, cs(4) + 0.5, cs(4) + 1.0)); const gone = t > cs(6) + 0.6;
  if (tr && !gone) { putG(boy, bx, B13.z, faceTo(bx, B13.z, HILL.x - 1.7, HILL.z - 2.3)); const pt = t > cs(5); pose(boy, pt ? { armR: -1.6, armRz: 0, headY: 0 } : { armL: -0.1, armR: -0.1 }); if (pt) boy.rotation.y = faceTo(bx, B13.z, FH.x, FH.z) - 0.2; face(boy, 'neutral'); boyGlow.intensity = 1.0; }
  if (tr) { const lx = HILL.x - 2.6, lz = HILL.z - 1.4; putG(leo, lx, lz, faceTo(lx, lz, B13.x, B13.z)); pose(leo, t > cs(4) ? { armR: -1.5, armL: -0.2 } : { armL: -0.2, armR: -0.2 }); face(leo, 'worried'); }
  else face(leo, 'happy');
  if (t < cs(1)) { if (t < cs(1) * 0.5) camI(HILL.x + 0.8, 1.7, HILL.z - 4.9, HILL.x + 1.2, 1.7, HILL.z - 2.1, 40); else faceCam(gus, 1.2, 34, -0.25); }
  else if (t < cs(2)) faceCam(gus, 1.0, 32, 0.25, 0.1);
  else if (t < cs(3)) faceCam(ruth, 1.3, 36, -0.3);
  else if (t < cs(4)) behindCam(leo, new THREE.Vector3(B13.x, gy(B13.x, B13.z) + 0.6, B13.z), 3.0, 1.5, 2.6, 26);                          // the boy small and alone at the treeline
  else if (t < cs(5)) behindCam(leo, new THREE.Vector3(bx, gy(bx, B13.z) + 0.55, B13.z), 1.6, 1.3, 1.7, 30);                           // Leo's hand in the foreground, the boy one step back
  else if (t < cs(6)) { if (t < cs(5) + 1.5) camI(bx + 2.0, 1.8, B13.z + 0.3, bx, 0.7, B13.z, 30); else camI(HILL.x - 3.0, 2.2, HILL.z - 0.4, FH.x, HY - gy(FH.x, FH.z) + 2.0, FH.z, 16); }   // the boy's arm; the white house
  else behindCam(leo, new THREE.Vector3(B13.x, gy(B13.x, B13.z) + 0.6, B13.z), 3.0, 1.5, 2.6, 28);                                         // the empty trees
  return () => { vignette(0.4); if (t > cs(2) + 0.6 && t < cs(3)) logCard(ease(prog(t, cs(2) + 0.6, cs(2) + 0.9)), t - cs(2) - 0.6, 'shone'); caption(this_caps, t); };
};

const SEAT = { leo: [-2.2, 1.0], ruth: [-3.3, 1.0], theo: [-2.6, -1.0], gus: [-3.7, -1.0] };
function deck4() { [[leo, 'leo'], [ruth, 'ruth'], [theo, 'theo'], [gus, 'gus']].forEach(([p, k]) => { const [x, z] = SEAT[k]; putB(p, x, z, z > 0 ? Math.PI : 0, 1.52); pose(p, { sit: true, armL: -0.8, armR: -0.8 }); p.position.y -= 0.0; }); blanketsOn(true); }
S[14] = (t, D) => { // the deck: grey blankets; Ruth tells the crew; the chart: open sea, no island; Theo's envelope to the captain's hand
  boatNight(); look({ pack: false, hat: true, duffel: false, wet: true }); theoJacket(true); deck4(); [leo, ruth, theo, gus].forEach(p => face(p, 'neutral'));
  putB(crew, -1.0, 0.1, -Math.PI / 2 - 0.2); pose(crew, { armR: -1.3, armL: -1.2 }); holdOn('clip', -1.3); face(crew, t > cs(1) + 1.2 ? 'worried' : 'neutral');
  if (t > cs(1) && t < cs(3)) { pose(ruth, { sit: true, armR: -1.6, armL: -0.8 }); face(ruth, 'determined'); }
  const hand = t > cs(3); if (hand) { putB(capt, -1.6, -1.3, -Math.PI / 2 + 0.6); pose(capt, { armR: -1.2 }); pose(theo, { sit: true, armR: -1.5, armL: -0.8 }); holdOn('tenv', -1.5); face(theo, 'determined'); }
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camB(-8.5 + k * 0.5, 4.2, 3.6, -2.6, 1.6, 0, 46); }
  else if (t < cs(2)) { if (t < cs(1) + 1.5) faceCam(ruth, 1.1, 34, 0.3); else faceCam(crew, 1.1, 34, -0.2); }
  else if (t < cs(3)) faceCam(crew, 0.95, 30, 0.2);
  else { const e = held.tenv.getWorldPosition(new THREE.Vector3()); if (t < cs(3) + 1.8) cam(e.x + 0.3, e.y + 0.6, e.z + 0.9, e.x, e.y, e.z, 34); else faceCam(theo, 1.1, 34, 0.25); }
  return () => { vignette(0.4); if (t > cs(1) + 2.2 && t < cs(3)) { g2.fillStyle = 'rgba(0,0,0,0.3)'; g2.fillRect(0, 0, W, H); chartCard(ease(prog(t, cs(1) + 2.2, cs(1) + 2.5)), t - cs(1) - 2.2); } caption(this_caps, t); };
};

S[15] = (t, D) => { // come alone: the envelope in the blanket; the green wax; the photo; the note; the white house going dark, window by window
  boatNight(); look({ pack: false, hat: true, duffel: false, wet: true }); theoJacket(true); deck4(); [ruth, theo, gus].forEach(p => face(p, 'sleep'));
  const L = { x: -4.4, z: 0.2 }; putB(leo, L.x, L.z, -Math.PI / 2, 1.37); pose(leo, { armR: t > cs(1) - 0.4 ? -1.3 : -0.9, armL: -0.8 }); if (t > 0.9) holdOn('envelope', -1.3); face(leo, t > cs(3) ? 'scared' : 'worried');
  const out = Math.floor(prog(t, cs(4) + 0.6, cs(5) - 0.2) * 7.99); houseLights(7 - out); smokes(t, true, 0);
  if (t > cs(4)) leo.rotation.y = pboat.rotation.y + Math.PI / 2 + 0.3;
  if (t < cs(1)) { const e = held.envelope.getWorldPosition(new THREE.Vector3()); if (t < cs(1) * 0.5) faceCam(leo, 1.2, 34, 0.3); else cam(e.x + 0.35, e.y + 0.5, e.z + 0.45, e.x, e.y, e.z, 32); }
  else if (t < cs(4)) { if (t < cs(2)) faceCam(leo, 1.3, 38, 0.3); else faceCam(leo, 1.45, 40, -0.35); }
  else if (t < cs(5)) { const s = bw_(-5.4, 2.4, 0.0); const hwp = HOUSEW(); const k = prog(t, cs(4), cs(5)); cam(s.x, s.y, s.z, hwp.x, hwp.y + 0.5, hwp.z, lerp(15, 12, k)); }      // from the stern: the far hill, windows going dark
  else { const k = prog(t, cs(5), D); camB(-9 - k * 2, 3.0 + k, 0.0, -3.0, 1.6, 0, 46); }
  return () => { vignette(0.45);
    if (t > cs(1) && t < cs(2)) { g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(0, 0, W, H); paperCard(ease(prog(t, cs(1), cs(1) + 0.3)), t - cs(1), 'env'); }
    if (t > cs(2) && t < cs(3)) { g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(0, 0, W, H); photoCard(ease(prog(t, cs(2), cs(2) + 0.3)), t - cs(2)); }
    if (t > cs(3) && t < cs(4)) { g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(0, 0, W, H); noteCard(ease(prog(t, cs(3), cs(3) + 0.3)), t - cs(3)); }
    endCard10(t, cs(5) + 0.2); if (t < cs(5) + 0.2) caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: ONE LAST FLARE: Gus holding Gloria up, blazing red on the hilltop at dusk, the searchlight on them
  top_('idusk', 'dusk', 0.3, 0.6); look({ pack: true, hat: true, duffel: false, wet: true }); theoJacket(true); hill4(); hillFire(1, 0.5);
  glCap.visible = false; pose(gus, { armR: -2.7, armL: -0.4 }); holdOn('gloria', -2.7); face(gus, 'happy'); flareOn(1, 1.3, 16); [leo, ruth, theo].forEach(p => face(p, 'happy'));
  pose(leo, { armL: -2.6, armR: -2.2 }); boatAt(-2, -38, -0.1); searchlight(new THREE.Vector3(HILL.x + 0.5, TOPG + 1.0, HILL.z - 2.3), 1, 80);
  if (VERT) cam(HILL.x + 0.6, TOPG + 1.1, HILL.z - 6.4, HILL.x + 0.3, TOPG + 1.2, HILL.z - 2.2, 46); else cam(HILL.x + 2.0, TOPG + 1.0, HILL.z - 6.6, HILL.x - 1.6, TOPG + 1.3, HILL.z - 2.2, 44);
  return () => { vignette(0.5);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.27), H * (VERT ? 0.13 : 0.2)); g2.rotate(-0.04); strokeText('ONE LAST', 0, 0, fit('ONE LAST', 130, VERT ? W * 0.9 : W * 0.5), '#fff', 'center', 0.14);
    strokeText('FLARE', 0, VERT ? 130 : 135, fit('FLARE', 160, VERT ? W * 0.8 : W * 0.45), '#ff3b3b', 'center', 0.14); g2.restore(); };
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
const LIGHTS = [fireLight, boyGlow, moonL, firesL, seaGlowL, radioL, doorG, roomLight, dayDoorL, flareL, spot, deckL, matchL];
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); EXTRA.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.visible = false; });
  Object.values(held).forEach(h => h.visible = false); bubbles.visible = false; bilge.visible = false; skiff.userData.hole.visible = false;
  [prints, doorPrint, duffelG, seaGlow, jacket, ...fires].forEach(o => o.visible = false); jacket.userData.env.visible = true; rail.visible = true; smoke.visible = false; underDoor.visible = false; gapLine.visible = false;
  PEOPLE.forEach(c => { face(c, 'neutral'); scene.add(c); c.rotation.set(0, 0, 0); pose(c, {}); }); scene.add(keeper); keeper.rotation.set(0, 0, 0); pose(keeper, {}); KU.lanternLight.intensity = 0;
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0; camera.up.set(0, 1, 0); tideEdge.rotation.set(0, 0, 0); duffel.position.set(1.3, 3.9, -0.2); duffel.rotation.set(0.2, 0, 0);
  doorSlab.position.set(0, 0, R + 0.05); doorSlab.rotation.set(0, 0, 0); radioHalo.visible = false; dialM.emissiveIntensity = 0; dialM.color.set(0x3a3a30); needle.rotation.z = 0;
  LIGHTS.forEach(l => l.intensity = 0); doorG.distance = 7;
  [crew, capt].forEach(c => { face(c, 'neutral'); c.rotation.set(0, 0, 0); pose(c, {}); }); glCap.visible = true; held.gloria.rotation.z = 0; houseLights(7); matchFlame.visible = false; loopsOn(false); blanketsOn(false); pboat.rotation.set(0, 0, 0); cabinWin.color.set(0xffe8a3);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  LIGHTS.forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
