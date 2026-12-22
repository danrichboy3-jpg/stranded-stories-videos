import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setRain, setWater,
  makeLeo, makePerson, makeGus, face, pose, box, mat, island, water, PRESETS, groundH } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 11 (Day 1 of 3, "Station Nine"): the snowcat ride, the avalanche, Felix, the aerial, "nobody works there", the ghost, the green light.
// Sets (1 unit ~ 1 m, Leo ~2 units tall):
//   the mountainside at the origin: a flat bench (y 0) with Station Nine on it (x 3..11, z -6..0, door on +z at x 5), uphill is -z,
//     the road goes down +z, the cliff drops away at x > 15; the avalanche runs down the west side (x -18..1) over the road and the snowcat;
//   the road end (tin hut, peaks) at RE; inside the station at INT (hall, control room, kitchen, storeroom side by side);
//   Leo's home at HOME (kitchen table, front door); the rescue-boat deck (recap) at DECK; the ep10 island (engine island) for the flashback.
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- light presets ----------
PRESETS.mday = { top: 0x8ea4bd, bot: 0xe3e9f0, fog: 0xd7dee7, sun: 1.3, sunC: 0xf3f6ff, hemi: 1.0, water: 0x4c6370, disc: 0x000000, discY: -60 };
PRESETS.mstorm = { top: 0x5a6878, bot: 0xb3bdc8, fog: 0xa9b3be, sun: 0.7, sunC: 0xdfe8f5, hemi: 0.95, water: 0x4c6370, disc: 0x000000, discY: -60 };
PRESETS.mdusk = { top: 0x27324a, bot: 0x7f8399, fog: 0x737890, sun: 0.35, sunC: 0xc8b8d8, hemi: 0.6, water: 0x34506e, disc: 0x000000, discY: -60 };
PRESETS.mnight = { top: 0x02040b, bot: 0x111a2e, fog: 0x0e1626, sun: 0.22, sunC: 0x8fa8ff, hemi: 0.2, water: 0x0b1d33, disc: 0x000000, discY: -60 };
PRESETS.deckdusk = { top: 0x2f3a6b, bot: 0xe88a5b, fog: 0xc0806a, sun: 1.6, sunC: 0xffa060, hemi: 1.0, water: 0x34506e, disc: 0xffa860, discY: 6 };
PRESETS.fdusk = { top: 0x3b4d9a, bot: 0xffa968, fog: 0xf2a77a, sun: 1.6, sunC: 0xffb074, hemi: 0.9, water: 0x3a78b8, disc: 0xffc06b, discY: 12 };
PRESETS.room = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.8, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.roomdim = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.3, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.roomdark = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.12, water: 0x000000, disc: 0x000000, discY: -60 };
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }
const darkM = mat(0x212529), steel = mat(0x8a929b, { metalness: 0.5, roughness: 0.4 });

// =====================================================================
// THE MOUNTAINSIDE
// =====================================================================
function MH(x, z) { x = Math.round(x); z = Math.round(z);
  if (x > 15) return -40;
  let h = 0;
  if (z < -8) h = (-8 - z) * 0.8 + Math.sin(x * 0.5 + z * 0.3) * 0.35;
  else if (z > 13) h = -(z - 13) * 0.4;
  if (x < -18) h += (-18 - x) * 0.6;
  return Math.round(h * 4) / 4; }
const mtn = new THREE.Group(); scene.add(mtn);
{ const cols = []; for (let x = -44; x <= 15; x++) for (let z = -52; z <= 44; z++) cols.push([x, z, MH(x, z)]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), cols.length); im.receiveShadow = true; im.castShadow = false;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(21);
  cols.forEach(([x, z, h], i) => { const th = x === 15 ? 6 : (z < -9 ? 1.0 : 1.2); o.position.set(x, h - th / 2, z); o.scale.set(1, th, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    const rock = (z < -14 && r() < 0.07) || x === 15; if (rock) col.setHSL(0.6, 0.05, 0.3 + r() * 0.06); else { const v = 0.88 + r() * 0.07; col.setRGB(v * 0.95, v * 0.97, v); }
    im.setColorAt(i, col); });
  mtn.add(im);
  // the cliff face below the edge
  const cm = [mat(0x4a4e55), mat(0x3d4148)]; for (let z = -52; z <= 44; z += 3) { const b = box(2, 40, 3.05, cm[(z / 3 + 30) % 2]); b.position.set(16.5, -20.5, z); mtn.add(b); }
  // peaks behind (uphill and across the valley)
  const pm = [mat(0x6c7686), mat(0x5d6676)], sm = mat(0xf1f4f8);
  [[-30, -90, 26], [10, -100, 34], [50, -80, 24], [-70, -40, 28]].forEach(([x, z, h], i) => { for (let k = 0; k < 6; k++) { const s = (1 - k / 6) * h * 0.9;
    const b = box(s, h / 6, s, k > 3 ? sm : pm[i % 2]); b.position.set(x, k * h / 6 + h / 12 - 4, z); mtn.add(b); } }); }
// road marker poles down the road (z > 13)
{ for (let z = 14; z <= 42; z += 4) [-9.5, -2.5].forEach(x => { const p = box(0.12, 1.4, 0.12, mat(0xe8590c)); p.position.set(x, MH(x, z) + 0.7, z); mtn.add(p); }); }
const mg = (x, z) => MH(x, z);

// Station Nine: grey concrete, "STATION 9" painted on it, one tall aerial, a chimney, a roof hatch
const SX = 7, SZ = -3, SROOF = 3.6, DOOR = { x: 5, z: 0 };
const station = new THREE.Group(); mtn.add(station);
const doorP = new THREE.Group();
const stWin = new THREE.MeshBasicMaterial({ color: 0x2b3442 });
{ const conc = mat(0x8d9196, { roughness: 0.9 }), conc2 = mat(0x7a7e84), snowT = mat(0xf4f7fa);
  const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); station.add(b); return b; };
  add(8, SROOF, 4.4, SX, SROOF / 2, -3.8, conc);                         // main block z -6..-1.6
  add(1.4, SROOF, 1.6, 3.7, SROOF / 2, -0.8, conc);                       // front left of the door
  add(5.4, SROOF, 1.6, 8.3, SROOF / 2, -0.8, conc);                       // front right
  add(1.2, SROOF - 2.3, 1.6, 5.0, 2.3 + (SROOF - 2.3) / 2, -0.8, conc);   // over the door
  const vest = add(1.2, 2.3, 0.05, 5.0, 1.15, -1.55, new THREE.MeshBasicMaterial({ color: 0x07090c }));
  add(1.2, 0.05, 1.6, 5.0, 0.03, -0.8, conc2);
  add(8.3, 0.25, 6.3, SX, SROOF + 0.12, SZ, conc2); add(8.2, 0.3, 6.2, SX, SROOF + 0.4, SZ, snowT);
  [[SX, SZ - 3.1, 8.3, 0.2], [SX, SZ + 3.1, 8.3, 0.2], [SX - 4.1, SZ, 0.2, 6.3], [SX + 4.1, SZ, 0.2, 6.3]].forEach(([x, z, w, d]) => add(w, 0.5, d, x, SROOF + 0.5, z, conc2));
  [[8.2, 0.02], [10.2, 0.02]].forEach(([x, z]) => add(1.0, 0.8, 0.05, x, 1.7, z, stWin));
  add(0.05, 0.8, 1.0, 2.98, 1.7, -3.5, stWin);
  add(0.6, 1.4, 0.6, 4.0, SROOF + 0.9, -4.8, conc2);                     // chimney
  // the hatch on the roof (open in scene 11)
  add(1.2, 0.2, 1.2, 5.6, SROOF + 0.6, -4.0, darkM);
  // the steel door (hinged at x 4.4, swings inward)
  doorP.position.set(4.4, 0, -0.05); station.add(doorP); const d = box(1.2, 2.3, 0.1, mat(0x5f6872, { metalness: 0.5, roughness: 0.5 })); d.position.set(0.6, 1.15, 0); doorP.add(d);
  const h = box(0.08, 0.08, 0.2, steel); h.position.set(1.0, 1.1, 0.1); doorP.add(h);
  add(1.6, 0.25, 0.8, 5.0, 0.12, 0.4, conc2); }                          // the step
const nineTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 512, 96);
  x.font = 'bold 72px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e9ecef'; x.fillText('STATION 9', 256, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshBasicMaterial({ map: nineTex, transparent: true })); p.position.set(9.0, 2.9, 0.03); station.add(p); }
// the aerial mast on the roof, and its cable (whole or snapped)
const MAST = { x: 9.6, z: -4.6 }, MASTH = 7;
const mast = new THREE.Group(); mast.position.set(MAST.x, SROOF + 0.55, MAST.z); station.add(mast);
{ const m = mat(0xb8bfc6, { metalness: 0.5 }); const p = box(0.16, MASTH, 0.16, m); p.position.y = MASTH / 2; mast.add(p);
  [2.5, 4.5, 6.3].forEach((y, i) => { const b = box(1.6 - i * 0.4, 0.08, 0.08, m); b.position.y = y; mast.add(b); const b2 = box(0.08, 0.08, 1.2 - i * 0.3, m); b2.position.y = y; mast.add(b2); });
  const tip = box(0.25, 0.25, 0.25, mat(0xe03131)); tip.position.y = MASTH + 0.1; mast.add(tip); }
const cableM = mat(0x111111);
const cableA = box(0.06, 0.06, 1, cableM), cableB = box(0.06, 0.06, 1, cableM); station.add(cableA); station.add(cableB);
const CAB0 = new THREE.Vector3(MAST.x, SROOF + 3.0, MAST.z), CAB1 = new THREE.Vector3(5.9, SROOF + 0.7, -3.4);
function seg(b, a, c) { b.visible = true; b.position.copy(a).add(c).multiplyScalar(0.5); b.lookAt(c); b.scale.z = a.distanceTo(c); }
function cable(state, t = 0) { // 0 whole, 1 snapped (flapping), 2 taped
  if (state === 1) { const s = Math.sin(t * 5) * 0.6, s2 = Math.cos(t * 7) * 0.4; seg(cableA, CAB0, new THREE.Vector3(MAST.x - 1.2 + s, SROOF + 1.3 + s2 * 0.3, MAST.z + 0.8 + s2)); seg(cableB, CAB1, new THREE.Vector3(7.4, SROOF + 0.62, -3.8)); }
  else { seg(cableA, CAB0, new THREE.Vector3(7.8, SROOF + 1.4, -4.0)); seg(cableB, new THREE.Vector3(7.8, SROOF + 1.4, -4.0), CAB1); } }
const tapeBand = box(0.16, 0.16, 0.25, mat(0xdee2e6)); station.add(tapeBand); tapeBand.position.set(7.8, SROOF + 1.4, -4.0);
// chimney smoke
const smoke = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial({ color: 0x4f555c, transparent: true, opacity: 0.7, depthWrite: false }), 30); smoke.castShadow = false; mtn.add(smoke);
function smokeOn(t, k = 1) { smoke.visible = k > 0; const o = new THREE.Object3D(), r = rnd(6);
  for (let i = 0; i < 30; i++) { const ph = (t * 0.22 + r()) % 1; o.position.set(4.0 + ph * 2.5 + Math.sin(ph * 6 + i) * 0.25, SROOF + 1.7 + ph * 6, -4.8 + ph * 0.8); o.scale.setScalar(k * (0.5 + ph * 2.4)); o.updateMatrix(); smoke.setMatrixAt(i, o.matrix); }
  smoke.instanceMatrix.needsUpdate = true; }
const stW = (x, y, z) => new THREE.Vector3(x, y, z);

// the avalanche: a rolling white wall with a powder cloud, running down the west side over the road
const AX0 = -19, AX1 = 1.5;
const aval = new THREE.Group(); mtn.add(aval);
const AV = []; { const r = rnd(41); for (let i = 0; i < 170; i++) AV.push([r(), r(), 0.8 + r() * 1.8, r() * 6.28]); }
const avIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 1 }), AV.length); avIM.castShadow = false; aval.add(avIM);
{ const c = new THREE.Color(), r = rnd(43); AV.forEach((a, i) => { const v = 0.78 + r() * 0.2; c.setRGB(v * 0.93, v * 0.96, v); avIM.setColorAt(i, c); }); }
const PW = []; { const r = rnd(42); for (let i = 0; i < 90; i++) PW.push([r(), r(), 1.5 + r() * 2.2, r() * 6.28]); }
const pwIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xf1f4f8, transparent: true, opacity: 0.55, depthWrite: false }), PW.length); pwIM.castShadow = false; aval.add(pwIM);
const crack = box(22, 0.25, 0.35, mat(0x5d6b7a)); mtn.add(crack);
function avalanche(front, t, k = 1) { aval.visible = true; const o = new THREE.Object3D();
  AV.forEach(([u, v, s, ph], i) => { const x = lerp(AX0, AX1, u), z = front - v * 9; o.position.set(x + Math.sin(t * 3 + ph) * 0.3, mg(x, z) + s * 0.5 + (1 - v) * 1.2 + Math.abs(Math.sin(t * 6 + ph)) * 0.6, z + Math.cos(t * 4 + ph) * 0.3);
    o.rotation.set(t * 2 + ph, ph, t + ph); o.scale.setScalar(s * k * (0.6 + (1 - v) * 0.6)); o.updateMatrix(); avIM.setMatrixAt(i, o.matrix); });
  avIM.instanceMatrix.needsUpdate = true;
  PW.forEach(([u, v, s, ph], i) => { const x = lerp(AX0 - 1, AX1 + 1, u), z = front - 1 - v * 12; o.position.set(x + Math.sin(t * 2 + ph), mg(x, z) + 2 + v * 5 + Math.sin(t * 3 + ph) * 0.8, z); o.rotation.set(ph, ph * 2, 0);
    o.scale.setScalar(s * k * (0.6 + v)); o.updateMatrix(); pwIM.setMatrixAt(i, o.matrix); });
  pwIM.instanceMatrix.needsUpdate = true; }
// the debris left behind: smooth new snow over the road (only where the front has passed)
const DEB = []; for (let x = -20; x <= 2; x++) for (let z = -12; z <= 26; z++) { const c = clamp(1 - Math.abs(x + 7) / 12); DEB.push([x, z, 0.4 + 2.3 * c * c * (z > -8 ? 1 : 0.5)]); }
const debIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xf7f9fc, { roughness: 1 }), DEB.length); debIM.receiveShadow = true; debIM.castShadow = false; mtn.add(debIM);
function debris(front) { debIM.visible = true; const o = new THREE.Object3D();
  DEB.forEach(([x, z, h], i) => { const on = z < front - 1; const hh = Math.round((h) * 4) / 4; o.position.set(x, mg(x, z) + hh / 2, z); o.scale.set(1, on ? hh : 0.001, 1); o.updateMatrix(); debIM.setMatrixAt(i, o.matrix); });
  debIM.instanceMatrix.needsUpdate = true; debIM.computeBoundingSphere(); }

