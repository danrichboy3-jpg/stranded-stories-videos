import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setRain, setWater,
  makeLeo, makePerson, makeGus, makeFire, animFire, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 8 (Day 1 of 3): stranded on an island missing from every map.
// Sets (1 unit ~ 1 m, Leo ~2 units tall):
//   the island near the origin (beach faces +z, wooded hill at HILL with the water tank on top), the lagoon and seaplane on its -x side;
//   the long sandbar running from the beach out along +z (top at y = 0; the tide is the water level);
//   the harbour at dawn (HB) and the open sea (SEA), both far from the island; Leo's apartment at APT.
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
// the concrete tank on the hilltop: brass tap, a new padlock on the hatch
const TANK = { x: HILL.x + 0.2, z: HILL.z - 0.6 };
const tank = new THREE.Group(); isl.add(tank);
const padlockM = mat(0xd8dde2, { metalness: 0.8, roughness: 0.2, emissive: 0x30353a });
const TAPY = 0.75;
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); tank.add(b); return b; };
  const conc = mat(0x9a9a94), conc2 = mat(0x8a8a84), brass = mat(0xc9a14a, { metalness: 0.7, roughness: 0.3 });
  add(3.2, 2.0, 2.6, 0, 1.0, 0, conc); add(3.3, 0.15, 2.7, 0, 2.05, 0, conc2);
  add(1.0, 0.12, 1.0, 0.6, 2.18, 0, conc2); add(0.1, 0.1, 0.5, 1.12, 2.3, 0, steel);                    // the hatch and its hasp
  const pl = new THREE.Group(); pl.position.set(1.2, 2.18, 0); tank.add(pl);
  { const b = box(0.18, 0.2, 0.08, padlockM); pl.add(b); const s1 = box(0.03, 0.14, 0.03, padlockM); s1.position.set(-0.06, 0.15, 0); pl.add(s1); const s2 = s1.clone(); s2.position.x = 0.06; pl.add(s2); const s3 = box(0.15, 0.03, 0.03, padlockM); s3.position.y = 0.22; pl.add(s3); }
  add(0.08, 0.08, 0.35, 0.9, TAPY, 1.45, brass); add(0.08, 0.16, 0.08, 0.9, TAPY - 0.1, 1.6, brass); add(0.2, 0.05, 0.05, 0.9, TAPY + 0.08, 1.4, brass);
  add(0.5, 0.06, 0.5, 0.9, 0.04, 1.75, conc2); }
tank.position.set(TANK.x, gy(TANK.x, TANK.z), TANK.z); tank.rotation.y = 0.5;
const tapWorld = () => { tank.updateMatrixWorld(); return new THREE.Vector3(0.9, TAPY - 0.2, 1.62).applyMatrix4(tank.matrixWorld); };
const drop = box(0.04, 0.06, 0.04, new THREE.MeshBasicMaterial({ color: 0xbfe3ff })); scene.add(drop);
// the beach fire (a neat driftwood stack)
const FIRE = { x: 1.6, z: 9.6 };
const fire = makeFire(); fire.scale.setScalar(1.25);
const stack = new THREE.Group(); fire.add(stack);
{ const dw = mat(0xc2b5a2); for (let k = 0; k < 8; k++) { const l = box(0.1, 0.12, 0.85, dw); l.position.set(Math.cos(k * 0.8) * 0.12, 0.08 + (k % 4) * 0.1, Math.sin(k * 0.8) * 0.12); l.rotation.y = k * 0.8 + (k > 3 ? 1.57 : 0); stack.add(l); } }
const fireLight = new THREE.PointLight(0xff9a4a, 0, 16, 1.2); scene.add(fireLight);
function fireOn(t, k = 1, light = 1) { fire.visible = true; fire.position.set(FIRE.x, gy(FIRE.x, FIRE.z), FIRE.z); animFire(fire, t, k); fire.userData.pl.intensity *= 0.6;
  fireLight.position.set(FIRE.x, gy(FIRE.x, FIRE.z) + 1.2, FIRE.z); fireLight.intensity = k * light * (9 + Math.sin(t * 13) * 1.2); }
// footprints: small bare prints from the fire into the trees, and up to the tap
const printsBeach = new THREE.Group(), printsTap = new THREE.Group(); scene.add(printsBeach); scene.add(printsTap);
{ const pm0 = new THREE.MeshBasicMaterial({ color: 0x3e3a35, transparent: true, opacity: 0.75 }), pmT = new THREE.MeshBasicMaterial({ color: 0xc9b48e, transparent: true, opacity: 0.9 });
  const mk = (g, x, z, ry, i) => { const pm = g === printsTap ? pmT : pm0; const s = i % 2 ? 1 : -1; const p = new THREE.Group(); const sole = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.2), pm); sole.rotation.x = -Math.PI / 2; p.add(sole);
    for (let k = 0; k < 4; k++) { const toe = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03), pm); toe.rotation.x = -Math.PI / 2; toe.position.set(-0.04 + k * 0.027, 0, -0.13); p.add(toe); }
    p.position.set(x + Math.cos(ry) * 0.07 * s, 0, z - Math.sin(ry) * 0.07 * s); p.rotation.y = ry + Math.PI; g.add(p); };
  for (let i = 0; i < 16; i++) { const k = i / 15; const x = lerp(FIRE.x + 0.9, -1.6, k), z = lerp(FIRE.z - 0.4, 5.4, k); const p = mk(printsBeach, x, z, Math.atan2(-1.6 - FIRE.x, 5.4 - FIRE.z), i); }
  printsBeach.children.forEach(p => { p.position.y = gy(p.position.x, p.position.z) + 0.01; });
  const tw = (() => { tank.updateMatrixWorld(); return new THREE.Vector3(0.9, 0, 3.1).applyMatrix4(tank.matrixWorld); })(), tp = (() => { tank.updateMatrixWorld(); return new THREE.Vector3(0.9, 0, 1.85).applyMatrix4(tank.matrixWorld); })();
  for (let i = 0; i < 8; i++) { const k = i / 7; mk(printsTap, lerp(tw.x, tp.x, k), lerp(tw.z, tp.z, k), Math.atan2(tp.x - tw.x, tp.z - tw.z), i); }
  printsTap.children.forEach(p => { p.position.y = gy(p.position.x, p.position.z) + 0.01; }); }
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

// =====================================================================
// THE HARBOUR (dawn) and LEO'S APARTMENT
// =====================================================================
const HB = new THREE.Vector3(-140, 0, -150);
const harbour = new THREE.Group(); harbour.position.copy(HB); scene.add(harbour);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); harbour.add(b); return b; };
  const pl = mat(0x8a7459), pl2 = mat(0x7a654c), post = mat(0x4a3b2c);
  for (let i = 0; i < 18; i++) add(0.9, 0.15, 3, -8 + i * 0.95, 1.2, 0, i % 2 ? pl : pl2);
  for (let x = -8; x <= 8.5; x += 2.4) [-1.45, 1.45].forEach(z => add(0.3, 3, 0.3, x, 0, z, post));
  add(30, 4, 14, -8, -0.5, -9, mat(0x7d776c)); add(4, 3, 3, -10, 2.5, -5, mat(0x8c6b52)); add(4.2, 0.3, 3.2, -10, 4.1, -5, mat(0x5a3b2c));
  add(0.5, 0.5, 0.5, 4, 1.5, 1.3, darkM); add(0.5, 0.5, 0.5, -3, 1.5, 1.3, darkM);
  const lampP = add(0.15, 3, 0.15, 7, 2.7, -1.3, darkM); const lamp = add(0.4, 0.3, 0.4, 7, 4.3, -1.3, new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); lamp.castShadow = false; }
const hbLight = new THREE.PointLight(0xffd6a0, 0, 14, 1.3); hbLight.position.set(7, 4.1, -1.0); harbour.add(hbLight);
const otherBoats = new THREE.Group(); harbour.add(otherBoats);
{ [[-4, 5, 0x9aa3ad], [7, 6.5, 0x8a5a44]].forEach(([x, z, c]) => { const b = box(5, 0.9, 1.8, mat(c)); b.position.set(x, 0.3, z); otherBoats.add(b); const cab = box(1.4, 1.0, 1.4, mat(0xe9ecef)); cab.position.set(x - 1, 1.2, z); otherBoats.add(cab); }); }

const APT = new THREE.Vector3(-600, 0, 0);
const apt = new THREE.Group(); apt.position.copy(APT); scene.add(apt);
const winM = new THREE.MeshBasicMaterial({ color: 0xffd9a8 });
const aptDoor = new THREE.Group();
{ const add = (w, h, d, x, y, z, m, p = apt) => { const b = box(w, h, d, m); b.position.set(x, y, z); p.add(b); return b; };
  const wall = mat(0xb7c4cf), wall2 = mat(0xa9b7c3);
  add(9, 0.1, 8, 0, 0, 0, mat(0x9c7a54)); add(0.2, 3.2, 8, -3.5, 1.6, 0, wall2); add(0.2, 3.2, 8, 3.5, 1.6, 0, wall2);
  // back wall with the door opening (x -2.6..-1.4) and a window
  add(0.9, 3.2, 0.2, -3.05, 1.6, -3, wall); add(4.9, 3.2, 0.2, 1.05, 1.6, -3, wall); add(1.2, 0.9, 0.2, -2.0, 2.75, -3, wall);
  add(0.06, 2.3, 0.3, -2.6, 1.15, -3, mat(0xf1f3f5)); add(0.06, 2.3, 0.3, -1.4, 1.15, -3, mat(0xf1f3f5)); add(1.26, 0.06, 0.3, -2.0, 2.3, -3, mat(0xf1f3f5));
  add(1.4, 2.4, 0.1, -2.0, 1.2, -4.2, mat(0x6c6458));   // the hallway wall seen through the door
  const wn = add(1.8, 1.3, 0.05, 1.4, 1.8, -2.88, winM); wn.castShadow = false; add(1.9, 0.08, 0.1, 1.4, 1.8, -2.86, mat(0xf1f3f5)); add(0.08, 1.4, 0.1, 1.4, 1.8, -2.86, mat(0xf1f3f5));
  // table, chair, sofa, a shelf with a toy boat
  add(1.6, 0.08, 1.0, 0.6, 0.85, -0.6, mat(0x8a6a4a)); [[-0.1, -1.0], [1.3, -1.0], [-0.1, -0.2], [1.3, -0.2]].forEach(([x, z]) => add(0.07, 0.85, 0.07, x, 0.42, z, darkM));
  add(0.55, 0.06, 0.55, 0.6, 0.5, 0.3, mat(0x6b4f35)); add(0.55, 0.6, 0.06, 0.6, 0.83, 0.56, mat(0x6b4f35));
  add(2.2, 0.5, 1.0, 2.3, 0.25, 1.8, mat(0x5c7cfa)); add(1.2, 0.06, 0.4, -3.2, 1.9, 1.0, mat(0x2b3a55)); add(0.4, 0.2, 0.15, -3.2, 2.03, 1.0, mat(0xc92a2a));
  aptDoor.position.set(-2.6, 0, -3); apt.add(aptDoor); add(1.18, 2.26, 0.06, 0.59, 1.13, 0, mat(0x8a6a4a), aptDoor); }
