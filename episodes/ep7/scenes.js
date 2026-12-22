import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setRain, setWater,
  makeLeo, makePerson, makeGus, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 7: trapped below deck on a sinking night ferry.
// Sets (1 unit ~ 1 m, Leo ~2 units tall):
//   the ferry, at sea near the origin (bow +x, main deck y = 3), with a dock on its -z side for the dusk scene;
//   the interior (cabin 12, the hallway, the stairway) far away at INT, inside a group that lists (tilts) as the ship sinks;
//   the rescue boat at dawn (RB), the ferry on the rocks behind it; Leo's apartment at APT.
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- light presets ----------
PRESETS.fnight = { top: 0x0b1220, bot: 0x2a3444, fog: 0x2c3646, sun: 0.55, sunC: 0x9fb4ff, hemi: 0.65, water: 0x0d2233, disc: 0x000000, discY: -60 };
PRESETS.fdusk = { top: 0x34406e, bot: 0xf2a36e, fog: 0xd89a7a, sun: 1.6, sunC: 0xffb074, hemi: 0.85, water: 0x35618f, disc: 0xffb46a, discY: 8 };
PRESETS.fdawn = { top: 0x7d93bf, bot: 0xf3cfb5, fog: 0xd9cbc4, sun: 1.5, sunC: 0xffd6a8, hemi: 0.95, water: 0x3d6b8f, disc: 0xffe0b0, discY: 9 };
PRESETS.inside = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.32, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.room = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.7, water: 0x000000, disc: 0x000000, discY: -60 };
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x: c.getContext('2d') }; return t; }
const darkM = mat(0x212529), steel = mat(0x7b8794, { metalness: 0.4, roughness: 0.5 });

// =====================================================================
// THE FERRY (exterior)
// =====================================================================
const ferry = new THREE.Group(); scene.add(ferry);
const glowWinM = new THREE.MeshBasicMaterial({ color: 0xffd98a });
const beaconM = new THREE.MeshBasicMaterial({ color: 0xff6a00 });
const DOOR_X = 5.0, DOOR_Z = 2.0;           // door from the superstructure out onto the open aft... (front) deck
const LB = { x: 10.5, y: 3.35, z: 5.3 };      // lifeboat floor (ferry coords)
{ const add = (w, h, d, x, y, z, m, p = ferry) => { const b = box(w, h, d, m); b.position.set(x, y, z); p.add(b); return b; };
  const white = mat(0xf1f3f5), navy = mat(0x1d3557), red = mat(0xc92a2a), deckM = mat(0x8d99a6), glass = mat(0x1b263b, { roughness: 0.2 }), cream = mat(0xf3ead8);
  add(34, 2.5, 8, 0, -0.75, 0, navy); add(34, 2.5, 8, 0, 1.75, 0, white); add(34.06, 0.32, 8.06, 0, 0.55, 0, red);
  const bow = add(5.6, 5, 5.6, 16.6, 0.5, 0, white); bow.rotation.y = Math.PI / 4; bow.scale.z = 0.72;
  const bowL = add(5.6, 2.5, 5.6, 16.62, -0.75, 0, navy); bowL.rotation.y = Math.PI / 4; bowL.scale.set(1.002, 1, 0.725);
  add(33.4, 0.1, 7.8, 0, 3.05, 0, deckM);
  // superstructure: two decks, windows, the bridge, the funnel (plain, no marks)
  add(20, 3, 7, -5, 4.5, 0, white); add(20.06, 0.7, 7.06, -5, 4.85, 0, glass);
  for (let i = 0; i < 12; i++) [-1, 1].forEach(s => { const w = add(0.9, 0.5, 0.05, -14 + i * 1.6, 4.85, s * 3.54, glowWinM); w.castShadow = false; });
  add(10, 2.4, 6, -7, 7.2, 0, white); add(10.06, 0.6, 6.06, -7, 7.6, 0, glass);
  add(2.4, 3.2, 2.4, -10, 10.0, 0, cream); add(2.46, 0.6, 2.46, -10, 10.9, 0, red);
  add(0.25, 4, 0.25, -4, 10.4, 0, darkM);
  // door onto the open deck, rails, a deck light
  add(0.1, 2.2, 1.2, DOOR_X + 0.02, 4.1, DOOR_Z, mat(0x3d4a5c)); add(0.08, 2.0, 1.0, DOOR_X + 0.06, 4.05, DOOR_Z, new THREE.MeshBasicMaterial({ color: 0x5a4a30 }));
  for (let x = 5.6; x <= 15.2; x += 1.2) [-1, 1].forEach(s => add(0.1, 1.1, 0.1, x, 3.6, s * 3.85, steel));
  [-1, 1].forEach(s => { add(9.8, 0.1, 0.1, 10.4, 4.15, s * 3.85, steel); add(9.8, 0.08, 0.08, 10.4, 3.65, s * 3.85, steel); });
  // the lifeboat, hanging at the rail on two davits (orange, open, no marks)
  const lbM = mat(0xff7b1c), lbIn = mat(0xffb070);
  add(5, 0.12, 1.8, LB.x, LB.y - 0.06, LB.z, lbIn);
  add(5, 0.9, 0.12, LB.x, LB.y + 0.33, LB.z + 0.9, lbM); add(5, 0.9, 0.12, LB.x, LB.y + 0.33, LB.z - 0.9, lbM);
  add(0.12, 0.9, 1.8, LB.x + 2.5, LB.y + 0.33, LB.z, lbM); add(0.12, 0.9, 1.8, LB.x - 2.5, LB.y + 0.33, LB.z, lbM);
  add(5.2, 0.6, 2.0, LB.x, LB.y - 0.35, LB.z, lbM);
  add(1.4, 0.8, 1.9, LB.x - 1.9, LB.y + 1.1, LB.z, mat(0xf1f3f5));
  [LB.x - 2.1, LB.x + 2.1].forEach(x => { add(0.18, 2.6, 0.18, x, 4.3, 4.0, steel); add(0.18, 0.18, 1.5, x, 5.55, 4.7, steel); add(0.04, 1.2, 0.04, x, 4.95, 5.3, darkM); });
}
const beacons = [[-6, 8.6, 2.6], [-6, 8.6, -2.6]].map(p => { const b = box(0.35, 0.35, 0.35, beaconM); b.position.set(...p); b.castShadow = false; ferry.add(b); return b; });
const beaconLight = new THREE.PointLight(0xff6a00, 0, 30, 1.2); beaconLight.position.set(-2, 8, 3); ferry.add(beaconLight);
const deckLight = new THREE.PointLight(0xfff0d0, 0, 24, 1.2); deckLight.position.set(9, 7, 0); ferry.add(deckLight);
const deckDoorLight = new THREE.PointLight(0xffd9a0, 0, 6, 1.4); deckDoorLight.position.set(DOOR_X + 1, 4.5, DOOR_Z); ferry.add(deckDoorLight);
function beaconFlash(t, on = 1) { const f = on * (Math.sin(t * 7) > 0.2 ? 1 : 0.15); beaconM.color.setRGB(f, f * 0.42, 0); beaconLight.intensity = 14 * f; }
function placeFerry(x = 0, z = 0, roll = 0, pitch = 0, bob = 0) { ferry.visible = true; ferry.position.set(x, bob, z); ferry.rotation.set(roll, 0, pitch); }

// the dock (dusk scene) and the rocks (crash, dawn)
const dock = new THREE.Group(); scene.add(dock);
const dockLamps = [];
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); dock.add(b); return b; };
  const conc = mat(0xa39e93); add(46, 3.4, 8, 0, -0.3, -10.5, conc); add(46, 0.1, 0.3, 0, 1.42, -6.6, mat(0xffd43b));
  for (let x = -18; x <= 18; x += 6) { add(0.5, 0.6, 0.5, x, 1.7, -7.2, darkM); }
  [-14, -2, 10].forEach(x => { add(0.18, 4, 0.18, x, 3.4, -13, darkM); const l = add(0.6, 0.3, 0.6, x, 5.4, -13, new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); l.castShadow = false;
    const pl = new THREE.PointLight(0xffc880, 0, 14, 1.4); pl.position.set(x, 5.2, -12.5); dock.add(pl); dockLamps.push(pl); });
  const plank = add(1.6, 0.12, 3.3, 3, 2.2, -5.35, mat(0x868e96)); plank.rotation.x = Math.atan2(1.65, 3.0);
  [-1, 1].forEach(s => { const r = add(0.06, 0.06, 3.4, 3 + s * 0.75, 3.0, -5.35, steel); r.rotation.x = plank.rotation.x; }); }
const GANG = { a: new THREE.Vector3(3, 1.42, -7.0), b: new THREE.Vector3(3, 3.1, -3.8) };
const rocks = new THREE.Group(); scene.add(rocks);
{ const r = rnd(9); const rm = [mat(0x3a3f44), mat(0x4a5056), mat(0x2f3439)];
  for (let i = 0; i < 26; i++) { const s = 1.5 + r() * 3.5; const b = box(s * (0.8 + r() * 0.6), s * (0.6 + r() * 0.8), s * (0.8 + r() * 0.6), rm[i % 3]); b.position.set(18 + r() * 16, -0.8 + r() * 1.6, -9 + r() * 18); b.rotation.set(r() * 0.5, r() * 3, r() * 0.5); rocks.add(b); } }

// fog wisps (big pale boxes drifting at the waterline)
const wisps = new THREE.Group(); scene.add(wisps);
{ const r = rnd(13); const wm = new THREE.MeshBasicMaterial({ color: 0xb8c4d0, transparent: true, opacity: 0.12, depthWrite: false });
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(10 + r() * 14, 1.5 + r() * 2.5, 6 + r() * 8), wm); b.userData.p = [r() * 140 - 70, 0.5 + r() * 6, r() * 140 - 70, r()]; wisps.add(b); } }
function setWisps(t, on = 1) { wisps.visible = on > 0; wisps.children.forEach(b => { const [x, y, z, s] = b.userData.p; b.position.set(((x + t * (1.2 + s)) % 140 + 140) % 140 - 70, y, z); }); }

// =====================================================================
// THE RESCUE BOAT (dawn)
// =====================================================================
const RB = new THREE.Vector3(-40, 0, 46);
const rboat = new THREE.Group(); rboat.position.copy(RB); scene.add(rboat);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); rboat.add(b); return b; };
  const hull = mat(0xf76707), white = mat(0xf8f9fa); add(12, 2.0, 4.4, 0, 0.2, 0, hull); add(12.04, 0.3, 4.44, 0, 1.05, 0, white);
  const bw = add(3.2, 2.0, 3.2, 6.2, 0.2, 0, hull); bw.rotation.y = Math.PI / 4; bw.scale.z = 0.7;
  add(11.6, 0.1, 4.2, 0, 1.25, 0, mat(0x6c757d));
  add(3.4, 2.4, 3.2, -3.6, 2.5, 0, white); add(3.44, 0.6, 2.9, -3.6, 3.0, 0, mat(0x1b263b));
  add(0.2, 2.5, 0.2, -3.6, 4.9, 0, darkM); const lt = add(0.3, 0.3, 0.3, -3.6, 6.2, 0, new THREE.MeshBasicMaterial({ color: 0x74c0fc })); lt.castShadow = false;
  [-1, 1].forEach(s => { add(7.5, 0.4, 0.6, 1.8, 1.5, s * 1.65, mat(0x495057)); for (let x = -1.8; x <= 5.4; x += 1.2) add(0.08, 0.8, 0.08, x, 1.65, s * 2.15, steel); add(7.4, 0.08, 0.08, 1.8, 2.05, s * 2.15, steel); }); }
