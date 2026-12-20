import { THREE, W, H, VERT, renderer, scene, camera, clamp, lerp, ease, prog, setSky, setFlash, setClouds, setWater, setRain,
  groundH, palm, makeBoat, makeFishingBoat, makeRaft, makePlatform, makeFire, animFire, makeStill, makeStick, makeFish,
  makeLeo, face, pose, box, mat, island, water } from '../../engine/engine.js';

// ---------- cast & props ----------
const leo = makeLeo();
const P1 = palm(-1.4, 1.0, 3, 0.1, 13), P2 = palm(1.3, -1.1, 4, -0.1, 13), P3 = palm(4.5, 3, 5, 0.25);
const boat = makeBoat(), fboat = makeFishingBoat(), raft = makeRaft(), platform = makePlatform(), fire = makeFire(), still = makeStill(), fish = makeFish();
const sticks = [0, 1, 2].map(makeStick);
const spear = box(0.08, 1.8, 0.08, mat(0x8a5a2b)); scene.add(spear);
const debris = new THREE.Group(); scene.add(debris);
[[5, 7, 0.3], [-6, 8, 1.2], [8, -3, 2.2], [-7, -5, 0.7], [3, 9, 1.9]].forEach(([x, z, r], i) => { const p = box(1.8, 0.2, 0.5, mat(i % 2 ? 0x9c6b3f : 0x845a31)); p.position.set(x, groundH(x, z) + 0.1, z); p.rotation.y = r; debris.add(p); });
const crate = box(0.9, 0.9, 0.9, mat(0xb07d4a)); crate.position.set(5.6, groundH(5.6, 6) + 0.45, 6); crate.rotation.y = 0.4; debris.add(crate);
const laptop = new THREE.Group(); { const b = box(2.4, 0.12, 1.6, mat(0xced4da)); laptop.add(b); const s = box(2.4, 1.6, 0.1, mat(0xced4da)); s.position.set(0, 0.8, -0.8); laptop.add(s);
  const c = document.createElement('canvas'); c.width = 256; c.height = 170; const x = c.getContext('2d'); x.fillStyle = '#4c8fd6'; x.fillRect(0, 0, 256, 170);
  x.strokeStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 170); x.stroke(); } for (let i = 0; i < 170; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  x.fillStyle = '#e03131'; x.beginPath(); x.arc(128, 85, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 18px sans-serif'; x.fillText('?', 124, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.45), new THREE.MeshBasicMaterial({ map: t })); scr.position.set(0, 0.8, -0.74); laptop.add(scr); laptop.userData.scr = scr; }
scene.add(laptop);
const room = new THREE.Group(); { const fl = box(14, 0.2, 14, mat(0xc49a6c)); fl.position.y = -0.1; room.add(fl); const wl = box(14, 8, 0.3, mat(0xdbe4ee)); wl.position.set(0, 4, -4); room.add(wl);
  const desk = box(4, 0.3, 2.2, mat(0x8c6239)); desk.position.set(0, 2.2, -2); room.add(desk); [[-1.8, -2.9], [1.8, -2.9], [-1.8, -1.1], [1.8, -1.1]].forEach(([x, z]) => { const l = box(0.2, 2.2, 0.2, mat(0x6b4a2b)); l.position.set(x, 1.1, z); room.add(l); });
  const win = box(3, 2, 0.1, new THREE.MeshBasicMaterial({ color: 0x1b2d55 })); win.position.set(-3.5, 4.8, -3.8); room.add(win); }
scene.add(room);


// props held by Leo (in body space; body is scaled 0.36)
const LU = leo.userData;
const heldPlank = box(5.0, 0.6, 1.4, mat(0x9c6b3f)); heldPlank.position.set(0, 3.2, 1.2); LU.body.add(heldPlank);
const heldSpear = box(0.25, 6, 0.25, mat(0x8a5a2b)); heldSpear.position.set(0, -2.2, 0.6); heldSpear.rotation.x = 1.4; LU.armR.add(heldSpear);
const heldBottle = box(0.6, 1.1, 0.6, mat(0xa5d8ff, { transparent: true, opacity: 0.7 })); heldBottle.position.set(0, -2.1, 0.5); LU.armR.add(heldBottle);
const heldFish = makeFish(); scene.remove(heldFish); heldFish.scale.setScalar(2.8); heldFish.position.set(0, -2.2, 3.2); heldFish.rotation.y = Math.PI / 2; LU.armR.add(heldFish);
const bulb = new THREE.Group(); { const b = box(0.35, 0.4, 0.35, new THREE.MeshBasicMaterial({ color: 0xffe066 })); bulb.add(b); const base = box(0.22, 0.15, 0.22, mat(0x868e96)); base.position.y = -0.27; bulb.add(base); } scene.add(bulb);
const beam = box(0.05, 0.05, 1, new THREE.MeshBasicMaterial({ color: 0xfff3bf, transparent: true, opacity: 0.8 })); scene.add(beam);
const bigWave = new THREE.Mesh(new THREE.BoxGeometry(80, 22, 10), new THREE.MeshStandardMaterial({ color: 0x2c5a72, roughness: 0.3, flatShading: true })); scene.add(bigWave);
const foam = box(80, 1.2, 10.5, mat(0xe7f5ff)); scene.add(foam);
function heldOff() { heldPlank.visible = heldSpear.visible = heldBottle.visible = heldFish.visible = false; }
function walk(t, path, speed = 2.2) { // path: [[x,z],...] ; returns facing
  let rem = t * speed; for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1]; const L = Math.hypot(bx - ax, bz - az);
    if (rem <= L) { const k = rem / L; const x = lerp(ax, bx, k), z = lerp(az, bz, k); leo.position.set(x, groundH(x, z), z); leo.rotation.y = Math.atan2(bx - ax, bz - az); return true; } rem -= L; }
  const [x, z] = path[path.length - 1]; leo.position.set(x, groundH(x, z), z); return false; }
