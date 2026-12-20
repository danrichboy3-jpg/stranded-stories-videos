import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setClouds, setWater, setRain,
  makeBoat, makeLeo, face, pose, box, mat, island, water, PRESETS } from '../../engine/engine.js';

// Episode 2: stranded on a breaking ice floe (Arctic). Water level is 0; the floe's top is at FY.
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- arctic skies ----------
PRESETS.polar = { top: 0x6fa8e6, bot: 0xe3f0fa, fog: 0xdbe8f3, sun: 2.0, sunC: 0xfff6e8, hemi: 1.0, water: 0x1b4f72, disc: 0xfff6d0, discY: 25 };
PRESETS.pfog = { top: 0xbfc9d2, bot: 0xd9e0e6, fog: 0xd3dbe2, sun: 0.9, sunC: 0xffffff, hemi: 1.15, water: 0x2b4d63, disc: 0x000000, discY: -60 };
PRESETS.pdusk = { top: 0x34407e, bot: 0xf2a07a, fog: 0xd99b8a, sun: 1.5, sunC: 0xffb37a, hemi: 0.85, water: 0x22406a, disc: 0xffc27a, discY: 10 };
PRESETS.pdawn = { top: 0x7d95d6, bot: 0xffd9b8, fog: 0xf0d6c4, sun: 1.7, sunC: 0xffdcb0, hemi: 0.9, water: 0x24507a, disc: 0xffe2a8, discY: 10 };
PRESETS.nfog = { top: 0x0c1220, bot: 0x1a2333, fog: 0x1a2333, sun: 0.2, sunC: 0x8fa8ff, hemi: 0.3, water: 0x0a1626, disc: 0x000000, discY: -60 };
function fogR(near, far) { scene.fog.near = near; scene.fog.far = far; }
function nightWater() { water.material.color.set(0x08182e); }

// ---------- the ice floe (voxel cells) ----------
const FY = 0.45, GR = 18;
const crackX = z => 0.5 + 0.55 * Math.sin(z * 0.9) + 0.25 * Math.sin(z * 2.3 + 1);
const CELLS = []; { const r = rnd(21); for (let x = -GR; x <= GR; x++) for (let z = -GR; z <= GR; z++) CELLS.push({ x, z, n: (r() - 0.5) * 1.8, c: r(), j: r() }); }
const floeIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1.4, 1), mat(0xffffff, { roughness: 0.75 }), CELLS.length);
floeIM.castShadow = true; floeIM.receiveShadow = true;
{ const col = new THREE.Color(); CELLS.forEach((c, i) => { col.setHSL(0.56, 0.3 + c.j * 0.2, 0.84 + c.c * 0.12); floeIM.setColorAt(i, col); }); }
scene.add(floeIM);
const dummy = new THREE.Object3D();
// R: floe radius; R0: radius before chunks broke off; RA: radius of Leo's half; gap: how far half B has moved (+x)
function setFloe({ R = 12, R0 = null, RA = null, gap = 0, split = false, t = 0 } = {}) {
  floeIM.visible = true; R0 = R0 ?? R;
  CELLS.forEach((c, i) => {
    const d = Math.hypot(c.x, c.z) + c.n; const B = split && c.x > crackX(c.z); const Rs = B ? R : (RA ?? R);
    let px = c.x + (B ? gap : 0), pz = c.z, py = FY - 0.7, ry = 0, s = 1;
    if (d > Rs) {
      if (d <= R0) { const ex = d - Rs; if (ex > 5) s = 0; else { const L = Math.hypot(c.x, c.z) || 1; px += c.x / L * ex * 1.3; pz += c.z / L * ex * 1.3; py -= 0.08 * ex + Math.sin(t * 1.3 + c.j * 6) * 0.04; ry = c.n * ex * 0.25; s = 0.92; } }
      else if (c.c < 0.07) { px += c.n * 0.6; pz += (c.j - 0.5) * 0.8; py -= 0.15 + Math.sin(t * 1.1 + c.j * 6) * 0.04; ry = c.n; s = 0.75; }
      else s = 0;
    }
    dummy.position.set(px, py, pz); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); floeIM.setMatrixAt(i, dummy.matrix);
  });
  floeIM.instanceMatrix.needsUpdate = true;
}
const onB = (x, z) => x > crackX(z);
// chunks further out
const chunks = new THREE.Group(); { const r = rnd(9); const cm = mat(0xe9f3fb, { roughness: 0.8 });
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = 22 + r() * 70; const w = 1 + r() * 3; const b = box(w, 1.2, w * (0.6 + r() * 0.8), cm); b.position.set(Math.cos(a) * d, FY - 0.75, Math.sin(a) * d); b.rotation.y = r() * 3; chunks.add(b); } }
scene.add(chunks);
const farFloe = box(16, 1.4, 9, mat(0xd6e6f3, { roughness: 0.8 })); scene.add(farFloe);

// crack line (drawn on the surface before the halves separate)
const crack = new THREE.Group(); { const cm = new THREE.MeshBasicMaterial({ color: 0x0b1e33 });
  for (let z = -14; z < 14; z += 0.5) { const x1 = crackX(z), x2 = crackX(z + 0.5); const L = Math.hypot(x2 - x1, 0.5); const s = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, L + 0.05), cm);
    s.position.set((x1 + x2) / 2, FY + 0.02, z + 0.25); s.rotation.y = Math.atan2(x2 - x1, 0.5); s.userData.z = z + 0.25; crack.add(s); } }
scene.add(crack);
function showCrack(z0, len) { crack.visible = len > 0; crack.children.forEach(s => s.visible = Math.abs(s.userData.z - z0) < len); }

// ---------- props ----------
const bagM = mat(0xff6a00);
function makeBag() { const g = new THREE.Group(); const b = box(0.7, 0.42, 0.42, bagM); b.position.y = 0.21; g.add(b); const st = box(0.72, 0.06, 0.1, mat(0x222831)); st.position.set(0, 0.36, 0.0); g.add(st);
  const z = box(0.6, 0.03, 0.04, mat(0xdee2e6)); z.position.set(0, 0.43, 0.12); g.add(z); scene.add(g); return g; }
const bag = makeBag();
const ropeM = mat(0xd9c38c);
function makeCoil() { const m = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 4, 10), ropeM); m.rotation.x = Math.PI / 2; m.castShadow = true; const g = new THREE.Group(); g.add(m); scene.add(g); return g; }
const coil = makeCoil();
const tarpFold = box(0.6, 0.1, 0.4, mat(0x4dabf7)); scene.add(tarpFold);
const stove = new THREE.Group(); { const b = box(0.36, 0.14, 0.36, mat(0x868e96, { metalness: 0.4 })); b.position.y = 0.07; stove.add(b);
  const fl = box(0.22, 0.05, 0.22, new THREE.MeshBasicMaterial({ color: 0x4dabf7 })); fl.position.y = 0.17; stove.add(fl); stove.userData.flame = fl;
  const pl = new THREE.PointLight(0xffa94d, 0, 7); pl.position.y = 0.6; stove.add(pl); stove.userData.light = pl; } scene.add(stove);
const fuel = new THREE.Group(); { const b = box(0.26, 0.36, 0.16, mat(0xc92a2a)); b.position.y = 0.18; fuel.add(b); const cap = box(0.08, 0.08, 0.08, mat(0x343a40)); cap.position.set(0.07, 0.4, 0); fuel.add(cap); } scene.add(fuel);
function makePot() { const g = new THREE.Group(); const m = mat(0xadb5bd, { metalness: 0.5, roughness: 0.35 });
  [[0, 0.02, 0, 0.36, 0.04, 0.36], [0, 0.16, 0.17, 0.36, 0.28, 0.03], [0, 0.16, -0.17, 0.36, 0.28, 0.03], [0.17, 0.16, 0, 0.03, 0.28, 0.36], [-0.17, 0.16, 0, 0.03, 0.28, 0.36]].forEach(([x, y, z, a, b, c]) => { const p = box(a, b, c, m); p.position.set(x, y, z); g.add(p); });
  const snow = box(0.3, 0.3, 0.3, mat(0xffffff)); snow.position.y = 0.2; g.add(snow); const wat = box(0.31, 0.02, 0.31, mat(0x74c0fc, { roughness: 0.1 })); wat.position.y = 0.06; g.add(wat);
  g.userData = { snow, wat }; scene.add(g); return g; }