// the empty lifeboat bobbing alongside
const lboat2 = new THREE.Group(); scene.add(lboat2);
{ const m = mat(0xff7b1c); const b1 = box(5, 0.9, 1.9, m); b1.position.y = 0.2; lboat2.add(b1); const c = box(1.4, 0.8, 1.9, mat(0xf1f3f5)); c.position.set(-1.9, 1.0, 0); lboat2.add(c); }

// =====================================================================
// THE INTERIOR: cabin 12, the hallway, the stairway (in a group that lists to one side)
// =====================================================================
const INT = new THREE.Vector3(600, 0, 0);
const tiltG = new THREE.Group(); tiltG.position.copy(INT); scene.add(tiltG);
const CAB = { x0: -2.2, x1: 2.2, z0: -2.2, z1: 2.2, h: 3.0 };
const HALL = { x0: -3.5, x1: 11.0, z0: 2.2, z1: 4.2 }; const HZ = 3.2;
const DOOR = { x0: 0.35, x1: 1.3, h: 2.35 };
const SX0 = HALL.x1, SX1 = 14.3, SH = 6.0;      // stairwell: landing (the bottom stair, top 0.8) + 6 steps up to 3.2
const wallM = mat(0xd8d2c2), wallM2 = mat(0xc9c2ae), floorM = mat(0x5c6168), ceilM = mat(0xb9b4a6), bunkM = mat(0x495a6b), sheetM = mat(0xe9ecef), pipeM = mat(0x8a8f96, { metalness: 0.5 });
const plateTex = canvasTex(64, 48);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); tiltG.add(b); return b; };
  const C = CAB, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2, cw = C.x1 - C.x0, cd = C.z1 - C.z0;
  add(cw + 0.2, 0.2, cd + 0.2, cx, -0.1, cz, floorM); add(cw + 0.2, 0.2, cd + 0.2, cx, C.h + 0.1, cz, ceilM);
  add(0.2, C.h, cd, C.x0 - 0.1, C.h / 2, cz, wallM); add(cw, C.h, 0.2, cx, C.h / 2, C.z0 - 0.1, wallM2);
  // +x wall with a porthole (opening 0.56, brass ring)
  const PZ = -0.8, PY = 1.7, PR = 0.28;
  add(0.2, PY - PR, cd, C.x1 + 0.1, (PY - PR) / 2, cz, wallM); add(0.2, C.h - PY - PR, cd, C.x1 + 0.1, (C.h + PY + PR) / 2, cz, wallM);
  add(0.2, 2 * PR, PZ - PR - C.z0, C.x1 + 0.1, PY, (C.z0 + PZ - PR) / 2, wallM); add(0.2, 2 * PR, C.z1 - PZ - PR, C.x1 + 0.1, PY, (C.z1 + PZ + PR) / 2, wallM);
  const brass = mat(0xb08d57, { metalness: 0.6, roughness: 0.3 });
  [[0, PR + 0.04, 0.68, 0.08], [0, -PR - 0.04, 0.68, 0.08], [PR + 0.04, 0, 0.08, 0.68], [-PR - 0.04, 0, 0.08, 0.68]].forEach(([dz, dy, w, h]) => add(0.24, h, w, C.x1 - 0.02, PY + dy, PZ + dz, brass));
  // +z wall (shared with the hallway) with the door opening
  add(DOOR.x0 - C.x0, C.h, 0.2, (C.x0 + DOOR.x0) / 2, C.h / 2, C.z1 + 0.1, wallM2); add(C.x1 - DOOR.x1, C.h, 0.2, (DOOR.x1 + C.x1) / 2, C.h / 2, C.z1 + 0.1, wallM2);
  add(DOOR.x1 - DOOR.x0, C.h - DOOR.h, 0.2, (DOOR.x0 + DOOR.x1) / 2, (C.h + DOOR.h) / 2, C.z1 + 0.1, wallM2);
  // the bunk along the -x wall (top 0.54), the upper bunk, a locker, a small shelf
  add(1.0, 0.4, 2.5, C.x0 + 0.5, 0.2, -0.65, bunkM); add(0.96, 0.14, 2.46, C.x0 + 0.5, 0.47, -0.65, sheetM); add(0.55, 0.12, 0.36, C.x0 + 0.5, 0.6, -1.65, sheetM);
  add(1.0, 0.08, 2.5, C.x0 + 0.5, 2.0, -0.65, bunkM); add(0.06, 2.0, 0.06, C.x0 + 0.97, 1.0, 0.58, steel); add(0.06, 2.0, 0.06, C.x0 + 0.97, 1.0, -1.88, steel);
  add(0.7, 1.4, 0.55, C.x1 - 0.4, 0.7, C.z0 + 0.35, mat(0x7d8a96)); add(0.9, 0.06, 0.3, C.x1 - 0.6, 2.0, C.z1 - 0.2, mat(0x8a6a4a));
  // hallway
  const H_ = HALL, hx = (H_.x0 + H_.x1) / 2, hw = H_.x1 - H_.x0, hd = H_.z1 - H_.z0;
  add(hw, 0.2, hd, hx, -0.1, HZ, floorM); add(hw, 0.2, hd, hx, C.h + 0.1, HZ, ceilM);
  add(hw, C.h, 0.2, hx, C.h / 2, H_.z1 + 0.1, wallM); add(0.2, C.h, hd, H_.x0 - 0.1, C.h / 2, HZ, wallM2);
  add(H_.x1 - C.x1, C.h, 0.2, (C.x1 + H_.x1) / 2, C.h / 2, H_.z0 - 0.1, wallM2); add(C.x0 - H_.x0, C.h, 0.2, (H_.x0 + C.x0) / 2, C.h / 2, H_.z0 - 0.1, wallM2);
  [4.2, 7.6].forEach(x => add(0.95, 2.3, 0.06, x, 1.15, H_.z0 + 0.03, mat(0x8c9aa8)));
  [5.9, 9.3].forEach(x => add(0.95, 2.3, 0.06, x, 1.15, H_.z1 - 0.03, mat(0x8c9aa8)));
  add(hw, 0.06, 0.06, hx, 1.05, H_.z1 - 0.06, steel);
  // stairwell beyond the hallway: taller; the landing (bottom stair) then 6 steps up to the deck door
  add(SX1 - SX0, 0.2, hd, (SX0 + SX1) / 2, -0.1, HZ, floorM); add(SX1 - SX0, 0.2, hd, (SX0 + SX1) / 2, SH + 0.1, HZ, ceilM);
  add(SX1 - SX0, SH, 0.2, (SX0 + SX1) / 2, SH / 2, H_.z0 - 0.1, wallM2); add(SX1 - SX0, SH, 0.2, (SX0 + SX1) / 2, SH / 2, H_.z1 + 0.1, wallM);
  add(0.2, SH - C.h, hd, SX0 - 0.1, (SH + C.h) / 2, HZ, ceilM);
  add(0.2, 3.2, hd, SX1 + 0.1, 1.6, HZ, wallM2); add(0.2, SH - 5.2, hd, SX1 + 0.1, (SH + 5.2) / 2, HZ, wallM2);
  add(0.6, 0.8, hd - 0.1, SX0 + 0.3, 0.4, HZ, mat(0x737b87));
  for (let i = 1; i <= 6; i++) add(0.45, 0.8 + 0.4 * i, hd - 0.1, SX0 + 0.6 + (i - 1) * 0.45 + 0.225, (0.8 + 0.4 * i) / 2, HZ, mat(i % 2 ? 0x6b7280 : 0x737b87));
  const rail = add(3.4, 0.06, 0.06, SX0 + 2.0, 2.2, H_.z1 - 0.1, steel); rail.rotation.z = Math.atan2(2.4, 2.7);
}
const stairY = x => { const d = x - SX0; if (d < 0) return 0; if (d < 0.6) return 0.8; return Math.min(3.2, 0.8 + 0.4 * Math.ceil((d - 0.6) / 0.45 + 1e-6)); };
const BOYX = SX0 + 0.32;
// the deck door at the top of the stairs: grey-blue foggy light
const topDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshBasicMaterial({ color: 0x8ea3b8 })); topDoor.position.set(SX1 + 0.05, 4.2, HZ); topDoor.rotation.y = -Math.PI / 2; tiltG.add(topDoor);
const topLight = new THREE.PointLight(0xb8cde0, 0, 9, 1.2); topLight.position.set(SX1 - 1.0, 4.4, HZ); tiltG.add(topLight);
// the door of cabin 12 (hinged at x0, flush with the cabin side of the wall, opens into the hallway)
const doorG = new THREE.Group(); doorG.position.set(DOOR.x0, 0, CAB.z1 + 0.06); tiltG.add(doorG);
const handle = new THREE.Group();
{ const d = box(DOOR.x1 - DOOR.x0 - 0.02, DOOR.h - 0.04, 0.08, mat(0x8c9aa8)); d.position.set((DOOR.x1 - DOOR.x0) / 2, DOOR.h / 2 + 0.02, 0); doorG.add(d);
  [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.19), new THREE.MeshStandardMaterial({ map: plateTex })); p.position.set((DOOR.x1 - DOOR.x0) / 2, 1.85, s * 0.045); if (s < 0) p.rotation.y = Math.PI; doorG.add(p); });
  handle.position.set(DOOR.x1 - DOOR.x0 - 0.14, 1.0, -0.07); doorG.add(handle);
  const hb = box(0.08, 0.08, 0.06, steel); handle.add(hb); const lv = box(0.32, 0.07, 0.07, new THREE.MeshStandardMaterial({ color: 0xf1f3f5, emissive: 0x555a60, metalness: 0.5, roughness: 0.3 })); lv.position.set(-0.13, 0, -0.05); handle.add(lv);
  const hb2 = box(0.22, 0.05, 0.05, mat(0xd0d6dc, { metalness: 0.7 })); hb2.position.set(DOOR.x1 - DOOR.x0 - 0.23, 1.0, 0.09); doorG.add(hb2); }