function shoreR(ang, level) { for (let r = 16; r > 0; r -= 0.1) { const x = Math.cos(ang) * r, z = Math.sin(ang) * r; if (groundH(x, z) >= level + 0.3) return r + 0.3; } return 0; }
const cs = i => (this_caps[i] ? this_caps[i].start : 0);

const ALL = [bulb, beam, bigWave, foam, leo, P1, P2, P3, boat, fboat, raft, platform, fire, still, fish, spear, debris, laptop, room, island, ...sticks];
const camT = new THREE.Vector3();
function cam(px, py, pz, tx, ty, tz, fov = 45) { if (VERT) fov = Math.min(80, fov * 1.55); camera.position.set(px, py, pz); camT.set(tx, ty, tz); camera.lookAt(camT); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
function camLerp(a, b, k) { cam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] ?? 45, b[6] ?? 45, k)); }
function place(o, x, z, dy = 0, ry = 0) { o.position.set(x, groundH(x, z) + dy, z); o.rotation.set(0, ry, 0); o.visible = true; }
const platY = () => groundH(0, 0) + 1.3; // platform deck height (between P1 & P2)
function showPlatform() { platform.visible = true; platform.position.set(-0.05, platY(), -0.05); platform.rotation.set(0, 0.66, 0); platform.userData.planks.forEach(p => p.visible = true); }

// ---------- overlay ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
function strokeText(txt, x, y, size, fill = '#fff', align = 'center', lw = 0.16) {
  g2.font = `${size}px "Lucky"`; g2.textAlign = align; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size * lw; g2.strokeStyle = '#111'; g2.strokeText(txt, x, y); g2.fillStyle = fill; g2.fillText(txt, x, y);
}
function wrap(txt, size, maxW) { g2.font = `${size}px "Lucky"`; const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g2.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
function caption(caps, t) {
  const c = caps.find(c => t >= c.start - 0.05 && t < c.end + 0.3); if (!c) return;
  const size = VERT ? 46 : 40, lines = wrap(c.text.toUpperCase(), size, W * 0.86); const k = ease(prog(t, c.start - 0.05, c.start + 0.12));
  const baseY = VERT ? H * 0.70 : H - 70; lines.forEach((l, i) => { g2.save(); g2.globalAlpha = k; strokeText(l, W / 2, baseY - (lines.length - 1 - i) * 48 + (1 - k) * 10, size, '#fff'); g2.restore(); });
}
function hud(txt, t, t0, x = 70, y = 70, size = 64, color = '#ffd43b', align = 'left') { if (t < t0) return; const k = clamp((t - t0) / 0.25); const s = 1 + Math.sin(k * Math.PI) * 0.25;
  g2.save(); g2.translate(x, y); g2.scale(s, s); strokeText(txt, 0, 0, size, color, align); g2.restore(); }
function popItem(txt, t, t0, i) { if (t < t0) return; const k = ease(prog(t, t0, t0 + 0.3)); const x = W - 60, y = 110 + i * 62;
  g2.save(); g2.globalAlpha = k; g2.translate(x + (1 - k) * 80, y); g2.fillStyle = 'rgba(20,20,30,0.75)'; g2.strokeStyle = '#ffd43b'; g2.lineWidth = 4;
  g2.font = '30px "Lucky"'; const w = g2.measureText(txt).width + 40; g2.beginPath(); g2.roundRect(-w, -24, w, 48, 10); g2.fill(); g2.stroke(); strokeText(txt, -w / 2, 2, 30, '#fff', 'center', 0.1); g2.restore(); }
function vignette(a = 0.35) { const gr = g2.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); }
function fade(a, col = '0,0,0') { if (a <= 0) return; g2.fillStyle = `rgba(${col},${clamp(a)})`; g2.fillRect(0, 0, W, H); }

// ---------- scenes ----------
// each: f(t, D) where t = seconds into scene, D = scene duration. Returns overlay fn.
const LV = { d1: 0.0, d2: 0.45, d3: 0.95, d4: 1.4, d6: 2.2, d7: 2.95 };
const S = {};

S[1] = (t, D) => { // Day 7 hook: tiny island
  setSky('dusk'); const lvl = LV.d7 + prog(t, 6, D) * 0.15; setWater(t, lvl, 1);
  [leo, P1, P2, platform].forEach(o => o.visible = true); showPlatform();
  leo.position.set(0.3, platY() + 0.11, 0.4); leo.rotation.y = 0.25 + Math.sin(t * 0.7) * 0.35; face(leo, t > 7.5 ? 'scared' : 'worried');
  pose(leo, { headX: 0.15, armL: 0.1 * Math.sin(t * 2), armR: -0.1 * Math.sin(t * 2) });
  const k = ease(prog(t, 0.3, D - 1));
  camLerp([1.6, platY() + 1.5, 4.6, 0.3, platY() + 1.3, 0.4, 38], [15, 11, 17, 0, 3.5, 0, 45], k);
  return () => { vignette(0.35); hud('DAY 7', t, 0.25); caption(this_caps, t); };
};


