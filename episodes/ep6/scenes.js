import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setClouds, setRain,
  makeLeo, makePerson, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';
import { drawCaption } from '../../engine/captions.js';

// Episode 6: stuck all night in a cable car over a frozen gorge.
// World (1 unit ~ 1 m): the cable runs along +z, rising from the bottom station (ground y = 64, z < -46) across a gorge
// (frozen river at y = 0, -22 < z < 22) to the top station (ground y = 144, z > 46). The car hangs HANG below the cable.
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- light presets ----------
PRESETS.gnight = { top: 0x070c18, bot: 0x222c44, fog: 0x1b2336, sun: 0.35, sunC: 0x9fb4ff, hemi: 0.42, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.gdark = { top: 0x020409, bot: 0x0a0f1c, fog: 0x0a0f1c, sun: 0.08, sunC: 0x8fa8ff, hemi: 0.2, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.gdusk = { top: 0x2d3a5e, bot: 0xd99a7a, fog: 0xb08a86, sun: 1.3, sunC: 0xffb48a, hemi: 0.8, water: 0x000000, disc: 0xffb070, discY: 8 };
PRESETS.gstorm = { top: 0x1d232d, bot: 0x4a5462, fog: 0x434d5a, sun: 0.45, sunC: 0xb8c6d6, hemi: 0.55, water: 0x000000, disc: 0x000000, discY: -60 };
PRESETS.gdawn = { top: 0x6a86c8, bot: 0xffd0a8, fog: 0xe9cdbd, sun: 1.7, sunC: 0xffd2a0, hemi: 0.9, water: 0x000000, disc: 0xffe0a8, discY: 9 };
PRESETS.gday = { top: 0x3f8fe8, bot: 0xd6ecff, fog: 0xdbe9f5, sun: 2.0, sunC: 0xfff4e0, hemi: 0.95, water: 0x000000, disc: 0xfff3b0, discY: 60 };
PRESETS.groom = { top: 0x000000, bot: 0x000000, fog: 0x000000, sun: 0.0, sunC: 0x000000, hemi: 0.35, water: 0x000000, disc: 0x000000, discY: -60 };
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }

// ---------- cable ----------
const Z0 = -84, Y0 = 68, Z1 = 94, Y1 = 152, SLOPE = (Y1 - Y0) / (Z1 - Z0);
const cableY = z => Y0 + (z - Z0) * SLOPE;
const HANG = 3.35;                    // grip on the cable to the centre of the car body
const ZB = Z0 + (64 + 1.15 + HANG - Y0) / SLOPE;   // car standing at the bottom platform
const ZT = Z0 + (144 + 1.15 + HANG - Y0) / SLOPE;  // car standing at the top platform
const ZMID = 0;

// ---------- terrain (4-unit voxels) ----------
const VS = 4;
function hRaw(x, z) {
  let h; if (z <= -46) h = 64; else if (z < -24) h = lerp(64, 0, (z + 46) / 22); else if (z <= 22) h = 0; else if (z < 46) h = lerp(0, 144, (z - 22) / 24); else h = 144;
  const ledge = z <= -46 || z >= 46; h += Math.max(0, Math.abs(x) - 18) * (ledge ? 0.9 : 0.75);
  if (z < -104) h += (-104 - z) * 0.9; if (z > 122) h += (z - 122) * 0.9;
  const station = Math.abs(x) <= 18 && ((z <= -46 && z >= -104) || (z >= 46 && z <= 122));
  if (!station) h += Math.sin(x * 0.13 + z * 0.07) * 3 + Math.cos(z * 0.11 - x * 0.05) * 2.5;
  return h;
}
const colTop = (i, j) => Math.round(hRaw(i * VS, j * VS) / VS) * VS;
export function groundH(x, z) { return colTop(Math.round(x / VS), Math.round(z / VS)); }
const I0 = -25, I1 = 25, J0 = -35, J1 = 40;
const terrain = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), (I1 - I0 + 1) * (J1 - J0 + 1));
terrain.receiveShadow = true; terrain.castShadow = false; scene.add(terrain);
{ const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(21); let n = 0;
  for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) { const top = colTop(i, j);
    const nb = Math.min(colTop(i + 1, j), colTop(i - 1, j), colTop(i, j + 1), colTop(i, j - 1)); const bottom = Math.min(top - VS, nb - VS);
    o.position.set(i * VS, (top + bottom) / 2, j * VS); o.scale.set(VS, top - bottom, VS); o.updateMatrix(); terrain.setMatrixAt(n, o.matrix);
    const v = r(); if (top - nb > 6) col.setRGB(0.36 + v * 0.08, 0.38 + v * 0.08, 0.42 + v * 0.08); else if (top <= 0 && Math.abs(j * VS) <= 10) col.setRGB(0.68 + v * 0.05, 0.84 + v * 0.04, 0.93);
    else col.setRGB(0.88 + v * 0.06, 0.91 + v * 0.05, 0.95 + v * 0.04);
    terrain.setColorAt(n++, col); } }

// ---------- pines on the ledges ----------
const PINES = [];
{ const r = rnd(5); for (let k = 0; k < 900 && PINES.length < 170; k++) { const x = r() * 180 - 90, z = r() * 290 - 135;
    const ledge = z < -50 || z > 50; if (!ledge || Math.abs(x) < 9 || PINES.some(p => Math.hypot(p.x - x, p.z - z) < 5)) continue;
    if (Math.abs(x) < 16 && ((z > -96 && z < -66) || (z > 76 && z < 104))) continue; PINES.push({ x, z, s: 1.6 + r() * 1.0, i: k }); } }
const PARTS = [[0.5, 1.4, 0.7, 0x5c3d24]]; const NEEDLE = [0x1f4d33, 0x285c3c, 0x1b4430];
for (let k = 0; k < 3; k++) { const w = 2.6 - k * 0.75; PARTS.push([w, 1.1, 1.5 + k, 'n' + k]); PARTS.push([w * 0.8, 0.18, 2.1 + k, 0xf4f7fa]); }
const pines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff), PINES.length * PARTS.length); pines.castShadow = false; pines.receiveShadow = true; scene.add(pines);
{ const col = new THREE.Color(), o = new THREE.Object3D(); let n = 0;
  PINES.forEach(p => { const gy = groundH(p.x, p.z); PARTS.forEach(([w, h, y, c]) => { col.set(typeof c === 'string' ? NEEDLE[(p.i + +c[1]) % 3] : c); pines.setColorAt(n, col);
    o.position.set(p.x, gy + y * p.s, p.z); o.scale.set(w * p.s, h * p.s, w * p.s); o.updateMatrix(); pines.setMatrixAt(n++, o.matrix); }); }); }

// ---------- the cable ----------
const cableM = mat(0x2b2f33, { roughness: 0.5, metalness: 0.6 });
const cable = new THREE.Group(); scene.add(cable);
{ const L = Math.hypot(Z1 - Z0, Y1 - Y0); const c = box(0.16, 0.16, L, cableM); c.castShadow = false; c.position.set(0, (Y0 + Y1) / 2, (Z0 + Z1) / 2); c.rotation.x = -Math.atan(SLOPE); cable.add(c);
  const c2 = c.clone(); c2.position.x = 6; cable.add(c2); }

// ---------- stations ----------
const concrete = mat(0x9aa0a6), darkM = mat(0x212529), steel = mat(0x5f6b78, { metalness: 0.4, roughness: 0.5 }), roofM = mat(0x3d4652), snowM = mat(0xf4f7fa);
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, x: c.getContext('2d') }; return t; }
function station(z0, z1, gy, cz, backZ) { const g = new THREE.Group(); scene.add(g); const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); g.add(b); return b; };
  add(12, 0.3, Math.abs(z1 - z0), 2.5, gy + 0.15, (z0 + z1) / 2, concrete);
  [[-3.2, z0], [-3.2, z1], [8.2, z0], [8.2, z1]].forEach(([x, z]) => add(0.4, 7, 0.4, x, gy + 3.5, z, steel));
  add(12.4, 0.5, Math.abs(z1 - z0) + 1, 2.5, gy + 7.2, (z0 + z1) / 2, roofM); add(12.4, 0.3, Math.abs(z1 - z0) + 1, 2.5, gy + 7.6, (z0 + z1) / 2, snowM);
  // wheel housing at the back, where the cable turns
  add(9, 2.2, 3, 3, cableY(cz) + 0.2 + (gy === 64 ? 0 : 0), backZ, mat(0x495057));
  return g; }
const botSt = station(-92, -73, 64, ZB, -92), topSt = station(78, 97, 144, ZT, 97);
// the sheave wheel the cable rolls over at the bottom station (spins while the line runs)
const sheave = new THREE.Group(); sheave.position.set(0, cableY(-74) + 0.35, -74); botSt.add(sheave);
{ const w = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.25, 16), steel); w.rotation.z = Math.PI / 2; sheave.add(w);
  for (let k = 0; k < 4; k++) { const s = box(0.3, 1.7, 0.12, darkM); s.rotation.x = k * Math.PI / 4; sheave.add(s); }
  const arm = box(0.3, 6, 0.3, steel); arm.position.set(0.4, -3.2, 0); botSt.add(arm); arm.position.copy(sheave.position).add(new THREE.Vector3(0.45, -3.1, 0)); }