// the snowcat "Big Linda": orange cab, wide dark tracks, no markings (local front = +z)
const cat = new THREE.Group(); scene.add(cat);
const catGlass = new THREE.MeshStandardMaterial({ color: 0x9fc3dd, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
const catLamp = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
{ const or = mat(0xf76707), or2 = mat(0xd9480f), tr = mat(0x2b2f33), tr2 = mat(0x1c1f22), seatM = mat(0x343a40);
  const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); cat.add(b); return b; };
  [-2.2, 2.2].forEach(x => { add(1.1, 1.1, 6.4, x, 0.55, 0, tr); for (let i = 0; i < 13; i++) add(1.14, 0.12, 0.2, x, 1.12, -3.0 + i * 0.5, tr2); add(1.14, 0.8, 0.8, x, 0.6, 3.2, tr2); });
  add(3.6, 0.5, 6.0, 0, 1.4, 0, or2);
  add(3.6, 0.9, 1.8, 0, 2.1, 2.1, or);                                   // the hood
  add(3.8, 0.15, 3.6, 0, 3.85, -0.8, or);                                // cab roof
  [[-1.8, 1.0], [1.8, 1.0], [-1.8, -2.55], [1.8, -2.55]].forEach(([x, z]) => add(0.15, 2.2, 0.15, x, 2.75, z, or));
  add(3.6, 2.1, 0.12, 0, 2.7, -2.6, or);                                 // back wall
  const fg = add(3.5, 1.9, 0.04, 0, 2.75, 1.05, catGlass); fg.castShadow = false;                 // windscreen
  [-1.82, 1.82].forEach(x => { const sg = add(0.04, 1.9, 3.5, x, 2.75, -0.8, catGlass); sg.castShadow = false; });
  add(3.4, 0.4, 0.9, 0, 2.0, -1.9, seatM); add(3.4, 1.1, 0.25, 0, 2.6, -2.4, seatM);           // the bench seat
  add(3.4, 0.5, 0.5, 0, 2.05, 0.75, mat(0x212529));                                             // dash
  add(0.5, 0.06, 0.5, -1.0, 2.35, 0.55, darkM);                                                  // wheel
  [-1.3, 1.3].forEach(x => add(0.5, 0.3, 0.08, x, 2.3, 3.02, catLamp));
  add(2.6, 0.2, 0.3, 0, 4.05, 0.6, mat(0x343a40)); }
const catLight = new THREE.PointLight(0xfff0c8, 0, 14, 1.2); cat.add(catLight); catLight.position.set(0, 2.4, 4.5);
const CAT = { x: -7.5, z: 7.5, ry: Math.PI - 0.2 };   // where Nadia parks below the station (facing downhill)
const catSeat = (i) => [(-1.15 + i * 1.15), 2.12, -1.85];

// falling snow (follows the camera)
const flakes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 900);
flakes.castShadow = false; scene.add(flakes);
const FL = []; { const r = rnd(17); for (let i = 0; i < 900; i++) FL.push([r() * 36 - 18, r() * 22, r() * 36 - 18, r()]); }
function snowfall(t, amt, wind = 3.0) { flakes.visible = amt > 0; if (amt <= 0) return; const o = new THREE.Object3D(); const c = camera.position; const n = Math.floor(900 * amt);
  for (let i = 0; i < 900; i++) { const [x, y, z, s] = FL[i]; const px = ((x + t * wind * (0.7 + s * 0.6) + 18) % 36 + 36) % 36 - 18 + c.x, py = ((y - t * (1.6 + s)) % 22 + 22) % 22 + c.y - 9, pz = ((z + Math.sin(t + s * 9) * 1.2 + 18) % 36 + 36) % 36 - 18 + c.z;
    o.position.set(px, py, pz); o.scale.setScalar(i < n ? 0.7 + s : 0); o.updateMatrix(); flakes.setMatrixAt(i, o.matrix); }
  flakes.instanceMatrix.needsUpdate = true; }

// the green light far down the slope (scene 15)
const glow = new THREE.Group(); scene.add(glow);
{ const b = box(0.35, 0.45, 0.35, new THREE.MeshBasicMaterial({ color: 0x7dff96, fog: false })); glow.add(b); const h = box(1.2, 1.2, 1.2, new THREE.MeshBasicMaterial({ color: 0x3dff6a, transparent: true, opacity: 0.25, fog: false, depthWrite: false })); glow.add(h); const h2 = box(2.6, 2.6, 2.6, new THREE.MeshBasicMaterial({ color: 0x3dff6a, transparent: true, opacity: 0.1, fog: false, depthWrite: false })); glow.add(h2); }
const glowL = new THREE.PointLight(0x5dff7d, 0, 12, 1.4); glow.add(glowL);

// =====================================================================
// THE ROAD END (tin hut, peaks, dark clouds)
// =====================================================================
const RE = new THREE.Vector3(-150, 0, 200);
const roadEnd = new THREE.Group(); roadEnd.position.copy(RE); scene.add(roadEnd);
{ const g = box(120, 1, 120, mat(0xeef2f6, { roughness: 1 })); g.position.y = -0.5; g.receiveShadow = true; roadEnd.add(g);
  const tin = mat(0x8a9099, { metalness: 0.4, roughness: 0.5 }), rust = mat(0x9c5a33); const hut = new THREE.Group(); hut.position.set(-6, 0, -3); roadEnd.add(hut);
  const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); hut.add(b); return b; };
  add(4, 2.6, 3, 0, 1.3, 0, tin); const r = add(4.4, 0.15, 3.6, 0, 2.75, 0, rust); r.rotation.x = 0.12; add(0.9, 1.9, 0.05, 0.8, 0.95, 1.53, mat(0x5c3d1e)); add(0.8, 0.6, 0.05, -1.0, 1.6, 1.53, stWin);
  const pm = [mat(0x5d6676), mat(0x6c7686)], sm = mat(0xf1f4f8);
  [[-40, -70, 40], [5, -85, 50], [45, -65, 36], [-75, -30, 30], [70, -20, 28]].forEach(([x, z, h], i) => { for (let k = 0; k < 6; k++) { const s = (1 - k / 6) * h * 0.9; const b = box(s, h / 6, s, k > 3 ? sm : pm[i % 2]); b.position.set(x, k * h / 6 + h / 12, z); roadEnd.add(b); } });
  for (let z = -2; z <= 40; z += 5) [-2, 4].forEach(x => { const p = box(0.12, 1.4, 0.12, mat(0xe8590c)); p.position.set(x, 0.7, z); roadEnd.add(p); }); }
const cloudsD = new THREE.Group(); roadEnd.add(cloudsD);
{ const r = rnd(9); const cm = new THREE.MeshBasicMaterial({ color: 0x4a5463, transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(14 + r() * 16, 3 + r() * 3, 10 + r() * 8), cm); b.position.set(r() * 160 - 80, 34 + r() * 10, -60 - r() * 40); cloudsD.add(b); } }

// =====================================================================
// INSIDE THE STATION (and Leo's home): rooms side by side
// =====================================================================
const INT = new THREE.Vector3(-400, 0, 400);
function makeRoom(o, w, d, h, wallC, floorC, ceilC = wallC) { const g = new THREE.Group(); g.position.copy(o); scene.add(g);
  const wm = mat(wallC, { roughness: 0.95 }), fm = mat(floorC, { roughness: 0.8 });
  const f = box(w, 0.1, d, fm); f.position.y = -0.05; f.receiveShadow = true; g.add(f); const c = box(w, 0.1, d, mat(ceilC)); c.position.y = h + 0.05; g.add(c);
  [[0, -d / 2 - 0.1, w + 0.4, 0.2], [0, d / 2 + 0.1, w + 0.4, 0.2], [-w / 2 - 0.1, 0, 0.2, d], [w / 2 + 0.1, 0, 0.2, d]].forEach(([x, z, ww, dd]) => { const b = box(ww, h, dd, wm); b.position.set(x, h / 2, z); b.receiveShadow = true; g.add(b); });
  g.userData = { w, d, h }; return g; }
// a flat panel on a wall: wall 'n' (-z), 's' (+z), 'w' (-x), 'e' (+x); u = position along the wall, y = centre height
function onWall(g, wall, u, y, w, h, m, depth = 0.04) { const { w: W_, d: D_ } = g.userData; const b = box(wall === 'n' || wall === 's' ? w : depth, h, wall === 'n' || wall === 's' ? depth : w, m);
  if (wall === 'n') b.position.set(u, y, -D_ / 2 + depth / 2 + 0.005); else if (wall === 's') b.position.set(u, y, D_ / 2 - depth / 2 - 0.005);
  else if (wall === 'w') b.position.set(-W_ / 2 + depth / 2 + 0.005, y, u); else b.position.set(W_ / 2 - depth / 2 - 0.005, y, u); b.castShadow = false; g.add(b); return b; }
const concW = 0x9a9ea3, concF = 0x5f646a;
// the hall: steel door (south wall, x -1), a window (x 1.8), coat hooks (west), weather map (north), metal stairs (east)
const HALL = INT.clone();
const hall = makeRoom(HALL, 8, 6, 3.4, concW, concF);
const hallWinM = new THREE.MeshBasicMaterial({ color: 0xdfe6ee });
const hallDoor = new THREE.Group(); hall.add(hallDoor);
{ hallDoor.position.set(-1.6, 0, 2.95); const d = box(1.2, 2.3, 0.1, mat(0x5f6872, { metalness: 0.5, roughness: 0.5 })); d.position.set(0.6, 1.15, 0); hallDoor.add(d); const h = box(0.08, 0.08, 0.2, steel); h.position.set(1.0, 1.1, -0.1); hallDoor.add(h);
  onWall(hall, 's', -1.0, 1.15, 1.4, 2.5, mat(0x3a3f45), 0.03);
  onWall(hall, 's', 1.8, 1.7, 1.1, 0.9, mat(0x3a3f45), 0.03); onWall(hall, 's', 1.8, 1.7, 1.0, 0.8, hallWinM, 0.05);
  for (let i = 0; i < 4; i++) { onWall(hall, 'w', -1.5 + i * 0.8, 1.9, 0.1, 0.25, darkM, 0.25); }
  onWall(hall, 'w', -1.5, 1.4, 0.6, 0.9, mat(0x2f6f9f), 0.15); onWall(hall, 'w', 0.9, 1.45, 0.6, 0.8, mat(0xc92a2a), 0.15);
  onWall(hall, 'n', -0.5, 1.8, 2.4, 1.4, mat(0xe9ecef), 0.03); const r = rnd(4); for (let i = 0; i < 9; i++) onWall(hall, 'n', -1.5 + r() * 2, 1.4 + r() * 0.8, 0.2 + r() * 0.5, 0.15 + r() * 0.3, mat(r() < 0.5 ? 0x74c0fc : 0x4dabf7), 0.04);
  const iron = mat(0x495057, { metalness: 0.6 }); for (let i = 0; i < 9; i++) { const s = box(1.1, 0.08, 0.4, iron); s.position.set(3.4, 0.35 + i * 0.37, 2.2 - i * 0.42); hall.add(s); }
  const rail = box(0.06, 0.06, 4.0, iron); rail.position.set(2.85, 2.6, 0.5); rail.rotation.x = 0.72; hall.add(rail);
  const lamp = box(0.8, 0.1, 0.3, new THREE.MeshBasicMaterial({ color: 0xfff6dd })); lamp.position.set(0, 3.34, 0); hall.add(lamp); hall.userData.lamp = lamp; }
const hallL = new THREE.PointLight(0xfff1dc, 0, 14, 1.1); hall.add(hallL); hallL.position.set(0, 3.0, 0);
// the control room: panels and the radio on the north wall, the generator in the east corner, a window on the south wall (x -1.6)
const CTRL = INT.clone().add(new THREE.Vector3(30, 0, 0));
const ctrl = makeRoom(CTRL, 8, 6, 3.4, 0x8f9a94, concF);
const ctrlWinM = new THREE.MeshBasicMaterial({ color: 0xc9d3dc });
const radioDial = new THREE.MeshStandardMaterial({ color: 0x3a3a30, emissive: 0x000000 });
const gaugeNeedle = box(0.02, 0.16, 0.02, mat(0xe03131));
const ctrlLamp = box(0.8, 0.1, 0.3, new THREE.MeshBasicMaterial({ color: 0xfff6dd }));
{ const pm = mat(0x6b7a72), pm2 = mat(0x56625c); for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.6; if (Math.abs(x) < 0.5) continue; const b = box(1.5, 1.4, 0.8, i % 2 ? pm : pm2); b.position.set(x, 0.7, -2.6); ctrl.add(b);
    const tp = box(1.5, 0.9, 0.3, pm2); tp.position.set(x, 1.85, -2.85); tp.rotation.x = 0.3; ctrl.add(tp);
    const r = rnd(i + 3); for (let k = 0; k < 6; k++) { const d = box(0.16, 0.16, 0.04, mat([0x2b8a3e, 0xf08c00, 0xdee2e6, 0x495057][Math.floor(r() * 4)])); d.position.set(x - 0.5 + (k % 3) * 0.5, 1.75 + Math.floor(k / 3) * 0.3, -2.68 + Math.floor(k / 3) * -0.1); d.rotation.x = 0.3; ctrl.add(d); } }
  const desk = box(1.6, 0.9, 0.9, mat(0x6b4f35)); desk.position.set(0, 0.45, -2.45); ctrl.add(desk);
  const rad = new THREE.Group(); rad.position.set(0, 0.9, -2.55); ctrl.add(rad); ctrl.userData.radio = rad;
  const rb = box(1.3, 0.7, 0.6, mat(0x3b4a44)); rb.position.y = 0.35; rad.add(rb); for (let k = 0; k < 5; k++) { const g = box(0.5, 0.04, 0.02, mat(0x1d2420)); g.position.set(0.3, 0.2 + k * 0.08, 0.31); rad.add(g); }
  const dl = box(0.3, 0.2, 0.02, radioDial); dl.position.set(-0.3, 0.45, 0.31); rad.add(dl); [-0.45, -0.15].forEach(x => { const k = box(0.1, 0.1, 0.06, darkM); k.position.set(x, 0.18, 0.32); rad.add(k); });
  const mic = box(0.1, 0.18, 0.1, darkM); mic.position.set(0.5, 0.06, 0.45); ctrl.add(mic); mic.position.set(0.55, 1.0, -2.1);
  // the generator (east corner) with its fuel gauge
  const gen = new THREE.Group(); gen.position.set(3.2, 0, -1.4); ctrl.add(gen); ctrl.userData.gen = gen;
  const gb = box(1.2, 1.0, 1.6, mat(0xc92a2a)); gb.position.y = 0.55; gen.add(gb); const gt = box(1.0, 0.3, 1.0, mat(0x495057)); gt.position.y = 1.2; gen.add(gt);
  const face_ = box(0.05, 0.35, 0.35, mat(0xf8f9fa)); face_.position.set(-0.62, 0.8, 0.3); gen.add(face_); gaugeNeedle.position.set(-0.66, 0.8, 0.3); gen.add(gaugeNeedle);
  const ex = box(0.4, 0.2, 0.8, darkM); ex.position.set(0, 0.2, -1.0); gen.add(ex);
  onWall(ctrl, 's', -1.6, 1.7, 1.5, 1.1, mat(0x3a3f45), 0.03); onWall(ctrl, 's', -1.6, 1.7, 1.4, 1.0, ctrlWinM, 0.05);
  onWall(ctrl, 'w', 0.5, 1.6, 2.0, 1.2, mat(0xe9ecef), 0.03);
  ctrlLamp.position.set(0, 3.34, 0); ctrl.add(ctrlLamp);
  const cb = box(0.3, 0.03, 0.4, mat(0x6b4f35)); cb.position.set(-1.0, 0.92, -2.3); ctrl.add(cb); }