const PALMS = [P1, P2, P3]; PALMS.forEach(p => p.userData.base = p.position.clone());
function islandSink(off) { island.position.y = off; PALMS.forEach(p => p.position.y = p.userData.base.y + off); }

S[2] = (t, D) => { // the storm
  island.visible = false; boat.visible = true; leo.visible = true;
  const stormK = prog(t, cs(3) - 0.3, cs(3) + 0.6);
  setSky('day', 'storm', stormK); setClouds(t, stormK); setRain(t, stormK > 0.5, { x: 0, z: 0 });
  const rough = lerp(0.6, 3.2, stormK); setWater(t, 0, rough);
  const roll = prog(t, cs(5) + 0.8, cs(5) + 2.6);
  boat.position.set(0, -0.2 + Math.sin(t * 1.6) * 0.3 * rough, 0); boat.rotation.set(Math.sin(t * 1.3) * 0.06 * rough + ease(roll) * 2.6, 0.3, Math.sin(t * 1.1) * 0.05 * rough);
  boat.children[boat.children.length - 1].visible = t < cs(4) + 0.4; // mast light dies with the radio
  // Leo on deck (approximate, rides with boat)
  leo.position.set(2.6, boat.position.y + 1.5, 0.4); leo.rotation.y = stormK > 0 ? 0.9 : 1.6; leo.visible = roll < 0.3;
  face(leo, stormK < 0.3 ? 'happy' : (t > cs(5) ? 'scared' : 'worried'));
  pose(leo, stormK < 0.3 ? { armL: 0.0, armR: -2.6 + Math.sin(t * 6) * 0.3 } : { armL: -1.2, armR: -1.2, headX: -0.2 });
  // lightning
  [cs(3) + 0.2, cs(4) + 0.9, cs(5) + 0.2].forEach(x => { if (t > x && t < x + 0.25) setFlash(Math.sin((t - x) / 0.25 * Math.PI)); });
  // giant wave
  const wk = prog(t, cs(5), cs(5) + 2.4); bigWave.visible = foam.visible = wk > 0 && wk < 1;
  bigWave.position.set(0, -12 + ease(wk) * 20, -30 + wk * 32); bigWave.rotation.x = -0.35; foam.position.set(0, bigWave.position.y + 11.2, bigWave.position.z + 1); foam.rotation.x = -0.35;
  // camera
  if (t < cs(3)) camLerp([14, 6, 16, 0, 1.5, 0, 45], [10, 4, 11, 1.5, 2, 0, 42], ease(t / cs(3)));
  else if (t < cs(5)) cam(9 + Math.sin(t * 3) * 0.3 * rough, 4 + Math.sin(t * 2.3) * 0.3, 9, 1.5, 2, 0, 42);
  else cam(16, 5, 14, 0, 4, -6, 50);
  const wake = prog(t, cs(7) - 0.2, cs(7) + 0.6);
  if (t >= cs(6) - 0.3) { // black, then wake on the beach
    island.visible = true; boat.visible = false; bigWave.visible = foam.visible = false; setSky('dawn'); setRain(t, false); setWater(t, LV.d1, 0.8); setClouds(t, 0);
    leo.visible = true; leo.position.set(0, groundH(0, 9.2), 9.2); leo.rotation.y = 0; face(leo, t > cs(7) + 1 ? 'worried' : 'sleep'); pose(leo, { lie: true, armL: -2.8, armR: -0.3 });
    leo.position.y += 0.05; cam(1.6, groundH(0, 9.2) + 0.9, 11.2, 0, groundH(0, 9.2) + 0.3, 9.2, 40);
  }
  return () => { vignette(0.4); fade(t < cs(6) - 0.3 ? prog(t, cs(5) + 2.0, cs(6) - 0.3) : 1 - wake); caption(this_caps, t); };
};