// the frame (the latch side gets bent by the crash)
const jamb = box(0.1, DOOR.h, 0.26, mat(0x6c757d)); jamb.position.set(DOOR.x1 + 0.03, DOOR.h / 2, CAB.z1 + 0.1); tiltG.add(jamb);
const jamb2 = box(0.1, DOOR.h, 0.26, mat(0x6c757d)); jamb2.position.set(DOOR.x0 - 0.03, DOOR.h / 2, CAB.z1 + 0.1); tiltG.add(jamb2);
// porthole: the fog outside it
const fogTex = canvasTex(128, 128); fogTex.magFilter = THREE.LinearFilter;
const fogPane = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: fogTex })); fogPane.position.set(CAB.x1 + 0.22, 1.7, -0.8); fogPane.rotation.y = -Math.PI / 2; tiltG.add(fogPane);
const FOGB = []; { const r = rnd(41); for (let i = 0; i < 14; i++) FOGB.push([r() * 160, r() * 128, 24 + r() * 40, r()]); }
function drawFog(t, k = 1, night = 1) { const { x } = fogTex.userData; x.fillStyle = night ? '#323c48' : '#9aa6b2'; x.fillRect(0, 0, 128, 128);
  FOGB.forEach(([px, py, r, s]) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(190,200,212,${0.6 * k})`); g.addColorStop(1, 'rgba(190,200,212,0)'); x.save(); x.translate(((px - t * (14 + s * 10)) % 180 + 180) % 180 - 30, py); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); });
  fogTex.needsUpdate = true; }
// pipe along the hallway ceiling, the burst and its spray
const PIPE = { x: 5.0, y: CAB.h - 0.2, z: HALL.z1 - 0.3 };
{ const p = box(HALL.x1 - HALL.x0, 0.14, 0.14, pipeM); p.position.set((HALL.x0 + HALL.x1) / 2, PIPE.y, PIPE.z); tiltG.add(p); }
const pipeSpray = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.14, 0.035), new THREE.MeshBasicMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.9 }), 110); pipeSpray.castShadow = false; tiltG.add(pipeSpray);
function pipeBurst(k, t) { pipeSpray.visible = k > 0; if (k <= 0) return; const o = new THREE.Object3D(); const r = rnd(4);
  for (let i = 0; i < 110; i++) { const ph = (t * 1.6 + r()) % 1; const a = r() * 6.28, sp = 0.4 + r() * 0.8; o.position.set(PIPE.x + Math.cos(a) * sp * ph, PIPE.y - ph * ph * 2.4, PIPE.z - 0.1 + Math.sin(a) * sp * ph * 0.5 - 0.4 * ph);
    o.rotation.set(0, 0, 0); o.scale.setScalar(i < 110 * k ? 1 : 0); o.updateMatrix(); pipeSpray.setMatrixAt(i, o.matrix); } pipeSpray.instanceMatrix.needsUpdate = true; }
// water gushing in under the cabin door (small white spray, a foam fan on the surface)
const gush = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.9 }), 160); gush.castShadow = false; tiltG.add(gush);
const foamM = new THREE.MeshBasicMaterial({ color: 0xcfe3ec, transparent: true, opacity: 0.55, depthWrite: false });
const foam = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), foamM); foam.rotation.x = -Math.PI / 2; tiltG.add(foam);
function gushSet(k, t, level) { gush.visible = foam.visible = k > 0; if (k <= 0) return; const o = new THREE.Object3D(); const r = rnd(8);
  const y0 = level + CAB.z1 * Math.sin(TILT);   // the water surface at the door, in set coordinates
  foam.position.set((DOOR.x0 + DOOR.x1) / 2, y0 + 0.01, CAB.z1 - 0.5); foamM.opacity = 0.35 + 0.15 * Math.sin(t * 9);
  for (let i = 0; i < 160; i++) { const ph = (t * 2.6 + r()) % 1; const x = DOOR.x0 + 0.05 + r() * (DOOR.x1 - DOOR.x0 - 0.1);
    o.position.set(x + (r() - 0.5) * ph * 0.5, Math.max(y0, 0.04) + Math.sin(ph * Math.PI) * 0.1, CAB.z1 - 0.02 - ph * (0.4 + r() * 0.7)); o.scale.setScalar(i < 160 * k ? 0.5 + r() * 0.8 : 0); o.updateMatrix(); gush.setMatrixAt(i, o.matrix); } gush.instanceMatrix.needsUpdate = true; }
// flood water: kept level in the world while the set lists
const waterG = new THREE.Group(); tiltG.add(waterG);
const floodM = new THREE.MeshStandardMaterial({ color: 0x2d6470, emissive: 0x0b2a30, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8 });
const floodCab = box(CAB.x1 - CAB.x0 - 0.04, 1, CAB.z1 - CAB.z0 - 0.04, floodM), floodHall = box(HALL.x1 - HALL.x0 + 0.56, 1, HALL.z1 - HALL.z0 - 0.04, floodM);
floodCab.castShadow = floodHall.castShadow = false; waterG.add(floodCab); waterG.add(floodHall);
let TILT = 0;
function setTilt(a) { TILT = a; tiltG.rotation.set(a, 0, 0); waterG.rotation.set(-a, 0, 0); }
function setFlood(depth, hallDepth = depth) { // water depth at the cabin centre and at the hallway centre line
  const level = depth, hl = hallDepth - HZ * Math.sin(TILT);
  floodCab.visible = depth > 0.01; floodCab.scale.y = level + 0.8; floodCab.position.set(0, (level - 0.8) / 2, 0);
  floodHall.visible = hallDepth > 0.01; floodHall.scale.y = hl + 1.2; floodHall.position.set((HALL.x0 + HALL.x1 + 0.56) / 2, (hl - 1.2) / 2, HZ); }
// lights inside: red emergency lights plus a cool fill so the set reads
const redL = new THREE.PointLight(0xff3018, 0, 9, 1.3); redL.position.set(0.8, CAB.h - 0.2, 1.6); tiltG.add(redL);
const redL2 = new THREE.PointLight(0xff3018, 0, 9, 1.3); redL2.position.set(3.0, CAB.h - 0.2, HZ); tiltG.add(redL2);
const redL3 = new THREE.PointLight(0xff3018, 0, 9, 1.3); redL3.position.set(9.0, CAB.h - 0.2, HZ); tiltG.add(redL3);
const coolL = new THREE.PointLight(0x8fb0d8, 0, 10, 1.1); coolL.position.set(-0.6, 2.4, -0.6); tiltG.add(coolL);
const coolL2 = new THREE.PointLight(0x8fb0d8, 0, 12, 1.1); coolL2.position.set(6.0, 2.5, HZ); tiltG.add(coolL2);
const warmL = new THREE.PointLight(0xffe2b0, 0, 9, 1.1); warmL.position.set(0, CAB.h - 0.3, 0); tiltG.add(warmL);
const lampM = new THREE.MeshBasicMaterial({ color: 0xfff1d0 }); { const l = box(0.7, 0.05, 0.35, lampM); l.position.set(0, CAB.h - 0.03, 0); tiltG.add(l); }
const redLampM = new THREE.MeshBasicMaterial({ color: 0xff3a20 });
[[0.8, CAB.z1 - 0.06], [3.0, HALL.z1 - 0.06], [9.0, HALL.z1 - 0.06]].forEach(([x, z]) => { const l = box(0.24, 0.13, 0.08, redLampM); l.position.set(x, CAB.h - 0.15, z); tiltG.add(l); });
function cabinLights(mode, t = 0) { // 'warm' | 'red' | 'off'
  warmL.intensity = mode === 'warm' ? 5 : 0; lampM.color.setScalar(mode === 'warm' ? 1 : 0.1);
  const r = mode === 'red' ? 3.4 + Math.sin(t * 3) * 0.5 : 0; redL.intensity = r; redL2.intensity = r; redL3.intensity = r;
  coolL.intensity = mode === 'red' ? 2.2 : (mode === 'off' ? 0.3 : 0); coolL2.intensity = mode === 'red' ? 2.4 : 0;
  redLampM.color.setRGB(mode === 'red' ? 1 : 0.15, mode === 'red' ? 0.23 : 0.05, mode === 'red' ? 0.12 : 0.05); }
// loose props: the life jacket under the bunk, the duffel bag
const ljLoose = new THREE.Group(); tiltG.add(ljLoose);
{ const a = box(0.62, 0.12, 0.5, mat(0xff4d1a)); ljLoose.add(a); const s = box(0.64, 0.03, 0.08, darkM); s.position.set(0, 0.07, 0.1); ljLoose.add(s); }
const duffel = box(0.75, 0.32, 0.32, mat(0x2b4a6f)); tiltG.add(duffel);

// =====================================================================
// LEO'S APARTMENT
// =====================================================================
const APT = new THREE.Vector3(-600, 0, 0);
const apt = new THREE.Group(); apt.position.copy(APT); scene.add(apt);
const winM = new THREE.MeshBasicMaterial({ color: 0xffd9a8 });
const coatChair = new THREE.Group();
{ const add = (w, h, d, x, y, z, m, p = apt) => { const b = box(w, h, d, m); b.position.set(x, y, z); p.add(b); return b; };
  add(9, 0.1, 8, 0, 0, 0, mat(0x9c7a54)); add(9, 3.2, 0.2, 0, 1.6, -3, mat(0xb7c4cf)); add(0.2, 3.2, 8, -3.5, 1.6, 0, mat(0xa9b7c3)); add(0.2, 3.2, 8, 3.5, 1.6, 0, mat(0xa9b7c3));
  const wn = add(1.8, 1.3, 0.05, 1.2, 1.8, -2.88, winM); wn.castShadow = false; add(1.9, 0.08, 0.1, 1.2, 1.8, -2.86, mat(0xf1f3f5)); add(0.08, 1.4, 0.1, 1.2, 1.8, -2.86, mat(0xf1f3f5));
  add(1.6, 0.08, 0.9, -1.6, 0.85, -2.2, mat(0x8a6a4a)); [[-2.3, -2.55], [-0.9, -2.55], [-2.3, -1.85], [-0.9, -1.85]].forEach(([x, z]) => add(0.07, 0.85, 0.07, x, 0.42, z, darkM));
  add(0.3, 0.5, 0.3, -2.1, 1.14, -2.4, mat(0xe9ecef)); add(2.2, 0.5, 1.2, 2.3, 0.25, 0.8, mat(0x5c7cfa)); add(1.0, 0.06, 0.6, -2.5, 1.9, -2.85, mat(0x2b3a55));
  // the chair with the grey coat over it
  coatChair.position.set(-0.4, 0, -1.2); apt.add(coatChair);
  add(0.6, 0.06, 0.6, 0, 0.5, 0, mat(0x6b4f35), coatChair); add(0.6, 0.7, 0.06, 0, 0.88, -0.28, mat(0x6b4f35), coatChair);
  [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]].forEach(([x, z]) => add(0.05, 0.5, 0.05, x, 0.25, z, darkM, coatChair));
  const cm = mat(0x6c757d); add(0.68, 0.6, 0.12, 0, 1.0, -0.33, cm, coatChair); add(0.66, 0.1, 0.4, 0, 1.28, -0.2, cm, coatChair); add(0.68, 0.7, 0.1, 0, 0.72, -0.36, cm, coatChair);
  add(0.18, 0.55, 0.14, 0.38, 0.9, -0.3, cm, coatChair); add(0.18, 0.55, 0.14, -0.38, 0.9, -0.3, cm, coatChair); }
const aptLight = new THREE.PointLight(0xfff1d6, 0, 12, 1.1); aptLight.position.set(0, 2.9, 0); apt.add(aptLight);
const winLight = new THREE.PointLight(0xffe0b0, 0, 9, 1.2); winLight.position.set(1.2, 1.8, -2.2); apt.add(winLight);

// =====================================================================
// CAST
// =====================================================================
const leo = makeLeo(); const LU = leo.userData;
const coatM = mat(0x6c757d, { roughness: 0.7 });
const coat = new THREE.Group(); LU.body.add(coat);
{ const inv = new THREE.MeshBasicMaterial({ visible: false });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(2.14, 2.06, 1.14), [coatM, coatM, coatM, coatM, inv, coatM]); shell.position.y = 3.0; shell.castShadow = true; coat.add(shell);
  [-0.68, 0.68].forEach(x => { const p = box(0.66, 2.06, 0.12, coatM); p.position.set(x, 3.0, 0.58); coat.add(p); });
  const collar = box(2.3, 0.3, 1.3, coatM); collar.position.y = 3.95; coat.add(collar);
  const skirt = box(2.16, 0.55, 1.16, coatM); skirt.position.y = 1.85; coat.add(skirt);
  [LU.armL, LU.armR].forEach(a => { const s = box(1.03, 1.16, 1.03, coatM); s.position.y = -0.56; a.add(s); s.userData.coat = true; }); }
function coatOn(v) { coat.visible = v; [LU.armL, LU.armR].forEach(a => a.children.forEach(c => { if (c.userData.coat) c.visible = v; })); }
const ljM = mat(0xff4d1a, { roughness: 0.6 }), strapM = mat(0x1a1a1a), buckleM = mat(0xadb5bd, { metalness: 0.6 });
const lifeJacket = new THREE.Group(); LU.body.add(lifeJacket);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); lifeJacket.add(b); return b; };
  add(0.95, 1.75, 0.42, -0.62, 3.05, 0.68, ljM); add(0.95, 1.75, 0.42, 0.62, 3.05, 0.68, ljM); add(2.3, 1.85, 0.36, 0, 3.1, -0.66, ljM);
  add(0.3, 1.7, 1.2, -1.12, 3.05, 0, ljM); add(0.3, 1.7, 1.2, 1.12, 3.05, 0, ljM); add(2.1, 0.45, 1.55, 0, 4.05, -0.12, ljM);
  [2.55, 3.25].forEach(y => { add(2.4, 0.14, 1.62, 0, y, 0, strapM); add(0.26, 0.2, 0.08, 0, y, 0.92, buckleM); });
  add(0.12, 1.4, 0.06, -0.62, 3.2, 0.9, mat(0xe9ecef)); add(0.12, 1.4, 0.06, 0.62, 3.2, 0.9, mat(0xe9ecef)); }
const blanketL = box(2.6, 2.4, 1.6, mat(0x8a8f96, { roughness: 1 })); blanketL.position.y = 3.1; LU.body.add(blanketL);
// the chin scar (Leo and the boy share it)
function addScar(p) { const s = box(0.3, 0.06, 0.03, mat(0xc77b6b)); s.position.set(0.2, 0.2, 0.66); s.rotation.z = 0.25; s.castShadow = false; p.userData.headG.add(s); return s; }
addScar(leo);
const held = {};
function holdable(person, name, obj, s = 2.78) { obj.scale.setScalar(s); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); person.userData.armR.add(p); held[name] = p; return p; }
const phoneScreenM = new THREE.MeshBasicMaterial({ color: 0x8fb8ff });
{ const ph = new THREE.Group(); const b = box(0.08, 0.012, 0.16, darkM); ph.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), phoneScreenM); s.rotation.x = -Math.PI / 2; s.position.y = 0.007; ph.add(s); holdable(leo, 'phone', ph); }
{ const tk = new THREE.Group(); const p = box(0.14, 0.006, 0.07, mat(0xe8dcb5)); tk.add(p); holdable(leo, 'ticket', tk); }
{ const lj = box(0.5, 0.12, 0.4, mat(0xff4d1a)); holdable(leo, 'lj', lj, 2.2); }
const torch = new THREE.SpotLight(0xf3f6ff, 0, 16, 0.5, 0.45, 1.1); scene.add(torch); scene.add(torch.target);
const phoneLight = new THREE.PointLight(0x9fc0ff, 0, 3, 1.4); scene.add(phoneLight);
// the boy: Leo's look, child-sized, barefoot, dry
const boy = makeLeo(); boy.scale.setScalar(0.36 * 0.6); { const u = boy.userData; [u.legL, u.legR].forEach(l => l.children[1].material = mat(0xf2c79b)); } addScar(boy);
const boyGlow = new THREE.PointLight(0xffd8b0, 0, 2.2, 1.5); boy.add(boyGlow); boyGlow.position.set(0, 4, 3);
// crew (Gus hauls Leo aboard) and the other crew in plain orange jackets
const gus = makeGus();
const crew = [0, 1].map(i => makePerson({ shirt: 0xff7a1a, pants: [0x343a40, 0x2b3a55][i], hair: [0x111111, 0x6b4423][i], skin: [0xd9a77c, 0x8d5a3b][i], hat: 0xffd43b, height: [1.03, 0.98][i] }));
const passengers = [
  makePerson({ coat: 0x8a8f96, hair: 0xadb5bd, skin: 0xf2c79b, height: 0.95 }), makePerson({ coat: 0x7d8590, hair: 0x2b1a10, skin: 0x8d5a3b }),
  makePerson({ coat: 0x969ca3, hair: 0xc4511f, skin: 0xe8b48a, height: 0.9 }), makePerson({ coat: 0x868e96, hair: 0x111111, skin: 0xd9a77c, height: 1.05 })];
const captain = makePerson({ coat: 0x1c2b4a, hair: 0xdee2e6, beard: 0xdee2e6, skin: 0xe8b48a, hat: 0xf8f9fa, hatBrim: 0.22, height: 1.05, width: 1.05 });
{ const cb = new THREE.Group(); const b = box(0.2, 0.012, 0.28, mat(0x8a6a4a)); cb.add(b); const p = box(0.18, 0.014, 0.24, mat(0xf8f9fa)); p.position.y = 0.006; cb.add(p); holdable(captain, 'clip', cb); }
const PEOPLE = [leo, boy, gus, ...crew, ...passengers, captain];

const ALL = [...PEOPLE, ferry, dock, rocks, wisps, rboat, lboat2, tiltG, apt];

// ---------- camera helpers ----------
const camT = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz + Math.cos(T_ * 53) * s); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
// camera in a group's coordinates; with roll, the camera tilts with the set (so the water looks slanted)
function camG(g, px, py, pz, tx, ty, tz, fov = 50, roll = true) { g.updateMatrixWorld(); _a.set(px, py, pz); g.localToWorld(_a); _b.set(tx, ty, tz); g.localToWorld(_b);
  if (roll) { _up.set(0, 1, 0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())); camera.up.copy(_up); } cam(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, fov); }
const camI = (...a) => camG(tiltG, ...a);
function camILerp(a, b, k) { camI(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 50, b[6] ?? 50, k)); }
const camF = (...a) => camG(ferry, ...a);
const camA = (...a) => camG(apt, ...a);
const camR = (...a) => camG(rboat, ...a);
const cs = i => (this_caps[i] ? this_caps[i].start : 0);
function put(c, parent, x, y, z, ry = 0) { parent.add(c); c.visible = true; c.position.set(x, y, z); c.rotation.set(0, ry, 0); }
const putI = (c, x, z, ry = 0, y = 0) => put(c, tiltG, x, y, z, ry);
const putF = (c, x, z, ry = 0, y = 3.1) => put(c, ferry, x, y, z, ry);
function leoLook(o = {}) { coatOn(o.coat ?? true); lifeJacket.visible = !!o.lj; blanketL.visible = !!o.blanket; }
function holdR(name, armR) { const h = held[name]; h.visible = true; h.rotation.x = -armR; }
const _w = new THREE.Vector3();
function torchI(hx, hy, hz, tx, ty, tz, k = 1) { tiltG.updateMatrixWorld(); _w.set(hx, hy, hz); tiltG.localToWorld(_w); torch.position.copy(_w); _w.set(tx, ty, tz); tiltG.localToWorld(_w); torch.target.position.copy(_w); torch.intensity = 16 * k; }
function phoneGlow(k) { leo.updateMatrixWorld(); held.phone.getWorldPosition(_w); phoneLight.position.copy(_w); phoneLight.position.y += 0.15; phoneLight.intensity = 0.8 * k; }
function interior(level, hall, tilt, lights, t) { tiltG.visible = true; setSky('inside'); fogR(30, 90); setTilt(tilt); setFlood(level, hall); cabinLights(lights, t); }
function sea(preset, b = preset, k = 0, near = 40, far = 300, rough = 1) { setSky(preset, b, k); fogR(near, far); water.visible = true; setWater(T_, 0, rough); }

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
function ruleCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.8)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const w = W * 0.9, h = VERT ? 260 : 165; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('RULE #7', W / 2, y - h * 0.3, fit('RULE #7', 60, w * 0.9), '#ffd43b', 'center', 0.12);
  if (VERT) { ['WEAR YOUR LIFE JACKET', 'BEFORE YOU NEED IT'].forEach((l, i) => strokeText(l, W / 2, y + 10 + i * 58, fit(l, 50, w * 0.92), '#fff', 'center', 0.12)); }
  else { ['WEAR YOUR LIFE JACKET', 'BEFORE YOU NEED IT'].forEach((l, i) => strokeText(l, W / 2, y + 2 + i * 44, fit(l, 40, w * 0.92), '#fff', 'center', 0.12)); }
  g2.restore(); }
// a small orange life-jacket icon (drawn, so it never depends on an emoji font)
function vestIcon(cx, cy, s) { g2.save(); g2.translate(cx, cy); g2.fillStyle = '#ff6b1a'; g2.strokeStyle = '#111'; g2.lineWidth = s * 0.08;
  g2.beginPath(); g2.moveTo(-s * 0.5, -s * 0.35); g2.lineTo(-s * 0.18, -s * 0.5); g2.lineTo(-s * 0.08, -s * 0.15); g2.lineTo(s * 0.08, -s * 0.15); g2.lineTo(s * 0.18, -s * 0.5); g2.lineTo(s * 0.5, -s * 0.35); g2.lineTo(s * 0.45, s * 0.5); g2.lineTo(-s * 0.45, s * 0.5); g2.closePath(); g2.fill(); g2.stroke();
  g2.fillStyle = '#111'; g2.fillRect(-s * 0.45, s * 0.05, s * 0.9, s * 0.09); g2.fillRect(-s * 0.45, s * 0.28, s * 0.9, s * 0.09); g2.restore(); }
// phone close-up (2D). mode: 'mom' | 'emoji' | 'nosignal'
function phoneCard(k, t, mode, t0 = 0) { if (k <= 0) return; const pw = VERT ? W * 0.62 : H * 0.48, ph = pw * 1.9, x = (W - pw) / 2, y = VERT ? H * 0.08 : (H - ph) / 2 + H * 0.05;
  g2.save(); g2.globalAlpha = k; g2.translate(0, (1 - k) * 60); g2.fillStyle = '#16181c'; g2.beginPath(); g2.roundRect(x, y, pw, ph, pw * 0.12); g2.fill();
  const sx = x + pw * 0.06, sy = y + pw * 0.08, sw = pw * 0.88, sh = ph - pw * 0.16; const gr = g2.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#1d3b6a'); gr.addColorStop(1, '#0b1a33'); g2.fillStyle = gr; g2.beginPath(); g2.roundRect(sx, sy, sw, sh, pw * 0.08); g2.fill();
  const u = sw / 100; const bars = mode === 'nosignal' ? 0 : 4;
  for (let i = 0; i < 4; i++) { g2.fillStyle = i < bars ? '#ffffff' : 'rgba(255,255,255,0.22)'; g2.fillRect(sx + 8 * u + i * 6 * u, sy + 12 * u - i * 2.2 * u, 4 * u, 4 * u + i * 2.2 * u); }
  if (mode === 'mom') { const pulse = 1 + Math.sin(t * 10) * 0.05; strokeText('MOM', sx + sw / 2, sy + sh * 0.26, 20 * u, '#fff', 'center', 0.08); strokeText('CALLING...', sx + sw / 2, sy + sh * 0.26 + 17 * u, 9 * u, '#a5d8ff', 'center', 0.08);
    g2.fillStyle = '#2f9e44'; g2.beginPath(); g2.arc(sx + sw / 2, sy + sh * 0.76, 11 * u * pulse, 0, 7); g2.fill(); }
  else if (mode === 'emoji') { strokeText('MOM', sx + sw / 2, sy + 24 * u, 11 * u, '#fff', 'center', 0.08);
    const n = Math.min(41, Math.floor(1 + Math.max(0, t - t0) * 14)); const cols = 5, cell = sw * 0.84 / cols, ox = sx + sw * 0.08 + cell / 2, oy = sy + 44 * u;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; const yy = oy + r * cell * 0.92; if (yy > sy + sh - cell * 0.5) break; vestIcon(ox + c * cell, yy, cell * 0.7); }
    g2.fillStyle = '#e03131'; g2.beginPath(); g2.arc(sx + sw - 10 * u, sy + 20 * u, 9 * u, 0, 7); g2.fill(); strokeText(String(n), sx + sw - 10 * u, sy + 20.5 * u, 9 * u, '#fff', 'center', 0.06); }
  else { strokeText('NO', sx + sw / 2, sy + sh * 0.36, 24 * u, '#ff6b6b', 'center', 0.08); strokeText('SIGNAL', sx + sw / 2, sy + sh * 0.36 + 22 * u, 20 * u, '#ff6b6b', 'center', 0.08);
    strokeText('CALL FAILED', sx + sw / 2, sy + sh * 0.7, fit('CALL FAILED', 10 * u, sw * 0.8), '#a5d8ff', 'center', 0.08); }
  g2.restore(); }
// paper close-ups (2D). mode: 'cabin' (the new ticket) | 'child' (the old one) | 'back' (crayon) | 'clip' (the passenger list)
function paperCard(k, t, mode) { if (k <= 0) return; g2.save(); g2.globalAlpha = k; const wide = mode !== 'clip';
  const pw = wide ? W * (VERT ? 0.86 : 0.56) : W * (VERT ? 0.8 : 0.42), ph = wide ? pw * 0.5 : pw * 1.25, x = (W - pw) / 2, y = (VERT ? H * 0.3 : H * 0.48) - ph / 2;
  g2.translate(W / 2, y + ph / 2); g2.rotate(mode === 'child' || mode === 'back' ? -0.04 : 0.02); g2.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); g2.translate(-W / 2, -(y + ph / 2));
  g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(x + 10, y + 12, pw, ph);
  const u = pw / 100;
  if (mode === 'clip') { g2.fillStyle = '#8a6a4a'; g2.beginPath(); g2.roundRect(x - 3 * u, y - 4 * u, pw + 6 * u, ph + 7 * u, 3 * u); g2.fill(); g2.fillStyle = '#f8f9fa'; g2.fillRect(x, y, pw, ph); g2.fillStyle = '#adb5bd'; g2.fillRect(x + pw * 0.35, y - 6 * u, pw * 0.3, 8 * u);
    g2.fillStyle = '#212529'; g2.font = `${7 * u}px "Lucky"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('PASSENGER LIST', x + pw / 2, y + 12 * u);
    const rows = [['CABIN 9', '1'], ['CABIN 10', '3'], ['CABIN 11', '2'], ['CABIN 12', '2 PASSENGERS'], ['CABIN 14', '1']];
    rows.forEach(([a, b], i) => { const yy = y + 26 * u + i * 14 * u; const hot = a === 'CABIN 12'; if (hot) { g2.fillStyle = 'rgba(255,212,59,0.55)'; g2.fillRect(x + 4 * u, yy - 6 * u, pw - 8 * u, 12 * u); }
      g2.fillStyle = hot ? '#c92a2a' : '#495057'; g2.font = `${(hot ? 7.5 : 6) * u}px "Lucky"`; g2.textAlign = 'left'; g2.fillText(a + ':', x + 7 * u, yy); g2.textAlign = 'right'; g2.fillText(b, x + pw - 7 * u, yy); });
    g2.fillStyle = '#c92a2a'; g2.font = `${6.5 * u}px "Lucky"`; g2.textAlign = 'left'; g2.fillText('1 ADULT, 1 CHILD (AGE 8)', x + 7 * u, y + 26 * u + 3 * 14 * u + 8.5 * u);
  } else if (mode === 'cabin') { g2.fillStyle = '#f4ecd6'; g2.fillRect(x, y, pw, ph); g2.fillStyle = '#1d3557'; g2.fillRect(x, y, pw, 12 * u);
    g2.fillStyle = '#fff'; g2.font = `${6.5 * u}px "Lucky"`; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.fillText('NIGHT FERRY  ·  ADMIT ONE', x + 5 * u, y + 6.5 * u);
    g2.setLineDash([2 * u, 2 * u]); g2.strokeStyle = '#868e96'; g2.lineWidth = 0.6 * u; g2.beginPath(); g2.moveTo(x + pw * 0.72, y + 14 * u); g2.lineTo(x + pw * 0.72, y + ph - 2 * u); g2.stroke(); g2.setLineDash([]);
    g2.fillStyle = '#495057'; g2.font = `${5 * u}px "Lucky"`; g2.fillText('ADULT  ·  BELOW DECK', x + 6 * u, y + 22 * u);
    g2.fillStyle = '#c92a2a'; g2.font = `${13 * u}px "Lucky"`; g2.fillText('CABIN 12', x + 6 * u, y + 36 * u);
    g2.fillStyle = '#212529'; g2.save(); g2.translate(x + pw * 0.86, y + ph * 0.58); g2.rotate(-Math.PI / 2); g2.font = `${6 * u}px "Lucky"`; g2.textAlign = 'center'; g2.fillText('NO. 0012', 0, 0); g2.restore();
  } else if (mode === 'child') { g2.fillStyle = '#d9c9a0'; g2.fillRect(x, y, pw, ph); g2.fillStyle = 'rgba(120,95,50,0.25)'; [[0.2, 0.3, 18], [0.7, 0.6, 22], [0.45, 0.85, 14]].forEach(([a, b, r]) => { g2.beginPath(); g2.arc(x + pw * a, y + ph * b, r * u, 0, 7); g2.fill(); });
    g2.fillStyle = '#6b5a3a'; g2.fillRect(x, y, pw, 11 * u); g2.fillStyle = '#efe4c8'; g2.font = `${6 * u}px "Lucky"`; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.fillText('FERRY TICKET', x + 5 * u, y + 6 * u);
    g2.fillStyle = '#7a3b2e'; g2.font = `${12 * u}px "Lucky"`; g2.fillText('CHILD', x + 6 * u, y + 22 * u);
    g2.fillStyle = '#5c4b30'; g2.font = `${6 * u}px "Lucky"`; g2.fillText('DATE: 06 · 14 · 2006', x + 6 * u, y + 34 * u); g2.fillText('TO:', x + 6 * u, y + 43 * u);
    g2.fillStyle = 'rgba(70,60,90,0.75)'; g2.beginPath(); g2.ellipse(x + 34 * u, y + 43 * u, 16 * u, 4.5 * u, 0.05, 0, 7); g2.fill(); g2.fillStyle = 'rgba(70,60,90,0.4)'; g2.beginPath(); g2.ellipse(x + 40 * u, y + 44 * u, 20 * u, 6 * u, -0.08, 0, 7); g2.fill();
    g2.fillStyle = '#5c4b30'; g2.fillText('ISLAND', x + 58 * u, y + 43 * u);
  } else { g2.fillStyle = '#d9c9a0'; g2.fillRect(x, y, pw, ph); g2.fillStyle = 'rgba(120,95,50,0.22)'; g2.beginPath(); g2.arc(x + pw * 0.3, y + ph * 0.7, 20 * u, 0, 7); g2.fill();
    const words = ['TAKE', 'ME', 'HOME']; g2.font = `${15 * u}px "Lucky"`; const tw = words.reduce((a, w) => a + g2.measureText(w).width, 0) + 10 * u; let xx = x + (pw - tw) / 2; g2.textAlign = 'left'; g2.textBaseline = 'middle';
    words.forEach((w, i) => { g2.save(); g2.translate(xx, y + ph * 0.5 + Math.sin(i * 2.1) * 3 * u); g2.rotate(Math.sin(i * 1.7) * 0.08); g2.font = `${15 * u}px "Lucky"`; g2.fillStyle = '#e8590c'; g2.globalAlpha = k * 0.9; g2.fillText(w, 0, 0); g2.restore(); g2.font = `${15 * u}px "Lucky"`; xx += g2.measureText(w).width + 5 * u; }); }
  g2.restore(); }