const tableTicket = box(0.22, 0.01, 0.11, mat(0xd9c9a0)); tableTicket.position.set(0.5, 0.9, -0.5); tableTicket.rotation.y = 0.2; apt.add(tableTicket);
const aptLight = new THREE.PointLight(0xfff1d6, 0, 12, 1.1); aptLight.position.set(0, 2.9, 0); apt.add(aptLight);
const winLight = new THREE.PointLight(0xffe0b0, 0, 9, 1.2); winLight.position.set(1.4, 1.8, -2.2); apt.add(winLight);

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
const tinM = mat(0xb8bec4, { metalness: 0.7, roughness: 0.35 });
function mug() { const g = new THREE.Group(); const b = box(0.11, 0.12, 0.11, tinM); g.add(b); const h = box(0.03, 0.07, 0.025, tinM); h.position.set(0.07, 0, 0); g.add(h); return g; }
holdable(gus, 'kevin', mug()); held.kevin.children[0].position.y = 0.05;
const kevinFire = mug(); kevinFire.scale.setScalar(1.4); scene.add(kevinFire);
const boil = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: 0xf1f8ff }), 30); boil.castShadow = false; kevinFire.add(boil);
const steam = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xe9eef2, transparent: true, opacity: 0.35, depthWrite: false }), 20); steam.castShadow = false; kevinFire.add(steam);
function boilAnim(t, k) { const o = new THREE.Object3D(), r = rnd(2); boil.visible = steam.visible = k > 0;
  for (let i = 0; i < 30; i++) { const ph = (t * 3 + r()) % 1; o.position.set((r() - 0.5) * 0.08, 0.06 + Math.sin(ph * Math.PI) * 0.03, (r() - 0.5) * 0.08); o.scale.setScalar(i < 30 * k ? 1 : 0); o.updateMatrix(); boil.setMatrixAt(i, o.matrix); }
  for (let i = 0; i < 20; i++) { const ph = (t * 0.6 + r()) % 1; o.position.set((r() - 0.5) * 0.06 + ph * 0.05, 0.1 + ph * 0.45, (r() - 0.5) * 0.06); o.scale.setScalar(i < 20 * k ? 0.6 + ph : 0); o.updateMatrix(); steam.setMatrixAt(i, o.matrix); }
  boil.instanceMatrix.needsUpdate = true; steam.instanceMatrix.needsUpdate = true; }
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
const ALL = [...PEOPLE, isl, sandbar, tideEdge, wisps, plane, skiff, harbour, otherBoats, apt, fire, printsBeach, printsTap, kevinFire, drop, ...rings];

// ---------- camera helpers ----------
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz + Math.cos(T_ * 53) * s); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const camO = (o) => (px, py, pz, tx, ty, tz, fov) => cam(o.x + px, o.y + py, o.z + pz, o.x + tx, o.y + ty, o.z + tz, fov);
const camA = camO(APT), camH = camO(HB);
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
function ruleCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const w = W * 0.92, h = VERT ? 300 : 175; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('RULE #8', W / 2, y - h * 0.3, fit('RULE #8', 60, w * 0.9), '#ffd43b', 'center', 0.12);
  const L = VERT ? ['TELL SOMEONE WHERE', "YOU'RE GOING AND WHEN", "YOU'LL BE BACK"] : ["TELL SOMEONE WHERE YOU'RE GOING", "AND WHEN YOU'LL BE BACK"];
  L.forEach((l, i) => strokeText(l, W / 2, y + (VERT ? -12 : 4) + i * (VERT ? 54 : 44), fit(l, VERT ? 46 : 38, w * 0.92), '#fff', 'center', 0.12));
  g2.restore(); }
// a small anchor icon (drawn, so it never depends on an emoji font)
function anchorIcon(cx, cy, s) { g2.save(); g2.translate(cx, cy); g2.strokeStyle = '#74c0fc'; g2.lineWidth = s * 0.13; g2.lineCap = 'round';
  g2.beginPath(); g2.arc(0, -s * 0.36, s * 0.1, 0, 7); g2.stroke(); g2.beginPath(); g2.moveTo(0, -s * 0.26); g2.lineTo(0, s * 0.4); g2.stroke();
  g2.beginPath(); g2.moveTo(-s * 0.22, -s * 0.12); g2.lineTo(s * 0.22, -s * 0.12); g2.stroke(); g2.beginPath(); g2.arc(0, s * 0.05, s * 0.36, 0.25, Math.PI - 0.25); g2.stroke(); g2.restore(); }
// phone close-up (2D). mode: 'sent' (the coordinates and the plan) | 'anchors' (Mom's reply) | 'nosignal'
function phoneCard(k, t, mode, t0 = 0) { if (k <= 0) return; const pw = VERT ? W * 0.62 : H * 0.48, ph = pw * 1.9, x = (W - pw) / 2, y = VERT ? H * 0.06 : (H - ph) / 2 + H * 0.04;
  g2.save(); g2.globalAlpha = k; g2.translate(0, (1 - k) * 60); g2.fillStyle = '#16181c'; g2.beginPath(); g2.roundRect(x, y, pw, ph, pw * 0.12); g2.fill();
  const sx = x + pw * 0.06, sy = y + pw * 0.08, sw = pw * 0.88, sh = ph - pw * 0.16; const gr = g2.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#1d3b6a'); gr.addColorStop(1, '#0b1a33'); g2.fillStyle = gr; g2.beginPath(); g2.roundRect(sx, sy, sw, sh, pw * 0.08); g2.fill();
  const u = sw / 100; const bars = mode === 'nosignal' ? 0 : 3;
  for (let i = 0; i < 4; i++) { g2.fillStyle = i < bars ? '#ffffff' : 'rgba(255,255,255,0.22)'; g2.fillRect(sx + 8 * u + i * 6 * u, sy + 12 * u - i * 2.2 * u, 4 * u, 4 * u + i * 2.2 * u); }
  const bubble = (lines, by, right, col) => { g2.font = `${7.2 * u}px "Lucky"`; const bw = Math.max(...lines.map(l => g2.measureText(l).width)) + 10 * u, bh = lines.length * 9 * u + 7 * u; const bx = right ? sx + sw - 5 * u - bw : sx + 5 * u;
    g2.fillStyle = col; g2.beginPath(); g2.roundRect(bx, by, bw, bh, 5 * u); g2.fill(); lines.forEach((l, i) => strokeText(l, bx + bw / 2, by + 8 * u + i * 9 * u, 7.2 * u, '#fff', 'center', 0.05)); return by + bh + 5 * u; };
  if (mode === 'sent' || mode === 'anchors') { strokeText('MOM', sx + sw / 2, sy + 22 * u, 11 * u, '#fff', 'center', 0.08);
    let yy = bubble(['N 4?.?7  W 1?2.?9'], sy + 34 * u, true, '#1c7ed6');
    if (t >= t0 || mode === 'anchors') yy = bubble(["IF I'M NOT BACK", 'BY THURSDAY, CALL', 'THE COAST GUARD.'], yy, true, '#1c7ed6');
    if (mode === 'anchors') { const n = Math.min(9, Math.floor(1 + Math.max(0, t - t0) * 7)); const bw = sw * 0.62, cell = bw / 5; g2.fillStyle = '#343a40'; g2.beginPath(); g2.roundRect(sx + 5 * u, yy, bw, cell * 2 + 4 * u, 5 * u); g2.fill();
      for (let i = 0; i < n; i++) anchorIcon(sx + 5 * u + cell * (i % 5 + 0.5), yy + 2 * u + cell * (Math.floor(i / 5) + 0.5), cell * 0.75); } }
  else { strokeText('NO', sx + sw / 2, sy + sh * 0.36, 24 * u, '#ff6b6b', 'center', 0.08); strokeText('SIGNAL', sx + sw / 2, sy + sh * 0.36 + 22 * u, 20 * u, '#ff6b6b', 'center', 0.08); }
  g2.restore(); }
