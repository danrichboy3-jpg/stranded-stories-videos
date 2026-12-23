import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setRain, setWater,
  makeLeo, makePerson, makeGus, makeKeeper, face, pose, box, mat, island, water, PRESETS, groundH } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 12 (Day 2 of 3, "Station Nine", the horror day): the knocking, the rope line, the empty fuel shed, prints from a frozen window,
// ticking in the walls, the boy in the crawlspace, the Keeper in the storm, three knocks, Mr. Vale at the door.
// Sets reused from ep11 (see below); ep12 additions follow the overlay helpers.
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
function snowfall(t, amt, wind = 3.0, avoid = null) { flakes.visible = amt > 0; if (amt <= 0) return; const o = new THREE.Object3D(); const c = camera.position; const n = Math.floor(900 * amt);
  for (let i = 0; i < 900; i++) { const [x, y, z, s] = FL[i]; const px = ((x + t * wind * (0.7 + s * 0.6) + 18) % 36 + 36) % 36 - 18 + c.x, py = ((y - t * (1.6 + s)) % 22 + 22) % 22 + c.y - 9, pz = ((z + Math.sin(t + s * 9) * 1.2 + 18) % 36 + 36) % 36 - 18 + c.z;
    let hide = false; if (avoid) { const dx = px - avoid.x, dz = pz - avoid.z; hide = dx * dx + dz * dz < 1.1 && py < avoid.y + 3.6; }
    o.position.set(px, py, pz); o.scale.setScalar(i < n && !hide ? 0.7 + s : 0); o.updateMatrix(); flakes.setMatrixAt(i, o.matrix); }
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
{ hallDoor.position.set(-1.6, 0, 2.95); const d = box(1.2, 2.3, 0.1, mat(0x5f6872, { metalness: 0.5, roughness: 0.5 })); d.position.set(0.6, 1.15, 0); hallDoor.add(d); const h = box(0.08, 0.08, 0.2, steel); h.position.set(1.0, 1.1, -0.1); hallDoor.add(h); hall.userData.handle = h;
  [-1.66, -0.34].forEach(u => onWall(hall, 's', u, 1.2, 0.1, 2.4, mat(0x3a3f45), 0.08)); onWall(hall, 's', -1.0, 2.36, 1.42, 0.1, mat(0x3a3f45), 0.08);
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
  strokeText('DAY 3 IS NEXT', 0, -95, fit('DAY 3 IS NEXT', 74, W * 0.86), '#ffd43b', 'center');
  g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }


// =====================================================================
// EP12 ADDITIONS: whiteout light, the rope line and the fuel shed, the corridor with the ceiling hatch, the crawlspace,
// the green light under the hall door, the coat cupboard, the hall's open doorway onto the storm, the Keeper, Mr. Vale
// =====================================================================
PRESETS.whiteout = { top: 0xc9d1da, bot: 0xe9edf2, fog: 0xdde3ea, sun: 0.8, sunC: 0xf3f6ff, hemi: 1.1, water: 0x4c6370, disc: 0x000000, discY: -60 };
PRESETS.mdawn = { top: 0x4a5670, bot: 0xa9b0c0, fog: 0x9aa2b3, sun: 0.5, sunC: 0xd8dcef, hemi: 0.75, water: 0x4c6370, disc: 0x000000, discY: -60 };
const glowGreen = (o = 1) => new THREE.MeshBasicMaterial({ color: 0x5dff7d, transparent: true, opacity: o, depthWrite: false, fog: false });

// the door rail and the rope line to the fuel shed
const RAIL = new THREE.Vector3(5.85, 1.0, 0.12);
{ const r = box(0.08, 0.9, 0.08, steel); r.position.set(5.85, 1.0, 0.06); station.add(r);
  const k = mat(0xb08d57); [[0, 0], [0.06, 0.12], [-0.05, -0.1]].forEach(([dx, dy]) => { const b = box(0.16, 0.12, 0.14, k); b.position.set(5.85 + dx, 1.05 + dy, 0.12); station.add(b); }); }
const SHED = { x: 10.5, z: 9 };
const SHEDDOOR = new THREE.Vector3(SHED.x - 0.6, 1.0, SHED.z - 1.32);
const ropeLA = box(0.06, 0.06, 1, mat(0xb08d57)), ropeLB = box(0.06, 0.06, 1, mat(0xb08d57)); ropeLA.castShadow = ropeLB.castShadow = false; mtn.add(ropeLA); mtn.add(ropeLB);
function ropeLine(on = true) { ropeLA.visible = ropeLB.visible = on; if (!on) return; const mid = RAIL.clone().add(SHEDDOOR).multiplyScalar(0.5); mid.y = 0.75; seg(ropeLA, RAIL, mid); seg(ropeLB, mid, SHEDDOOR); }
const ropeAt = f => { const mid = RAIL.clone().add(SHEDDOOR).multiplyScalar(0.5); mid.y = 0.75; return f < 0.5 ? RAIL.clone().lerp(mid, f * 2) : mid.clone().lerp(SHEDDOOR, (f - 0.5) * 2); };
// the fuel shed: plain wooden shed, door on the -z side, shelves on the back wall with six clean rings in the frost
const shedG = new THREE.Group(); shedG.position.set(SHED.x, 0, SHED.z); mtn.add(shedG);
const shedDoor = new THREE.Group();
const wetM = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85 });
const leoPrints = new THREE.Group();
{ const wd = mat(0x6b4f35), wd2 = mat(0x5a4029), sn = mat(0xf4f7fa), frostM = mat(0xe7eef5, { roughness: 0.6 });
  const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); shedG.add(b); return b; };
  add(3.2, 0.12, 2.6, 0, 0.06, 0, wd2);
  add(0.12, 2.3, 2.6, -1.6, 1.15, 0, wd); add(0.12, 2.3, 2.6, 1.6, 1.15, 0, wd); add(3.2, 2.3, 0.12, 0, 1.15, 1.3, wd);
  add(1.0, 2.3, 0.12, -1.1, 1.15, -1.3, wd); add(1.0, 2.3, 0.12, 1.1, 1.15, -1.3, wd); add(1.2, 0.4, 0.12, 0, 2.1, -1.3, wd);
  add(3.5, 0.15, 2.9, 0, 2.38, 0, wd2); add(3.4, 0.3, 2.8, 0, 2.6, 0, sn);
  shedDoor.position.set(-0.6, 0, -1.32); shedG.add(shedDoor); { const d = box(1.2, 1.9, 0.08, wd2); d.position.set(0.6, 0.95, 0); shedDoor.add(d); [0.4, 1.5].forEach(y => { const s = box(1.1, 0.12, 0.1, wd); s.position.set(0.6, y, -0.03); shedDoor.add(s); }); }
  // shelves on the back wall; the top one frosted with six clean rings where the cans stood
  [0.55, 1.25].forEach(y => { add(2.8, 0.08, 0.45, 0, y, 1.0, wd2); add(2.8, 0.02, 0.45, 0, y + 0.05, 1.0, frostM); });
  [-1.35, 1.35].forEach(x => add(0.08, 1.4, 0.45, x, 0.7, 1.0, wd));
  for (let i = 0; i < 6; i++) { const x = -1.05 + i * 0.42; [[0, 0.15, 0.34, 0.04], [0, -0.15, 0.34, 0.04], [0.15, 0, 0.04, 0.34], [-0.15, 0, 0.04, 0.34]].forEach(([dx, dz, w, d]) => add(w, 0.022, d, x + dx, 1.31, 1.0 + dz, wd)); }
  // the puddle and the huge wet boot prints, door to shelf
  const r = rnd(12); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4 + r() * 0.5, 0.3 + r() * 0.4), wetM); p.rotation.set(-Math.PI / 2, 0, r() * 3); p.position.set(-0.1 + r() * 0.5 - 0.25, 0.125 + i * 0.0005, 0.45 + r() * 0.3); p.castShadow = false; shedG.add(p); }
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.56), wetM); p.rotation.set(-Math.PI / 2, 0, 0.1); p.position.set(-0.35 + (i % 2) * 0.42, 0.126, -0.95 + i * 0.42); shedG.add(p); }
  shedG.add(leoPrints); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.3), new THREE.MeshStandardMaterial({ color: 0x8c96a0, roughness: 0.8 })); p.rotation.set(-Math.PI / 2, 0, -0.1); p.position.set(-0.95 + (i % 2) * 0.25, 0.126, -1.0 + i * 0.32); leoPrints.add(p); } }
const shedL = new THREE.PointLight(0xdfe8f5, 0, 6, 1.2); shedG.add(shedL); shedL.position.set(0, 1.9, -0.3);
// the roof vent on the station (the boy's way out) and a snowdrift below the front roof edge
const roofVent = new THREE.Group(); roofVent.position.set(8.8, SROOF + 0.55, -1.9); station.add(roofVent);
{ const b = box(0.7, 0.45, 0.7, steel); b.position.y = 0.22; roofVent.add(b); const c = box(0.85, 0.08, 0.85, darkM); c.position.y = 0.5; roofVent.add(c); }
const drift = new THREE.Group(); mtn.add(drift);
{ const sm = mat(0xf4f7fa, { roughness: 1 }); [[0, 0, 2.2, 0.9, 1.8], [0.6, 0.3, 1.4, 0.7, 1.2], [-0.5, -0.4, 1.4, 0.6, 1.4]].forEach(([x, z, w, h, d]) => { const b = box(w, h, d, sm); b.position.set(11.4 + x, h / 2, 2.3 + z); drift.add(b); }); }