// =====================================================================
// SCENES
// =====================================================================
const S = {};
const LZ = CAB.z1 - 0.68, LX0 = 0.55;      // Leo braced at the door, facing it (+z), hands on the handle
const KNEE = 0.42, WAIST = 0.78;
const FACE = 1.67, CHIN = 1.52;             // Leo's face and chin height above his feet
function atDoor(t, rate = 9, amt = 0.12) { putI(leo, LX0, LZ, 0); const y = Math.sin(t * rate) * amt; pose(leo, { armL: -1.0 + y, armR: -1.05 + y, lean: -0.1 }); handle.rotation.z = y * 0.5; doorG.rotation.y = Math.sin(t * rate) * 0.004; }
// Leo with his back to the door (he has turned round), for face shots
function backToDoor(x = LX0 + 0.05, z = LZ + 0.1, ry = Math.PI - 0.25) { putI(leo, x, z, ry); }

S[1] = (t, D) => { // hook: knee-deep in cabin 12, red light, the jammed door; a small voice says his name
  const lvl = KNEE + t * 0.008; const turned = t > cs(2); const voice = t > cs(2) + 2.3;
  interior(lvl, lvl + 0.1, 0.07, 'red', t); gushSet(1, t, lvl); drawFog(t, 1); leoLook({ lj: true });
  if (!turned) { atDoor(t); face(leo, 'determined'); } else { backToDoor(); pose(leo, { armL: -0.3, armR: -0.3, headY: voice ? -0.75 * ease(prog(t, cs(2) + 2.3, cs(2) + 3.0)) : 0 }); face(leo, voice ? 'scared' : 'worried'); }
  if (t < 2.6) { const k = prog(t, 0, 2.6); camI(-0.9 + k * 0.2, 1.55, -0.7 + k * 0.2, 0.6, 0.65, CAB.z1 - 0.2, 50); }            // water gushing under the door around his legs
  else if (t < cs(1)) camI(-1.7, 2.4, -1.7, 0.7, 1.0, 1.9, 50);                                                         // the cabin: red, listing, flooding
  else if (t < cs(1) + 2.4) { const k = ease(prog(t, cs(1), cs(1) + 2.4)); camILerp([1.95, 1.4, 1.1, 1.12, 1.0, CAB.z1, 40], [1.75, 1.25, 1.45, 1.12, 1.0, CAB.z1, 30], k); }  // push in on the handle
  else if (t < cs(2)) camI(2.0, 2.8, -1.9, 0.5, 0.6, 1.5, 55);                                                           // high corner: the water spreading
  else if (t < D - 1.7) { const k = ease(prog(t, cs(2), D - 1.7)); camILerp([0.55, FACE + 0.05, 0.25, LX0 + 0.05, FACE, LZ + 0.1, 36], [0.68, FACE, 0.55, LX0 + 0.05, FACE, LZ + 0.1, 30], k); }  // his face as the voice speaks
  else { tiltG.visible = false; camera.up.set(0, 1, 0); sea('fnight', 'fnight', 0, 14, 120); placeFerry(0, 0, 0.12, -0.05, -0.6); setWisps(t); beaconFlash(t); deckLight.intensity = 5; rocks.visible = true;
    const k = ease(prog(t, D - 1.7, D)); cam(-26 + k * 3, 6, 24 - k * 3, 3, 3, 0, 40); }
  return () => { vignette(0.45); hud('NIGHT 1', t, 0.15, 70, TOPY - 10); hud('BELOW DECK', t, 0.5, 70, TOPY + (VERT ? 60 : 55), 48, '#ff8a3d');
    if (t > D - 1.7) { const k = ease(prog(t, D - 1.7, D - 1.4)); g2.save(); g2.globalAlpha = k; strokeText('SINKING', W / 2, H * 0.42, fit('SINKING', 150, W * 0.9) * (1.2 - 0.2 * k), '#ff6b6b', 'center', 0.14); g2.restore(); }
    else caption(this_caps, t); };
};