S[3] = (t, D) => { // Day 1
  const dusk = prog(t, cs(8) - 0.5, cs(8) + 1.5); setSky('day', 'dusk', dusk); setWater(t, LV.d1, 0.8);
  [leo, P1, P2, P3, debris].forEach(o => o.visible = true);
  if (t < cs(2)) { // postcard orbit
    const a = 0.6 + t * 0.08; cam(Math.cos(a) * 30, 14, Math.sin(a) * 30, 0, 2, 0, 45); leo.position.set(0, groundH(0, 9.2), 9.2); leo.rotation.y = Math.PI; pose(leo, { headX: -0.2 });
  } else if (t < cs(5)) { // gather debris
    const wt = t - cs(2); walk(wt, [[0, 9.2], [4.6, 7.2], [7.0, 4.4], [3, 6.5]], 1.6); pose(leo, { walk: wt * 7, walkAmt: 1 }); face(leo, 'determined');
    cam(leo.position.x + 5, leo.position.y + 3, leo.position.z + 6, leo.position.x, leo.position.y + 1, leo.position.z, 42);
  } else if (t < cs(7)) { // rule number one
    leo.position.set(2, groundH(2, 6), 6); leo.rotation.y = 0.4; face(leo, 'neutral'); pose(leo, { armR: -0.4, armL: 0 });
    cam(6.0, leo.position.y + 2.4, 11.5, 2.4, leo.position.y + 1.9, 6, 40);
  } else { // dig the solar still, then drink
    const sx = 3.5, sz = 4.6; const digging = t < cs(8) - 0.2;
    still.visible = t > cs(7) + 2.5; still.position.set(sx, groundH(sx, sz), sz);
    leo.position.set(sx - 0.2, groundH(sx, sz), sz + 1.3); leo.rotation.y = Math.PI;
    if (digging) { face(leo, 'determined'); pose(leo, { lean: 0.6, armL: -1.2 + Math.sin(t * 9) * 0.6, armR: -1.2 + Math.sin(t * 9 + 1) * 0.6 }); }
    else { leo.rotation.y = 0.3; face(leo, 'happy'); heldBottle.visible = true; const dr = ease(prog(t, cs(9) - 0.4, cs(9) + 0.2)); pose(leo, { armR: -1.2 - dr * 1.6, headX: -dr * 0.35 }); }
    cam(sx + 3.2, groundH(sx, sz) + 2.2, sz + 4.4, sx, groundH(sx, sz) + 0.7, sz + 0.4, 40);
  }
  return () => { vignette(0.25); hud('DAY 1', t, 0.2);
    ['POCKETKNIFE', 'BOTTLE', 'ROPE', 'TARP', 'CRACKERS'].forEach((x, i) => { if (t < cs(5) + 1.5) popItem(x, t, cs(4) + i * ((this_caps[4].end - cs(4)) / 5), i); });
    if (t > cs(5) && t < cs(7)) { hud('RULE #1:', t, cs(5) + 0.2, W / 2, 160, 60, '#fff', 'center'); hud('WATER BEFORE FOOD', t, cs(5) + 1.0, W / 2, 230, 64, '#4dabf7', 'center');
      if (t > cs(6) + 1.2) hud('3 DAYS WITHOUT WATER', t, cs(6) + 1.2, W / 2, 310, 46, '#ff6b6b', 'center'); }
    caption(this_caps, t); };
};

S[4] = (t, D) => { // Night 1: the tide
  const morning = prog(t, cs(4) - 0.4, cs(4) + 0.8); setSky('night', 'dawn', morning);
  [leo, P1, P2, P3].forEach(o => o.visible = true);
  const lx = -6.0, lz = 7.2, gy = groundH(lx, lz);
  const tide = morning > 0 ? lerp(gy + 0.15, LV.d2, ease(prog(t, cs(4) + 0.5, D - 0.5))) : lerp(LV.d1, gy + 0.15, ease(prog(t, cs(1) - 2, cs(1) + 0.6)));
  setWater(t, tide, 0.6);
  leo.position.set(lx, gy + 0.05, lz); leo.rotation.y = -2.2;
  const awake = t > cs(1) + 0.8 && morning === 0;
  if (morning > 0) { leo.position.set(-3.5, groundH(-3.5, 3.6), 3.6); leo.rotation.y = -0.9; face(leo, 'worried'); pose(leo, {}); }
  else if (awake) { face(leo, 'scared'); pose(leo, { sit: true, armL: -0.6, armR: -0.6 }); leo.position.y = gy - 0.25; }
  else { face(leo, 'sleep'); pose(leo, { lie: true, armL: -0.2, armR: -0.2 }); }
  if (morning > 0) cam(lx - 4, 5.5, lz + 7, -4.2, 0.6, 5.0, 45);
  else if (t < cs(1)) cam(lx - 3.5, gy + 2.6, lz + 3.5, lx, gy + 0.3, lz, 42);
  else cam(lx - 3.0, gy + 1.8, lz + 3.6, lx + 0.2, gy + 0.5, lz - 0.2, 40);
  return () => { vignette(0.45); caption(this_caps, t); };
};

S[5] = (t, D) => { // the markers
  setSky('day'); [leo, P1, P2, P3].forEach(o => o.visible = true);
  const ang = 1.25; const lvl = t < cs(2) ? LV.d2 : lerp(LV.d2, LV.d3, ease(prog(t, cs(2) - 0.6, cs(2) + 0.4))); setWater(t, lvl, 0.45);
  const r1 = shoreR(ang, LV.d2), r2 = shoreR(ang, LV.d3);
  const placeStick = (s, r, t0) => { if (t < t0) return; const x = Math.cos(ang) * r, z = Math.sin(ang) * r; const k = ease(prog(t, t0, t0 + 0.4)); s.visible = true; s.position.set(x, groundH(x, z) + 1.2 - k * 0.6, z); };
  sticks[0].visible = true; { const r0 = shoreR(ang, LV.d1); const x = Math.cos(ang) * r0, z = Math.sin(ang) * r0; sticks[0].position.set(x, groundH(x, z) + 0.6, z); }
  placeStick(sticks[1], r1, cs(1) - 0.2); placeStick(sticks[2], r2, cs(2) + 0.3);
  const rr = t < cs(2) ? r1 : r2; const lx = Math.cos(ang) * (rr - 0.9), lz = Math.sin(ang) * (rr - 0.9);
  leo.position.set(lx, groundH(lx, lz), lz); leo.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang)); face(leo, t > cs(3) ? 'worried' : 'determined');
  pose(leo, { armR: -1.0 + Math.max(0, Math.sin((t % 3) * 2)) * 0.4, lean: 0.2 });
  if (t < cs(3)) { const mx = Math.cos(ang) * (rr + 0.2), mz = Math.sin(ang) * (rr + 0.2); cam(mx - Math.sin(ang) * 6.5, groundH(lx, lz) + 2.6, mz + Math.cos(ang) * 6.5, mx, groundH(lx, lz) + 0.6, mz, 42); }
  else camLerp([lx + 4.5, 3, lz + 3.5, lx, 1, lz, 42], [0, 34, 22, 0, 0, 2, 45], ease(prog(t, cs(3), cs(3) + 3)));
  return () => { vignette(0.25); if (t < cs(2) - 0.3) hud('DAY 2', t, 0.2); else hud('DAY 3', t, cs(2) - 0.3);
    if (t > cs(1) + 1 && t < cs(3)) hud(t < cs(2) ? '3 STEPS CLOSER' : '5 STEPS CLOSER', t, t < cs(2) ? cs(1) + 1 : cs(2) + 0.9, W / 2, 150, 54, '#ff6b6b', 'center');
    if (t > cs(5)) hud('RUNNING OUT OF ISLAND', t, cs(5) + 0.2, W / 2, 150, 54, '#ffd43b', 'center'); caption(this_caps, t); };
};