const ctrlL = new THREE.PointLight(0xfff1dc, 0, 14, 1.1); ctrl.add(ctrlL); ctrlL.position.set(0, 3.0, 0);
const radioL = new THREE.PointLight(0x9dffb0, 0, 4, 1.3); ctrl.add(radioL); radioL.position.set(-0.3, 1.5, -1.9);
const lampL = new THREE.PointLight(0xffc87a, 0, 8, 1.2); ctrl.add(lampL); lampL.position.set(0.4, 1.5, -1.4);
const oilLamp = new THREE.Group(); ctrl.add(oilLamp); { const g = box(0.2, 0.3, 0.2, new THREE.MeshBasicMaterial({ color: 0xffd07a })); g.position.y = 0.15; oilLamp.add(g); const b = box(0.26, 0.08, 0.26, darkM); oilLamp.add(b); } oilLamp.position.set(0.85, 0.9, -2.2);
function radioOn(k, t = 0) { radioDial.emissive.set(0x3dff6a); radioDial.emissiveIntensity = k * (1.3 + Math.sin(t * 23) * 0.3); radioDial.color.set(k > 0 ? 0x9dffb0 : 0x3a3a30); radioL.intensity = k * 2.2; }
// the kitchen: stove, sink, shelf with the biscuit tin, a table, a window (east), the storeroom door (west), flour on the floor
const KIT = INT.clone().add(new THREE.Vector3(60, 0, 0));
const kit = makeRoom(KIT, 8, 6, 3.2, 0xc9c2a8, 0x6e6a60);
const kitWinM = new THREE.MeshBasicMaterial({ color: 0xc9d3dc });
const tinShelf = new THREE.Group(), flour = new THREE.Group(), kitLamp = box(0.6, 0.1, 0.6, new THREE.MeshBasicMaterial({ color: 0xfff1c8 }));
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); kit.add(b); return b; };
  add(1.4, 1.0, 0.9, -2.4, 0.5, -2.5, mat(0xdee2e6)); add(1.3, 0.05, 0.8, -2.4, 1.03, -2.5, darkM); [-2.7, -2.1].forEach(x => add(0.35, 0.03, 0.35, x, 1.06, -2.4, mat(0x343a40)));
  add(2.2, 1.0, 0.9, 0, 0.5, -2.5, mat(0xa87a4d)); add(0.9, 0.08, 0.6, 0, 1.0, -2.45, mat(0xadb5bd)); add(0.08, 0.4, 0.08, 0, 1.2, -2.8, steel); add(0.08, 0.08, 0.3, 0, 1.38, -2.68, steel);
  add(1.6, 1.0, 0.9, 2.6, 0.5, -2.5, mat(0xa87a4d));
  add(2.0, 0.06, 0.4, 1.6, 2.0, -2.78, mat(0x8a6a4a)); tinShelf.position.set(1.6, 2.03, -2.75); kit.add(tinShelf);
  add(2.2, 0.08, 1.4, 0.4, 0.85, 0.3, mat(0x8a6a4a)); [[-0.5, -0.2], [1.3, -0.2], [-0.5, 0.8], [1.3, 0.8]].forEach(([x, z]) => add(0.08, 0.85, 0.08, x, 0.42, z, mat(0x6b4f35)));
  onWall(kit, 'e', -0.5, 1.7, 1.5, 1.1, mat(0x3a3f45), 0.03); onWall(kit, 'e', -0.5, 1.7, 1.4, 1.0, kitWinM, 0.05); add(0.3, 0.12, 1.5, 3.85, 1.15, -0.5, mat(0xf4f7fa));
  onWall(kit, 'w', 0.8, 1.15, 1.2, 2.3, mat(0x7a5a3a), 0.08);
  kitLamp.position.set(0.4, 3.14, 0.2); kit.add(kitLamp);
  kit.add(flour); flour.position.set(1.2, 0.005, -1.6); { const r = rnd(8); for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3 + r() * 0.6, 0.3 + r() * 0.5), new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 1 })); p.rotation.set(-Math.PI / 2, 0, r() * 3); p.position.set(r() * 1.4 - 0.7, 0.001 * i, r() * 1.0 - 0.5); flour.add(p); } } }
const kitL = new THREE.PointLight(0xffe2b0, 0, 12, 1.1); kit.add(kitL); kitL.position.set(0.4, 2.8, 0.2);
// small bare footprints from the flour to the storeroom door
const bareM = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 1 }), bareDk = new THREE.MeshStandardMaterial({ color: 0x3b3a36, roughness: 0.8 });
const prints = new THREE.Group(); kit.add(prints);
for (let i = 0; i < 12; i++) { const x = 0.9 - i * 0.38, z = -1.4 + i * 0.19 + (i % 2) * 0.1; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.2), i < 4 ? bareDk : bareM); p.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - 0.45); p.position.set(x, 0.012, z); prints.add(p);
  const toe = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.05), i < 4 ? bareDk : bareM); toe.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - 0.45); toe.position.set(x - 0.14, 0.012, z + 0.06); prints.add(toe); }
const wrapper = box(0.14, 0.02, 0.09, mat(0xd9480f)); wrapper.position.set(2.5, 1.02, -2.4); kit.add(wrapper);
const potK = new THREE.Group(); kit.add(potK); { const p = box(0.5, 0.35, 0.5, mat(0x868e96, { metalness: 0.5 })); p.position.y = 0.18; potK.add(p); const w = box(0.44, 0.02, 0.44, mat(0xe7f5ff)); w.position.y = 0.34; potK.add(w); potK.userData.top = w; }
potK.position.set(-2.4, 1.08, -2.4);
const steam = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), 60); steam.castShadow = false; kit.add(steam);
function steamAt(pts, t, k = 1) { steam.visible = k > 0; const o = new THREE.Object3D(), r = rnd(3); for (let i = 0; i < 60; i++) { const p = pts[i % pts.length]; const ph = (t * 0.5 + r()) % 1;
  o.position.set(p[0] + Math.sin(ph * 6 + i) * 0.08, p[1] + ph * 0.9, p[2] + Math.cos(ph * 5 + i) * 0.06); o.scale.setScalar(k * (0.5 + ph * 1.5) * (1 - ph)); o.updateMatrix(); steam.setMatrixAt(i, o.matrix); } steam.instanceMatrix.needsUpdate = true; }
const bowls = [[-0.3, 0.0], [1.1, 0.0], [-0.3, 0.6], [1.1, 0.6]].map(([x, z]) => { const b = new THREE.Group(); const c = box(0.26, 0.12, 0.26, mat(0xf1f3f5)); c.position.y = 0.06; b.add(c); const s = box(0.22, 0.02, 0.22, mat(0xe8a33d)); s.position.y = 0.12; b.add(s); b.position.set(x, 0.89, z); kit.add(b); return b; });
// the biscuit tin on the shelf (and one Gus holds)
function makeTin() { const g = new THREE.Group(); const b = box(0.36, 0.22, 0.36, mat(0x1971c2, { metalness: 0.4 })); g.add(b); const l = box(0.38, 0.04, 0.38, mat(0xd4a017, { metalness: 0.5 })); l.position.y = 0.12; g.add(l); g.userData.lid = l; return g; }
const shelfTin = makeTin(); shelfTin.position.set(0, 0.11, 0); tinShelf.add(shelfTin);
// the storeroom: shelves of tins and files, a small open vent near the ceiling, the visitor book
const STORE = INT.clone().add(new THREE.Vector3(90, 0, 0));
const store = makeRoom(STORE, 4, 5, 3.2, 0x9a9e93, 0x5f646a);
const ventGrille = new THREE.Group();
{ const sm = mat(0x6b4f35); [-1.55, 1.55].forEach(x => { for (let k = 0; k < 4; k++) { const s = box(0.7, 0.06, 4.2, sm); s.position.set(x, 0.4 + k * 0.7, -0.2); store.add(s);
    const r = rnd(k * 7 + (x > 0 ? 3 : 1)); for (let i = 0; i < 7; i++) { const tn = box(0.25, 0.3 + r() * 0.15, 0.25, mat([0x868e96, 0xc92a2a, 0x2f9e44, 0xe9ecef, 0x8a6a4a][Math.floor(r() * 5)])); tn.position.set(x + (r() - 0.5) * 0.3, 0.4 + k * 0.7 + 0.2, -2.0 + i * 0.55 + r() * 0.1); store.add(tn); } } });
  onWall(store, 'n', 0.6, 2.75, 0.55, 0.45, new THREE.MeshBasicMaterial({ color: 0x050608 }), 0.03);
  ventGrille.position.set(0.33, 2.98, -2.42); store.add(ventGrille); const g = box(0.55, 0.45, 0.03, steel); g.position.set(0.27, -0.22, 0); ventGrille.add(g); ventGrille.rotation.z = 0.5;
  onWall(store, 's', 0, 1.15, 1.1, 2.3, mat(0x7a5a3a), 0.08); }
const bookShelf = box(0.3, 0.06, 0.4, mat(0x3b5a3a)); bookShelf.position.set(-1.45, 2.53, 0.6); store.add(bookShelf);
const storeL = new THREE.PointLight(0xffe8c0, 0, 7, 1.3); store.add(storeL);
// Leo's home: kitchen table, a lamp, the front door (south wall), a window
const HOME = new THREE.Vector3(400, 0, -400);
const home = makeRoom(HOME, 8, 6, 3.0, 0xd9cbb0, 0x8a6a4a, 0xece4d4);
const homeDoorM = new THREE.MeshBasicMaterial({ color: 0x6b4423 });
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); home.add(b); return b; };
  add(2.2, 0.1, 1.3, -1.0, 0.85, -0.8, mat(0x9c6b3f)); [[-2.0, -1.3], [0, -1.3], [-2.0, -0.3], [0, -0.3]].forEach(([x, z]) => add(0.1, 0.85, 0.1, x, 0.42, z, mat(0x7a5232)));
  add(0.7, 0.5, 0.7, -1.0, 0.25, -2.0, mat(0x7a5232)); add(0.7, 0.8, 0.1, -1.0, 0.9, -2.35, mat(0x7a5232));
  add(0.25, 0.5, 0.25, 0.2, 1.15, -1.1, mat(0xf0e6c8)); add(0.5, 0.35, 0.5, 0.2, 1.5, -1.1, new THREE.MeshBasicMaterial({ color: 0xffe6a8 }));
  onWall(home, 's', 2.0, 1.1, 1.2, 2.2, homeDoorM, 0.06); onWall(home, 'w', -0.5, 1.7, 1.3, 1.0, new THREE.MeshBasicMaterial({ color: 0xbfd3e6 }), 0.05);
  onWall(home, 'n', 2.0, 1.7, 1.0, 1.2, mat(0x5c7cfa), 0.03); add(1.0, 1.8, 0.5, 3.4, 0.9, -2.7, mat(0xdee2e6)); }
const homeL = new THREE.PointLight(0xffd9a0, 0, 12, 1.1); home.add(homeL); homeL.position.set(0.2, 2.2, -0.6);
const outside = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: 0xf1f5fa })); outside.position.set(2.0, 1.1, 2.93); outside.rotation.y = Math.PI; home.add(outside);
// the rescue-boat deck (recap): grey deck, rail, sea at dusk
const DECK = new THREE.Vector3(0, 0, 160);
const deck = new THREE.Group(); deck.position.copy(DECK); scene.add(deck);
{ const g = mat(0x8d969e), dk = mat(0x4a5259), or = mat(0xf76707); const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); deck.add(b); return b; };
  add(10, 1.6, 4, 0, 0.5, 0, g); add(10.04, 0.3, 4.04, 0, 0.95, 0, or); add(9.8, 0.1, 3.8, 0, 1.32, 0, mat(0x5f676e));
  for (let i = 0; i < 9; i++) add(0.07, 0.85, 0.07, -4.6 + i * 1.05, 1.75, 1.9, dk); add(9.0, 0.07, 0.07, -0.4, 2.17, 1.9, dk);
  add(3.0, 2.0, 2.6, 2.5, 2.3, -0.5, mat(0xdfe3e6)); add(0.05, 0.6, 2.0, 1.0, 2.7, -0.5, new THREE.MeshBasicMaterial({ color: 0xffe8a3 })); }

// =====================================================================
// CAST
// =====================================================================
const leo = makeLeo(); const LU = leo.userData;
const coatM = mat(0x495057, { roughness: 0.8 });
const coat = new THREE.Group(); LU.body.add(coat);
{ const inv = new THREE.MeshBasicMaterial({ visible: false });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.1, 1.2), [coatM, coatM, coatM, coatM, inv, coatM]); shell.position.y = 3.0; shell.castShadow = true; coat.add(shell);
  [-0.7, 0.7].forEach(x => { const p = box(0.7, 2.1, 0.14, coatM); p.position.set(x, 3.0, 0.6); coat.add(p); });
  const collar = box(2.36, 0.35, 1.35, coatM); collar.position.y = 3.95; coat.add(collar);
  const skirt = box(2.2, 0.6, 1.2, coatM); skirt.position.y = 1.85; coat.add(skirt);
  [LU.armL, LU.armR].forEach(a => { const s = box(1.05, 1.18, 1.05, coatM); s.position.y = -0.56; a.add(s); s.userData.coat = true; }); }