// paper close-ups (2D). mode: 'child' (the old ticket) | 'nums' (its faded numbers) | 'back' (crayon) | 'note' (Mr. Vale's card)
function paperCard(k, t, mode) { if (k <= 0) return; g2.save(); g2.globalAlpha = k;
  const note = mode === 'note'; const pw = W * (VERT ? 0.86 : 0.56), ph = pw * (note ? 0.62 : 0.5), x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.46) - ph / 2;
  g2.translate(W / 2, y + ph / 2); g2.rotate(note ? 0.02 : -0.04); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
  g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph); const u = pw / 100;
  if (note) { g2.fillStyle = '#f5ecd7'; g2.fillRect(x, y, pw, ph); g2.strokeStyle = 'rgba(160,140,100,0.5)'; g2.lineWidth = 0.4 * u; g2.strokeRect(x + 3 * u, y + 3 * u, pw - 6 * u, ph - 6 * u);
    g2.fillStyle = '#2f9e44'; g2.beginPath(); g2.arc(x + pw / 2, y + 9 * u, 4.5 * u, 0, 7); g2.fill(); g2.fillStyle = '#1f6f30'; g2.beginPath(); g2.arc(x + pw / 2, y + 9 * u, 2.6 * u, 0, 7); g2.fill();
    const txt = ['Day three will be', 'the hard one, Leo.']; const shown = Math.floor(clamp((t - 0) / 1.6) * 40);
    g2.fillStyle = '#1b2a3a'; g2.font = `italic ${8.5 * u}px Georgia, "Times New Roman", serif`; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    let c = 0; txt.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown - c)); c += l.length; g2.fillText(s, x + pw / 2 - (g2.measureText(l).width - g2.measureText(s).width) / 2, y + ph * (0.48 + i * 0.22)); });
  } else { g2.fillStyle = '#d9c9a0'; g2.fillRect(x, y, pw, ph); g2.fillStyle = 'rgba(120,95,50,0.25)'; [[0.2, 0.3, 18], [0.7, 0.6, 22], [0.45, 0.85, 14]].forEach(([a, b, r]) => { g2.beginPath(); g2.arc(x + pw * a, y + ph * b, r * u, 0, 7); g2.fill(); });
    if (mode === 'back') { const words = ['TAKE', 'ME', 'HOME']; g2.font = `${15 * u}px "Lucky"`; const tw = words.reduce((a, w) => a + g2.measureText(w).width, 0) + 10 * u; let xx = x + (pw - tw) / 2; g2.textAlign = 'left'; g2.textBaseline = 'middle';
      words.forEach((w, i) => { g2.save(); g2.translate(xx, y + ph * 0.5 + Math.sin(i * 2.1) * 3 * u); g2.rotate(Math.sin(i * 1.7) * 0.08); g2.fillStyle = '#e8590c'; g2.globalAlpha = k * 0.9; g2.fillText(w, 0, 0); g2.restore(); xx += g2.measureText(w).width + 5 * u; }); }
    else { g2.fillStyle = '#6b5a3a'; g2.fillRect(x, y, pw, 11 * u); g2.fillStyle = '#efe4c8'; g2.font = `${6 * u}px "Lucky"`; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.fillText('FERRY TICKET', x + 5 * u, y + 6 * u);
      g2.fillStyle = '#7a3b2e'; g2.font = `${12 * u}px "Lucky"`; g2.fillText('CHILD', x + 6 * u, y + 22 * u);
      g2.fillStyle = '#5c4b30'; g2.font = `${6 * u}px "Lucky"`; g2.fillText('DATE: 06 · 14 · 2006', x + 6 * u, y + 32 * u); g2.fillText('TO:', x + 6 * u, y + 41 * u);
      g2.fillStyle = 'rgba(70,60,90,0.75)'; g2.beginPath(); g2.ellipse(x + 34 * u, y + 41 * u, 16 * u, 4.5 * u, 0.05, 0, 7); g2.fill();
      g2.fillStyle = '#5c4b30'; g2.fillText('ISLAND', x + 54 * u, y + 41 * u);
      const hot = mode === 'nums'; if (hot) { g2.fillStyle = 'rgba(255,212,59,0.5)'; g2.fillRect(x + 4 * u, y + 44.5 * u, pw - 8 * u, 5 * u); }
      g2.fillStyle = hot ? '#7a3b2e' : 'rgba(92,75,48,0.6)'; g2.font = `${(hot ? 5 : 4.2) * u}px "Lucky"`; g2.fillText('N 4?.?7   W 1?2.?9', x + 6 * u, y + 47 * u);
      if (mode === 'child' && t > 1.2) { g2.strokeStyle = '#e03131'; g2.lineWidth = 1.2 * u; g2.beginPath(); g2.ellipse(x + 34 * u, y + 41 * u, 21 * u, 7 * u, 0.05, 0, 7 * clamp((t - 1.2) / 0.5)); g2.stroke(); } }
  }
  g2.restore(); }
// the words in the sand (a canvas texture on the beach)
const sandTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x: c.getContext('2d') }; return t; })();
const sandWrite = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), new THREE.MeshBasicMaterial({ map: sandTex, transparent: true, depthWrite: false })); sandWrite.rotation.x = -Math.PI / 2; scene.add(sandWrite);
const WRITE = { x: 4.4, z: 13.0 }, BOYW = { x: 6.2, z: 13.0 };
function drawSand(k, wash) { const { x } = sandTex.userData; x.clearRect(0, 0, 512, 160); x.lineCap = 'round'; x.lineJoin = 'round';
  const words = ["DON'T", 'TRUST']; x.font = '62px "Lucky"'; x.textBaseline = 'middle'; let cx = 18; const n = Math.floor(k * 14);
  let shown = 0; words.forEach(w => { for (const ch of w) { if (shown++ >= n) break; x.strokeStyle = 'rgba(40,32,24,0.85)'; x.lineWidth = 5; x.strokeText(ch, cx, 80); cx += x.measureText(ch).width + 2; } cx += 22; });
  if (n > 11) { x.globalAlpha = 1 - wash; x.strokeStyle = 'rgba(40,32,24,0.85)'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx, 60); x.lineTo(cx + 18, 100); x.lineTo(cx + 34, 62); x.lineTo(cx + 52, 100); x.moveTo(cx + 70, 98); x.lineTo(cx + 74, 60); x.stroke(); x.globalAlpha = 1; }
  sandTex.needsUpdate = true; }
function endCard(t, t0) { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.35)); g2.save(); g2.translate(W / 2, H * 0.28); g2.scale(k, k);
  strokeText('DAY 2 NEXT...', 0, -95, fit('DAY 2 NEXT...', 74, W * 0.86), '#ffd43b', 'center');
  g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }

// =====================================================================
// SCENES
// =====================================================================
const S = {};
// the wade: Leo and Gus side by side on the sandbar, heading for the island (-z)
function waders(z, t, amt = 0.6, rate = 5, o = {}) { const lx = sbX(z) - 0.6, gx = sbX(z + 0.4) + 0.7;
  put(leo, lx, 0, z, Math.PI); put(gus, gx, 0, z + 0.4, Math.PI); walkP(leo, t, amt, rate, o.leo || {}); walkP(gus, t + 0.4, amt, rate, o.gus || {}); return { lx, gx }; }

S[1] = (t, D) => { // hook: the tide sliding over the sandbar; then, on the empty beach ahead, a fire flares up
  const lvl = 0.12 + t * 0.012; island_('fog', 'fog', 0, 14, 95, lvl, 0.9); setWisps(t);
  const z = 32 - t * 0.35; const { lx, gx } = waders(z, t, 0.5, 4.5, { gus: { armR: -0.4 } }); look({ coat: true, wet: false });
  const stop = t > cs(2) - 0.2; if (stop) { pose(leo, { armL: -0.2, armR: -0.2, headY: 0.1 }); pose(gus, { armL: -0.3, armR: -0.5 }); face(leo, 'scared'); face(gus, 'scared'); } else { face(leo, 'worried'); face(gus, 'worried'); }
  holdOn('gloria', stop ? -0.5 : -0.4); ringAt(0, leo, lvl, t); ringAt(1, gus, lvl, t);
  const fk = ease(prog(t, cs(2) + 0.3, cs(2) + 1.1)); fireOn(t, fk, 1.6);
  tideEdge.visible = true; tideEdge.position.set(sbX(z - 3), lvl + 0.01, z - 3 - ((t * 1.4) % 4));
  if (t < 2.4) { const k = prog(t, 0, 2.4); cam(lx - 1.6 + k * 0.3, 0.45 + k * 0.1, z - 2.4, lx + 0.3, 0.25, z + 0.3, 50); }        // low over the water around his boots
  else if (t < cs(1)) { const k = ease(prog(t, 2.4, cs(1))); camLerp([lx + 2, 1.0, z + 5, lx, 0.8, z - 6, 50], [lx + 3, 4.5, z + 9, 0, 0.5, z - 14, 46], k); }   // rise: two small figures in the fog
  else if (t < cs(1) + 2.6) cam(lx - 5.0, 1.0, z - 1.2, lx + 0.6, 0.6, z + 0.2, 42);                                                // side tracking: the water climbing
  else if (t < cs(2)) cam(lx - 1.6, 1.6, z - 3.2, (lx + gx) / 2, 1.3, z, 40);                                                   // front two-shot
  else if (t < cs(2) + 1.6) faceCam(leo, 1.0, 34, 0.2);                                                                         // they stop and stare
  else { const k = ease(prog(t, cs(2) + 1.6, D)); const mx = (lx + gx) / 2; camLerp([mx, 2.6, z + 1.2, FIRE.x, 1.6, FIRE.z, 40], [mx, 2.4, z - 4, FIRE.x, 1.6, FIRE.z, 18], k); }   // push in on the fire
  return () => { vignette(0.35); if (!VERT) hud('DAY 1', t, 0.15, 70, TOPY - 10); hud('HIGH TIDE IN 20 MIN', t, 0.5, VERT ? W / 2 : 70, VERT ? TOPY + 70 : TOPY + 55, 44, '#ff8a3d', VERT ? 'center' : 'left'); caption(this_caps, t); };   // vertical: the assembler draws DAY 1
};