const pot = makePot();
const bars = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = box(0.3, 0.06, 0.13, mat(i % 2 ? 0xfab005 : 0xf59f00)); b.position.set(0, 0.03, i * 0.17); bars.add(b); } scene.add(bars);
function makeFlareGun() { const g = new THREE.Group(); const m = mat(0xff922b); const b = box(0.36, 0.13, 0.12, m); g.add(b); const h = box(0.1, 0.2, 0.1, m); h.position.set(-0.12, -0.13, 0); g.add(h);
  const tip = box(0.06, 0.09, 0.09, mat(0x343a40)); tip.position.set(0.2, 0, 0); g.add(tip); scene.add(g); return g; }
const flareGun = makeFlareGun();
const post = box(0.25, 1.0, 0.25, mat(0x495057)); scene.add(post);

// snow-block wall (camp)
const CAMP = { x: 0.4, z: -1.2, r: 1.7 };
const wall = new THREE.Group(); { const sm = mat(0xf8fbff, { roughness: 0.9 }); const N = 9;
  for (let row = 0; row < 2; row++) for (let i = 0; i < N; i++) { const a = Math.PI * (1.05 + 0.9 * (i + row * 0.5) / (N - 1)); if (row && i === N - 1) continue;
    const b = box(0.78, 0.5, 0.42, sm); const x = CAMP.x + Math.cos(a) * CAMP.r, z = CAMP.z + Math.sin(a) * CAMP.r; b.position.set(x, FY + 0.25 + row * 0.5, z); b.rotation.y = -a + Math.PI / 2;
    b.userData = { x, z, base: b.position.clone(), order: row * N + i }; wall.add(b); } }
scene.add(wall);
const tarp = box(3.4, 0.06, 2.0, mat(0x4dabf7, { side: THREE.DoubleSide })); scene.add(tarp);
function showWall(n = 99, gap = 0, t = 0) { wall.visible = true; wall.children.forEach(b => { b.visible = b.userData.order < n; b.position.copy(b.userData.base); if (gap && onB(b.userData.x, b.userData.z)) b.position.x += gap; }); }
const hole = box(0.95, 0.03, 0.95, new THREE.MeshBasicMaterial({ color: 0x07182b })); scene.add(hole);
const HOLE = { x: -2.6, z: 2.4 };

function makeSeal() { const g = new THREE.Group(); const m = mat(0x7d8597), m2 = mat(0x9aa3b5); const body = box(0.6, 0.9, 0.55, m); body.position.y = 0.0; g.add(body);
  const head = box(0.5, 0.42, 0.5, m2); head.position.y = 0.6; g.add(head); const eyeM = new THREE.MeshBasicMaterial({ color: 0x111111 });
  [-0.12, 0.12].forEach(x => { const e = box(0.1, 0.12, 0.04, eyeM); e.position.set(x, 0.66, 0.26); g.add(e); g.userData.eyes = (g.userData.eyes || []).concat(e); });
  const nose = box(0.14, 0.08, 0.06, eyeM); nose.position.set(0, 0.54, 0.27); g.add(nose); scene.add(g); return g; }
const seal = makeSeal();

function makeBear() { const g = new THREE.Group(); const m = mat(0xf2dfb6), dk = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const body = box(2.6, 1.25, 1.2, m); body.position.y = 1.45; g.add(body); const head = box(0.8, 0.65, 0.7, m); head.position.set(1.6, 1.55, 0); g.add(head);
  const nose = box(0.12, 0.14, 0.2, dk); nose.position.set(2.02, 1.5, 0); g.add(nose); [-0.25, 0.25].forEach(z => { const e = box(0.18, 0.18, 0.14, m); e.position.set(1.5, 1.95, z); g.add(e); });
  const legs = []; [[0.9, 0.4], [0.9, -0.4], [-0.9, 0.4], [-0.9, -0.4]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 1.0, z); const l = box(0.42, 1.0, 0.42, m); l.position.y = -0.5; p.add(l); g.add(p); legs.push(p); });
  g.userData.legs = legs; scene.add(g); return g; }
const bear = makeBear();

const boat = makeBoat(); // plain red hull, no name
const beamGeo = new THREE.CylinderGeometry(2.6, 0.25, 1, 14, 1, true); beamGeo.translate(0, 0.5, 0); beamGeo.rotateX(Math.PI / 2);
const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff3bf, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); scene.add(beam);
const farLight = box(1.4, 1.4, 1.4, new THREE.MeshBasicMaterial({ color: 0xffe066, fog: false })); scene.add(farLight);
const flare = new THREE.Group(); { const f = box(0.3, 0.3, 0.3, new THREE.MeshBasicMaterial({ color: 0xff3b3b, fog: false })); flare.add(f);
  for (let i = 1; i < 6; i++) { const s = box(0.14, 0.4, 0.14, new THREE.MeshBasicMaterial({ color: 0xffa8a8, transparent: true, opacity: 0.7 - i * 0.12 })); s.position.y = -i * 0.45; flare.add(s); }
  const pl = new THREE.PointLight(0xff4040, 0, 80, 1.2); flare.add(pl); flare.userData.pl = pl; } scene.add(flare);
const loop = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 4, 10), ropeM); scene.add(loop);
const splashFX = new THREE.Group(); { const m = mat(0xf1f8ff); for (let i = 0; i < 10; i++) splashFX.add(box(0.14, 0.14, 0.14, m)); } scene.add(splashFX);
function splash(x, z, age) { if (age < 0 || age > 0.8) return; splashFX.visible = true; splashFX.position.set(x, 0, z);
  splashFX.children.forEach((b, i) => { const a = i / 10 * Math.PI * 2; const r = age * 1.4; b.position.set(Math.cos(a) * r, 0.1 + age * 2.2 - age * age * 4.2, Math.sin(a) * r); b.scale.setScalar(1 - age); }); }

// rope as a sagging line of boxes
const rope = new THREE.Group(); for (let i = 0; i < 16; i++) rope.add(box(0.06, 0.06, 1, ropeM)); scene.add(rope);
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function ropeLine(A, B, sag) { rope.visible = true; const P = k => new THREE.Vector3(lerp(A.x, B.x, k), lerp(A.y, B.y, k) - Math.sin(Math.PI * k) * sag, lerp(A.z, B.z, k));
  rope.children.forEach((s, i) => { const p = P(i / 16), q = P((i + 1) / 16); s.position.copy(p).add(q).multiplyScalar(0.5); s.scale.z = p.distanceTo(q) + 0.02; s.lookAt(q); }); }

// wheelhouse (scene 11)
const room = new THREE.Group(); const radarC = document.createElement('canvas'); radarC.width = radarC.height = 256; const radarTex = new THREE.CanvasTexture(radarC); radarTex.colorSpace = THREE.SRGBColorSpace;
{ const fl = box(12, 0.2, 10, mat(0x6b4f3a)); fl.position.y = -0.1; room.add(fl); const wl = box(12, 7, 0.3, mat(0xced4da)); wl.position.set(0, 3.5, -3.2); room.add(wl);
  const side = box(0.3, 7, 10, mat(0xadb5bd)); side.position.set(-4.2, 3.5, 0); room.add(side); const side2 = side.clone(); side2.position.x = 4.2; room.add(side2);
  const back = box(12, 7, 0.3, mat(0xced4da)); back.position.set(0, 3.5, 3.6); room.add(back); const door = box(1.6, 3.4, 0.1, mat(0x8a5a2b)); door.position.set(-1.5, 1.7, 3.42); room.add(door);
  const win = box(6, 1.6, 0.1, new THREE.MeshBasicMaterial({ color: 0x1a2333 })); win.position.set(0.5, 4.3, -3.0); room.add(win);
  const con = box(4.2, 1.9, 1.2, mat(0x343a40)); con.position.set(0, 0.95, -2.4); room.add(con);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: radarTex })); scr.position.set(0, 2.45, -2.25); scr.rotation.x = -0.35; room.add(scr);
  const bez = box(1.5, 1.5, 0.08, mat(0x212529)); bez.position.set(0, 2.44, -2.3); bez.rotation.x = -0.35; room.add(bez);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 12), mat(0x8a5a2b)); wheel.position.set(1.4, 2.4, -1.75); wheel.rotation.x = -0.2; room.add(wheel);
  const lamp = new THREE.PointLight(0xffd8a8, 18, 14); lamp.position.set(0.5, 5.5, 0.5); room.add(lamp); }