S[6] = (t, D) => { // building, fishing, fire
  [leo, P1, P2, P3].forEach(o => o.visible = true);
  const lvl = lerp(LV.d3, LV.d4, prog(t, 0, cs(4))); setWater(t, lvl, 0.8);
  if (t < cs(3)) { // build platform
    setSky('day'); platform.visible = true; showPlatform(); const n = Math.floor(prog(t, 1, cs(3)) * 6.99);
    platform.userData.planks.forEach((p, i) => p.visible = i < n);
    const cyc = (t * 0.45) % 1; const x = lerp(-4.2, -1.0, Math.min(1, cyc * 1.6)), z = lerp(-3.4, -1.2, Math.min(1, cyc * 1.6));
    leo.position.set(x, groundH(x, z), z); leo.rotation.y = Math.atan2(3.2, 2.2); heldPlank.visible = cyc < 0.62; face(leo, 'determined');
    pose(leo, cyc < 0.62 ? { walk: t * 7, walkAmt: 1, armL: -1.3, armR: -1.3 } : { armL: -2.4 + Math.sin(t * 14) * 0.5, armR: -0.3 });
    cam(-8, 6.5, -2.5, -0.8, 4.2, -0.5, 45);
  } else if (t < cs(4)) { // night four on the platform
    setSky('night'); platform.visible = true; showPlatform(); leo.position.set(-0.05, platY() + 0.15, -0.05); leo.rotation.y = 0.66 + Math.PI / 2; face(leo, 'sleep'); pose(leo, { lie: true });
    cam(5, platY() + 2.5, 6, 0, platY(), 0, 42);
  } else if (t < cs(6)) { // spear fishing
    setSky('day'); platform.visible = true; showPlatform();
    const ang = -0.9, r = shoreR(ang, lvl) - 0.6; const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    leo.position.set(x, groundH(x, z), z); leo.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang)); heldSpear.visible = true;
    const caught = t > cs(5) + 1.6; const stab = Math.max(0, Math.sin(t * 5)); heldFish.visible = caught;
    face(leo, caught ? 'happy' : (t > cs(5) ? 'worried' : 'determined'));
    pose(leo, caught ? { armR: -2.8, armL: -2.8 } : { armR: -0.6 - stab * 1.0, lean: 0.25 });
    { const dx = Math.cos(ang), dz = Math.sin(ang), sx = -dz, sz = dx; cam(x - dx * 1.5 + sx * 4.5, groundH(x, z) + 1.9, z - dz * 1.5 + sz * 4.5, x + dx * 1.0, groundH(x, z) + 0.6, z + dz * 1.0, 40); }
  } else { // fire with the bottle
    const ev = prog(t, cs(7) - 0.5, D); setSky('day', 'dusk', ev); platform.visible = true; showPlatform();
    const fx = -2.6, fz = 2.2; fire.visible = true; fire.position.set(fx, groundH(fx, fz), fz); const lit = prog(t, cs(6) + 2.0, cs(6) + 3.0); animFire(fire, t, lit);
    leo.position.set(fx + 1.1, groundH(fx, fz), fz + 0.4); leo.rotation.y = -1.9; heldBottle.visible = t < cs(7); fish.visible = t >= cs(7) - 0.5; fish.position.set(fx, groundH(fx, fz) + 1.1, fz); fish.rotation.set(0, t * 0.5, 0);
    face(leo, lit > 0.5 ? 'happy' : 'determined'); pose(leo, { sit: true, armR: -1.3, armL: -0.4 }); leo.position.y -= 0.25;
    beam.visible = t > cs(6) + 0.5 && t < cs(6) + 3.0; if (beam.visible) { beam.position.set(fx + 0.5, groundH(fx, fz) + 1.0, fz + 0.2); beam.scale.set(1, 1, 1.4); beam.lookAt(fx, groundH(fx, fz) + 0.2, fz); }
    cam(fx + 4.2, groundH(fx, fz) + 2.6, fz + 4.6, fx + 0.5, groundH(fx, fz) + 0.6, fz, 40);
  }
  return () => { vignette(0.3);
    if (t > cs(4) + 0.5 && t < cs(6) && !(t > cs(5) + 1.6)) { const miss = t < cs(5) ? Math.floor((t - cs(4)) * 2) + 1 : 39; hud(`MISS #${miss}`, t, cs(4) + 0.5, W / 2, 150, 54, '#ff6b6b', 'center'); }
    if (t > cs(5) + 1.6 && t < cs(6)) hud('GOT ONE!', t, cs(5) + 1.6, W / 2, 150, 64, '#51cf66', 'center');
    if (t > cs(3) && t < cs(4)) hud('NIGHT 4', t, cs(3) + 0.1);
    caption(this_caps, t); };
};