const beanie = new THREE.Group(); LU.headG.add(beanie); { const b = box(1.48, 0.5, 1.48, mat(0x1a1a1a)); b.position.y = 1.4; beanie.add(b); const r = box(1.52, 0.18, 1.52, mat(0x2b2b2b)); r.position.y = 1.18; beanie.add(r); }
function coatOn(v) { coat.visible = v; beanie.visible = v; [LU.armL, LU.armR].forEach(a => a.children.forEach(c => { if (c.userData.coat) c.visible = v; })); }
const pack = new THREE.Group(); LU.body.add(pack);
{ const b = box(1.7, 1.9, 0.8, mat(0x2b2f36)); b.position.set(0, 3.0, -1.0); pack.add(b); const f = box(1.2, 0.8, 0.2, mat(0x3a3f47)); f.position.set(0, 2.6, -1.45); pack.add(f); }
function addScar(p) { const s = box(0.3, 0.06, 0.03, mat(0xc77b6b)); s.position.set(0.2, 0.2, 0.66); s.rotation.z = 0.25; s.castShadow = false; p.userData.headG.add(s); return s; }
addScar(leo);
const held = {};
function holdable(person, name, obj, s = 2.78, arm = 'armR') { obj.scale.setScalar(s / (person.userData.wScale || 1)); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); person.userData[arm].add(p); held[name] = p; p.visible = false; return p; }
function holdOn(name, armRot) { const h = held[name]; h.visible = true; h.rotation.x = -armRot; }
{ const ph = new THREE.Group(); const b = box(0.08, 0.012, 0.16, darkM); ph.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), new THREE.MeshBasicMaterial({ color: 0x8fb8ff })); s.rotation.x = -Math.PI / 2; s.position.y = 0.007; ph.add(s); holdable(leo, 'phone', ph); }
{ const e = new THREE.Group(); const p = box(0.16, 0.01, 0.1, mat(0xf3e9d2)); e.add(p); const s = box(0.035, 0.014, 0.035, mat(0x2f9e44, { emissive: 0x0b3d18 })); s.position.y = 0.008; e.add(s); holdable(leo, 'envelope', e); }
{ const e = new THREE.Group(); const p = box(0.16, 0.01, 0.1, mat(0xf8f9fa)); e.add(p); holdable(leo, 'cash', e); }
{ const b = new THREE.Group(); const c = box(0.2, 0.05, 0.28, mat(0x5c3d1e)); b.add(c); const p = box(0.19, 0.06, 0.26, mat(0xefe6cf)); p.position.y = 0.01; b.add(p); holdable(leo, 'book', b); }
{ const m = box(0.06, 0.12, 0.06, darkM); holdable(leo, 'mic', m); }
{ const t = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 5, 10), mat(0xdee2e6)); t.add(r); holdable(leo, 'tape', t, 2.78, 'armL'); }
const boy = makeLeo(); boy.scale.setScalar(0.36 * 0.6); { const u = boy.userData; [u.legL, u.legR].forEach(l => l.children[1].material = mat(0xf2c79b)); } addScar(boy);
// Gus: green hat (hand-held when he takes it off), duffel, the soup ladle, the biscuit tin
const gus = makeGus(); gus.userData.wScale = 1.22;
const duffel = box(0.9, 0.9, 2.6, mat(0x3b5a3a)); duffel.position.set(1.3, 3.9, -0.2); duffel.rotation.x = 0.2; gus.userData.body.add(duffel);
{ const h = box(0.4, 0.14, 0.4, mat(0x2b8a3e)); holdable(gus, 'hat', h); }
{ const s = box(0.03, 0.03, 0.2, steel); holdable(gus, 'spoon', s); }
{ const n = box(0.16, 0.01, 0.11, mat(0xf5ecd7)); holdable(gus, 'note', n); }
{ const t = makeTin(); const g = new THREE.Group(); g.add(t); t.userData.lid.visible = false; holdable(gus, 'tin', g, 2.78 * 0.36); held.tin.children[0].position.y = -0.05; }
// Nadia: strong build, dark brown skin, black braid, red snowsuit, black boots, goggles up on her head, grey gloves
const nadia = makePerson({ skin: 0x6b4428, shirt: 0xc92a2a, pants: 0xc92a2a, shoes: 0x111111, hair: 0x111111, brows: 0x111111, height: 1.0, width: 1.08, belt: null });
{ const u = nadia.userData; const br = box(0.35, 1.6, 0.35, mat(0x111111)); br.position.set(0, 0.3, -0.75); u.headG.add(br);
  const gg = box(1.5, 0.3, 0.3, mat(0x1d1d1d)); gg.position.set(0, 1.35, 0.55); u.headG.add(gg); const lens = box(1.0, 0.22, 0.05, mat(0xf08c00, { metalness: 0.6, roughness: 0.2 })); lens.position.set(0, 1.35, 0.71); u.headG.add(lens);
  [u.armL, u.armR].forEach(a => { a.children[1].material = mat(0x868e96); }); const zip = box(0.08, 1.8, 0.04, mat(0xf1f3f5)); zip.position.set(0, 3.0, 0.52); u.body.add(zip); }
// Felix: thin and tall, pale, messy fair hair, round wire glasses, baggy blue jumper with a white snowflake pattern, grey trousers, slippers
const felix = makePerson({ skin: 0xf6dcc8, shirt: 0x1c4f9c, pants: 0x868e96, shoes: 0xb5a58a, hair: 0xe3cf8f, brows: 0xc9b06a, height: 1.12, width: 0.86, belt: null });
{ const u = felix.userData; const fr = mat(0x8a8a8a, { metalness: 0.6 });
  [-0.26, 0.26].forEach(x => { [[0, 0.15, 0.34, 0.04], [0, -0.15, 0.34, 0.04], [0.15, 0, 0.04, 0.34], [-0.15, 0, 0.04, 0.34]].forEach(([dx, dy, w, h]) => { const b = box(w, h, 0.04, fr); b.position.set(x + dx, 0.74 + dy, 0.67); b.castShadow = false; u.headG.add(b); }); });
  const tuft = box(0.5, 0.3, 0.5, mat(0xe3cf8f)); tuft.position.set(0.3, 1.6, 0.1); tuft.rotation.z = 0.4; u.headG.add(tuft); const tuft2 = box(0.4, 0.25, 0.4, mat(0xe3cf8f)); tuft2.position.set(-0.35, 1.58, -0.2); tuft2.rotation.z = -0.5; u.headG.add(tuft2);
  const wm = mat(0xf8f9fa); [[-0.5, 3.4], [0.5, 3.4], [0, 2.8], [-0.5, 2.3], [0.5, 2.3]].forEach(([x, y]) => { [0, 1.05, 2.1].forEach(r => { const s = box(0.36, 0.07, 0.03, wm); s.position.set(x, y, 0.52); s.rotation.z = r; u.body.add(s); }); });
  const hem = box(2.15, 0.35, 1.15, mat(0x1c4f9c)); hem.position.y = 2.05; u.body.add(hem); }
{ const ex = new THREE.Group(); const b = box(0.12, 0.38, 0.12, mat(0xe03131)); ex.add(b); const n = box(0.06, 0.06, 0.1, darkM); n.position.set(0, 0.2, 0.06); ex.add(n); holdable(felix, 'ext', ex, 2.78 / 0.86); }
{ const b = new THREE.Group(); const c = box(0.24, 0.1, 0.24, mat(0xf1f3f5)); b.add(c); const s = box(0.2, 0.02, 0.2, mat(0xffffff)); s.position.y = 0.05; b.add(s); holdable(felix, 'bowl', b, 2.78 / 0.86, 'armL'); }
{ const s = box(0.03, 0.03, 0.2, steel); holdable(felix, 'spoon', s, 2.78 / 0.86); }
{ const cb = new THREE.Group(); const b = box(0.16, 0.012, 0.22, mat(0x6b4f35)); cb.add(b); const p = box(0.15, 0.01, 0.2, mat(0xf1f3f5)); p.position.y = 0.008; cb.add(p); holdable(felix, 'clip', cb, 2.78 / 0.86, 'armL'); }
const PEOPLE = [leo, boy, gus, nadia, felix];
// the rope between Leo and Felix (scene 11)
const ropeM = mat(0xb08d57);
const ropeSeg = box(0.05, 0.05, 1, ropeM); ropeSeg.castShadow = false; scene.add(ropeSeg);
const waistW = p => { p.updateWorldMatrix(true, true); return new THREE.Vector3(0, 2.2, 0.3).applyMatrix4(p.userData.body.matrixWorld); };
function rope(a, b, sag = 0.15) { const p = waistW(a), q = waistW(b); ropeSeg.visible = true; ropeSeg.position.copy(p).add(q).multiplyScalar(0.5); ropeSeg.position.y -= sag; ropeSeg.lookAt(q.x, q.y - sag * 0.5, q.z); ropeSeg.scale.z = p.distanceTo(q) + 0.05; }
const loops = [leo, felix].map(p => { const b = box(2.2, 0.16, 1.2, ropeM); b.position.y = 2.25; p.userData.body.add(b); b.visible = false; return b; });

// ---------- camera helpers ----------
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz + Math.cos(T_ * 53) * s); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
const camO = (o) => (px, py, pz, tx, ty, tz, fov) => cam(o.x + px, o.y + py, o.z + pz, o.x + tx, o.y + ty, o.z + tz, fov);
const camOL = (o) => (a, b, k) => camLerp([o.x + a[0], o.y + a[1], o.z + a[2], o.x + a[3], o.y + a[4], o.z + a[5], a[6]], [o.x + b[0], o.y + b[1], o.z + b[2], o.x + b[3], o.y + b[4], o.z + b[5], b[6]], k);
function faceCam(p, d = 1.0, fov = 32, side = 0, up = 0) { d *= 1.65; side *= 1.3; fov *= 1.15; const u = p.userData; u.headG.updateWorldMatrix(true, false); const hp = new THREE.Vector3(0, 0.7, 0).applyMatrix4(u.headG.matrixWorld);
  const ry = p.rotation.y; cam(hp.x + Math.sin(ry) * d + Math.cos(ry) * side, hp.y + up, hp.z + Math.cos(ry) * d - Math.sin(ry) * side, hp.x, hp.y - 0.02, hp.z, fov); }
function headW(p) { p.userData.headG.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0.7, 0).applyMatrix4(p.userData.headG.matrixWorld); }
function behindCam(p, tg, back = 2.0, side = 0.7, up = 2.1, fov = 30) { const dx = tg.x - p.position.x, dz = tg.z - p.position.z, L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L;
  cam(p.position.x - fx * back - fz * side, p.position.y + up, p.position.z - fz * back + fx * side, tg.x, tg.y, tg.z, fov); }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);
function put(c, x, y, z, ry = 0) { scene.add(c); c.visible = true; c.position.set(x, y, z); c.rotation.set(0, ry, 0); }
const putM = (c, x, z, ry = 0, dy = 0) => put(c, x, mg(x, z) + dy, z, ry);
const putO = (o) => (c, x, z, ry = 0, y = 0) => put(c, o.x + x, o.y + y, o.z + z, ry);
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function look(o = {}) { coatOn(!!o.coat); pack.visible = o.pack ?? false; gus.userData.hat.visible = o.hat ?? true; duffel.visible = o.duffel ?? false; }
function walkP(p, t, amt = 0.7, rate = 6, extra = {}) { pose(p, { walk: t * rate, walkAmt: amt, ...extra }); }
const _v = new THREE.Vector3();
function mountain(preset, b = preset, k = 0, near = 25, far = 200) { setSky(preset, b, k); fogR(near, far); mtn.visible = true; station.visible = true; }
const camH = camO(HALL), camC = camO(CTRL), camK = camO(KIT), camS = camO(STORE), camHm = camO(HOME);
const camHL = camOL(HALL), camCL = camOL(CTRL), camKL = camOL(KIT), camSL = camOL(STORE);
const putH = putO(HALL), putC = putO(CTRL), putK = putO(KIT), putS = putO(STORE), putHm = putO(HOME), putD = putO(DECK);
function inRoom(g, preset = 'room', near = 30, far = 80) { setSky(preset); fogR(near, far); g.visible = true; }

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
function flashback(a = 0.65) { g2.save(); g2.globalCompositeOperation = 'saturation'; g2.fillStyle = `rgba(128,128,128,${a})`; g2.fillRect(0, 0, W, H); g2.restore(); g2.fillStyle = 'rgba(20,24,30,0.18)'; g2.fillRect(0, 0, W, H); }
function dim(a = 0.35) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
function nameTag(txt, p, t, t0, t1, color = '#ffd43b') { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.25)) * (1 - ease(prog(t, t1 - 0.2, t1)));
  p.userData.headG.updateWorldMatrix(true, false); _v.set(0, 1.9, 0).applyMatrix4(p.userData.headG.matrixWorld).project(camera);
  if (_v.z > 1) return; const x = clamp((_v.x * 0.5 + 0.5) * W, 120, W - 120), y = clamp((-_v.y * 0.5 + 0.5) * H - 20, VERT ? 330 : 110, H * 0.5);
  g2.save(); g2.globalAlpha = k; g2.translate(x, y); g2.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); const s = VERT ? 54 : 46; g2.font = `${s}px "Lucky"`; const w = g2.measureText(txt).width + 36;
  g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = color; g2.lineWidth = 5; g2.beginPath(); g2.roundRect(-w / 2, -s * 0.62, w, s * 1.24, 14); g2.fill(); g2.stroke();
  g2.beginPath(); g2.moveTo(-12, s * 0.62); g2.lineTo(12, s * 0.62); g2.lineTo(0, s * 0.62 + 18); g2.closePath(); g2.fillStyle = color; g2.fill(); strokeText(txt, 0, 2, s, '#fff', 'center', 0.1); g2.restore(); }