scene.add(room);
function drawRadar(t, bx) { const x = radarC.getContext('2d'); x.fillStyle = '#03160c'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(80,255,140,0.35)'; x.lineWidth = 2;
  [40, 80, 120].forEach(r => { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(128, 8); x.lineTo(128, 248); x.moveTo(8, 128); x.lineTo(248, 128); x.stroke();
  x.fillStyle = 'rgba(80,255,140,0.45)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const ax = ((i * 64 + t * 18) % 256), ay = 50 + j * 78; x.beginPath(); x.moveTo(ax, ay - 7); x.lineTo(ax + 12, ay); x.lineTo(ax, ay + 7); x.fill(); }
  const a = t * 2.2; x.strokeStyle = 'rgba(120,255,170,0.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); x.stroke();
  x.fillStyle = '#b6ffcf'; x.fillRect(122, 122, 12, 12);
  x.fillStyle = '#ffec99'; x.beginPath(); x.arc(170, 96, 8, 0, 7); x.fill();
  x.fillStyle = '#ff6b6b'; x.beginPath(); x.arc(bx, 104, 8, 0, 7); x.fill(); radarTex.needsUpdate = true; }

// ---------- cast ----------
const leo = makeLeo(); const LU = leo.userData;
{ const jacket = LU.body.children[2]; jacket.material.color.set(0xff7b00); jacket.scale.set(1.08, 1.04, 1.15);
  const collar = box(1.6, 0.35, 1.2, mat(0xe8590c)); collar.position.y = 4.05; LU.body.add(collar);
  const hat = box(1.5, 0.6, 1.5, mat(0x2b2f3a)); hat.position.y = 1.45; LU.headG.add(hat); const band = box(1.55, 0.22, 1.55, mat(0x3b4252)); band.position.y = 1.2; LU.headG.add(band);
  const glove = mat(0x2b2f3a); LU.armL.children[1].material = glove; LU.armR.children[1].material = glove; }
const capt = makeLeo(); { const u = capt.userData; u.body.children[2].material.color.set(0x1f2a44); u.legL.children[0].material.color.set(0x2d2d2d); u.headG.children[1].material.color.set(0x9aa0a6);
  const beard = box(1.25, 0.6, 0.3, mat(0xb0b5ba)); beard.position.set(0, 0.25, 0.62); u.headG.add(beard); const cap = box(1.5, 0.35, 1.5, mat(0x1f2a44)); cap.position.y = 1.45; u.headG.add(cap); }
// held props (arm space; body is scaled 0.36)
const heldCoil = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.16, 4, 10), ropeM); heldCoil.position.set(0, -2.2, 0.8); LU.armR.add(heldCoil);
const heldPot = makePot(); scene.remove(heldPot); heldPot.scale.setScalar(2.6); heldPot.position.set(0, -2.6, 0.9); heldPot.rotation.x = -1.4; LU.armR.add(heldPot);
const heldCan = fuel.clone(); heldCan.scale.setScalar(2.6); heldCan.position.set(0, -2.3, 0.6); heldCan.rotation.x = -1.5; LU.armR.add(heldCan);
const heldGun = makeFlareGun(); scene.remove(heldGun); heldGun.scale.setScalar(2.6); heldGun.position.set(0, -2.3, 0.6); heldGun.rotation.set(0, Math.PI / 2, -Math.PI / 2); LU.armR.add(heldGun);
const heldRope = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 3), ropeM); heldRope.position.set(0, -2.2, 1.4); LU.armR.add(heldRope);
const blanket = box(2.5, 2.4, 1.4, mat(0x7c8aa0)); blanket.position.y = 3.0; LU.body.add(blanket);
const mug = box(0.5, 0.6, 0.5, mat(0xe9ecef)); mug.position.set(0, -2.2, 0.6); LU.armR.add(mug);
function heldOff() { heldCoil.visible = heldPot.visible = heldCan.visible = heldGun.visible = heldRope.visible = blanket.visible = mug.visible = false; }
function stand(x, z, ry = 0, y = FY) { leo.visible = true; leo.position.set(x, y, z); leo.rotation.y = ry; }
function lieFlat() { const u = LU; u.body.rotation.x = Math.PI / 2; u.body.position.y = 0.55; }
const face2 = (dx, dz) => Math.atan2(dx, dz);

const ALL = [leo, capt, floeIM, chunks, farFloe, crack, bag, coil, tarpFold, stove, fuel, pot, bars, flareGun, post, wall, tarp, hole, seal, bear, boat, beam, farLight, flare, loop, splashFX, rope, room];
const camT = new THREE.Vector3();
let shake = 0;
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); const s = shake; camera.position.set(px + Math.sin(T_ * 61) * s, py + Math.sin(T_ * 47) * s, pz); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
let T_ = 0;
const cs = i => (this_caps[i] ? this_caps[i].start : 0);

// ---------- overlay ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
function strokeText(txt, x, y, size, fill = '#fff', align = 'center', lw = 0.16) {
  g2.font = `${size}px "Lucky"`; g2.textAlign = align; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size * lw; g2.strokeStyle = '#111'; g2.strokeText(txt, x, y); g2.fillStyle = fill; g2.fillText(txt, x, y);
}
function fit(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const w = g2.measureText(txt).width; return w > maxW ? size * maxW / w : size; }
function wrap(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g2.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
function caption(caps, t) {
  const c = caps.find(c => t >= c.start - 0.05 && t < c.end + 0.3); if (!c) return;
  const size = VERT ? 46 : 40, lines = wrap(c.text.toUpperCase(), size, W * 0.86); const k = ease(prog(t, c.start - 0.05, c.start + 0.12));
  const baseY = VERT ? H * 0.70 : H - 70; lines.forEach((l, i) => { g2.save(); g2.globalAlpha = k; strokeText(l, W / 2, baseY - (lines.length - 1 - i) * 48 + (1 - k) * 10, size, '#fff'); g2.restore(); });
}
function hud(txt, t, t0, x = 70, y = 70, size = 64, color = '#ffd43b', align = 'left') { if (t < t0) return; const k = clamp((t - t0) / 0.25); const s = 1 + Math.sin(k * Math.PI) * 0.25;
  if (align === 'center') size = fit(txt, size, W * 0.78);
  g2.save(); g2.translate(x, y); g2.scale(s, s); strokeText(txt, 0, 0, size, color, align); g2.restore(); }
function popItem(txt, t, t0, i) { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.3)); const x = W - 40, y = (VERT ? 170 : 110) + i * 58;
  g2.save(); g2.globalAlpha = k; g2.translate(x + (1 - k) * 80, y); g2.fillStyle = 'rgba(20,20,30,0.75)'; g2.strokeStyle = '#ffd43b'; g2.lineWidth = 4;
  g2.font = '28px "Lucky"'; const w = g2.measureText(txt).width + 36; g2.beginPath(); g2.roundRect(-w, -22, w, 44, 10); g2.fill(); g2.stroke(); strokeText(txt, -w / 2, 2, 28, '#fff', 'center', 0.1); g2.restore(); }