// the hall: the south wall opened up into a real doorway, the storm and smooth snow outside, a coat cupboard,
// a bolt on the door, the extinguisher on the wall, the bar of green light under the door
hall.children[3].visible = false;
{ const wm = mat(concW, { roughness: 0.95 }); [[-2.9, 1.7, 2.6, 3.4], [1.9, 1.7, 4.6, 3.4], [-1.0, 2.85, 1.2, 1.1]].forEach(([x, y, w, h]) => { const b = box(w, h, 0.2, wm); b.position.set(x, y, 3.1); b.receiveShadow = true; hall.add(b); }); }
const hallOut = new THREE.Group(); hall.add(hallOut);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshBasicMaterial({ color: 0xdfe5ec, fog: false })); g.rotation.x = -Math.PI / 2; g.position.set(-1, -0.01, 14.2); hallOut.add(g);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(30, 1.5 + i), new THREE.MeshBasicMaterial({ color: [0xe9eef3, 0xd5dce4, 0xc8d0da, 0xbcc5d0][i], fog: false })); s.rotation.x = -Math.PI / 2; s.position.set(-1, -0.005, 6 + i * 3.5); hallOut.add(s); }
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshBasicMaterial({ color: 0x9aa4b2, fog: false, side: THREE.DoubleSide })); bk.position.set(-1, 6, 24); hallOut.add(bk);
  const bk2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 3), new THREE.MeshBasicMaterial({ color: 0xb9c2cd, fog: false, side: THREE.DoubleSide })); bk2.position.set(-1, 1.2, 23.9); hallOut.add(bk2); }
const hallBolt = box(0.34, 0.06, 0.06, steel); hallDoor.add(hallBolt); hallBolt.position.set(1.1, 1.45, -0.09);
{ const c = box(0.12, 0.16, 0.1, steel); c.position.set(-0.28, 1.45, 2.88); hall.add(c); }
const wallExt = new THREE.Group(); hall.add(wallExt); { const b = box(0.22, 0.6, 0.22, mat(0xe03131)); b.position.y = 0.3; wallExt.add(b); const n = box(0.1, 0.1, 0.16, darkM); n.position.set(0, 0.62, 0.05); wallExt.add(n); } wallExt.position.set(0.5, 0.9, 2.8);
const cupb = new THREE.Group(); hall.add(cupb); cupb.position.set(-3.55, 0, -2.35);
const cupDoor = new THREE.Group();
{ const wd = mat(0x7a5a3a), wd2 = mat(0x6a4b2f); [-0.62, 0.62].forEach(z => { const b = box(0.9, 2.5, 0.06, wd); b.position.set(0, 1.25, z); cupb.add(b); }); const tp = box(0.9, 0.06, 1.3, wd); tp.position.set(0, 2.5, 0); cupb.add(tp);
  const bk = box(0.04, 2.5, 1.24, mat(0x2b2118)); bk.position.set(-0.43, 1.25, 0); cupb.add(bk);
  cupDoor.position.set(0.45, 0, -0.62); cupb.add(cupDoor); const d = box(0.06, 2.45, 1.24, wd2); d.position.set(0, 1.23, 0.62); cupDoor.add(d); const k = box(0.06, 0.1, 0.06, steel); k.position.set(0.05, 1.2, 1.1); cupDoor.add(k); }
const felixHand = box(0.09, 0.14, 0.05, mat(0xf6dcc8)); felixHand.position.set(0.5, 1.25, 0.66); cupb.add(felixHand);
const doorGlow = new THREE.Group(); hall.add(doorGlow);
{ for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.25 + i * 0.45, 0.32), glowGreen(0.6 * (1 - i / 6))); p.rotation.x = -Math.PI / 2; p.position.set(-1.0, 0.004 + i * 0.0008, 2.8 - i * 0.3); doorGlow.add(p); }
  const gap = box(1.2, 0.05, 0.04, glowGreen(1)); gap.position.set(-1.0, 0.025, 2.9); doorGlow.add(gap); }
const doorGlowL = new THREE.PointLight(0x5dff7d, 0, 7, 1.5); hall.add(doorGlowL); doorGlowL.position.set(-1.0, 0.2, 2.5);
hallDoor.children[0].material = mat(0x7d868f, { metalness: 0.15, roughness: 0.6 });
const hallLever = new THREE.Group(); hallLever.position.set(1.0, 1.1, -0.2); hallDoor.add(hallLever); { const l = box(0.24, 0.05, 0.06, steel); l.position.x = -0.1; hallLever.add(l); }
const valeL = new THREE.PointLight(0xfff1dc, 0, 6, 1.2); hall.add(valeL); valeL.position.set(-1.0, 2.0, 2.2);
function knockJ(t, times) { let j = 0; times.forEach(k => { if (t >= k) j = Math.max(j, Math.exp(-(t - k) * 9)); }); return j; }
function doorKnock(j) { hallDoor.position.z = 2.95 + j * 0.05; hallDoor.rotation.y = 0; }

// the corridor: long and grey, a frosted window with its latch (north wall, x -3), a square hatch in the ceiling (x 2.5), wet boot prints
const CORR = INT.clone().add(new THREE.Vector3(120, 0, 0));
const corr = makeRoom(CORR, 10, 2.6, 3.0, 0x8f9690, 0xa3a7ab);
const corrWinM = new THREE.MeshBasicMaterial({ color: 0xdfe7ef });
const hatchLid = box(1.0, 0.06, 1.0, mat(0x7a7e84)); hatchLid.position.set(2.5, 2.96, 0); corr.add(hatchLid);
const corrPrints = new THREE.Group(); corr.add(corrPrints);
{ onWall(corr, 'n', -3, 1.7, 1.15, 1.05, mat(0x3a3f45), 0.04); onWall(corr, 'n', -3, 1.7, 1.0, 0.9, corrWinM, 0.06);
  const latch = box(0.2, 0.07, 0.1, steel); latch.position.set(-3, 1.21, -1.22); corr.add(latch); const lk = box(0.06, 0.12, 0.06, darkM); lk.position.set(-2.93, 1.27, -1.2); corr.add(lk);
  const sill = box(1.15, 0.06, 0.16, mat(0xeef2f6)); sill.position.set(-3, 1.15, -1.22); corr.add(sill);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ color: 0x050505 })); hole.rotation.x = Math.PI / 2; hole.position.set(2.5, 2.993, 0); corr.add(hole);
  [[0, 0.55, 1.2, 0.08], [0, -0.55, 1.2, 0.08], [0.55, 0, 0.08, 1.2], [-0.55, 0, 0.08, 1.2]].forEach(([dx, dz, w, d]) => { const b = box(w, 0.05, d, mat(0x5f646a)); b.position.set(2.5 + dx, 2.97, dz); corr.add(b); });
  [-1.5, 4.2].forEach(x => { const l = box(0.6, 0.08, 0.25, new THREE.MeshBasicMaterial({ color: 0xfff6dd })); l.position.set(x, 2.95, 0); corr.add(l); });
  [-4.6, 4.6].forEach(x => { const p = box(0.1, 0.1, 2.6, mat(0x495057)); p.position.set(x, 2.7, 0); corr.add(p); });
  for (let i = 0; i < 9; i++) { const x = -3.0 + i * 0.95, z = -0.85 + Math.min(1, i / 2) * 0.6 + (i % 2 ? 0.28 : -0.12); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.26), wetM); p.rotation.set(-Math.PI / 2, 0, 0.05); p.position.set(x, 0.006 + i * 0.0003, z); corrPrints.add(p); } }
