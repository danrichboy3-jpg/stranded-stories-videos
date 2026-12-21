// Shorts-style captions (experiment E1, bible/experiments.md).
// Vertical video: each narration caption is split into chunks of 1-3 words that pop in one at a time,
// big and centred, with numbers and danger words in yellow. Wide video keeps the old sentence caption.
// A character's quoted line (caption with `color`, from config.json voices) is drawn in that colour.
//
// usage in an episode's scenes.js:
//   import { drawCaption } from '../../engine/captions.js';
//   function caption(caps, t) { drawCaption(g2, caps, t); }
import { W, H, VERT, clamp, ease, prog, camera } from './engine.js';

const FONT = '"Lucky"';
const NUM = /\d|^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|million|half|first|second|third|last|only|single)$/i;
const HOT = /^(never|dead|die|dying|gone|alone|nothing|nobody|cracked|crack|sinking|sank|breaking|broke|disappeared|drown|drowning|storm|shark|bear|fire|lost|trapped|stranded|run|help|wrong|empty|no)$/i;
export const CAPTION_STYLE = { size: 82, y: 0.62, maxWords: 3, maxChars: 15, color: '#ffffff', hot: '#ffd43b' };

const SMALL = /^(a|an|the|of|on|in|to|at|and|or|but|my|his|her|its|was|is|for|with|from|i|it)$/i;
const bare = w => w.replace(/[^a-z0-9]/gi, '');
const isHot = w => NUM.test(bare(w)) || HOT.test(bare(w));

// Split one {text,start,end} caption into word chunks, timed by their share of the characters.
const _cache = new WeakMap();
export function chunkCaption(c, maxWords = CAPTION_STYLE.maxWords, maxChars = CAPTION_STYLE.maxChars) {
  if (_cache.has(c)) return _cache.get(c);
  const words = c.text.toUpperCase().split(/\s+/).filter(Boolean), groups = [];
  const tidy = g => g.map((w, i) => (i === g.length - 1 ? w.replace(/[,;:]$/, '') : w)); let cur = [];
  words.forEach((w, i) => {
    const len = cur.concat(w).join(' ').length;
    if (cur.length && (cur.length >= maxWords || len > maxChars)) {
      // don't end a chunk on a little word ("OCEAN ON A"): carry it into the next chunk
      const carry = cur.length > 1 && SMALL.test(bare(cur[cur.length - 1])) ? [cur.pop()] : [];
      groups.push(cur); cur = carry;
    }
    cur.push(w);
    const next = words[i + 1];
    // end a chunk at punctuation, and never leave a lone short word dangling at the end
    if (/[.,!?;:]$/.test(w) && !(next && i === words.length - 2 && next.length <= 3)) { groups.push(cur); cur = []; }
  });
  if (cur.length) groups.push(cur);
  // fold a lone word ("FIVE", "LOT") into the chunk before it when that still fits
  for (let i = groups.length - 1; i > 0; i--) { const p = groups[i - 1], g = groups[i];
    if (g.length === 1 && !/[.!?]$/.test(p[p.length - 1]) && p.concat(g).join(' ').length <= maxChars + 4) { groups.splice(i - 1, 2, p.concat(g)); } }
  const weight = g => g.join(' ').length + 4, total = groups.reduce((a, g) => a + weight(g), 0);
  let a = c.start; const span = Math.max(0.2, c.end - c.start);
  const out = groups.map(g => { const d = span * weight(g) / total; const ch = { words: tidy(g), start: a, end: a + d }; a += d; return ch; });
  _cache.set(c, out); return out;
}

function stroke(g2, txt, x, y, size, fill, lw = 0.18) {
  g2.font = `${size}px ${FONT}`; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size * lw; g2.strokeStyle = '#111'; g2.strokeText(txt, x, y); g2.fillStyle = fill; g2.fillText(txt, x, y);
}

// Lay out words on at most 2 centred lines that fit 84% of the width (94% at the peak of the pop).
function layout(g2, words, size) {
  const maxW = W * 0.84; g2.font = `${size}px ${FONT}`; const sp = g2.measureText(' ').width;
  const lines = []; let cur = [], cw = 0;
  for (const w of words) { const ww = g2.measureText(w).width; if (cur.length && cw + sp + ww > maxW) { lines.push({ cur, cw }); cur = []; cw = 0; } cw += (cur.length ? sp : 0) + ww; cur.push(w); }
  lines.push({ cur, cw });
  const widest = Math.max(...lines.map(l => l.cw));
  if (widest > maxW) return layout(g2, words, size * maxW / widest);
  return { lines, size, sp };
}