S[2] = (t, D) => { // how it started: the old ferry at dusk; Mom's call; cabin 12; forty-one life jackets
  const ferryDusk = () => { sea('fdusk', 'fdusk', 0, 70, 420, 0.6); placeFerry(0, 0, 0, 0, Math.sin(t * 0.8) * 0.05); dock.visible = true; dockLamps.forEach(l => l.intensity = 6); };
  const home = () => { setSky('room'); fogR(30, 80); apt.visible = true; aptLight.intensity = 3; winLight.intensity = 4; winM.color.set(0xffb27a); put(leo, apt, 0.4, 0, -1.0, 0.1); leoLook({ coat: false }); };
  if (t < cs(1)) { ferryDusk(); const k = ease(prog(t, 0, cs(1)));
    if (t < 2.2) cam(-30 + k * 3, 9, -32, 2, 4, 0, 40); else camLerp([-6, 2.8, -17, 4, 4, -3, 45], [0, 2.8, -15, 6, 3.5, -4, 45], prog(t, 2.2, cs(1))); }
  else if (t < cs(2) + 1.9) { home(); const ear = t > cs(1) + 1.2; pose(leo, { armR: ear ? -2.7 : -1.2, armRz: ear ? 0.55 : 0.2 }); holdR('phone', ear ? -2.7 : -1.2); face(leo, t > cs(2) ? 'scared' : 'neutral');
    if (t < cs(1) + 1.2) camA(1.8, 1.7, 1.6, 0.4, 1.3, -1.0, 45);
    else if (t < cs(2)) camA(1.1, FACE + 0.05, 0.4, 0.4, FACE - 0.05, -1.0, 38);
    else { const k = ease(prog(t, cs(2), cs(2) + 1.9)); camA(0.62, FACE, 0.3 - k * 0.12, 0.42, FACE, -1.0, 30); } }
  else if (t < cs(3)) { sea('fnight', 'fnight', 0, 14, 120); placeFerry(0, 0, 0, 0, Math.sin(t) * 0.05); setWisps(t); deckLight.intensity = 5; const k = prog(t, cs(2) + 1.9, cs(3)); cam(-26 + k * 2, 5, 24, 2, 3, 0, 38); }   // the night ferry, long ago
  else if (t < cs(4)) { home(); pose(leo, { armR: -2.7, armRz: 0.55, headX: 0.3 }); holdR('phone', -2.7); face(leo, 'worried'); camA(-0.5, FACE - 0.05, 0.6, 0.4, FACE - 0.1, -1.0, 34); }
  else if (t < cs(5)) { ferryDusk();
    if (t < cs(4) + 1.6) cam(-8, 3.5, -20, 3, 2.5, -6, 45);
    else { const k = prog(t, cs(4) + 1.6, cs(5)); const p = new THREE.Vector3().lerpVectors(GANG.a, GANG.b, clamp(k * 1.1)); put(leo, scene, p.x, p.y, p.z, 0); leoLook({ coat: true }); face(leo, 'determined'); pose(leo, { walk: t * 6, walkAmt: 0.7 });
      cam(p.x + 4.5, p.y + 1.6, p.z - 3.2, p.x, p.y + 1.0, p.z + 0.4, 45); } }
  else { interior(0, 0, 0, 'warm', t); drawFog(t, 0.3, 0); putI(leo, 0.2, 0.6, -Math.PI / 2 - 0.3); leoLook({ coat: true });
    const drop = t > cs(5) + 1.0; duffel.visible = true; duffel.position.set(drop ? CAB.x0 + 0.5 : -0.25, drop ? 0.7 : 1.0, drop ? 0.2 : 0.75); duffel.rotation.set(0, drop ? 0.3 : 0, 0);
    if (t < cs(5) + 1.9) { pose(leo, { armR: drop ? -0.4 : -1.0, armL: -0.3 }); face(leo, 'neutral'); camI(1.6, 1.8, -1.6, -0.9, 0.9, 0.6, 52); }
    else { pose(leo, { armR: -1.25, armRz: 0.25, headX: 0.35 }); holdR('phone', -1.25); face(leo, 'worried'); phoneGlow(1); camI(-1.3, 1.7, 1.5, 0.2, 1.3, 0.6, 42); } }
  return () => { vignette(0.3); if (t < cs(1)) { hud('DAY 1', t, 0.2, 70, TOPY - 10); hud('THE 7TH TIME', t, 0.6, W / 2, TOPY + 80, 56, '#ff6b6b', 'center'); }
    if (t > cs(1) && t < cs(1) + 1.2) phoneCard(ease(prog(t, cs(1), cs(1) + 0.25)), t, 'mom');
    if (t > cs(2) + 1.9 && t < cs(3)) { hud('AGE 8', t, cs(2) + 2.0, 70, TOPY - 10, 64, '#ffd43b'); hud('MISSING 1 HOUR', t, cs(2) + 2.3, W / 2, TOPY + 80, 56, '#ff6b6b', 'center'); }
    if (t > cs(4) && t < cs(4) + 1.6) paperCard(ease(prog(t, cs(4), cs(4) + 0.25)), t, 'cabin');
    if (t > cs(5) + 1.9) phoneCard(ease(prog(t, cs(5) + 1.9, cs(5) + 2.15)), t, 'emoji', cs(5) + 2.0);
    caption(this_caps, t); };
};