const corrL = new THREE.PointLight(0xe6edf5, 0, 14, 1.1); corr.add(corrL); corrL.position.set(0, 2.6, 0);
const camCo = camO(CORR), putCo = putO(CORR);
// dust falling (from the hatch, or across the hall ceiling)
const dust = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: 0xcfc6b4 }), 120); dust.castShadow = false; scene.add(dust);
function dustAt(c, t, k = 1, spread = 0.45, h = 3.0) { dust.visible = k > 0; const o = new THREE.Object3D(), r = rnd(31);
  for (let i = 0; i < 120; i++) { const ph = (t * 0.45 + r()) % 1; o.position.set(c.x + (r() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 0.04, c.y - ph * h, c.z + (r() - 0.5) * spread * 2); o.scale.setScalar(i < 120 * k ? 1 : 0); o.updateMatrix(); dust.setMatrixAt(i, o.matrix); }
  dust.instanceMatrix.needsUpdate = true; }

// the crawlspace: low roof space, beams, insulation, a nest of blankets, folded wrappers, a roof vent (east wall) with daylight; the hatch hole at x -3
const CRAWL = INT.clone().add(new THREE.Vector3(150, 0, 0));
const crawl = makeRoom(CRAWL, 8, 3.6, 1.5, 0x6b4f35, 0x7a5a3a, 0x4f3a28); crawl.children[0].visible = false;
const ventFlap = new THREE.Group();
// the crayon drawing: Big Linda under the snow with eyelash headlights, an arrow down the mountain
const drawC = document.createElement('canvas'); drawC.width = 320; drawC.height = 220;
{ const x = drawC.getContext('2d'); x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, 320, 220); x.lineCap = 'round'; x.lineJoin = 'round';
  x.strokeStyle = '#6c7a89'; x.lineWidth = 5; x.beginPath(); x.moveTo(10, 200); x.lineTo(110, 30); x.lineTo(210, 200); x.stroke();
  x.strokeStyle = '#e8590c'; x.lineWidth = 6; x.beginPath(); x.moveTo(112, 48); x.lineTo(150, 95); x.lineTo(120, 135); x.lineTo(165, 175); x.stroke(); x.beginPath(); x.moveTo(146, 176); x.lineTo(168, 178); x.lineTo(160, 156); x.stroke();
  x.fillStyle = '#f76707'; x.fillRect(205, 120, 90, 40); x.fillRect(222, 95, 50, 28); x.fillStyle = '#343a40'; x.fillRect(200, 158, 100, 14);
  x.fillStyle = '#ffe066'; [[214, 135], [284, 135]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 2; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(cx + k * 5, cy - 8); x.lineTo(cx + k * 7, cy - 15); x.stroke(); } });
  x.strokeStyle = '#4dabf7'; x.lineWidth = 4; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(190, 112 - k * 11); x.quadraticCurveTo(250, 82 - k * 13, 312, 112 - k * 11); x.stroke(); }
  x.fillStyle = '#c2621a'; x.font = 'bold 26px "Lucky"'; x.textAlign = 'center'; x.fillText('LINDA', 250, 205); }
const drawTex = new THREE.CanvasTexture(drawC); drawTex.colorSpace = THREE.SRGBColorSpace;
const drawing = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.29), new THREE.MeshBasicMaterial({ map: drawTex })); drawing.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); drawing.position.set(2.2, 0.17, 0.35); crawl.add(drawing);
{ const fl = mat(0x7a5a3a); [[-3.75, 0, 0.5, 3.6], [0.75, 0, 6.5, 3.6], [-3.0, -1.15, 1.0, 1.3], [-3.0, 1.15, 1.0, 1.3]].forEach(([x, z, w, d]) => { const b = box(w, 0.1, d, fl); b.position.set(x, -0.05, z); b.receiveShadow = true; crawl.add(b); });
  const bm = mat(0x5c4330); for (let i = 0; i < 8; i++) { const b = box(0.18, 0.18, 3.6, bm); b.position.set(-3.6 + i * 1.0, 1.32, 0); crawl.add(b); }
  const jm = mat(0x6b4f35); for (let i = 0; i < 7; i++) { const x = -1.9 + i * 0.95; const b = box(0.14, 0.12, 3.6, jm); b.position.set(x, 0.06, 0); crawl.add(b); }
  const ins = mat(0xd9b36a, { roughness: 1 }); for (let i = 0; i < 3; i++) { const b = box(0.8, 0.15, 3.4, ins); b.position.set(-1.42 + i * 0.95, 0.075, 0); crawl.add(b); }
  const hrim = mat(0x3d3d3d); [[-3, -0.52, 1.1, 0.06], [-3, 0.52, 1.1, 0.06], [-3.52, 0, 0.06, 1.1], [-2.48, 0, 0.06, 1.1]].forEach(([x, z, w, d]) => { const b = box(w, 0.08, d, hrim); b.position.set(x, 0.04, z); crawl.add(b); });
  // the nest
  const n1 = box(1.2, 0.18, 1.1, mat(0x6c757d)); n1.position.set(2.9, 0.15, -0.2); crawl.add(n1); const n2 = box(0.95, 0.14, 0.75, mat(0xa61e1e)); n2.position.set(2.85, 0.28, -0.1); n2.rotation.y = 0.4; crawl.add(n2);
  const n3 = box(0.5, 0.15, 0.35, mat(0xdee2e6)); n3.position.set(3.25, 0.4, -0.55); crawl.add(n3);
  for (let i = 0; i < 6; i++) { const w = box(0.13, 0.025, 0.13, mat(0xd9480f)); w.position.set(2.0 + (i % 3) * 0.17, 0.14 + Math.floor(i / 3) * 0.03, 0.95 - Math.floor(i / 3) * 0.0); crawl.add(w); }
  onWall(crawl, 'e', 0, 0.85, 0.75, 0.6, new THREE.MeshBasicMaterial({ color: 0xe6eef6 }), 0.04);
  ventFlap.position.set(3.95, 1.15, 0); crawl.add(ventFlap); const f = box(0.04, 0.6, 0.75, steel); f.position.y = -0.3; ventFlap.add(f); }
const ventL = new THREE.PointLight(0xcfe0ff, 0, 5, 1.3); crawl.add(ventL); ventL.position.set(3.4, 0.9, 0);
const camCr = camO(CRAWL), putCr = putO(CRAWL);
// the flashlight: a spot light from Leo's hand and a faint beam cone
const torchL = new THREE.SpotLight(0xfff4d6, 0, 12, 0.42, 0.5, 1.2); scene.add(torchL); scene.add(torchL.target);
const beamG = new THREE.ConeGeometry(0.75, 4.5, 14, 1, true); beamG.rotateX(-Math.PI / 2); beamG.translate(0, 0, 2.25);
const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.castShadow = false; scene.add(beam);
function torch(from, to, k = 1) { torchL.intensity = 14 * k; torchL.position.copy(from); torchL.target.position.copy(to); torchL.target.updateMatrixWorld(); beam.visible = k > 0; beam.position.copy(from); beam.lookAt(to); }
// biscuits on the control room desk (Felix lines them up)
const biscuits = []; for (let i = 0; i < 6; i++) { const b = box(0.13, 0.04, 0.13, mat(0xd9a45b)); b.position.set(-0.55 + i * 0.22, 0.92, -2.02); ctrl.add(b); biscuits.push(b); }

// ---------- cast additions ----------
const keeper = makeKeeper(); const KU = keeper.userData;
// Mr. Vale: old, spotless cream-white suit, white gloves, silver-topped cane, round smoked glasses, neat silver hair, small fixed smile
const vale = makePerson({ skin: 0xf0d2b6, shirt: 0xf3ecdc, pants: 0xf3ecdc, shoes: 0xe9e1cc, hair: 0xd0d5da, brows: 0xc4c9ce, coat: 0xf3ecdc, height: 1.04, width: 0.92 });
{ const u = vale.userData; [u.armL, u.armR].forEach(a => { a.children[1].material = mat(0xffffff); });
  const gl = mat(0x16191d, { metalness: 0.5, roughness: 0.15 }), fr = mat(0xced4da, { metalness: 0.8, roughness: 0.2 });
  [-0.28, 0.28].forEach(x => { const g = box(0.38, 0.32, 0.05, gl); g.position.set(x, 0.74, 0.67); g.castShadow = false; u.headG.add(g); });
  const br = box(0.2, 0.05, 0.04, fr); br.position.set(0, 0.8, 0.68); br.castShadow = false; u.headG.add(br);
  const shirtV = box(0.5, 0.9, 0.03, mat(0xffffff)); shirtV.position.set(0, 3.5, 0.52); u.body.add(shirtV);
  const tie = box(0.18, 0.9, 0.04, mat(0x2b5f3a)); tie.position.set(0, 3.45, 0.55); u.body.add(tie);
  [-0.42, 0.42].forEach(x => { const l = box(0.28, 1.0, 0.05, mat(0xe6dcc6)); l.position.set(x, 3.45, 0.54); l.rotation.z = x > 0 ? -0.25 : 0.25; u.body.add(l); });
  const pocket = box(0.3, 0.12, 0.04, mat(0x2b5f3a)); pocket.position.set(-0.55, 3.55, 0.55); u.body.add(pocket); }
{ const c = new THREE.Group(); const s = box(0.028, 0.92, 0.028, mat(0xced4da, { metalness: 0.8, roughness: 0.2 })); s.position.y = -0.44; c.add(s); const top = box(0.07, 0.06, 0.07, mat(0xf1f3f5, { metalness: 0.9, roughness: 0.1 })); top.position.y = 0.03; c.add(top); holdable(vale, 'cane', c, 2.78 / 0.92); }
// Felix's three coats (scene 12) and Nadia's extinguisher, Gus's soup pot and rope coil, Leo's flashlight
const fCoats = new THREE.Group(); felix.userData.body.add(fCoats);
{ [[0x5c3d2e, 2.5, 3.0, 1.5, 3.15], [0x2b6a4f, 2.9, 2.6, 1.85, 3.05], [0x9c2f2f, 3.3, 2.3, 2.25, 2.95]].forEach(([c, w, h, d, y]) => { const b = box(w, h, d, mat(c)); b.position.y = y; fCoats.add(b); });
  const u = felix.userData; [u.armL, u.armR].forEach(a => { const s = box(1.35, 1.3, 1.35, mat(0x9c2f2f)); s.position.y = -0.6; a.add(s); s.userData.fc = true; }); }