S[2] = (t, D) => { // the eighth time; the child's ticket; take me home; Gus in the doorway
  setSky('room'); fogR(30, 80); apt.visible = true; aptLight.intensity = 3; winLight.intensity = 4; winM.color.set(0xcfd8e3); look({ coat: false, pack: false });
  putIn(leo, apt, 0.6, 0, 0.3, Math.PI); const atTable = t < cs(4); const hold = t > cs(1) && atTable;
  if (atTable) { pose(leo, { sit: true, armR: hold ? -1.35 : -1.2, armL: -1.2, headX: 0.35 }); leo.position.y = 0.35; if (hold) holdOn('ticket', -1.35); tableTicket.visible = !hold; face(leo, t > cs(2) ? 'worried' : 'neutral'); }
  const doorOpen = ease(prog(t, cs(4) + 0.4, cs(4) + 1.2)); aptDoor.rotation.y = -doorOpen * 1.6;
  const gusIn = t > cs(5) + 0.8; const gk = ease(prog(t, cs(5) + 0.8, cs(5) + 2.0));
  putIn(gus, apt, -2.0, 0, lerp(-3.3, -1.6, gk), lerp(0, 0.4, gk)); look({ coat: false, pack: false }); gus.visible = t > cs(4) + 0.5;
  pose(gus, gusIn && gk < 1 ? { walk: t * 6, walkAmt: 0.5 } : (t > cs(6) ? { armL: -2.4, armR: -2.4, armLz: -0.5, armRz: 0.5 } : {})); face(gus, 'happy'); duffel.visible = !(t > cs(5) + 2.0); if (t > cs(5) + 2.0) { duffel.visible = false; }
  if (!atTable) { putIn(leo, apt, 0.8, 0, 0.6, -2.3); pose(leo, { armL: -0.2, armR: -0.2 }); face(leo, t > cs(6) ? 'neutral' : 'worried'); }
  const A = APT;
  if (t < 2.0) camA(2.6, 2.2, 2.8, 0.4, 1.0, -0.6, 46);
  else if (t < cs(1)) faceCam(leo, 1.0, 32, 0.25, 0.05);
  else if (t < cs(2)) camA(1.5, 1.8, 1.4, 0.5, 1.0, -0.4, 40);
  else if (t < cs(2) + 1.2) camA(1.5, 1.8, 1.4, 0.5, 1.0, -0.4, 40);
  else if (t < cs(3)) faceCam(leo, 0.9, 30, -0.2);
  else if (t < cs(4)) camA(-0.6, 1.5, 1.3, 0.6, 1.2, 0.2, 40);
  else if (t < cs(5)) { camA(0.5, 1.6, 1.6, -2.0, 1.2, -3.0, 44); }                                                             // the door opens: Gus fills it
  else if (t < cs(5) + 2.2) camA(-0.4, 1.9, 0.2, -2.0, 1.6, -2.4, 40);
  else if (t < cs(6)) faceCam(gus, 1.3, 34, 0.3);
  else if (t < cs(6) + 1.8) faceCam(gus, 1.5, 36, -0.2);
  else camA(1.2, 1.6, 2.9, -0.6, 1.1, -0.6, 42);                                                                                // two-shot: Leo deadpan
  return () => { vignette(0.3); if (t < cs(1)) hud('THE 8TH TIME', t, 0.3, W / 2, TOPY + 10, 66, '#ff6b6b', 'center');
    if (t > cs(1) + 0.3 && t < cs(3)) paperCard(ease(prog(t, cs(1) + 0.3, cs(1) + 0.55)), t - cs(2), 'child');
    if (t > cs(3) && t < cs(4)) paperCard(ease(prog(t, cs(3), cs(3) + 0.25)), t, 'back');
    nameTag('GUS', gus, t, cs(5) + 0.4, cs(6), '#e0a526');
    caption(this_caps, t); };
};

const SKIFF_H = { x: -1.5, z: 3.0 };   // skiff at the harbour (harbour coords)
S[3] = (t, D) => { // dawn harbour: the numbers; Brenda; the text to Mom; rule #8; nine anchors
  setSky('hdawn'); fogR(25, 120); water.visible = true; setWater(T_, 0, 0.4); harbour.visible = true; otherBoats.visible = true; hbLight.intensity = 3; setWisps(t * 0.5, HB.x, HB.z);
  skiff.visible = true; skiff.position.set(HB.x + SKIFF_H.x, 0.05 + Math.sin(t * 1.2) * 0.03, HB.z + SKIFF_H.z); skiff.rotation.set(0, 0, Math.sin(t) * 0.01);
  look({ coat: true, duffel: true });
  putIn(gus, harbour, 0.6, 1.28, 1.2, Math.PI / 2 + 0.6); const pat = t > cs(1) && t < cs(2); pose(gus, { armR: pat ? -1.4 + Math.abs(Math.sin(t * 6)) * 0.3 : -0.3 }); face(gus, 'happy');
  putIn(leo, harbour, -2.2, 1.28, 0.4, 0.4); const phone = t > cs(2); pose(leo, { armR: phone ? -1.25 : -0.3, armRz: phone ? 0.25 : 0, headX: phone ? 0.35 : 0 }); if (phone) holdOn('phone', -1.25);
  face(leo, t > cs(5) + 1.5 ? 'neutral' : (phone ? 'determined' : 'neutral'));
  if (t < cs(1)) { if (t < 1.8) camH(-12, 3, 9, -1, 1.5, 0, 42); else camH(-3.5, 2.6, 2.6, -2.2, 2.0, 0.4, 36); }
  else if (t < cs(2)) { if (t < cs(1) + 1.8) camH(4.5, 3.0, 7.0, 0.0, 1.6, 2.2, 40); else camH(-4.5, 3.5, 7.5, 0.2, 1.0, 2.6, 44); }
  else if (t < cs(3)) camH(-0.6, 2.6, 2.4, -2.2, 2.2, 0.4, 36);
  else if (t < cs(4)) camH(-2.4, 3.6, 1.5, -2.2, 2.0, 0.3, 40);
  else if (t < cs(5)) { const k = prog(t, cs(4), cs(5)); camH(-14 + k * 3, 5, 10, 0, 1, 1, 42); }
  else if (t < cs(5) + 2.4) camH(-2.4, 3.6, 1.5, -2.2, 2.0, 0.3, 40);
  else { faceCam(leo, 0.95, 30, 0.15); }
  return () => { vignette(0.3); if (t < cs(1)) { hud('DAWN', t, 0.2, 70, TOPY - 10); if (t > 1.8) paperCard(ease(prog(t, 1.8, 2.05)), t, 'nums'); }
    nameTag('BRENDA', skiff.children[1], t, cs(1) + 0.6, cs(2) - 0.1, '#74c0fc');
    if (t > cs(2) && t < cs(4)) phoneCard(ease(prog(t, cs(2), cs(2) + 0.25)), t, 'sent', cs(3));
    ruleCard(t, cs(4) + 0.1, cs(5) - 0.15);
    if (t > cs(5) && t < cs(5) + 2.4) phoneCard(ease(prog(t, cs(5), cs(5) + 0.25)), t, 'anchors', cs(5) + 0.4);
    caption(this_caps, t); };
};
// the skiff's 'BRENDA' tag uses a hull mesh as its anchor; give it a headG-like handle
skiff.children[1].userData.headG = skiff.children[1];

const SEA = new THREE.Vector3(60, 0, 120);
S[4] = (t, D) => { // fog like a wall; the motor dies; no signal; the scrape and the water through the floor
  setSky('fog'); fogR(6, 55); water.visible = true; setWater(T_, 0, 0.35); setWisps(t * 0.8, SEA.x, SEA.z - 40);
  const hit = cs(3) + 0.6; const kick = t > hit ? Math.exp(-(t - hit) * 1.8) : 0; shake = kick * 0.06;
  skiff.visible = true; skiff.position.set(SEA.x - t * 0.15, 0.04 + Math.sin(t * 0.9) * 0.03, SEA.z); skiff.rotation.set(kick * 0.06, 0.3, Math.sin(t * 0.7) * 0.015 + kick * 0.05);
  look({ coat: true }); putIn(leo, skiff, 0.6, 0.2, 0.2, -Math.PI / 2 + 0.3); pose(leo, { sit: true, armL: -0.5, armR: -0.5 }); leo.position.y = 0.55;
  const whisper = t > cs(1) + 1.0 && t < cs(2) + 0.5; putIn(gus, skiff, -1.6, 0.2, 0, whisper ? -Math.PI / 2 : Math.PI / 2); pose(gus, whisper ? { sit: true, lean: 0.5, armR: -1.2, headZ: 0.5 } : { sit: true, armL: -0.5, armR: -0.5 }); gus.position.y = 0.55;
  face(gus, whisper ? 'worried' : 'neutral'); face(leo, t > hit ? 'scared' : (t > cs(2) ? 'worried' : 'neutral'));
  const water_ = t > hit ? clamp((t - hit) / 3) : 0; bilge.visible = water_ > 0; bilge.position.y = 0.15 + water_ * 0.12; bubble(t > hit ? 1 : 0, t, 0.3, 0.1, 0.17, 0.6);
  skiff.updateMatrixWorld(); const sp = skiff.position;
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(sp.x + 14 - k * 3, 3.5, sp.z + 12 - k * 3, sp.x, 0.6, sp.z, 40); }
  else if (t < cs(1) + 1.2) cam(sp.x - 6, 1.6, sp.z + 3, sp.x - 1.5, 0.9, sp.z, 36);
  else if (t < cs(2)) { const p = new THREE.Vector3(-2.5, 1.9, 3.8).applyMatrix4(skiff.matrixWorld), q = new THREE.Vector3(-2.1, 1.0, 0).applyMatrix4(skiff.matrixWorld); cam(p.x, p.y, p.z, q.x, q.y, q.z, 36); }   // Gus's ear to the motor
  else if (t < cs(2) + 1.8) cam(sp.x + 2.5, 2.4, sp.z + 2.5, sp.x, 1.2, sp.z, 42);
  else if (t < cs(3)) { const k = prog(t, cs(2) + 1.8, cs(3)); cam(sp.x + 10, 14 + k * 4, sp.z + 6, sp.x, 0, sp.z, 40); }       // a tiny boat in grey nothing
  else if (t < hit + 1.0) cam(sp.x + 6, 1.4, sp.z - 4, sp.x, 0.6, sp.z, 40);
  else { const p = new THREE.Vector3(-0.5, 1.5, 0.45).applyMatrix4(skiff.matrixWorld), q = new THREE.Vector3(0.3, 0.15, 0).applyMatrix4(skiff.matrixWorld); cam(p.x, p.y, p.z, q.x, q.y, q.z, 40); }   // water bubbling through the boards
  return () => { vignette(0.4); if (t > cs(2) && t < cs(2) + 1.8) phoneCard(ease(prog(t, cs(2), cs(2) + 0.25)), t, 'nosignal'); if (t > cs(2) + 1.8 && t < cs(3)) hud('NO SIGNAL', t, cs(2) + 1.9, W / 2, TOPY - 10, 64, '#ff6b6b', 'center');
    caption(this_caps, t); };
};