function paper(k, rot, draw, o = {}) { if (k <= 0) return; const wf = o.w ? (VERT ? o.w : o.w * 0.8) : (VERT ? 0.86 : 0.42), asp = o.a ?? 0.66;
  g2.save(); g2.globalAlpha = k; const pw = W * wf, ph = pw * asp, x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.5) - ph / 2, u = pw / 100;
  g2.translate(W / 2, y + ph / 2); g2.rotate(rot); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
  g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph); g2.fillStyle = o.bg || '#efe8d4'; g2.fillRect(x, y, pw, ph);
  draw(x, y, pw, ph, u); g2.restore(); }
const hand = u => `italic ${u}px Georgia, "Times New Roman", serif`;
function typeLines(L, t, x, y, pw, ph, u, size, color, dur = 2.2, rows = [0.4, 0.66]) { const total = L.reduce((a, l) => a + l.length, 0); const shown = Math.floor(clamp(t / dur) * total); g2.fillStyle = color; g2.font = hand(size * u); g2.textAlign = 'center'; g2.textBaseline = 'middle';
  let c = 0; L.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown - c)); c += l.length; g2.fillText(s, x + pw / 2 - (g2.measureText(l).width - g2.measureText(s).width) / 2, y + ph * rows[i]); }); }
function envCard(k) { paper(k, -0.05, (x, y, pw, ph, u) => { g2.strokeStyle = 'rgba(150,130,95,0.6)'; g2.lineWidth = 0.6 * u; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x + pw / 2, y + ph * 0.55); g2.lineTo(x + pw, y); g2.stroke();
  g2.fillStyle = '#2f9e44'; g2.beginPath(); g2.arc(x + pw / 2, y + ph * 0.55, 8 * u, 0, 7); g2.fill(); g2.fillStyle = '#1f6f30'; g2.beginPath(); g2.arc(x + pw / 2, y + ph * 0.55, 5 * u, 0, 7); g2.fill(); }, { bg: '#f3e9d2', a: 0.62, w: VERT ? 0.8 : 0.5 }); }
function photoCard(k, back = false, t = 0) { paper(k, back ? 0.03 : -0.04, (x, y, pw, ph, u) => {
  if (back) { g2.fillStyle = '#f8f6f0'; g2.fillRect(x + 2 * u, y + 2 * u, pw - 4 * u, ph - 4 * u); typeLines(['Station Nine.', 'Saturday.'], t, x, y, pw, ph, u, 10, '#1b2a3a', 1.6, [0.38, 0.64]); return; }
  const ix = x + 4 * u, iy = y + 4 * u, iw = pw - 8 * u, ih = ph - 8 * u;
  const gr = g2.createLinearGradient(0, iy, 0, iy + ih); gr.addColorStop(0, '#8fa9c4'); gr.addColorStop(1, '#dfe7ee'); g2.fillStyle = gr; g2.fillRect(ix, iy, iw, ih);
  g2.fillStyle = '#6c7a89'; g2.beginPath(); g2.moveTo(ix, iy + ih); g2.lineTo(ix + iw * 0.25, iy + ih * 0.25); g2.lineTo(ix + iw * 0.5, iy + ih * 0.62); g2.lineTo(ix + iw * 0.72, iy + ih * 0.12); g2.lineTo(ix + iw, iy + ih * 0.55); g2.lineTo(ix + iw, iy + ih); g2.closePath(); g2.fill();
  g2.fillStyle = '#f8f9fa'; [[0.25, 0.25], [0.72, 0.12]].forEach(([a, b]) => { g2.beginPath(); g2.moveTo(ix + iw * (a - 0.09), iy + ih * (b + 0.17)); g2.lineTo(ix + iw * a, iy + ih * b); g2.lineTo(ix + iw * (a + 0.09), iy + ih * (b + 0.17)); g2.closePath(); g2.fill(); });
  g2.fillStyle = '#f1f3f5'; g2.fillRect(ix, iy + ih * 0.78, iw, ih * 0.22);
  const sx = ix + iw * 0.56, sy = iy + ih * 0.6; g2.fillStyle = '#6c7178'; g2.fillRect(sx, sy, iw * 0.2, ih * 0.16); g2.fillStyle = '#495057'; g2.fillRect(sx + iw * 0.16, sy - ih * 0.36, 0.8 * u, ih * 0.36); g2.fillStyle = '#343a40'; g2.fillRect(sx + iw * 0.03, sy - ih * 0.06, 2.2 * u, ih * 0.06);
  g2.fillStyle = '#c9d3dc'; g2.fillRect(sx + iw * 0.05, sy + ih * 0.05, 3 * u, 2.5 * u); g2.fillRect(sx + iw * 0.12, sy + ih * 0.05, 3 * u, 2.5 * u); }, { bg: '#ffffff', a: 0.7, w: VERT ? 0.8 : 0.5 }); }
function noteCard(k, t) { paper(k, 0.02, (x, y, pw, ph, u) => { g2.strokeStyle = 'rgba(160,140,100,0.5)'; g2.lineWidth = 0.4 * u; g2.strokeRect(x + 3 * u, y + 3 * u, pw - 6 * u, ph - 6 * u);
  typeLines(['Next time,', 'come alone.'], t, x, y, pw, ph, u, 9, '#1b2a3a', 1.8, [0.38, 0.64]); }, { bg: '#f5ecd7', a: 0.5 }); }
function phoneCard(k, t) { if (k <= 0) return; g2.save(); g2.globalAlpha = k; const pw = VERT ? W * 0.72 : W * 0.32, ph = pw * 1.55, x = (W - pw) / 2, y = (VERT ? H * 0.32 : H * 0.5) - ph / 2, u = pw / 100;
  g2.fillStyle = '#16181b'; g2.beginPath(); g2.roundRect(x - 3 * u, y - 3 * u, pw + 6 * u, ph + 6 * u, 9 * u); g2.fill(); g2.fillStyle = '#eef1f5'; g2.beginPath(); g2.roundRect(x, y, pw, ph, 7 * u); g2.fill();
  g2.fillStyle = '#d0d6dd'; g2.fillRect(x, y, pw, 12 * u); g2.fillStyle = '#333'; g2.font = `bold ${6 * u}px Arial`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('Mom', x + pw / 2, y + 6.5 * u);
  const L = ['Going to Station Nine', 'in the mountains.', 'Back Monday. If not,', 'call mountain rescue.']; g2.fillStyle = '#4dabf7'; g2.beginPath(); g2.roundRect(x + 14 * u, y + 18 * u, pw - 18 * u, 40 * u, 5 * u); g2.fill();
  g2.fillStyle = '#fff'; g2.font = `${6.2 * u}px Arial`; g2.textAlign = 'left'; L.forEach((l, i) => g2.fillText(l, x + 18 * u, y + 25 * u + i * 9 * u));
  if (t > 1.2) { g2.fillStyle = '#dee2e6'; g2.beginPath(); g2.roundRect(x + 4 * u, y + 66 * u, 76 * u, 20 * u, 5 * u); g2.fill();
    for (let i = 0; i < 6; i++) { const cx = x + 12 * u + i * 12 * u, cy = y + 76 * u; if (i % 2 === 0) { g2.fillStyle = '#6c7a89'; g2.beginPath(); g2.moveTo(cx - 5 * u, cy + 4 * u); g2.lineTo(cx, cy - 5 * u); g2.lineTo(cx + 5 * u, cy + 4 * u); g2.closePath(); g2.fill(); g2.fillStyle = '#fff'; g2.beginPath(); g2.moveTo(cx - 2 * u, cy - 1 * u); g2.lineTo(cx, cy - 5 * u); g2.lineTo(cx + 2 * u, cy - 1 * u); g2.closePath(); g2.fill(); }
      else { g2.fillStyle = '#fcc419'; g2.beginPath(); g2.arc(cx, cy, 4.6 * u, 0, 7); g2.fill(); g2.fillStyle = '#333'; g2.fillRect(cx - 2.4 * u, cy - 1.6 * u, 1.2 * u, 1.2 * u); g2.fillRect(cx + 1.2 * u, cy - 1.6 * u, 1.2 * u, 1.2 * u); g2.beginPath(); g2.arc(cx, cy + 2.6 * u, 1.6 * u, Math.PI, 0); g2.lineWidth = 0.7 * u; g2.strokeStyle = '#333'; g2.stroke(); } } }
  g2.restore(); }
function noSignalCard(k) { if (k <= 0) return; g2.save(); g2.globalAlpha = k; const pw = VERT ? W * 0.6 : W * 0.28, ph = pw * 0.6, x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.45) - ph / 2, u = pw / 100;
  g2.fillStyle = '#16181b'; g2.beginPath(); g2.roundRect(x, y, pw, ph, 6 * u); g2.fill(); g2.fillStyle = '#20252b'; g2.fillRect(x + 4 * u, y + 4 * u, pw - 8 * u, ph - 8 * u);
  for (let i = 0; i < 4; i++) { g2.fillStyle = '#495057'; g2.fillRect(x + 30 * u + i * 10 * u, y + 30 * u - i * 5 * u, 7 * u, 8 * u + i * 5 * u); }
  g2.strokeStyle = '#ff6b6b'; g2.lineWidth = 3 * u; g2.beginPath(); g2.moveTo(x + 26 * u, y + 10 * u); g2.lineTo(x + 74 * u, y + 40 * u); g2.stroke();
  g2.fillStyle = '#ff6b6b'; g2.font = `bold ${10 * u}px Arial`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('NO SIGNAL', x + pw / 2, y + ph * 0.8); g2.restore(); }
// the visitor book page: old orange crayon, and fresh crayon underneath
function bookCard(k, t, fresh) { paper(k, -0.02, (x, y, pw, ph, u) => { g2.fillStyle = fresh ? '#efe6cf' : '#e7d9b4'; g2.fillRect(x, y, pw, ph);
  g2.strokeStyle = 'rgba(120,100,70,0.3)'; g2.lineWidth = 0.3 * u; for (let i = 1; i < 10; i++) { g2.beginPath(); g2.moveTo(x, y + i * ph / 10); g2.lineTo(x + pw, y + i * ph / 10); g2.stroke(); }
  g2.fillStyle = '#5c5040'; g2.font = hand(4.2 * u); g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.fillText('VISITORS', x + 6 * u, y + 0.5 * ph / 10);
  g2.textAlign = 'center'; const crayon = (txt, cx, cy, size, col, a) => { g2.save(); g2.globalAlpha *= a; g2.font = `${size * u}px "Lucky"`; g2.fillStyle = col; g2.translate(cx, cy); g2.rotate(-0.04); g2.fillText(txt, 0, 0); g2.globalAlpha *= 0.35; g2.fillText(txt, 0.6 * u, 0.5 * u); g2.restore(); };
  crayon('12 MARCH 2006', x + pw * 0.5, y + 2.2 * ph / 10, 5.5, '#c2621a', 0.7); crayon('TAKE ME HOME', x + pw * 0.5, y + 3.7 * ph / 10, 11, '#d9700f', 0.75);
  if (fresh) { const k2 = clamp(t / 0.6); crayon('12 MARCH 2026', x + pw * 0.5, y + 6.1 * ph / 10, 5.5, '#ff7f11', k2); crayon("HE'S COMING", x + pw * 0.5, y + 7.8 * ph / 10, 12, '#ff7f11', clamp((t - 0.5) / 0.6)); } }, { bg: '#e7d9b4', a: 0.95, w: VERT ? 0.84 : 0.42 }); }
function ticketCard(k) { paper(k, 0.06, (x, y, pw, ph, u) => { g2.strokeStyle = 'rgba(100,80,50,0.5)'; g2.setLineDash([2 * u, 1.5 * u]); g2.lineWidth = 0.5 * u; g2.strokeRect(x + 3 * u, y + 3 * u, pw - 6 * u, ph - 6 * u); g2.setLineDash([]);
  g2.font = `${11 * u}px "Lucky"`; g2.fillStyle = '#d9700f'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('TAKE ME HOME', x + pw / 2, y + ph * 0.55); }, { bg: '#d9c9a0', a: 0.42, w: VERT ? 0.7 : 0.36 }); }
function ruleCard(t, t0, t1, num, lines) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const L = VERT ? lines[0] : lines[1]; const w = W * 0.92, h = (VERT ? 140 : 110) + L.length * (VERT ? 54 : 48); g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText(num, W / 2, y - h / 2 + 52, fit(num, 60, w * 0.9), '#ffd43b', 'center', 0.12);
  L.forEach((l, i) => strokeText(l, W / 2, y - h / 2 + 118 + i * (VERT ? 54 : 48), fit(l, VERT ? 48 : 42, w * 0.9), '#fff', 'center', 0.12)); g2.restore(); }
function goalCard(t, t0, t1, txt) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1))); g2.save(); g2.globalAlpha = k;
  const y = H * (VERT ? 0.2 : 0.18), w = W * (VERT ? 0.9 : 0.62), h = VERT ? 190 : 140; g2.fillStyle = 'rgba(15,20,35,0.82)'; g2.strokeStyle = '#ffd43b'; g2.lineWidth = 6; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('TODAY:', W / 2, y - h * 0.22, fit('TODAY:', 52, w * 0.9), '#ffd43b', 'center', 0.12); strokeText(txt, W / 2, y + h * 0.2, fit(txt, VERT ? 56 : 50, w * 0.9), '#fff', 'center', 0.12); g2.restore(); }
function frost(a) { if (a <= 0) return; g2.save(); g2.globalAlpha = a; const r = rnd(5); g2.fillStyle = 'rgba(225,235,245,0.55)'; g2.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { g2.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; g2.beginPath(); g2.arc(r() * W, r() * H, 20 + r() * 90, 0, 7); g2.fill(); } g2.restore(); }
function wipeFrost(k) { if (k >= 1) return; mgc.globalCompositeOperation = 'source-over'; mgc.clearRect(0, 0, W, H); const r = rnd(5); mgc.fillStyle = 'rgba(225,235,245,0.8)'; mgc.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { mgc.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; mgc.beginPath(); mgc.arc(r() * W, r() * H, 20 + r() * 90, 0, 7); mgc.fill(); }
  mgc.globalCompositeOperation = 'destination-out'; mgc.beginPath(); mgc.ellipse(W / 2, H * 0.42, W * 0.7 * k, H * 0.32 * k, -0.1, 0, 7); mgc.fill(); g2.drawImage(maskC, 0, 0); }
const maskC = document.createElement('canvas'); maskC.width = W; maskC.height = H; const mgc = maskC.getContext('2d');
function endCard(t, t0) { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.35)); g2.save(); g2.translate(W / 2, H * 0.28); g2.scale(k, k);
  strokeText('DAY 2 IS NEXT', 0, -95, fit('DAY 2 IS NEXT', 74, W * 0.86), '#ffd43b', 'center');
  g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }

// =====================================================================
// SCENES
// =====================================================================
const S = {};
const ALL = [mtn, roadEnd, hall, ctrl, kit, store, home, deck, cat, glow, flakes, ropeSeg];
// the three at the door, pressed against it (Gus hammering), facing the door (-z)
function atDoor(t, hammer = true) { putM(leo, DOOR.x - 0.9, 1.2, Math.PI + 0.25); putM(gus, DOOR.x + 0.1, 0.85, Math.PI); putM(nadia, DOOR.x + 1.1, 1.3, Math.PI - 0.3);
  if (hammer) pose(gus, { armL: -2.3 + Math.abs(Math.sin(t * 9)) * 0.9, armR: -2.3 + Math.abs(Math.sin(t * 9 + 1.6)) * 0.9 }); else pose(gus, { armL: -0.3, armR: -0.3 });
  pose(leo, { armL: -0.4, armR: -1.2, headY: 0.9 }); pose(nadia, { armL: -1.6, armR: -0.3, headY: -0.9 }); face(leo, 'scared'); face(nadia, 'scared'); face(gus, 'scared'); }
// the avalanche front over time in scenes 1 and 6: tf = time the slab breaks, ta = time it reaches the road
function frontAt(t, tf, ta) { const k = prog(t, tf, ta); return lerp(-40, 26, ease(k) * 0.6 + k * 0.4); }

S[1] = (t, D) => { // hook: a white wall rolling down at three tiny figures at the locked door; Gus's fists; the snow swallowing the road
  mountain('mstorm', 'mstorm', 0, 22, 170); look({ coat: true, pack: true, hat: true, duffel: true }); doorP.rotation.y = 0; smokeOn(t); cable(0);
  const front = lerp(-16, 22, prog(t, 0, D)); avalanche(front, t); debris(front); shake = 0.04 + prog(t, 0, D) * 0.08;
  put(cat, CAT.x, -2.6 * prog(front, CAT.z - 5, CAT.z + 4), CAT.z, CAT.ry);
  atDoor(t); snowfall(t, 0.6, 4);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(13 - k * 1.5, 1.4, 10 - k, -3, 3.5 - k, -6, 50); }                                   // low and wide: the wall rolling down toward three tiny figures
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); const h = headW(gus); cam(DOOR.x - 0.3 + k * 0.2, h.y + 0.35, 2.8, DOOR.x + 0.1, h.y - 0.1, 0.1, 34); }   // Gus's fists on the steel
  else { const k = prog(t, cs(2), D); cam(9 - k, 6.5, 6 + k, -7, 0.5, 6, 52); }                                 // reverse over their shoulders: the snow swallows the road
  return () => { vignette(0.45); hud('DAY 1', t, 0.15, VERT ? W / 2 : 70, TOPY - 10, 70, '#ffd43b', VERT ? 'center' : 'left'); caption(this_caps, t); };
};

S[2] = (t, D) => { // recap: Station Nine; the island; the envelope on the boat; photo and note; the boy far away; the back of the photo
  let fx = null;
  if (t < cs(1)) { mountain('mday', 'mday', 0, 30, 220); smokeOn(t); cable(0); snowfall(t, 0.2, 2); const k = prog(t, 0, cs(1)); cam(-6 + k * 3, 4, 26, SX, 2.5, SZ, 34); }   // establishing: Station Nine on the cliff
  else if (t < cs(2) || (t >= cs(4) && t < cs(5))) { setSky('fdusk'); fogR(40, 260); island.visible = true; water.visible = true; setWater(T_, 0.0, 0.6);
    const bx = 3, bz = 11; put(boy, bx, groundH(bx, bz), bz, 0.4); pose(boy, { armL: -0.2, armR: -0.2 }); face(boy, 'neutral');
    if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); cam(-24 + k * 6, 6, 34, 0, 1, 0, 40); }
    else { const k = prog(t, cs(4), cs(5)); cam(bx + 6 - k * 1.5, groundH(bx, bz) + 1.0, bz + 9 - k * 2, bx, groundH(bx, bz) + 0.4, bz, 26); }
    fx = 'flash'; }
  else if (t < cs(3)) { setSky('deckdusk'); fogR(40, 260); deck.visible = true; water.visible = true; setWater(T_, -0.3, 0.6); look({ coat: false, pack: false });
    putD(leo, -1.5, 0.6, Math.PI / 2 + 0.3, 1.37); pose(leo, { sit: true, armR: -1.2, armL: -0.8 }); leo.position.y -= 0.3; if (t > cs(2) + 1.2) holdOn('envelope', -1.2); face(leo, 'worried');
    const k = prog(t, cs(2), cs(3)); if (t < cs(2) + 1.2) cam(DECK.x + 4 - k * 2, 3.2, DECK.z + 6, DECK.x - 1.5, 1.9, DECK.z + 0.6, 34); else { const e = held.envelope.getWorldPosition(new THREE.Vector3()); cam(e.x + 0.4, e.y + 0.55, e.z + 0.5, e.x, e.y, e.z, 30); } }
  else { inRoom(home, 'roomdim'); homeL.intensity = 3; look({ coat: false }); putHm(leo, -1.0, -1.9, 0); pose(leo, { sit: true, armL: -1.2, armR: -1.2 }); leo.position.y -= 0.12; face(leo, 'worried');
    const k = prog(t, cs(5), D); camHm(-1.0 + k * 0.3, 2.3, 0.6 - k * 0.3, -1.0, 1.0, -1.0, 40); }
  return () => { vignette(0.4); if (fx === 'flash') flashback(0.55);
    if (t < cs(1)) hud('THE 9TH TIME', t, 0.3, W / 2, TOPY + 10, 66, '#ff6b6b', 'center');
    if (t > cs(2) + 0.5 && t < cs(3)) { dim(0.25); envCard(ease(prog(t, cs(2) + 0.5, cs(2) + 0.8))); }
    if (t > cs(3) && t < cs(4)) { dim(0.35); const mid = cs(3) + (cs(4) - cs(3)) * 0.45; if (t < mid) photoCard(ease(prog(t, cs(3), cs(3) + 0.3))); else noteCard(ease(prog(t, mid, mid + 0.3)), t - mid); }
    if (t > cs(5) + 0.4) { dim(0.3); photoCard(ease(prog(t, cs(5) + 0.4, cs(5) + 0.7)), true, t - cs(5) - 0.4); }
    caption(this_caps, t); };
};

S[3] = (t, D) => { // dawn: Gus in Leo's doorway reading the note; "alone. With Gus."; the phone
  inRoom(home, 'roomdim'); homeL.intensity = 2.5; look({ coat: true, pack: true, hat: true, duffel: true });
  putHm(gus, 2.0, 2.45, Math.PI); putHm(leo, 0.7, 1.5, faceTo(0.7, 1.5, 2.0, 2.45));
  pose(gus, { armR: -1.5, armL: -0.3 }); face(gus, t < cs(1) ? 'worried' : 'happy'); face(leo, t > cs(1) ? 'neutral' : 'worried');
  if (t < cs(1)) holdOn('note', -1.5);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camHm(2.9, 1.9, -0.1 + k * 0.2, 1.6, 1.5, 2.2, 40); pose(leo, { armL: -0.2, armR: -0.2 }); }      // two-shot, Gus holding the note at arm's length
  else if (t < cs(2)) { leo.rotation.y = Math.PI * 0.8; pose(leo, { armL: -0.2, armR: -0.2, armRz: 0.4, armLz: -0.4 }); faceCam(leo, 1.4, 34, 0.4); }                              // Leo shrugs
  else { pose(leo, { armR: -1.2, armL: -0.4 }); holdOn('phone', -1.2); face(leo, 'happy'); const p = held.phone.getWorldPosition(new THREE.Vector3()); cam(p.x - 0.5, p.y + 0.6, p.z - 0.4, p.x, p.y, p.z, 32); }
  return () => { vignette(0.35); if (t > cs(2) + 0.3) { dim(0.35); phoneCard(ease(prog(t, cs(2) + 0.3, cs(2) + 0.6)), t - cs(2) - 0.3); } caption(this_caps, t); };
};

S[4] = (t, D) => { // the road end: tin hut, Big Linda, Nadia; cash; "Storm's coming"; Gus names her
  setSky('mstorm'); fogR(40, 240); roadEnd.visible = true; look({ coat: true, pack: true, hat: true, duffel: true });
  const C = { x: RE.x + 2, z: RE.z + 2 }; put(cat, C.x, 0, C.z, 0.5);
  put(nadia, C.x - 2.8, 0, C.z + 1.6, 0.9); put(leo, C.x - 1.2, 0, C.z + 3.6, Math.PI - 0.6); put(gus, C.x + 0.2, 0, C.z + 3.9, Math.PI + 0.2);
  pose(nadia, { armL: -0.2, armR: -0.2, lean: -0.08 }); face(nadia, 'neutral'); face(gus, 'happy'); face(leo, 'neutral');
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(RE.x - 14 + k * 3, 2.6, RE.z + 16, C.x - 1.5, 1.6, C.z, 40); }                             // wide: the hut and the snowcat, dark clouds
  else if (t < cs(2)) { pose(leo, { armR: -1.3 }); holdOn('cash', -1.3); nadia.rotation.y = faceTo(nadia.position.x, nadia.position.z, leo.position.x, leo.position.z); pose(nadia, { armL: -1.2 }); const k = prog(t, cs(1), cs(2)); cam(C.x - 6 + k * 0.5, 2.2, C.z + 6.5, C.x - 2.0, 1.4, C.z + 2.6, 32); }
  else if (t < cs(3)) { face(nadia, 'determined'); nadia.rotation.y = -0.5; faceCam(nadia, 1.6, 34, 0.3); pose(nadia, { armR: -0.9 + Math.sin(t * 3) * 0.2 }); }
  else { put(gus, C.x + 1.0, 0, C.z + 3.0, Math.PI + 0.3); pose(gus, { armR: -1.9 + Math.sin(t * 6) * 0.25 }); face(gus, 'happy'); const k = prog(t, cs(3), D); cam(C.x + 4 - k, 2.4, C.z + 7, C.x + 0.4, 1.9, C.z + 2.0, 34); }
  return () => { vignette(0.4); if (t > cs(2) && t < cs(3) + 1) hud('STORM IN 4 HOURS', t, cs(2) + 0.6, W / 2, TOPY + 20, 60, '#ff6b6b', 'center'); nameTag('NADIA', nadia, t, cs(1) - 0.5, cs(2), '#ffa8a8'); nameTag('BIG LINDA', gus, t, cs(3) + 1.2, D - 0.2, '#ffd43b'); caption(this_caps, t); };
};

S[5] = (t, D) => { // the switchbacks: Nadia singing, Gus covering his ear; the station on the cliff; smoke from the chimney
  mountain('mstorm', 'mstorm', 0, 18, 140); smokeOn(t); cable(0); look({ coat: true, pack: false, hat: true, duffel: false });
  const cz = lerp(34, 24, prog(t, 0, D)), cx = -5.5; put(cat, cx, mg(cx, cz) + 0.3, cz, Math.PI + 0.0);
  const seats = [[felix, -1], [nadia, 0], [leo, 1], [gus, 2]]; cat.updateMatrixWorld();
  [[nadia, 0], [leo, 1], [gus, 2]].forEach(([p, i]) => { const s = catSeat(i); const w = new THREE.Vector3(...s).applyMatrix4(cat.matrixWorld); put(p, w.x, w.y - 0.1, w.z, Math.PI); pose(p, { sit: true, armL: -1.1, armR: -1.1 }); });
  const singing = t < cs(3) + 0.6; face(nadia, singing ? 'scared' : 'worried'); pose(nadia, { sit: true, armL: -1.3, armR: -1.3, headX: singing ? -0.2 + Math.sin(t * 8) * 0.06 : 0 }); face(gus, 'worried'); pose(gus, { sit: true, armR: -2.6, armL: -1.1 }); face(leo, t > cs(2) ? 'scared' : 'neutral');
  if (t > cs(2)) pose(leo, { sit: true, armR: -1.6, armL: -1.0 });
  const cw = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(cat.matrixWorld);
  snowfall(t, prog(t, 0, cs(1)) * 0.5 + (t > cs(1) ? 0.4 : 0), 6);
  if (t < cs(1)) { const a = cw(0, 2.9, 0.95), b = cw(0, 2.8, -1.8); cam(a.x, a.y, a.z, b.x, b.y, b.z, 46); }                                   // inside the cab, three across
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); cam(cx - 9 + k * 2, mg(cx, cz) + 3.5, cz + 6, cx, mg(cx, cz) + 1.5, cz - 3, 40); }       // outside: snow hitting the glass sideways
  else if (t < cs(3)) { const a = cw(0.3, 3.2, 0.7), b = new THREE.Vector3(SX, 2.0, SZ); const k = prog(t, cs(2), cs(3)); cam(a.x, a.y, a.z, b.x, b.y, b.z, lerp(40, 22, k)); }   // push in on the station through the glass
  else if (t < cs(4)) { faceCam(nadia, 1.2, 34, 0.2); }
  else { const k = prog(t, cs(4), D); cam(2.0 - k * 0.4, SROOF + 2.0, 2.0, 4.0, SROOF + 1.9, -4.8, lerp(34, 26, k)); }                     // close on the chimney, grey smoke rising
  return () => { vignette(0.4); if (t > cs(2) + 0.5 && t < cs(3) + 2.5) hud('CLOSED 20 YEARS', t, cs(3) + 0.3, W / 2, TOPY + 20, 62, '#ff6b6b', 'center'); caption(this_caps, t); };
};