// the LAST CAR sign
const signTex = canvasTex(256, 96); { const x = signTex.userData.x; x.fillStyle = '#f1f3f5'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#212529'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 88); x.fillStyle = '#c92a2a'; x.font = '54px "Lucky"'; x.textAlign = 'center'; x.textBaseline = 'middle'; signTex.userData.draw = () => { x.fillStyle = '#f1f3f5'; x.fillRect(8, 8, 240, 80); x.fillStyle = '#c92a2a'; x.font = '54px "Lucky"'; x.fillText('LAST CAR', 128, 52); signTex.needsUpdate = true; }; }
const sign = new THREE.Group(); sign.position.set(-2.6, 64, -77); botSt.add(sign);
{ const p = box(0.12, 2.2, 0.12, steel); p.position.y = 1.1; sign.add(p); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshStandardMaterial({ map: signTex })); s.position.set(0, 2.3, 0.08); s.rotation.y = 0.5; sign.add(s); }
// top station: the switch room with a padlocked door and the breaker on its wall
const SW = { x: 9.5, z: 92 };
const shed = new THREE.Group(); shed.position.set(SW.x, 144, SW.z); topSt.add(shed);
const lever = new THREE.Group();
{ const add = (w, h, d, x, y, z, m, p = shed) => { const b = box(w, h, d, m); b.position.set(x, y, z); p.add(b); return b; };
  add(3.4, 3.0, 3.4, 0, 1.5, 0, mat(0x6b7480)); add(3.8, 0.3, 3.8, 0, 3.15, 0, roofM); add(3.8, 0.35, 3.8, 0, 3.45, 0, snowM);
  add(1.1, 2.1, 0.1, 0.6, 1.05, -1.72, mat(0x868e96)); // door
  add(0.12, 0.3, 0.06, 0.15, 1.1, -1.8, mat(0xd4a017)); add(0.06, 0.12, 0.08, 0.15, 1.3, -1.8, steel); // padlock + hasp
  add(0.7, 0.9, 0.2, -0.95, 1.4, -1.8, mat(0xc0c7cf)); add(0.55, 0.75, 0.05, -0.95, 1.4, -1.91, darkM); // breaker box, open
  lever.position.set(-0.95, 1.4, -1.95); shed.add(lever); add(0.08, 0.45, 0.08, 0, 0.2, 0, mat(0xe03131), lever); add(0.2, 0.1, 0.1, 0, 0.44, 0, mat(0x111111), lever);
  add(0.9, 0.12, 0.05, -0.95, 2.0, -1.95, mat(0xffd43b)); }
const padlock = shed.children[5];

// ---------- the cable car ----------
const carG = new THREE.Group(); scene.add(carG);          // at the grip, on the cable
const swing = new THREE.Group(); carG.add(swing);          // sways about the grip
const body = new THREE.Group(); body.position.y = -HANG; swing.add(body);
const CW = 1.3, CH = 1.15;                                 // half width/depth, half height
const redM = mat(0xc92a2a), trimM = mat(0xdee2e6), benchM = mat(0x5c6773), floorM = mat(0x343a40);
const glassM = new THREE.MeshStandardMaterial({ color: 0x9fc6e0, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false });
const WIN0 = -0.3, WIN1 = 0.92;                            // window band (local y)
const RW = 0.42;                                           // roof window half size
{ const add = (w, h, d, x, y, z, m, p = body) => { const b = box(w, h, d, m); b.position.set(x, y, z); p.add(b); return b; };
  add(2 * CW, 0.12, 2 * CW, 0, -CH + 0.06, 0, floorM);
  // walls: red below the windows, trim above, glass in the band
  [[0, CW, 2 * CW, 0.08], [0, -CW, 2 * CW, 0.08], [CW, 0, 0.08, 2 * CW], [-CW, 0, 0.08, 2 * CW]].forEach(([x, z, w, d]) => {
    add(w, WIN0 + CH, d, x, (-CH + WIN0) / 2, z, redM); add(w, CH - WIN1, d, x, (WIN1 + CH) / 2, z, trimM);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, WIN1 - WIN0, d * 0.5), glassM); gl.position.set(x, (WIN0 + WIN1) / 2, z); body.add(gl); });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => add(0.12, 2 * CH, 0.12, a * CW, 0, b * CW, trimM));
  // roof with the roof window
  const rt = 0.16, ry = CH + rt / 2, RX = CW + 0.1;
  add(2 * RX, rt, RX - RW, 0, ry, (RW + RX) / 2, redM); add(2 * RX, rt, RX - RW, 0, ry, -(RW + RX) / 2, redM);
  add(RX - RW, rt, 2 * RW, (RW + RX) / 2, ry, 0, redM); add(RX - RW, rt, 2 * RW, -(RW + RX) / 2, ry, 0, redM);
  const rg = new THREE.Mesh(new THREE.BoxGeometry(2 * RW, 0.04, 2 * RW), glassM); rg.position.set(0, ry, 0); body.add(rg);
  // benches along the back and front walls
  [-1, 1].forEach(s => { add(2 * CW - 0.3, 0.1, 0.5, 0, -0.6, s * (CW - 0.3), benchM); add(2 * CW - 0.3, 0.55, 0.1, 0, -0.35 + 0.05, s * (CW - 0.07), benchM); add(2 * CW - 0.3, 0.45, 0.06, 0, -0.88, s * (CW - 0.5), darkM); });
  // hanger: up the side, over the roof, to the grip
  add(0.14, 1.75, 0.14, -CW - 0.12, CH + 0.8, 0, steel); add(CW + 0.26, 0.14, 0.14, -(CW + 0.12) / 2, CH + 1.68, 0, steel);
  const up = box(0.14, HANG - CH - 1.68, 0.14, steel); up.position.set(0, -(HANG - CH - 1.68) / 2, 0); swing.add(up);
  const grip = box(0.45, 0.32, 0.9, mat(0x495057)); grip.position.y = 0.02; carG.add(grip); }
const gripWheels = []; [-0.32, 0.32].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 12), steel); w.rotation.z = Math.PI / 2; w.position.set(0.2, 0.12, z); carG.add(w);
  const s = box(0.05, 0.3, 0.05, darkM); s.position.set(0.27, 0.12, z); carG.add(s); gripWheels.push([w, s]); });
const ROOFY = CH + 0.16;
// ceiling light, ceiling camera
const panelM = new THREE.MeshBasicMaterial({ color: 0xfff1d0 });
const panel = box(0.7, 0.04, 0.3, panelM); panel.position.set(0, CH - 0.03, -0.55); body.add(panel);
const carLight = new THREE.PointLight(0xffe6c0, 0, 7, 1.4); carLight.position.set(0, 0.8, 0); body.add(carLight);
const fillLight = new THREE.PointLight(0x7f9fdf, 0, 6, 1.2); fillLight.position.set(0.5, 0.6, 0.7); body.add(fillLight);
const dayFill = new THREE.PointLight(0xfff4e0, 0, 14, 1.0); scene.add(dayFill);
const camBox = new THREE.Group(); camBox.position.set(CW - 0.18, CH - 0.14, CW - 0.18); body.add(camBox);
const redDotM = new THREE.MeshBasicMaterial({ color: 0xff2020 });
{ const b = box(0.2, 0.16, 0.2, darkM); camBox.add(b); const l = box(0.08, 0.08, 0.06, mat(0x111111)); l.position.set(-0.07, -0.04, -0.09); camBox.add(l);
  const d = box(0.035, 0.035, 0.02, redDotM); d.position.set(0.05, 0.03, -0.105); camBox.add(d); }