function vignette(a = 0.35) { const gr = g2.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function fade(a, col = '0,0,0') { if (a <= 0) return; g2.fillStyle = `rgba(${col},${clamp(a)})`; g2.fillRect(0, 0, W, H); }
const TOPY = VERT ? 200 : 150;

// ---------- scenes ----------
const S = {};
const R1 = 12, R3 = 6.5, RCAR = 2.6;
const BAG = { x: 1.8, z: 0.4 };

S[1] = (t, D) => { // hook: day 5, a crack between his boots
  const dawn = ease(prog(t, 1.0, 7.5)); setSky('night', 'pdawn', dawn); if (dawn < 0.5) nightWater(); setWater(t, 0, 0.5);
  setFloe({ R: RCAR, t }); chunks.visible = true;
  const lx = crackX(0); stand(lx, 0.1, 0.35 + Math.sin(t * 0.6) * 0.25);
  bag.visible = true; bag.position.set(-0.9, FY, 0.9); bag.rotation.y = 0.4; coil.visible = true; coil.position.set(-0.6, FY + 0.06, -0.9);
  const cr = cs(2) + 1.6; const ck = ease(prog(t, cr, cr + 0.9)); showCrack(0.1, ck * 3.2);
  face(leo, t > cr ? 'scared' : 'worried'); pose(leo, t > cr ? { armL: -0.6, armR: -0.6, armLz: -0.4, armRz: 0.4, headX: 0.5 } : { headX: 0.1, armL: 0.1 * Math.sin(t * 2), armR: -0.1 * Math.sin(t * 2) });
  shake = t > cr && t < cr + 0.6 ? 0.08 : 0;
  if (t < cr - 0.4) camLerp([3, 20, 15, 0, 0, 0, 45], [5.5, 6, 8, lx, 1.0, 0, 42], ease(prog(t, 0, cr - 0.4)));
  else cam(lx + 1.6, FY + 0.7, 2.4, lx, FY + 0.2, -0.2, 42);
  if (t > cr && t < cr + 0.2) setFlash(0.5);
  return () => { vignette(0.4); hud('DAY 5', t, 0.25);
    if (t > D - 1.7) { const k = ease(prog(t, D - 1.7, D - 1.4)); g2.save(); g2.globalAlpha = k; const sz = fit('STRANDED ON THE ICE', 96, W * 0.9); strokeText('STRANDED ON THE ICE', W / 2, H * 0.4, sz * (1.2 - 0.2 * k), '#e7f5ff', 'center', 0.14); g2.restore(); }
    else caption(this_caps, t); };
};

S[2] = (t, D) => { // how it started: the boat, the fog, the line
  const fogK = ease(prog(t, cs(3), cs(4))); setSky('polar', 'pfog', fogK); setClouds(t, 0);
  setWater(t, 0, 0.5); setFloe({ R: R1, t }); chunks.visible = true;
  const away = Math.max(0, t - cs(6) - 0.3); const thick = ease(prog(t, cs(7), D - 0.8));
  fogR(lerp(80, 6, fogK) - thick * 3, lerp(320, 40, fogK) - thick * 20);
  boat.visible = true; boat.position.set(15.6 + away * away * 0.25 + away * 0.6, -0.2 + Math.sin(t * 1.2) * 0.06, 0); boat.rotation.set(0, Math.PI / 2, Math.sin(t) * 0.02);
  post.visible = true; post.position.set(10.2, FY + 0.5, 0);
  const cleat = new THREE.Vector3(boat.position.x - 1.6, 1.4, 0);
  if (t < cs(4)) { // on deck
    stand(14.6, -0.6, -Math.PI / 2 - 0.5, 1.3); heldCoil.visible = true; heldCoil.rotation.z = t * 3; face(leo, t < cs(2) ? 'neutral' : 'determined');
    pose(leo, { armR: -1.1 + Math.sin(t * 5) * 0.4, armL: -0.9 + Math.cos(t * 5) * 0.3 });
    ropeLine(new THREE.Vector3(10.2, FY + 0.9, 0), cleat, 0.25);
    if (t < cs(3)) cam(10.8, 3.0, 2.6, 14.6, 2.0, -0.6, 40); else camLerp([22, 7, 12, 12, 1.5, 0, 45], [26, 9, 16, 11, 1.5, 0, 45], prog(t, cs(3), cs(4)));
  } else { // on the ice at the mooring post
    const wk = prog(t, cs(4), cs(4) + 2.4); const x = lerp(12.6, 10.6, wk), z = lerp(1.0, 0.3, wk); stand(x, z, face2(-1, -0.35));
    const slack = t > cs(6); face(leo, t > cs(5) ? 'scared' : 'neutral');
    if (wk < 1) pose(leo, { walk: t * 7, walkAmt: 1 }); else { leo.rotation.y = face2(1, -0.1); pose(leo, { armR: -1.2, armL: -1.1, headX: slack ? 0.3 : 0 }); }
    const hand = new THREE.Vector3(leo.position.x + 0.45, FY + 0.85, leo.position.z + 0.05);
    if (!slack) ropeLine(wk < 1 ? new THREE.Vector3(10.2, FY + 0.9, 0) : hand, cleat, 0.12);
    else { const k = ease(prog(t, cs(6), cs(6) + 0.6)); ropeLine(hand, new THREE.Vector3(lerp(cleat.x, 12.8, k), lerp(1.4, -0.05, k), 0.2), lerp(0.12, 0.05, k)); }
    shake = t > cs(5) && t < cs(5) + 0.5 ? 0.12 : 0; if (t > cs(5) && t < cs(5) + 0.15) setFlash(0.4);
    if (t < cs(5)) cam(x - 3.5, FY + 2.2, z + 5, x + 1.2, FY + 1.0, z, 42);
    else if (t < cs(6)) cam(leo.position.x - 2.2, FY + 1.6, leo.position.z + 2.6, leo.position.x + 0.3, FY + 1.1, leo.position.z, 40);
    else if (t < cs(7)) cam(leo.position.x + 1.2, FY + 1.9, leo.position.z + 3.4, leo.position.x + 1.6, FY + 0.5, leo.position.z, 40);
    else cam(leo.position.x - 3.0, FY + 2.6, leo.position.z + 3.2, boat.position.x, 1.2, 0, 42);
  }
  return () => { vignette(0.3); if (t > cs(2) && t < cs(3)) hud('6 MONTHS LATER', t, cs(2) + 0.1, W / 2, TOPY, 60, '#fff', 'center'); if (t > cs(3)) hud('DAY 1', t, cs(3) + 0.1); caption(this_caps, t); };
};

const ITEMS = [[tarpFold, -1.6, 1.4], [coil, -0.9, 1.4], [stove, -0.2, 1.4], [fuel, 0.45, 1.4], [pot, 1.1, 1.4], [bars, 1.7, 1.15], [flareGun, 0.0, 2.1]];
function layItems(t, times) { ITEMS.forEach(([o, x, z], i) => { const t0 = times[i]; if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.3)); o.visible = true; o.position.set(x, FY + (1 - k) * 0.5 + (o === coil ? 0.06 : 0) + (o === tarpFold ? 0.05 : 0) + (o === flareGun ? 0.08 : 0), z); o.rotation.set(0, 0, 0); }); }