S[6] = (t, D) => { // the crack: they climb out; a slab breaks high above; they run; locked; Gus hammers; ten seconds; the door flies open
  mountain('mstorm', 'mstorm', 0, 22, 170); smokeOn(t); cable(0); look({ coat: true, pack: true, hat: true, duffel: true }); put(cat, CAT.x, 0, CAT.z, CAT.ry);
  const tf = cs(1) + 0.4, ta = D + 3.5; const front = t > tf ? frontAt(t, tf, ta) : -40; if (t > tf) avalanche(front, t); crack.visible = t > cs(1) - 0.1; crack.position.set(-8, mg(-8, -36) + 0.1, -36);
  snowfall(t, 0.5, 5); shake = t > tf ? 0.03 + prog(t, tf, D) * 0.08 : 0;
  const open = ease(prog(t, cs(4) + 1.6, cs(4) + 2.0)); doorP.rotation.y = open * 1.7;
  if (t < cs(3)) { const k = t < cs(1) ? 0 : prog(t, cs(2), cs(3)); const run = t > cs(2);
    const P = [[leo, -3.5, 5.2], [gus, -2.4, 5.6], [nadia, -4.4, 4.4]];
    P.forEach(([p, x, z], i) => { const tx = DOOR.x - 0.9 + i * 1.0, tz = 1.2; const px = lerp(x, tx, k), pz = lerp(z, tz, k); putM(p, px, pz, run ? faceTo(px, pz, tx, tz) : (t > cs(1) ? Math.PI * 0.85 : 0.6)); if (run && k < 1) walkP(p, t + i, 1, 11); face(p, t > cs(1) ? 'scared' : 'neutral'); if (t > cs(1) && !run) pose(p, { headX: -0.5 }); });
  } else atDoor(t, t < cs(4) + 1.6);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(-0.5 - k, 2.2, 13, -3.5, 1.4, 5, 38); }                                                   // wide of the three in the wind
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); cam(-3, 1.6, 10, -8, lerp(4, mg(-8, -36), k), lerp(0, -36, k), lerp(40, 30, k)); }     // tilt up the slope: the crack
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); cam(lerp(-1, 4, k), 1.8, 9.5, lerp(-3, 4.5, k), 1.2, lerp(5, 1.5, k), 46); }                          // tracking shot: running
  else if (t < cs(4)) { const h = headW(gus); cam(DOOR.x - 0.2, h.y + 0.35, 2.8, DOOR.x + 0.1, h.y - 0.1, 0.1, 34); }
  else if (t < cs(4) + 1.6) { const k = prog(t, cs(4), cs(4) + 1.6); cam(13 - k, 1.4, 10, -3, 3.5, -6, 50); }                                                               // the hook shot again
  else { const k = prog(t, cs(4) + 1.6, D); cam(DOOR.x, 3.0, 3.4 - k * 0.5, DOOR.x, 1.3, -1.0, 40); }                                   // the door swinging open into darkness
  return () => { vignette(0.45); if (t > cs(4) - 0.2) hud('10 SECONDS', t, cs(4) - 0.1, W / 2, TOPY + 20, 70, '#ff6b6b', 'center'); caption(this_caps, t); };
};

S[7] = (t, D) => { // inside the hall: they fall in a heap, the door slams, the building shakes, the windows go white then dark, Felix with the extinguisher
  const lit = t > cs(2) - 0.4; inRoom(hall, 'roomdim'); hallL.intensity = lit ? 2.0 : 1.2; look({ coat: true, pack: true, hat: true, duffel: true });
  const slam = ease(prog(t, 0.6, 0.9)); hallDoor.rotation.y = (1 - slam) * 1.4; shake = t < cs(2) ? 0.05 * (1 - prog(t, 0, cs(2))) + 0.02 : 0;
  hallWinM.color.set(t < cs(1) + 0.6 ? 0xdfe6ee : t < cs(1) + 1.6 ? 0xffffff : 0x1b2230);
  const heap = [[leo, -0.8, 1.2, 0.3], [gus, 0.2, 1.4, -0.4], [nadia, -0.1, 0.4, 0.9]];
  heap.forEach(([p, x, z, ry]) => { putH(p, x, z, ry, 0.0); pose(p, { lie: true, armL: -2.5, armR: -0.4 }); face(p, 'scared'); });
  if (t > cs(3) - 0.5) { pose(leo, { sit: true, armL: -0.4, armR: -0.4 }); leo.position.y = HALL.y + 0.0; leo.rotation.y = Math.PI; }
  putH(felix, -0.4, -1.0, 0.1); const raise = t > cs(2) - 0.3; pose(felix, { armR: raise ? -2.9 : -0.3, armL: raise ? -2.6 : -0.3 }); holdOn('ext', raise ? -2.9 : -0.3); face(felix, 'scared');
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camH(1.5, 0.6, 2.4, -0.5, 0.8, 0.6, 50); }                                                    // the heap, the door slamming behind
  else if (t < cs(2)) { camH(2.7, 1.8, 2.2 - prog(t, cs(1), cs(2)) * 0.3, 1.8, 1.6, 2.9, 40); }                                                // the window going white, then dark
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); camH(-0.3, 0.35, 1.1 - k * 0.2, -0.4, 2.1, -1.0, 48); }                               // low from the floor up at Felix
  else { faceCam(felix, 1.2, 34, 0.2); }
  return () => { vignette(0.5); nameTag('FELIX', felix, t, cs(3), D - 0.2, '#99e9f2'); caption(this_caps, t); };
};

S[8] = (t, D) => { // Big Linda: Felix introduces himself; Nadia scrapes the frost; nothing but white; Gus's hat to his chest; "insured. Mostly."
  const outShot = t > cs(1) + 1.3 && t < cs(2) + 0.1;
  if (outShot) { mountain('mstorm', 'mstorm', 0, 18, 150); debris(100); smokeOn(t); cable(1, t); snowfall(t, 0.4, 3); const k = prog(t, cs(1) + 1.3, cs(2)); cam(DOOR.x - 1.5, 2.2, 1.5, -7, 0.6 + k * 0.3, 9, 42); }
  else { inRoom(hall, 'roomdim'); hallL.intensity = 1.6; hallWinM.color.set(0xe9eef4); look({ coat: true, pack: false, hat: t < cs(2), duffel: false });
    putH(felix, 0.2, -0.2, Math.PI * 0.85); pose(felix, { armL: -0.3, armR: -1.0 }); face(felix, 'worried');
    putH(nadia, 1.8, 2.3, Math.PI); putH(gus, 0.6, 1.1, Math.PI - 0.5); putH(leo, -0.8, -0.6, Math.PI - 0.2); face(leo, 'worried');
    const scrape = t > cs(1) - 0.2 && t < cs(2); pose(nadia, { armR: scrape ? -1.9 + Math.sin(t * 9) * 0.25 : -0.2, armL: -0.2 }); face(nadia, t > cs(4) ? 'determined' : 'worried');
    if (t > cs(2)) { gus.userData.hat.visible = false; pose(gus, { armR: -1.6, armL: -0.3, headX: 0.15 }); holdOn('hat', -1.6); held.hat.children[0].rotation.x = Math.PI / 2; face(gus, 'worried'); }
    if (t < cs(1)) { faceCam(felix, 1.6, 36, 0.4); }
    else if (t < cs(2)) { camH(2.6, 2.1, 1.3, 1.8, 1.7, 2.95, 34); }                                                 // Nadia's glove scraping the frost
    else if (t < cs(4)) { gus.rotation.y = -Math.PI / 2 - 0.3; faceCam(gus, 1.6, 34, 0.5); }                                                           // Gus in profile, hat on chest
    else { nadia.rotation.y = -Math.PI / 2 - 0.1; faceCam(nadia, 1.5, 34, 0.3); } }
  return () => { vignette(0.45); caption(this_caps, t); };
};

S[9] = (t, D) => { // no power, no radio: the lights die; flashlights; the generator; the gauge; NO SIGNAL; the snapped cable; the goal
  const outShot = t > cs(2) + (cs(3) - cs(2)) * 0.5 && t < cs(3);
  if (outShot) { mountain('mstorm', 'mstorm', 0, 18, 140); debris(100); smokeOn(t, 0.6); cable(1, t); snowfall(t, 0.5, 5); const k = prog(t, cs(2) + (cs(3) - cs(2)) * 0.5, cs(3)); cam(MAST.x - 4 + k, SROOF + 2.5, MAST.z + 7, MAST.x - 1.0, SROOF + 2.0, MAST.z, 34); }
  else { const lightsOn = t < 0.9; const genOn = t > cs(1) + 1.2; inRoom(ctrl, lightsOn ? 'room' : genOn ? 'roomdim' : 'roomdark'); ctrlL.intensity = lightsOn ? 2.2 * (0.6 + Math.sin(t * 40) * 0.4) : genOn ? 1.8 : 0; ctrlLamp.material.color.set(lightsOn || genOn ? 0xfff6dd : 0x333333);
    ctrlWinM.color.set(0xb8c2cc); look({ coat: false, pack: false, hat: true }); if (!lightsOn) lampL.intensity = 1.4;
    putC(felix, 2.3, -0.2, faceTo(2.3, -0.2, 3.2, -1.4)); putC(leo, -0.6, 0.4, Math.PI - 0.3); putC(gus, -2.4, -0.4, Math.PI - 0.6); putC(nadia, 0.5, 1.3, Math.PI + 0.3);
    const pull = t > cs(1) && t < cs(1) + 1.4; pose(felix, { armR: pull ? -1.0 - Math.abs(Math.sin(t * 4)) * 1.2 : -0.4, armL: -0.3 }); face(felix, 'worried'); [leo, gus, nadia].forEach(p => face(p, 'worried'));
    shake = genOn ? 0.006 : 0;
    gaugeNeedle.rotation.x = genOn ? 0.9 : 1.4;
    if (t > cs(2)) { pose(leo, { armR: -1.3 }); holdOn('phone', -1.3); }
    if (t < cs(1)) { const k = prog(t, 0, cs(1)); camC(-2.8 + k * 0.6, 2.3, 2.4, 0.5, 1.0, -1.5, 44); }                                                // lights going out
    else if (t < cs(1) + 1.6) { camC(1.1, 1.7, -1.8, 3.0, 0.8, -1.0, 44); }                                                                         // generator coughing to life
    else if (t < cs(2)) { camC(1.9, 0.95, -1.0, 2.58, 0.8, -1.1, 26); }                                                                             // the fuel gauge
    else if (t < cs(3)) { faceCam(leo, 1.3, 34, 0.3); }
    else { const k = prog(t, cs(3), D); camC(-3.2 + k * 0.5, 2.0, 2.4, 0, 1.2, -2.4, 42); radioOn(0.25 * (Math.sin(t * 13) > 0 ? 1 : 0.4), t); } }
  return () => { vignette(0.5); if (t > cs(1) + 1.6 && t < cs(2) + 0.6) hud('3 DAYS OF FUEL', t, cs(1) + 1.8, W / 2, TOPY + 20, 66, '#ffd43b', 'center');
    if (t > cs(2) + 0.2 && !outShot && t < cs(3)) noSignalCard(ease(prog(t, cs(2) + 0.2, cs(2) + 0.45)));
    goalCard(t, cs(3) + 0.3, D, 'FIX THE AERIAL'); caption(this_caps, t); };
};

S[10] = (t, D) => { // water: the dry tap; Felix's spoon of snow; Gus takes it and melts snow on the stove; Rule #11; soup for four
  inRoom(kit, 'roomdim'); kitL.intensity = 1.6; kitWinM.color.set(0xd5dde6); look({ coat: false, hat: true });
  const late = t > cs(3) + 0.8;
  if (!late) { putK(felix, 0.3, -1.6, Math.PI); putK(gus, -1.4, -1.4, Math.PI - 0.6); putK(leo, 1.8, 0.8, Math.PI + 0.7); putK(nadia, 2.6, 1.3, Math.PI + 0.9); [leo, nadia].forEach(p => face(p, 'neutral'));
    if (t < cs(1)) { pose(felix, { armR: -1.4, armL: -0.3 }); face(felix, 'worried'); }
    else if (t < cs(2)) { felix.rotation.y = Math.PI / 2 + 0.4; pose(felix, { armL: -1.2, armR: -1.7 + Math.sin(t * 2) * 0.1 }); holdOn('bowl', -1.2); holdOn('spoon', -1.7); face(felix, 'neutral'); }
    else { felix.rotation.y = Math.PI / 2 + 0.4; pose(felix, { armL: -1.2, armR: -0.3 }); holdOn('bowl', -1.2); face(felix, 'worried'); pose(gus, { armR: -1.4, armL: -1.2 }); gus.rotation.y = Math.PI; face(gus, 'determined'); if (t < cs(2) + 1.2) holdOn('spoon', -1.4); } }
  else { putK(felix, -0.3, -0.75, 0); putK(gus, 1.1, -0.75, 0); putK(leo, -0.3, 1.35, Math.PI); putK(nadia, 1.1, 1.35, Math.PI); [felix, gus, leo, nadia].forEach(p => { pose(p, { sit: true, armL: -1.3, armR: -1.3 }); p.position.y -= 0.1; face(p, 'happy'); }); }
  const melt = prog(t, cs(2) + 1.0, cs(3) + 0.8); potK.userData.top.material.color.set(melt > 0.6 ? 0x9cc8e8 : 0xf4f7fa);
  if (t > cs(2) + 1.0 && !late) steamAt([[-2.4, 1.6, -2.4]], t, melt); if (late) steamAt(bowls.map(b => [b.position.x, 1.0, b.position.z]), t, 1);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); if (t < cs(1) * 0.5) camK(0.35, 1.5, -1.9, 0.0, 1.25, -2.7, 28); else camK(1.2, 1.8, -0.2, 0.2, 1.4, -1.6, 38); }          // the dry tap
  else if (t < cs(2)) { faceCam(felix, 1.4, 36, 0.6); }                     // the spoon halfway to his mouth
  else if (t < cs(3)) { if (t < cs(2) + 1.4) camK(0.8, 2.2, 0.8, -0.8, 1.3, -1.8, 40); else { const k = prog(t, cs(2) + 1.4, cs(3)); camK(-3.3, 1.9 - k * 0.2, -1.3, -2.4, 1.2, -2.4, 30); } }   // Gus takes it; the pot of snow melting
  else if (!late) { camK(-3.3, 1.7, -1.3, -2.4, 1.25, -2.4, 28); }
  else { const k = prog(t, cs(3) + 0.8, D); camK(0.4 + k * 0.4, 2.6, 2.9, 0.4, 0.9, 0.3, 40); }                                                                       // four steaming bowls
  return () => { vignette(0.4); ruleCard(t, cs(2) + 0.3, cs(3) + 0.6, 'RULE #11', [['MELT SNOW BEFORE', 'YOU DRINK IT'], ['MELT SNOW BEFORE YOU DRINK IT']]); caption(this_caps, t); };
};