const SKZ = 66;
function skiffAground(t) { skiff.visible = true; skiff.position.set(sbX(SKZ) + 0.5, 0.02, SKZ); skiff.rotation.set(0.04, 0.4, 0.1); skiff.userData.hole.visible = true; }
S[5] = (t, D) => { // low tide: the hole; the island in the fog; Gus's hat comes off; they start walking
  island_('fog', 'fog', 0, 12, 90, -0.28, 0.6); setWisps(t, 0, 30); skiffAground(t);
  bubble(t < cs(1) ? 1 : 0.4, t, 0.6, 1.0, 0.28, 0.2, true);
  look({ coat: true, hat: t < cs(2) + 1.2 });
  const walking = t > cs(3); const wk = prog(t, cs(3), D);
  if (!walking) { put(leo, sbX(SKZ) - 0.6, 0, SKZ - 1.6, Math.PI - 0.3); put(gus, sbX(SKZ) + 1.4, 0, SKZ - 1.4, Math.PI + 0.4); pose(leo, { armL: -0.2, armR: -0.2 }); }
  else { const z = SKZ - 2 - wk * 6; waders(z, t, 0.7, 6); }
  const hatOff = t > cs(2) + 1.2 && !walking; pose(gus, hatOff ? { armR: -0.9, armL: -0.3, headX: 0.25 } : (walking ? { walk: t * 6, walkAmt: 0.7 } : { armL: -0.3, armR: -0.3 })); if (hatOff) holdOn('hat', -0.9);
  if (!walking && t > cs(2)) { const k = ease(prog(t, cs(2) + 0.4, cs(2) + 1.2)); if (t < cs(2) + 1.2) pose(gus, { armR: -2.8 * k, armRz: 0.3 * k }); }
  face(leo, 'worried'); face(gus, t > cs(2) ? 'scared' : 'worried');
  skiff.updateMatrixWorld(); const hp = new THREE.Vector3(0.6, 0.28, 0.85).applyMatrix4(skiff.matrixWorld);
  if (t < 2.4) cam(hp.x + 0.9, hp.y + 0.55, hp.z + 2.2, hp.x, hp.y, hp.z, 38);                                                       // the fist-sized hole
  else if (t < cs(1)) cam(hp.x + 3, 1.6, hp.z + 3.5, sbX(SKZ), 0.6, SKZ, 44);
  else if (t < cs(2)) { const k = ease(prog(t, cs(1), cs(2))); camLerp([sbX(SKZ) + 1, 1.8, SKZ + 5, 0, 2.5, 0, 34], [sbX(SKZ) + 0.6, 1.9, SKZ + 3, 0, 2.5, 0, 26], k); }   // the island rising out of the fog
  else if (t < cs(3)) faceCam(gus, 1.3, 34, 0.25);
  else { const k = prog(t, cs(3), D); cam(sbX(SKZ) + 3.5, 2.2, SKZ + 4 - k, sbX(SKZ - 6), 0.8, SKZ - 6 - k * 4, 44); }
  return () => { vignette(0.35); if (t > cs(3)) hud('1/2 MILE TO SHORE', t, cs(3) + 0.3, W / 2, TOPY - 10, 60, '#ffd43b', 'center'); caption(this_caps, t); };
};

S[6] = (t, D) => { // the tide turns: ankles, shins, knees, waist; Gloria held high; the fire flares up ahead
  const lvl = lerp(0.08, 0.78, ease(prog(t, cs(0) + 1, cs(5) + 0.5))); island_('fog', 'fog', 0, 14, 95, lvl, 1.0); setWisps(t, 0, 20);
  const z = 34 - t * 0.5; const deep = lvl > 0.5; const { lx, gx } = waders(z, t, deep ? 0.35 : 0.6, deep ? 3.5 : 5); look({ coat: false, wet: lvl > 0.3, hat: false });
  const up = t > cs(2) - 0.2 && t < cs(7); pose(gus, { walk: t * 4, walkAmt: deep ? 0.35 : 0.6, armR: up ? -3.0 : -0.4, headY: t > cs(3) + 1.0 && t < cs(4) ? Math.sin(t * 9) * 0.5 : 0 }); holdOn('gloria', up ? -3.0 : -0.4);
  if (t > cs(5) && t < cs(6)) pose(leo, { walk: t * 4, walkAmt: 0.3, armR: -1.5, armRz: -0.8 }); else if (deep) pose(leo, { walk: t * 4, walkAmt: 0.35, armL: -0.6, armR: -0.6, armLz: 0.4, armRz: -0.4 });
  face(leo, t > cs(7) ? 'scared' : (t > cs(3) ? 'worried' : 'determined')); face(gus, t > cs(4) && t < cs(5) ? 'determined' : (t > cs(6) ? 'determined' : 'worried'));
  ringAt(0, leo, lvl, t); ringAt(1, gus, lvl, t); tideEdge.visible = t < cs(1) + 1; tideEdge.position.set(sbX(z) - 4 + t * 1.6, lvl + 0.01, z - 1); tideEdge.rotation.y = Math.PI / 2;
  const fk = ease(prog(t, cs(7) + 0.4, cs(7) + 1.0)); fireOn(t, fk, 1.6);
  const LH = 1.7, GH = 1.85;
  if (t < cs(1)) { if (t < 2.2) cam(lx + 6, 1.2, z + 1, lx, 0.4, z, 44); else cam(lx - 4, 0.6, z - 2, lx + 1, 0.2, z + 1, 44); }    // water sliding in over the sand
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); cam(lx - 3.6, 0.9, z - 0.6 - k * 0.5, lx + 0.5, 0.55, z, 40); }            // side, low: the water climbing their legs
  else if (t < cs(3)) cam(gx + 2.0, 1.3, z - 2.6, gx, 2.1, z, 40);                                                       // Gloria held high against the sky
  else if (t < cs(4)) cam(lx - 1.6, 1.9, z - 4.6, (lx + gx) / 2, 1.4, z, 38);
  else if (t < cs(5)) faceCam(gus, 1.3, 32, -0.2);
  else if (t < cs(6)) cam(lx - 5.0, 1.4, z - 1.6, lx + 0.6, 0.9, z, 40);
  else if (t < cs(7)) faceCam(gus, 1.2, 30, 0.25);
  else { const k = ease(prog(t, cs(7), D)); const mx = (lx + gx) / 2; camLerp([mx, 3.0, z + 1.2, FIRE.x, 1.6, FIRE.z, 38], [mx, 2.8, z - 1.5, FIRE.x, 1.6, FIRE.z, 20], k); }   // hard cut: the fire on the empty beach
  return () => { vignette(0.35); if (t > cs(1) && t < cs(7)) hud('HIGH TIDE IN 5 MIN', t, cs(1) + 0.2, W / 2, TOPY - 10, 56, '#ff6b6b', 'center'); nameTag('GLORIA', held.gloria, t, cs(2) + 0.6, cs(3) - 0.1, '#ff8a3d'); caption(this_caps, t); };
};
held.gloria.userData.headG = held.gloria;

S[7] = (t, D) => { // bags over their heads; ashore; the fire with nobody; the small footprints
  island_('late', 'late', 0, 22, 120, 0.62, 0.8); setWisps(t * 0.5, 0, 10);
  const wade = t < cs(1) + 0.8; look({ coat: false, wet: true, hat: false, packUp: wade, duffel: true });
  fireOn(t, 1, 1.2); printsBeach.visible = true;
  if (wade) { const k = prog(t, 0, cs(1) + 0.8); const z = lerp(17.5, 13.6, k); put(leo, sbX(z) - 0.5, Math.max(gy(sbX(z) - 0.5, z), 0), z, Math.PI - 0.1); put(gus, sbX(z) + 0.8, Math.max(gy(sbX(z) + 0.8, z), 0), z + 0.5, Math.PI + 0.1);
    pose(leo, { walk: t * 4, walkAmt: 0.35, armL: -2.9, armR: -2.9 }); pose(gus, { walk: t * 4 + 1, walkAmt: 0.35, armL: -2.9, armR: -2.9 }); duffel.position.set(0, 6.2, 0); duffel.rotation.set(0, Math.PI / 2, 0);
    ringAt(0, leo, 0.62, t); ringAt(1, gus, 0.62, t); }
  else { duffel.position.set(1.3, 3.9, -0.2); duffel.rotation.set(0.2, 0, 0); const k = ease(prog(t, cs(1) + 0.8, cs(2)));
    putG(gus, lerp(1.0, FIRE.x + 1.2, k), lerp(12.6, FIRE.z + 0.6, k), Math.PI - 0.6 * k); walkP(gus, t, k < 1 ? 0.5 : 0, 5, { lean: 0.25 });
    const kneel = t > cs(3); if (kneel) { putG(leo, FIRE.x + 1.3, FIRE.z - 0.9, -2.4); pose(leo, { sit: true, lean: 0.2, armR: -1.0, headX: 0.1 }); leo.position.y -= 0.15; }
    else { putG(leo, lerp(0.3, FIRE.x - 0.6, k), lerp(12.6, FIRE.z + 0.9, k), Math.PI + 0.2); walkP(leo, t, k < 1 ? 0.5 : 0, 5, { lean: 0.25 }); }
    face(leo, kneel ? 'scared' : 'worried'); face(gus, 'worried'); }
  const pb = printsBeach.children;
  if (t < cs(1)) camI(1.0, 0.9, 10.6, 0.5, 0.9, 16, 48);                                                                                // low on the beach: they come out of the water
  else if (t < cs(2)) camI(4.2, 1.6, 14.5, FIRE.x, 0.8, FIRE.z, 44);
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); camI(9 - k, 4.2, 17, FIRE.x - 2, 0.5, FIRE.z - 2, 42); }                       // the fire and the empty beach
  else if (t < cs(4)) { const p = pb[8].position; cam(p.x - 1.1, p.y + 0.9, p.z + 0.9, pb[13].position.x, pb[13].position.y, pb[13].position.z, 40); }     // the small footprints
  else if (t < cs(4) + 1.8) faceCam(leo, 0.9, 30, 0.2);
  else { const k = ease(prog(t, cs(4) + 1.8, D)); camILerp([FIRE.x - 0.4, 1.2, FIRE.z - 0.6, -1.6, 0.8, 5.4, 44], [0.8, 1.6, 7.6, -1.4, 0.3, 5.6, 38], k); }   // along the prints into the dark trees
  return () => { vignette(0.35); caption(this_caps, t); };
};