S[3] = (t, D) => { // taking stock
  setSky('pfog'); fogR(8, 55); setWater(t, 0, 0.4); setFloe({ R: R1, t }); chunks.visible = true;
  bag.visible = true; bag.position.set(-0.4, FY, t < cs(2) ? 0.15 : 0.7); bag.rotation.y = 0;
  const L = this_caps[2] ? this_caps[2] : { start: 0, end: 1 }; const step = (L.end - L.start) / 6;
  const times = [0, 1, 2, 3, 4, 5].map(i => L.start + i * step).concat([cs(3) + 0.3]);
  if (t >= cs(2)) layItems(t, times);
  if (t < cs(1)) { stand(0, 0.2, 0.3); face(leo, 'worried'); pose(leo, { headY: Math.sin(t * 0.8) * 0.6 }); const k = ease(t / cs(1)); camLerp([3, 26, 20, 0, 0, 0, 45], [6, 34, 28, 0, 0, 0, 45], k); }
  else if (t < cs(2)) { stand(-0.4, 1.45, Math.PI); face(leo, 'determined'); pose(leo, { sit: true, armL: -1.0 + Math.sin(t * 8) * 0.2, armR: -1.0, lean: 0.35 }); leo.position.y -= 0.25; cam(1.6, FY + 1.6, -0.8, -0.4, FY + 0.5, 1.0, 40); }
  else if (t < cs(4)) { leo.visible = false; cam(0.1, FY + 3.4, 1.85, 0.1, FY, 1.65, 45); }
  else { // melt snow and drink
    stove.visible = true; stove.position.set(-0.2, FY, 1.4); stove.userData.light.intensity = 3; pot.visible = t < cs(6) + 1.8; pot.position.set(-0.2, FY + 0.19, 1.4);
    const melt = prog(t, cs(4) + 1, cs(6) + 1); pot.userData.snow.scale.set(1, Math.max(0.02, 1 - melt), 1); pot.userData.snow.position.y = 0.05 + 0.15 * (1 - melt); pot.userData.wat.position.y = 0.06 + melt * 0.16;
    stand(-0.25, 2.3, Math.PI); face(leo, t > cs(6) + 1.8 ? 'happy' : 'neutral');
    if (t < cs(6) + 1.8) { pose(leo, { sit: true, armL: -0.9, armR: -0.9 }); leo.position.y -= 0.25; }
    else { heldPot.visible = true; heldPot.userData.snow.visible = false; heldPot.userData.wat.position.y = 0.2; const dr = ease(prog(t, cs(6) + 1.8, cs(6) + 2.6)); pose(leo, { sit: true, armR: -1.2 - dr * 1.2, armL: -0.4, headX: -dr * 0.35 }); leo.position.y -= 0.25; }
    if (t < cs(5) + 0.5 || t > cs(6) + 1.8) cam(1.8, FY + 1.6, 3.6, -0.2, FY + 0.6, 1.8, 40); else cam(-0.2, FY + 0.95, 0.5, -0.2, FY + 0.25, 1.45, 36);
  }
  return () => { vignette(0.25);
    if (t < cs(4)) { ['TARP', 'ROPE', 'CAMP STOVE', 'FUEL CAN x1', 'METAL POT', 'ENERGY BARS x6'].forEach((x, i) => popItem(x, t, times[i], i)); if (t > times[6]) popItem('FLARE GUN: 1 FLARE', t, times[6], 6); }
    if (t > cs(4) && t < cs(6) + 1.5) { hud('RULE #2:', t, cs(4) + 0.2, W / 2, TOPY - 20, 56, '#fff', 'center'); hud('MELT SNOW BEFORE YOU DRINK IT', t, cs(4) + 0.9, W / 2, TOPY + 50, 60, '#4dabf7', 'center');
      if (t > cs(5) + 0.4) hud('EATING SNOW BURNS BODY HEAT', t, cs(5) + 0.4, W / 2, TOPY + 120, 44, '#ff6b6b', 'center'); }
    caption(this_caps, t); };
};

S[4] = (t, D) => { // the wall, night 1
  const night = ease(prog(t, 0.5, cs(1) + 1)); setSky('pdusk', 'night', night); if (night > 0.5) nightWater(); fogR(40, 200); setWater(t, 0, 0.5); setFloe({ R: R1, t }); chunks.visible = true;
  const n = Math.floor(prog(t, 0.6, cs(1) - 0.3) * 17.99); showWall(n);
  stove.visible = true; stove.position.set(0.9, FY, -0.3); stove.userData.light.intensity = night * 4; stove.userData.flame.visible = night > 0.2;
  bag.visible = true; bag.position.set(BAG.x, FY, BAG.z);
  if (t < cs(1)) { const cyc = (t * 0.7) % 1; const a = Math.PI * (1.05 + 0.9 * Math.min(1, n / 17)); stand(CAMP.x + Math.cos(a) * 0.9, CAMP.z + Math.sin(a) * 0.9, a + Math.PI); face(leo, 'determined');
    pose(leo, { lean: 0.5, armL: -1.4 + Math.sin(cyc * 6.28) * 0.4, armR: -1.4 + Math.sin(cyc * 6.28) * 0.4 }); cam(7, 6.5, 8, 0.2, 0.6, -1.2, 45); }
  else { tarp.visible = true; tarp.position.set(CAMP.x, FY + 1.05, CAMP.z - 0.35); tarp.rotation.set(-0.25, 0, 0);
    stand(-0.4, 0.4, Math.PI / 2); face(leo, t > cs(3) ? 'scared' : (t > cs(2) ? 'worried' : 'neutral')); pose(leo, { lie: true, armL: -0.2, armR: -0.2, headX: t > cs(3) ? 0.6 : 0 }); leo.position.y += 0.05; leo.rotation.y = 0;
    if (t < cs(2)) cam(5, 3.2, 5.5, 0.2, 0.8, -0.8, 42);
    else if (t < cs(3)) cam(1.6, FY + 1.0, 1.6, -0.4, FY + 0.3, -0.6, 42);
    else { const k = ease(prog(t, cs(3), D)); camLerp([1.6, FY + 1.0, 1.6, -0.4, FY + 0.4, -1.4, 42], [0.6, FY + 0.85, 0.2, -0.3, FY + 0.6, -2.9, 34], k); }
  }
  return () => { vignette(0.5); if (night > 0.6) hud('NIGHT 1', t, cs(1) + 0.5); caption(this_caps, t); };
};

S[5] = (t, D) => { // the seal and the hole
  const sun = ease(prog(t, 0.3, cs(1))); setSky('night', 'pdawn', sun); if (sun < 0.5) nightWater(); setWater(t, 0, 0.4); setFloe({ R: R1, t }); chunks.visible = true;
  showWall(); tarp.visible = true; tarp.position.set(CAMP.x, FY + 1.05, CAMP.z - 0.35); tarp.rotation.set(-0.25, 0, 0);
  stove.visible = true; stove.position.set(0.9, FY, -0.3); bag.visible = true; bag.position.set(BAG.x, FY, BAG.z);
  hole.visible = true; hole.position.set(HOLE.x, FY + 0.01, HOLE.z);
  const up = t < cs(2) ? ease(prog(t, cs(1) - 0.3, cs(1) + 0.4)) : 1 - ease(prog(t, cs(2) + 0.6, cs(2) + 1.2));
  seal.visible = up > 0.01; seal.position.set(HOLE.x, FY - 0.9 + up * 0.75, HOLE.z); seal.rotation.y = 0.9; seal.userData.eyes.forEach(e => e.scale.y = (t > cs(2) && t < cs(2) + 0.25) ? 0.15 : 1);
  if (t < cs(1)) { stand(-0.4, 0.4, Math.PI); face(leo, 'scared'); pose(leo, { sit: true, armL: -0.9, armR: -0.9, armLz: 0.5, armRz: -0.5 }); leo.position.y -= 0.25; cam(3.5, 2.6, 4.2, -0.2, 0.7, -0.4, 42); }
  else if (t < cs(3)) { stand(-1.0, 1.0, face2(-1.6, 1.4)); face(leo, 'worried'); pose(leo, { lean: 0.15 }); cam(0.3, FY + 1.8, 3.4, HOLE.x, FY + 0.4, HOLE.z, 42); }
  else if (t < cs(4)) { stand(-1.0, 1.0, face2(-1.6, 1.4)); face(leo, 'happy'); pose(leo, { armL: -0.3 + Math.sin(t * 14) * 0.15, armR: -0.3, headX: -0.15 + Math.sin(t * 14) * 0.05 }); const lp = leo.position; cam(lp.x - 1.6, lp.y + 1.5, lp.z + 2.2, lp.x, lp.y + 1.4, lp.z, 36); }
  else if (t < cs(5)) { stand(HOLE.x, HOLE.z - 1.0, 0); face(leo, 'scared'); pose(leo, { lean: 0.45, headX: 0.5 }); cam(HOLE.x + 3.2, FY + 1.9, HOLE.z + 0.6, HOLE.x - 0.1, FY + 0.9, HOLE.z - 0.6, 42); }
  else { stand(HOLE.x, HOLE.z - 1.0, 0); face(leo, 'scared'); pose(leo, { lean: 0.45, headX: 0.5 }); cam(HOLE.x + 2.5, FY + 2.4, HOLE.z + 3.5, HOLE.x, FY + 0.5, HOLE.z - 0.4, 40); }
  return () => { vignette(0.3); hud('DAY 2', t, cs(1) - 0.2);
    if (t > cs(5)) { // cutaway diagram
      const k = ease(prog(t, cs(5), cs(5) + 0.4)); const bw = W * 0.8, bh = VERT ? H * 0.34 : H * 0.42, bx = (W - bw) / 2, by = VERT ? H * 0.16 : H * 0.12;
      g2.save(); g2.globalAlpha = k; g2.fillStyle = 'rgba(10,15,25,0.85)'; g2.beginPath(); g2.roundRect(bx - 8, by - 8, bw + 16, bh + 16, 18); g2.fill();
      const gr = g2.createLinearGradient(0, by + bh * 0.3, 0, by + bh); gr.addColorStop(0, '#1d5a85'); gr.addColorStop(1, '#020812'); g2.fillStyle = gr; g2.fillRect(bx, by + bh * 0.3, bw, bh * 0.7);
      g2.fillStyle = '#b9d9f0'; g2.fillRect(bx, by, bw, bh * 0.3); g2.fillStyle = '#ffffff'; g2.fillRect(bx, by + bh * 0.24, bw * 0.42, bh * 0.08); g2.fillRect(bx + bw * 0.52, by + bh * 0.24, bw * 0.48, bh * 0.08);
      g2.fillStyle = '#ff7b00'; g2.fillRect(bx + bw * 0.25, by + bh * 0.06, bw * 0.05, bh * 0.18); g2.fillStyle = '#f2c79b'; g2.fillRect(bx + bw * 0.252, by + bh * 0.0, bw * 0.045, bh * 0.07);
      if (t > cs(6)) { strokeText('ICE: ARM-THICK', bx + bw * 0.72, by + bh * 0.14, fit('ICE: ARM-THICK', 34, bw * 0.4), '#ffd43b', 'center', 0.12); g2.strokeStyle = '#ffd43b'; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(bx + bw * 0.5, by + bh * 0.235); g2.lineTo(bx + bw * 0.5, by + bh * 0.325); g2.stroke(); }
      strokeText('DEEP OCEAN', bx + bw / 2, by + bh * 0.72, fit('DEEP OCEAN', 48, bw * 0.6), '#74c0fc', 'center', 0.12); g2.restore(); }
    caption(this_caps, t); };
};