function felixCoats(v) { fCoats.visible = v; [felix.userData.armL, felix.userData.armR].forEach(a => a.children.forEach(c => { if (c.userData.fc) c.visible = v; })); }
{ const ex = new THREE.Group(); const b = box(0.12, 0.38, 0.12, mat(0xe03131)); ex.add(b); const n = box(0.06, 0.06, 0.1, darkM); n.position.set(0, 0.2, 0.06); ex.add(n); holdable(nadia, 'ext', ex, 2.78 / 1.08); }
{ const p = new THREE.Group(); const b = box(0.3, 0.2, 0.3, mat(0x868e96, { metalness: 0.5 })); p.add(b); const h = box(0.04, 0.04, 0.22, darkM); h.position.set(0, 0.0, 0.25); p.add(h); holdable(gus, 'pot', p); }
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 12), mat(0xb08d57)); holdable(gus, 'coil', r, 2.78, 'armL'); }
{ const f = new THREE.Group(); const b = box(0.05, 0.05, 0.2, darkM); f.add(b); const l = box(0.06, 0.06, 0.02, new THREE.MeshBasicMaterial({ color: 0xfff4d6 })); l.position.z = 0.1; f.add(l); holdable(leo, 'torch', f); }

// ---------- small overlay helpers ----------
function drawingCard(k) { if (k <= 0) return; g2.save(); g2.globalAlpha = k; const pw = VERT ? W * 0.86 : W * 0.46, ph = pw * 220 / 320, x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.46) - ph / 2;
  g2.translate(W / 2, y + ph / 2); g2.rotate(-0.03); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
  g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph); g2.drawImage(drawC, x, y, pw, ph); g2.restore(); }
function winFrame(a = 1) { g2.save(); g2.globalAlpha = a; g2.fillStyle = '#1d2228'; const b = VERT ? 46 : 40; g2.fillRect(0, 0, W, b); g2.fillRect(0, H - b, W, b); g2.fillRect(0, 0, b, H); g2.fillRect(W - b, 0, b, H); g2.fillRect(W / 2 - b / 4, 0, b / 2, H); g2.restore(); }

// =====================================================================
// SCENES
// =====================================================================
const S = {};
const ALL = [mtn, roadEnd, hall, ctrl, kit, store, home, deck, cat, glow, flakes, ropeSeg, corr, crawl, keeper, vale, dust, beam, drift];
const half = (a, b) => a + (b - a) * 0.5;
// the hall at night: Leo, Gus and Nadia facing the door
function hallNight(dim = 0.7, glowK = 0) { inRoom(hall, 'roomdim'); hallL.intensity = dim; hall.userData.lamp.material.color.set(dim > 0.3 ? 0xfff6dd : 0x444444); hallWinM.color.set(0x0e1626); look({ coat: false, hat: true });
  doorGlow.visible = glowK > 0; doorGlow.children.forEach((p, i) => { p.material.opacity = (i < 6 ? 0.6 * (1 - i / 6) : 1) * glowK; }); doorGlowL.intensity = 1.6 * glowK; }
const toDoor = (x, z) => faceTo(x, z, -1.0, 2.9);

S[1] = (t, D) => { // hook: a bar of green light under the steel door, the door jolting with each knock; Felix into the cupboard; Nadia snatches the extinguisher
  const KN = [0.25, 1.05, 1.85]; const j = knockJ(t, KN); hallNight(1.0, 0.85 + Math.sin(t * 5) * 0.15); doorKnock(j); shake = j * 0.015;
  putH(leo, -0.3, 0.6, toDoor(-0.3, 0.6)); putH(gus, -1.9, 0.2, toDoor(-1.9, 0.2)); face(leo, 'scared'); face(gus, 'scared'); pose(gus, { armL: -0.4, armR: -0.4 });
  const tF = cs(2) + 0.3; const fk = ease(prog(t, tF, tF + 0.9)); const fp = new THREE.Vector3(lerp(-2.6, -3.5, fk), 0, lerp(-1.0, -2.35, fk));
  putH(felix, fp.x, fp.z, fk < 1 ? faceTo(fp.x, fp.z, -3.5, -2.35) : Math.PI / 2); face(felix, 'scared'); if (fk > 0 && fk < 1) walkP(felix, t, 1, 12, { lean: 0.3 });
  cupDoor.rotation.y = t < tF + 0.9 ? 1.5 : 1.5 * (1 - ease(prog(t, tF + 0.9, tF + 1.3)));
  const mid = half(cs(2), D); const grab = t > mid + 0.3; putH(nadia, 0.75, 2.2, grab ? Math.PI + 0.3 : Math.PI / 2); face(nadia, grab ? 'determined' : 'scared');
  wallExt.visible = !grab; if (grab) { pose(nadia, { armR: -1.6, armL: -0.9 }); holdOn('ext', -1.6); } else pose(nadia, { armR: -1.2, armL: -0.3 });
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camH(-0.4 + k * 0.2, 0.22, 1.0 - k * 0.3, -1.0, 0.3, 2.95, 50); }                       // low on the floor: the bar of green light, the door jolting
  else if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); camH(-1.05, 0.35, lerp(0.0, 0.6, k), -1.0, 0.05, 2.9, 46); }                  // along the floor, the light reaching across the concrete
  else if (t < mid) { camH(-1.4, 1.5, -0.3, -3.3, 1.2, -2.3, 44); }                                                                  // Felix dives into the cupboard
  else { camH(-0.5, 1.6, 0.6, 0.7, 1.3, 2.4, 40); }                                                                                    // Nadia snatches the extinguisher
  return () => { vignette(0.5); hud('DAY 2', t, 0.15, VERT ? W / 2 : 70, TOPY - 10, 70, '#ffd43b', VERT ? 'center' : 'left'); caption(this_caps, t); };
};

S[2] = (t, D) => { // recap, desaturated: Station Nine; Big Linda under the avalanche; the radio; bare footprints in the flour; the visitor book; the green light on the slope
  const m1 = half(cs(1), cs(2)), m2 = half(cs(2), cs(3));
  if (t < cs(1)) { mountain('mday', 'mday', 0, 30, 220); smokeOn(t); cable(0); snowfall(t, 0.2, 2); const k = prog(t, 0, cs(1)); cam(-6 + k * 3, 4, 26, SX, 2.5, SZ, 34); }
  else if (t < m1) { mountain('mstorm', 'mstorm', 0, 22, 170); smokeOn(t); cable(0); const front = lerp(0, 22, prog(t, cs(1), m1)); avalanche(front, t); debris(front); put(cat, CAT.x, -2.6 * prog(front, CAT.z - 5, CAT.z + 4), CAT.z, CAT.ry); shake = 0.05; snowfall(t, 0.5, 4); cam(9, 6.5, 6, -7, 0.5, 6, 52); }
  else if (t < cs(2)) { inRoom(ctrl, 'roomdark'); lampL.intensity = 2.0; ctrlWinM.color.set(0x2a3340); radioOn(1, t); const k = prog(t, m1, cs(2)); camC(-0.9 + k * 0.3, 1.5, -0.8, -0.3, 1.3, -2.4, 30); }
  else if (t < m2) { inRoom(kit, 'roomdark'); kitL.intensity = 1.7; kitWinM.color.set(0x0e1626); const k = prog(t, cs(2), m2); camK(2.4, 1.3, -0.6, 0.8 - k * 0.4, 0.0, -1.4, 40); }
  else if (t < cs(3)) { inRoom(store, 'roomdark'); storeL.position.set(0, 2.4, 1.8); storeL.intensity = 1.6; camS(0.4, 2.0, 1.2, -0.4, 1.4, -1.0, 40); }
  else { mountain('mnight', 'mnight', 0, 20, 140); debris(100); snowfall(t, 0.6, 4); smokeOn(t, 0.4);
    const k = prog(t, cs(3), D); const gx = 5 + Math.sin(t * 1.3) * 0.3, gz = lerp(30, 24, k); glow.visible = true; glow.position.set(gx, mg(gx, gz) + 1.6, gz); glowL.intensity = 4; cam(DOOR.x - 3.5, 4.4, 0.2, gx, mg(gx, gz) + 1.2, gz, lerp(20, 14, k)); }
  return () => { vignette(0.45); flashback(t > cs(3) ? 0.25 : 0.55); if (t > cs(2) + (cs(3) - cs(2)) * 0.5 && t < cs(3)) { dim(0.4); bookCard(1, 2, true); }
    hud('YESTERDAY', t, 0.2, W / 2, TOPY + 10, 66, '#a5d8ff', 'center'); caption(this_caps, t); };
};