S[8] = (t, D) => { // Gus kisses the sand; four minutes later; a branch snaps
  island_('late', 'late', 0, 22, 120, 0.62, 0.8); fireOn(t, 1, 1.2); printsBeach.visible = true; look({ pack: false, coat: false, wet: true, hat: false, duffel: false });
  const later = t > cs(2); const snap = t > cs(3) + 0.3;
  putG(leo, FIRE.x - 0.9, FIRE.z + 0.7, Math.PI + 0.5); pose(leo, { armL: -0.2, armR: -0.2, headY: snap ? 0.9 : 0 }); face(leo, snap ? 'scared' : (later ? 'neutral' : 'happy'));
  if (!later) { putG(gus, FIRE.x + 1.4, FIRE.z + 1.0, Math.PI - 0.3); const kiss = t < cs(1); pose(gus, { sit: true, lean: kiss ? 0.95 : 0.2, armL: kiss ? -1.3 : -2.5, armR: kiss ? -1.3 : -2.5, armLz: kiss ? 0 : -0.4, armRz: kiss ? 0 : 0.4 }); gus.position.y -= 0.2; face(gus, 'happy'); }
  else { putG(gus, FIRE.x + 1.4, FIRE.z + 0.6, Math.PI - 0.5); const shakeB = Math.sin(t * 14) * 0.25; gus.userData.legL.rotation.x = -1.0;
    pose(gus, { armL: -1.0 + shakeB, armR: -0.9, headX: 0.45, headY: snap ? -1.0 : 0 }); gus.userData.legL.rotation.x = snap ? 0 : -1.1; face(gus, snap ? 'scared' : 'worried'); }
  if (t < cs(1)) camI(3.5, 0.55, 8.9, FIRE.x + 1.4, 0.3, FIRE.z + 1.0, 40);
  else if (t < cs(2)) faceCam(gus, 1.3, 32, 0.2, -0.1);
  else if (t < cs(3)) camI(FIRE.x + 4.6, 1.6, FIRE.z - 1.8, FIRE.x + 1.4, 0.9, FIRE.z + 0.6, 40);
  else if (t < cs(3) + 0.35) { const k = prog(t, cs(3), cs(3) + 0.35); camI(FIRE.x + 1, 1.5, FIRE.z + 3.5, lerp(FIRE.x, -3, k), 1.3, lerp(FIRE.z, 5, k), 44); }      // whip to the trees
  else if (t < cs(3) + 1.7) camI(FIRE.x + 1, 1.6, FIRE.z + 3.0, -2.6, 1.6, 4.6, 40);
  else camI(0.6, 1.6, 6.6, FIRE.x - 0.5, 1.2, FIRE.z, 40);                                                                        // from the trees: the two of them frozen
  return () => { vignette(0.35); if (later && t < cs(3)) hud('4 MINUTES LATER', t, cs(2) + 0.1, W / 2, TOPY - 10, 60, '#ffd43b', 'center'); caption(this_caps, t); };
};

const RUTH_P = { x: -0.2, z: 7.0 }, THEO_P = { x: 1.0, z: 6.4 };
S[9] = (t, D) => { // Ruth steps out with her stick raised; "You look terrible for a rescue"; Theo; the seaplane; the watch
  island_('late', 'late', 0, 24, 130, 0.62, 0.8); fireOn(t, 1, 1.2); look({ pack: false, coat: false, wet: true, hat: false, duffel: false, bin: t > cs(2) + 0.8 && t < cs(3) });
  putG(leo, FIRE.x - 0.7, FIRE.z + 0.4, -2.3); pose(leo, { armL: -0.2, armR: -0.2 }); face(leo, t < cs(2) ? 'worried' : 'neutral');
  putG(gus, FIRE.x + 0.4, FIRE.z + 1.1, -2.6); pose(gus, { armL: -0.3, armR: t < cs(1) ? -1.6 : -0.3 }); face(gus, t < cs(1) ? 'scared' : 'neutral');
  const rk = ease(prog(t, 0.2, 2.0)); putG(ruth, lerp(RUTH_P.x - 1.2, RUTH_P.x, rk), lerp(RUTH_P.z - 1.6, RUTH_P.z, rk), 0.75);
  const binUp = t > cs(2) + 0.8 && t < cs(3); pose(ruth, rk < 1 ? { walk: t * 5, walkAmt: 0.5, armR: -1.7 } : (binUp ? { armL: -2.1, armR: -2.1, armLz: 0.3, armRz: -0.3 } : { armR: t < cs(2) ? -1.6 : -0.3 }));
  holdOn('rstick', binUp ? -2.1 : (t < cs(2) ? -1.6 : -0.3)); held.rstick.visible = !binUp; face(ruth, 'determined');
  const tk = ease(prog(t, cs(3), cs(3) + 1.8)); const watch = t > cs(5) + 0.3;
  putG(theo, lerp(THEO_P.x - 1.3, THEO_P.x, tk), lerp(THEO_P.z - 1.8, THEO_P.z, tk), 0.25); theo.visible = t > cs(3) - 0.1;
  pose(theo, tk < 1 && tk > 0 ? { walk: t * 5, walkAmt: 0.5 } : (watch ? { armL: -1.4, armLz: -0.5, headX: 0.45, headY: 0.25 } : {})); face(theo, 'neutral');
  if (t < cs(1)) { const k = ease(prog(t, 0, cs(1))); cam(1.16, ruth.position.y + 0.5, 8.46, ruth.position.x, ruth.position.y + 1.3, ruth.position.z, 44 - k * 4); }     // low angle: Ruth, stick out
  else if (t < cs(2)) faceCam(ruth, 0.95, 30, 0.15);
  else if (t < cs(3)) camI(1.6, 1.5, 8.2, RUTH_P.x, 1.3, RUTH_P.z, 38);
  else if (t < cs(4)) camI(3.4, 1.7, 8.6, (THEO_P.x + RUTH_P.x) / 2, 1.1, (THEO_P.z + RUTH_P.z) / 2, 42);
  else if (t < cs(5)) { const k = prog(t, cs(4), cs(5)); camI(-14 - k, 2.4, 8, PLANE.x, 1.0, PLANE.z, 40); }                     // across the lagoon: the seaplane tipped on one float
  else if (t < cs(5) + 1.0) faceCam(theo, 1.2, 34, -0.3);
  else faceCam(theo, 1.05, 40, 0.3, -0.2);   // the watch
  return () => { vignette(0.35); nameTag('RUTH', ruth, t, 0.6, cs(2) + 2.0, '#ffa8a8'); nameTag('THEO', theo, t, cs(3) + 0.8, cs(4), '#ffc078'); caption(this_caps, t); };
};

function circle(t, o = {}) { // the four around the fire, by angle (0 = sea side)
  const P = [[leo, 2.2], [gus, 0.9], [ruth, -0.6], [theo, -2.0]]; P.forEach(([p, a]) => { const x = FIRE.x + Math.sin(a) * 1.5, z = FIRE.z + Math.cos(a) * 1.5; putG(p, x, z, a + Math.PI); pose(p, { sit: true, armL: -0.6, armR: -0.6 }); p.position.y -= 0.25; });
  return P; }
S[10] = (t, D) => { // nobody lit it; four faces at the fire; the last drop of water
  const late = prog(t, 0, D); island_('late', 'idusk', late * 0.5, 24, 130, 0.62, 0.7); fireOn(t, 1, 1.4); look({ pack: false, coat: false, wet: true, hat: false, duffel: false });
  circle(t); face(leo, t > cs(3) ? 'worried' : 'neutral'); face(gus, t > cs(2) ? 'scared' : 'neutral'); face(ruth, 'determined'); face(theo, t > cs(2) ? 'worried' : 'neutral');
  const bottleT = t > cs(4) && t < cs(5); if (bottleT) { pose(ruth, { sit: true, armR: -2.6, armL: -0.6 }); holdOn('bottle', -2.6); held.bottle.rotation.x = Math.PI - 2.6; held.bottle.visible = true; }
  drop.visible = bottleT; if (bottleT) { held.bottle.children[0].updateWorldMatrix(true, true); const bp = new THREE.Vector3(0, -0.35, 0).applyMatrix4(held.bottle.children[0].matrixWorld); const ph = ((t - cs(4)) % 1.4) / 1.4; drop.position.set(bp.x, bp.y - ph * ph * 1.2, bp.z); }
  if (t < 2.0) camI(FIRE.x + 4.5, 2.4, FIRE.z + 2.0, FIRE.x, 0.6, FIRE.z, 42);
  else if (t < cs(1)) faceCam(leo, 1.0, 32, 0.25, -0.05);
  else if (t < cs(2)) faceCam(ruth, 0.75, 36, -0.1, -0.05);
  else if (t < cs(3)) { const k = ease(prog(t, cs(2), cs(3))); camILerp([FIRE.x, 0.9, FIRE.z - 3.2, FIRE.x, 0.7, FIRE.z + 1.5, 46], [FIRE.x, 0.75, FIRE.z - 1.6, FIRE.x, 0.7, FIRE.z + 1.5, 40], k); }   // over the flames to the faces
  else if (t < cs(4)) { const k = prog(t, cs(3), cs(4)); camI(FIRE.x + 12, 9 + k, FIRE.z + 10, FIRE.x - 3, 1, FIRE.z - 4, 40); }         // high: the beach, the dark trees
  else if (t < cs(5)) faceCam(ruth, 1.3, 42, 0.35, 0.15);   // the empty bottle, one drop
  else if (t < cs(5) + 1.8) faceCam(leo, 0.95, 32, -0.2);
  else camI(FIRE.x + 2.5, 2.8, FIRE.z + 3, -3, 3.0, -3, 40);                                                                          // looking inland, the light going
  return () => { vignette(0.35); if (t > cs(4)) { hud('NO WATER', t, cs(4) + 0.4, 70, TOPY - 10, 64, '#ff6b6b'); hud('SUNSET IN 1 HR', t, cs(5), 70, TOPY + (VERT ? 60 : 55), 48, '#ffd43b'); } caption(this_caps, t); };
};