const BUNKX = CAB.x0 + 0.5;
S[3] = (t, D) => { // fog and the foghorn; the life jacket on; rule #7; the crash; the lights die; the door won't budge
  const crash = cs(3) + 1.5; const hit = t > crash; const kick = hit ? Math.exp(-(t - crash) * 1.5) : 0; const tilt = hit ? 0.05 * ease(prog(t, crash, crash + 2)) : 0;
  const dark = t > cs(4) && t < cs(4) + 0.7; const red = t > cs(4) + 0.7;
  if (t < cs(1) && t > 2.3) { sea('fnight', 'fnight', 0, 12, 100); placeFerry(0, 0, 0, 0, Math.sin(t * 0.9) * 0.05); setWisps(t * 2); deckLight.intensity = 5; const k = prog(t, 2.3, cs(1)); cam(28 - k * 4, 6, 24, 0, 4, 0, 40); }  // the ferry in fog
  else if (t > crash - 0.2 && t < crash + 0.9) { sea('fnight', 'fnight', 0, 12, 100); shake = kick * 0.25; placeFerry(-3 + ease(prog(t, crash - 0.2, crash)) * 3, 0, 0.05 * kick, -0.03 * kick, 0); rocks.visible = true; setWisps(t); deckLight.intensity = 5; cam(36, 5, 18, 16, 2, 0, 42); }  // the bow hits the rocks
  else { interior(hit ? 0.03 : 0, 0, tilt, dark ? 'off' : (red ? 'red' : 'warm'), t); drawFog(t, 1, 1); shake = kick * 0.05;
    if (t < 2.3) { putI(leo, BUNKX + 0.1, -0.3, Math.PI / 2, 0.2); pose(leo, { sit: true, armL: -0.5, armR: -0.5, headY: -0.5 }); leoLook({ coat: true }); face(leo, 'worried'); camI(0.3, 1.7, 0.6, CAB.x1 + 0.2, 1.65, -0.8, 42); }   // he watches the porthole
    else if (t < cs(1) + 1.5) { putI(leo, -0.85, -0.6, -Math.PI / 2, 0); pose(leo, { armL: -0.9, armR: -1.1, lean: 0.6 }); leoLook({ coat: true }); face(leo, 'determined'); ljLoose.visible = true;
      const pull = ease(prog(t, cs(1) + 0.4, cs(1) + 1.3)); ljLoose.position.set(BUNKX + pull * 0.6, 0.1 + pull * 0.45, -0.6); camI(0.9, 1.4, 0.9, -1.3, 0.5, -0.6, 50); }
    else if (t < cs(2)) { putI(leo, -0.3, -0.4, 0.3, 0); pose(leo, { armL: -0.7, armR: -0.7, armLz: 0.3, armRz: -0.3, headX: 0.45 }); leoLook({ coat: true, lj: true }); face(leo, 'determined');   // the buckles
      camI(-0.3 + 0.3, 2.15, -0.4 + 1.0, -0.3, 1.1, -0.4, 36); }
    else if (t < crash) { if (t < cs(3)) { putI(leo, BUNKX + 0.1, -0.4, Math.PI / 2, 0.2); pose(leo, { sit: true, armL: -0.4, armR: -0.4 }); leoLook({ lj: true }); face(leo, 'neutral');
        if (t < cs(2) + 2.1) camI(1.6, 1.5, 1.2, BUNKX + 0.3, 1.05, -0.4, 50); else camI(1.3, 1.25, -1.8, BUNKX + 0.2, 1.15, -0.3, 45); }
      else { putI(leo, BUNKX, 0.4, 0, 0.45); pose(leo, { lie: true }); leoLook({ lj: true }); face(leo, 'sleep'); camI(0.7, 2.1, 0.8, BUNKX, 0.6, -0.7, 50); } }
    else if (t < cs(4)) { const k = ease(prog(t, crash + 0.9, crash + 1.5)); putI(leo, lerp(BUNKX + 0.2, -0.6, k), 0.3, 0.4, 0.05); pose(leo, { lie: true }); leoLook({ lj: true }); face(leo, 'scared'); camI(1.4, 1.8, 1.4, -0.4, 0.2, -0.4, 52); }
    else { atDoor(t, 11, 0.15); leoLook({ lj: true }); face(leo, 'scared');
      if (t < cs(4) + 2.4) camI(-1.7, 2.4, -1.7, 0.7, 1.0, 1.9, 50); else camI(1.85, 1.3, 1.35, 1.12, 1.0, CAB.z1, 32); } }
  return () => { vignette(dark ? 1 : 0.4); if (dark) fade(0.92); if (t < 2.3) hud('MIDNIGHT', t, 0.15, 70, TOPY - 10); ruleCard(t, cs(2) + 0.1, cs(3) - 0.2); caption(this_caps, t); };
};

S[4] = (t, D) => { // stuck: the bent frame, fists on the door, no signal, three small knocks
  const lvl = 0.14 + t * 0.012; interior(lvl, lvl + 0.1, 0.06, 'red', t); gushSet(0.8, t, lvl); drawFog(t, 1);
  jamb.rotation.x = 0.16; jamb.position.z = CAB.z1 + 0.02;
  const kn = [cs(3) + 1.2, cs(3) + 1.65, cs(3) + 2.1]; const knock = kn.some(k => t > k && t < k + 0.12);
  leoLook({ lj: true });
  if (t < cs(1)) { atDoor(t, 10, 0.14); face(leo, 'determined');
    if (t < 2.2) camI(1.9, 1.6, 1.2, DOOR.x1 + 0.05, 1.3, CAB.z1 + 0.05, 32); else camI(2.0, 1.6, 0.6, LX0, 1.2, LZ + 0.3, 50); }
  else if (t < cs(2)) { if (t < cs(1) + 1.8) { putI(leo, LX0, LZ, 0); const bang = Math.abs(Math.sin(t * 7)); pose(leo, { armR: -1.3 - bang * 0.5, armL: -0.4 }); face(leo, 'scared'); camI(1.9, 1.45, 1.3, 1.0, 1.4, CAB.z1, 38); }
    else { backToDoor(); pose(leo, { armL: -0.3, armR: -0.4, headX: -0.25 }); face(leo, 'scared'); camI(0.6, FACE + 0.05, 0.4, LX0 + 0.05, FACE, LZ + 0.1, 34); } }
  else if (t < cs(3)) { backToDoor(-0.2, 1.2, Math.PI - 0.3); pose(leo, { armR: -1.25, armRz: 0.25, headX: 0.35 }); holdR('phone', -1.25); face(leo, 'worried'); phoneGlow(1);
    if (t < cs(2) + 1.8) camI(-0.6, 1.55, 0.2, -0.2, 1.4, 1.2, 40); else camI(0.3, 0.8, -0.3, 0.85, 0.25, CAB.z1, 40); }
  else { backToDoor(-0.2, 1.2, Math.PI - 0.3); pose(leo, { armL: -0.3, armR: -0.3, headY: t > kn[0] ? 0.6 : 0 }); face(leo, t > kn[0] ? 'scared' : 'worried'); doorG.rotation.y = knock ? 0.015 : 0;
    if (t < kn[2] + 1.0) camI(1.4, 0.75, 0.2, 0.85, 0.45, CAB.z1, 36); else { const k = ease(prog(t, kn[2] + 1.0, D)); camI(-0.55, FACE, 0.25 + k * 0.2, -0.2, FACE, 1.2, 32); } }
  return () => { vignette(0.5); if (t > cs(2) && t < cs(2) + 1.8) phoneCard(ease(prog(t, cs(2), cs(2) + 0.25)), t, 'nosignal'); if (t > cs(2) + 1.8 && t < cs(3)) hud('NO SIGNAL', t, cs(2) + 1.9, W / 2, TOPY - 10, 64, '#ff6b6b', 'center');
    caption(this_caps, t); };
};