S[3] = (t, D) => { // dawn whiteout: Gus ties the rope to the door rail with big knots; the rope disappears into white; Rule #12; the goal
  mountain('whiteout', 'whiteout', 0, 4, 26); smokeOn(t, 0.6); cable(2); tapeBand.visible = true; snowfall(t, 1, 8); ropeLine(t > cs(2) + 0.8); debris(100);
  look({ coat: true, pack: false, hat: true });
  putM(leo, DOOR.x - 0.6, 1.4, 0.4); putM(nadia, DOOR.x - 1.4, 1.0, 0.7); if (t < cs(3)) putM(gus, 6.6, 0.6, faceTo(6.6, 0.6, RAIL.x, RAIL.z)); else putM(gus, 4.0, 1.7, faceTo(4.0, 1.7, SHED.x, SHED.z)); face(leo, 'neutral'); face(nadia, 'determined'); face(gus, 'determined');
  const tying = t > cs(2) && t < cs(3); if (tying) pose(gus, { armL: -1.3 + Math.sin(t * 8) * 0.25, armR: -1.2 + Math.cos(t * 8) * 0.25 }); else if (t < cs(2)) { pose(gus, { armL: -0.8 }); holdOn('coil', -0.8); } else pose(gus, { armR: -1.2 - Math.abs(Math.sin(t * 4)) * 0.5, armL: -0.3 });
  if (t > cs(4) && t < cs(5)) pose(nadia, { headX: 0.25 * Math.abs(Math.sin(t * 5)) });
  const m2 = half(cs(2), cs(3));
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(DOOR.x + 3.5 - k, 2.4, 9.5 - k, SX - 1, 2.0, SZ, 44); }                                // the station in the white
  else if (t < cs(2)) { cam(4.6, 1.9, 1.9, SHED.x, 1.2, SHED.z, 40); }                                                                    // the shed, barely there, forty steps away
  else if (t < m2) { cam(5.0, 1.6, 2.2, 6.1, 1.1, 0.3, 40); }                                                                             // Gus tying the rope
  else if (t < cs(3)) { const k = prog(t, m2, cs(3)); cam(5.55, 1.25, 0.95 - k * 0.15, RAIL.x, 1.05, RAIL.z, 26); }                       // close on his knots
  else if (t < cs(4)) { const k = prog(t, cs(3), cs(4)); cam(5.2, 1.45, 0.7 + k * 0.4, SHED.x - 1, 0.8, SHED.z - 1, 40); }                 // the rope disappearing into the white
  else if (t < cs(5)) { nadia.rotation.y = -0.5; faceCam(nadia, 1.3, 34, -0.2); }
  else { const k = prog(t, cs(5), D); cam(DOOR.x + 4.5 - k, 2.3, 6.5, DOOR.x + 1.5, 1.2, 2.5, 44); }
  return () => { vignette(0.35); ruleCard(t, cs(3) + 0.2, cs(5) - 0.1, 'RULE #12', [['IN A WHITEOUT,', 'NEVER LET GO', 'OF THE ROPE'], ['IN A WHITEOUT, NEVER LET GO OF THE ROPE']]); goalCard(t, cs(5) + 0.3, D, 'BRING IN THE FUEL'); caption(this_caps, t); };
};

S[4] = (t, D) => { // along the rope; the shed door banging; the empty shelf with six clean rings; the puddle and the huge boot prints
  const inside = t > cs(2) - 0.05; mountain('whiteout', 'whiteout', 0, inside ? 6 : 2.5, inside ? 30 : 14); smokeOn(t, 0.5); cable(2); debris(100); ropeLine(true); snowfall(t, inside ? 0.3 : 1, 9);
  look({ coat: true, pack: false, hat: true }); shedDoor.rotation.y = 0.35 + 0.95 * Math.abs(Math.sin(t * 2.1)); face(leo, 'worried'); face(gus, 'worried');
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); const f = 0.3 + k * 0.25; const p = ropeAt(f), q = ropeAt(f - 0.24), a = ropeAt(f + 0.05);
    putM(leo, p.x - 0.35, p.z + 0.25, faceTo(p.x, p.z, a.x, a.z)); putM(gus, q.x - 0.35, q.z + 0.25, faceTo(q.x, q.z, p.x, p.z)); walkP(leo, t, 0.5, 5, { armR: -1.1, lean: 0.2 }); walkP(gus, t + 0.5, 0.5, 5, { armR: -1.1, lean: 0.2 });
    const tg = ropeAt(f + 0.35); behindCam(leo, new THREE.Vector3(tg.x, 0.3, tg.z), 1.0, 0.6, 2.3, 46); }                             // along the rope, Leo's boots lost in white
  else if (t < cs(2)) { putM(leo, SHED.x - 1.4, SHED.z - 3.2, faceTo(SHED.x - 1.4, SHED.z - 3.2, SHEDDOOR.x, SHEDDOOR.z)); putM(gus, SHED.x - 2.4, SHED.z - 3.9, faceTo(SHED.x - 2.4, SHED.z - 3.9, SHEDDOOR.x, SHEDDOOR.z)); pose(leo, { armR: -1.1 }); pose(gus, { armR: -1.1 });
    const k = prog(t, cs(1), cs(2)); cam(SHED.x + 2.5 - k * 0.6, 1.7, SHED.z - 5.5, SHED.x - 0.2, 1.1, SHED.z - 1.3, 40); }              // the shed door banging in the wind
  else { shedL.intensity = 2.4; putM(leo, SHED.x - 0.75, SHED.z - 0.75, 0.15); putM(gus, SHED.x + 0.75, SHED.z - 0.9, -0.3); face(leo, 'scared'); face(gus, 'scared');
    if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); cam(SHED.x + 0.1, 1.75, SHED.z - 0.55 + k * 0.6, SHED.x, 1.3, SHED.z + 1.0, lerp(52, 34, k)); }   // push in on the empty shelf: six clean rings in the frost
    else { const k = prog(t, cs(3), D); cam(SHED.x + 0.75, 0.55, SHED.z - 1.1 + k * 0.15, SHED.x - 0.3, 0.05, SHED.z + 0.1, 44); } }   // low: giant wet boot prints beside Leo's
  return () => { vignette(0.4); caption(this_caps, t); };
};

S[5] = (t, D) => { // Gus reads the names to the empty shelf, hat in hand; the fuel gauge; 12 HOURS OF POWER; Felix's worried face
  if (t < cs(2)) { mountain('whiteout', 'whiteout', 0, 6, 30); debris(100); ropeLine(true); shedDoor.rotation.y = 0.5 + 0.4 * Math.abs(Math.sin(t * 2)); shedL.intensity = 0.9; snowfall(t, 0.3, 6);
    look({ coat: true, pack: false, hat: false }); putM(gus, SHED.x + 0.4, SHED.z - 0.2, -0.6); putM(leo, SHED.x - 0.6, SHED.z - 1.6, 0.5);
    pose(gus, { armR: -1.5, armL: -0.3, headX: 0.12 }); holdOn('hat', -1.5); held.hat.children[0].rotation.x = Math.PI / 2; face(gus, 'worried'); face(leo, 'neutral');
    if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(SHED.x - 1.35, 1.9, SHED.z + 0.6 - k * 0.1, SHED.x + 0.4, 1.8, SHED.z - 0.2, 50); }   // Gus in profile, solemn
    else { faceCam(gus, 0.5, 34, -0.9); } }
  else { inRoom(ctrl, 'roomdim'); ctrlL.intensity = 1.6; ctrlWinM.color.set(0xd5dde6); look({ coat: false, hat: true }); shake = 0.005;
    putC(felix, 2.3, -0.2, faceTo(2.3, -0.2, 3.2, -1.4)); putC(leo, -0.4, 0.6, Math.PI - 0.3); putC(gus, -1.6, 0.2, Math.PI - 0.6); putC(nadia, 0.7, 1.2, Math.PI + 0.4); [leo, gus, nadia].forEach(p => face(p, 'worried'));
    gaugeNeedle.rotation.x = 1.25; const tap = t < cs(3); pose(felix, { armR: tap ? -1.0 - Math.abs(Math.sin(t * 7)) * 0.25 : -0.3, armL: -0.3 }); face(felix, 'worried');
    if (t < cs(3)) { if (t < half(cs(2), cs(3))) camC(1.1, 1.7, -1.8, 3.0, 0.8, -1.0, 44); else camC(1.9, 0.95, -1.0, 2.58, 0.8, -1.1, 26); }   // Felix taps the gauge; the needle
    else { felix.rotation.y = -0.6; faceCam(felix, 1.3, 34, 0.2); } }
  return () => { vignette(0.4); if (t > half(cs(2), cs(3))) hud('12 HOURS OF POWER', t, half(cs(2), cs(3)) + 0.1, W / 2, TOPY + 20, 64, '#ff6b6b', 'center'); caption(this_caps, t); };
};

S[6] = (t, D) => { // the corridor: Nadia, arms folded; Felix points at the floor; wet boot prints that start under a window locked from inside and frozen shut
  inRoom(corr, 'room'); corrL.intensity = 2.0; look({ coat: false, hat: true });
  putCo(nadia, -0.2, 0.15, -Math.PI / 2 + 0.3); putCo(felix, 0.6, 0.5, -Math.PI / 2 - 0.2); putCo(leo, 0.9, -0.35, -Math.PI / 2); putCo(gus, 1.7, 0.4, -Math.PI / 2 - 0.2);
  pose(nadia, { armL: -1.3, armR: -1.3, armLz: 0.6, armRz: -0.6 }); face(nadia, 'determined'); face(leo, 'worried'); face(gus, 'worried'); face(felix, t > cs(2) ? 'scared' : 'worried');
  if (t > cs(2)) pose(felix, { armR: -0.9, lean: 0.12 }); if (t > cs(2) && t < cs(3)) putCo(nadia, -0.2, -0.65, -Math.PI / 2 + 0.3);
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camCo(-2.6 + k * 0.3, 1.6, 0.85, 0.3, 1.3, 0, 44); }
  else if (t < cs(2)) { faceCam(nadia, 1.2, 34, 0.3); }
  else if (t < cs(3)) { if (t < half(cs(2), cs(3))) camCo(-1.6, 1.6, 1.1, 0.6, 1.2, 0.5, 44); else camCo(-1.9, 1.3, 0.75, -2.7, 0.0, -0.45, 46); }   // Felix points; tilt down to the prints
  else if (t < cs(4)) { const k = prog(t, cs(3), cs(4)); camCo(lerp(1.0, -1.6, k), 0.55, 0.85, lerp(-1.4, -3.0, k), 0.15, -0.95, 46); }               // follow the prints back to the wall
  else { const k = prog(t, cs(4), D); camCo(-2.5, 1.5, -0.2 + k * 0.08, -3.0, 1.4, -1.3, 40); }                                                // the latch, frost sealing the frame
  return () => { vignette(0.4); if (t > cs(4)) frost(0.12 * prog(t, cs(4), cs(4) + 0.6)); caption(this_caps, t); };
};