// opts.lead (vertical only, opt-in): show the scene's first caption `lead` seconds before its voice starts,
// fully popped, so a Short's very first frame already has a big caption (seed rule). Default 0: unchanged.
export function drawCaption(g2, caps, t, opts = {}) {
  const lead = VERT && opts.lead > 0 && caps.length ? opts.lead : 0;
  const c = caps.find((c, i) => t >= c.start - 0.05 - (i === 0 ? lead : 0) && t < c.end + 0.3); if (!c) return;
  if (!VERT) { // wide: unchanged sentence caption
    const size = 40, maxW = W * 0.86; g2.font = `${size}px ${FONT}`; const words = c.text.toUpperCase().split(' '), lines = []; let cur = '';
    for (const w of words) { const s = cur ? cur + ' ' + w : w; if (g2.measureText(s).width > maxW && cur) { lines.push(cur); cur = w; } else cur = s; } if (cur) lines.push(cur);
    const k = ease(prog(t, c.start - 0.05, c.start + 0.12));
    lines.forEach((l, i) => { g2.save(); g2.globalAlpha = k; g2.font = `${size}px ${FONT}`; const lw = g2.measureText(l).width; stroke(g2, l, W / 2 - lw / 2, H - 70 - (lines.length - 1 - i) * 48 + (1 - k) * 10, size, c.color || '#fff', 0.16); g2.restore(); });
    return;
  }
  const { lead: _l, ...rest } = opts; const st = { ...CAPTION_STYLE, ...rest };
  const chunks = chunkCaption(c, st.maxWords, st.maxChars);
  const ch = chunks.find(k => t < k.end) || chunks[chunks.length - 1];
  const { lines, size, sp } = layout(g2, ch.words, st.size);
  const popAt = lead && c === caps[0] && ch === chunks[0] ? Math.min(ch.start, -1) : ch.start; // lead-in: already popped
  const k = clamp((t - popAt + 0.02) / 0.12);                    // pop: 112% -> 100% in 0.12 s
  const s = 1 + 0.12 * (1 - ease(k));
  const lh = size * 1.08, y0 = H * st.y - (lines.length - 1) * lh / 2;
  g2.save(); g2.translate(W / 2, y0); g2.scale(s, s); g2.globalAlpha = 0.35 + 0.65 * clamp(k * 2);
  lines.forEach((l, i) => { let x = -l.cw / 2;
    l.cur.forEach(w => { stroke(g2, w, x, i * lh, size, isHot(w) ? st.hot : (c.color || st.color)); g2.font = `${size}px ${FONT}`; x += g2.measureText(w).width + sp; }); });
  g2.restore();
}

// Word punch (prepared for a future experiment; opt-in, vertical only): a quick camera zoom-in on the first
// yellow word (number or danger word) of each narration sentence, in sync with its caption chunk popping in.
// Call it in frameAt() after the scene function has set the camera and before renderer.render():
//   const fn = (S[sc.id] || S[1])(t, sc.duration); punchCam(this_caps, t);
// The episode's cam() sets camera.fov again on the next frame, so nothing leaks between frames.
// opts: amt (zoom at the peak, default 0.12 = 12%), dur (seconds back to rest, 0.45), force (also in wide video).
export function punchCam(caps, t, opts = {}) {
  const { amt = 0.12, dur = 0.45, force = false } = opts;
  if ((!VERT && !force) || !caps || !caps.length) return 0;
  const c = caps.find(c => t >= c.start - 0.05 && t < c.end + 0.3); if (!c) return 0;
  const hit = chunkCaption(c).find(k => k.words.some(isHot)); if (!hit) return 0;
  const dt = t - hit.start; if (dt < 0 || dt >= dur) return 0;
  const env = dt < 0.05 ? ease(dt / 0.05) : dt < 0.15 ? 1 : 1 - ease((dt - 0.15) / (dur - 0.15));   // snap in, hold, ease out
  const z = 1 + amt * env; if (z <= 1.0005) return 0;
  camera.fov = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) / z) * 180 / Math.PI; camera.updateProjectionMatrix();
  return env;
}