S[11] = (t, D) => { // dusk: up the path behind Theo; the tank; a new padlock; the prints stop at the tap; Leo looks at Theo
  island_('idusk', 'idusk', 0, 26, 130, 0.62, 0.6); look({ pack: false, coat: false, wet: true, hat: false, duffel: false }); printsTap.visible = true; printsBeach.visible = t < cs(1);
  const atTop = t > cs(3); const k = atTop ? 1 : ease(prog(t, 0.3, cs(3)));
  const order = [[theo, 0], [leo, 0.07], [gus, 0.13], [ruth, 0.19]];
  if (!atTop) order.forEach(([p, lag]) => { const a = pathAt(k - lag); putG(p, a.x, a.z, a.ry); walkP(p, t + lag * 10, 0.6, 5.5); });
  else { tank.updateMatrixWorld(); const sp = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(tank.matrixWorld);
    [[theo, -0.9, 3.4, 0.2], [leo, 1.6, 3.6, -0.3], [gus, 2.8, 4.4, -0.8], [ruth, 0.3, 4.6, 0.1]].forEach(([p, x, z, ry]) => { const w = sp(x, z); putG(p, w.x, w.z, tank.rotation.y + Math.PI + ry); pose(p, {}); }); }
  if (t > cs(2) && t < cs(3)) { pose(theo, { walk: t * 5.5, walkAmt: 0.6, headY: 2.2 }); }
  const sus = t > cs(6); if (sus) { const a2t = Math.atan2(theo.position.x - leo.position.x, theo.position.z - leo.position.z); leo.rotation.y = a2t; theo.rotation.y = a2t + Math.PI + (t > cs(6) + 1.5 ? 1.5 : 0); }
  face(leo, sus ? 'determined' : 'worried'); face(theo, sus ? 'worried' : 'neutral'); face(gus, 'worried'); face(ruth, 'neutral');
  const dropK = t > cs(5); drop.visible = dropK; if (dropK) { const tw = tapWorld(); const ph = ((t - cs(5)) % 1.1) / 1.1; drop.position.set(tw.x, tw.y + 0.05 - ph * ph * 0.65, tw.z); }
  tank.updateMatrixWorld(); const TP = new THREE.Vector3(0, 1.0, 0).applyMatrix4(tank.matrixWorld); const lockP = new THREE.Vector3(1.2, 2.25, 0).applyMatrix4(tank.matrixWorld); const tapP = tapWorld();
  if (t < cs(1)) { const p = printsBeach.children[12].position; cam(0.8, p.y + 2.4, 7.6, p.x - 0.3, p.y + 0.2, p.z - 1.5, 44); }
  else if (t < cs(2)) { const a = pathAt(k + 0.14); cam(a.x + 0.3, gs(a.x, a.z) + 1.7, a.z, theo.position.x, theo.position.y + 1.2, theo.position.z, 46); }   // tracking shot: Theo leads up the path, the others behind
  else if (t < cs(3)) faceCam(theo, 1.4, 34, 0.4);
  else if (t < cs(4)) { const k2 = ease(prog(t, cs(3), cs(4))); const s = new THREE.Vector3(0.8, 0.3, 4.2).applyMatrix4(tank.matrixWorld); cam(s.x, s.y + 0.1 + k2 * 0.3, s.z, TP.x, TP.y + 0.9, TP.z, 44); }   // the tank against the orange sky
  else if (t < cs(5)) cam(lockP.x + 0.55, lockP.y + 0.35, lockP.z + 0.4, lockP.x, lockP.y, lockP.z, 30);                          // the shiny new padlock
  else if (t < cs(6)) { const p = printsTap.children[6].position; cam(p.x + 0.7, p.y + 0.9, p.z + 1.3, tapP.x, p.y + 0.15, tapP.z, 40); }   // the prints end at the tap
  else if (t < cs(6) + 1.6) faceCam(leo, 0.75, 34, 0.15);
  else faceCam(theo, 0.75, 34, -0.15);
  return () => { vignette(0.4); caption(this_caps, t); };
};

S[12] = (t, D) => { // Kevin: water from the tap, boiled hard in the coals; passed round; night falls
  const atTap = t < cs(1); look({ pack: false, coat: false, wet: false, hat: false, duffel: false });
  if (atTap) { island_('idusk', 'idusk', 0, 26, 130, 0.62, 0.6); tank.updateMatrixWorld(); const tw = tapWorld(); const g = new THREE.Vector3(0.9, 0, 2.5).applyMatrix4(tank.matrixWorld);
    const g2_ = new THREE.Vector3(1.8, 0, 1.75).applyMatrix4(tank.matrixWorld); putG(gus, g2_.x, g2_.z, Math.atan2(tw.x - g2_.x, tw.z - g2_.z)); pose(gus, { armR: -1.15, headX: 0.4 }); holdOn('kevin', -1.15); face(gus, 'determined');
    const p2 = new THREE.Vector3(2.0, 0, 3.0).applyMatrix4(tank.matrixWorld); putG(leo, p2.x, p2.z, tank.rotation.y + Math.PI + 0.6); face(leo, 'neutral');
    drop.visible = true; const ph = (t * 3) % 1; drop.position.set(tw.x, tw.y - ph * 0.15, tw.z);
    const cA = new THREE.Vector3(-0.6, 1.8, 4.4).applyMatrix4(tank.matrixWorld), cB = new THREE.Vector3(0.0, 1.0, 2.7).applyMatrix4(tank.matrixWorld);
    if (t < 1.8) cam(cA.x, cA.y, cA.z, tw.x, tw.y, tw.z, 40); else cam(cB.x, cB.y, cB.z, tw.x, tw.y - 0.1, tw.z, 34); }
  else { const n = prog(t, cs(1), D); island_('idusk', 'inight', ease(n), 18, 110, 0.62, 0.5); fireOn(t, 1, 0.85);
    circle(t); face(leo, t > cs(2) && t < cs(3) ? 'neutral' : 'happy'); face(ruth, 'neutral'); face(theo, 'neutral'); face(gus, t > cs(1) + 1.5 ? 'happy' : 'determined');
    kevinFire.visible = t < cs(3); kevinFire.position.set(FIRE.x + 0.62, gy(FIRE.x, FIRE.z) + 0.3, FIRE.z + 0.4); boilAnim(t, ease(prog(t, cs(1) + 0.4, cs(1) + 1.5)));
    const trophy = t > cs(3) && t < cs(4); if (trophy) { pose(gus, { armR: -3.0, armL: -0.6 }); holdOn('kevin', -3.0); gus.position.y += 0.25; pose(gus, { armR: -3.0, armL: -0.6, sit: false }); putG(gus, FIRE.x + Math.sin(0.9) * 1.5, FIRE.z + Math.cos(0.9) * 1.5, 0.9 + Math.PI); }
    if (t > cs(4)) { const order = [gus, ruth, theo, leo]; const i = Math.min(3, Math.floor(prog(t, cs(4), cs(4) + 3.2) * 4)); const p = order[i]; pose(p, { sit: true, armR: -1.3, armL: -0.6 }); holdOn('kevin', -1.3); held.kevin.parent.remove(held.kevin); p.userData.armR.add(held.kevin); }
    const kp = kevinFire.position;
    if (t < cs(1) + 2.2) { [leo, ruth, theo, gus].forEach(p => p.visible = false); cam(FIRE.x + 1.5, kp.y + 0.45, FIRE.z + 1.15, kp.x, kp.y + 0.03, kp.z, 34); }                                     // water rolling in the mug
    else if (t < cs(2)) camI(FIRE.x + 3.5, 1.5, FIRE.z + 2.5, FIRE.x, 0.6, FIRE.z, 40);
    else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); camI(FIRE.x + 0.1, 1.4, FIRE.z - 3.4 + k * 0.4, FIRE.x, 0.6, FIRE.z, 40); }
    else if (t < cs(4)) faceCam(gus, 1.3, 40, 0.2, 0.25);                                                                             // Kevin held up like a trophy
    else if (t < cs(4) + 2.8) camI(FIRE.x + 0.3, 1.9, FIRE.z - 2.6, FIRE.x, 0.7, FIRE.z + 0.5, 46);                                    // the mug passing hand to hand
    else { const k = ease(prog(t, cs(4) + 2.8, D)); camI(FIRE.x + 6 + k * 4, 3 + k * 3, FIRE.z + 6 + k * 3, FIRE.x, 1.5 + k * 2, FIRE.z - 2, 44); } }   // the sky going dark
  return () => { vignette(0.4); nameTag('KEVIN', kevinFire, t, cs(3) - 1.6, cs(3) - 0.1, '#b8bec4'); if (t > cs(4) + 2.8) hud('NIGHT 1', t, cs(4) + 2.9, 70, TOPY - 10); caption(this_caps, t); };
};
kevinFire.userData.headG = kevinFire;

function sleepers(t, theoThere = true) { const P = [[leo, 2.2], [gus, 0.9], [ruth, -0.6], [theo, -2.0]];
  P.forEach(([p, a]) => { const x = FIRE.x + Math.sin(a) * 1.7, z = FIRE.z + Math.cos(a) * 1.7; putG(p, x, z, a + Math.PI / 2, 0.05); pose(p, { lie: true }); face(p, 'sleep'); p.rotation.set(0, a + Math.PI / 2, 0); });
  if (!theoThere) theo.visible = false; }