S[7] = (t, D) => { // ticking in the walls: tracking along the wall; four heads tilted; the hatch; dust sifting down, something moves above
  inRoom(corr, 'roomdim'); corrL.intensity = 2.0; look({ coat: false, hat: true });
  const under = t > cs(2); const k2 = prog(t, cs(2), cs(2) + 1.6);
  const P = [[leo, 0.0, 2.0, -0.2], [gus, 0.8, 3.2, 0.35], [nadia, 1.5, 2.9, -0.45], [felix, 2.2, 1.9, 0.45]];
  P.forEach(([p, x0, x1, z], i) => { const x = under ? lerp(x0, x1, ease(k2)) : x0 + Math.sin(t * 0.6 + i) * 0.1; putCo(p, x, z, under && k2 < 1 ? Math.PI / 2 : -Math.PI / 2 + (i % 2 ? 0.4 : -0.3)); face(p, under ? 'scared' : 'worried');
    if (under && k2 < 1) walkP(p, t + i, 0.5, 6); else pose(p, under ? { headX: -0.55 } : { headZ: i % 2 ? 0.35 : -0.35 }); });
  if (t > cs(3) + 1.0) { dustAt(new THREE.Vector3(CORR.x + 2.5, 2.95, CORR.z), t, 1, 0.4, 2.6); }
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camCo(lerp(-4.4, -2.8, k), 1.75, 0.95, lerp(-2.4, 0.6, k), 1.75, -1.3, 44); }           // tracking along the wall at ear height
  else if (t < cs(2)) { camCo(-2.4, 1.7, 1.1, 0.8, 1.5, 0, 50); }                                                                     // heads tilted, listening
  else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); camCo(2.5, 1.3, 0.95, 2.5, lerp(2.2, 3.0, k), -0.1, 60); }                          // up at the hatch
  else { if (t < cs(3) + 1.0) camCo(1.4, 1.5, 1.0, 2.5, 2.95, 0, 34); else camCo(0.9, 1.9, 1.05, 2.5, 2.3, -0.1, 44); }                     // dust sifting down
  return () => { vignette(0.45); caption(this_caps, t); };
};

S[8] = (t, D) => { // the crawlspace (midpoint): the flashlight; the nest and folded wrappers; the boy's eyes; he scrambles out of the vent; the crayon drawing
  if (t < cs(1)) { inRoom(corr, 'roomdim'); corrL.intensity = 1.2; look({ coat: false, hat: true }); hatchLid.visible = false;
    const k = ease(prog(t, 0.2, cs(1))); putCo(gus, 2.5, 0.35, -0.2); putCo(leo, 2.5, -0.05, 0.2, lerp(0.2, 1.3, k)); pose(gus, { armL: -2.9, armR: -2.9 }); pose(leo, { armL: -3.0, armR: -3.0 }); face(gus, 'determined'); face(leo, 'worried');
    putCo(nadia, 3.8, 0.5, -Math.PI / 2 + 0.4); putCo(felix, 4.3, -0.4, -Math.PI / 2 - 0.2); pose(nadia, { headX: -0.4 }); pose(felix, { headX: -0.4 }); face(nadia, 'worried'); face(felix, 'scared');
    camCo(-0.6, 1.4, 1.15, 2.5, 2.0, 0, 46); return () => { vignette(0.45); caption(this_caps, t); }; }
  inRoom(crawl, 'roomdark'); look({ coat: false }); ventL.intensity = 1.1;
  const LP = { x: -3, z: 0 }; putCr(leo, LP.x, LP.z, Math.PI / 2, -1.25); pose(leo, { armR: -1.45, armL: -0.4 }); holdOn('torch', -1.45); face(leo, t > cs(2) ? 'scared' : 'worried');
  const src = new THREE.Vector3(CRAWL.x + LP.x + 0.45, CRAWL.y + 0.55, CRAWL.z + 0.2);
  const tGo = cs(5) + 0.1; const go = prog(t, tGo, tGo + 2.4); const boyOn = t < tGo + 2.4 && t > cs(2) - 0.2;
  if (boyOn) { const bx = lerp(2.4, 4.3, ease(go)), by = go > 0.55 ? lerp(0, 0.7, prog(go, 0.55, 0.8)) : 0; putCr(boy, bx, lerp(0.3, 0, go), go > 0 ? Math.PI / 2 : -Math.PI / 2, by); face(boy, go > 0 ? 'scared' : 'neutral'); if (go > 0) walkP(boy, t, 1, 14, { lean: 0.35 }); else pose(boy, { armL: -0.2, armR: -0.2 }); }
  drawing.visible = t > tGo + 0.3; ventFlap.rotation.z = t > tGo + 1.9 ? Math.sin((t - tGo - 1.9) * 9) * Math.exp(-(t - tGo - 1.9) * 2) * 0.9 : 0;
  let tgt;
  if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); tgt = new THREE.Vector3(CRAWL.x + lerp(1.0, 2.6, k), CRAWL.y + 0.2, CRAWL.z + lerp(-0.6, 0.6, k)); }
  else tgt = new THREE.Vector3(CRAWL.x + (boyOn ? boy.position.x - CRAWL.x : 2.3), CRAWL.y + (boyOn ? 0.55 : 0.2), CRAWL.z + 0.3);
  torch(src, tgt, 1);
  if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); if (t < half(cs(1), cs(2))) camCr(-3.9, 0.9, -0.9, -0.5, 0.35, 0.2, 52); else camCr(1.4, 0.7, 0.4, 2.5, 0.12, 0.6, 40); }  // the beam sweeping; the nest; the folded wrappers
  else if (t < cs(3)) { faceCam(boy, 0.6, 28, 0.0); }                                                                       // the boy's eyes in the beam
  else if (t < cs(4)) { faceCam(leo, 0.75, 30, 0.35); }                                                                      // Leo, wry
  else if (t < cs(5)) { camCr(-3.6, 0.85, 0.4, 2.4, 0.4, 0.3, 40); }                                                       // one second, looking at each other
  else if (t < cs(6)) { camCr(1.0, 0.75, 0.6, 4.0, 0.7, 0.0, 40); }                                                           // gone through the vent
  else if (t < cs(7)) { camCr(1.75, 0.75, 0.75, 2.2, 0.17, 0.35, 34); }                                                       // the drawing where he sat
  else { camCr(1.8, 0.7, 0.6, 2.2, 0.17, 0.35, 30); }
  return () => { vignette(0.55); if (t > cs(7)) { dim(0.4); drawingCard(ease(prog(t, cs(7), cs(7) + 0.35))); } caption(this_caps, t); };
};