S[7] = (t, D) => { // second storm
  const morning = prog(t, cs(2) - 0.4, cs(2) + 0.8);
  setSky('storm', 'dawn', morning); setClouds(t, 1 - morning); setRain(t, morning < 0.5, { x: 0, z: 0 });
  [leo, P1, P2, platform].forEach(o => o.visible = true); showPlatform();
  const surge = morning > 0 ? LV.d6 : lerp(LV.d4, 3.1, ease(prog(t, 0.5, cs(1) + 1))); setWater(t, surge, lerp(3.0, 0.8, morning));
  const fall = ease(prog(t, cs(1) + 0.5, cs(1) + 2.2)); P3.visible = morning === 0; P3.rotation.z = -fall * 1.5; P3.position.y = P3.userData.base.y - fall * 2;
  still.visible = morning === 0 && t < cs(1); still.position.set(3.5, groundH(3.5, 4.6), 4.6);
  fire.visible = morning === 0 && t < cs(1); fire.position.set(-2.6, groundH(-2.6, 2.2), 2.2); animFire(fire, t, 0);
  leo.position.set(-0.05, platY() + 0.15, -0.05); leo.rotation.y = 0.66 + Math.PI / 2;
  if (morning === 0) { face(leo, 'scared'); pose(leo, { lie: true, armL: -2.6, armR: -2.6 }); P1.rotation.z = Math.sin(t * 3) * 0.04; P2.rotation.z = Math.sin(t * 3 + 1) * 0.04; }
  else { face(leo, 'worried'); pose(leo, { sit: true, armL: -0.3, armR: -0.3 }); leo.position.y = platY() - 0.15; leo.rotation.y = 0.5; }
  [0.8, cs(1) + 0.3, cs(1) + 2.6].forEach(x => { if (t > x && t < x + 0.25) setFlash(Math.sin((t - x) / 0.25 * Math.PI)); });
  if (morning === 0) cam(13 + Math.sin(t * 2.5) * 0.4, 8 + Math.sin(t * 1.7) * 0.3, 13, 0, 5.0, 0, 45);
  else if (t < cs(5)) { const k = prog(t, cs(2), cs(5)); cam(lerp(10, -8, k), 7.5, lerp(10, 9, k), lerp(1.5, -1.0, k), 3.5, lerp(2.0, 1.0, k), 45); }
  else camLerp([-6, 4.5, 8, -2, 2, 2, 42], [10, 9, 13, 0, 4, 0, 45], ease(prog(t, cs(5), D)));
  return () => { vignette(0.45); if (morning > 0.5) hud('DAY 6', t, cs(2) + 0.3); caption(this_caps, t); };
};

S[8] = (t, D) => { // the plan
  setSky('day'); setWater(t, LV.d7, 0.8); [leo, P1, P2].forEach(o => o.visible = true);
  const tear = prog(t, cs(7), cs(8) + 0.5); platform.visible = true; showPlatform(); platform.userData.planks.forEach((p, i) => p.visible = i >= Math.floor(tear * 6.99));
  raft.visible = t > cs(7); raft.position.set(2.6, LV.d7 + 0.15 + Math.sin(t * 1.5) * 0.06, 2.4); raft.rotation.set(0, -0.6, 0);
  raft.children.forEach((c, i) => c.visible = i < 6 ? i < Math.floor(tear * 6.99) : t > cs(8) + (i - 6) * 0.35);
  if (t < cs(7)) { leo.position.set(-0.05, platY() - 0.15, -0.05); leo.rotation.y = 0.55; pose(leo, { sit: true, armL: -0.5, armR: t > cs(0) + 1 && t < cs(4) ? -1.5 : -0.5, headX: 0.1 });
    face(leo, t > cs(4) ? 'happy' : (t > cs(2) ? 'worried' : 'neutral')); }
  else { const cyc = (t * 0.6) % 1; const x = lerp(0.3, 2.0, cyc), z = lerp(0.3, 1.9, cyc); leo.position.set(x, Math.max(groundH(x, z), LV.d7), z); leo.rotation.y = 0.8; heldPlank.visible = t < cs(8);
    face(leo, 'determined'); pose(leo, { walk: t * 7, walkAmt: 1, armL: -1.3, armR: -1.3 }); }
  bulb.visible = t > cs(4) + 0.1 && t < cs(7); bulb.position.set(leo.position.x, leo.position.y + 2.5 + Math.sin(t * 4) * 0.05, leo.position.z);
  if (t < cs(4)) cam(3.2, platY() + 1.2, 3.6, -0.05, platY() + 1.0, -0.05, 40);
  else if (t < cs(7)) cam(2.6, platY() + 1.6, 3.0, -0.05, platY() + 1.3, -0.05, 36);
  else cam(8, 6.5, 8, 1.2, 3.5, 1.2, 45);
  return () => { vignette(0.25); hud('DAY 7', t, 0.2);
    if (t > cs(1) && t < cs(3)) hud('~2 DAYS LEFT', t, cs(1) + 0.2, W / 2, 150, 60, '#ff6b6b', 'center');
    if (t > cs(6) && t < cs(7) + 0.5) hud('WOOD FLOATS!', t, cs(6) + 0.1, W / 2, 150, 70, '#51cf66', 'center');
    ['COCONUTS = WATER', 'DRIED FISH = FOOD', 'TARP = SAIL'].forEach((x, i) => popItem(x, t, cs(8) + i * 1.0, i)); caption(this_caps, t); };
};