const nook = box(0.9, 0.03, 1.9, mat(0x6f6a62)); scene.add(nook);
S[13] = (t, D) => { // 3 a.m.: the low fire; Leo wakes; a cream envelope with green wax on his bag; "Day three will be the hard one, Leo."
  island_('inight', 'inight', 0, 14, 100, -0.5, 0.5); fireOn(t, 0.45, 1.3); look({ pack: false, coat: false, wet: false, hat: false, duffel: false }); sleepers(t);
  const awake = t > cs(1) + 0.8; const sitUp = t > cs(3) + 0.2; const a = 2.2; const lx = FIRE.x + Math.sin(a) * 1.7, lz = FIRE.z + Math.cos(a) * 1.7;
  if (awake) face(leo, t > cs(5) ? 'worried' : 'scared');
  if (sitUp) { putG(leo, lx, lz, a + Math.PI); pose(leo, { sit: true, armR: -1.3, armL: -1.1, headX: t > cs(5) ? 0 : 0.35, headY: t > cs(5) ? 0.8 : 0 }); leo.position.y -= 0.25; holdOn('envelope', -1.3); }
  const bagP = new THREE.Vector3(lx + Math.sin(a + Math.PI / 2) * 0.9, gy(lx, lz) + 0.05, lz + Math.cos(a + Math.PI / 2) * 0.9);
  const envOnBag = !sitUp; envelope3.visible = envOnBag; bag3.visible = true; bag3.position.set(bagP.x, bagP.y + 0.2, bagP.z); envelope3.position.set(bagP.x, bagP.y + 0.42, bagP.z);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camI(FIRE.x + 0.5, 7 + k, FIRE.z + 0.5, FIRE.x, 0, FIRE.z, 46); }                       // four sleeping shapes back to back
  else if (t < cs(2)) { LU.headG.updateWorldMatrix(true, false); const hp = new THREE.Vector3(0, 0.7, 0).applyMatrix4(LU.headG.matrixWorld); cam(hp.x + 0.25, hp.y + 1.35, hp.z + 0.1, hp.x, hp.y, hp.z, 36); }   // his eyes open
  else if (t < cs(3)) cam(bagP.x + 0.6, bagP.y + 0.8, bagP.z + 0.5, bagP.x, bagP.y + 0.4, bagP.z, 32);                                // the envelope in the firelight
  else if (t < cs(4)) camI(lx + 1.6, 1.2, lz - 1.3, lx, 0.7, lz, 40);
  else if (t < cs(5)) faceCam(leo, 0.95, 34, 0.25);
  else { const k = ease(prog(t, cs(5), D)); camI(lx - 1.0 - k * 0.5, 1.3, lz + 1.4, lx + 6, 0.8, lz - 3, 40); }                        // Leo looking out into the dark
  return () => { vignette(0.5); if (t > cs(1)) hud('3:00 AM', t, cs(1) + 0.2, 70, TOPY - 10); if (t > cs(3) + 1.0 && t < cs(5)) paperCard(ease(prog(t, cs(3) + 1.0, cs(3) + 1.3)), t - cs(4), 'note'); caption(this_caps, t); };
};
const envelope3 = new THREE.Group(); { const p = box(0.32, 0.02, 0.2, mat(0xf3e9d2)); envelope3.add(p); const s = box(0.07, 0.03, 0.07, mat(0x2f9e44, { emissive: 0x0b3d18 })); s.position.y = 0.015; envelope3.add(s); } scene.add(envelope3);
const bag3 = box(0.6, 0.38, 0.45, packM); scene.add(bag3);

S[14] = (t, D) => { // the boy writes in the sand, looks at Leo, runs; a wave takes the last word; Theo's place is empty
  island_('inight', 'inight', 0, 14, 100, -0.5, 0.6); fireOn(t, 0.45, 1.3); look({ pack: false, coat: false, wet: false, hat: false, duffel: false }); sleepers(t, false);
  sandWrite.visible = true; moonL.position.set(WRITE.x + 0.5, 2.6, WRITE.z + 0.5); moonL.intensity = 5; sandWrite.position.set(WRITE.x, gy(WRITE.x, WRITE.z) + 0.02, WRITE.z); sandWrite.rotation.set(-Math.PI / 2, 0, Math.PI);
  const wk = clamp(prog(t, cs(1) + 0.3, cs(2) + 1.4)); const wash = ease(prog(t, cs(3) + 0.3, cs(3) + 1.6)); drawSand(wk, wash);
  const run = t > cs(2) + 1.8; const rk = prog(t, cs(2) + 1.8, cs(3) + 0.6);
  putG(boy, run ? lerp(BOYW.x, 12, rk) : BOYW.x, run ? lerp(BOYW.z, 9.5, rk) : BOYW.z, run ? 2.0 : -Math.PI / 2); boy.visible = !run || rk < 1;
  if (!run) { pose(boy, t > cs(1) ? { sit: true, lean: 0.4, armR: -1.1 } : { sit: true, armR: -0.6 }); boy.position.y -= 0.15; holdOn('bstick', -1.1); if (t > cs(2) + 0.9) { pose(boy, { sit: true, headY: -0.82, armR: -0.6 }); } }
  else walkP(boy, t, 0.9, 11);
  boyGlow.intensity = 0.9;
  const a = 2.2; const lx = FIRE.x + Math.sin(a) * 1.7, lz = FIRE.z + Math.cos(a) * 1.7; const stand = t > cs(3);
  if (!stand) { putG(leo, lx, lz, a + Math.PI - 0.6); pose(leo, { sit: true, armL: -0.6, armR: -0.6 }); leo.position.y -= 0.25; face(leo, 'scared'); }
  else { const k = ease(prog(t, cs(3), cs(4))); const turn = t > cs(5); putG(leo, lerp(lx, WRITE.x - 0.6, k), lerp(lz, WRITE.z - 1.7, k), turn ? Math.PI + 0.6 : 0.2); walkP(leo, t, k < 1 ? 0.6 : 0, 6); face(leo, turn ? 'scared' : 'worried'); }
  nook.visible = true; { const at = -2.0; nook.position.set(FIRE.x + Math.sin(at) * 1.7, gy(FIRE.x, FIRE.z) + 0.02, FIRE.z + Math.cos(at) * 1.7); nook.rotation.y = at + Math.PI / 2; }
  tideEdge.visible = t > cs(3) && t < cs(4) + 0.5; tideEdge.position.set(WRITE.x + 0.6, gy(WRITE.x, WRITE.z) + 0.03, WRITE.z + 2.0 - wash * 1.6); tideEdge.rotation.y = 0;
  const bp = boy.position;
  if (t < cs(1)) camI(4.2, 1.3, 9.4, BOYW.x, 0.4, BOYW.z, 34);                                                       // the boy small at the edge of the light
  else if (t < cs(2)) { if (t < cs(1) + 1.8) camI(BOYW.x - 1.4, 0.8, BOYW.z - 1.1, BOYW.x, 0.35, BOYW.z, 34); else camI(BOYW.x - 0.9, 0.9, BOYW.z - 0.8, BOYW.x - 0.6, 0.05, BOYW.z, 36); }   // crouched; the stick in the sand
  else if (t < cs(2) + 1.8) { if (t < cs(2) + 0.9) camI(BOYW.x - 1.3, 0.9, BOYW.z - 0.9, BOYW.x - 0.7, 0.1, BOYW.z, 36); else { boy.userData.headG.updateWorldMatrix(true, false); const hp = new THREE.Vector3(0, 0.7, 0).applyMatrix4(boy.userData.headG.matrixWorld); cam(hp.x + Math.sin(-2.39) * 0.95, hp.y + 0.05, hp.z + Math.cos(-2.39) * 0.95, hp.x, hp.y, hp.z, 32); } }   // his face: Leo's face
  else if (t < cs(3)) camI(WRITE.x, 1.4, WRITE.z - 2.6, bp.x, 0.6, bp.z, 46);
  else if (t < cs(4)) camI(WRITE.x + 0.3, 2.0, WRITE.z - 1.9, WRITE.x + 0.4, 0.0, WRITE.z + 0.2, 40);                                       // the wave sliding over the last word
  else if (t < cs(5)) { camera.up.set(0, 0, 1); cam(WRITE.x, gy(WRITE.x, WRITE.z) + 3.2, WRITE.z - 0.01, WRITE.x, 0, WRITE.z, 40); }                              // top-down: DON'T TRUST
  else if (t < cs(6)) { const at = -2.0; const nx = FIRE.x + Math.sin(at) * 1.7, nz = FIRE.z + Math.cos(at) * 1.7; const k = ease(prog(t, cs(5), cs(5) + 1.5)); camI(FIRE.x - 1.0, 2.6 - k * 0.4, FIRE.z + 3.8 - k * 0.6, nx, 0.3, nz, 40); }   // three sleepers and an empty spot
  else { const k = ease(prog(t, cs(6), D)); camI(FIRE.x + 3 + k * 5, 2 + k * 4, FIRE.z + 3 + k * 5, FIRE.x, 0.5, FIRE.z, 42); }
  return () => { vignette(0.5); endCard(t, cs(6) + 0.2); if (t < cs(6) + 0.2) caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: SOMEONE'S HERE: Leo and Gus waist-deep on the sandbar, a fire burning on the empty beach behind
  island_('fog', 'fog', 0, 16, 95, 0.55, 0.9); setWisps(2); fireOn(2.0, 1, 2.2); look({ coat: false, wet: true, hat: false });
  const z = 21, x0 = sbX(z); put(leo, x0 - 0.2, 0, z, 0.3); pose(leo, { armL: -0.3, armR: -0.4, headY: -0.1 }); face(leo, 'scared'); put(gus, x0 + 2.0, 0, z - 2.6, -0.35); pose(gus, { armR: -3.0 }); holdOn('gloria', -3.0); face(gus, 'scared');
  ringAt(0, leo, 0.55, 1); ringAt(1, gus, 0.55, 1);
  if (VERT) cam(x0 - 0.2, 1.5, z + 3.4, x0 + 0.2, 1.3, z - 6, 46); else cam(x0 + 1.0, 1.35, z + 2.6, x0 + 0.7, 1.45, z - 6, 40);
  return () => { vignette(0.45);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.7), H * (VERT ? 0.16 : 0.2)); g2.rotate(-0.04); strokeText("SOMEONE'S", 0, 0, fit("SOMEONE'S", VERT ? 120 : 130, VERT ? W * 0.9 : W * 0.55), '#fff', 'center', 0.14);
    strokeText('HERE', 0, VERT ? 120 : 130, VERT ? 140 : 150, '#ff3b3b', 'center', 0.14); g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips: Leo and Gus wave from the beach by the fire
  island_('late', 'late', 0, 24, 130, 0.62, 0.7); fireOn(t + 3, 1, 1.2); look({ coat: false, wet: false, hat: true, duffel: false });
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
const moonL = new THREE.PointLight(0xaabbe0, 0, 10, 1.0); scene.add(moonL);
const LIGHTS = [fireLight, boyGlow, aptLight, winLight, hbLight, moonL];
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.visible = false; });
  Object.values(held).forEach(h => h.visible = false); [sandWrite, nook, envelope3, bag3].forEach(o => o.visible = false); bubbles.visible = false; bilge.visible = false; skiff.userData.hole.visible = false; boil.visible = steam.visible = false;
  if (held.kevin.parent !== gus.userData.armR) { held.kevin.parent && held.kevin.parent.remove(held.kevin); gus.userData.armR.add(held.kevin); }
  PEOPLE.forEach(c => { face(c, 'neutral'); scene.add(c); c.rotation.set(0, 0, 0); pose(c, {}); });
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0; camera.up.set(0, 1, 0); tideEdge.rotation.set(0, 0, 0); aptDoor.rotation.y = 0; duffel.position.set(1.3, 3.9, -0.2); duffel.rotation.set(0.2, 0, 0);
  LIGHTS.forEach(l => l.intensity = 0);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  LIGHTS.forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