S[11] = (t, D) => { // the roof at dusk: roped together; the wind; Leo's boot slides, the rope snaps tight, Felix holds; the cable taped; the radio light
  const inside = t > cs(4) - 0.1;
  if (inside) { inRoom(ctrl, 'roomdark'); lampL.intensity = 2.0; ctrlWinM.color.set(0x2a3340); radioOn(1, t); look({ coat: false }); const k = prog(t, cs(4), D); camC(-0.9 + k * 0.3, 1.5, -0.8, -0.3, 1.3, -2.4, 30); }
  else { mountain('mdusk', 'mdusk', 0, 6, 45); smokeOn(t, 0.8); look({ coat: true, pack: false }); snowfall(t, 1, 9);
    const slip = t > cs(2) && t < cs(3); const sk = ease(prog(t, cs(2), cs(2) + 0.6)) * (1 - ease(prog(t, cs(3) - 0.6, cs(3))));
    const fix = t > cs(3); const L = fix ? { x: 7.8, z: -3.0 } : { x: lerp(6.6, 7.6, prog(t, 0, cs(2))), z: -3.6 + sk * 1.6 };
    put(leo, L.x, SROOF + 0.55, L.z, fix ? Math.PI : 0.5); put(felix, 5.6, SROOF + 0.55, -3.0, faceTo(5.6, -3.0, L.x, L.z));
    pose(felix, { armL: -1.3, armR: -1.3, lean: slip ? -0.35 * sk : -0.1 }); face(felix, slip ? 'scared' : 'determined'); face(leo, slip ? 'scared' : 'determined');
    if (slip) pose(leo, { armL: -2.2, armR: -1.5, lean: 0.3 * sk }); else if (fix) { pose(leo, { armL: -1.7 + Math.sin(t * 7) * 0.15, armR: -1.8 + Math.cos(t * 6) * 0.15 }); holdOn('tape', -1.7); } else walkP(leo, t, 0.5, 5, { armL: -0.6, armR: -0.6, lean: 0.15 });
    loops.forEach(l => l.visible = true); rope(felix, leo, slip ? 0.02 : 0.3); cable(fix && t > cs(3) + 1.5 ? 2 : 1, t); tapeBand.visible = fix && t > cs(3) + 1.5;
    if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(SX - 12 + k * 2, SROOF + 5, SZ + 12, SX, SROOF + 1, SZ, 40); }                                                // two small figures in the white
    else if (t < cs(2)) { cam(L.x - 1.6, SROOF + 2.4, L.z + 2.6, L.x + 4, SROOF + 0.5, L.z + 3, 44); }                                                                 // can't see the edge, only white
    else if (t < cs(3)) { if (t < cs(2) + (cs(3) - cs(2)) * 0.45) cam(L.x - 0.4, SROOF + 1.3, 1.6, L.x, SROOF + 0.6, L.z, 34); else cam(5.6 - 1.8, SROOF + 2.0, -3.0 + 1.6, L.x, SROOF + 1.2, L.z, 40); }   // the boot sliding; the rope tight
    else { cam(5.4, SROOF + 2.6, -7.0, 7.6, SROOF + 1.3, -3.6, 40); } }
  return () => { vignette(0.5); caption(this_caps, t); };
};

S[12] = (t, D) => { // nobody works here: the rescue base on the radio; the long pause; everyone turns to Felix; Felix goes white
  inRoom(ctrl, 'roomdark'); lampL.intensity = 2.2; ctrlWinM.color.set(0x1b2230); const radioK = t < cs(6) + 0.6 ? 1 : 0.3; radioOn(radioK, t); look({ coat: false, hat: true });
  putC(leo, 0.0, -1.0, Math.PI); putC(gus, -1.3, -1.0, Math.PI - 0.6); putC(nadia, 1.2, -0.9, Math.PI + 0.6); putC(felix, 0.1, 0.4, Math.PI);
  pose(leo, { armR: -1.4 }); holdOn('mic', -1.4); [leo, gus, nadia].forEach(p => face(p, 'worried')); face(felix, t > cs(4) ? 'scared' : 'neutral'); holdOn('clip', -0.9); pose(felix, { armL: -0.9, armR: -0.2 });
  if (t > cs(6)) { [leo, gus, nadia].forEach(p => { p.rotation.y = faceTo(p.position.x - CTRL.x, p.position.z - CTRL.z, 0.1, 0.4); face(p, 'scared'); }); }
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camC(0.5, 1.6, -1.2, 0.0, 1.3, -2.6, 28); }                                         // the speaker grille
  else if (t < cs(2)) { camC(0.25, 1.4, -2.0, 0.3, 1.25, -2.3, 18); }
  else if (t < cs(3)) { leo.rotation.y = 0.2; faceCam(leo, 1.2, 34, 0.8); }
  else if (t < cs(4)) { camC(0.0, 2.0, -2.6, 0.0, 1.4, -0.3, 46); }                                                                   // four faces in the lamp light during the pause
  else if (t < cs(5)) { camC(-0.1, 1.45, -1.7, -0.3, 1.35, -2.24, 24); }
  else if (t < cs(6)) { felix.rotation.y = Math.PI; const k = prog(t, cs(5), cs(6)); faceCam(felix, lerp(2.0, 1.1, k), 34, 0.0); }      // slow push in on Felix
  else { const k = prog(t, cs(6), D); camC(2.4, 2.6, -1.8, 0.1, 1.6, 0.4, lerp(40, 30, k)); }
  return () => { vignette(0.55); caption(this_caps, t); };
};

S[13] = (t, D) => { // the ghost: night, one lamp; the empty biscuit tin; small bare footprints in the flour; Felix shrugs; "You've been feeding a ghost?"; the folded wrapper
  inRoom(kit, 'roomdark'); kitL.intensity = 1.7; kitLamp.material.color.set(0xffe2a8); kitWinM.color.set(0x0e1626); look({ coat: false, hat: true }); shelfTin.visible = t < cs(1);
  shake = 0.004;
  putK(gus, 1.4, -0.9, Math.PI / 2 + 0.2); putK(felix, 2.6, 0.4, -Math.PI / 2 - 0.4); putK(leo, -1.4, 1.8, Math.PI / 2);
  pose(gus, { armR: -1.6, armL: -0.3 }); if (t > cs(1) - 0.3) holdOn('tin', -1.6); face(gus, t > cs(5) ? 'worried' : 'scared'); face(felix, 'neutral'); face(leo, 'worried');
  if (t > cs(4)) pose(felix, { armLz: -0.5, armRz: 0.5, armL: -0.4, armR: -0.4 });
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camK(-2.4 + k, 2.2, 2.4, 1.2, 1.2, -1.2, 44); }
  else if (t < cs(2)) { faceCam(gus, 1.3, 36, -0.6); }                                     // the open, empty tin
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); camK(2.4, 1.3, -0.6, 0.8 - k * 0.4, 0.0, -1.4, 40); }                                                                 // the footprints in the flour
  else if (t < cs(4)) { const k = prog(t, cs(3), cs(4)); camK(lerp(0.2, -1.6, k), 0.6, -0.3, -3.2, 0.6, 0.8, 40); }                                                            // following the prints to the storeroom door
  else if (t < cs(6)) { camK(2.0, 1.8, 2.6, 2.0, 1.5, -0.25, 42); }                                                                                                              // Gus and Felix
  else { const k = prog(t, cs(6), D); if (t < cs(6) + (D - cs(6)) * 0.5) faceCam(felix, 1.3, 34, -0.2); else camK(2.2, 1.35, -1.9, 2.5, 1.03, -2.4, 22); }                    // the folded wrapper
  return () => { vignette(0.55); if (t < 2.2) hud('NIGHT 1', t, 0.2, VERT ? W / 2 : 70, TOPY - 10, 64, '#a5d8ff', VERT ? 'center' : 'left'); caption(this_caps, t); };
};

S[14] = (t, D) => { // the storeroom: empty; the small open vent; the visitor book; TAKE ME HOME (twenty years ago); the ticket; fresh crayon: HE'S COMING
  inRoom(store, 'roomdark'); storeL.position.set(0, 2.4, 1.8); storeL.intensity = 1.6; look({ coat: false });
  putS(leo, -0.9, 1.0, t < cs(1) ? Math.PI : Math.PI * 0.8); face(leo, t > cs(4) ? 'scared' : 'worried');
  if (t > cs(1) + 0.8) { pose(leo, { armR: -1.3, armL: -1.3 }); holdOn('book', -1.3); bookShelf.visible = true; } else { pose(leo, { armL: -0.2, armR: t > cs(1) ? -2.4 : -0.2 }); }
  if (t < cs(1) * 0.45) { camS(0.9, 2.0, 2.3, -0.2, 1.3, -1.8, 46); }                                                                         // the empty storeroom
  else if (t < cs(1)) { const k = prog(t, cs(1) * 0.45, cs(1)); camS(0.4, 2.2, -0.2 - k * 0.8, 0.6, 2.75, -2.5, lerp(34, 24, k)); }               // push in on the small open vent
  else if (t < cs(2)) { faceCam(leo, 1.4, 36, 0.4); }
  else { const b = held.book.getWorldPosition(new THREE.Vector3()); cam(b.x + 0.5, b.y + 0.6, b.z + 0.3, b.x, b.y, b.z, 30); }
  return () => { vignette(0.55);
    if (t > cs(2) && t < cs(3)) { dim(0.4); bookCard(ease(prog(t, cs(2), cs(2) + 0.3)), 0, false); }
    if (t > cs(3) && t < cs(4)) { dim(0.4); bookCard(1, 0, false); ticketCard(ease(prog(t, cs(3) + 0.2, cs(3) + 0.5))); }
    if (t > cs(4)) { dim(0.45); bookCard(1, t - cs(4) - 0.3, true); }
    caption(this_caps, t); };
};

S[15] = (t, D) => { // the green light: Leo wipes the frost; his eyes; far down the black slope a green light climbing; DAY 2 IS NEXT
  const outShot = t > cs(1) - 0.1 && t < cs(3) + 0.5;
  if (outShot) { mountain('mnight', 'mnight', 0, 20, 140); debris(100); snowfall(t, 0.6, 4); smokeOn(t, 0.4);
    const k = prog(t, cs(1), cs(3) + 0.5); const gx = 5 + Math.sin(t * 1.3) * 0.3, gz = lerp(30, 22, k); glow.visible = true; glow.position.set(gx, mg(gx, gz) + 1.6 + Math.sin(t * 2.6) * 0.08, gz); glowL.intensity = 4;
    if (t < cs(2)) cam(DOOR.x - 3.5, 4.5, -0.5, gx, mg(gx, gz) + 1.0, gz, 34); else cam(DOOR.x - 3.5, 4.4, 0.2, gx, mg(gx, gz) + 1.4, gz, lerp(18, 12, prog(t, cs(2), cs(3) + 0.5))); }
  else { inRoom(ctrl, 'roomdark'); lampL.intensity = 1.6; ctrlWinM.color.set(t < 1.4 ? 0x9aa6b4 : 0x0e1626); look({ coat: false }); putC(leo, -1.6, 2.2, 0); face(leo, t > cs(3) ? 'determined' : 'worried');
    pose(leo, { armR: t < 1.6 ? -2.0 + Math.sin(t * 7) * 0.3 : -0.3, armL: -0.3 });
    if (t < cs(1)) { if (t < 1.6) camC(-1.6, 1.75, 1.2, -1.6, 1.7, 2.9, 40); else faceCam(leo, 0.9, 30, 0.0); }
    else { const k = prog(t, cs(3), D); camC(-1.6, 1.8, 0.6 - k * 0.5, -1.6, 1.7, 2.9, 40); } }
  return () => { vignette(0.55); if (!outShot && t < 1.6) wipeFrost(prog(t, 0.2, 1.5));
    endCard(t, cs(3) + 0.2); if (t < cs(3) + 0.2) caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: DOOR WAS LOCKED: the three at the steel door, the white wall of snow coming down behind them
  mountain('mstorm', 'mstorm', 0, 22, 170); look({ coat: true, pack: true, hat: true, duffel: true }); doorP.rotation.y = 0; smokeOn(2); cable(0);
  const front = -4; avalanche(front, 2.3); debris(front); put(cat, CAT.x, 0, CAT.z, CAT.ry); snowfall(1.5, 0.5, 4);
  atDoor(1.2); [leo, nadia].forEach(p => pose(p, { headY: p === leo ? 1.2 : -1.2, armL: -0.4, armR: -1.2 })); leo.rotation.y = Math.PI + 0.9; nadia.rotation.y = Math.PI - 0.9; face(leo, 'scared'); face(nadia, 'scared');
  if (VERT) cam(DOOR.x + 3.8, 2.2, 6.5, DOOR.x - 2.5, 2.2, -4, 50); else cam(DOOR.x + 5.0, 2.0, 7.0, DOOR.x - 3.5, 2.6, -6, 50);
  return () => { vignette(0.5);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.7), H * (VERT ? 0.13 : 0.2)); g2.rotate(-0.04); strokeText('DOOR WAS', 0, 0, fit('DOOR WAS', 120, VERT ? W * 0.9 : W * 0.5), '#fff', 'center', 0.14);
    strokeText('LOCKED', 0, VERT ? 130 : 130, fit('LOCKED', 160, VERT ? W * 0.8 : W * 0.45), '#ff3b3b', 'center', 0.14); g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips: Leo and Gus wave in front of Station Nine on a calm day
  mountain('mday', 'mday', 0, 30, 220); smokeOn(t + 3); cable(2); tapeBand.visible = true; look({ coat: true, pack: false, hat: true, duffel: false });
  putM(leo, DOOR.x - 0.8, 3.0, 0.2); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4 });
  putM(gus, DOOR.x + 0.9, 3.2, -0.2); face(gus, 'happy'); pose(gus, { armL: -2.8 + Math.sin(t * 8 + 1) * 0.4 });
  cam(DOOR.x + 0.4, 1.8, 9.5, DOOR.x, 1.5, 2.0, 45);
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
const LIGHTS = [catLight, glowL, hallL, ctrlL, radioL, lampL, kitL, storeL, homeL];
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.visible = false; });
  station.visible = true; aval.visible = false; debIM.visible = false; smoke.visible = false; crack.visible = false; cableA.visible = cableB.visible = false; tapeBand.visible = false; steam.visible = false;
  shelfTin.visible = true; bookShelf.visible = true; doorP.rotation.y = 0; hallDoor.rotation.y = 0; cat.rotation.set(0, 0, 0); radioOn(0); gaugeNeedle.rotation.x = 1.4;
  loops.forEach(l => l.visible = false); held.hat.children[0].rotation.x = 0;
  Object.values(held).forEach(h => h.visible = false);
  PEOPLE.forEach(c => { face(c, 'neutral'); scene.add(c); c.visible = false; c.rotation.set(0, 0, 0); pose(c, {}); });
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0; camera.up.set(0, 1, 0);
  LIGHTS.forEach(l => l.intensity = 0); ctrlLamp.material.color.set(0xfff6dd); kitLamp.material.color.set(0xfff1c8);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  LIGHTS.forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