const CAMP = new THREE.Vector3(CW - 0.3, CH - 0.22, CW - 0.3);   // the security camera's eye (body coords)
// window glow for far shots at night
const glowBox = new THREE.Mesh(new THREE.BoxGeometry(2 * CW - 0.1, WIN1 - WIN0 - 0.05, 2 * CW - 0.1), new THREE.MeshBasicMaterial({ color: 0xffd58a }));
glowBox.position.y = (WIN0 + WIN1) / 2; body.add(glowBox);
// fog + handprint on the front window (inside), crack on the left window
const handTex = canvasTex(256, 160); handTex.magFilter = THREE.LinearFilter;
const handM = new THREE.MeshBasicMaterial({ map: handTex, transparent: true, depthWrite: false });
const handPane = new THREE.Mesh(new THREE.PlaneGeometry(1.4, WIN1 - WIN0 - 0.08), handM); handPane.position.set(0.45, (WIN0 + WIN1) / 2, CW - 0.06); handPane.rotation.y = Math.PI; body.add(handPane);
function drawHand(fogA, handA) { const { x } = handTex.userData; x.clearRect(0, 0, 256, 160); x.fillStyle = `rgba(215,225,235,${0.75 * fogA})`; x.fillRect(0, 0, 256, 160);
  if (handA > 0) { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${0.85 * handA})`; const cx = 150, cy = 92;
    x.beginPath(); x.ellipse(cx, cy, 15, 18, 0, 0, 7); x.fill(); [[-14, -20, -0.5], [-6, -30, -0.15], [3, -32, 0], [12, -28, 0.2], [20, -6, 0.9]].forEach(([dx, dy, a]) => { x.save(); x.translate(cx + dx, cy + dy); x.rotate(a); x.beginPath(); x.ellipse(0, 0, 4, 10, 0, 0, 7); x.fill(); x.restore(); });
    x.restore(); x.fillStyle = `rgba(170,190,210,${0.5 * handA})`; for (let i = 0; i < 5; i++) x.fillRect(138 + i * 6, 112 + (i % 2) * 4, 2, 12 + i * 3); }
  handTex.needsUpdate = true; }
const crackTex = canvasTex(256, 160); crackTex.magFilter = THREE.LinearFilter;
const crackPane = new THREE.Mesh(new THREE.PlaneGeometry(1.6, WIN1 - WIN0 - 0.06), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false }));
crackPane.position.set(-CW + 0.06, (WIN0 + WIN1) / 2, -0.35); crackPane.rotation.y = Math.PI / 2; body.add(crackPane);
const CRACK = []; { const r = rnd(31); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + r() * 0.4; const pts = [[0, 0]]; let px = 0, py = 0;
  for (let k = 0; k < 6; k++) { px += Math.cos(a + (r() - 0.5) * 0.8) * (12 + r() * 14); py += Math.sin(a + (r() - 0.5) * 0.8) * (8 + r() * 10); pts.push([px, py]); } CRACK.push(pts); } }
function drawCrack(k) { const { x } = crackTex.userData; x.clearRect(0, 0, 256, 160); if (k <= 0) { crackTex.needsUpdate = true; return; } x.strokeStyle = 'rgba(240,248,255,0.95)'; x.lineWidth = 2.5; x.lineCap = 'round';
  CRACK.forEach(pts => { x.beginPath(); const n = Math.max(1, Math.floor(pts.length * clamp(k))); for (let i = 0; i < n; i++) { const [a, b] = pts[i]; i ? x.lineTo(96 + a, 70 + b) : x.moveTo(96 + a, 70 + b); } x.stroke(); });
  x.fillStyle = 'rgba(240,248,255,0.9)'; x.beginPath(); x.arc(96, 70, 5, 0, 7); x.fill(); crackTex.needsUpdate = true; }
// spray of icy rain through the crack
const spray = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 0.12), new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.8 }), 60); spray.castShadow = false; body.add(spray);
function spraySet(k, t) { spray.visible = k > 0; if (k <= 0) return; const o = new THREE.Object3D(); const r = rnd(4);
  for (let i = 0; i < 60; i++) { const ph = (t * 2.2 + r()) % 1; const a = r() * 0.8 - 0.4, b = r() * 0.6 - 0.3; o.position.set(-CW + 0.1 + ph * 0.9, 0.35 + b * ph - ph * ph * 0.5, -0.35 + 0.15 + a * ph);
    o.rotation.set(0, Math.PI / 2 + a, 0); o.scale.setScalar(i < 60 * k ? 1 : 0); o.updateMatrix(); spray.setMatrixAt(i, o.matrix); } spray.instanceMatrix.needsUpdate = true; }
// ice on the roof
const iceRoof = box(2 * CW + 0.15, 0.03, 2 * CW + 0.15, new THREE.MeshStandardMaterial({ color: 0xdbeaf5, roughness: 0.3, transparent: true, opacity: 0.85 })); iceRoof.position.y = ROOFY + 0.09; iceRoof.castShadow = false; body.add(iceRoof);

// ---------- footprints (small, bare) ----------
const printM = new THREE.MeshStandardMaterial({ color: 0x2f3e50, roughness: 1 });
const FOOT = [[0.1, 0.16, 0, 0], [0.045, 0.045, -0.035, 0.12], [0.035, 0.035, 0, 0.125], [0.035, 0.035, 0.032, 0.12], [0.03, 0.03, 0.055, 0.105]];
function walkPath(pts, stride, side0 = 1) { const arr = []; let side = side0, acc = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const L = Math.hypot(bx - ax, bz - az); if (!L) continue;
    const hx = (bx - ax) / L, hz = (bz - az) / L; while (acc <= L) { const x = ax + hx * acc, z = az + hz * acc; arr.push({ x: x - hz * 0.08 * side, z: z + hx * 0.08 * side, ry: Math.atan2(hx, hz) }); side = -side; acc += stride; } acc -= L; } return arr; }
function printIM(arr, yAt, parent, s = 1) { const g = new THREE.Group(); const o = new THREE.Object3D(); const ims = FOOT.map(([w, d, ox, oz]) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w * s, 0.015, d * s), printM, arr.length); im.castShadow = false; im.frustumCulled = false; g.add(im); return { im, ox: ox * s, oz: oz * s }; });
  arr.forEach((p, i) => { const y = yAt(p.x, p.z); ims.forEach(({ im, ox, oz }) => { o.position.set(p.x + Math.sin(p.ry) * oz + Math.cos(p.ry) * ox, y, p.z + Math.cos(p.ry) * oz - Math.sin(p.ry) * ox); o.rotation.set(0, p.ry, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); });
  g.userData.ims = ims.map(x => x.im); g.userData.n = arr.length; parent.add(g); return g; }
function showPrints(g, n = 1e9) { g.visible = true; g.userData.ims.forEach(im => im.count = Math.min(g.userData.n, Math.max(0, Math.floor(n)))); }
const roofPrints = printIM(walkPath([[0.75, -1.25], [0.75, 0.5], [0.3, 1.0], [0.05, 1.35]], 0.2), () => ROOFY + 0.13, body);
const cablePrints = new THREE.Group(); carG.add(cablePrints);
{ const L = 4.6; const ic = box(0.26, 0.05, L, mat(0xe3eef7, { roughness: 0.4 })); ic.castShadow = false; ic.position.set(0, (0.4 + L / 2) * SLOPE + 0.075, 0.4 + L / 2); ic.rotation.x = -Math.atan(SLOPE); cablePrints.add(ic); }
{ const m = printM; for (let k = 0; k < 16; k++) { const z = 0.6 + k * 0.24; const b = box(0.07, 0.015, 0.11, m); b.castShadow = false; b.position.set((k % 2 ? 0.04 : -0.04), z * SLOPE + 0.105, z); b.rotation.x = -Math.atan(SLOPE); cablePrints.add(b); } }
const snowPrints = printIM(walkPath([[0.6, ZT + 4.5], [2.5, ZT + 5.4], [5.0, ZT + 5.4], [7.2, SW.z - 2.6], [SW.x - 0.95, SW.z - 2.05]], 0.3), () => 144 + 0.35, topSt, 1.1);
// fresh snow on the top platform (so the prints have something to be pressed into)
{ const s = box(11.6, 0.03, 18, mat(0xf1f4f8, { roughness: 1 })); s.position.set(2.5, 144.31, 87.5); s.castShadow = false; topSt.add(s); const s2 = box(5, 0.03, 4, mat(0xf1f4f8, { roughness: 1 })); s2.position.set(SW.x, 144.31, SW.z - 3.2); topSt.add(s2); }

// ---------- rain and snow (around the camera, never inside the car) ----------
const N_P = 1100;
const rainIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.6, 0.025), new THREE.MeshBasicMaterial({ color: 0xaec4dc, transparent: true, opacity: 0.55, fog: false }), N_P);
const snowIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), N_P);
rainIM.castShadow = snowIM.castShadow = false; scene.add(rainIM); scene.add(snowIM);
const PP = []; { const r = rnd(17); for (let i = 0; i < N_P; i++) PP.push([r() * 30 - 15, r() * 22, r() * 30 - 15, r()]); }
const _cw = new THREE.Vector3(), _lp = new THREE.Vector3();
function precip(t, amt, kind = 'rain', wind = 2.5) { const im = kind === 'rain' ? rainIM : snowIM; rainIM.visible = snowIM.visible = false; if (amt <= 0) return; im.visible = true;
  const o = new THREE.Object3D(); const c = camera.position; const n = Math.floor(N_P * amt); const fall = kind === 'rain' ? 16 : 1.8; carG.updateMatrixWorld(); body.getWorldPosition(_cw);
  for (let i = 0; i < N_P; i++) { const [x, y, z, s] = PP[i]; const px = ((x + t * wind * (0.7 + s * 0.6) + 15) % 30 + 30) % 30 - 15 + c.x, py = ((y - t * fall * (0.8 + s * 0.4)) % 22 + 22) % 22 + c.y - 11, pz = ((z + Math.sin(t + s * 9) * 0.8 + 15) % 30 + 30) % 30 - 15 + c.z;
    const inCar = Math.abs(px - _cw.x) < CW + 0.2 && Math.abs(pz - _cw.z) < CW + 0.2 && py > _cw.y - CH - 0.2 && py < _cw.y + CH + 0.4;
    o.position.set(px, py, pz); o.rotation.set(0, 0, kind === 'rain' ? -wind * 0.04 : 0); o.scale.setScalar(i < n && !inCar ? (kind === 'rain' ? 1 : 0.7 + s) : 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true; }

// ---------- cast ----------
const leo = makeLeo(); const LU = leo.userData;
const coatM = mat(0x1f3b73, { roughness: 0.6 }), hatM = mat(0x2b5a3a, { roughness: 0.9 }), gloveM = mat(0x868e96);
{ const torso = LU.body.children[2]; const shirt = torso.material; torso.material = [coatM, coatM, coatM, coatM, shirt, coatM]; torso.scale.set(1.08, 1.0, 1.2);
  [-0.7, 0.7].forEach(x => { const p = box(0.62, 2.05, 0.2, coatM); p.position.set(x, 3.0, 0.6); LU.body.add(p); });
  const collar = box(2.25, 0.3, 1.35, coatM); collar.position.y = 3.95; LU.body.add(collar);
  [LU.armL, LU.armR].forEach(a => { a.children[0].material = coatM; a.children[0].scale.x = 1.1; a.children[0].scale.z = 1.1; a.children[1].material = gloveM; });
  const beanie = box(1.5, 0.6, 1.5, hatM); beanie.position.y = 1.45; LU.headG.add(beanie); const cuff = box(1.56, 0.22, 1.56, mat(0x234d31)); cuff.position.y = 1.2; LU.headG.add(cuff); }
const silverM = mat(0xd8dee4, { metalness: 0.3, roughness: 0.35, emissive: 0x2a2e33 }); const silver = box(2.6, 2.6, 1.6, silverM); silver.position.y = 3.0; LU.body.add(silver);
const crewBlanket = box(2.6, 2.4, 1.5, silverM); crewBlanket.position.y = 3.1; LU.body.add(crewBlanket);
const pack = box(1.4, 1.3, 0.7, mat(0x1a1a1a)); pack.position.set(0, 3.0, -0.9); LU.body.add(pack);
const held = {};
function holdable(name, obj, s = 2.78) { obj.scale.setScalar(s); const p = new THREE.Group(); p.position.set(0, -2.15, 0.25); p.add(obj); LU.armR.add(p); held[name] = p; return p; }
const phoneScreenM = new THREE.MeshBasicMaterial({ color: 0x8fb8ff });
{ const ph = new THREE.Group(); const b = box(0.08, 0.012, 0.16, darkM); ph.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), phoneScreenM); s.rotation.x = -Math.PI / 2; s.position.y = 0.007; ph.add(s); holdable('phone', ph); }
holdable('torch', box(0.06, 0.06, 0.24, mat(0xfab005)));
const phoneLight = new THREE.PointLight(0x8fb8ff, 0, 4, 1.3); scene.add(phoneLight);
const torch = new THREE.SpotLight(0xfff3d6, 0, 14, 0.42, 0.45, 1.2); scene.add(torch); scene.add(torch.target);
function heldOff() { Object.values(held).forEach(h => h.visible = false); silver.visible = crewBlanket.visible = false; pack.visible = true; }
function hold(name, armR) { const h = held[name]; h.visible = true; h.rotation.x = -armR; }
// the loose backpack (wedged into the crack in scene 5)
const packLoose = box(0.5, 0.47, 0.25, mat(0x1a1a1a)); body.add(packLoose);
// the boy: Leo's look, child-sized, barefoot
const boy = makeLeo(); boy.scale.setScalar(0.36 * 0.6); { const u = boy.userData; [u.legL, u.legR].forEach(l => l.children[1].material = mat(0xf2c79b)); }
// rescue crew (orange vests, no logos) and the crew chief
const crew = [0, 1, 2].map(i => makePerson({ shirt: 0xff7a1a, pants: [0x343a40, 0x2b3a55, 0x495057][i], hair: [0x111111, 0x6b4423, 0x3b2a1a][i], skin: [0xd9a77c, 0xf2c79b, 0x8d5a3b][i], hat: 0xffd43b, height: [1.05, 1, 0.97][i] }));
const chief = makePerson({ shirt: 0xff7a1a, pants: 0x343a40, hair: 0xadb5bd, beard: 0xadb5bd, skin: 0xe8b48a, height: 1.04, width: 1.1 });

// ---------- control room (far from everything) ----------
const ROOM = new THREE.Vector3(400, 0, 400);
const room = new THREE.Group(); room.position.copy(ROOM); scene.add(room);
const monTex = canvasTex(320, 200);
{ const add = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); room.add(b); return b; };
  add(8, 0.1, 8, 0, 0, 0, mat(0x5c5f66)); add(8, 3.2, 0.2, 0, 1.6, -3, mat(0x8a9099)); add(0.2, 3.2, 8, -3.5, 1.6, 0, mat(0x7d838c)); add(0.2, 3.2, 8, 3.5, 1.6, 0, mat(0x7d838c));
  add(3.2, 0.1, 1.0, 0, 0.9, -2.3, mat(0x8a6a4a)); [[-1.5, -2.7], [1.5, -2.7], [-1.5, -1.9], [1.5, -1.9]].forEach(([x, z]) => add(0.08, 0.9, 0.08, x, 0.45, z, darkM));
  add(1.3, 0.85, 0.1, 0, 1.55, -2.55, darkM); add(0.1, 0.3, 0.1, 0, 1.05, -2.55, darkM);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.74), new THREE.MeshBasicMaterial({ map: monTex })); scr.position.set(0, 1.55, -2.49); room.add(scr);
  add(0.6, 0.06, 0.25, 0.9, 0.97, -2.2, mat(0x343a40)); add(0.7, 0.08, 0.7, 0, 0.5, -1.3, mat(0x343a40)); add(0.08, 0.5, 0.08, 0, 0.25, -1.3, darkM);
  add(1.2, 0.8, 0.05, -2.2, 1.9, -2.88, mat(0x2b3a55)); }
const roomLight = new THREE.PointLight(0xfff1d6, 0, 10, 1.2); roomLight.position.set(0, 2.9, 0); room.add(roomLight);
const monLight = new THREE.PointLight(0x9fd0ff, 0, 4, 1.4); monLight.position.set(0, 1.5, -1.9); room.add(monLight);
const noiseC = document.createElement('canvas'); noiseC.width = noiseC.height = 256; { const x = noiseC.getContext('2d'); const d = x.createImageData(256, 256); const r = rnd(77); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
function drawMonitor(t) { const { x } = monTex.userData; x.fillStyle = '#20262a'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#5d676c'; x.fillRect(20, 120, 280, 40); x.fillStyle = '#9aa4a8'; x.fillRect(60, 70, 50, 60); x.fillStyle = '#cfd6d8'; x.fillRect(70, 52, 30, 26);
  x.globalAlpha = 0.25; x.drawImage(noiseC, (t * 97) % 64, (t * 53) % 64, 200, 130, 0, 0, 320, 200); x.globalAlpha = 1; x.fillStyle = '#e03131'; x.beginPath(); x.arc(296, 18, 6, 0, 7); x.fill(); x.fillStyle = '#e9ecef'; x.font = '16px monospace'; x.fillText('CAM 2', 12, 22); monTex.needsUpdate = true; }

const ALL = [leo, boy, chief, ...crew, terrain, pines, cable, botSt, topSt, carG, room, rainIM, snowIM];
// hide the engine's island clouds (they would float in the gorge)
scene.children.forEach(o => { if (o.isGroup && o.children[0] && o.children[0].userData && o.children[0].userData.base) o.userData.isClouds = true; });

// ---------- camera helpers ----------
const camT = new THREE.Vector3();
let shake = 0, T_ = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz + Math.cos(T_ * 53) * s); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
// camera in car coordinates (relative to the body centre, but NOT swinging with it, so the sway shows)
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function camIn(px, py, pz, tx, ty, tz, fov = 60) { carG.updateMatrixWorld(); _a.set(px, py - HANG, pz); carG.localToWorld(_a); _b.set(tx, ty - HANG, tz); carG.localToWorld(_b); cam(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, fov); }
function camInLerp(a, b, k) { camIn(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 60, b[6] ?? 60, k)); }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);
function stand(c, x, z, ry = 0, y = null) { scene.add(c); c.visible = true; c.position.set(x, y ?? groundH(x, z), z); c.rotation.set(0, ry, 0); }
function inCar(c, x, y, z, ry = 0) { body.add(c); c.visible = true; c.position.set(x, y, z); c.rotation.set(0, ry, 0); }
const SEAT = -0.55 - 0.23;           // y for a sitting character on a bench
const FLOOR = -CH + 0.12;
const LEO_SEAT = [-0.42, -(CW - 0.33)];  // back bench, facing +z
function sitLeo(p = {}) { inCar(leo, LEO_SEAT[0], SEAT, LEO_SEAT[1], 0); pose(leo, { sit: true, armL: -0.5, armR: -0.5, ...p }); }
function placeCar(z, swingZ = 0, swingX = 0) { carG.visible = true; carG.position.set(0, cableY(z), z); swing.rotation.set(swingX, 0, swingZ); }
function carLights(on, t = 0) { panelM.color.setRGB(on ? 1 : 0.06, on ? 0.94 : 0.06, on ? 0.82 : 0.07); carLight.intensity = on ? 5 * on : 0; fillLight.intensity = on ? 0 : 1.6; glowBox.visible = false; }
const _w = new THREE.Vector3();
function torchAt(hx, hy, hz, tx, ty, tz, k = 1) { carG.updateMatrixWorld(); _w.set(hx, hy, hz); body.localToWorld(_w); torch.position.copy(_w); _w.set(tx, ty, tz); body.localToWorld(_w); torch.target.position.copy(_w); torch.intensity = 14 * k; }
function phoneGlow(k) { leo.updateMatrixWorld(); held.phone.getWorldPosition(_w); phoneLight.position.copy(_w); phoneLight.position.y += 0.1; phoneLight.intensity = 4 * k; }
function world(preset = 'gnight', b = preset, k = 0, near = 30, far = 420) { terrain.visible = pines.visible = cable.visible = botSt.visible = topSt.visible = true; setSky(preset, b, k); fogR(near, far); }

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
function vignette(a = 0.35) { const gr = g2.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function fade(a, col = '0,0,0') { if (a <= 0) return; g2.fillStyle = `rgba(${col},${clamp(a)})`; g2.fillRect(0, 0, W, H); }
const TOPY = VERT ? 200 : 150;
function ruleCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = ease(prog(t, t0, t0 + 0.3)) * (1 - ease(prog(t, t1 - 0.25, t1)));
  g2.save(); g2.globalAlpha = k; const y = H * 0.2; g2.fillStyle = 'rgba(15,20,35,0.78)'; g2.strokeStyle = '#74c0fc'; g2.lineWidth = 6;
  const w = W * 0.88, h = VERT ? 210 : 150; g2.beginPath(); g2.roundRect((W - w) / 2, y - h / 2, w, h, 18); g2.fill(); g2.stroke();
  strokeText('RULE #6', W / 2, y - h * 0.24, fit('RULE #6', 60, w * 0.9), '#ffd43b', 'center', 0.12);
  if (VERT) { strokeText('IN THE COLD,', W / 2, y + 18, 50, '#fff', 'center', 0.12); strokeText('STAY DRY', W / 2, y + 70, 50, '#fff', 'center', 0.12); }
  else strokeText('IN THE COLD, STAY DRY', W / 2, y + 22, fit('IN THE COLD, STAY DRY', 52, w * 0.92), '#fff', 'center', 0.12);
  g2.restore(); }
// the phone close-up (2D), mode: 'call' | 'time' | 'incoming'
function phoneCard(k, t, mode) { if (k <= 0) return; const pw = VERT ? W * 0.62 : H * 0.48, ph = pw * 1.9, x = (W - pw) / 2, y = VERT ? H * 0.08 : (H - ph) / 2 + H * 0.05;
  g2.save(); g2.globalAlpha = k; g2.translate(0, (1 - k) * 60); g2.fillStyle = '#16181c'; g2.beginPath(); g2.roundRect(x, y, pw, ph, pw * 0.12); g2.fill();
  const sx = x + pw * 0.06, sy = y + pw * 0.08, sw = pw * 0.88, sh = ph - pw * 0.16; const gr = g2.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#1d3b6a'); gr.addColorStop(1, '#0b1a33'); g2.fillStyle = gr; g2.beginPath(); g2.roundRect(sx, sy, sw, sh, pw * 0.08); g2.fill();
  const u = sw / 100; // signal: one bar of four
  for (let i = 0; i < 4; i++) { g2.fillStyle = i === 0 ? '#ffffff' : 'rgba(255,255,255,0.22)'; g2.fillRect(sx + 8 * u + i * 6 * u, sy + 12 * u - i * 2.2 * u, 4 * u, 4 * u + i * 2.2 * u); }
  g2.fillStyle = '#fff'; g2.font = `${7 * u}px "Lucky"`; g2.textAlign = 'right'; g2.textBaseline = 'middle'; g2.fillText('12%', sx + sw - 8 * u, sy + 10 * u);
  g2.textAlign = 'center';
  if (mode === 'call') { strokeText('CALLING', sx + sw / 2, sy + sh * 0.3, 11 * u, '#fff', 'center', 0.08); strokeText('BOTTOM STATION', sx + sw / 2, sy + sh * 0.3 + 15 * u, fit('BOTTOM STATION', 10 * u, sw * 0.85), '#a5d8ff', 'center', 0.08);
    const dots = '.'.repeat(1 + Math.floor(t * 2.5) % 3); strokeText(dots, sx + sw / 2, sy + sh * 0.3 + 28 * u, 12 * u, '#fff', 'center', 0.08); }
  else if (mode === 'time') { strokeText('7:02', sx + sw / 2, sy + sh * 0.32, 30 * u, '#fff', 'center', 0.06); strokeText('PM', sx + sw / 2, sy + sh * 0.32 + 22 * u, 10 * u, '#a5d8ff', 'center', 0.08);
    strokeText('SUNRISE 6:04 AM', sx + sw / 2, sy + sh * 0.62, fit('SUNRISE 6:04 AM', 10 * u, sw * 0.85), '#ffd43b', 'center', 0.08); }
  else { const pulse = 1 + Math.sin(t * 10) * 0.05; strokeText('BOTTOM STATION', sx + sw / 2, sy + sh * 0.28, fit('BOTTOM STATION', 10 * u, sw * 0.85), '#fff', 'center', 0.08); strokeText('CALLING YOU', sx + sw / 2, sy + sh * 0.28 + 14 * u, 9 * u, '#a5d8ff', 'center', 0.08);
    g2.fillStyle = '#2f9e44'; g2.beginPath(); g2.arc(sx + sw / 2, sy + sh * 0.75, 11 * u * pulse, 0, 7); g2.fill(); }
  g2.restore(); }
// security-camera look: grey, grainy, scanlines, timestamp
function footageFX(t, tag = '02:14:07') { g2.save(); g2.globalCompositeOperation = 'saturation'; g2.fillStyle = '#808080'; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.globalCompositeOperation = 'overlay'; g2.fillStyle = 'rgba(90,140,110,0.35)'; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.globalAlpha = 0.22; const ox = Math.floor((t * 977) % 128), oy = Math.floor((t * 613) % 128); for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) g2.drawImage(noiseC, x, y); g2.restore();
  g2.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 4) g2.fillRect(0, y, W, 1.5);
  vignette(0.6); g2.save(); g2.font = `${VERT ? 30 : 26}px monospace`; g2.fillStyle = '#e9ecef'; g2.textAlign = 'left'; g2.textBaseline = 'top'; g2.fillText(`CAR 14  CAM 2   ${tag}`, 30, VERT ? 120 : 24);
  if (Math.floor(t * 2) % 2 === 0) { g2.fillStyle = '#ff3030'; g2.beginPath(); g2.arc(W - 60, VERT ? 136 : 40, 10, 0, 7); g2.fill(); g2.fillStyle = '#e9ecef'; g2.textAlign = 'right'; g2.fillText('REC', W - 80, VERT ? 122 : 26); }
  g2.restore(); }

// ---------- scenes ----------
const S = {};

S[1] = (t, D) => { // hook: night, stopped over the gorge; the light dies; the car sways as if someone sat down
  const lit = t < cs(1) + 1.0; const sway = t > cs(2) ? Math.sin((t - cs(2)) * 2.2) * 0.06 * Math.exp(-(t - cs(2)) * 0.35) : Math.sin(t * 1.1) * 0.012;
  world('gnight', 'gnight', 0, 30, 380); placeCar(ZMID, sway, sway * 0.4); carLights(lit ? 1 : 0, t);
  const fl = (t > 1.2 && t < 1.36) || (t > 3.1 && t < 3.28) ? 1 : 0; setFlash(fl); if (fl) setSky('gnight', 'gstorm', 0.7);
  sitLeo({ armL: -0.75, armR: -0.75, armLz: -0.15, armRz: 0.15, headY: t > cs(2) + 0.8 ? -0.75 * ease(prog(t, cs(2) + 0.8, cs(2) + 1.8)) : 0 });
  face(leo, t > cs(2) + 0.8 ? 'scared' : 'worried');
  let rainAmt = 1;
  if (t < 2.4) { glowBox.visible = false; carG.updateMatrixWorld(); const c = carG.position; const k = prog(t, 0, 2.4); cam(c.x + 4.2, c.y - HANG + 2.6 + k * 0.4, c.z + 5.4, c.x - 0.2, c.y - HANG - 3.2, c.z - 0.6, 55); }
  else if (t < cs(1)) { glowBox.visible = lit; const c = carG.position; const k = prog(t, 2.4, cs(1)); cam(18 - k * 2, 60 + k * 2, 34, c.x, c.y - HANG - 1, c.z, 22); rainAmt = 0.6; }
  else if (t < cs(1) + (cs(2) - cs(1)) * 0.5) { camIn(CW - 0.25, 0.55, CW - 0.2, -0.4, -0.25, -0.8, 62); }
  else if (t < cs(2)) { const k = prog(t, cs(1) + (cs(2) - cs(1)) * 0.5, cs(2)); camIn(-0.42 + 0.15, 0.2, -0.05, -0.42, 0.62 - k * 0.04, -0.88, 50); }
  else if (t < cs(2) + 2.0) { camIn(-0.15, 0.25, 0.25, -0.42, 0.62, -0.88, 44); }
  else if (t < D - 1.8) { camIn(0.75, 0.05, 0.25, 0.45, -0.55, -0.9, 52); }     // the empty seat beside him
  else { const c = carG.position; const k = ease(prog(t, D - 1.8, D)); cam(c.x + 5 + k * 4, c.y - HANG + 1 - k * 2, c.z + 4 + k * 5, c.x, c.y - HANG, c.z, 50); glowBox.visible = false; }
  precip(t, rainAmt, 'rain', 3);
  const dark = !lit; return () => { vignette(dark ? 0.55 : 0.4); hud('NIGHT 1', t, 0.15, 70, TOPY - 10); if (t > 0.4) hud('300 FT UP', t, 0.5, 70, TOPY + (VERT ? 60 : 55), 48, '#ff8a3d');
    if (t > D - 1.7) { const k = ease(prog(t, D - 1.7, D - 1.4)); g2.save(); g2.globalAlpha = k; strokeText('STUCK', W / 2, H * 0.42, fit('STUCK', 150, W * 0.9) * (1.2 - 0.2 * k), '#ff6b6b', 'center', 0.14); g2.restore(); }
    else caption(this_caps, t); };
};

S[2] = (t, D) => { // how it started: the bottom station at dusk, the last car, the storm, the stop
  const storm = ease(prog(t, cs(3), cs(4) + 1.0));
  world('gdusk', 'gstorm', storm, lerp(80, 30, storm), lerp(520, 260, storm));
  const move = prog(t, cs(2) + 1.6, cs(4) + 0.4); const z = lerp(ZB, ZMID, 1 - Math.pow(1 - move, 1.6)); const stopped = t > cs(4) + 0.4;
  placeCar(z, stopped ? Math.sin((t - cs(4) - 0.4) * 2.4) * 0.05 * Math.exp(-(t - cs(4)) * 0.6) : 0); carLights(1, t);
  const spin = Math.min(t, cs(4) + 0.4 + 0.8 * prog(t, cs(4) + 0.4, cs(4) + 1.2)); sheave.rotation.x = -spin * (t > cs(4) + 1.2 ? 0 : 4) - (t > cs(4) + 1.2 ? (cs(4) + 0.8) * 4 : 0);
  gripWheels.forEach(([w, s]) => { s.rotation.x = -(Math.min(t, cs(4) + 0.4) * 12 + ease(prog(t, cs(4) + 0.4, cs(4) + 1.4)) * 3); w.rotation.x = s.rotation.x; });
  if (t < cs(2) + 1.6) { stand(leo, t < cs(2) ? 2.6 : lerp(2.6, 0.0, prog(t, cs(2), cs(2) + 1.4)), t < cs(2) ? -75.5 : lerp(-75.5, ZB - 0.3, prog(t, cs(2), cs(2) + 1.4)), t < cs(2) ? 0 : Math.PI * 0.85, 64.3);
    face(leo, t < cs(1) ? 'determined' : 'neutral'); pose(leo, t > cs(2) ? { walk: t * 5, walkAmt: 0.7 } : { headX: -0.35 }); if (t > cs(2) + 1.4) leo.visible = false; }
  else { sitLeo({ armL: -0.4, armR: -0.4 }); face(leo, t > cs(3) ? 'worried' : 'neutral'); leo.rotation.y = 0; }
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); cam(3.4, 65.7, -77.4 + k * 0.4, 5, 96, -20, 50); }        // behind Leo, looking up the line
  else if (t < cs(2)) { const k = ease(prog(t, cs(1), cs(2))); camLerp([60, 92, -40, 0, 95, 10, 50], [56, 98, -20, 0, 105, 30, 50], k); }   // the mountain and the line
  else if (t < cs(2) + 1.6) { cam(4.5, 66.2, -76.5, 0, 65.6, ZB, 48); }       // stepping into the last car
  else if (t < cs(3)) { const c = carG.position; cam(c.x + 3.2, c.y - HANG + 0.4, c.z + 1.0, c.x, c.y - HANG + 0.2, c.z, 40); }   // alone in the window
  else if (t < cs(4)) { const c = carG.position; cam(c.x + 16, c.y - HANG + 3, c.z - 4, c.x, c.y - HANG + 3, c.z + 10, 55); }    // side: clouds over the ridge
  else if (t < cs(4) + 2.2) { const c = carG.position; cam(c.x + 2.4, c.y + 0.5, c.z - 1.6, c.x, c.y - 0.2, c.z + 0.3, 40); }  // the grip wheels stopping
  else { const c = carG.position; cam(c.x + 3.4, c.y - HANG + 0.5, c.z - 2.0, c.x, c.y - HANG + 0.1, c.z, 42); }
  precip(t, storm * 0.8, 'rain', 3);
  return () => { vignette(0.3); if (t < cs(2)) { hud('DAY 1', t, 0.2, 70, TOPY - 10); hud('THE 6TH TIME', t, 0.6, W / 2, TOPY + 80, 56, '#ff6b6b', 'center'); }
    if (t > cs(4) + 1.6 && t < D) hud('SILENCE', t, cs(4) + 1.8, W / 2, TOPY + 80, 60, '#fff', 'center');
    caption(this_caps, t); };
};

S[3] = (t, D) => { // the call: phone light in the dark car; eleven hours; the call back; the camera
  world('gdark', 'gdark', 0, 10, 160); placeCar(ZMID, Math.sin(t * 1.2) * 0.012); carLights(0, t);
  const ear = t > cs(1) - 0.2 && t < cs(3) || t > cs(4) + 0.6; sitLeo({ armR: ear ? -2.7 : -1.2, armRz: ear ? 0.55 : 0.25, armL: -0.5 });
  hold('phone', ear ? -2.7 : -1.2); face(leo, t > cs(5) ? 'scared' : (t > cs(3) ? 'worried' : 'neutral')); leo.updateMatrixWorld(); phoneGlow(1);
  if (t > cs(5) + 1.0) { leo.userData.headG.rotation.x = -0.35 * ease(prog(t, cs(5) + 1.0, cs(5) + 2.0)); leo.userData.headG.rotation.y = -0.4 * ease(prog(t, cs(5) + 1.0, cs(5) + 2.0)); }
  if (t < cs(1)) camIn(-0.15, 0.3, -0.2, -0.42, -0.2, -0.75, 55);
  else if (t < cs(2)) camIn(0.25, 0.45, 0.1, -0.42, 0.45, -0.95, 42);
  else if (t < cs(3)) { camIn(CW - 0.25, 0.6, CW - 0.25, -0.4, -0.2, -0.8, 64); }
  else if (t < cs(4)) camIn(-0.2, 0.3, -0.25, -0.42, -0.2, -0.75, 55);
  else if (t < cs(5)) camIn(0.25, 0.45, 0.1, -0.42, 0.45, -0.95, 42);
  else { const k = ease(prog(t, cs(5), D)); camInLerp([-0.3, 0.3, -0.3, CAMP.x + 0.1, CAMP.y + 0.08, CAMP.z + 0.1, 55], [CAMP.x - 0.55, CAMP.y - 0.35, CAMP.z - 0.55, CAMP.x + 0.1, CAMP.y + 0.08, CAMP.z + 0.1, 34], k); }
  redDotM.color.setRGB(t > cs(5) ? 1 : 0.9, 0.08, 0.08);
  precip(t, 0.9, 'rain', 3);
  return () => { vignette(0.55);
    if (t < cs(1)) phoneCard(ease(prog(t, 0, 0.3)), t, 'call');
    if (t > cs(3) && t < cs(4)) { phoneCard(ease(prog(t, cs(3), cs(3) + 0.3)), t, 'time'); hud('11 HOURS TO FIRST LIGHT', t, cs(3) + 0.8, W / 2, VERT ? H * 0.84 : H * 0.14, 54, '#ffd43b', 'center'); }
    if (t > cs(4) && t < cs(4) + 1.3) phoneCard(1, t, 'incoming');
    caption(this_caps, t); };
};

S[4] = (t, D) => { // the flashlight, the empty seat, the fading handprint; the gust and the crack
  world('gdark', 'gdark', 0, 10, 160); const gust = t > cs(2) + 0.3; const kick = gust ? Math.exp(-(t - cs(2) - 0.3) * 1.6) : 0;
  placeCar(ZMID, Math.sin(t * 9) * 0.07 * kick + Math.sin(t * 1.2) * 0.012, Math.sin(t * 7) * 0.03 * kick); carLights(0, t);
  shake = kick * 0.03;
  const sweep = t < cs(1) ? lerp(-1.2, 0.3, ease(prog(t, 0.3, cs(1) - 0.5))) : 0.3;
  sitLeo({ armR: gust ? -0.6 : -1.5, armRz: 0.1, armL: -0.4, headY: t < cs(1) ? sweep * 0.6 : 0 }); if (!gust) hold('torch', -1.5); face(leo, t > cs(1) ? 'scared' : 'worried');
  const fogA = 1, handA = t < cs(1) ? 1 : 1 - prog(t, cs(1) + 1.0, cs(2) + 0.2); drawHand(fogA, Math.max(0, handA)); drawCrack(gust ? prog(t, cs(2) + 0.3, cs(2) + 0.9) : 0);
  spraySet(t > cs(3) - 0.3 ? 1 : 0, t);
  // the beam: sweeping the empty bench, then the window, then back to the crack
  if (t < cs(1)) torchAt(-0.2, -0.2, -0.6, Math.sin(sweep) * 1.2, -0.6, CW - 0.35);
  else if (t < cs(2) + 0.3) torchAt(-0.2, -0.1, -0.6, 0.45, 0.3, CW - 0.1);
  else torchAt(-0.2, -0.1, -0.6, -CW, 0.3, -0.35, 0.8);
  if (t < cs(1)) camIn(0.95, 0.5, -0.95, -0.2, -0.45, 1.0, 60);
  else if (t < cs(2)) { const k = ease(prog(t, cs(1), cs(2))); camInLerp([0.2, 0.35, 0.25, 0.45, 0.3, CW], [0.35, 0.32, 0.6, 0.45, 0.3, CW], k); }
  else if (t < cs(3)) { if (t < cs(2) + 1.6) { const c = carG.position; cam(c.x + 4.5, c.y - HANG + 0.5, c.z + 2.5, c.x, c.y - HANG, c.z, 45); } else camIn(0.2, 0.35, -0.5, -CW, 0.3, -0.35, 55); }
  else camIn(0.45, 0.4, -0.1, -0.5, 0.15, -0.75, 55);
  precip(t, 1, 'rain', 4 + kick * 6);
  return () => { vignette(0.55); hud('NIGHT 1', t, 0.15, 70, TOPY - 10); caption(this_caps, t); };
};

S[5] = (t, D) => { // rule #6: stay dry. Shell zipped, backpack in the crack, the silver blanket
  world('gdark', 'gdark', 0, 10, 160); placeCar(ZMID, Math.sin(t * 1.3) * 0.015); carLights(0, t); drawHand(1, 0); drawCrack(1);
  const wedged = t > cs(2) + 1.8; spraySet(wedged ? 0 : (t < cs(2) ? 0.6 : 0.6 * (1 - prog(t, cs(2) + 0.8, cs(2) + 1.8))), t);
  packLoose.visible = true; if (wedged) { packLoose.position.set(-CW + 0.2, 0.32, -0.35); packLoose.rotation.set(0, Math.PI / 2, 0); } else { packLoose.position.set(0.15, -0.48 + 0.0, -(CW - 0.33)); packLoose.rotation.set(0, 0.2, 0); }
  if (t > cs(2) + 0.8 && !wedged) { const k = prog(t, cs(2) + 0.8, cs(2) + 1.8); packLoose.position.set(lerp(0.15, -CW + 0.2, k), lerp(-0.48, 0.32, k), lerp(-(CW - 0.33), -0.35, k)); packLoose.rotation.y = lerp(0.2, Math.PI / 2, k); }
  const wrapped = t > cs(3) + 0.6; pack.visible = false;
  if (t < cs(2)) { sitLeo({ armL: -0.3, armR: -0.3 }); face(leo, 'worried'); torchAt(0.8, -0.5, -0.8, -0.4, 0.2, -0.9, 0.6); camIn(0.5, 0.45, 0.6, -0.42, 0.05, -0.85, 58); }
  else if (t < cs(2) + 0.8) { sitLeo({ armL: -1.4, armR: -1.4, armLz: 0.4, armRz: -0.4 }); face(leo, 'determined'); torchAt(0.8, -0.5, -0.8, -0.42, 0.2, -0.9, 0.6); camIn(0.2, 0.3, 0.2, -0.42, 0.2, -0.95, 50); }
  else if (t < cs(3)) { sitLeo({ armL: -0.4, armR: -1.6, armRz: 0.5 }); face(leo, 'determined'); torchAt(0.8, -0.5, -0.8, -CW, 0.3, -0.35, 0.6); camIn(0.4, 0.4, 0.2, -CW, 0.2, -0.45, 52); }
  else if (!wrapped) { sitLeo({ armL: -1.2, armR: -1.2 }); face(leo, 'worried'); torchAt(0.8, -0.5, -0.8, -0.42, 0.2, -0.9, 0.6); camIn(-0.1, 0.3, -0.25, -0.42, 0.45, -0.88, 48); }
  else { sitLeo({ armL: -0.9, armR: -0.9 }); silver.visible = true; face(leo, 'worried'); torchAt(0.7, -0.45, -0.6, -0.42, 0.3, -0.9, 0.5);
    const k = ease(prog(t, cs(3) + 0.6, D)); camInLerp([CW - 0.25, 0.65, CW - 0.25, -0.42, -0.1, -0.8, 60], [CW - 0.2, 0.8, CW - 0.2, -0.3, -0.25, -0.6, 66], k); }
  precip(t, 0.8, 'rain', 3);
  return () => { vignette(0.5); ruleCard(t, 0.2, cs(2) - 0.3); caption(this_caps, t); };
};

S[6] = (t, D) => { // midnight: the jolt back, scraping on the cable, footprints on the icy roof, along the cable
  world('gdark', 'gdark', 0, 10, 160); const slide = ease(prog(t, 0.5, 1.4)); const z = ZMID - 1.6 * slide; const kick = t > 0.5 ? Math.exp(-(t - 0.5) * 1.2) : 0;
  placeCar(z, Math.sin(t * 6) * 0.06 * kick, -0.08 * kick * Math.sin(t * 5)); carLights(0, t); drawHand(1, 0); drawCrack(1); packLoose.visible = true; packLoose.position.set(-CW + 0.2, 0.32, -0.35); packLoose.rotation.set(0, Math.PI / 2, 0); pack.visible = false;
  shake = kick * 0.04; showPrints(roofPrints, t > cs(3) - 0.2 ? 1e9 : 0); cablePrints.visible = t > cs(4) - 0.2;
  sitLeo({ armL: -0.9, armR: t > cs(2) ? -2.6 : -0.9, armRz: t > cs(2) ? 0.2 : 0, headX: t > cs(1) ? -0.55 * ease(prog(t, cs(1), cs(1) + 1.2)) : 0 }); silver.visible = true; if (t > cs(2)) hold('torch', -2.6);
  face(leo, t > cs(1) ? 'scared' : 'worried');
  if (t > cs(2)) torchAt(-0.35, 0.2, -0.75, 0.2, ROOFY + 2.0, 0.3, 1.2); else torchAt(0.7, -0.45, -0.6, -0.42, 0.3, -0.9, 0.4);
  const roofLight = t > cs(3) - 0.2; carLight.intensity = 0; if (roofLight) { carLight.position.set(0.3, ROOFY + 0.9, 0.2); carLight.intensity = 1.4; } else carLight.position.set(0, 0.8, 0);
  if (t < cs(1)) { if (t < 1.8) { const c = carG.position; cam(c.x + 6, c.y - 1.0, c.z + 5, c.x, c.y - 1.5, c.z, 42); } else camIn(0.5, 0.45, 0.6, -0.42, 0.05, -0.85, 58); }
  else if (t < cs(2)) camIn(-0.2, 0.2, 0.2, -0.42, 0.65, -0.85, 46);
  else if (t < cs(3)) camIn(0.3, -0.2, 0.6, 0.0, ROOFY, 0.0, 60);
  else if (t < cs(4)) { const k = ease(prog(t, cs(3), cs(4))); camInLerp([0.9, ROOFY + 0.75, -1.5, 0.75, ROOFY, 0.4, 55], [0.75, ROOFY + 0.9, -1.0, 0.3, ROOFY + 0.2, 1.2, 55], k); }
  else { const k = ease(prog(t, cs(4), D)); carLight.position.set(0.5, HANG + 0.7, 1.6); carLight.intensity = 2.2; camInLerp([0.9, HANG + 0.55, 0.0, 0, HANG + 1.2 * SLOPE + 0.1, 1.2, 50], [0.8, HANG + 0.8, 0.6, 0, HANG + 4.6 * SLOPE + 0.1, 4.6, 42], k); }
  precip(t, 0.35, 'rain', 2);
  return () => { vignette(0.55); hud('MIDNIGHT', t, 0.15, 70, TOPY - 10); caption(this_caps, t); };
};

S[7] = (t, D) => { // till dawn: fingers and toes; rain to snow to dawn; the lights; climbing up
  const dawn = ease(prog(t, cs(1), cs(2) + 0.6)); const rise = prog(t, cs(3) + 0.8, D + 2); const z = lerp(ZMID - 1.6, ZMID + 14, rise * rise);
  world('gdark', 'gdawn', dawn, lerp(10, 60, dawn), lerp(160, 520, dawn)); placeCar(z, Math.sin(t * 1.2) * 0.012); drawHand(lerp(1, 0.3, dawn), 0); drawCrack(1);
  packLoose.visible = true; packLoose.position.set(-CW + 0.2, 0.32, -0.35); packLoose.rotation.set(0, Math.PI / 2, 0); pack.visible = false;
  const on = t > cs(2) + 0.2; const flick = on && t < cs(2) + 0.9 ? (Math.sin(t * 40) > 0.2 ? 1 : 0) : (on ? 1 : 0); carLights(flick, t);
  sitLeo({ armL: t < cs(1) ? -1.0 + Math.sin(t * 7) * 0.2 : -0.9, armR: t < cs(1) ? -1.0 + Math.sin(t * 7 + 1.5) * 0.2 : -0.9, headX: on && t < cs(3) ? -0.4 : 0, headY: t > cs(3) ? -0.5 : 0 }); silver.visible = true;
  face(leo, on ? (t > cs(3) ? 'worried' : 'scared') : 'determined'); if (t < cs(1)) torchAt(0.7, -0.45, -0.6, -0.42, 0.3, -0.9, 0.45);
  const p = t < cs(2) ? prog(t, cs(1), cs(2)) : 1; const kind = p < 0.45 ? 'rain' : 'snow'; const amt = t < cs(1) ? 0.4 : (p < 0.45 ? 0.7 : 0.8 * (1 - prog(p, 0.75, 1)));
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); camIn(0.4 - k * 0.15, 0.35, 0.25 - k * 0.1, -0.42, 0.2, -0.95, 52); }
  else if (t < cs(2)) camIn(0.6, 0.3, 0.6, -0.6, -0.3, -CW - 8, 55);       // through the window: rain to snow to dawn
  else if (t < cs(3)) camIn(0.45, 0.15, 0.35, -0.25, 0.55, -0.75, 56);
  else { const c = carG.position; const k = prog(t, cs(3), D); cam(c.x + 18 - k * 3, c.y - HANG - 2, c.z - 14 + k * 4, c.x, c.y - HANG + 1, c.z + 6, 48); }
  precip(t, amt, kind, 2);
  return () => { vignette(0.4); if (t > cs(2)) hud('DAWN', t, cs(2) + 0.2, 70, TOPY - 10, 64, '#ffd43b'); caption(this_caps, t); };
};

S[8] = (t, D) => { // the top station: the crew, the breaker switched on by hand, the padlock, the footprints
  world('gdawn', 'gday', ease(prog(t, 0, D)) * 0.6, 60, 520); placeCar(ZT); dayFill.position.set(SW.x - 3, 147, SW.z - 6); dayFill.intensity = 6; carLights(1, t); pack.visible = false; showPrints(snowPrints, t > cs(3) - 0.2 ? 1e9 : 0);
  const crewPos = [[1.6, ZT + 2.6, Math.PI], [-1.2, ZT + 2.9, Math.PI + 0.3], [3.6, ZT + 3.4, Math.PI - 0.4]];
  crew.forEach((c, i) => { stand(c, ...crewPos[i]); face(c, i === 0 ? 'happy' : 'neutral'); pose(c, i === 1 && t < cs(1) ? { armR: -2.8 + Math.sin(t * 6) * 0.3 } : {}); });
  lever.rotation.x = -1.2;
  if (t < cs(1)) { const k = prog(t, 0, cs(1)); const step = ease(prog(t, 1.6, 3.4)); stand(leo, lerp(0, 0.6, step), lerp(ZT, ZT + 1.6, step), 0, 144.3); crewBlanket.visible = t > 3.0; face(leo, 'happy'); pose(leo, t < 3.4 ? { walk: t * 5, walkAmt: step < 1 && step > 0 ? 0.6 : 0 } : {});
    cam(-7, 147.2, ZT + 8 - k * 1.5, 0.5, 145, ZT + 0.5, 45); }
  else if (t < cs(2)) { stand(leo, 1.0, ZT + 2.0, Math.PI * 0.75, 144.3); crewBlanket.visible = true; face(leo, 'worried'); pose(leo, {}); stand(crew[0], 2.4, ZT + 3.4, -2.4, 144.3); face(crew[0], 'neutral'); pose(crew[0], { armR: -1.4 });
    cam(-3.8, 146.0, ZT + 1.2, 2.4, 145.3, ZT + 3.6, 45); }
  else if (t < cs(3)) { leo.visible = false; if (t < cs(2) + (cs(3) - cs(2)) * 0.5) cam(SW.x - 0.2, 145.3, SW.z - 3.2, SW.x - 0.95, 145.4, SW.z - 1.8, 32); else cam(SW.x + 0.9, 145.2, SW.z - 2.6, SW.x + 0.15, 145.1, SW.z - 1.75, 28); }
  else { stand(leo, 5.6, ZT + 7.4, 2.6, 144.3); crewBlanket.visible = true; face(leo, 'scared'); pose(leo, { headX: 0.45 }); crew.forEach((c, i) => stand(c, -2.5 - i * 1.4, ZT + 1.5, 0.8)); const k = ease(prog(t, cs(3), D));
    camLerp([1.4, 144.8, ZT + 4.4, SW.x - 0.95, 144.6, SW.z - 2.0, 45], [2.6, 146.2, ZT + 3.0, SW.x - 0.95, 144.8, SW.z - 2.0, 45], k); }
  return () => { vignette(0.3); if (t > 0.3) hud('RESCUED', t, 0.4, 70, TOPY - 10, 64, '#69db7c');
    if (t > cs(2) + 0.6 && t < cs(3)) hud('LOCKED ALL NIGHT', t, cs(2) + 0.7, W / 2, TOPY + 80, 56, '#ff6b6b', 'center');
    caption(this_caps, t); };
};

S[9] = (t, D) => { // the security video: the boy beside him all night; FIND ME; subscribe
  const foot = t > cs(1) && t < cs(4) - 0.9;
  if (!foot) { // the control room
    setSky('groom'); fogR(30, 80); room.visible = true; roomLight.intensity = 3; monLight.intensity = 2; drawMonitor(t);
    stand(chief, ROOM.x + 0.1, ROOM.z - 1.3, Math.PI, ROOM.y + 0.05); pose(chief, { sit: true, armL: -1.3, armR: -1.3 }); chief.position.y = ROOM.y + 0.32; face(chief, t > cs(4) ? 'worried' : 'neutral');
    stand(leo, ROOM.x + 0.95, ROOM.z - 0.6, Math.PI + 0.25, ROOM.y + 0.05); crewBlanket.visible = true; pack.visible = false; face(leo, t > cs(4) - 0.9 ? 'scared' : 'worried'); pose(leo, { headX: 0.25 });
    if (t < cs(1)) cam(ROOM.x - 0.9, ROOM.y + 2.0, ROOM.z + 0.9, ROOM.x + 0.1, ROOM.y + 1.35, ROOM.z - 2.5, 48);
    else if (t < cs(4) + 1.5) { const lp = leo.position; const k = ease(prog(t, cs(4) - 0.9, cs(4) + 1.5)); cam(lp.x - 0.3 - k * 0.1, lp.y + 1.55, lp.z - 1.6 + k * 0.4, lp.x, lp.y + 1.5, lp.z, 36); }
    else { cam(ROOM.x - 1.4, ROOM.y + 1.9, ROOM.z + 1.6, ROOM.x + 0.4, ROOM.y + 1.3, ROOM.z - 1.6, 50); }
  } else { // the footage: from the car's ceiling camera, night
    setSky('gdark'); fogR(10, 120); placeCar(ZMID - 1.6); terrain.visible = cable.visible = true; carLights(0, t); carLight.position.set(0.1, 0.75, 0.2); carLight.intensity = 4.5; fillLight.intensity = 2.5;
    drawHand(1, 0); drawCrack(1); packLoose.visible = true; packLoose.position.set(-CW + 0.2, 0.32, -0.35); packLoose.rotation.set(0, Math.PI / 2, 0); pack.visible = false;
    sitLeo({ armL: -0.9, armR: -0.9 + Math.sin(t * 30) * 0.03 }); silver.visible = true; face(leo, 'sleep'); leo.position.x += Math.sin(t * 25) * 0.004;
    const showBoy = t > cs(2) - 0.2; boy.visible = showBoy; if (showBoy) { inCar(boy, 0.35, -0.67, -(CW - 0.33), 0); const look = ease(prog(t, cs(3), cs(3) + 0.8));
      pose(boy, { sit: true, armL: -0.9 - look * 0.0, armLz: -1.0, armR: -0.4, headX: -0.55 * look, headY: 0.55 * look }); face(boy, 'neutral'); }
    const z = t < cs(2) ? 0 : ease(prog(t, cs(2), cs(3) + 0.8)); const zz = t > cs(3) ? ease(prog(t, cs(3), cs(4) - 0.9)) : 0;
    _a.set(-0.1, -0.05, -(CW - 0.33)).lerp(new THREE.Vector3(0.2, -0.15, -(CW - 0.33)), z).lerp(new THREE.Vector3(0.35, 0.05, -(CW - 0.33)), zz);
    camIn(CAMP.x, CAMP.y, CAMP.z, _a.x, _a.y, _a.z, lerp(lerp(68, 40, z), 22, zz));
  }
  return () => { if (foot) { footageFX(t, '02:1' + (4 + Math.floor(t / 3)) + ':0' + (Math.floor(t * 3) % 10)); if (t > cs(3) + 1.2) { const k = ease(prog(t, cs(3) + 1.2, cs(3) + 1.6)); g2.save(); g2.globalAlpha = k * (0.75 + 0.25 * Math.sin(t * 9)); strokeText('FIND ME', W / 2, H * 0.3, fit('FIND ME', 130, W * 0.86), '#e9ecef', 'center', 0.1); g2.restore(); } }
    else vignette(0.4);
    if (t > cs(4) + 0.3) { const k = ease(prog(t, cs(4) + 0.3, cs(4) + 0.6)); g2.save(); g2.translate(W / 2, H * 0.28); g2.scale(k, k); strokeText('THE 7TH TIME...', 0, -95, fit('THE 7TH TIME...', 70, W * 0.86), '#ffd43b', 'center');
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: WHO'S WITH ME?
  world('gnight', 'gnight', 0, 30, 380); placeCar(ZMID, 0.02); carLights(1, t); drawHand(1, 1); glowBox.visible = false;
  sitLeo({ armL: -0.75, armR: -0.75, armLz: -0.15, armRz: 0.15, headY: -0.6 }); face(leo, 'scared'); precip(2, 0.6, 'rain', 3);
  if (VERT) camIn(1.9, 0.6, 3.6, -0.1, -0.2, -0.6, 44); else camIn(2.2, 1.0, 4.1, -0.9, -0.5, -0.5, 42);
  return () => { vignette(0.45);
    g2.save(); g2.translate(W * (VERT ? 0.5 : 0.27), H * (VERT ? 0.2 : 0.32)); g2.rotate(-0.05); strokeText("WHO'S", 0, 0, VERT ? 130 : 150, '#fff', 'center', 0.14); strokeText('WITH ME?', 0, VERT ? 125 : 140, fit('WITH ME?', VERT ? 120 : 140, VERT ? W * 0.9 : W * 0.5), '#ff3b3b', 'center', 0.14); g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips
  world('gdawn', 'gdawn', 0, 60, 520); placeCar(ZT); carLights(1, t); stand(leo, 1.4, ZT + 2.4, 0.2, 144.3); crewBlanket.visible = true; pack.visible = false; face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  const lp = leo.position; cam(lp.x + 1.4, lp.y + 1.4, lp.z + 5.4, lp.x - 0.4, lp.y + 1.5, lp.z, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};

let this_caps = [];
export let TIMING = [];
export async function init() {
  await document.fonts.load('40px "Lucky"');
  signTex.userData.draw();
  TIMING = await (await fetch(new URL('./timing.json', import.meta.url))).json();
  let acc = 0; TIMING.forEach(s => { s.t0 = acc; acc += s.duration; }); return acc;
}
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; water.visible = false; heldOff(); scene.children.forEach(o => { if (o.userData.isClouds) o.visible = false; });
  [leo, boy, chief, ...crew].forEach(c => { face(c, 'neutral'); scene.add(c); c.rotation.set(0, 0, 0); });
  setFlash(0); setRain(t, false); fogR(80, 320); shake = 0;
  carLight.intensity = 0; carLight.position.set(0, 0.8, 0); fillLight.intensity = 0; dayFill.intensity = 0; phoneLight.intensity = 0; torch.intensity = 0; roomLight.intensity = 0; monLight.intensity = 0; glowBox.visible = false;
  spray.visible = false; packLoose.visible = false; roofPrints.visible = false; cablePrints.visible = false; snowPrints.visible = false; drawHand(0, 0); drawCrack(0); redDotM.color.setRGB(0.9, 0.08, 0.08);
  sheave.rotation.x = 0; lever.rotation.x = 0;
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  water.visible = false;
  [carLight, fillLight, dayFill, phoneLight, torch, roomLight, monLight].forEach(l => { l.visible = l.intensity > 0; });
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
