// Render frames of an episode to an MP4 (video only) or to still JPGs.
// usage:
//   node engine/render.js --ep ep1 --out out.mp4 [--start 0] [--end 12] [--only 99] [--vert] [--qs "c1=PART%202"] [--fps 24]
//   node engine/render.js --ep ep1 --stills 1,5,9 --dir stills [--only 3] [--vert] [--qs "w=800&h=800"]
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const puppeteer = require('puppeteer-core');

const args = {}; const av = process.argv.slice(2);
for (let i = 0; i < av.length; i++) { if (av[i].startsWith('--')) { const k = av[i].slice(2); const v = av[i + 1] && !av[i + 1].startsWith('--') ? av[++i] : true; args[k] = v; } }
const ROOT = path.resolve(__dirname, '..');
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };

// Style check (bible/editing.md): warn on stderr when an episode's scenes.js misses an active engine rule.
// It never stops a render. Each check applies from its first episode on (earlier episodes keep their old style).
const STYLE_CHECKS = [
  { id: 'E1', from: 4, ok: s => /from\s+['"]\.\.\/\.\.\/engine\/captions\.js['"]/.test(s) && /drawCaption\s*\(\s*g2\s*,/.test(s),
    fix: "vertical captions must use the engine's pop captions: add `import { drawCaption } from '../../engine/captions.js';` and make caption() `function caption(caps, t) { drawCaption(g2, caps, t); }`" },
];
try {
  const epName = args.ep || 'ep1', num = +(String(epName).match(/\d+/) || [0])[0];
  const src = fs.readFileSync(path.join(ROOT, 'episodes', epName, 'scenes.js'), 'utf8');
  for (const c of STYLE_CHECKS) if (num >= c.from && !c.ok(src)) console.error(`STYLE CHECK ${c.id} FAILED for ${epName}: ${c.fix} (bible/editing.md)`);
} catch (e) { /* no scenes.js yet: the render itself will report it */ }

const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);

(async () => {
  const qs = new URLSearchParams(args.qs || ''); qs.set('ep', args.ep || 'ep1'); if (args.vert) qs.set('v', '1');
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage(); pg.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await pg.goto(`http://localhost:${srv.address().port}/engine/index.html?${qs}`);
  await pg.waitForFunction('window.ready !== undefined', { timeout: 60000 });
  const total = await pg.evaluate(() => window.ready);
  const only = args.only ? +args.only : null;
  if (args.stills) {
    const dir = args.dir || 'stills'; fs.mkdirSync(dir, { recursive: true });
    for (const T of String(args.stills).split(',').map(Number)) {
      const d = await pg.evaluate((T, o) => window.grab(T, o, 0.88), T, only);
      const f = path.join(dir, `${args.vert ? 'v_' : ''}${only ? 's' + only + '_' : ''}${T}.jpg`); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log('still', f);
    }
  } else {
    const F = +(args.fps || 24), s = +(args.start || 0), e = args.end ? +args.end : total, n = Math.round((e - s) * F);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(F), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', args.out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      const d = await pg.evaluate((T, o) => window.grab(T, o), s + i / F, only);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 120 === 0) console.log(`frame ${i}/${n} ${((Date.now() - t0) / (i + 1)).toFixed(0)}ms/f`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', args.out, 'episode length', total);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
