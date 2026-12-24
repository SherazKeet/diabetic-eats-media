// Fallback renderer when Chrome is missing: draws the studio frames in Node with @napi-rs/canvas.
// Usage (from repo root): node studio/nodeframes.js studio /tmp/frames 30   then mux with ffmpeg (see ROTATION-RUNBOOK.md)
const path = require('path'), fs = require('fs');
let NC; try { NC = require('@napi-rs/canvas'); } catch (e) { NC = require('/opt/node-tools/node_modules/@napi-rs/canvas'); }
const [,, STUDIO, OUT, FPSARG] = process.argv;
const FPS = +(FPSARG || 30);
// All CPU cores by default (WORKERS=1 for one): each worker draws every Nth frame. ~4x faster on 4 cores.
const WORKERS = process.env.ONLY ? 1 : Math.max(1, +(process.env.WORKERS || require('os').cpus().length));
const PART = process.env.PART === undefined ? null : +process.env.PART;
if (WORKERS > 1 && PART === null) {
  const { spawn } = require('child_process'); let left = WORKERS, bad = 0;
  for (let i = 0; i < WORKERS; i++) spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, PART: String(i), WORKERS: String(WORKERS) } })
    .on('exit', (c) => { if (c) bad = 1; if (--left === 0) { console.log(bad ? 'render FAILED: some frames are missing' : 'render complete: all workers finished'); process.exit(bad); } });
} else {
process.chdir(STUDIO);
const main = NC.createCanvas(1920, 1080);
global.window = global; global.globalThis = global;
global.CanvasRenderingContext2D = Object.getPrototypeOf(main.getContext('2d')).constructor;
global.document = {
  getElementById: () => main,
  createElement: (k) => NC.createCanvas(16, 16),
  fonts: { add() {} },
};
global.FontFace = class { constructor(fam, src, opts) { this.fam = fam; this.file = /url\((.*)\)/.exec(src)[1]; }
  async load() { NC.GlobalFonts.registerFromPath(path.resolve(this.file), this.fam); return this; } };
global.Image = NC.Image;
global.fetch = async () => ({ ok: false });
NC.GlobalFonts.registerFromPath('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 'Noto Color Emoji');
for (const f of ['engine/util.js','engine/music.js','score.js','engine/video/gfx.js','engine/video/chars.js','engine/video/ui.js','engine/video/shots.js','engine/subs.js','engine/data/geo.js','engine/video/data.js','engine/video/boot.js','film.js']) {
  const code = fs.readFileSync(f, 'utf8');
  require('vm').runInThisContext(code, { filename: f });
}
(async () => {
  for (let i = 0; i < 100 && !global.READY; i++) await new Promise(r => setTimeout(r, 50));
  if (!global.READY) throw new Error('not ready');
  const DUR = global.SCORE.DURATION; const n = Math.round(DUR * FPS);
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
  const ts = only || [...Array(n).keys()].map(i => i / FPS);
  let k = 0;
  for (const t of ts) {
    if ((PART !== null && k % WORKERS !== PART) || (!only && (t < +(process.env.FROM || 0) || t > +(process.env.TO || 1e9)))) { k++; continue; }   // FROM=4.5 TO=10.7 redraws only that part
    global.renderAt(t, 'none', 1);
    fs.writeFileSync(path.join(OUT, only ? `still_${t.toFixed(2)}.png` : `f${String(k).padStart(5,'0')}.png`), main.toBuffer('image/png'));
    k++;
  }
  if (!PART) console.log(PART === 0 ? 'worker 1 finished, others may still be drawing; frames' : 'frames', k, 'size', main.width, main.height, 'dur', DUR);
})().catch(e => { console.error(e.stack || e); process.exit(1); });
}