S[9] = (t, D) => { // escape
  const dk = t < cs(2) ? 0 : prog(t, cs(2), cs(2) + 2); setSky('dawn', 'dusk', dk); setWater(t, LV.d7, 1.0);
  [leo, P1, P2, raft].forEach(o => o.visible = true); raft.children.forEach(c => c.visible = true);
  const sink = ease(prog(t, cs(1), cs(2))) * -11; islandSink(sink); island.visible = sink > -10.5;
  const away = t * 1.6; raft.position.set(2.6 + away * 0.8, LV.d7 + 0.15 + Math.sin(t * 1.5) * 0.08, 2.4 + away); raft.rotation.set(Math.sin(t * 1.2) * 0.04, -0.6, Math.sin(t) * 0.04);
  leo.position.set(raft.position.x + 0.3, raft.position.y - 0.1, raft.position.z + 0.6); leo.rotation.y = Math.PI + 0.7; pose(leo, { sit: true, armL: -0.3, armR: t > cs(3) ? -2.8 + Math.sin(t * 8) * 0.4 : -0.3 });
  face(leo, t > cs(3) ? 'happy' : (t > cs(2) ? 'worried' : 'neutral'));
  fboat.visible = t > cs(2) + 0.5; const bk = ease(prog(t, cs(2) + 0.5, cs(3) + 1)); fboat.position.set(raft.position.x + lerp(40, 7, bk), LV.d7 - 0.2, raft.position.z + lerp(30, 3, bk)); fboat.rotation.y = 2.4;
  if (t < cs(2)) cam(raft.position.x + 6.5, raft.position.y + 3.2, raft.position.z - 0.5, raft.position.x - 6, 1.8, raft.position.z - 6, 45);
  else cam(raft.position.x - 6, raft.position.y + 4, raft.position.z - 6, raft.position.x + 3, 1, raft.position.z + 2, 45);
  return () => { vignette(0.3); if (t < cs(2)) hud('DAY 8', t, 0.2); else hud('DAY 11', t, cs(2) + 0.1); caption(this_caps, t); };
};

S[10] = (t, D) => { // the twist
  island.visible = false; water.visible = false; setSky('night'); room.visible = true; laptop.visible = true; leo.visible = true; setFlash(0.25);
  laptop.position.set(0, 2.42, -2.3);
  leo.position.set(0, 0, 0.6); leo.rotation.y = t > cs(2) ? Math.PI * ease(prog(t, cs(2), cs(2) + 0.6)) * 1 : Math.PI;
  leo.rotation.y = t > cs(2) ? Math.PI + Math.PI * ease(prog(t, cs(2), cs(2) + 0.6)) : Math.PI;
  face(leo, t > cs(2) ? 'scared' : 'neutral'); pose(leo, { armL: -0.9, armR: -0.9 });
  if (t < cs(1)) cam(3.5, 3.6, 4.5, 0, 2.6, -1.5, 45);
  else if (t < cs(2)) camLerp([2, 3.4, 1.2, 0, 3.1, -3.1, 40], [0.3, 3.25, -0.4, 0, 3.2, -3.1, 32], ease(prog(t, cs(1), cs(2))));
  else cam(0, 2.1, 3.6, 0, 1.9, 0.6, 38);
  return () => { vignette(0.5); if (t > cs(3)) { const k = ease(prog(t, cs(3), cs(3) + 0.3)); g2.save(); g2.translate(W / 2, H / 2 - 40); g2.scale(k, k);
      g2.fillStyle = '#e03131'; g2.beginPath(); g2.roundRect(-190, -50, 380, 100, 18); g2.fill(); strokeText('SUBSCRIBE', 0, 4, 58, '#fff', 'center', 0.1); g2.restore(); }
    caption(this_caps, t); fade(prog(t, D - 0.8, D)); };
};


const curl = new THREE.Group(); { const R = 9, N = 12; for (let i = 0; i < N; i++) { const a = i / (N - 1) * 2.7;
  const col = new THREE.Color(0x1d4e6b).lerp(new THREE.Color(0x5fb3d9), i / N); const m = i >= N - 2 ? mat(0xf1f8ff) : mat(col.getHex(), { roughness: 0.3 });
  const b = box(70, 2.6, 3.2, m); b.position.set(0, -R * Math.cos(a), R - R * Math.sin(a)); b.rotation.x = a; curl.add(b); } } scene.add(curl); curl.visible = false;
