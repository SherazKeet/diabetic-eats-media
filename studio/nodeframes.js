// Fallback renderer when Chrome is missing: draws the studio frames in Node with @napi-rs/canvas.
// Usage (from repo root): node studio/nodeframes.js studio /tmp/frames 30   then mux with ffmpeg (see ROTATION-RUNBOOK.md)
const path = require('path'), fs = require('fs');
let NC; try { NC = require('@napi-rs/canvas'); } catch (e) { NC = require('/opt/node-tools/node_modules/@napi-rs/canvas'); }
const [,, STUDIO, OUT, FPSARG] = process.argv;
const FPS = +(FPSARG || 30);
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
    global.renderAt(t, 'none', 1);
    fs.writeFileSync(path.join(OUT, only ? `still_${t.toFixed(2)}.png` : `f${String(k).padStart(5,'0')}.png`), main.toBuffer('image/png'));
    k++;
  }
  console.log('frames', k, 'size', main.width, main.height, 'dur', DUR);
})().catch(e => { console.error(e.stack || e); process.exit(1); });