S[6] = (t, D) => { // day 3: the bear and the shrinking floe
  setSky('polar'); setClouds(t, 0); const lift = ease(prog(t, 0, cs(1))); fogR(lerp(10, 80, lift), lerp(60, 320, lift)); setWater(t, 0, 0.5);
  const shrink = ease(prog(t, cs(3) + 0.5, D - 0.6)); setFloe({ R: lerp(R1, R3, shrink), R0: R1, t }); chunks.visible = true;
  showWall(); tarp.visible = true; tarp.position.set(CAMP.x, FY + 1.05, CAMP.z - 0.35); tarp.rotation.set(-0.25, 0, 0); stove.visible = true; stove.position.set(0.9, FY, -0.3); bag.visible = true; bag.position.set(BAG.x, FY, BAG.z);
  const BX = -46, BZ = -52; farFloe.visible = true; farFloe.position.set(BX, FY - 0.7, BZ); farFloe.rotation.y = 0.3;
  bear.visible = true; const bw = (t * 0.35) % 12 - 6; bear.position.set(BX + bw * Math.cos(0.3), FY, BZ - bw * Math.sin(0.3) + 3.4); bear.rotation.y = 0.3; bear.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(t * 3 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * 0.35);
  stand(-1.6, 2.0, face2(BX + 1.6, BZ - 2)); face(leo, t > cs(1) ? 'worried' : 'neutral'); pose(leo, { headY: 0 });
  if (t < cs(1)) { const a = 1.0 + t * 0.12; cam(Math.cos(a) * 26, 12, Math.sin(a) * 26, 0, 0, 0, 45); }
  else if (t < cs(2)) cam(-1.2, FY + 2.0, 3.6, bear.position.x, FY + 1.0, bear.position.z, 14);
  else if (t < cs(3)) { const lp = leo.position; cam(lp.x - 1.4, lp.y + 1.6, lp.z - 2.4, lp.x, lp.y + 1.4, lp.z, 38); }
  else cam(0.5, 42, 6, 0, 0, 0, 45);
  return () => { vignette(0.25); hud('DAY 3', t, 0.2);
    if (t > cs(4)) { const k = prog(t, cs(4) + 0.3, cs(4) + 0.9); hud('PARKING LOT', t, cs(4), W / 2, TOPY, 58, '#fff', 'center'); if (k > 0) { g2.save(); g2.strokeStyle = '#ff3b3b'; g2.lineWidth = 10; g2.lineCap = 'round'; const hw = Math.min(W * 0.42, 210); g2.beginPath(); g2.moveTo(W / 2 - hw, TOPY); g2.lineTo(W / 2 - hw + 2 * hw * k, TOPY); g2.stroke(); g2.restore(); }
      if (t > cs(4) + 1.0) hud('TENNIS COURT', t, cs(4) + 1.0, W / 2, TOPY + 75, 64, '#ffd43b', 'center'); }
    caption(this_caps, t); };
};

S[7] = (t, D) => { // day 4: the light on the horizon
  const night = ease(prog(t, cs(2) + 1, cs(3) + 0.3)); setSky('pdusk', 'night', night); if (night > 0.5) nightWater(); setFlash(night * 0.12); fogR(60, 300); setWater(t, 0, 0.4); setFloe({ R: R3, R0: R1, t }); chunks.visible = true;
  showWall(); tarp.visible = true; tarp.position.set(CAMP.x, FY + 1.05, CAMP.z - 0.35); tarp.rotation.set(-0.25, 0, 0); stove.visible = true; stove.position.set(0.9, FY, -0.3); stove.userData.flame.visible = false; bag.visible = true; bag.position.set(BAG.x, FY, BAG.z);
  farLight.visible = t > cs(3) && t < cs(6) + 2.5; farLight.position.set(-70, 1.2, -130 - prog(t, cs(3), D) * 30); farLight.scale.setScalar((Math.sin(t * 5) > -0.3 ? 1 : 0.5) * (1 - prog(t, cs(6), cs(6) + 2.5)));
  if (t < cs(2)) { stand(0.0, 0.6, 0.6); heldCan.visible = true; face(leo, 'worried'); pose(leo, { armR: -1.3 + Math.sin(t * 9) * 0.25, armL: 0, headX: 0.2 }); const lp = leo.position; cam(lp.x + 2.4, lp.y + 1.8, lp.z + 2.6, lp.x + 0.2, lp.y + 1.1, lp.z, 38); }
  else if (t < cs(3)) { stand(-0.3, 0.3, 0.3); face(leo, 'worried'); pose(leo, { sit: true, armL: -1.0, armR: -1.0, armLz: 0.6, armRz: -0.6, headX: 0.2 }); leo.position.y -= 0.25; cam(3.2, 2.2, 3.8, -0.3, 0.9, 0.2, 42); }
  else if (t < cs(4)) { stand(-2.5, 2.5, face2(-68, -133)); face(leo, 'determined'); pose(leo, {}); const lp = leo.position; cam(lp.x + 3.2, lp.y + 2.6, lp.z + 3.4, -70, 2, -140, 42); }
  else { stand(-2.5, 2.5, face2(-68, -133)); heldGun.visible = true; const raise = ease(prog(t, cs(4) + 0.3, cs(4) + 1.0)) * (1 - ease(prog(t, cs(5) + 1.0, cs(5) + 1.8)));
    face(leo, t > cs(5) ? 'worried' : 'determined'); pose(leo, { armR: -0.2 - raise * 2.4, armL: 0, headX: -raise * 0.3 });
    const lp = leo.position; if (t < cs(6)) cam(lp.x - 0.47 * 2.4 + 0.88 * 1.2, lp.y + 1.5, lp.z - 0.88 * 2.4 - 0.47 * 1.2, lp.x, lp.y + 1.3 + raise * 0.4, lp.z, 40); else cam(lp.x + 3.2, lp.y + 2.6, lp.z + 3.4, -70, 2, -140, 42); }
  return () => { vignette(0.4); hud('DAY 4', t, 0.2); if (t > cs(1) && t < cs(3)) popItem('ENERGY BARS: 2', t, cs(1) + 0.2, 0); if (t > cs(4)) hud('FLARES: 1', t, cs(4) + 0.3, W / 2, TOPY, 64, '#ff6b6b', 'center'); caption(this_caps, t); };
};