S[99] = (t, D) => {
  setSky('storm', 'dusk', 0.55); setWater(4, LV.d7 + 0.1, 2.2); [leo, P1, P2, platform].forEach(o => o.visible = true); showPlatform();
  leo.position.set(0.1, platY() + 0.11, 0.5); leo.rotation.y = 0.35; face(leo, 'scared'); pose(leo, { armL: -2.9, armR: -2.9, armLz: -0.3, armRz: 0.3 });
  curl.visible = true; curl.position.set(0, LV.d7 + 9.5, -20);
  cam(3.3, platY() + 0.5, 7.3, 0, platY() + 3.3, -2, 55);
  return () => { vignette(0.5);
    g2.save(); g2.translate(W * 0.28, H * 0.3); g2.rotate(-0.06); strokeText('7 DAYS', 0, 0, 150, '#fff', 'center', 0.14); strokeText('LEFT', 0, 140, 150, '#ff3b3b', 'center', 0.14); g2.restore(); };
};


S[98] = (t, D) => { // end card for vertical clips
  setSky('dusk'); setWater(t, LV.d7, 0.8); [leo, P1, P2, platform].forEach(o => o.visible = true); showPlatform();
  leo.position.set(0.1, platY() + 0.11, 0.4); leo.rotation.y = 0.3; face(leo, 'happy'); pose(leo, { armR: -2.8 + Math.sin(t * 9) * 0.4, armL: 0 });
  cam(3.0, platY() + 1.2, 6.0, 0, platY() + 1.4, 0, 45);
  return () => { vignette(0.5); const k = ease(prog(t, 0, 0.35)); g2.save(); g2.globalAlpha = k;
    const qp = new URLSearchParams(location.search); strokeText(qp.get('c1') || 'FULL STORY', W / 2, H * 0.16, 76, '#fff', 'center'); strokeText(qp.get('c2') || 'ON MY CHANNEL', W / 2, H * 0.16 + 84, 76, '#ffd43b', 'center'); g2.restore(); };
};


S[96] = (t, D) => { // profile picture
  setSky('dusk'); setWater(2, LV.d7, 0.8); [leo, P1, P2, platform].forEach(o => o.visible = true); showPlatform();
  P1.visible = P2.visible = false; leo.position.set(0.1, platY() + 0.11, 0.4); leo.rotation.y = 0.25; face(leo, 'happy'); pose(leo, { armR: 0, armL: 0 });
  const lp = leo.position; cam(lp.x + 0.9, lp.y + 1.85, lp.z + 2.7, lp.x, lp.y + 1.45, lp.z, 40);
  return () => {};
};
S[95] = (t, D) => { // channel banner
  setSky('dusk'); setWater(2, LV.d3, 0.8); [leo, P1, P2, P3, platform].forEach(o => o.visible = true); showPlatform();
  leo.position.set(0.1, platY() + 0.11, 0.4); leo.rotation.y = -0.5; face(leo, 'happy'); pose(leo, { armR: -2.7, armL: 0 });
  cam(-6, 6.6, 37, -6, 5.8, 0, 30);
  const name = (new URLSearchParams(location.search).get('name') || 'STRANDED').toUpperCase();
  return () => { vignette(0.25); const s = H / 1440; // safe area is the center 1546x423
    strokeText(name, W / 2 - 260 * s, H / 2 - 45 * s, 116 * s, '#fff', 'center', 0.14);
    strokeText('NEW SURVIVAL STORY EVERY WEEK', W / 2 - 260 * s, H / 2 + 70 * s, 50 * s, '#ffd43b', 'center', 0.14); };
};


S[94] = (t, D) => { // icon: the tiny island
  setSky('dusk'); setWater(3, LV.d7, 0.7); [leo, P1, P2, platform].forEach(o => o.visible = true); showPlatform();
  leo.position.set(0.1, platY() + 0.11, 0.4); leo.rotation.y = 0.6; face(leo, 'happy'); pose(leo, { armR: -2.7, armL: 0 });
  cam(10, 9.5, 12, 0, 5.6, 0, 42);
  return () => {};
};
S[93] = (t, D) => { // icon: raft at sunset
  setSky('dusk'); setWater(3, 0, 0.6); island.visible = false; raft.visible = true; raft.children.forEach(c => c.visible = true); leo.visible = true;
  raft.position.set(0, 0.15, 0); raft.rotation.set(0, -0.9, 0);
  leo.position.set(0.3, 0.05, 0.6); leo.rotation.y = 0.5; face(leo, 'happy'); pose(leo, { sit: true, armR: -2.8, armL: -0.3 });
  cam(4.2, 2.4, 5.4, 0, 1.4, 0, 45);
  return () => {};
};
S[92] = (t, D) => { // icon: worried castaway portrait with palms behind
  setSky('day'); setWater(3, LV.d1, 0.6); [leo, P1, P2, P3].forEach(o => o.visible = true);
  const x = 2.2, z = 6.0; leo.position.set(x, groundH(x, z), z); leo.rotation.y = Math.PI + 0.35; face(leo, 'worried'); pose(leo, {});
  setFlash(0.32); cam(x - 0.9, leo.position.y + 1.5, z - 3.1, x, leo.position.y + 1.45, z, 40);
  return () => {};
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
  const t = only ? T : T - sc.t0;
  ALL.forEach(o => { o.visible = false; }); if (typeof curl !== 'undefined') curl.visible = false; island.visible = true; islandSink(0); PALMS.forEach(p => { p.rotation.set(0, 0, 0); }); heldOff(); face(leo, 'neutral'); leo.rotation.set(0, 0, 0); water.visible = true; setFlash(0); setRain(t, false); setClouds(T, 0);
  this_caps = sc.captions;
  const fn = (S[sc.id] || S[1])(t, sc.duration);
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0); fn && fn();
  return out;
}
export { out };