const KP = { x: 7.0, z: 14.5 };
S[9] = (t, D) => { // dusk: Nadia at the window singing, then silent; the very tall man in the storm, green lantern, the snow never touching him; he looks up at the roof vent
  const out = t > cs(1) - 0.05 && t < cs(5);
  if (out) { mountain('mdusk', 'mdusk', 0, 6, 60); debris(100); smokeOn(t, 0.5); cable(2); tapeBand.visible = true; ropeLine(true); stWin.color.set(0x7a6a40);
    put(keeper, KP.x, mg(KP.x, KP.z), KP.z, faceTo(KP.x, KP.z, 7, -2)); KU.lanternLight.intensity = 3.5; pose(keeper, { armR: -0.15, armL: -0.1, headX: t > cs(4) ? -0.55 : 0 });
    const kp = new THREE.Vector3(KP.x, mg(KP.x, KP.z), KP.z); snowfall(t, 0.9, 6, kp);
    if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); cam(8.3, 1.9, 0.6, KP.x, kp.y + 1.2, KP.z, lerp(42, 34, k)); }
    else if (t < cs(3)) { const k = prog(t, cs(2), cs(3)); cam(8.3, 1.9, 0.6, KP.x, kp.y + 1.6, KP.z, lerp(16, 13, k)); }
    else if (t < cs(4)) { cam(KP.x - 3.5, kp.y + 1.5, KP.z - 5.5, KP.x, kp.y + 1.4, KP.z, 30); }
    else { const k = prog(t, cs(4), cs(5)); cam(KP.x + 1.6, kp.y + 2.2, KP.z + 3.0, lerp(KP.x, 8.8, ease(k)), lerp(kp.y + 2.4, SROOF + 0.8, ease(k)), lerp(KP.z, -1.9, ease(k)), 32); } }
  else { inRoom(ctrl, 'roomdim'); ctrlL.intensity = 1.2; ctrlWinM.color.set(0x56627e); look({ coat: false, hat: true }); stWin.color.set(0x2b3442);
    putC(nadia, -1.6, 1.9, 0); const sing = t < cs(0) + (cs(1) - cs(0)) * 0.55;
    if (t < cs(5)) { pose(nadia, { armR: -0.9, headX: sing ? Math.sin(t * 7) * 0.08 : 0 }); holdOn('ext', -0.9); face(nadia, sing ? 'happy' : 'scared'); }
    else { const k = ease(prog(t, cs(5), cs(6))); pose(nadia, { armR: lerp(-0.9, -0.15, k) }); holdOn('ext', lerp(-0.9, -0.15, k)); face(nadia, 'worried'); }
    if (t < cs(1)) { const k = prog(t, 0, cs(1)); camC(-1.1, 2.2, 0.2 + k * 0.3, -1.6, 1.6, 2.9, 44); }                                  // Nadia from behind at the window
    else if (t < cs(6)) { nadia.rotation.y = Math.PI * 0.9; camC(0.2, 1.4, 0.2, -1.6, 0.9, 1.9, 44); }                                  // the extinguisher going down, very slowly
    else { nadia.rotation.y = Math.PI * 0.9; faceCam(nadia, 1.2, 34, 0.25); } }
  return () => { vignette(0.5); if (out && t < cs(3)) { frost(0.07); winFrame(0.85); } caption(this_caps, t); };
};

S[10] = (t, D) => { // night two: lights off one by one; the needle just above empty; Felix lines up the biscuits; ticking right outside the door
  if (t < cs(3)) { const off = [0.5, 1.1, 1.7].filter(x => t > cs(0) + x).length; inRoom(ctrl, off >= 3 ? 'roomdark' : 'roomdim'); ctrlL.intensity = [1.8, 1.2, 0.6, 0][off]; ctrlLamp.material.color.set(off >= 3 ? 0x333333 : 0xfff6dd); lampL.intensity = 1.8; ctrlWinM.color.set(0x0e1626);
    look({ coat: false, hat: true }); shake = 0.004 + (Math.sin(t * 13) > 0.85 ? 0.01 : 0);
    putC(gus, -2.6, 0.4, -Math.PI / 2); putC(felix, -0.9, -1.5, faceTo(-0.9, -1.5, 0, -2.0)); putC(leo, -2.8, -0.6, Math.PI - 0.2); putC(nadia, 1.4, 0.8, Math.PI + 0.4); [leo, nadia, gus].forEach(p => face(p, 'worried')); face(felix, 'neutral');
    pose(gus, { armR: t < cs(1) ? -1.6 : -0.3 }); gaugeNeedle.rotation.x = 1.33 + Math.sin(t * 9) * 0.02;
    const bk = prog(t, cs(2), cs(3) - 0.3); biscuits.forEach((b, i) => b.visible = t < cs(2) ? false : i < Math.ceil(bk * 6)); if (t > cs(2)) pose(felix, { armR: -1.1 + Math.sin(t * 5) * 0.15, armL: -0.3 });
    if (t < cs(1)) { const k = prog(t, 0, cs(1)); camC(-2.6 + k * 0.4, 2.4, 2.4, 0.5, 1.3, -1.5, 46); }                                   // lights going out one by one
    else if (t < cs(2)) { camC(1.9, 0.95, -1.0, 2.58, 0.8, -1.1, 24); }                                                                  // the needle
    else { if (t < half(cs(2), cs(3))) camC(0.1, 1.9, -1.0, 0.0, 0.92, -2.05, 40); else camC(0.5, 1.3, -1.4, 0.0, 0.92, -2.05, 30); } }   // Felix's careful row of biscuits
  else { hallNight(0.35, 0); const k = prog(t, cs(3), D); camH(-0.6, 1.5, lerp(-1.6, 0.9, k), -1.0, 1.25, 2.95, 40); }   // slow push in on the door
  return () => { vignette(0.5); if (t < cs(1) + 0.5) hud('NIGHT 2', t, 0.2, VERT ? W / 2 : 70, TOPY - 10, 64, '#a5d8ff', VERT ? 'center' : 'left'); caption(this_caps, t); };
};

S[11] = (t, D) => { // three knocks: green light; Felix into the coat cupboard; Nadia's extinguisher, Gus's soup pot; three more knocks, the handle turns and stops; heavy steps away
  const KN = [cs(0) + 0.25, cs(0) + 0.95, cs(0) + 1.65, cs(3) + 0.1, cs(3) + 0.55, cs(3) + 1.0]; const j = knockJ(t, KN);
  const glowK = t > cs(0) + 1.6 ? (t > cs(4) + 0.6 ? 1 - prog(t, cs(4) + 0.6, cs(4) + 2.2) : 0.9 + Math.sin(t * 5) * 0.1) : 0;
  hallNight(1.0, glowK); doorKnock(j); shake = j * 0.012;
  const hk = prog(t, cs(3) + 1.4, cs(3) + 3.0); hallLever.rotation.z = hk < 1 ? -ease(hk) * 0.9 : -0.9 * (1 - prog(t, cs(3) + 3.0, cs(3) + 3.4));
  putH(leo, 0.0, 0.2, toDoor(0.0, 0.2)); face(leo, 'scared');
  const tF = cs(1) + 0.2; const fk = ease(prog(t, tF, tF + 0.9)); const fp = new THREE.Vector3(lerp(-2.6, -3.5, fk), 0, lerp(-0.9, -2.35, fk)); felix.visible = true;
  putH(felix, fp.x, fp.z, fk < 1 ? faceTo(fp.x, fp.z, -3.5, -2.35) : Math.PI / 2); face(felix, 'scared'); if (fk > 0 && fk < 1) walkP(felix, t, 1, 12, { lean: 0.3 });
  cupDoor.rotation.y = t < tF + 0.9 ? 1.5 : 1.5 * (1 - ease(prog(t, tF + 0.9, tF + 1.3)));
  const armed = t > cs(2) + 0.4; putH(nadia, 0.9, 1.0, toDoor(0.9, 1.0)); putH(gus, -1.4, 0.9, toDoor(-1.4, 0.9)); face(nadia, 'determined'); face(gus, 'scared'); wallExt.visible = false;
  if (armed) { pose(nadia, { armR: -2.4, armL: -1.6 }); holdOn('ext', -2.4); pose(gus, { armR: -2.7, armL: -0.5 }); holdOn('pot', -2.7); } else { pose(nadia, { armR: -0.5 }); holdOn('ext', -0.5); }
  if (t > cs(4)) [leo, gus, nadia].forEach(p => pose(p, { headX: -0.5, armR: p === leo ? -0.3 : -1.4 }));
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camH(-0.6, 0.25, 1.1 - k * 0.3, -1.0, 0.25, 2.95, 48); }                                    // the bar of green light
  else if (t < cs(2)) { camH(-1.6, 1.5, -0.1, -3.3, 1.2, -2.35, 44); }                                                                    // the cupboard door shutting
  else if (t < cs(3)) { camH(-0.2, 1.7, 2.75, -0.3, 1.4, 0.3, 58); }                                                                       // two-shot: weapons raised (never used)
  else if (t < cs(4)) { if (t < cs(3) + 1.3) camH(-0.4, 1.3, 1.5, -1.0, 1.1, 2.95, 40); else camH(-0.3, 1.3, 2.0, -0.6, 1.1, 2.88, 30); }   // the handle turns, and stops at the lock
  else { dustAt(new THREE.Vector3(HALL.x + lerp(-1.0, 1.5, prog(t, cs(4), D)), 3.35, HALL.z), t, 0.7, 1.2, 3.2); const k = prog(t, cs(4), D); camH(0.6, 1.0, -1.4, lerp(-0.2, 0.8, k), 3.4, lerp(0.4, -1.2, k), 62); }                             // up at the ceiling as heavy steps move away
  return () => { vignette(0.5); caption(this_caps, t); };
};