S[8] = (t, D) => { // day 5: the crack through camp
  setSky('pdawn', 'polar', 0.6); fogR(60, 300); setWater(t, 0, 0.5);
  const gapK = ease(prog(t, cs(3), cs(4) + 1)); const gap = gapK * 1.8;
  setFloe({ R: R3, R0: R1, split: gap > 0.01, gap, t }); chunks.visible = true;
  const ck = ease(prog(t, cs(1) + 0.4, cs(2) + 1.6)); if (gap < 0.05) showCrack(-1.0, ck * 9);
  showWall(99, gap, t); bag.visible = true; bag.position.set(BAG.x + gap, FY, BAG.z); stove.visible = false;
  shake = (t > cs(1) + 0.4 && t < cs(2) + 1.6) ? 0.05 : 0; if (t > cs(0) + 0.2 && t < cs(0) + 0.35) setFlash(0.4);
  const jump = ease(prog(t, cs(3), cs(3) + 0.5)); stand(lerp(-0.2, -1.2, jump), 1.0 + jump * 0.4, face2(1, 0.3), FY + Math.sin(jump * Math.PI) * 0.35);
  face(leo, t > cs(1) ? 'scared' : 'worried'); pose(leo, t > cs(1) ? { armL: -0.8, armR: -0.8, armLz: -0.5, armRz: 0.5, headX: t < cs(4) ? 0.45 : 0 } : {});
  if (t < cs(1)) cam(-3.2, 2.8, 4.2, 0.2, 0.8, 0.2, 42);
  else if (t < cs(4)) cam(0.4, 16, 2.6, 0.4, 0, -0.6, 45);
  else { const lp = leo.position; cam(lp.x + 0.7, FY + 0.7, lp.z + 2.0, BAG.x + gap, FY + 0.2, BAG.z, 40); }
  return () => { vignette(0.35); hud('DAY 5', t, 0.2); caption(this_caps, t); };
};

S[9] = (t, D) => { // the throw
  setSky('polar'); setClouds(t, 0); fogR(60, 300); setWater(t, 0, 0.5);
  const drift = ease(prog(t, cs(4) + 2.2, D)) * 12; const gap = 1.8 + drift; const carK = ease(prog(t, cs(5) - 0.6, cs(5) + 1.5));
  setFloe({ R: R3, R0: R1, RA: lerp(R3, RCAR, carK), split: true, gap, t }); chunks.visible = true; showWall(99, gap, t);
  wall.children.forEach(b => { if (!onB(b.userData.x, b.userData.z) && Math.hypot(b.userData.x, b.userData.z) + 0.4 > lerp(R3, RCAR, carK)) b.visible = false; });
  const lx = crackX(0.6) - 1.5, lz = 0.6; stand(lx, lz, Math.PI / 2); face(leo, t > cs(3) + 0.6 ? 'happy' : 'determined');
  // throws: 2 misses shown, then the fifth catches (slow motion)
  const throws = [cs(1) + 1.2, cs(2) + 0.1, cs(2) + 1.1, cs(3) - 0.9, cs(3) + 0.1]; const bagFar = new THREE.Vector3(BAG.x + Math.min(gap, 1.8), FY + 0.3, BAG.z);
  let armR = -0.4; loop.visible = false;
  throws.forEach((t0, i) => { const dur = i === 4 ? 1.6 : 0.7; const k = prog(t, t0, t0 + dur); if (t > t0 - 0.4 && t < t0) armR = lerp(-0.4, 0.6, prog(t, t0 - 0.4, t0)); if (t >= t0 && t < t0 + 0.25) armR = lerp(0.6, -2.6, prog(t, t0, t0 + 0.25));
    if (k > 0 && k < 1) { loop.visible = true; const tgt = i === 4 ? bagFar : new THREE.Vector3(bagFar.x - 1.0 - (i % 2) * 0.4, 0.0, bagFar.z + (i % 2 ? 0.7 : -0.6)); const A = new THREE.Vector3(lx + 1.6, FY + 0.4, lz);
      loop.position.set(lerp(A.x, tgt.x, k), lerp(A.y, tgt.y, k) + Math.sin(Math.PI * k) * 1.4, lerp(A.z, tgt.z, k)); loop.rotation.set(Math.PI / 2, 0, t * 6); ropeLine(new THREE.Vector3(lx + 1.4, FY + 0.15, lz), loop.position, 0.2); }
    if (i < 4) splash(bagFar.x - 1.0 - (i % 2) * 0.4, bagFar.z + (i % 2 ? 0.7 : -0.6), t - (t0 + dur)); });
  const pull = ease(prog(t, cs(4), cs(4) + 2.4)); const caught = t > throws[4] + 1.6;
  if (caught) { bag.visible = true; const bx = lerp(bagFar.x, lx + 1.0, pull), by = pull > 0.1 && pull < 0.9 ? 0.1 : FY; bag.position.set(bx, by, lerp(BAG.z, lz + 0.5, pull)); ropeLine(new THREE.Vector3(lx + 1.3, FY + 0.15, lz), new THREE.Vector3(bx, by + 0.35, bag.position.z), 0.05); if (pull > 0.1 && pull < 0.9) splash(bx, bag.position.z, ((t * 1.3) % 0.8)); }
  else { bag.visible = true; bag.position.set(BAG.x + gap, FY, BAG.z); }
  if (t < cs(5) - 0.6) { pose(leo, { armR, armL: -2.6 }); lieFlat(); } else { face(leo, 'worried'); leo.position.set(lx + 0.3, FY, lz); pose(leo, { sit: true, armL: -0.4, armR: -0.4 }); leo.position.y -= 0.25; }
  if (t < cs(1)) cam(lx + 0.6, FY + 1.2, lz + 3.6, lx + 0.4, FY + 0.2, lz, 40);
  else if (t < cs(4)) cam(lx + 2.6, FY + 1.5, lz + 4.2, lx + 2.4, FY + 0.2, lz, 40);
  else if (t < cs(5) - 0.6) cam(lx + 1.5, 13, lz + 4.5, lx + 3.5, 0, lz, 45);
  else { const k = ease(prog(t, cs(5) - 0.6, D)); camLerp([lx + 3, 6, lz + 6, lx + 0.5, FY, lz, 42], [lx + 4, 11, lz + 9, lx + 0.5, FY, lz, 45], k); }
  return () => { vignette(0.3);
    throws.forEach((t0, i) => { const nx = throws[i + 1] ?? (t0 + 2.2); if (t > t0 && t < nx && t < cs(4)) hud(i === 4 ? 'THROW #5' : `THROW #${i + 1}`, t, t0, W / 2, TOPY, 54, i === 4 ? '#51cf66' : '#ff6b6b', 'center'); });
    if (t > cs(5) + 0.6) hud('NOW: THE SIZE OF A CAR', t, cs(5) + 0.6, W / 2, TOPY, 58, '#ffd43b', 'center'); caption(this_caps, t); };
};

