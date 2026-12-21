import * as THREE from '../node_modules/three/build/three.module.js';

export { THREE };
export const VERT = new URLSearchParams(location.search).get('v') === '1';
const QP = new URLSearchParams(location.search);
export const W = QP.get('w') ? +QP.get('w') : (VERT ? 720 : 1280), H = QP.get('h') ? +QP.get('h') : (VERT ? 1280 : 720);

// ---------- helpers ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
export const prog = (t, a, b) => clamp((t - a) / (b - a));
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- renderer ----------
const c3d = document.createElement('canvas'); c3d.width = W; c3d.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: c3d, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 600);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.0, ...o });
const box = (w, h, d, m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = true; g.receiveShadow = true; return g; };
export { box, mat };

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color(0x5aa8ff) }, bot: { value: new THREE.Color(0xcfeaff) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, clamp(h*1.6+0.05,0.0,1.0)),1.0);} `
}));
scene.add(sky);
scene.fog = new THREE.Fog(0xcfeaff, 80, 320);

const hemi = new THREE.HemisphereLight(0xffffff, 0x88aacc, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(30, 40, 20); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 });
sun.shadow.bias = -0.0008;
scene.add(sun);
const flash = new THREE.AmbientLight(0xdde8ff, 0); scene.add(flash);

const sunDisc = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 1), new THREE.MeshBasicMaterial({ color: 0xfff3b0, fog: false }));
scene.add(sunDisc);

export const PRESETS = {
  day:   { top: 0x4a9df8, bot: 0xcdeaff, fog: 0xcdeaff, sun: 2.2, sunC: 0xfff1d6, hemi: 0.95, water: 0x1f8fd6, disc: 0xfff3b0, discY: 60 },
  dusk:  { top: 0x3b4d9a, bot: 0xffa968, fog: 0xf2a77a, sun: 1.8, sunC: 0xffb074, hemi: 0.85, water: 0x3a78b8, disc: 0xffc06b, discY: 12 },
  night: { top: 0x050b1f, bot: 0x1b2d55, fog: 0x14244a, sun: 0.35, sunC: 0x8fa8ff, hemi: 0.18, water: 0x0f2c55, disc: 0xe8eeff, discY: 55 },
  storm: { top: 0x2b333d, bot: 0x5d6a77, fog: 0x56626e, sun: 0.5, sunC: 0xb8c6d6, hemi: 0.55, water: 0x2c4b5e, disc: 0x000000, discY: -50 },
  dawn:  { top: 0x6d8fd8, bot: 0xffd2a6, fog: 0xf7cfae, sun: 1.8, sunC: 0xffd6a0, hemi: 0.8, water: 0x2f7fc4, disc: 0xffe0a0, discY: 10 },
};
const _c = new THREE.Color(), _c2 = new THREE.Color();
function mixHex(a, b, t) { return _c.set(a).lerp(_c2.set(b), t).clone(); }
export function setSky(a, b = a, t = 0) {
  const A = PRESETS[a], B = PRESETS[b];
  skyU.top.value.copy(mixHex(A.top, B.top, t)); skyU.bot.value.copy(mixHex(A.bot, B.bot, t));
  scene.fog.color.copy(mixHex(A.fog, B.fog, t));
  sun.intensity = lerp(A.sun, B.sun, t); sun.color.copy(mixHex(A.sunC, B.sunC, t));
  hemi.intensity = lerp(A.hemi, B.hemi, t);
  water.material.color.copy(mixHex(A.water, B.water, t));
  sunDisc.material.color.copy(mixHex(A.disc, B.disc, t));
  const dy = lerp(A.discY, B.discY, t);
  sunDisc.position.set(-200, dy, -300); sunDisc.lookAt(0, 0, 0);
  stars.visible = (a === 'night' && t < 0.5) || (b === 'night' && t >= 0.5);
}
export function setFlash(v) { flash.intensity = v * 3; }

// stars
const stars = new THREE.Group();
{ const r = rnd(7); const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, e = 0.15 + r() * 1.2; const s = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), sm);
    s.position.set(Math.cos(a) * Math.cos(e) * 350, Math.sin(e) * 350, Math.sin(a) * Math.cos(e) * 350); stars.add(s); } }
scene.add(stars);

// clouds
const clouds = new THREE.Group();
{ const r = rnd(3); const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, fog: true });
  for (let i = 0; i < 14; i++) { const c = new THREE.Group(); const n = 3 + Math.floor(r() * 4);
    for (let j = 0; j < n; j++) { const b = new THREE.Mesh(new THREE.BoxGeometry(6 + r() * 6, 3 + r() * 2, 5 + r() * 4), cm); b.position.set(j * 4 - n * 2, r() * 2, r() * 3); c.add(b); }
    const a = r() * Math.PI * 2, d = 120 + r() * 120; c.position.set(Math.cos(a) * d, 35 + r() * 25, Math.sin(a) * d); c.userData.base = c.position.clone(); clouds.add(c); } }
scene.add(clouds);
export function setClouds(t, dark = 0) { clouds.children.forEach((c, i) => { c.position.x = c.userData.base.x + ((t * 1.5 + i * 37) % 80) - 40; c.children.forEach(b => b.material.color.setScalar(1 - dark * 0.6)); }); }

// ---------- water ----------
const wgeo = new THREE.PlaneGeometry(500, 500, 70, 70); wgeo.rotateX(-Math.PI / 2);
const wbase = wgeo.attributes.position.array.slice();
export const water = new THREE.Mesh(wgeo, new THREE.MeshStandardMaterial({ color: 0x1f8fd6, roughness: 0.25, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.92 }));
water.receiveShadow = true; scene.add(water);
export function setWater(t, level, rough = 1) {
  const p = wgeo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const x = wbase[i], z = wbase[i + 2];
    p[i + 1] = rough * (Math.sin(x * 0.18 + t * 1.3) * 0.25 + Math.cos(z * 0.21 + t * 1.1) * 0.22 + Math.sin((x + z) * 0.4 + t * 2.1) * 0.08); }
  wgeo.attributes.position.needsUpdate = true; wgeo.computeVertexNormals();
  water.position.y = level;
}

// ---------- island ----------
export const ISLAND_R = 13;
export function groundH(x, z) {
  x = Math.round(x); z = Math.round(z);
  const r = Math.hypot(x, z);
  const n = Math.sin(x * 0.9) * 0.15 + Math.cos(z * 1.1) * 0.15;
  let h = 1.25 - Math.max(0, (r - 4) / (ISLAND_R - 4)) * 1.6 + n;   // beach slope 1.25 -> -0.35
  const hill = 4.6 * Math.max(0, 1 - r / 6.2);                        // central hill
  if (hill > 0) h = Math.max(h, 1.0 + hill * hill / 4.6);
  if (r > ISLAND_R + 0.5) return -6;
  return Math.round(h * 2) / 2;                                        // half-block steps
}
const island = new THREE.Group();
{ const cols = []; for (let x = -ISLAND_R; x <= ISLAND_R; x++) for (let z = -ISLAND_R; z <= ISLAND_R; z++) if (Math.hypot(x, z) <= ISLAND_R + 0.5) cols.push([x, z, groundH(x, z)]);
  const g = new THREE.BoxGeometry(1, 1, 1); const m = mat(0xffffff, { roughness: 0.9 });
  const im = new THREE.InstancedMesh(g, m, cols.length); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rnd(11);
  cols.forEach(([x, z, h], i) => { const bottom = -6; o.position.set(x, (h + bottom) / 2, z); o.scale.set(1, h - bottom, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (h >= 2.5) col.setHSL(0.27 + r() * 0.03, 0.45, 0.38 + r() * 0.05); else if (h >= 2) col.setHSL(0.2, 0.4, 0.55 + r() * 0.04); else col.setHSL(0.12, 0.55, 0.74 + r() * 0.05);
    im.setColorAt(i, col); });
  island.add(im); }
scene.add(island);
export { island };

// ---------- props ----------
export function palm(x, z, seed = 1, tilt = 0.15, N = 9) {
  const g = new THREE.Group(); const r = rnd(seed);
  const trunkM = mat(0x8a5a2b), leafM = mat(0x2f9e44), leafM2 = mat(0x37b24d), coco = mat(0x6b3d1a);
  const trunk = new THREE.Group(); g.add(trunk);
  let px = 0, py = 0;
  for (let i = 0; i < N; i++) { const s = box(0.62 - i * 0.02, 0.62, 0.62 - i * 0.02, i % 2 ? trunkM : mat(0x9b6835)); px += tilt * 0.12 * i * 0.3; s.position.set(px, py + 0.31, 0); trunk.add(s); py += 0.6; }
  const crown = new THREE.Group(); crown.position.set(px, py, 0); trunk.add(crown);
  for (let k = 0; k < 7; k++) { const leaf = new THREE.Group(); leaf.rotation.y = k / 7 * Math.PI * 2 + r() * 0.3;
    for (let j = 0; j < 4; j++) { const b = box(1.0, 0.16, 0.55 - j * 0.08, j % 2 ? leafM : leafM2); b.position.set(0.6 + j * 0.85, -j * j * 0.12, 0); b.rotation.z = -0.15 * j; leaf.add(b); }
    crown.add(leaf); }
  for (let k = 0; k < 3; k++) { const c = box(0.35, 0.35, 0.35, coco); c.position.set(Math.cos(k * 2.1) * 0.35, -0.25, Math.sin(k * 2.1) * 0.35); crown.add(c); }
  g.position.set(x, groundH(x, z), z); g.userData.crown = crown; g.userData.trunk = trunk; g.userData.top = new THREE.Vector3(px, py, 0);
  scene.add(g); return g;
}

export function makeBoat() {
  const g = new THREE.Group();
  const hullM = mat(0xc92a2a), whiteM = mat(0xf1f3f5), deckM = mat(0x9c6b3f), darkM = mat(0x343a40);
  const hull = box(9, 1.8, 3.4, hullM); hull.position.y = 0.4; g.add(hull);
  const stripe = box(9.05, 0.35, 3.45, whiteM); stripe.position.y = 1.15; g.add(stripe);
  const bow = box(2.2, 1.8, 2.4, hullM); bow.position.set(5.2, 0.6, 0); bow.rotation.y = Math.PI / 4; bow.scale.z = 0.8; g.add(bow);
  const deck = box(9, 0.2, 3.2, deckM); deck.position.y = 1.4; g.add(deck);
  const cabin = box(3, 2, 2.4, whiteM); cabin.position.set(-2, 2.5, 0); g.add(cabin);
  const win = box(3.05, 0.6, 2.0, darkM); win.position.set(-2, 2.9, 0); g.add(win);
  const mast = box(0.25, 5, 0.25, darkM); mast.position.set(1.5, 3.9, 0); g.add(mast);
  const crate1 = box(1, 1, 1, deckM); crate1.position.set(2.8, 2, 0.6); g.add(crate1);
  const crate2 = box(1, 1, 1, mat(0xb07d4a)); crate2.position.set(3.4, 2, -0.6); g.add(crate2);
  const light = box(0.4, 0.4, 0.4, new THREE.MeshBasicMaterial({ color: 0xffe066 })); light.position.set(1.5, 6.5, 0); g.add(light);
  scene.add(g); return g;
}

export function makeFishingBoat() {
  const g = new THREE.Group();
  const hullM = mat(0x1971c2), whiteM = mat(0xf8f9fa), darkM = mat(0x212529);
  const hull = box(12, 2.4, 4.2, hullM); hull.position.y = 0.6; g.add(hull);
  const cabin = box(4, 3, 3.4, whiteM); cabin.position.set(-2.5, 3.2, 0); g.add(cabin);
  const win = box(4.05, 0.8, 2.8, darkM); win.position.set(-2.5, 3.8, 0); g.add(win);
  const mast = box(0.3, 6, 0.3, darkM); mast.position.set(2, 4.8, 0); g.add(mast);
  const lampM = new THREE.MeshBasicMaterial({ color: 0xfff3bf });
  [[2, 7.9, 0], [-2.5, 4.9, 1.8], [5.5, 2.2, 0]].forEach(p => { const l = box(0.5, 0.5, 0.5, lampM); l.position.set(...p); g.add(l); });
  const pl = new THREE.PointLight(0xfff3bf, 30, 40); pl.position.set(2, 8, 0); g.add(pl);
  scene.add(g); return g;
}

export function makeRaft() {
  const g = new THREE.Group(); const wm = mat(0x9c6b3f), wm2 = mat(0x845a31), rope = mat(0xd9c38c), tarp = mat(0x4dabf7, { side: THREE.DoubleSide }), coco = mat(0x6b3d1a);
  for (let i = 0; i < 6; i++) { const p = box(0.55, 0.3, 3.4, i % 2 ? wm : wm2); p.position.set(-1.5 + i * 0.6, 0, 0); g.add(p); }
  [-1.2, 1.2].forEach(z => { const r = box(3.6, 0.1, 0.12, rope); r.position.set(0, 0.17, z); g.add(r); });
  const mast = box(0.18, 3.2, 0.18, wm2); mast.position.set(0, 1.7, -0.3); g.add(mast);
  const sail = box(0.05, 2.2, 1.9, tarp); sail.position.set(0.08, 2.0, 0.6); g.add(sail);
  for (let k = 0; k < 3; k++) { const c = box(0.4, 0.4, 0.4, coco); c.position.set(-1.1 + k * 0.45, 0.35, 1.2); g.add(c); }
  g.userData.sail = sail; scene.add(g); return g;
}

export function makePlatform() {
  const g = new THREE.Group(); const wm = mat(0x9c6b3f), wm2 = mat(0x845a31), rope = mat(0xd9c38c);
  for (let i = 0; i < 6; i++) { const p = box(0.55, 0.22, 3.6, i % 2 ? wm : wm2); p.position.set(-1.5 + i * 0.6, 0, 0); g.add(p); }
  [-1.5, 1.5].forEach(z => { const r = box(3.7, 0.12, 0.14, rope); r.position.set(0, 0.14, z); g.add(r); });
  scene.add(g); g.userData.planks = g.children.slice(0, 6); return g;
}

export function makeFire() {
  const g = new THREE.Group(); const logM = mat(0x5c3a1e); const stoneM = mat(0x868e96);
  for (let k = 0; k < 6; k++) { const s = box(0.3, 0.25, 0.3, stoneM); s.position.set(Math.cos(k) * 0.55, 0.12, Math.sin(k) * 0.55); g.add(s); }
  const l1 = box(0.9, 0.18, 0.18, logM); l1.position.y = 0.15; l1.rotation.y = 0.6; g.add(l1);
  const l2 = l1.clone(); l2.rotation.y = -0.6; g.add(l2);
  const flames = new THREE.Group(); g.add(flames);
  const fm = [0xff6b00, 0xffa94d, 0xffe066].map(c => new THREE.MeshBasicMaterial({ color: c }));
  for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), fm[k % 3]); flames.add(f); }
  const pl = new THREE.PointLight(0xff8a3d, 0, 9); pl.position.y = 0.8; g.add(pl);
  g.userData = { flames, pl }; scene.add(g); return g;
}
export function animFire(f, t, on = 1) {
  f.userData.flames.visible = on > 0.01; f.userData.pl.intensity = on * (6 + Math.sin(t * 17) * 1.5);
  f.userData.flames.children.forEach((b, i) => { const ph = (t * 1.8 + i * 0.37) % 1; b.position.set(Math.sin(i * 2.3 + t * 3) * 0.18 * (1 - ph), 0.25 + ph * 0.9 * on, Math.cos(i * 1.7) * 0.15); b.scale.setScalar((1 - ph) * 1.4 * on + 0.01); });
}

export function makeStill() { // tarp over a hole, rock in the middle, bottle under
  const g = new THREE.Group(); const hole = box(1.6, 0.05, 1.6, mat(0x7a5c3a)); hole.position.y = 0.02; g.add(hole);
  const tarp = box(1.8, 0.06, 1.8, mat(0x4dabf7)); tarp.position.y = 0.12; g.add(tarp);
  const rock = box(0.28, 0.22, 0.28, mat(0x868e96)); rock.position.y = 0.24; g.add(rock);
  [[0.95, 0], [-0.95, 0], [0, 0.95], [0, -0.95]].forEach(([x, z]) => { const s = box(0.3, 0.2, 0.3, mat(0x9aa0a6)); s.position.set(x, 0.12, z); g.add(s); });
  scene.add(g); return g;
}

export function makeStick() { const s = box(0.12, 1.2, 0.12, mat(0x8a5a2b)); scene.add(s); return s; }

export function makeFish() { const g = new THREE.Group(); const m = mat(0xadb5bd), m2 = mat(0x748ffc);
  const b = box(0.7, 0.32, 0.18, m); g.add(b); const t = box(0.25, 0.35, 0.08, m2); t.position.x = -0.45; g.add(t); scene.add(g); return g; }

// rain
const rain = new THREE.Group();
{ const r = rnd(5); const rm = new THREE.MeshBasicMaterial({ color: 0xaac4dd, transparent: true, opacity: 0.6 });
  const g = new THREE.BoxGeometry(0.04, 1.1, 0.04);
  for (let i = 0; i < 500; i++) { const d = new THREE.Mesh(g, rm); d.userData.p = [r() * 60 - 30, r() * 30, r() * 60 - 30]; rain.add(d); } }
scene.add(rain); rain.visible = false;
export function setRain(t, on, center = { x: 0, z: 0 }) { rain.visible = on; if (!on) return;
  rain.children.forEach(d => { const [x, y, z] = d.userData.p; d.position.set(center.x + x + ((t * 6) % 6), ((y - t * 28) % 30 + 30) % 30, center.z + z); d.rotation.z = 0.25; }); }

// ---------- character ----------
function faceTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f2c79b'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1a1a1a';
  const eye = (cx, cy, w, h) => x.fillRect(cx - w / 2, cy - h / 2, w, h);
  if (kind === 'sleep') { x.fillRect(30, 56, 22, 5); x.fillRect(76, 56, 22, 5); }
  else if (kind === 'scared') { x.fillStyle = '#fff'; x.fillRect(28, 42, 24, 26); x.fillRect(76, 42, 24, 26); x.fillStyle = '#1a1a1a'; eye(40, 55, 10, 12); eye(88, 55, 10, 12); }
  else { eye(41, 55, 12, kind === 'happy' ? 12 : 16); eye(87, 55, 12, kind === 'happy' ? 12 : 16); }
  // brows
  x.fillStyle = '#5a3a1e';
  if (kind === 'worried' || kind === 'scared') { x.save(); x.translate(41, 36); x.rotate(-0.3); x.fillRect(-12, -3, 24, 6); x.restore(); x.save(); x.translate(87, 36); x.rotate(0.3); x.fillRect(-12, -3, 24, 6); x.restore(); }
  else if (kind === 'determined') { x.save(); x.translate(41, 38); x.rotate(0.3); x.fillRect(-12, -3, 24, 6); x.restore(); x.save(); x.translate(87, 38); x.rotate(-0.3); x.fillRect(-12, -3, 24, 6); x.restore(); }
  else { x.fillRect(30, 34, 22, 5); x.fillRect(76, 34, 22, 5); }
  // mouth
  x.fillStyle = '#1a1a1a';
  if (kind === 'happy') { x.fillRect(44, 84, 40, 6); x.fillRect(38, 78, 8, 8); x.fillRect(82, 78, 8, 8); }
  else if (kind === 'worried') { x.fillRect(48, 88, 32, 6); x.fillRect(42, 94, 8, 6); x.fillRect(78, 94, 8, 6); }
  else if (kind === 'scared') { x.fillRect(52, 82, 24, 20); }
  else if (kind === 'sleep') { x.fillRect(54, 88, 20, 5); }
  else if (kind === 'determined') { x.fillRect(46, 88, 36, 6); }
  else { x.fillRect(50, 86, 28, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
}
const FACES = {}; ['neutral', 'happy', 'worried', 'scared', 'sleep', 'determined'].forEach(k => FACES[k] = faceTex(k));

export function makeLeo() {
  const skin = mat(0xf2c79b), shirt = mat(0xf76707), pants = mat(0x1c7ed6), hair = mat(0x5a3a1e), shoe = mat(0x343a40);
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const mkLimb = (w, h, m, m2) => { const p = new THREE.Group(); const a = box(w, h * 0.55, w, m); a.position.y = -h * 0.275; p.add(a); const b = box(w * 0.98, h * 0.45, w * 0.98, m2); b.position.y = -h * 0.775; p.add(b); return p; };
  const legL = mkLimb(0.95, 2, pants, shoe); legL.position.set(-0.5, 2, 0); body.add(legL);
  const legR = mkLimb(0.95, 2, pants, shoe); legR.position.set(0.5, 2, 0); body.add(legR);
  legL.children[1].scale.y = 0.35; legL.children[1].position.y = -1.85; legR.children[1].scale.y = 0.35; legR.children[1].position.y = -1.85;
  legL.children[0].scale.y = 1.55; legL.children[0].position.y = -0.85; legR.children[0].scale.y = 1.55; legR.children[0].position.y = -0.85;
  const torso = box(2, 2, 1, shirt); torso.position.y = 3; body.add(torso);
  const belt = box(2.02, 0.25, 1.02, mat(0x6b4423)); belt.position.y = 2.1; body.add(belt);
  const armL = mkLimb(0.95, 2, shirt, skin); armL.position.set(-1.48, 3.9, 0); body.add(armL);
  const armR = mkLimb(0.95, 2, shirt, skin); armR.position.set(1.48, 3.9, 0); body.add(armR);
  const headG = new THREE.Group(); headG.position.y = 4.0; body.add(headG);
  const faceM = new THREE.MeshStandardMaterial({ map: FACES.neutral, roughness: 0.6 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), [skin, skin, skin, skin, faceM, skin]); head.position.y = 0.65; head.castShadow = true; headG.add(head);
  const hairTop = box(1.42, 0.38, 1.42, hair); hairTop.position.y = 1.36; headG.add(hairTop);
  const hairBack = box(1.42, 0.9, 0.3, hair); hairBack.position.set(0, 0.95, -0.6); headG.add(hairBack);
  const fringe = box(1.0, 0.22, 0.12, hair); fringe.position.set(-0.15, 1.12, 0.68); headG.add(fringe);
  root.scale.setScalar(0.36);
  root.userData = { body, legL, legR, armL, armR, headG, faceM };
  scene.add(root); return root;
}
export function face(leo, kind) { const F = leo.userData.faces || FACES; leo.userData.faceM.map = F[kind] || F.neutral; }

// ---------- wider cast (strategy v3, bible/series.md "The wider cast") ----------
// makePerson(look): same blocky build and pose()/face() rig as makeLeo, with its own colours.
// look: { skin, shirt, pants, shoes, hair (null = bald), brows, beard (null = none), hat (null = none), hatBrim, height (1 = Leo), width (1 = Leo), coat (long coat colour, or null) }
// Every person gets fresh materials, so recolouring one never recolours another.
const _faceSets = {};
function faceSet(skin, brows, beard) {
  const key = [skin, brows, beard].join('|'); if (_faceSets[key]) return _faceSets[key];
  const hex = v => '#' + v.toString(16).padStart(6, '0');
  const set = {};
  for (const k of ['neutral', 'happy', 'worried', 'scared', 'sleep', 'determined']) {
    const t = faceTex(k), x = t.image.getContext('2d'), d = x.getImageData(0, 0, 128, 128), rgb = v => ({ r: ((v >> 16) & 255) / 255, g: ((v >> 8) & 255) / 255, b: (v & 255) / 255 }), sk = rgb(skin), br = rgb(brows);
    for (let i = 0; i < d.data.length; i += 4) { // recolour Leo's skin and brows
      const r = d.data[i], g = d.data[i + 1], b = d.data[i + 2];
      if (r === 0xf2 && g === 0xc7 && b === 0x9b) { d.data[i] = sk.r * 255; d.data[i + 1] = sk.g * 255; d.data[i + 2] = sk.b * 255; }
      else if (Math.abs(r - 0x5a) < 6 && Math.abs(g - 0x3a) < 6 && Math.abs(b - 0x1e) < 6) { d.data[i] = br.r * 255; d.data[i + 1] = br.g * 255; d.data[i + 2] = br.b * 255; }
    }
    x.putImageData(d, 0, 0);
    if (beard != null) { // full beard from the cheeks down, mouth drawn on top
      x.fillStyle = hex(beard); x.fillRect(0, 74, 128, 54); x.fillRect(0, 60, 14, 20); x.fillRect(114, 60, 14, 20);
      x.fillStyle = '#1a1a1a';
      if (k === 'happy') { x.fillRect(42, 84, 44, 7); } else if (k === 'scared') { x.fillRect(50, 82, 28, 18); } else if (k !== 'sleep') { x.fillRect(48, 87, 32, 6); }
    }
    t.needsUpdate = true; set[k] = t;
  }
  return (_faceSets[key] = set);
}
export function makePerson(look = {}) {
  const L = { skin: 0xf2c79b, shirt: 0x868e96, pants: 0x495057, shoes: 0x343a40, hair: 0x5a3a1e, brows: null, beard: null, hat: null, hatBrim: 0, height: 1, width: 1, coat: null, belt: 0x6b4423, ...look };
  const skin = mat(L.skin), shirt = mat(L.shirt), pants = mat(L.pants), shoe = mat(L.shoes);
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const mkLimb = (w, h, m, m2) => { const p = new THREE.Group(); const a = box(w, h * 0.55, w, m); a.position.y = -h * 0.275; p.add(a); const b = box(w * 0.98, h * 0.45, w * 0.98, m2); b.position.y = -h * 0.775; p.add(b); return p; };
  const legL = mkLimb(0.95, 2, pants, shoe); legL.position.set(-0.5, 2, 0); body.add(legL);
  const legR = mkLimb(0.95, 2, pants, shoe); legR.position.set(0.5, 2, 0); body.add(legR);
  for (const l of [legL, legR]) { l.children[1].scale.y = 0.35; l.children[1].position.y = -1.85; l.children[0].scale.y = 1.55; l.children[0].position.y = -0.85; }
  const torso = box(2, 2, 1, shirt); torso.position.y = 3; body.add(torso);
  if (L.belt != null && !L.coat) { const belt = box(2.02, 0.25, 1.02, mat(L.belt)); belt.position.y = 2.1; body.add(belt); }
  if (L.coat != null) { const cm = mat(L.coat); const skirt = box(2.1, 1.5, 1.1, cm); skirt.position.y = 1.35; body.add(skirt); torso.material = cm; }
  const sleeve = L.coat != null ? torso.material : shirt;
  const armL = mkLimb(0.95, 2, sleeve, skin); armL.position.set(-1.48, 3.9, 0); body.add(armL);
  const armR = mkLimb(0.95, 2, sleeve, skin); armR.position.set(1.48, 3.9, 0); body.add(armR);
  const headG = new THREE.Group(); headG.position.y = 4.0; body.add(headG);
  const faces = faceSet(L.skin, L.brows ?? L.hair ?? 0x5a3a1e, L.beard);
  const faceM = new THREE.MeshStandardMaterial({ map: faces.neutral, roughness: 0.6 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), [skin, skin, skin, skin, faceM, skin]); head.position.y = 0.65; head.castShadow = true; headG.add(head);
  if (L.hair != null) { const hair = mat(L.hair);
    const hairTop = box(1.42, 0.38, 1.42, hair); hairTop.position.y = 1.36; headG.add(hairTop);
    const hairBack = box(1.42, 0.9, 0.3, hair); hairBack.position.set(0, 0.95, -0.6); headG.add(hairBack); }
  if (L.beard != null) { const bm = mat(L.beard); const chin = box(1.36, 0.55, 0.5, bm); chin.position.set(0, -0.02, 0.45); headG.add(chin); }
  let hat = null;
  if (L.hat != null) { const hm = mat(L.hat); hat = new THREE.Group(); hat.position.y = 1.3; headG.add(hat);
    const crown = box(1.46, L.hatBrim ? 0.55 : 0.5, 1.46, hm); crown.position.y = L.hatBrim ? 0.27 : 0.1; hat.add(crown);
    if (L.hatBrim) { const brim = box(1.46 + L.hatBrim * 2, 0.1, 1.46 + L.hatBrim * 2, hm); brim.position.y = 0.0; hat.add(brim); }
    else { const top = box(0.6, 0.2, 0.6, hm); top.position.y = 0.42; hat.add(top); } }
  root.scale.set(0.36 * L.width, 0.36 * L.height, 0.36 * L.width);
  headG.scale.set(1 / L.width, 1 / L.height, 1 / L.width); // head stays a cube whatever the build
  root.userData = { body, legL, legR, armL, armR, headG, faceM, faces, hat };
  scene.add(root); return root;
}
// Gus: big, bald, bushy red beard, mustard-yellow rain jacket, dark green trousers, black boots, green knitted hat (hide it with gus.userData.hat.visible = false when he's nervous).
export function makeGus() {
  return makePerson({ skin: 0xe8b48a, shirt: 0xe0a526, pants: 0x2f5233, shoes: 0x1a1a1a, hair: null, brows: 0xb8471f, beard: 0xc4511f, hat: 0x2b8a3e, height: 1.08, width: 1.22, belt: null });
}
// The Keeper: very tall, thin, long grey coat, wide brimmed hat, face always in shadow, old lantern that burns green.
// keeper.userData.lantern (Group) and .lanternLight (PointLight): set lanternLight.intensity to dim or flicker it.
export function makeKeeper() {
  const k = makePerson({ skin: 0x111418, shirt: 0x6c757d, pants: 0x343a40, shoes: 0x1a1a1a, hair: null, brows: 0x111418, coat: 0x6c7378, hat: 0x2b2f33, hatBrim: 0.45, height: 1.45, width: 0.85 });
  const u = k.userData, shadowFace = document.createElement('canvas'); shadowFace.width = shadowFace.height = 64;
  const x = shadowFace.getContext('2d'); x.fillStyle = '#0b0d10'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#9dffb0'; x.fillRect(17, 30, 6, 3); x.fillRect(41, 30, 6, 3);
  const t = new THREE.CanvasTexture(shadowFace); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  u.faces = {}; for (const f of ['neutral', 'happy', 'worried', 'scared', 'sleep', 'determined']) u.faces[f] = t; u.faceM.map = t;
  const lantern = new THREE.Group(); const frame = mat(0x3d3d3d, { metalness: 0.6, roughness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x8cff9e, emissive: 0x3dff6a, emissiveIntensity: 2.2 });
  const g = box(0.55, 0.7, 0.55, glass); g.castShadow = false; lantern.add(g);
  const cap = box(0.7, 0.14, 0.7, frame); cap.position.y = 0.42; lantern.add(cap); const base = box(0.7, 0.12, 0.7, frame); base.position.y = -0.41; lantern.add(base);
  const handle = box(0.08, 0.45, 0.08, frame); handle.position.y = 0.7; lantern.add(handle);
  lantern.position.set(0, -2.2, 0.15); u.armR.add(lantern);
  const light = new THREE.PointLight(0x5dff7d, 6, 9, 1.6); light.position.set(0, 0, 0.3); lantern.add(light);
  u.lantern = lantern; u.lanternLight = light;
  return k;
}
// pose: { walk: phase(rad) amount via walkAmt, armL, armR (x rot), lie, sit, headTilt, bob }
export function pose(leo, p = {}) {
  const u = leo.userData; const w = p.walkAmt ?? 0, ph = p.walk ?? 0;
  u.legL.rotation.set(Math.sin(ph) * 0.7 * w + (p.sit ? -1.5 : 0), 0, 0);
  u.legR.rotation.set(-Math.sin(ph) * 0.7 * w + (p.sit ? -1.5 : 0), 0, 0);
  u.armL.rotation.set(p.armL ?? -Math.sin(ph) * 0.7 * w, 0, p.armLz ?? 0);
  u.armR.rotation.set(p.armR ?? Math.sin(ph) * 0.7 * w, 0, p.armRz ?? 0);
  u.headG.rotation.set(p.headX ?? 0, p.headY ?? 0, p.headZ ?? 0);
  u.body.position.set(0, (p.bob ?? Math.abs(Math.sin(ph)) * 0.15 * w) + (p.sit ? -1.0 : 0), 0);
  u.body.rotation.set(p.lie ? -Math.PI / 2 : (p.lean ?? 0), 0, 0);
  if (p.lie) u.body.position.y = 0.5;
}

// ---------- hook framing (prepared for Analyst request #1 in bible/editing.md; not yet a rule) ----------
// hookCam(target, t, opts): call at the END of a scene function, after its own cam(), for the first scene of a
// vertical Short. For the first `dur` seconds the camera is moved close to `target` (a character, their
// userData.headG for a face, or a prop) so it fills `fill` of the frame height, centred at `y` of the frame
// (above the captions at 62%), with a slow push-in; over the last `blend` seconds it eases back to the scene's
// own camera. dir: 'scene' keeps the scene camera's side of the target; 'front' looks at the target's face
// side (+z). maxUp caps how steeply the hook camera looks down (radians). Wide video is never changed.
// Returns the hook weight (1 = full hook, 0 = scene camera).
const _hb = new THREE.Box3(), _hc = new THREE.Vector3(), _hs = new THREE.Vector3(), _hd = new THREE.Vector3(),
  _hp = new THREE.Vector3(), _hl = new THREE.Vector3(), _sp = new THREE.Vector3(), _fw = new THREE.Vector3(), _sl = new THREE.Vector3(), _so = new THREE.Vector3();
export function hookCam(target, t, o = {}) {
  const { dur = 1.6, blend = 0.6, fill = 0.4, y = 0.4, dir = 'scene', maxUp = 0.45, push = 0.1, force = false } = o;
  if ((!VERT && !force) || !target || t >= dur) return 0;
  target.updateWorldMatrix(true, true); _hb.setFromObject(target); _hb.getCenter(_hc); _hb.getSize(_hs);
  const h = Math.max(_hs.y, 0.6 * Math.max(_hs.x, _hs.z), 0.2);
  if (dir === 'front') target.getWorldDirection(_hd); else _hd.copy(camera.position).sub(_hc);
  _hd.normalize(); const up = Math.asin(clamp(_hd.y, -1, 1));
  if (up > maxUp || up < -0.2) { const flat = Math.hypot(_hd.x, _hd.z) || 1, a = clamp(up, -0.2, maxUp); _hd.x *= Math.cos(a) / flat; _hd.z *= Math.cos(a) / flat; _hd.y = Math.sin(a); }
  const tf = Math.tan(camera.fov * Math.PI / 360);
  const dist = h / fill / (2 * tf) * (1 - push * ease(prog(t, 0, dur - blend)));
  _hl.copy(_hc); _hl.y -= (0.5 - y) * 2 * dist * tf;      // look a little below the subject so it sits at `y`
  // blend: distance in log space and the look point along the way, so the subject stays in frame while pulling out
  const k = 1 - ease(prog(t, dur - blend, dur));
  _sp.copy(camera.position); camera.getWorldDirection(_fw);
  _sl.copy(_sp).addScaledVector(_fw, Math.max(1, _hs.subVectors(_hc, _sp).dot(_fw)));   // scene look point nearest the subject
  const dS = Math.max(0.1, _sp.distanceTo(_hc)); _so.subVectors(_sp, _hc).divideScalar(dS);
  _so.lerp(_hd, k).normalize();
  camera.position.copy(_hc).addScaledVector(_so, Math.exp(lerp(Math.log(dS), Math.log(dist), k)));
  camera.lookAt(_sl.lerp(_hl, k));
  return k;
}