S[5] = (t, D) => { // "Don't pull. Lift." The handle up, the door scrapes open, into the dark hallway; the pipe bursts
  const open = ease(prog(t, cs(1) + 0.5, cs(1) + 2.6)) * 0.45 + ease(prog(t, cs(2) + 0.4, cs(2) + 2.0)) * 0.4;
  const burst = cs(4) + 0.5; const tilt = 0.06 + (t > burst ? 0.03 * ease(prog(t, burst, burst + 1.5)) : 0); const kick = t > burst ? Math.exp(-(t - burst) * 1.6) : 0; shake = kick * 0.05;
  const inHall = t > cs(2) + 1.4;
  interior(inHall ? 0.55 : 0.5, WAIST, tilt, 'red', t); drawFog(t, 1); doorG.rotation.y = -open; jamb.rotation.x = 0.16; jamb.position.z = CAB.z1 + 0.02;
  handle.rotation.z = t > cs(1) ? 0.9 * ease(prog(t, cs(1), cs(1) + 0.5)) : 0; pipeBurst(t > burst ? 1 : 0, t);
  leoLook({ lj: true });
  if (t < cs(1)) { if (t < 1.6) { putI(leo, 0.25, 1.35, 0.35); pose(leo, { armL: -0.3, armR: -0.3 }); face(leo, 'scared'); camI(1.6, 1.0, 0.6, 0.85, 0.9, CAB.z1, 46); }
    else { putI(leo, 0.25, 1.35, 1.0); pose(leo, { armL: -0.3, armR: -0.3, headY: -0.6 }); face(leo, 'scared'); camI(1.45, FACE, 1.95, 0.25, FACE, 1.35, 34); } }
  else if (t < cs(2)) { putI(leo, LX0, LZ, 0); pose(leo, { armR: -1.05 + 0.3 * ease(prog(t, cs(1), cs(1) + 0.5)), armL: -0.4, lean: -0.05 }); face(leo, 'determined');
    if (t < cs(1) + 1.9) camI(1.85, 1.3, 1.35, 1.12, 1.0, CAB.z1, 30); else camI(-0.9, 1.6, 0.4, 0.85, 1.1, CAB.z1, 46); }
  else if (t < cs(3)) { const k = ease(prog(t, cs(2) + 0.4, cs(2) + 2.6)); putI(leo, lerp(LX0, 1.0, k), lerp(LZ, HZ - 0.2, k), lerp(0, Math.PI / 2, k)); pose(leo, { armL: -1.2, armR: 0.2, lean: 0.12, armLz: -0.3 }); face(leo, 'determined');
    if (t < cs(2) + 1.8) camI(2.6, 1.7, HALL.z1 - 0.3, 0.9, 1.2, CAB.z1 + 0.4, 50); else camI(-2.2, 1.6, HALL.z1 - 0.3, 0.9, 1.0, CAB.z1 + 0.5, 46); }
  else { const wade = prog(t, cs(3), D); const lx = lerp(1.3, 3.8, wade); const flinch = t > burst && t < burst + 1.2; putI(leo, lx, HZ - 0.1, Math.PI / 2 + (flinch ? -0.6 : 0)); face(leo, t > burst ? 'scared' : 'worried');
    pose(leo, { walk: t * 4, walkAmt: 0.35, armR: -1.3, armRz: 0.2, armL: flinch ? -2.4 : -0.6 }); holdR('phone', -1.3); torchI(lx + 0.4, 1.3, HZ - 0.1, lx + 6, 0.9, HZ, 1);
    if (t < cs(3) + 1.6) camI(10.0, 1.6, HZ, 2.0, 1.1, HZ, 46); else if (t < cs(4)) camI(lx - 1.6, 2.45, HZ + 0.8, lx + 2, 1.0, HZ - 0.3, 52);
    else if (t < burst + 1.8) camI(lx + 3.4, 1.5, HZ - 0.5, lx + 0.4, 1.5, HZ + 0.4, 52); else camI(lx - 1.2, 2.45, HZ - 0.8, lx + 3, 1.6, HZ + 0.5, 55); }
  return () => { vignette(0.5); caption(this_caps, t); };
};

S[6] = (t, D) => { // face to face at the bottom of the stairs
  interior(0.6, WAIST, 0.08, 'red', t); topLight.intensity = 3; leoLook({ lj: true });
  const BY = 0.8, BH = BY + FACE * 0.6; putI(boy, BOYX, HZ, -Math.PI / 2, BY); face(boy, 'neutral'); boyGlow.intensity = 0.4;
  const reach = t > cs(3) ? ease(prog(t, cs(3) + 0.3, cs(3) + 1.3)) : 0; pose(boy, { armR: -1.45 * reach });
  const LX = 6.6; putI(leo, LX, HZ, Math.PI / 2); pose(leo, { armR: -1.3, armRz: 0.2, armL: -0.3 }); holdR('phone', -1.3); face(leo, t > cs(2) ? 'worried' : 'scared'); torchI(LX + 0.4, 1.3, HZ, BOYX, 1.2, HZ, 0.45);
  if (t < 2.6) { const k = ease(prog(t, 0, 2.6)); camILerp([LX - 1.9, 2.25, HZ + 0.85, BOYX, 1.2, HZ, 46], [LX - 1.2, 2.2, HZ + 0.8, BOYX, 1.2, HZ, 36], k); }
  else if (t < cs(1)) { const k = ease(prog(t, 2.6, cs(1))); camI(BOYX - 2.7 + k * 0.4, 1.4, HZ - 0.5, BOYX, 1.25, HZ, 38); }
  else if (t < cs(1) + 1.9) camI(LX + 1.4, FACE, HZ + 0.15, LX, FACE, HZ, 34);
  else if (t < cs(2)) camI(BOYX - 1.7, 1.3, HZ + 0.4, BOYX, 1.25, HZ, 40);
  else if (t < cs(2) + 1.5) camI(BOYX - 0.75, BH - 0.06, HZ + 0.05, BOYX, BH - 0.09, HZ, 30);     // his face: Leo's face at eight, the scar
  else if (t < cs(3)) camI(LX + 0.95, CHIN + 0.08, HZ + 0.1, LX, CHIN + 0.05, HZ, 32);                    // Leo's own chin scar
  else if (t < cs(3) + 2.2) camI(BOYX - 1.9, 1.35, HZ - 0.7, BOYX - 0.45, 1.25, HZ, 34);             // the small hand reaching out
  else { const k = ease(prog(t, cs(3) + 2.2, D)); camI(lerp(LX - 1.3, LX - 0.9, k), 1.6, HZ + 0.6, BOYX - 0.6, 1.25, HZ - 0.1, 44); }
  return () => { vignette(0.55); caption(this_caps, t); };
};

S[7] = (t, D) => { // up the stairs; onto the deck in fog; Gus hauls him into the last lifeboat; his hand is empty
  if (t < cs(1)) { // the tilting stairs
    interior(0.6, WAIST, 0.09, 'red', t); topLight.intensity = 3; leoLook({ lj: true });
    const k = prog(t, 0.2, cs(1) + 0.2); const bx = BOYX + k * 3.0, lx = bx - 1.1;
    putI(boy, bx, HZ - 0.2, Math.PI / 2, stairY(bx)); pose(boy, { walk: t * 7, walkAmt: 0.6, armL: 1.1 }); boyGlow.intensity = 0.4;
    putI(leo, lx, HZ + 0.15, Math.PI / 2, stairY(lx)); pose(leo, { walk: t * 7, walkAmt: 0.6, armR: -1.3, armRz: 0.2 }); face(leo, 'determined');
    if (t < 2.2) camI(SX0 - 2.2, 1.0, HZ - 0.75, bx + 0.5, stairY(bx) + 1.2, HZ, 55); else camI(SX1 - 0.4, 4.9, HZ - 0.6, lx, stairY(lx) + 1.0, HZ, 55); }
  else { sea('fnight', 'fnight', 0, 10, 90, 1.2); placeFerry(0, 0, 0.09, -0.035, -0.5); setWisps(t); beaconFlash(t); deckLight.intensity = 7; deckDoorLight.intensity = 3;
    putF(crew[0], 9.0, 3.2, Math.PI / 2 + 0.2); putF(crew[1], 12.4, 3.0, -Math.PI / 2); face(crew[0], 'worried'); face(crew[1], 'determined');
    pose(crew[0], { armR: -2.6 + Math.sin(t * 6) * 0.3 }); pose(crew[1], { armL: -1.2, armR: -1.4 });
    put(passengers[0], ferry, LB.x - 1.0, LB.y - 0.35, LB.z - 0.2, 0.3); pose(passengers[0], { sit: true, armL: -0.6, armR: -0.6 });
    put(passengers[1], ferry, LB.x + 1.3, LB.y - 0.35, LB.z, -0.4); pose(passengers[1], { sit: true, armL: -0.6, armR: -0.6 });
    leoLook({ lj: true });
    if (t < cs(2)) { const k = prog(t, cs(1), cs(2)); const lx = DOOR_X + 0.6 + k * 3.0;
      putF(boy, lx + 0.9, DOOR_Z + 0.1, Math.PI / 2 + 0.2); pose(boy, { walk: t * 7, walkAmt: 0.6, armL: 1.2 }); boyGlow.intensity = 0.8;
      putF(leo, lx, DOOR_Z, Math.PI / 2); pose(leo, { walk: t * 7, walkAmt: 0.6, armR: -1.3 }); face(leo, 'scared');
      putF(gus, LB.x - 0.3, 3.3, 0.2); pose(gus, { armR: -2.5, armL: -1.0 }); face(gus, 'determined');
      if (t < cs(1) + 1.8) camF(DOOR_X + 5.5, 4.8, DOOR_Z - 1.6, DOOR_X + 0.8, 4.2, DOOR_Z, 46); else camF(22, 9, -9, 8, 3.5, 1.5, 42); }
    else if (t < cs(3)) { putF(gus, LB.x - 0.3, 3.3, 0.2); pose(gus, { armR: -1.6 + Math.sin(t * 5) * 0.4, armL: -1.6 }); face(gus, 'determined'); boy.visible = false;
      putF(leo, 9.6, 1.6, 0.7); pose(leo, { walk: t * 6, walkAmt: 0.5 }); face(leo, 'worried');
      if (t < cs(2) + 1.5) camF(13.8, 4.8, -1.8, LB.x, 3.6, LB.z - 0.4, 46); else camF(LB.x + 2, 9, LB.z + 7, LB.x, 3.6, 3.5, 44); }
    else if (t < cs(4)) { const k = ease(prog(t, cs(3) + 0.6, cs(3) + 2.4)); putF(gus, LB.x - 0.3, 3.3, Math.PI / 2 - 0.2 + k * 0.4); pose(gus, { armR: -1.6 - k * 0.8, armL: -1.4 - k * 0.6, lean: -0.1 }); face(gus, 'determined');
      putF(leo, lerp(9.8, LB.x + 0.2, k), lerp(2.6, LB.z, k), 0.1 + k * 0.3, lerp(3.1, LB.y, k) + Math.sin(k * Math.PI) * 0.8); pose(leo, { armL: -2.2, armR: -0.6, lean: 0.2 }); face(leo, 'scared');
      if (t < cs(3) + 1.8) camF(LB.x - 3.4, 4.6, 0.4, LB.x - 0.2, 4.2, 3.3, 44); else camF(LB.x + 3.2, 5.0, LB.z + 1.6, LB.x, 3.9, LB.z - 0.6, 46); }
    else { putF(gus, LB.x + 1.6, 3.4, 0.6); pose(gus, { armR: -0.6 }); face(gus, 'worried'); boy.visible = false;
      put(leo, ferry, LB.x + 0.3, LB.y, LB.z - 0.1, Math.PI); const reach = ease(prog(t, cs(4), cs(4) + 0.8)); pose(leo, { armR: -1.6 * reach, armL: -0.3 }); face(leo, t > cs(4) + 1.8 ? 'scared' : 'determined');
      if (t < cs(4) + 2.0) camF(LB.x + 0.6, 5.3, LB.z + 2.0, LB.x + 0.2, 4.3, 3.0, 44);
      else { const k = ease(prog(t, cs(4) + 2.0, D)); camF(LB.x - 0.9 + k * 0.1, 4.95, 3.2 + k * 0.15, LB.x - 0.1, 4.75, LB.z - 0.5, 38); } } }
  return () => { vignette(0.45); caption(this_caps, t); };
};