S[10] = (t, D) => { // rescue
  setSky('nfog'); fogR(3, 30); setFlash(0.15); setWater(t, 0, 0.5); setFloe({ R: RCAR, R0: RCAR, t }); bag.visible = true; bag.position.set(-0.8, FY, 0.8);
  const lx = 0.2, lz = 0.2; stand(lx, lz, face2(1, -1)); heldGun.visible = t > cs(1) && t < cs(3) + 1.5;
  const fire = cs(2) + 0.7; const fk = t - fire;
  const bk = ease(prog(t, cs(1) - 0.5, D - 1)); boat.visible = true; const bx = lerp(42, 9, bk), bz = lerp(-42, -8, bk); boat.position.set(bx, -0.2 + Math.sin(t * 1.3) * 0.08, bz); boat.rotation.set(0, Math.atan2(-(lz - bz), lx - bx), 0);
  beam.visible = t > cs(1) + 0.5; beam.position.set(bx, 3.6, bz); beam.lookAt(lx, FY + 0.6, lz); beam.scale.set(1, 1, Math.hypot(bx - lx, bz - lz) + 2); beam.material.opacity = 0.08 + 0.1 * prog(t, cs(1) + 0.5, cs(3));
  if (fk > 0) { flare.visible = true; const h = Math.min(fk, 3) * 7 - Math.max(0, fk - 3) * 0.6; flare.position.set(lx + 0.2, FY + 1.6 + h, lz); flare.userData.pl.intensity = 60 * clamp(fk * 3) * (1 - prog(t, D - 2, D)); }
  if (t < fire) { face(leo, 'scared'); pose(leo, t > cs(2) ? { armR: -0.4 - prog(t, cs(2), fire) * 2.8, armL: 0.0, headX: -0.3 } : { armL: -1.0 + Math.sin(t * 30) * 0.05, armR: -1.0 + Math.sin(t * 31) * 0.05, armLz: 0.5, armRz: -0.5 }); }
  else if (t < cs(3)) { face(leo, 'determined'); pose(leo, { armR: -3.1, armL: 0, headX: -0.5 }); }
  else { face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: -2.8 + Math.cos(t * 9) * 0.4 }); }
  const lp = leo.position;
  if (t < cs(2)) cam(lp.x + 1.5, lp.y + 1.7, lp.z - 0.9, lp.x, lp.y + 1.5, lp.z, 38);
  else if (t < cs(3)) { const h = Math.min(Math.max(fk, 0), 3) * 7; cam(lp.x - 4.5, lp.y + 1.0, lp.z + 7.5, lp.x, lp.y + 1.5 + h * 0.6, lp.z, 50); }
  else cam(lp.x - 4, lp.y + 2.5, lp.z + 6, (lp.x + bx) / 2, 1.5, (lp.z + bz) / 2, 45);
  return () => { if (fk > 0) fade(0.14 * clamp(fk * 2) * (1 - prog(t, D - 2, D)), '255,40,40'); vignette(0.5); hud('NIGHT 5', t, 0.2); caption(this_caps, t); };
};

S[11] = (t, D) => { // the twist on the radar
  floeIM.visible = false; water.visible = false; setSky('night'); setFlash(0.3); room.visible = true; capt.visible = true;
  const bx = t < cs(3) ? 150 : 150 - prog(t, cs(3), D) * 80; drawRadar(t, bx);
  stand(0.9, 0.3, face2(-0.9, -2.5), 0); blanket.visible = true; mug.visible = true; face(leo, t > cs(2) ? 'worried' : 'neutral'); pose(leo, { armR: -1.3, armL: -0.9 });
  if (t > cs(5)) face(leo, 'scared');
  capt.position.set(-1.1, 0, -0.7); capt.rotation.y = face2(1.1, -1.5); face(capt, 'neutral'); pose(capt, { armR: t > cs(1) && t < cs(4) ? -1.6 : -0.2, armL: 0 });
  if (t < cs(1)) cam(3.0, 3.4, 2.9, -0.2, 2.2, -1.4, 48);
  else if (t < cs(4)) cam(0, 3.1, -0.9, 0, 2.45, -2.25, 32);
  else if (t < cs(5)) cam(2.6, 3.2, 2.9, 0, 2.2, -1.2, 48);
  else { const lp = leo.position; const k = ease(prog(t, cs(5), D)); camLerp([lp.x - 0.9, 2.0, lp.z - 2.2, lp.x, 1.75, lp.z, 42], [lp.x - 0.6, 1.95, lp.z - 1.5, lp.x, 1.8, lp.z, 34], k); }
  return () => { vignette(0.5);
    if (t > cs(2) && t < cs(4)) { hud('THE OTHER FLOE', t, cs(2) + 0.1, W / 2, TOPY, 62, '#fff', 'center'); hud('IS STILL OUT THERE', t, cs(2) + 0.5, W / 2, TOPY + 72, 62, '#ff6b6b', 'center'); }
    if (t > cs(4) && t < cs(5) + 0.2) { const k = ease(prog(t, cs(4), cs(4) + 0.3)); g2.save(); g2.translate(W / 2, H / 2 - 40); g2.scale(k, k);
      const sz = fit('SUBSCRIBE FOR STORY #3', 54, W * 0.8); g2.font = `${sz}px "Lucky"`; const w = g2.measureText('SUBSCRIBE FOR STORY #3').width + 60;
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-w / 2, -50, w, 100, 18); g2.fill(); strokeText('SUBSCRIBE FOR STORY #3', 0, 4, sz, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};

S[99] = (t, D) => { // thumbnail: ICE CRACKING
  setSky('pdusk'); setClouds(3, 0); fogR(60, 300); setWater(2, 0, 0.6); setFloe({ R: R3, R0: R1, split: true, gap: 2.0, t: 2 }); chunks.visible = true;
  bag.visible = true; bag.position.set(BAG.x + 2.0, FY, BAG.z);
  const lx = crackX(0.4) - 0.55; stand(lx, 0.4, face2(0.9, 1)); face(leo, 'scared'); pose(leo, { armL: -2.9, armR: -2.9, armLz: -0.3, armRz: 0.3 });
  if (VERT) cam(lx + 2.3, FY + 1.1, 4.0, lx + 0.9, FY + 1.1, 0.2, 50); else cam(lx + 3.0, FY + 0.9, 4.6, lx - 1.6, FY + 1.2, 0.3, 50);
  return () => { vignette(0.5); g2.save(); if (VERT) { g2.translate(W / 2, H * 0.18); strokeText('ICE', 0, 0, 150, '#fff', 'center', 0.14); strokeText('CRACKING', 0, 140, fit('CRACKING', 130, W * 0.92), '#ff3b3b', 'center', 0.14); }
    else { g2.translate(W * 0.27, H * 0.33); g2.rotate(-0.06); strokeText('ICE', 0, 0, 160, '#fff', 'center', 0.14); strokeText('CRACKING', 0, 150, 120, '#ff3b3b', 'center', 0.14); } g2.restore(); };
};

S[98] = (t, D) => { // end card for vertical clips
  setSky('pdusk'); fogR(60, 300); setWater(t, 0, 0.5); setFloe({ R: RCAR, t }); chunks.visible = true; bag.visible = true; bag.position.set(-0.9, FY, 0.9);
  stand(0.2, 0.3, 0.3); face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  cam(2.4, FY + 1.3, 5.2, 0, FY + 1.3, 0, 45);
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
export function frameAt(T, only = null) {
  let sc = TIMING.find(s => T >= s.t0 && T < s.t0 + s.duration) || TIMING[TIMING.length - 1];
  if (only) sc = TIMING.find(s => s.id === only) || { id: only, duration: 5, captions: [] };
  const t = only ? T : T - sc.t0; T_ = T;
  ALL.forEach(o => { o.visible = false; }); island.visible = false; heldOff(); face(leo, 'neutral'); leo.rotation.set(0, 0, 0);
  water.visible = true; setFlash(0); setRain(t, false); setClouds(T, 0); fogR(80, 320); shake = 0;
  stove.userData.light.intensity = 0; stove.userData.flame.visible = true; flare.userData.pl.intensity = 0; heldPot.userData.snow.visible = true;
  wall.children.forEach(b => b.visible = true); crack.children.forEach(s => s.visible = true);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