S[12] = (t, D) => { // the roof: small steps, then heavy ones; the boy drops into a drift and is gone; the green light at the roof edge goes out; Felix in three coats
  const out = t > cs(1) - 0.05 && t < cs(3);
  if (out) { mountain('mnight', 'mnight', 0, 10, 70); debris(100); smokeOn(t, 0.3); cable(2); tapeBand.visible = true; snowfall(t, 0.5, 4); stWin.color.set(0x8a7a50); drift.visible = true;
    if (t < cs(2)) { const k = prog(t, cs(1), cs(1) + 1.0); const r = prog(t, cs(1) + 1.0, cs(2) - 0.2);
      if (k < 1) { const x = lerp(10.6, 11.3, k), y = lerp(SROOF + 0.4, 0.55, k * k), z = lerp(-0.4, 2.1, k); put(boy, x, y, z, 0.3); pose(boy, { armL: -2.6, armR: -2.6 }); }
      else { const x = lerp(11.6, 14.0, r), z = lerp(2.4, 8.5, r); put(boy, x, mg(x, z) + 0.2, z, faceTo(11.6, 2.4, 14, 8.5)); walkP(boy, t, 1, 14); boy.visible = r < 0.97; }
      face(boy, 'scared'); cam(6.0, 2.2, 7.5, 11.5, 1.8, 3.0, 44); }
    else { const k = prog(t, cs(2), cs(3)); glow.visible = k < 0.85; glow.position.set(10.0 + Math.sin(t * 1.7) * 0.25, SROOF + 1.0, -0.5); glowL.intensity = 3.5 * (1 - prog(k, 0.75, 0.85));
      cam(14.5, 4.3, -3.2, 10.0, SROOF + 1.0, -0.5, 34); } }
  else { hallNight(0.7, 0); look({ coat: false, hat: true }); wallExt.visible = false;
    if (t < cs(1)) { putH(leo, 0.0, 0.2, Math.PI * 0.95); putH(gus, -1.0, 0.6, 0.5); putH(nadia, 0.9, 0.7, -0.4); [leo, gus, nadia].forEach(p => { pose(p, { headX: -0.65, armR: p === nadia ? -1.1 : -0.3 }); face(p, 'scared'); }); holdOn('ext', -1.1);
      dustAt(new THREE.Vector3(HALL.x + lerp(-1.5, 2.0, prog(t, 0, cs(1))), 3.35, HALL.z), t, 1, 1.4, 3.2); shake = 0.008; camH(0.1, 3.0, -1.5, 0.0, 1.3, 0.7, 50); }   // faces turned up, dust shaking from the ceiling
    else { felixCoats(true); cupDoor.rotation.y = 1.5 * ease(prog(t, cs(3), cs(3) + 0.5)); putH(felix, -3.5, -2.35, Math.PI / 2); face(felix, 'scared'); pose(felix, { armL: -0.6, armR: -0.6, armLz: -0.4, armRz: 0.4 });
      putH(gus, -2.3, -0.3, -Math.PI / 2 - 0.6); pose(gus, { armL: -1.2 }); face(gus, 'happy'); putH(leo, -1.6, -0.6, -Math.PI / 2 - 0.9); face(leo, 'happy');
      if (t < cs(4)) camH(-1.0, 1.6, -1.4, -3.4, 1.4, -2.35, 42); else faceCam(felix, 1.25, 34, 0.15); } }
  return () => { vignette(0.5); if (out) winFrame(0.8); caption(this_caps, t); };
};

S[13] = (t, D) => { // a polite knock: the bolt slides back on its own; the door swings open on the storm; Mr. Vale, dry, smiling, no footprints behind him
  inRoom(hall, 'room'); hallL.intensity = 3.0; hallWinM.color.set(0x8f9bb0); look({ coat: false, hat: true }); wallExt.visible = false;
  const tK = cs(0) + 2.3; doorKnock(knockJ(t, [tK]) * 0.4);
  const tB = cs(1) + 1.2, tO = cs(1) + 2.3; const bk = ease(prog(t, tB, tB + 0.8)); hallBolt.position.x = lerp(1.1, 0.85, bk); hallBolt.position.z = -0.09;
  const ok = ease(prog(t, tO, tO + 1.4)); hallDoor.rotation.y = ok * 1.55; hallDoor.position.z = 2.95; const open = ok > 0.05;
  hallOut.visible = true; felixHand.visible = true;
  putH(leo, -0.3, 0.9, toDoor(-0.3, 0.9)); putH(gus, -1.9, 0.6, toDoor(-1.9, 0.6)); putH(nadia, 0.7, 1.3, toDoor(0.7, 1.3)); pose(nadia, { armR: -1.2 }); holdOn('ext', -1.2);
  [leo, gus, nadia].forEach(p => face(p, open ? 'scared' : 'worried'));
  valeL.intensity = 2.2; if (open) { put(vale, HALL.x - 1.0, HALL.y, HALL.z + 3.55, Math.PI); pose(vale, { armR: -0.2, armL: -0.1 }); holdOn('cane', -0.2); face(vale, 'happy'); snowfall(t, 0.5 * ok, -1.5); }
  if (t < cs(1)) { camH(-0.55, 1.45, 1.55, -1.0, 1.3, 2.95, 34); }                                                                       // the door, one polite knock
  else if (t < tO) { camH(-0.05, 1.5, 2.35, -0.4, 1.45, 2.88, 26); }                                                                     // the bolt sliding back by itself
  else if (t < cs(3)) { const k = prog(t, tO, cs(3)); camH(1.6, 2.0, lerp(-2.0, -1.6, k), -1.0, 1.35, 3.4, 46); }                         // the door swings open; the storm; the man in the doorway
  else if (t < cs(4)) { const k = ease(prog(t, cs(3), cs(4) - 0.2)); camH(-0.75, lerp(0.45, 1.72, k), 1.85, -1.0, lerp(0.12, 1.72, k), 3.55, 36); }   // from his shoes up
  else if (t < half(cs(4), cs(5))) { camH(-0.35, 0.55, 2.3, -1.6, 0.35, 9, 44); }                                                         // the smooth snow behind him: no footprints
  else if (t < cs(6)) { vale.rotation.y = Math.PI; const k = prog(t, half(cs(4), cs(5)), cs(6)); faceCam(vale, lerp(1.1, 0.75, k), 30, 0.08); }    // hold on his face for his line
  else { const k = prog(t, cs(6), D); camH(0.3, 3.0, lerp(-1.3, -0.9, k), -1.0, 1.7, 3.5, 36); }
  return () => { vignette(0.5); endCard(t, cs(6) + 0.2); if (t < cs(6) + 0.2) caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: WHO'S OUT THERE? the three facing the steel door, green light under it, lit from below
  hallNight(1.0, 1); doorKnock(0); wallExt.visible = false;
  putH(leo, -0.6, 0.9, toDoor(-0.6, 0.9) + 0.5); putH(gus, -1.8, 0.4, toDoor(-1.8, 0.4) + 0.4); putH(nadia, 0.7, 0.3, toDoor(0.7, 0.3) + 0.3); [leo, gus, nadia].forEach(p => face(p, 'scared'));
  pose(nadia, { armR: -1.3, armL: -0.6 }); holdOn('ext', -1.3); pose(gus, { armR: -2.6 }); holdOn('pot', -2.6); pose(leo, { armL: -0.5, armR: -0.5 });
  if (VERT) camH(-0.3, 1.35, 2.7, -0.8, 1.85, -0.5, 54); else camH(0.1, 1.35, 2.7, -0.7, 1.95, -0.5, 48);
  return () => { vignette(0.5); g2.save(); g2.rotate(-0.03);
    if (VERT) { strokeText("WHO'S", W / 2, H * 0.1, fit("WHO'S", 150, W * 0.8), '#fff', 'center', 0.14); strokeText('OUT THERE?', W / 2, H * 0.1 + 150, fit('OUT THERE?', 150, W * 0.9), '#7dff96', 'center', 0.14); }
    else { strokeText("WHO'S", W * 0.2, H * 0.14, fit("WHO'S", 120, W * 0.27), '#fff', 'center', 0.14); strokeText('OUT THERE?', W * 0.66, H * 0.14, fit('OUT THERE?', 120, W * 0.54), '#7dff96', 'center', 0.14); }
    g2.restore(); };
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
const LIGHTS = [catLight, glowL, hallL, ctrlL, radioL, lampL, kitL, storeL, homeL, shedL, doorGlowL, corrL, ventL, torchL, KU.lanternLight, valeL];
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.visible = false; });
  station.visible = true; aval.visible = false; debIM.visible = false; smoke.visible = false; crack.visible = false; cableA.visible = cableB.visible = false; tapeBand.visible = false; steam.visible = false;
  shelfTin.visible = true; bookShelf.visible = true; doorP.rotation.y = 0; hallDoor.rotation.y = 0; hallDoor.position.z = 2.95; cat.rotation.set(0, 0, 0); radioOn(0); gaugeNeedle.rotation.x = 1.4;
  loops.forEach(l => l.visible = false); held.hat.children[0].rotation.x = 0; ropeLA.visible = ropeLB.visible = false; doorGlow.visible = false; hallOut.visible = false; felixHand.visible = false; wallExt.visible = true;
  cupDoor.rotation.y = 0; hallBolt.position.x = 1.1; hallLever.rotation.z = 0; hatchLid.visible = true; drawing.visible = true; ventFlap.rotation.z = 0; biscuits.forEach(b => b.visible = false); felixCoats(false);
  stWin.color.set(0x2b3442); shedDoor.rotation.y = 0; prints.visible = true; flour.visible = true;
  Object.values(held).forEach(h => h.visible = false);
  PEOPLE.forEach(c => { face(c, 'neutral'); scene.add(c); c.visible = false; c.rotation.set(0, 0, 0); pose(c, {}); }); [keeper, vale].forEach(c => { c.visible = false; c.rotation.set(0, 0, 0); pose(c, {}); });
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0; camera.up.set(0, 1, 0);
  LIGHTS.forEach(l => l.intensity = 0); ctrlLamp.material.color.set(0xfff6dd); kitLamp.material.color.set(0xfff1c8); hall.userData.lamp.material.color.set(0xfff6dd);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  LIGHTS.forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