S[8] = (t, D) => { // dawn: the rescue boat; every passenger safe; the boy isn't there; the captain's list
  sea('fdawn', 'fdawn', 0, 40, 280, 0.5); placeFerry(0, 0, 0.2, -0.07, -1.2); rocks.visible = true; setWisps(t * 0.5); rboat.visible = true; rboat.position.y = Math.sin(t * 1.1) * 0.06; rboat.rotation.set(Math.sin(t * 0.9) * 0.015, 0.6, 0);
  lboat2.visible = true; lboat2.position.set(RB.x + 2.5, Math.sin(t * 1.3 + 1) * 0.08, RB.z + 4.2); lboat2.rotation.y = 0.6;
  const seats = [[-0.4, 1.4], [0.6, 1.4], [1.6, 1.4], [3.4, -1.4]];
  passengers.forEach((p, i) => { put(p, rboat, seats[i][0], 1.35, seats[i][1], seats[i][1] > 0 ? Math.PI : 0); pose(p, { sit: true, armL: -0.9, armR: -0.9 }); face(p, i === 1 ? 'happy' : 'neutral'); });
  const search = t > cs(1) && t < cs(2) + 1.8;
  put(leo, rboat, 2.6, 1.3, 0.2, search ? Math.PI - 0.3 + Math.sin((t - cs(1)) * 1.2) * 0.35 : -0.9); leoLook({ lj: true, blanket: true }); face(leo, t > cs(3) ? 'scared' : 'worried');
  const lookup = t > cs(2) + 1.8; put(captain, rboat, 4.3, 1.3, 0.2, -Math.PI / 2); pose(captain, { armR: lookup && t < cs(3) ? -0.8 : -1.3, armL: -0.9, headX: lookup ? 0 : 0.4 }); holdR('clip', lookup && t < cs(3) ? -0.8 : -1.3); face(captain, lookup ? 'worried' : 'neutral');
  const CH = 1.3 + FACE * 1.05, LH = 1.3 + FACE;
  if (t < 2.2) { const k = ease(prog(t, 0, 2.2)); cam(RB.x - 16 + k * 2, 5, RB.z + 12, RB.x + 2, 1.5, RB.z - 6, 45); }
  else if (t < cs(1)) camR(-6.5, 4, -5.5, 2, 1.8, 0.5, 44);
  else if (t < cs(1) + 1.8) { const k = ease(prog(t, cs(1), cs(1) + 1.8)); camR(3.6, LH, -0.6, lerp(-0.6, 1.8, k), 2.6, 1.4, 40); }    // Leo's view: face after face
  else if (t < cs(2)) camR(2.6 - 0.8, LH, 0.2 - 1.1, 2.6, LH, 0.2, 34);
  else if (t < cs(2) + 1.8) camR(2.4, 2.9, 1.3, 4.3, 2.6, 0.2, 40);
  else if (t < cs(3)) camR(3.35, CH, 0.5, 4.3, CH, 0.2, 30);
  else if (t < cs(3) + 2.5) camR(1.7, LH, 1.0, 2.6, LH, 0.2, 34);
  else { const k = ease(prog(t, cs(3) + 2.5, D)); camR(3.45 - k * 0.1, CH, 0.4, 4.3, CH, 0.2, 26); }
  return () => { vignette(0.3); hud('DAWN', t, 0.2, 70, TOPY - 10, 64, '#ffd43b'); if (t > 0.6 && t < cs(1) + 1.8) hud('ALL PASSENGERS SAFE', t, 0.7, W / 2, TOPY + 80, 54, '#69db7c', 'center');
    if (t > cs(3) && t < cs(3) + 2.5) paperCard(ease(prog(t, cs(3), cs(3) + 0.25)), t, 'clip');
    caption(this_caps, t); };
};

S[9] = (t, D) => { // home: the soggy ticket in his coat pocket; CHILD; an island; TAKE ME HOME; subscribe
  setSky('room'); fogR(30, 80); apt.visible = true; aptLight.intensity = 2.6; winLight.intensity = 5; winM.color.set(0xfff4d6); leoLook({ coat: false });
  const LP = [0.0, -0.3], RY = -0.4, fx = Math.sin(RY), fz = Math.cos(RY);
  const hasT = t > 1.6; put(leo, apt, LP[0], 0, LP[1], hasT ? RY : Math.PI - 0.3); pose(leo, { armR: hasT ? -1.25 : -0.9, armRz: hasT ? 0.25 : 0, headX: hasT ? 0.3 : 0.2 }); if (hasT) holdR('ticket', -1.25);
  face(leo, t > cs(3) ? 'scared' : (t > cs(1) ? 'worried' : 'neutral'));
  const faceCam = (d, fov, side = 0) => camA(LP[0] + fx * d + side, FACE, LP[1] + fz * d, LP[0], FACE - 0.03, LP[1], fov);
  if (t < 2.2) camA(2.4, 2.0, 2.0, -0.3, 1.0, -0.9, 46);
  else if (t < cs(1)) camA(1.4, 1.6, 0.9, -0.3, 1.0, -0.9, 40);
  else if (t < cs(2)) faceCam(1.0, 32, 0.25);
  else if (t < cs(2) + 1.7) camA(-1.5, 1.7, 0.7, LP[0], 1.5, LP[1], 42);
  else if (t < cs(4)) faceCam(0.85, 30);
  else { const k = ease(prog(t, cs(4), D)); faceCam(0.9 + k * 1.6, 30 + k * 10); }
  return () => { vignette(0.35);
    if (t > cs(1) && t < cs(2)) paperCard(ease(prog(t, cs(1), cs(1) + 0.25)), t, 'child');
    if (t > cs(2) + 1.7 && t < cs(3)) paperCard(ease(prog(t, cs(2) + 1.7, cs(2) + 1.95)), t, 'child');
    if (t > cs(3) && t < cs(4)) paperCard(ease(prog(t, cs(3), cs(3) + 0.25)), t, 'back');
    if (t > cs(4) + 0.3) { const k = ease(prog(t, cs(4) + 0.3, cs(4) + 0.6)); g2.save(); g2.translate(W / 2, H * 0.28); g2.scale(k, k); strokeText('THE 8TH TIME...', 0, -95, fit('THE 8TH TIME...', 70, W * 0.86), '#ffd43b', 'center');
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: DON'T LET GO — Leo in the flooded hallway, the boy's small hand reaching from the stairs
  interior(0.6, WAIST, 0.08, 'red', 1.0); topLight.intensity = 3; leoLook({ lj: true });
  putI(boy, BOYX, HZ, -Math.PI / 2, 0.8); pose(boy, { armR: -1.45 }); face(boy, 'neutral'); boyGlow.intensity = 0.5;
  const LX = BOYX - 1.9; putI(leo, LX, HZ + 0.55, -2.04); pose(leo, { armR: -1.2, armL: -0.3 }); face(leo, 'scared'); torchI(LX + 0.3, 1.3, HZ, BOYX, 1.2, HZ, 1.0);
  if (VERT) camI(LX - 2.4, 1.6, HZ - 0.6, LX + 1.0, 1.3, HZ + 0.1, 46); else camI(LX - 2.2, 1.6, HZ - 0.55, LX + 1.2, 1.25, HZ + 0.15, 44);
  return () => { vignette(0.45);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.3), H * (VERT ? 0.17 : 0.27)); g2.rotate(-0.05); strokeText("DON'T", 0, 0, VERT ? 130 : 150, '#fff', 'center', 0.14); strokeText('LET GO', 0, VERT ? 125 : 140, fit('LET GO', VERT ? 130 : 150, VERT ? W * 0.9 : W * 0.5), '#ff3b3b', 'center', 0.14); g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips: Leo waves from the rescue boat at dawn
  sea('fdawn', 'fdawn', 0, 40, 280, 0.5); placeFerry(0, 0, 0.2, -0.07, -1.2); rocks.visible = true; rboat.visible = true; rboat.rotation.set(0, 0.6, 0);
  put(leo, rboat, 2.6, 1.3, 0.2, Math.PI / 2); leoLook({ lj: true, blanket: false }); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  camR(6.6, 3.0, 1.4, 2.6, 2.6, 0.2, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};

let this_caps = [];
export let TIMING = [];
export async function init() {
  await document.fonts.load('40px "Lucky"');
  { const { x } = plateTex.userData; x.fillStyle = '#d4a017'; x.fillRect(0, 0, 64, 48); x.fillStyle = '#212529'; x.font = '34px "Lucky"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('12', 32, 26); plateTex.needsUpdate = true; }
  TIMING = await (await fetch(new URL('./timing.json', import.meta.url))).json();
  let acc = 0; TIMING.forEach(s => { s.t0 = acc; acc += s.duration; }); return acc;
}
const LIGHTS = [beaconLight, deckLight, deckDoorLight, redL, redL2, redL3, coolL, coolL2, warmL, topLight, torch, phoneLight, boyGlow, aptLight, winLight, ...dockLamps];
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.visible = false; });
  Object.values(held).forEach(h => h.visible = false); ljLoose.visible = false; duffel.visible = false; gush.visible = false; pipeSpray.visible = false;
  PEOPLE.forEach(c => { face(c, 'neutral'); scene.add(c); c.rotation.set(0, 0, 0); pose(c, {}); });
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0; camera.up.set(0, 1, 0);
  LIGHTS.forEach(l => l.intensity = 0); doorG.rotation.y = 0; handle.rotation.z = 0; jamb.rotation.set(0, 0, 0); jamb.position.z = CAB.z1 + 0.1; foam.visible = false; setTilt(0);
  beaconM.color.setRGB(0.3, 0.12, 0); rboat.position.copy(RB); rboat.rotation.set(0, 0, 0);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  LIGHTS.forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
