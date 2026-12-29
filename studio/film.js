// THE PICTURE — draws frame t of a Diabetic Eats reel from SCORE.TL (built by build.py).
// Pure function of t. Scene kinds: presenter/character, emoji, items, steps, swap, stat, fight, quiz,
// reveal, plate, rank. A drawn presenter ("Dee") hosts the hook and the payoff; foods never talk.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const Subs = globalThis.Subs;
  const { clamp, lerp, ease } = U;
  const TL = S.TL, W = G.W, H = G.H, SAFE = G.SAFE;
  const CX = W / 2;
  const HEAD = 'Bungee', HAND = 'Caveat', BODY = 'Inter';
  const INK = '#2B2118';
  const AMBER = '#E08A00';
  const GOLD = '#FFD23F', GOOD = '#5DBB63', BAD = '#E8604C';

  // ---------- look per style ----------
  const LOOKS = {
    talk:      { bg: ['#FFF4DE', '#F6D9A8'], ink: INK, head: '#2B2118', accent: '#3E9B4F', sub: '#6B4A2E', dark: false, rays: null },
    fight:     { bg: 'split', ink: '#FFFFFF', head: '#FFF8E6', accent: GOLD, sub: '#FFE9C2', dark: true, rays: 'rgba(255,255,255,0.07)' },
    quiz:      { bg: ['#2B3A8C', '#141A45'], ink: '#FFFFFF', head: '#FFF8E6', accent: GOLD, sub: '#D7DEFF', dark: true, rays: 'rgba(255,255,255,0.06)' },
    kitchen:   { bg: ['#FFF7EA', '#FFD9AE'], ink: INK, head: '#4E2C14', accent: '#E07B28', sub: '#7D502D', dark: false, rays: null, gingham: true },
    countdown: { bg: ['#FF8A3D', '#A51C62'], ink: '#FFFFFF', head: '#FFFFFF', accent: GOLD, sub: '#FFECE2', dark: true, rays: 'rgba(255,255,255,0.10)' },
    fixer:     { bg: ['#EEF9F4', '#C9EBDD'], ink: INK, head: '#1F3B33', accent: '#16A085', sub: '#2F5F52', dark: false, rays: null, grid: true },
    // "spike" = Spike Check (short 12–16 s format, Dec 17 review). Pick a palette per reel with "palette" so the page doesn't look templated.
    spike:       { bg: ['#FFFFFF', '#FFF1E0'], ink: INK, head: '#1E1A16', accent: '#E8434F', sub: '#5A4636', dark: false, rays: null },
    spike_night: { bg: ['#1B2140', '#0B0E1F'], ink: '#FFFFFF', head: '#FFFFFF', accent: GOLD, sub: '#C9D2FF', dark: true, rays: 'rgba(255,255,255,0.04)' },
    spike_mint:  { bg: ['#F2FBF6', '#CDEFDD'], ink: INK, head: '#123A2C', accent: '#1F9D6B', sub: '#2F5F52', dark: false, rays: null, grid: true },
  };
  const ALIAS = { showdown: 'fight', guess: 'quiz', swap: 'talk', tier: 'countdown', plate: 'kitchen' };
  const SPIKE = TL.style === 'spike';
  const LOOK = (SPIKE && TL.palette && LOOKS['spike_' + TL.palette]) || LOOKS[ALIAS[TL.style] || TL.style] || LOOKS.talk;

  // ---------- the presenter: Dee, a friendly dietitian (matches the narrator's voice) ----------
  const DEE = { skin: '#E0AC8A', hair: '#3B2416', hairStyle: 'long', glasses: 'round', glassesColor: '#5A3B2A',
    outfit: 'shirt', shirt: '#2E9D6E', collar: '#FFFFFF', trim: '#FFFFFF', bottoms: 'pants', shorts: '#34495E', build: 'slim' };
  globalThis.CAST = { dee: DEE };

  const mouthAt = (t) => {
    const M = TL.mouth, i = Math.max(0, Math.min(M.open.length - 1, Math.round(t * M.fps)));
    const op = M.open[i] || 0;
    return { open: op, wide: M.wide[i] ?? 0.5, talking: op >= 0.08 };
  };

  // ---------- helpers ----------
  const sceneAt = (t) => TL.scenes.find((s) => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1];
  const hex = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function emoji(ctx, ch, x, y, size, { rot = 0, alpha = 1, shadow = true } = {}) {
    if (!ch || size < 2) return;
    if (ch === 'stairs') { ctx.save(); ctx.globalAlpha *= alpha; stairIcon(ctx, x, y, size); ctx.restore(); return; }
    if (ch === 'cauliflower') { ctx.save(); ctx.globalAlpha *= alpha; cauliflower(ctx, x, y, size); ctx.restore(); return; }
    if (ch === 'eggmuffin') { ctx.save(); ctx.globalAlpha *= alpha; eggMuffin(ctx, x, y, size); ctx.restore(); return; }
    if (ch === 'jasmine' || ch === 'basmati') { ctx.save(); ctx.globalAlpha *= alpha; riceBowl(ctx, x, y, size, ch === 'basmati'); ctx.restore(); return; }
    if (ch === 'raspberry' || ch === 'sugar') { ctx.save(); ctx.globalAlpha *= alpha; (ch === 'sugar' ? sugar : raspberries)(ctx, x, y, size); ctx.restore(); return; }   // foods with no emoji of their own
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
    ctx.font = `${Math.round(size)}px "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = size * 0.08; ctx.shadowOffsetY = size * 0.06; }
    ctx.fillText(ch, 0, size * 0.04);
    ctx.restore();
  }
  // time (s into the scene) when item k is spoken: build.py turns the scene's "cues" words into sc.cue
  const cue = (sc, k, def) => (sc.cue && sc.cue[k] != null ? sc.cue[k] : def);
  const pop = (u, d = 0.35) => (u <= 0 ? 0 : ease.outBack(clamp(u / d), 2.2));
  const fade = (u, d = 0.3) => clamp(u / d);
  function headline(ctx, text, y, u, { size = 104, color = LOOK.head, accent = LOOK.accent, maxW = SAFE.w * 0.94, stroke } = {}) {
    if (!text) return y;
    // fit: shrink until it fits in 2 lines
    let s = size, lines;
    for (; s > 52; s -= 6) {
      ctx.font = G.font(s, HEAD, 400);
      lines = []; let cur = '';
      for (const w of text.split(' ')) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width <= maxW) cur = tt; else { if (cur) lines.push(cur); cur = w; } }
      if (cur) lines.push(cur);
      if (lines.length <= 2) break;
    }
    lines.forEach((ln, li) => {
      const a = pop(u - 0.12 - li * 0.12, 0.35);
      if (a <= 0) return;
      ctx.save(); ctx.translate(CX, y + li * s * 1.08); ctx.scale(a, a);
      G.text(ctx, ln, 0, 0, { size: s, fam: HEAD, weight: 400, color: li === lines.length - 1 && lines.length > 1 ? accent : color, align: 'center', baseline: 'middle',
        stroke: stroke || (LOOK.dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.9)'), strokeW: s * 0.14, boil: 0.6 });
      ctx.restore();
    });
    return y + lines.length * s * 1.08;
  }
  function subline(ctx, text, y, u) {
    if (!text) return;
    const a = fade(u - 0.45, 0.3); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    G.text(ctx, text, CX, y + (1 - a) * 20, { size: 64, fam: HAND, weight: 700, color: LOOK.sub, align: 'center', baseline: 'middle', boil: 0.5, stroke: LOOK.dark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.85)', strokeW: 9 });
    ctx.restore();
  }
  function card(ctx, x, y, w, h, { fill = '#FFFDF7', seed = 1, alpha = 1, r = 34, lw = 4, stroke = INK } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha;
    G.rrect(ctx, x + 8, y + 12, w, h, r, { fill: 'rgba(0,0,0,0.18)', lw: 0, seed: seed + 50 });
    G.rrect(ctx, x, y, w, h, r, { fill, stroke, lw, seed });
    ctx.restore();
  }
  function pillTxt(ctx, text, cx, cy, { bg = GOLD, fg = INK, size = 44, fam = BODY, weight = 800, padX = 30, seed = 3, scale = 1 } = {}) {
    if (scale <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
    const w = G.measure(ctx, text, size, fam, weight) + padX * 2, h = size * 1.55;
    G.rrect(ctx, -w / 2, -h / 2, w, h, h / 2, { fill: bg, stroke: INK, lw: 4, seed });
    G.text(ctx, text, 0, 2, { size, fam, weight, color: fg, align: 'center', baseline: 'middle', boil: 0 });
    ctx.restore();
  }

  // ---------- background ----------
  function background(ctx, t) {
    if (LOOK.bg === 'split') {
      const bnd = (y) => W * (0.62 - 0.24 * (y / H));
      ctx.fillStyle = '#2F4FB5'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#C23A47'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bnd(0), 0); ctx.lineTo(bnd(H), H); ctx.lineTo(0, H); ctx.fill();
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,25,0.55)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      G.line(ctx, [[bnd(0), 0], [bnd(H), H]], { color: '#FFE27A', lw: 10, seed: 5 });
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, LOOK.bg[0]); g.addColorStop(1, LOOK.bg[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (LOOK.rays) G.rays(ctx, CX, 640, { n: 18, r0: 230, r1: 2400, color: LOOK.rays, lw: 120, alpha: 1, spin: t * 0.12 });
    if (LOOK.grid) {
      ctx.save(); ctx.strokeStyle = 'rgba(22,160,133,0.12)'; ctx.lineWidth = 2;
      for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.restore();
    }
    if (LOOK.gingham) {
      for (let y = 1640; y < H; y += 56) for (let x = 0; x < W; x += 56) {
        ctx.fillStyle = ((x / 56 + y / 56) % 2) ? 'rgba(220,90,80,0.85)' : 'rgba(255,245,235,0.9)'; ctx.fillRect(x, y, 56, 56);
      }
    }
    // floating topic icons
    const icons = TL.bg_icons || [];
    for (let i = 0; i < (SPIKE ? 6 : 9) && icons.length; i++) {
      const sp = 26 + U.hash(i, 1) * 30, x = 60 + U.hash(i, 2) * (W - 120) + Math.sin(t * 0.8 + i) * 24;
      const y = ((U.hash(i, 3) * (H + 200) - sp * t) % (H + 200) + H + 200) % (H + 200) - 100;
      emoji(ctx, icons[i % icons.length], x, y, 70 + U.hash(i, 4) * 40, { alpha: SPIKE ? (LOOK.dark ? 0.12 : 0.13) : LOOK.dark ? 0.16 : 0.2, rot: Math.sin(t + i) * 0.2, shadow: false });
    }
  }

  // ---------- scene renderers (u = seconds since the scene started) ----------
  function presenter(ctx, sc, t, u, { x = CX, feetY = 1720, s = 1.65, gesture } = {}) {
    const mouth = mouthAt(t);
    const blink = ((t + 0.3) % 3.1) < 0.12 ? 1 : 0;
    const g = gesture || sc.gesture || (sc.i === 0 ? (u < 1.2 ? 'wave' : 'point') : sc.i === TL.scenes.length - 1 ? 'thumbsUp' : 'point');
    const enter = sc.i === 0 ? 1 : ease.outCubic(clamp(u / 0.4));
    Ch.person(ctx, { x: x + (1 - enter) * -500, y: feetY + Math.sin(t * 2.2) * 4, pose: 'stand', s, style: DEE, mouth, blink,
      eyes: 'normal', brows: sc.mood === 'sad' ? 'worried' : 'up', gesture: g, headRot: Math.sin(t * 1.7) * 0.04 + (mouth.talking ? Math.sin(t * 9) * 0.015 : 0), look: 0.1 });
  }

  function sPresenter(ctx, sc, t, u) {
    const props = [];
    if (sc.character && !/^(true|dee)$/i.test(String(sc.character))) props.push(sc.character);
    for (const p of sc.with || []) props.push(p);
    let y = headline(ctx, sc.headline, 410, u, { size: 112 });
    subline(ctx, sc.sub, y + 20, u);
    const side = props.length > 0;
    props.slice(0, 2).forEach((p, k) => {
      const a = pop(u - 0.25 - k * 0.2, 0.45);
      emoji(ctx, p, W - 250 - k * 40, 820 + k * 250 + Math.sin(t * 2.4 + k) * 16, (k ? 170 : 240) * a, { rot: Math.sin(t * 1.6 + k) * 0.12 });
    });
    presenter(ctx, sc, t, u, { x: side ? 360 : CX, s: side ? 1.5 : 1.6, feetY: 1700 });
  }

  function sEmoji(ctx, sc, t, u) {
    const es = sc.emoji, n = es.length, size = n === 1 ? 330 : n === 2 ? 260 : n === 3 ? 210 : 180;
    const gap = 40, tot = n * size + (n - 1) * gap, x0 = CX - tot / 2;
    es.forEach((e, k) => emoji(ctx, e, x0 + k * (size + gap) + size / 2, 560 + Math.sin(t * 2.4 + k) * 16, size * pop(u - 0.08 - k * 0.12, 0.45), { rot: Math.sin(t * 1.8 + k) * 0.08 }));
    const y = headline(ctx, sc.headline, 860, u);
    subline(ctx, sc.sub, y + 20, u);
  }

  function sList(ctx, sc, t, u, numbered) {
    const items = numbered ? sc.steps : sc.items, n = items.length;
    const span = Math.max(0.8, (sc.t1 - sc.t0 - 0.6) * 0.75);
    let y = headline(ctx, sc.headline, 395, u, { size: 96 });
    y += 40;
    items.forEach(([ic, label], k) => {
      const st = cue(sc, k, 0.25 + k * span / Math.max(1, n)), a = ease.outCubic(clamp((u - st) / 0.35));
      if (a <= 0) return;
      const yy = y + k * 165, xo = (1 - a) * 160;
      card(ctx, 80 + xo, yy, W - 220, 135, { alpha: a, seed: 10 + k, fill: LOOK.dark ? '#FFFDF7' : '#FFFFFF' });
      if (numbered) {
        G.ellipse(ctx, 160 + xo, yy + 67, 44, 44, { fill: LOOK.accent, stroke: INK, lw: 4, seed: 20 + k });
        G.text(ctx, String(k + 1), 160 + xo, yy + 70, { size: 54, fam: HEAD, weight: 400, color: INK, align: 'center', baseline: 'middle', boil: 0 });
        emoji(ctx, ic, W - 210 + xo, yy + 67, 86 * pop(u - st, 0.4));
      } else emoji(ctx, ic, 160 + xo, yy + 67, 86 * pop(u - st, 0.4));
      G.text(ctx, label, 235 + xo, yy + 70, { size: 50, fam: BODY, weight: 800, color: INK, baseline: 'middle', boil: 0 });
    });
  }

  function sSwap(ctx, sc, t, u) {
    const [[fe, fl], [te, tl]] = sc.swap;
    const y = headline(ctx, sc.headline, 395, u, { size: 100 });
    const cy = y + 330;
    [[fe, fl, 270, 0.1, false], [te, tl, W - 290, 0.7, true]].forEach(([e, lab, x, st, good]) => {
      const a = pop(u - st, 0.45); if (a <= 0) return;
      ctx.save(); ctx.translate(x, cy); ctx.scale(a, a);
      card(ctx, -190, -230, 380, 460, { seed: good ? 31 : 32 });
      emoji(ctx, e, 0, -60, 210);
      ctx.font = G.font(44, BODY, 800);
      const words = lab.split(' '); let l1 = '', l2 = '';
      for (const w of words) { if (G.measure(ctx, (l1 + ' ' + w).trim(), 44, BODY, 800) < 340 && !l2) l1 = (l1 + ' ' + w).trim(); else l2 = (l2 + ' ' + w).trim(); }
      G.text(ctx, l1, 0, 120, { size: 44, fam: BODY, weight: 800, color: INK, align: 'center', baseline: 'middle', boil: 0 });
      if (l2) G.text(ctx, l2, 0, 172, { size: 44, fam: BODY, weight: 800, color: INK, align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
    });
    const aa = ease.outCubic(clamp((u - 0.45) / 0.35));
    if (aa > 0) emoji(ctx, '➡️', CX + Math.sin(t * 6) * 10, cy, 110 * aa);
    if (sc.badge) pillTxt(ctx, sc.badge, W - 290, cy + 290, { bg: LOOK.accent, fg: '#FFFFFF', size: 40, scale: pop(u - 1.6, 0.35), seed: 39 });
    const s1 = pop(u - 1.25, 0.3), s2 = pop(u - 1.45, 0.3);
    if (s1 > 0) emoji(ctx, '❌', 270 + 150, cy - 210, 110 * s1, { rot: -0.15 });
    if (s2 > 0) emoji(ctx, '✅', W - 290 + 150, cy - 210, 110 * s2, { rot: 0.15 });
  }

  function sStat(ctx, sc, t, u) {
    const st = sc.stat, n = st.length, cw = (SAFE.w - 40 * (n - 1)) / n;
    const y = headline(ctx, sc.headline, 395, u, { size: 96 }) + 60;
    st.forEach(([lab, val], k) => {
      const st0 = cue(sc, k, 0.2 + k * 0.3), a = pop(u - st0, 0.45); if (a <= 0) return;
      const x = SAFE.x + k * (cw + 40);
      ctx.save(); ctx.translate(x + cw / 2, y + 230); ctx.scale(a, a);
      card(ctx, -cw / 2, -230, cw, 460, { seed: 40 + k, fill: '#FFFDF7' });
      G.text(ctx, lab, 0, -150, { size: 50, fam: BODY, weight: 800, color: k === 0 ? (LOOK.dark ? '#C9302C' : LOOK.accent) : '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 });
      const m = /^(\d+)(.*)$/.exec(String(val));
      const shown = m ? Math.round(parseInt(m[1], 10) * ease.outCubic(clamp((u - st0 - 0.05) / 1.0))) + m[2] : val;
      G.text(ctx, shown, 0, 40, { size: 150, fam: HEAD, weight: 400, color: INK, align: 'center', baseline: 'middle', boil: 0.4 });
      ctx.restore();
    });
  }

  const fmt = (v) => (Math.abs(v - Math.round(v)) > 1e-6 ? v.toFixed(1).replace(/\.0$/, '') : String(Math.round(v)));
  const hasFight = TL.scenes.some((s) => s.fight && s.fight.bars && s.fight.bars.length);
  const fightSides = (TL.scenes.find((s) => s.fight) || {}).fight;
  function fightScore(sc) {
    let L = 0, R = 0;
    for (const s of TL.scenes) {
      if (!s.fight && !(s.curve && s.curve.score !== false && hasFight)) continue;
      if (s.curve) { const before = [L, R]; const lp = +s.curve.left[2], rp = +s.curve.right[2]; if (lp < rp) L++; else if (rp < lp) R++; if (s === sc) return { before, after: [L, R] }; continue; }
      const before = [L, R];
      for (const b of (s.fight ? s.fight.bars || [] : [])) {
        const lv = +b[1], rv = +b[2], better = b[4] || 'high'; if (lv === rv) continue;
        if ((lv > rv) === (better === 'high')) L++; else R++;
      }
      if (s === sc) return { before, after: [L, R] };
    }
    return { before: [0, 0], after: [0, 0] };
  }
  function sFight(ctx, sc, t, u) {
    const f = sc.fight, bars = (f.bars || []).slice(0, 2), win = f.winner;
    const cy = 640;
    // scoreboard
    const anyBars = false;
    drawScore(ctx, sc, u, 0.55 + Math.max(0, bars.length - 1) * 0.6 + 1.0);
    if (anyBars) {
      const { before, after } = fightScore(sc);
      const done = 0.55 + Math.max(0, bars.length - 1) * 0.6 + 1.0;
      const [a0, a1] = (u >= done || !bars.length) ? after : before;
      const bump = bars.length && u >= done ? 1 + 0.3 * Math.max(0, 1 - (u - done) / 0.3) : 1;
      ctx.save(); ctx.translate(CX, 400); ctx.scale(bump, bump);
      G.rrect(ctx, -210, -58, 420, 116, 58, { fill: 'rgba(20,12,30,0.75)', stroke: GOLD, lw: 5, seed: 61 });
      emoji(ctx, f.left[0], -140, 0, 70, { shadow: false }); emoji(ctx, f.right[0], 140, 0, 70, { shadow: false });
      G.text(ctx, `${a0} - ${a1}`, 0, 6, { size: 72, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
    }
    [['left', f.left, 280, '#E8434F', -1], ['right', f.right, W - 280, '#3F7BF0', 1]].forEach(([side, [e, name], x0, col, sg]) => {
      const a = ease.outCubic(clamp(u / 0.4)), x = x0 + sg * (1 - a) * 520;
      const isW = win === side, isL = !!win && !isW;
      const sc_ = isW ? 1.18 : isL ? 0.82 : 1;
      const bob = Math.sin(t * 6 + (side === 'left' ? 0 : 1.6)) * 12;
      if (isW) { const gl = ctx.createRadialGradient(x, cy, 0, x, cy, 260); gl.addColorStop(0, 'rgba(255,214,0,0.55)'); gl.addColorStop(1, 'rgba(255,214,0,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 260, cy - 260, 520, 520); }
      ctx.save(); if (isL) ctx.filter = 'grayscale(0.85) brightness(0.8)';
      emoji(ctx, e, x, cy + bob, 270 * sc_, { rot: isL ? sg * 0.25 : Math.sin(t * 5 + (side === 'left' ? 0 : 2)) * 0.06 });
      ctx.restore();
      if (!win) { const punch = Math.max(0, Math.sin(t * 7 + (side === 'left' ? 0 : Math.PI))) * 30; emoji(ctx, '🥊', x - sg * (150 + punch), cy + 70 + bob, 110, { rot: sg * 0.3 }); }
      if (isW) {
        const d = clamp((u - 0.5) / 0.45), yy = lerp(cy - 700, cy - 200 * sc_, ease.outBounce(d));
        if (u > 0.5) emoji(ctx, '👑', x, yy + bob, 150, { rot: -0.15 });
        G.confetti(ctx, t, sc.t0 + 1.0, { n: 120, seed: 7, x0: 0, x1: W });
      }
      pillTxt(ctx, isW ? 'WINNER!' : (f.guess ? (side === 'left' ? 'A · ' : 'B · ') + name : name), x, cy + 215, { bg: isW ? GOLD : col, fg: isW ? INK : '#FFFFFF', size: 42, scale: pop(u - 0.15, 0.35), seed: side === 'left' ? 71 : 72 });
    });
    if (!win && !bars.length) {
      const st = 0.3;
      if (u >= st) {
        const s = 1 + 1.8 * (1 - ease.outCubic(clamp((u - st) / 0.15)));
        ctx.save(); ctx.translate(CX, cy); ctx.scale(s, s); ctx.rotate(-0.08);
        G.text(ctx, 'VS', 0, 0, { size: 200, fam: HEAD, weight: 400, color: GOLD, align: 'center', baseline: 'middle', stroke: '#3A1408', strokeW: 26, boil: 0.5 });
        ctx.restore();
        if (u > 0.45) { emoji(ctx, '⚡', CX - 120, cy - 150, 90, { rot: -0.3, shadow: false }); emoji(ctx, '⚡', CX + 120, cy - 150, 90, { rot: 0.3, shadow: false }); }
      }
    } else if (!win) emoji(ctx, '⚡', CX, cy - 20, 100 + Math.sin(t * 12) * 8, { shadow: false });
    let y = headline(ctx, sc.headline, 950, u, { size: 96 });
    y += 30;
    if (f.guess && !win && !bars.length) timerRing(ctx, CX, Math.max(1190, y + 100), sc.i === 0 ? t - sc.t0 : u, sc.t1 - sc.t0, 80);
    bars.forEach((b, k) => {
      const [label, lv0, rv0] = b, lv = +lv0, rv = +rv0, unit = b[3] || '', better = b[4] || 'high';
      const p = ease.outCubic(clamp((u - 0.55 - k * 0.6) / 0.8)); if (p <= 0) return;
      const yy = y + k * 140, maxlen = 330, mx = Math.max(lv, rv) || 1;
      const lgood = better === 'high' ? lv >= rv : lv <= rv;
      const cl = lv === rv ? GOLD : lgood ? GOOD : BAD, cr = lv === rv ? GOLD : lgood ? BAD : GOOD;
      G.text(ctx, label, CX, yy, { size: 40, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0, stroke: 'rgba(0,0,0,0.5)', strokeW: 8 });
      const y0 = yy + 30;
      G.rrect(ctx, CX - 15 - maxlen, y0, maxlen, 56, 28, { fill: 'rgba(0,0,0,0.35)', lw: 0, seed: 80 + k });
      G.rrect(ctx, CX + 15, y0, maxlen, 56, 28, { fill: 'rgba(0,0,0,0.35)', lw: 0, seed: 81 + k });
      const lw_ = Math.max(56, maxlen * lv / mx * p), rw_ = Math.max(56, maxlen * rv / mx * p);
      G.rrect(ctx, CX - 15 - lw_, y0, lw_, 56, 28, { fill: cl, stroke: INK, lw: 3, seed: 82 + k });
      G.rrect(ctx, CX + 15, y0, rw_, 56, 28, { fill: cr, stroke: INK, lw: 3, seed: 83 + k });
      G.text(ctx, fmt(lv * p) + unit, CX - 15 - maxlen - 14, y0 + 30, { size: 56, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'right', baseline: 'middle', boil: 0 });
      G.text(ctx, fmt(rv * p) + unit, CX + 15 + maxlen + 14, y0 + 30, { size: 56, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'left', baseline: 'middle', boil: 0 });
    });
  }

  function sQuiz(ctx, sc, t, u) {
    const q = sc.quiz;
    pillTxt(ctx, q.label || 'TRUE OR FALSE?', CX, 370, { bg: GOLD, size: 58, fam: HEAD, weight: 400, scale: pop(u, 0.4), seed: 91 });
    const fs = 64; ctx.font = G.font(fs, BODY, 800);
    const lines = []; let cur = '';
    for (const w of q.statement.split(' ')) { const tt = cur ? cur + ' ' + w : w; if (G.measure(ctx, tt, fs, BODY, 800) <= 780) cur = tt; else { lines.push(cur); cur = w; } }
    if (cur) lines.push(cur);
    const ch = lines.length * 84 + 100, y0 = 470, a = ease.outCubic(clamp((u - 0.12) / 0.4));
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 60);
    card(ctx, 90, y0, W - 180, ch, { seed: 92, fill: '#FFFFFF' });
    lines.forEach((ln, i) => G.text(ctx, ln, CX, y0 + 50 + i * 84 + 42, { size: fs, fam: BODY, weight: 800, color: INK, align: 'center', baseline: 'middle', boil: 0 }));
    ctx.restore();
    if (q.character) { const c = Array.isArray(q.character) ? q.character[0] : q.character; emoji(ctx, c, W - 150, y0 + ch, 190 * pop(u - 0.4, 0.45), { rot: Math.sin(t * 3) * 0.1 }); }
    const cyT = y0 + ch + 190, r = 95, dur = sc.t1 - sc.t0;
    const frac = clamp(u / Math.max(0.5, dur - 0.3)), rem = 1 - frac;
    G.ellipse(ctx, CX, cyT, r, r, { fill: 'rgba(0,0,0,0.35)', lw: 0, seed: 93 });
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.arc(CX, cyT, r - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rem); ctx.stroke(); ctx.restore();
    const num = rem > 0.02 ? String(Math.max(1, Math.ceil(rem * 3))) : '?';
    const pl = 1 + 0.3 * Math.max(0, 1 - ((frac * 3) % 1) / 0.25);
    ctx.save(); ctx.translate(CX, cyT + 4); ctx.scale(pl, pl);
    G.text(ctx, num, 0, 0, { size: 104, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
    ctx.restore();
    if (sc.headline) headline(ctx, sc.headline, cyT + 170, u, { size: 80 });
  }

  function sReveal(ctx, sc, t, u) {
    const rv = sc.reveal, myth = /myth|false/i.test(rv.answer);
    const col = myth ? '#E5383B' : '#2FA84F', word = rv.word || (myth ? 'MYTH' : 'FACT');
    if (rv.statement) {
      card(ctx, 110, 330, W - 220, 150, { seed: 101, fill: 'rgba(255,255,255,0.92)' });
      G.text(ctx, rv.statement, CX, 408, { size: 44, fam: BODY, weight: 800, color: '#6A6470', align: 'center', baseline: 'middle', boil: 0 });
      if (myth) { const p = ease.outCubic(clamp((u - 0.6) / 0.3)); if (p > 0) G.line(ctx, [[150, 412], [150 + (W - 300) * p, 400]], { color: '#E5383B', lw: 12, seed: 102 }); }
    }
    if (u >= 0.2) {
      const s = 1 + 1.5 * (1 - ease.outCubic(clamp((u - 0.2) / 0.15)));
      ctx.save(); ctx.translate(CX, 690); ctx.rotate(-0.12); ctx.scale(s, s);
      ctx.globalAlpha *= clamp((u - 0.2) / 0.08);
      G.rrect(ctx, -330, -150, 660, 300, 40, { fill: 'rgba(255,255,255,0.12)', stroke: col, lw: 18, seed: 103 });
      G.text(ctx, word, 0, 12, { size: 210, fam: HEAD, weight: 400, color: col, align: 'center', baseline: 'middle', boil: 0.5 });
      ctx.restore();
    }
    const ia = pop(u - 0.5, 0.4); if (ia > 0) emoji(ctx, myth ? '❌' : '✅', W - 200, 520, 160 * ia, { rot: 0.2 });
    const y = headline(ctx, sc.headline, 960, u, { size: 96 });
    subline(ctx, sc.sub, y + 20, u);
  }

  function sPlate(ctx, sc, t, u) {
    const p = sc.plate, items = p.items || [], badges = p.badges || [];
    const cx = CX, cy = 680, R = 300, n = items.length;
    const pa = pop(u, 0.4);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pa, pa);
    G.ellipse(ctx, 14, 30, R, R * 0.96, { fill: 'rgba(90,50,20,0.22)', lw: 0, seed: 111 });
    G.ellipse(ctx, 0, 0, R, R, { fill: '#FAFAF7', stroke: INK, lw: 5, seed: 112 });
    G.ellipse(ctx, 0, 0, R * 0.76, R * 0.76, { fill: '#FFFFFF', stroke: '#D9D2C7', lw: 4, seed: 113 });
    ctx.restore();
    const span = Math.max(0.8, (sc.t1 - sc.t0 - 0.8) * 0.7), rad = n === 1 ? 0 : n <= 3 ? 135 : 150, size = n <= 3 ? 180 : 155;
    let last = 0;
    items.forEach(([e, lab], k) => {
      const ang = -Math.PI / 2 + k * Math.PI * 2 / Math.max(1, n);
      const px = cx + rad * Math.cos(ang), py = cy + rad * Math.sin(ang);
      const st = cue(sc, k, 0.3 + k * span / Math.max(1, n)); last = st + 0.5;
      const d = (u - st) / 0.42; if (d <= 0) return;
      const yo = -720 * (1 - ease.outBounce(clamp(d)));
      emoji(ctx, e, px, py + yo, size);
      if (d > 1.1 && lab) pillTxt(ctx, lab, px, py + size * 0.52 + 6, { bg: '#FFFFFF', size: 30, padX: 16, scale: pop((d - 1.1) * 0.42, 0.3), seed: 120 + k });
    });
    badges.slice(0, 3).forEach(([lab, val], k) => {
      const ba = pop(u - last - 0.15 - k * 0.15, 0.35); if (ba <= 0) return;
      const tot = Math.min(3, badges.length);
      pillTxt(ctx, `${lab} ${val}`, CX + (k - (tot - 1) / 2) * 330, cy + R + 70, { bg: LOOK.accent, fg: '#FFFFFF', size: 38, scale: ba, seed: 130 + k });
    });
    if (p.gauge !== undefined) { const g0 = p.gauge_from !== undefined ? +p.gauge_from : +p.gauge; gauge(ctx, 870, 345, lerp(g0, +p.gauge, ease.outCubic(clamp((u - 0.5) / 0.8)))); }
    headline(ctx, sc.headline, cy + R + 175, u, { size: 92 });
  }

  function sRank(ctx, sc, t, u) {
    const r = sc.rank, n = +r.n, of = +(r.of || 3), gold = n === 1;
    for (let j = 0; j < of; j++) {
      const k = of - j, x = CX + (j - (of - 1) / 2) * 120, act = k === n, done = k > n;
      G.ellipse(ctx, x, 370, act ? 48 : 38, act ? 48 : 38, { fill: act ? (gold ? GOLD : LOOK.accent) : done ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)', stroke: act ? INK : null, lw: act ? 4 : 0, seed: 140 + j });
      G.text(ctx, '#' + k, x, 372, { size: 30, fam: BODY, weight: 800, color: act ? INK : '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
    }
    const fa = ease.outBack(clamp((u - 0.05) / 0.45), 2);
    ctx.save(); ctx.translate(300, 660); ctx.scale(Math.max(0.01, fa), 1);
    G.text(ctx, '#' + n, 0, 0, { size: 290, fam: HEAD, weight: 400, color: gold ? GOLD : '#FFFFFF', align: 'center', baseline: 'middle', stroke: '#5A1838', strokeW: 30, boil: 0.5 });
    ctx.restore();
    if (gold) { const gl = ctx.createRadialGradient(760, 640, 0, 760, 640, 300); gl.addColorStop(0, 'rgba(255,214,0,0.6)'); gl.addColorStop(1, 'rgba(255,214,0,0)'); ctx.fillStyle = gl; ctx.fillRect(460, 340, 600, 600); }
    const a = pop(u - 0.3, 0.45);
    emoji(ctx, r.item, 760, 650 + Math.sin(t * 3) * 10, 320 * a, { rot: Math.sin(t * 2) * 0.06 });
    if (gold) {
      const d = clamp((u - 0.5) / 0.45); if (u > 0.5) emoji(ctx, '👑', 760, lerp(80, 450, ease.outBounce(d)), 150, { rot: -0.15 });
      G.confetti(ctx, t, sc.t0 + 1.0, { n: 140, seed: 9, x0: 0, x1: W });
    }
    const y = headline(ctx, sc.headline, 940, u, { size: 108 });
    subline(ctx, sc.sub, y + 20, u);
  }


  // ---------- shared bits for the research-based formats ----------
  function timerRing(ctx, cx, cy, u, dur, r = 88) {
    const frac = clamp(u / Math.max(0.5, dur - 0.3)), rem = 1 - frac;
    G.ellipse(ctx, cx, cy, r, r, { fill: 'rgba(0,0,0,0.35)', lw: 0, seed: 301 });
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.arc(cx, cy, r - 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, rem)); ctx.stroke(); ctx.restore();
    const num = rem > 0.02 ? String(Math.max(1, Math.ceil(rem * 3))) : '?';
    const pl = 1 + 0.3 * Math.max(0, 1 - ((frac * 3) % 1) / 0.25);
    ctx.save(); ctx.translate(cx, cy + 4); ctx.scale(pl, pl);
    G.text(ctx, num, 0, 0, { size: r * 1.1, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
    ctx.restore();
  }
  function drawScore(ctx, sc, u, doneT) {
    if (!hasFight || !fightSides) return;
    const { before, after } = fightScore(sc);
    const changed = after[0] !== before[0] || after[1] !== before[1];
    const [a0, a1] = (u >= doneT) ? after : before;
    const bump = changed && u >= doneT ? 1 + 0.3 * Math.max(0, 1 - (u - doneT) / 0.3) : 1;
    ctx.save(); ctx.translate(CX, 400); ctx.scale(bump, bump);
    G.rrect(ctx, -210, -58, 420, 116, 58, { fill: 'rgba(20,12,30,0.75)', stroke: GOLD, lw: 5, seed: 61 });
    emoji(ctx, fightSides.left[0], -140, 0, 70, { shadow: false }); emoji(ctx, fightSides.right[0], 140, 0, 70, { shadow: false });
    G.text(ctx, `${a0} - ${a1}`, 0, 6, { size: 72, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
    ctx.restore();
  }
  // illustrative glucose response: baseline → peak (~30-45 min) → back by 2 h; bigger spikes rise faster and dip after
  function curveY(x, peak) {
    const xp = 0.34 - 0.1 * peak, a = 2.4;
    let y = peak * Math.pow(Math.max(0, x) / xp, a) * Math.exp(a * (1 - x / xp));
    if (peak > 0.7 && x > 0.55) y -= 0.1 * peak * Math.sin(clamp((x - 0.55) / 0.45) * Math.PI);
    return y;
  }
  const curveDraw = (sc) => (sc.curve && sc.curve.draw) ? +sc.curve.draw : Math.min(2.6, (sc.t1 - sc.t0) * 0.55);
  function sCurve(ctx, sc, t, u) {
    const c = sc.curve, board = hasFight;
    if (board) drawScore(ctx, sc, u, 0.35 + curveDraw(sc) + 0.25);
    const hy = board ? 520 : 395;
    let hEnd = headline(ctx, sc.headline || 'THE SPIKE', hy, u, { size: SPIKE ? 100 : 84 });
    if (sc.sub) { subline(ctx, sc.sub, hEnd + 30, u); hEnd += 80; }
    const gx = 150, gw = 800, gy = Math.max(board ? 650 : 580, hEnd + 40), gh = Math.min(SPIKE ? 560 : 440, 1250 - 120 - gy);
    const a = ease.outCubic(clamp(u / 0.3));
    ctx.save(); ctx.globalAlpha *= a;
    G.rrect(ctx, gx - 40, gy - 30, gw + 80, gh + 110, 30, { fill: LOOK.dark ? 'rgba(255,255,255,0.93)' : '#FFFFFF', stroke: INK, lw: 4, seed: 311 });
    G.line(ctx, [[gx, gy], [gx, gy + gh]], { color: INK, lw: 5, seed: 312 });
    G.line(ctx, [[gx, gy + gh], [gx + gw, gy + gh]], { color: INK, lw: 5, seed: 313 });
    ctx.save(); ctx.setLineDash([12, 12]); ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx, gy + gh * 0.85); ctx.lineTo(gx + gw, gy + gh * 0.85); ctx.stroke(); ctx.restore();
    [['0', 0], ['1 HR', 0.5], ['2 HR', 1]].forEach(([l, f]) => G.text(ctx, l, gx + gw * f - (f === 1 ? 26 : 0), gy + gh + 38, { size: 32, fam: BODY, weight: 800, color: '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 }));
    ctx.save(); ctx.translate(gx - 26, gy + gh / 2); ctx.rotate(-Math.PI / 2);
    G.text(ctx, 'BLOOD SUGAR', 0, 0, { size: 28, fam: BODY, weight: 800, color: '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 }); ctx.restore();
    G.text(ctx, c.note || 'ILLUSTRATIVE', gx + gw - 6, gy + 6, { size: 26, fam: BODY, weight: 700, color: '#6B5B4E', align: 'right', baseline: 'middle', boil: 0 });
    ctx.restore();
    const p = clamp((u - 0.35) / curveDraw(sc));
    const sides = [c.left, c.right], peaks = sides.map((s_) => +s_[2]);
    sides.forEach(([e, lab, pk], k) => {
      const hi = peaks[k] >= Math.max(...peaks) && peaks[0] !== peaks[1];
      const col = peaks[0] === peaks[1] ? (k ? '#3F7BF0' : '#E8434F') : hi ? BAD : (c.colors && c.colors[1]) || (c.vs === 'food' ? AMBER : GOOD);
      const N = 64, pts = [];
      for (let i = 0; i <= N * p; i++) { const x = i / N; pts.push([gx + gw * x, gy + gh * 0.85 - curveY(x, +pk) * gh * 0.8]); }
      if (pts.length > 1) G.line(ctx, pts, { color: col, lw: 12, seed: 320 + k, boil: 0.4 });
      if (pts.length) { const tip = pts[pts.length - 1]; const spread = SPIKE ? 58 : 0; emoji(ctx, e, Math.min(gx + gw - 20 - (SPIKE ? (hi ? 60 : 110) : 0), tip[0] + (hi ? -spread * 0.6 : spread * 0.6)), tip[1] + (hi || !SPIKE ? -50 : 46), SPIKE ? (hi ? 84 : 72) : 74, { shadow: false }); }
      const lx = CX + (k ? 1 : -1) * 225, ly = gy + gh + 120;
      pillTxt(ctx, lab, lx, ly, { bg: col, fg: '#FFFFFF', size: SPIKE ? 40 : 34, padX: 24, scale: pop(u - 0.2 - k * 0.15, 0.35), seed: 330 + k });
    });
    if (p >= 1 && peaks[0] !== peaks[1]) {
      const k = peaks[0] > peaks[1] ? 0 : 1, xp = 0.34 - 0.1 * peaks[k];
      const yTop = gy + gh * 0.85 - curveY(xp, peaks[k]) * gh * 0.8, yLow = gy + gh * 0.85 - curveY(xp, peaks[1 - k]) * gh * 0.8;
      const s_ = c.answer ? 0 : pop(u - 0.35 - curveDraw(sc), 0.3);
      if (s_ > 0) {
        const ax = gx + gw * xp + 70;
        G.line(ctx, [[ax, yLow - 6], [ax, yTop + 14]], { color: INK, lw: 6, seed: 340 });
        G.line(ctx, [[ax - 16, yTop + 34], [ax, yTop + 10], [ax + 16, yTop + 34]], { color: INK, lw: 6, seed: 341 });
        pillTxt(ctx, c.tag || 'BIGGER SPIKE', ax + (SPIKE ? 200 : 150), SPIKE ? yTop + 20 : (yTop + yLow) / 2, { bg: BAD, fg: '#FFFFFF', size: SPIKE ? 38 : 30, padX: 20, scale: s_, seed: 342 });
      }
    }
  }

  // big stamped answer, on the word that gives it away (curve.answer + the scene's first cue)
  function answer(ctx, sc, t) {
    const txt = sc.curve && sc.curve.answer; if (!txt) return;
    const d = t - sc.t0 - cue(sc, 0, 2.4); if (d <= 0) return;
    const k = 1 + 1.2 * (1 - ease.outCubic(clamp(d / 0.16)));
    ctx.save(); ctx.translate(CX + 130, 865); ctx.rotate(-0.06); ctx.scale(k, k); ctx.globalAlpha *= clamp(d / 0.06);
    pillTxt(ctx, txt, 0, 0, { bg: BAD, fg: '#FFFFFF', size: 74, fam: HEAD, weight: 400, padX: 40, seed: 345 });
    ctx.restore();
  }

  // ---------- Dec 22 scene kinds: things that move and show the number, instead of static cards ----------
  // bars: [[emoji, "LABEL", value, "unit"?, "#color" | "good" | "warn" | "bad"?], ...]  2-3 columns drawn to scale from zero
  function sBars(ctx, sc, t, u) {
    const bs = sc.bars.slice(0, 3), n = bs.length, mx = Math.max(...bs.map((b) => +b[2])) || 1;
    let y = headline(ctx, sc.headline, 395, u, { size: 96 });
    if (sc.sub) { subline(ctx, sc.sub, y + 6, u); y += 60; }
    const base = 1165, top = y + 150, maxH = base - top, cw = n === 2 ? 300 : 230, step = n === 2 ? 440 : 310;
    G.line(ctx, [[90, base], [W - 90, base]], { color: LOOK.dark ? '#FFFFFF' : INK, lw: 6, seed: 600 });
    bs.forEach(([e, lab, v, unit, col, txt], k) => {
      const x = CX + (k - (n - 1) / 2) * step, st = cue(sc, k, 0.2 + k * 0.45);
      const g = ease.outCubic(clamp((u - st) / 0.7)), la = fade(u - Math.min(st, 0.1 + k * 0.12), 0.25);
      const c_ = { good: GOOD, warn: AMBER, bad: BAD }[col] || col || (k === 0 ? BAD : AMBER);
      const h = Math.max(10, maxH * (+v / mx) * g);
      if (g > 0) {
        G.rrect(ctx, x - cw / 2, base - h, cw, h, Math.min(24, h / 2), { fill: c_, stroke: INK, lw: 5, seed: 610 + k });
        const b = 1 + 0.18 * Math.max(0, 1 - Math.abs(u - st - 0.7) / 0.18);
        ctx.save(); ctx.translate(x, base - Math.max(h, 150) - 78); ctx.scale(b, b);
        G.text(ctx, txt !== undefined ? txt : fmt(Math.round(+v * g)) + (unit || ''), 0, 0, { size: Math.min(n === 2 ? 138 : 104, txt ? (n === 2 ? 560 : 420) / txt.length : 999), fam: HEAD, weight: 400, color: LOOK.head, align: 'center', baseline: 'middle', stroke: LOOK.dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.95)', strokeW: 16, boil: 0.3 });
        ctx.restore();
      }
      ctx.save(); ctx.globalAlpha *= la;
      emoji(ctx, e, x, base - 78 + Math.sin(t * 2.6 + k) * 6, n === 2 ? 132 : 110);
      pillTxt(ctx, lab, x, base + 58, { bg: '#FFFFFF', size: n === 2 ? 42 : 34, padX: 22, seed: 620 + k });
      ctx.restore();
    });
  }

  // dots: {"cols": [["🥣", "ONE JAR", 20, 14], ...], "names": ["CARBS", "FIBER"], "colors": ["#..", "#.."], "unit": "G"}
  // every dot is one gram (or one part); the second number of them turns the second color on the scene's LAST cue
  function sDots(ctx, sc, t, u) {
    const d = sc.dots, cols = d.cols.slice(0, 2), names = d.names || ['CARBS', 'FIBER'];
    const c0 = (d.colors || [])[0] || AMBER, c1 = (d.colors || [])[1] || GOOD, unit = d.unit === undefined ? 'G' : d.unit;
    let y = headline(ctx, sc.headline, 395, u, { size: 96 });
    if (sc.sub) { subline(ctx, sc.sub, y + 6, u); y += 60; }
    y += 20;
    if (cols.length === 2) {
      // [emoji, label, n, part]: `part` of the n dots are names[1], the rest names[0]. Drawn in pairs, colored on each side's cue.
      // "same": true: plain amounts to compare (11 g vs 27 g): one dot size for both, five in a row, each side in one color
      if (d.same) {
        const per = 5, big = Math.ceil(Math.max(cols[0][2], cols[1][2]) / per), gap = Math.min(76, (1130 - y - 175) / big), r = gap * 0.42, h = big * gap + 175;
        cols.forEach(([e, lab, tot], k) => {
          const x = CX + (k ? 1 : -1) * 240, st = cue(sc, k, 0.4 + k * 1.2), col = k ? c0 : c1;
          card(ctx, x - 215, y, 430, h, { seed: 640 + k, fill: '#FFFDF7' });
          emoji(ctx, e, x - 128, y + 78, 118); G.text(ctx, lab, x + 58, y + 82, { size: 50, fam: BODY, weight: 800, color: INK, align: 'center', baseline: 'middle', boil: 0 });
          for (let q = 0; q < tot; q++) { const a = pop(u - st - q * 0.03, 0.22); if (a > 0) G.ellipse(ctx, x + ((q % per) - 2) * gap, y + 155 + (Math.floor(q / per) + 0.5) * gap, r * a, r * a, { fill: col, stroke: INK, lw: 4, seed: 650 + q }); }
          pillTxt(ctx, names[1 - k], x, y + h + 62, { bg: col, fg: '#FFFFFF', size: 50, scale: pop(u - st, 0.35), seed: 665 + k });
        });
        return;
      }
      cols.forEach(([e, lab, tot, part], k) => {
        const rows = Math.ceil(tot / 2), gap = Math.min(96, (1140 - y - 170) / rows), r = gap * 0.4, x = CX + (k ? 1 : -1) * 240, turn = cue(sc, k, 0.4 + k * 1.2);
        card(ctx, x - 215, y, 430, rows * gap + 170, { seed: 640 + k, fill: '#FFFDF7' });
        emoji(ctx, e, x - 128, y + 78, 118); G.text(ctx, lab, x + 58, y + 82, { size: 50, fam: BODY, weight: 800, color: INK, align: 'center', baseline: 'middle', boil: 0 });
        for (let q = 0; q < tot; q++) {
          const row = Math.floor(q / 2), px = x + (q % 2 ? 1 : -1) * gap * 0.62, py = y + 160 + row * gap + gap / 2;
          const on1 = part >= tot || (part * 2 === tot ? q % 2 === 0 : q < part), f = clamp((u - turn - row * 0.09) / 0.2);
          const b = 1 + 0.3 * Math.sin(Math.PI * f);
          if (q % 2 === 0) G.line(ctx, [[px, py], [px + gap * 1.24, py]], { color: INK, lw: 6, seed: 645 + q });
          G.ellipse(ctx, px, py, r * b, r * b, { fill: f <= 0 ? '#DAD5CB' : on1 ? c1 : c0, stroke: INK, lw: 4, seed: 650 + q });
        }
      });
      const s0 = cue(sc, 0, 0.4), s1 = cue(sc, 1, 1.6);
      pillTxt(ctx, names[1], CX - 240, 1215, { bg: c1, fg: '#FFFFFF', size: 46, scale: pop(u - s0, 0.35), seed: 665 });
      pillTxt(ctx, names[0], CX + 240, 1215, { bg: c0, fg: INK, size: 46, scale: pop(u - s1, 0.35), seed: 666 });
      return;
    }
    const [, , tot, part] = cols[0], st = cue(sc, 0, 0.2), nc = sc.cue ? sc.cue.length : 0, turn = nc > 1 ? sc.cue[nc - 1] : st + 1.2;
    const per = tot >= 30 ? 10 : Math.min(7, Math.ceil(tot / 3)), rows = Math.ceil(tot / per), gap = Math.min(118, 800 / per, 390 / rows), r = gap * 0.4, boxH = rows * gap + 50;
    card(ctx, CX - 430, y, 860, boxH, { seed: 640, fill: '#FFFDF7' });
    for (let q = 0; q < tot; q++) {
      const row = Math.floor(q / per), inRow = Math.min(per, tot - row * per), px = CX + ((q % per) - (inRow - 1) / 2) * gap, py = y + 25 + row * gap + gap / 2;
      const a = pop(u - st - q * Math.min(0.05, 0.8 / tot), 0.3); if (a <= 0) continue;
      const f = clamp((u - turn - q * Math.min(0.045, 0.7 / Math.max(1, part))) / 0.18), on = q < part && f > 0, b = on ? 1 + 0.35 * Math.sin(Math.PI * f) : 1;
      G.ellipse(ctx, px, py, r * a * b, r * a * b, { fill: on ? c1 : c0, stroke: INK, lw: 4, seed: 650 + q });
    }
    const yy = y + boxH + 95;
    [[tot, names[0], c0, st, -1], [part, names[1], c1, turn, 1]].forEach(([v, nm, c_, s0, sg]) => {
      const a = pop(u - s0, 0.4); if (a <= 0) return;
      ctx.save(); ctx.translate(CX + sg * 225, yy); ctx.scale(a, a);
      G.text(ctx, Math.round(v * ease.outCubic(clamp((u - s0) / 0.8))) + unit, 0, 0, { size: 130, fam: HEAD, weight: 400, color: c_ === GOOD ? '#2E8B3A' : c_, align: 'center', baseline: 'middle', stroke: 'rgba(255,255,255,0.95)', strokeW: 16, boil: 0.3 });
      pillTxt(ctx, nm, 0, 105, { bg: c_, fg: '#FFFFFF', size: 42, seed: 660 + sg });
      ctx.restore();
    });
  }

  // wedge: {"parts": [["basmati", "RICE", 0.25, "#color"?], ...]}: a plate divided to scale, each part fills in on its cue
  function sWedge(ctx, sc, t, u) {
    const ps = sc.wedge.parts, y = headline(ctx, sc.headline, 395, u, { size: 96 });
    if (sc.sub) subline(ctx, sc.sub, y + 6, u);
    const R = 312, cx = CX, cy = Math.max(870, y + R + 40), COL = ['#F4D58D', '#A9DDB1', '#F6B8A6', '#BFD3F5'], pa = pop(u - 0.02, 0.35);
    if (pa <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pa, pa);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(12, 22, R + 34, R + 34, 0, 0, Math.PI * 2); ctx.fill();
    G.ellipse(ctx, 0, 0, R + 34, R + 34, { fill: '#FFFFFF', stroke: INK, lw: 6, seed: 800 });
    let a0 = -Math.PI / 2;
    const mids = ps.map(([e, lab, f, col], k) => {
      const a1 = a0 + f * Math.PI * 2, g = ease.outCubic(clamp((u - cue(sc, k, 0.3 + k * 0.8)) / 0.45)), mid = (a0 + a1) / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a1); ctx.closePath(); ctx.fillStyle = '#F1EEE7'; ctx.fill();
      if (g > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a0 + (a1 - a0) * g); ctx.closePath(); ctx.fillStyle = col || COL[k % 4]; ctx.fill(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a1); ctx.closePath(); ctx.stroke();
      a0 = a1; return mid;
    });
    ps.forEach(([e, lab, f], k) => {
      const s_ = pop(u - cue(sc, k, 0.3 + k * 0.8) - 0.12, 0.35); if (s_ <= 0) return;
      const d = R * (f >= 0.45 ? 0.5 : 0.6), x = Math.cos(mids[k]) * d, yy = Math.sin(mids[k]) * d;
      emoji(ctx, e, x, yy - 38 + Math.sin(t * 2.4 + k) * 5, (f >= 0.45 ? 190 : 138) * s_);
      pillTxt(ctx, lab, x, yy + (f >= 0.45 ? 88 : 62), { bg: '#FFFFFF', size: f >= 0.45 ? 38 : 32, padX: 18, scale: s_, seed: 810 + k });
    });
    ctx.restore();
  }

  function raspberries(ctx, x, y, size) { for (const [dx, dy] of [[-0.26, 0.1], [0.27, 0.12], [0, -0.18]]) raspberry(ctx, x + dx * size, y + dy * size, size * 0.26); }
  const BITS = [['#3E9B4F', 0], ['#D9423A', 1], ['#3E9B4F', 0], ['#FFF0B8', 2]];   // spinach, red pepper, cheese
  function bits(ctx, cx, cy, rx, ry, n, r, seed) {
    for (let i = 0; i < n; i++) {
      const a = U.hash(i, seed) * Math.PI * 2, d = Math.sqrt(U.hash(i, seed + 1)) * 0.86, [c, k] = BITS[i % 4];
      ctx.save(); ctx.translate(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d); ctx.rotate(U.hash(i, seed + 2) * 3); ctx.fillStyle = c;
      ctx.beginPath(); if (k === 0) ctx.ellipse(0, 0, r * 1.5, r * 0.7, 0, 0, Math.PI * 2); else ctx.roundRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.3); ctx.fill(); ctx.restore();
    }
  }
  function eggMuffin(ctx, x, y, size) {   // side view of a baked egg muffin
    const s = size; ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, s * 0.026); ctx.lineJoin = 'round';
    ctx.fillStyle = '#F7C948'; ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.06); ctx.lineTo(-s * 0.29, s * 0.36); ctx.quadraticCurveTo(0, s * 0.43, s * 0.29, s * 0.36); ctx.lineTo(s * 0.4, -s * 0.06); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); bits(ctx, 0, s * 0.18, s * 0.4, s * 0.22, 14, s * 0.026, 31); ctx.restore();
    ctx.fillStyle = '#EBA83A'; ctx.beginPath(); ctx.moveTo(-s * 0.44, -s * 0.03); ctx.bezierCurveTo(-s * 0.5, -s * 0.3, -s * 0.24, -s * 0.4, 0, -s * 0.38); ctx.bezierCurveTo(s * 0.24, -s * 0.4, s * 0.5, -s * 0.3, s * 0.44, -s * 0.03); ctx.quadraticCurveTo(0, s * 0.1, -s * 0.44, -s * 0.03); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); bits(ctx, 0, -s * 0.15, s * 0.42, s * 0.2, 18, s * 0.032, 41); ctx.restore();
    ctx.restore();
  }
  // hero: {"item": "eggmuffin" | emoji, "n": 1-3, "badge": ["3G", "CARBS"], "badge2": ["18G", "PROTEIN"]}: the finished dish, big, on a plate
  function sHero(ctx, sc, t, u) {
    const h = sc.hero, n = Math.min(3, h.n || (h.items || []).length || 1), y = headline(ctx, sc.headline, 395, u, { size: 104 }), tt = t - sc.t0;
    if (sc.sub) subline(ctx, sc.sub, y + 6, u);
    const cy = sc.ask ? 1010 : h.badge ? 925 : 980, sz = n === 1 ? 480 : 350, spots = n === 1 ? [[0, -110]] : n === 2 ? [[-150, -80], [150, -80]] : [[0, -270], [-168, -70], [168, -70]];
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(CX + 12, cy + 82, 400, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(CX, cy + 56, 400, 72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#D9D2C7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(CX, cy + 50, 300, 46, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    spots.forEach(([dx, dy], k) => {
      const a = k === 0 && n === 3 && sc.i === 0 ? ease.outBounce(clamp((tt - 0.5) / 0.5)) : 1; if (a <= 0) return;   // the hook's top one drops in
      emoji(ctx, (h.items || [])[k] || h.item, CX + dx, cy + dy - (1 - a) * 500 + Math.sin(t * 2.2 + k * 1.7) * 4, sz);
    });
    [[h.badge, CX - 170, cy + 290, -0.07, '#2FA45F', -1], [h.badge2, CX + 170, cy + 290, 0.07, '#2E6FB8', 0]].forEach(([b, x, yy, rot, col, ci], k) => {
      if (!b) return;
      const a = ci < 0 ? 1 + Math.sin(t * 5) * 0.03 : pop(tt - cue(sc, ci, 1.2), 0.35); if (a <= 0) return;
      ctx.save(); ctx.translate(x, yy + Math.sin(t * 3 + k) * 5); ctx.rotate(rot); ctx.scale(a, a);
      G.ellipse(ctx, 0, 0, 134, 134, { fill: col, stroke: INK, lw: 5, seed: 830 + k });
      G.text(ctx, b[0], 0, -20, { size: 88, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      G.text(ctx, b[1], 0, 54, { size: 38, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
    });
  }
  // tin: {"add": [["1 CUP", "spinach", "green"], ["1/2 CUP", "bell pepper", "red"], ["1/2 CUP", "cheese", "cheese"], ["6", "beaten eggs", "egg"]]} a 6-cup tin that fills on each cue
  //      {"bake": [["350°F", "oven"], ["20-25", "minutes"], ["160°F", "in the middle"]]} the same tin turning golden, one fact per cue
  function sTin(ctx, sc, t, u) {
    const d = sc.tin, list = d.add || d.bake, y = headline(ctx, sc.headline, 395, u, { size: 96 }), top = y + 30, tw = 860, th = 400, x0 = CX - tw / 2, dur = sc.t1 - sc.t0;
    G.rrect(ctx, x0 + 8, top + 14, tw, th, 44, { fill: 'rgba(0,0,0,0.18)', lw: 0, seed: 840 });
    G.rrect(ctx, x0, top, tw, th, 44, { fill: '#8F9BB0', stroke: INK, lw: 6, seed: 841 });
    const on = (k) => (d.bake ? 1 : ease.outCubic(clamp((u - cue(sc, k, 0.3 + k * 0.9)) / 0.4)));
    const lvl = {}; (d.add || [['', '', 'green'], ['', '', 'red'], ['', '', 'cheese'], ['', '', 'egg']]).forEach((a, k) => { lvl[a[2]] = on(k); });
    const bk = d.bake ? clamp((u - 0.4) / (dur - 1.0)) : 0;
    for (let c = 0; c < 6; c++) {
      const cx = x0 + tw * (0.18 + (c % 3) * 0.32), cy = top + th * (0.27 + Math.floor(c / 3) * 0.46), R = 84, r = R * (1 + 0.12 * bk);
      ctx.save(); ctx.fillStyle = '#5E6980'; ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, bk ? r : R - 2, 0, Math.PI * 2); ctx.clip();
      if (lvl.egg > 0) { const mix = (a, b) => Math.round(lerp(a, b, bk)); ctx.fillStyle = `rgb(${mix(252, 233)},${mix(214, 165)},${mix(90, 55)})`; ctx.beginPath(); ctx.arc(cx, cy, r * lvl.egg, 0, Math.PI * 2); ctx.fill(); }
      const drop = (kind, col, n, sh) => { const g = lvl[kind] || 0; if (g <= 0) return; for (let i = 0; i < n; i++) { const a = U.hash(i, c * 7 + sh) * 6.28, q = Math.sqrt(U.hash(i, c * 7 + sh + 1)) * R * 0.78; ctx.save(); ctx.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q - (1 - g) * 120); ctx.globalAlpha *= g; ctx.rotate(U.hash(i, sh + 2) * 3); ctx.fillStyle = col; ctx.beginPath(); if (kind === 'green') ctx.ellipse(0, 0, 17, 9, 0, 0, 6.3); else if (kind === 'red') ctx.roundRect(-9, -9, 18, 18, 4); else ctx.roundRect(-14, -3.5, 28, 7, 3); ctx.fill(); ctx.strokeStyle = 'rgba(43,33,24,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); } };
      drop('green', '#3E9B4F', 11, 50); drop('red', '#D9423A', 8, 60); drop('cheese', '#FFE9A0', 11, 70);
      ctx.restore();
      if (bk > 0) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    }
    if (d.bake) for (let i = 0; i < 5; i++) { const x = x0 + tw * (0.12 + i * 0.19), a = 0.35 + 0.25 * Math.sin(t * 3 + i); ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#E0562A'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = top + th + 14 + k * 4; const xx = x + Math.sin(k * 0.9 + t * 5) * 9; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
    const n = list.length, cols = n === 4 ? 2 : 3, cw = n === 4 ? 445 : 300, ch = n === 4 ? 118 : 190, gy = top + th + (n === 4 ? 40 : 78);
    list.forEach(([q, nm], k) => {
      const a = pop(u - cue(sc, k, 0.3 + k * 0.9), 0.3); if (a <= 0) return;
      const x = CX + ((k % cols) - (cols - 1) / 2) * (cw + 20), yy = gy + Math.floor(k / cols) * (ch + 16) + ch / 2;
      ctx.save(); ctx.translate(x, yy); ctx.scale(a, a); card(ctx, -cw / 2, -ch / 2, cw, ch, { seed: 850 + k, fill: '#FFFFFF' });
      if (n === 4) {
        const qs = 50, qw = G.measure(ctx, q, qs, HEAD, 400); G.text(ctx, q, -cw / 2 + 24, 3, { size: qs, fam: HEAD, weight: 400, color: LOOK.accent, baseline: 'middle', boil: 0 });
        const room = cw - qw - 62, ns = Math.min(40, Math.floor(40 * room / G.measure(ctx, nm, 40, BODY, 800))); G.text(ctx, nm, -cw / 2 + 38 + qw, 3, { size: ns, fam: BODY, weight: 800, color: INK, baseline: 'middle', boil: 0 });
      } else {
        G.text(ctx, q, 0, -28, { size: Math.min(74, Math.floor(74 * (cw - 40) / Math.max(1, G.measure(ctx, q, 74, HEAD, 400)))), fam: HEAD, weight: 400, color: LOOK.accent, align: 'center', baseline: 'middle', boil: 0 });
        G.text(ctx, nm, 0, 46, { size: 38, fam: BODY, weight: 800, color: INK, align: 'center', baseline: 'middle', boil: 0 });
      }
      ctx.restore();
    });
  }
  // a bowl of rice: jasmine = short plump grains (red bowl), basmati = long slim grains (green bowl)
  function riceBowl(ctx, x, y, size, long) {
    const R = size * 0.54;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, size * 0.03);
    ctx.fillStyle = '#FFFDF5'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.92, R * 0.78, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R * 0.9, R * 0.76, 0, Math.PI, 0); ctx.closePath(); ctx.clip();
    const n = long ? 34 : 38, gl = long ? R * 0.2 : R * 0.115, gw = long ? R * 0.042 : R * 0.07;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + U.hash(i, 21) * Math.PI, d = Math.sqrt(U.hash(i, 22)) * 0.92;
      ctx.save(); ctx.translate(Math.cos(a) * R * 0.88 * d, Math.sin(a) * R * 0.74 * d); ctx.rotate(U.hash(i, 23) * Math.PI);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#B9A98C'; ctx.lineWidth = Math.max(1.4, size * 0.012); ctx.beginPath(); ctx.ellipse(0, 0, gl, gw, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, size * 0.03); ctx.fillStyle = long ? '#3FA66B' : '#D9534A';
    ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.bezierCurveTo(R * 0.95, R * 0.62, R * 0.5, R * 0.84, 0, R * 0.84); ctx.bezierCurveTo(-R * 0.5, R * 0.84, -R * 0.95, R * 0.62, -R, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function sugar(ctx, x, y, size) {   // three sugar cubes
    const c = size * 0.42;
    for (const [dx, dy, r] of [[-0.25, 0.2, -0.05], [0.24, 0.22, 0.06], [0, -0.2, 0.1]]) {
      ctx.save(); ctx.translate(x + dx * size, y + dy * size); ctx.rotate(r); ctx.lineWidth = Math.max(2.5, size * 0.03); ctx.strokeStyle = INK;
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-c / 2, -c / 2, c, c, c * 0.14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(150,175,210,0.45)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc((U.hash(i, 5) - 0.5) * c * 0.75, (U.hash(i, 6) - 0.5) * c * 0.75, c * 0.05, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  }
  function raspberry(ctx, x, y, r, seed = 1) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#A3123A'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, r * 0.08); ctx.stroke();
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const px = (i + (j & 1 ? 0.5 : 0)) * r * 0.42, py = j * r * 0.4; if (Math.hypot(px, py) > r * 0.82) continue;
      ctx.fillStyle = '#D92B57'; ctx.beginPath(); ctx.arc(px, py, r * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(px - r * 0.06, py - r * 0.07, r * 0.06, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // jar: {"layers": [["1 OZ", "chia seeds", "#hex", 0.2, "seeds"?], ...], "top": "raspberry" | "🫐", "mix": true}
  // A drawn glass that fills as each ingredient is said. "mix": finished look (one speckled pudding). Good for puddings, oats, yogurt cups, smoothies.
  function sJar(ctx, sc, t, u) {
    const j = sc.jar, L = j.layers || [], labels = !j.mix && L.some((l) => l[0] || l[1]);
    let y = headline(ctx, sc.headline, 395, u, { size: labels ? 96 : 104 });
    if (sc.sub) { subline(ctx, sc.sub, y + 6, u); y += 60; }
    const jw = labels ? 360 : 440, bot = sc.ask ? 1150 : 1180, topY = y + (j.top ? 190 : 90), jh = bot - topY, cx = labels ? 270 : CX, x0 = cx - jw / 2, tt = t - sc.t0;
    const inner = () => { ctx.beginPath(); ctx.roundRect(x0 + 12, topY + 10, jw - 24, jh - 22, [10, 10, 46, 46]); };
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(cx + 14, bot + 6, jw * 0.52, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; inner(); ctx.fill(); inner(); ctx.clip();
    let lvl = 0;
    const seeds = (y1, y2, n, sd, drift) => { for (let i = 0; i < n; i++) { const px = x0 + 24 + U.hash(i, sd) * (jw - 48), py = lerp(y1, y2, U.hash(i, sd + 1)) + (drift ? Math.sin(t * 1.4 + i) * 5 : 0); ctx.fillStyle = i % 3 ? '#3B332E' : '#8A7C70'; ctx.beginPath(); ctx.ellipse(px, py, 6.5, 4.6, U.hash(i, sd + 2) * 3, 0, Math.PI * 2); ctx.fill(); } };
    const usable = jh - 60;
    L.forEach(([, , col, h, kind], k) => {
      const g = j.mix ? 1 : ease.outCubic(clamp((tt - cue(sc, k, 0.3 + k * 0.9)) / 0.8)); if (g <= 0) return;
      const y2 = bot - 12 - lvl * usable, hh = h * usable * g, y1 = y2 - hh;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y2 + 2); ctx.lineTo(x0, y1);
      for (let i = 0; i <= 12; i++) ctx.lineTo(x0 + jw * i / 12, y1 + Math.sin(t * 5 + i * 0.9) * 5 * (j.mix ? 0.3 : 1.4 - g)); ctx.lineTo(x0 + jw, y2 + 2); ctx.fill();
      if (kind === 'seeds') seeds(y1 + 10, y2 - 8, Math.round(h * 420), 700 + k * 5, !!j.mix);
      lvl += h * g;
    });
    ctx.restore();
    ctx.save(); inner(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.roundRect(x0 + 34, topY + 60, 20, jh * 0.5, 10); ctx.fill(); ctx.restore();
    G.rrect(ctx, x0 - 6, topY - 16, jw + 12, 40, 18, { fill: LOOK.dark ? '#E8EEF8' : '#FFFFFF', stroke: INK, lw: 5, seed: 690 });
    if (j.top) {
      const spots = [[-0.3, 14, 1], [0.02, 6, 1.05], [0.32, 16, 1], [-0.15, -52, 0.95], [0.18, -56, 0.98], [0.02, -112, 0.9]];
      spots.forEach(([fx, dy, k_], i) => {
        const a = j.mix ? (i === 5 && sc.i === 0 ? ease.outBounce(clamp((tt - 0.7) / 0.5)) : 1) : ease.outBounce(clamp((tt - cue(sc, L.length, 99) - i * 0.07) / 0.4)); if (a <= 0) return;   // the hook's last berry drops in
        const px = cx + fx * jw * 0.9, py = topY - 30 + dy - (1 - a) * 420 + Math.sin(t * 2.4 + i) * 3, r = jw * 0.115 * k_;
        if (j.top === 'raspberry') raspberry(ctx, px, py, r, i); else emoji(ctx, j.top, px, py, r * 2.3);
      });
    }
    if (labels) L.concat(j.top_label ? [j.top_label] : []).forEach(([q, nm], k, arr) => {
      if (!q && !nm) return;
      const a = ease.outCubic(clamp((tt - cue(sc, k, 0.3 + k * 0.9)) / 0.35)); if (a <= 0) return;
      const rh = Math.min(200, (bot - y - 60) / arr.length), yy = y + 60 + k * rh;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - a) * 120, 0);
      card(ctx, 500, yy, 510, rh - 26, { seed: 695 + k, fill: '#FFFFFF' });
      G.text(ctx, q, 535, yy + (rh - 26) * 0.34, { size: 62, fam: HEAD, weight: 400, color: LOOK.accent, baseline: 'middle', boil: 0 });
      const ns = Math.max(32, Math.min(42, Math.floor(42 * 440 / G.measure(ctx, nm, 42, BODY, 800))));
      G.text(ctx, nm, 535, yy + (rh - 26) * 0.74, { size: ns, fam: BODY, weight: 800, color: INK, baseline: 'middle', boil: 0 });
      ctx.restore();
    });
    if (j.badge2) {   // a second number, on the scene's first cue
      const [v, l1, l2] = j.badge2, a = pop(tt - cue(sc, 0, 1.2), 0.35);
      if (a > 0) { ctx.save(); ctx.translate(178, topY + 235 + Math.sin(t * 3) * 5); ctx.rotate(-0.1); ctx.scale(a, a);
        G.ellipse(ctx, 0, 0, 128, 128, { fill: '#2E8B3A', stroke: INK, lw: 5, seed: 697 });
        G.text(ctx, v, 0, -34, { size: 84, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
        G.text(ctx, l1, 0, 28, { size: 34, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
        if (l2) G.text(ctx, l2, 0, 66, { size: 34, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
        ctx.restore(); }
    }
    if (j.badge) {
      const [v, lab] = j.badge, b = 1 + Math.sin(t * 5) * 0.03;
      ctx.save(); ctx.translate(W - 205, topY + 60); ctx.rotate(0.12); ctx.scale(b, b);
      G.ellipse(ctx, 0, 0, 138, 138, { fill: LOOK.accent, stroke: INK, lw: 5, seed: 699 });
      G.text(ctx, v, 0, -18, { size: 92, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      G.text(ctx, lab, 0, 54, { size: 40, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
    }
  }

  // ---------- a small side-view person who does the movement ----------
  const ik = (A, B, l1, l2, dir) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.5);
    const a = Math.atan2(dy, dx), c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [A[0] + Math.cos(a + dir * c) * l1, A[1] + Math.sin(a + dir * c) * l1];
  };
  const wave0 = (p) => 0.5 - 0.5 * Math.cos(p * Math.PI * 2);
  // poses: sit, calf_raise (seated), stand, heel_raise (standing), squat, march, walk. (x, y) = floor under the hips.
  function mover(ctx, pose, x, y, s, t, { hl = false, dim = false, shirt = '#2E9D6E', lift = null } = {}) {
    const TH = 150, SH = 150, FT = 78, seated = pose === 'sit' || pose === 'calf_raise';
    const rate = { calf_raise: 0.9, heel_raise: 0.7, squat: 0.5, march: 0.8, walk: 0.9, climb: STAIR.up, descend: STAIR.down }[pose] || 0, p = t * rate;
    const wave = (q) => (lift === null ? wave0(q) : lift);
    let hip = [0, -328], lean = 0.04, feet;                       // feet: [heelX, heelY, tilt] near + far
    const heelUp = (toeX, a) => ({ heel: [toeX - Math.cos(a) * FT, -10 - Math.sin(a) * FT], toe: [toeX, -10] });
    if (seated) { hip = [0, -176]; lean = pose === 'sit' ? 0.16 : 0.0; const a = pose === 'calf_raise' ? wave(p) * 0.85 : 0; feet = [heelUp(222, a), heelUp(214, a)]; }
    else if (pose === 'heel_raise') { const a = wave(p) * 0.7; hip = [0, -328 - Math.sin(a) * FT * 0.9]; feet = [heelUp(58, a), heelUp(48, a)]; }
    else if (pose === 'squat') { const k = wave(p); hip = [-62 * k, -328 + 144 * k]; lean = 0.04 + 0.5 * k; feet = [heelUp(66, 0), heelUp(54, 0)]; }
    else if (pose === 'march' || pose === 'walk') {
      feet = [0, 0.5].map((o) => {
        const q = ((p + o) % 1 + 1) % 1, sw = q < 0.5;
        if (pose === 'march') { const l = sw ? Math.sin(q * 2 * Math.PI) : 0; return { heel: [-20 + l * 95, -10 - l * 135], toe: [58 + l * 95, -10 - l * 125] }; }
        const fx = sw ? lerp(-95, 95, ease.inOutQuad ? ease.inOutQuad(q * 2) : q * 2) : lerp(95, -95, (q - 0.5) * 2), l = sw ? Math.sin(q * 2 * Math.PI) * 42 : 0;
        return { heel: [fx - 25, -10 - l], toe: [fx + 53, -10 - l * 0.6] };
      });
      hip = [0, -314 - Math.abs(Math.sin(p * Math.PI * 2)) * 8]; lean = pose === 'walk' ? 0.1 : 0.03;
    } else if (pose === 'climb' || pose === 'descend') {   // y = 0 is the lower of the two steps in use; stairView scrolls the steps to match
      const { R, H } = STAIR, a = STAIR.a[pose], up = pose === 'climb', e2 = ease.inOutQuad || ((k) => k);
      feet = [0, 0.5].map((o) => {
        const q = ((p + o) % 1 + 1) % 1, st = q < 0.5, k = st ? q * 2 : (q - 0.5) * 2;
        const x0 = a - R, yF = up ? -H : 0, yB = up ? 0 : -H;
        const fx = st ? lerp(a, x0, k) : lerp(x0, a, e2(k)), fy = st ? lerp(yF, yB, k) : lerp(yB, yF, up ? Math.min(1, k * 1.5) : Math.max(0, k * 1.8 - 0.8)) - Math.sin(k * Math.PI) * 34;
        const tilt = st ? 0 : Math.sin(k * Math.PI) * 14;
        return { heel: [fx, fy - 10 - tilt], toe: [fx + FT, fy - 10] };
      });
      hip = [0, (up ? -322 : -330) - Math.abs(Math.sin(p * Math.PI * 2)) * 7]; lean = up ? 0.13 : 0.01;
    } else feet = [heelUp(58, 0), heelUp(48, 0)];
    const skin = '#D9A07C', pants = '#4B6FD6', pants2 = '#3A56AB';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (dim) ctx.globalAlpha *= 0.55;
    const onStairs = pose === 'climb' || pose === 'descend';
    if (!onStairs) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(seated ? 60 : 10, 2, seated ? 210 : 120, 16, 0, 0, Math.PI * 2); ctx.fill(); }
    if (seated) {
      const w = '#B8773F';
      for (const lx of [-78, 74]) G.limb(ctx, [[lx, -130], [lx, -6]], { color: w, lw: 20, seed: 711 + lx });
      G.limb(ctx, [[-88, -140], [-100, -390]], { color: w, lw: 22, seed: 713 });
      G.rrect(ctx, -102, -146, 200, 30, 12, { fill: w, stroke: INK, lw: 5, seed: 714 });
    }
    const shoulder = [hip[0] + Math.sin(lean) * 180, hip[1] - Math.cos(lean) * 180];
    const leg = (f, near) => {
      const ank = [f.heel[0] + 14, f.heel[1] - 22], knee = ik(hip, ank, TH, SH, -1);
      G.limb(ctx, [hip, knee], { color: near ? pants : pants2, lw: 58, seed: near ? 720 : 725 });
      G.limb(ctx, [knee, ank], { color: near ? pants : pants2, lw: 46, seed: near ? 721 : 726 });
      G.limb(ctx, [[f.heel[0] + 6, f.heel[1] - 8], [f.toe[0] - 10, f.toe[1] - 6]], { color: near ? '#FFFFFF' : '#D5D9E6', lw: 30, seed: near ? 722 : 727 });
      if (near && hl) {   // the soleus glows on the back of the calf
        const k = 0.45 + 0.55 * wave(p), nx = -(ank[1] - knee[1]) / SH, ny = (ank[0] - knee[0]) / SH;
        const at = (f_, o) => [lerp(knee[0], ank[0], f_) + nx * o, lerp(knee[1], ank[1], f_) + ny * o];
        ctx.save(); ctx.shadowColor = '#FF8A3D'; ctx.shadowBlur = 40 * k; ctx.lineCap = 'round'; ctx.lineWidth = 24; ctx.strokeStyle = `rgba(255,${Math.round(150 - 70 * k)},40,${0.6 + 0.4 * k})`;
        ctx.beginPath(); const a1 = at(0.32, 10), a2 = at(0.52, 26), a3 = at(0.82, 8); ctx.moveTo(...a1); ctx.quadraticCurveTo(a2[0], a2[1], a3[0], a3[1]); ctx.stroke(); ctx.restore();
      }
    };
    const swing = onStairs ? Math.sin(p * Math.PI * 2) * 0.8 : pose === 'walk' || pose === 'march' ? Math.sin(p * Math.PI * 2) : 0;
    const arm = (d, near) => {
      const hand = seated ? [hip[0] + 118, hip[1] - 28] : pose === 'squat' ? [shoulder[0] + 60 + 95 * wave(p), shoulder[1] + 130 - 95 * wave(p)] : [shoulder[0] + 18 + d * 70, shoulder[1] + 150 - Math.abs(d) * 22];
      if (onStairs && !near) { const rx = pose === 'climb' ? 104 : 62; hand[0] = rx; hand[1] = stairY(pose, rx) - STAIR.rail; }   // far hand on the rail
      const el = ik(shoulder, hand, 88, 84, 1);
      G.limb(ctx, [shoulder, el], { color: near ? shirt : G.tint(shirt, -0.25), lw: 38, seed: near ? 730 : 735 });
      G.limb(ctx, [el, hand], { color: near ? skin : G.tint(skin, -0.15), lw: 28, seed: near ? 731 : 736 });
    };
    arm(-swing, false); leg(feet[1], false);
    G.limb(ctx, [[hip[0], hip[1] - 14], shoulder], { color: shirt, lw: 92, seed: 740 });
    leg(feet[0], true);
    const hx = shoulder[0] + Math.sin(lean) * 95 + 8, hy = shoulder[1] - 98 + (pose === 'sit' ? 10 : 0);
    G.limb(ctx, [shoulder, [hx - 4, hy + 30]], { color: skin, lw: 32, seed: 741 });
    G.ellipse(ctx, hx - 10, hy - 8, 62, 62, { fill: '#3B2416', stroke: INK, lw: 5, seed: 742 });
    G.ellipse(ctx, hx + 8, hy + 6, 50, 52, { fill: skin, stroke: INK, lw: 4, seed: 743 });
    ctx.fillStyle = '#3B2416'; ctx.beginPath(); ctx.ellipse(hx - 12, hy - 30, 54, 26, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + 34, hy + 2, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    if (pose === 'sit') { ctx.moveTo(hx + 26, hy + 30); ctx.lineTo(hx + 44, hy + 28); } else ctx.arc(hx + 30, hy + 20, 13, 0.2, 1.7); ctx.stroke();
    arm(swing, true);
    ctx.restore();
    return { heel: [x + feet[0].heel[0] * s, y + feet[0].heel[1] * s], toe: [x + feet[0].toe[0] * s, y - 10 * s], up: pose === 'calf_raise' || pose === 'heel_raise' ? wave(p) : 0 };
  }
  // ---------- stairs: the steps scroll under a person who climbs or comes down ----------
  const STAIR = { R: 122, H: 66, rail: 350, up: 0.72, down: 0.55, a: { climb: 30, descend: 38 } };   // step run, rise, rail height (person units), two-step cycles a second
  const stairY = (pose, x) => { const k = (x - (STAIR.a[pose] - 14)) / STAIR.R; return pose === 'climb' ? -STAIR.H - k * STAIR.H : k * STAIR.H; };   // top of the steps at x
  function stairIcon(ctx, x, y, size) {
    const n = 4, d = size * 0.8 / n, x0 = x - size * 0.4, yb = y + size * 0.4;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0, yb); for (let k = 0; k < n; k++) { ctx.lineTo(x0 + k * d, yb - (k + 1) * d); ctx.lineTo(x0 + (k + 1) * d, yb - (k + 1) * d); } ctx.lineTo(x0 + n * d, yb); ctx.closePath();
    ctx.fillStyle = '#C98A4B'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, size * 0.04); ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
  // a window onto a staircase with a person on it. dir "climb": up to the right; "descend": down to the left, on the same stairs.
  function stairView(ctx, x, y, w, h, s, t, dir, { r = 34, at = 0.44, foot = 95, seed = 900 } = {}) {
    const { R, H, rail } = STAIR, a = STAIR.a[dir], p = t * STAIR[dir === 'climb' ? 'up' : 'down'];
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
    ctx.fillStyle = '#FFE6BF'; ctx.fillRect(x, y, w, h);
    if (dir === 'descend') { ctx.translate(2 * x + w, 0); ctx.scale(-1, 1); }
    ctx.translate(x + w * at, y + h - foot); ctx.scale(s, s);
    const L = -(w * at) / s - 60, Rr = (w * (1 - at)) / s + 60, bot = foot / s + 60, X = 2 * p * R, sg = dir === 'climb' ? -1 : 1;
    // pictures on the wall move with the stairs
    const gap = 620, off = ((X % gap) + gap) % gap;
    for (let k = -2; k <= 3; k++) { const wx = k * gap + 260 - off, wy = stairY(dir, wx) - 640, id = Math.round((X - off) / gap) + k; if (wx < L - 200 || wx > Rr + 200) continue;
      ctx.fillStyle = ['#8FB8DE', '#E8A0A0', '#A8D5A2'][((id % 3) + 3) % 3]; ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 14; ctx.beginPath(); ctx.rect(wx - 75, wy - 60, 150, 120); ctx.fill(); ctx.stroke(); }
    const n0 = Math.floor((L + X - a + 14) / R) - 1, n1 = Math.ceil((Rr + X - a + 14) / R) + 1, left = (n) => n * R + a - 14 - X;
    // rail behind the person
    for (let n = n0; n <= n1; n++) { const bx = left(n) + R / 2; G.line(ctx, [[bx, stairY(dir, left(n))], [bx, stairY(dir, bx) - rail]], { color: '#D9B27C', lw: 11, seed: seed + 1 }); }
    ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(L, stairY(dir, L) - rail + 8); ctx.lineTo(Rr, stairY(dir, Rr) - rail + 8); ctx.stroke();
    ctx.strokeStyle = '#A8672F'; ctx.lineWidth = 24; ctx.stroke();
    // steps
    ctx.beginPath(); ctx.moveTo(left(n0), bot + 900);
    for (let n = n0; n <= n1; n++) { const e = left(n), yy = stairY(dir, e); ctx.lineTo(e, yy); ctx.lineTo(e + R, yy); }
    ctx.lineTo(left(n1) + R, bot + 900); ctx.closePath(); ctx.fillStyle = '#C98A4B'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    for (let n = n0; n <= n1; n++) { const e = left(n), yy = stairY(dir, e); ctx.fillStyle = '#E9B677'; ctx.fillRect(e + 3, yy + 3, R - 3, 15); }
    mover(ctx, dir, 0, 0, 1, t, {});
    ctx.restore();
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); ctx.restore();
  }
  // stairs: {"dir": "climb" | "descend", "badge": ["18%", "LOWER", "BLOOD SUGAR"], "steps": [["climb", "UP"], ["descend", "DOWN"], ["climb", "6 TIMES"], ["descend", "3 MINUTES"]]}: with "steps" the person turns and the word changes on each cue
  function sStairs(ctx, sc, t, u) {
    const d = sc.stairs; let y = headline(ctx, sc.headline, 395, u, { size: 100 });
    if (sc.sub) { subline(ctx, sc.sub, y + 6, u); y += 62; }
    const top = y + 22, h = (sc.ask ? 1190 : 1300) - top, s = Math.min(1, (h - 150) / 720);
    let dir = d.dir || 'climb', k = -1;
    if (d.steps) { d.steps.forEach((q, j) => { if (u >= cue(sc, j, 0.2 + j * 1.2)) k = j; }); dir = d.steps[Math.max(0, k)][0]; }
    stairView(ctx, 40, top, W - 80, h, s, t + 0.35, dir, { at: dir === 'climb' ? 0.4 : 0.42, foot: 120 });
    if (k >= 0) { const wd = d.steps[k][1], x = W - 265; pillTxt(ctx, wd, x, top + h - 100, { bg: GOLD, size: wd.length > 7 ? 60 : 78, fam: HEAD, weight: 400, scale: pop(u - cue(sc, k, 0.2 + k * 1.2), 0.28), seed: 905 + k }); }
    if (d.badge) {
      const [v, l1, l2] = d.badge, b = 1 + Math.sin(t * 5) * 0.03;
      ctx.save(); ctx.translate(W - 205, top + h - 165); ctx.rotate(-0.08); ctx.scale(b, b);
      G.ellipse(ctx, 0, 0, 155, 155, { fill: '#2FA45F', stroke: INK, lw: 6, seed: 910 });
      G.text(ctx, v, 0, l2 ? -34 : -18, { size: 100, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      G.text(ctx, l1, 0, 40, { size: 38, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      if (l2) G.text(ctx, l2, 0, 80, { size: 31, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
    }
  }
  function cauliflower(ctx, x, y, size) {
    const s = size; ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, s * 0.026); ctx.lineJoin = 'round';
    [[-0.3, 0.12, -0.75], [0.3, 0.12, 0.75], [-0.16, 0.24, -0.35], [0.16, 0.24, 0.35]].forEach(([lx, ly, r], k) => { ctx.save(); ctx.translate(lx * s, ly * s); ctx.rotate(r); ctx.fillStyle = k < 2 ? '#5FA84C' : '#7CC061'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.15, s * 0.29, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); });
    const F = [[-0.23, -0.02, 0.15], [0.23, -0.02, 0.15], [0, 0.03, 0.18], [-0.13, -0.18, 0.16], [0.13, -0.18, 0.16], [0, -0.25, 0.14], [0, -0.1, 0.17]];
    F.forEach(([a, b, r]) => { ctx.fillStyle = '#FFF8E7'; ctx.beginPath(); ctx.arc(a * s, b * s, r * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    F.forEach(([a, b, r], k) => { ctx.fillStyle = '#FFF8E7'; ctx.beginPath(); ctx.arc(a * s, b * s, r * s * 0.86, 0, Math.PI * 2); ctx.fill(); for (let i = 0; i < 6; i++) { const q = U.hash(i, 60 + k) * 6.28, d = U.hash(i, 61 + k) * r * s * 0.65; ctx.fillStyle = '#E9DDC0'; ctx.beginPath(); ctx.arc(a * s + Math.cos(q) * d, b * s + Math.sin(q) * d, s * 0.018, 0, Math.PI * 2); ctx.fill(); } });
    ctx.restore();
  }
  // pan: a skillet on the heat. {"toss": true, "badge": ["21G", "CARBS"]}: the finished dish flies up and lands, over and over (hook, closing scene)
  //      {"have": ["cauliflower"], "add": [["2 CUPS", "riced cauliflower", "cauliflower"], ["1/2 CUP", "peas + carrots", "veg"], ["2", "eggs, scrambled", "egg"], ["1 TBSP", "soy sauce", "soy"]]}: 2 of these per scene, each drops in on its cue
  function sPan(ctx, sc, t, u) {
    const d = sc.pan, y = headline(ctx, sc.headline, 395, u, { size: 100 }); if (sc.sub) subline(ctx, sc.sub, y + 6, u);
    const toss = !!d.toss, add = d.add || [], rx = 335, ry = 122, cx = 440, cy = toss ? (sc.ask ? 1045 : 1150) : 930, T = 1.7;
    const ph = toss ? (((t - sc.t0) / T + 0.24) % 1 + 1) % 1 : 0, tilt = toss ? Math.sin(ph * Math.PI * 2 + 0.6) * 0.05 : Math.sin(t * 3) * 0.008, lift = toss ? -Math.max(0, Math.sin((ph + 0.12) * Math.PI * 2)) * 26 : 0;
    const lv = {}; (d.have || (toss ? ['cauliflower', 'veg', 'egg', 'soy'] : [])).forEach((k) => { lv[k] = 9; });
    add.forEach((a, k) => { lv[a[2]] = u - cue(sc, k, 0.3 + k * 1.2); });
    // flames
    for (let i = 0; i < 9; i++) { const fx = cx - 210 + i * 52, fh = 34 + 14 * Math.sin(t * 13 + i * 2.1); ctx.fillStyle = i % 2 ? '#4FA3F7' : '#2E7BE0'; ctx.beginPath(); ctx.moveTo(fx - 17, cy + 168); ctx.quadraticCurveTo(fx - 15, cy + 168 - fh * 0.6, fx, cy + 168 - fh); ctx.quadraticCurveTo(fx + 15, cy + 168 - fh * 0.6, fx + 17, cy + 168); ctx.fill(); }
    G.rrect(ctx, cx - 260, cy + 166, 520, 22, 10, { fill: '#4A4F5C', stroke: INK, lw: 4, seed: 960 });
    ctx.save(); ctx.translate(cx, cy + lift); ctx.rotate(tilt);
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(rx - 10, 12); ctx.lineTo(rx + 215, -28); ctx.stroke(); ctx.strokeStyle = '#7A4A2A'; ctx.lineWidth = 50; ctx.stroke();
    ctx.fillStyle = '#2C3038'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.bezierCurveTo(-rx + 20, 150, -rx + 90, 168, 0, 168); ctx.bezierCurveTo(rx - 90, 168, rx - 20, 150, rx, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#596070'; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3A3F4A'; ctx.beginPath(); ctx.ellipse(0, 8, rx - 24, ry - 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const maxH = cy - (y + (sc.sub ? 78 : 26)) - 75;   // the highest bit stays under the headline
    // the food: every bit keeps its place in the pan and, in a toss, its own flight
    const soy = clamp((lv.soy === undefined ? -1 : lv.soy) / 0.8), mix = (a, b) => Math.round(lerp(a, b, soy)), cream = `rgb(${mix(255, 238)},${mix(248, 212)},${mix(231, 160)})`, bitsN = [];
    [['cauliflower', 150], ['veg', 46], ['egg', 26]].forEach(([k, n], s) => { if (lv[k] === undefined || lv[k] <= 0) return; for (let i = 0; i < n; i++) { const a = U.hash(i, 970 + s * 5) * 6.283, r = Math.sqrt(U.hash(i, 971 + s * 5)) * 0.9; bitsN.push([k, i, Math.cos(a) * r, Math.sin(a) * r, U.hash(i, 972 + s * 5)]); } });
    bitsN.sort((a, b) => a[3] - b[3]);
    bitsN.forEach(([k, i, px, py, h]) => {
      const inn = ease.outBounce(clamp((lv[k] - h * 0.3) / 0.5)), stir = toss ? 0 : Math.sin(t * 2.6 + i) * 5;
      let x = px * (rx - 40) + stir, yy = py * (ry - 30) - (1 - r2(px, py)) * 26 - (1 - inn) * 420, rot = h * 6.28;
      if (toss) { const q = ((ph - h * 0.10) % 1 + 1) % 1, f = q < 0.62 ? Math.sin(q / 0.62 * Math.PI) : 0, on = h > 0.18 ? 1 : 0.12; yy -= f * on * maxH * (0.36 + 0.64 * U.hash(i, 990)); x += f * on * (U.hash(i, 991) - 0.5) * 150 - f * on * 20; rot += q * 7 * on; }
      if (inn <= 0) return;
      ctx.save(); ctx.globalAlpha *= clamp((lv[k] - h * 0.3) / 0.1); ctx.translate(cx + x, cy + lift * 0.6 + yy); ctx.rotate(rot); ctx.strokeStyle = 'rgba(43,33,24,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath();
      if (k === 'cauliflower') { ctx.fillStyle = cream; ctx.roundRect(-13, -9, 26, 18, 8); }
      else if (k === 'veg') { if (i % 2) { ctx.fillStyle = '#4CAF50'; ctx.arc(0, 0, 13, 0, 6.3); } else { ctx.fillStyle = '#F28C28'; ctx.roundRect(-12, -12, 24, 24, 5); } }
      else { ctx.fillStyle = '#FFD447'; ctx.ellipse(0, 0, 27, 17, 0, 0, 6.3); }
      ctx.fill(); ctx.stroke(); ctx.restore();
    });
    if (lv.soy !== undefined && lv.soy > 0 && lv.soy < 0.9) { ctx.save(); ctx.strokeStyle = '#5A2E12'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); const sx = cx + Math.sin(lv.soy * 9) * 130; ctx.moveTo(sx, cy - 260 + 60 * lv.soy); ctx.quadraticCurveTo(sx + 14, cy - 140, sx, cy - 20); ctx.stroke(); ctx.restore(); }
    // steam
    if (!toss) for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= 0.4 * Math.sin(q * Math.PI); ctx.strokeStyle = '#A99F92'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const xx = cx - 150 + i * 150 + Math.sin(k * 0.8 + t * 3 + i) * 12, yy = cy - 125 - q * 80 - k * 8; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
    add.forEach(([q, nm], k) => {
      const a = pop(u - cue(sc, k, 0.3 + k * 1.2), 0.3); if (a <= 0) return;
      const cw = 880, ch = 108, yy = 1190 + k * 122;
      ctx.save(); ctx.translate(CX, yy); ctx.scale(a, a); card(ctx, -cw / 2, -ch / 2, cw, ch, { seed: 965 + k, fill: '#FFFFFF' });
      const qw = G.measure(ctx, q, 62, HEAD, 400), ns = Math.min(52, Math.floor(52 * (cw - qw - 110) / G.measure(ctx, nm, 52, BODY, 800)));
      G.text(ctx, q, -cw / 2 + 36, 3, { size: 62, fam: HEAD, weight: 400, color: LOOK.accent, baseline: 'middle', boil: 0 });
      G.text(ctx, nm, -cw / 2 + 64 + qw, 3, { size: ns, fam: BODY, weight: 800, color: INK, baseline: 'middle', boil: 0 }); ctx.restore();
    });
    if (d.badge) {
      const [v, lab] = d.badge, b = 1 + Math.sin(t * 5) * 0.03;
      ctx.save(); ctx.translate(W - 185, cy - 300); ctx.rotate(0.1); ctx.scale(b, b);
      G.ellipse(ctx, 0, 0, 145, 145, { fill: '#2FA45F', stroke: INK, lw: 6, seed: 966 });
      G.text(ctx, v, 0, -20, { size: 98, fam: HEAD, weight: 400, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 });
      G.text(ctx, lab, 0, 58, { size: 42, fam: BODY, weight: 800, color: '#FFFFFF', align: 'center', baseline: 'middle', boil: 0 }); ctx.restore();
    }
  }
  const r2 = (a, b) => Math.min(1, a * a + b * b);
  // timeline: [["🍽️", "0 H", "YOU EAT"], ["climb", "1 HOUR", "3 MINUTES"], ...]: what to do when, top to bottom, one row per cue ("climb" shows the person on the stairs)
  function sTimeline(ctx, sc, t, u) {
    const rows = sc.timeline, n = rows.length, y = headline(ctx, sc.headline, 395, u, { size: 96 }) + 30, rh = (1310 - y) / n, lx = 235;
    const cs = rows.map((q, k) => cue(sc, k, 0.2 + k * 1.1)), mid = (k) => y + rh * (k + 0.5);
    G.line(ctx, [[lx, mid(0)], [lx, mid(n - 1)]], { color: LOOK.dark ? '#59628C' : '#CFC8BC', lw: 16, seed: 920 });
    let end = mid(0); for (let k = 1; k < n; k++) end += rh * clamp((u - (cs[k] - 0.45)) / 0.5);
    if (end > mid(0) + 2) G.line(ctx, [[lx, mid(0)], [lx, end]], { color: GOLD, lw: 16, seed: 921 });
    rows.forEach(([pic, when, what], k) => {
      const a = k === 0 ? Math.max(pop(u - cs[k], 0.3), 0) : pop(u - cs[k], 0.3), yy = mid(k), ch = rh - 34, cx = 370, cw = W - 40 - cx;
      G.ellipse(ctx, lx, yy, 26, 26, { fill: a > 0 ? GOLD : '#7F88AD', stroke: INK, lw: 5, seed: 922 + k }); if (a <= 0) return;
      pillTxt(ctx, when, lx - 25, yy, { bg: GOLD, size: 54, fam: HEAD, weight: 400, padX: 22, scale: a, seed: 925 + k });
      ctx.save(); ctx.translate(cx + cw / 2, yy); ctx.scale(a, a); ctx.translate(-cx - cw / 2, -yy);
      card(ctx, cx, yy - ch / 2, cw, ch, { seed: 930 + k, fill: '#FFFDF7' });
      const pw = ch - 32;
      if (pic === 'climb' || pic === 'descend') stairView(ctx, cx + 16, yy - pw / 2, pw + 20, pw, (pw - 30) / 700, t + 0.35 + k, pic, { r: 22, at: 0.46, foot: 34, seed: 940 + k });
      else emoji(ctx, pic, cx + 26 + pw / 2, yy, pw * 0.82);
      const room = cw - pw - 90, sz = Math.min(66, Math.floor(66 * room / G.measure(ctx, what, 66, HEAD, 400)));
      G.text(ctx, what, cx + pw + 60 + room / 2, yy + 3, { size: sz, fam: HEAD, weight: 400, color: INK, align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
    });
  }
  // act: {"pose": "calf_raise", "vs: "sit", "labels": ["JUST SITTING", "CALF RAISES"], "zoom": true, "highlight": true, "label": "SOLEUS"}
  function sAct(ctx, sc, t, u) {
    const a = sc.act, tt = t + 0.5;   // frame 0 catches the move at the top, not at rest
    let y = headline(ctx, sc.headline, 395, u, { size: 100 });
    if (sc.sub) { subline(ctx, sc.sub, y + 6, u); y += 60; }
    const floor = 1115;
    if (a.vs) {
      [[a.vs, 250, BAD, true], [a.pose, 730, '#2E8B3A', false]].forEach(([ps, x, col, dim], k) => {
        const seated = ps === 'sit' || ps === 'calf_raise', s = (floor - y - 60) / ([a.vs, a.pose].every((q) => q === 'sit' || q === 'calf_raise') ? 530 : 690);
        card(ctx, 40 + k * 510, y + 20, 490, floor - y + 30, { seed: 750 + k, fill: k ? '#E9FBEF' : '#ECEBF2' });
        const m = mover(ctx, ps, x - (seated ? 40 : 0) + k * 10, floor, s, tt, { dim: false, shirt: k ? '#2E9D6E' : '#8C8FA3' });
        if (k) arrows(ctx, m, s, m.up);
        pillTxt(ctx, (a.labels || ['SITTING', 'THIS'])[k], 285 + k * 510, floor + 108, { bg: col, fg: '#FFFFFF', size: 42, padX: 24, seed: 755 + k });
      });
      return;
    }
    card(ctx, 60, y + 20, W - 120, floor - y + 70, { seed: 760, fill: LOOK.dark ? '#EAF0FF' : '#FFFFFF' });
    ctx.save(); ctx.beginPath(); ctx.roundRect(66, y + 26, W - 132, floor - y + 58, 30); ctx.clip();
    G.line(ctx, [[60, floor + 2], [W - 60, floor + 2]], { color: '#9AA3BE', lw: 6, seed: 761 });
    if (a.pose === 'walk') for (let i = 0; i < 6; i++) { const px = ((i * 220 - t * 330) % 1320 + 1320) % 1320 - 100; G.line(ctx, [[px, floor + 34], [px + 90, floor + 34]], { color: '#B9C1D8', lw: 8, seed: 762 }); }
    const s = a.zoom ? 2.05 : (floor - y - (a.poses ? 165 : 60)) / ((a.pose === 'sit' || a.pose === 'calf_raise') ? 530 : 690), ox = a.zoom ? 230 : (a.pose === 'calf_raise' || a.pose === 'sit') ? CX - 60 : CX;
    // spoken how-to: cues [lift, lower, repeat] drive the feet, so the picture does what the voice says
    let lift = null, word = null;
    if (a.follow && sc.cue && sc.cue.length > 2) {
      const [c1, c2, c3] = sc.cue, up = ease.inOutQuad ? ease.inOutQuad(clamp((u - c1) / 0.5)) : clamp((u - c1) / 0.5);
      lift = u < c2 ? up : u < c3 ? 1 - clamp((u - c2) / 0.45) : wave0((u - c3) * 1.1);
      word = u < c1 ? null : u < c2 ? 'UP' : u < c3 ? 'DOWN' : ((u - c3) * 1.1) % 1 < 0.5 ? 'UP' : 'DOWN';
    }
    // "poses": [["squat", "HALF SQUATS"], ...]: the person switches move on each cue, with its name on screen
    let pose = a.pose;
    if (a.poses) {
      let k = -1; a.poses.forEach((q, j) => { if (u >= cue(sc, j, 0.3 + j * 1.2)) k = j; });
      pose = k < 0 ? 'stand' : a.poses[k][0];
      if (k >= 0) pillTxt(ctx, a.poses[k][1], CX, y + 95, { bg: GOLD, size: 54, fam: HEAD, weight: 400, scale: pop(u - cue(sc, k, 0.3 + k * 1.2), 0.28), seed: 775 + k });
    }
    const m = mover(ctx, pose, ox, floor, s, tt, { hl: !!a.highlight, lift });
    if (word) G.text(ctx, word, 835, y + 130, { size: 84, fam: HEAD, weight: 400, color: word === 'UP' ? '#2E8B3A' : '#C9302C', align: 'center', baseline: 'middle', stroke: '#FFFFFF', strokeW: 14, boil: 0 });
    arrows(ctx, m, s, m.up);
    ctx.restore();
    if (a.highlight && a.label) { const lx = 780, ly = floor - 260; pillTxt(ctx, a.label, lx, ly, { bg: '#FF7A2F', fg: '#FFFFFF', size: 46, fam: HEAD, weight: 400, scale: pop(u - cue(sc, 0, 0.5), 0.35), seed: 770 }); }
  }
  function arrows(ctx, m, s, up) {
    if (up <= 0.02 && !m.up) return;
    const x = m.heel[0] - 58 * s, y0 = m.toe[1] - 6 * s, h = 70 * s;
    G.line(ctx, [[x, y0], [x, y0 - h]], { color: '#2E8B3A', lw: 9 * Math.sqrt(s), seed: 780 });
    G.line(ctx, [[x - 18 * s, y0 - h + 22 * s], [x, y0 - h], [x + 18 * s, y0 - h + 22 * s]], { color: '#2E8B3A', lw: 9 * Math.sqrt(s), seed: 781 });
  }

  function sGuess(ctx, sc, t, u) {
    const g = sc.guess, opts = g.options || [], n = opts.length, reveal = !!g.reveal, ans = +g.answer;
    pillTxt(ctx, g.label || 'GUESS THE CARBS', CX, 370, { bg: GOLD, size: 56, fam: HEAD, weight: 400, scale: pop(u, 0.4), seed: 351 });
    emoji(ctx, g.item, CX, 610 + Math.sin(t * 2.4) * 12, 290 * pop(u - 0.05, 0.45), { rot: Math.sin(t * 1.7) * 0.06 });
    if (g.note) G.text(ctx, g.note, CX, 800, { size: 52, fam: HAND, weight: 700, color: LOOK.sub, align: 'center', baseline: 'middle', boil: 0.4, stroke: LOOK.dark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.85)', strokeW: 8 });
    const gap = 26, cw = (W - 160 - (n - 1) * gap) / Math.max(1, n), y0 = 870, ch = 190;
    const rv = reveal ? ease.outBack(clamp((u - 0.6) / 0.35), 2) : 0;
    opts.forEach((o, k) => {
      const a = pop(u - 0.15 - k * 0.12, 0.35); if (a <= 0) return;
      const x = 80 + k * (cw + gap), right = reveal && k === ans, wrong = reveal && k !== ans && u > 0.6;
      ctx.save(); ctx.translate(x + cw / 2, y0 + ch / 2); const sc_ = a * (right ? 1 + 0.1 * rv : 1); ctx.scale(sc_, sc_);
      if (wrong) ctx.globalAlpha *= 0.45;
      if (right && rv > 0) { const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, cw); gl.addColorStop(0, 'rgba(255,214,0,0.6)'); gl.addColorStop(1, 'rgba(255,214,0,0)'); ctx.fillStyle = gl; ctx.fillRect(-cw, -cw, cw * 2, cw * 2); }
      card(ctx, -cw / 2, -ch / 2, cw, ch, { seed: 360 + k, fill: right && rv > 0 ? '#E9FBEA' : '#FFFFFF', stroke: right && rv > 0 ? '#2FA84F' : INK, lw: right && rv > 0 ? 8 : 4 });
      G.ellipse(ctx, -cw / 2 + 36, -ch / 2 + 36, 26, 26, { fill: LOOK.accent, stroke: INK, lw: 3, seed: 370 + k });
      G.text(ctx, 'ABCD'[k], -cw / 2 + 36, -ch / 2 + 38, { size: 30, fam: HEAD, weight: 400, color: INK, align: 'center', baseline: 'middle', boil: 0 });
      let osz = n > 3 ? 54 : 66; ctx.font = `400 ${osz}px ${HEAD}`; const ow = ctx.measureText(String(o)).width; if (ow > cw - 36) osz = Math.floor(osz * (cw - 36) / ow);
      G.text(ctx, String(o), 0, 12, { size: osz, fam: HEAD, weight: 400, color: INK, align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
      if (wrong) emoji(ctx, '❌', x + cw - 30, y0 + 20, 56 * clamp((u - 0.6) / 0.2), { shadow: false });
      if (right && rv > 0) emoji(ctx, '✅', x + cw - 26, y0 + 18, 70 * rv, { shadow: false });
    });
    if (!reveal) {
      const frac = clamp(u / Math.max(0.5, sc.t1 - sc.t0 - 0.3));
      const bx = sc.dee === 'corner' ? 280 : 140, bw = W - 140 - bx;
      G.rrect(ctx, bx, 1100, bw, 26, 13, { fill: 'rgba(0,0,0,0.25)', lw: 0, seed: 380 });
      G.rrect(ctx, bx, 1100, Math.max(26, bw * (1 - frac)), 26, 13, { fill: GOLD, stroke: INK, lw: 3, seed: 381 });
      G.text(ctx, g.prompt || 'LOCK IN YOUR ANSWER', bx + bw / 2, 1175, { size: 44, fam: HEAD, weight: 400, color: LOOK.head, align: 'center', baseline: 'middle', boil: 0.4, stroke: LOOK.dark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.9)', strokeW: 8 });
    } else if (sc.headline) headline(ctx, sc.headline, 1150, u - 0.6, { size: 80 });
  }

  function sCubes(ctx, sc, t, u) {
    const c = sc.cubes, n = Math.max(1, Math.min(24, +c.n || 1));
    headline(ctx, sc.headline || 'IN SUGAR CUBES…', 395, u, { size: 90 });
    if (c.item) emoji(ctx, c.item, CX, 610 + Math.sin(t * 2.2) * 10, 200 * pop(u - 0.05, 0.4));
    const per = 6, cs = 92, gap = 10, rows = Math.ceil(n / per), bottom = 1170;
    for (let k = 0; k < n; k++) {
      const r = Math.floor(k / per), cnum = Math.min(per, n - r * per), j = k % per;
      const x = CX - (cnum * (cs + gap) - gap) / 2 + j * (cs + gap), y = bottom - (r + 1) * (cs + gap);
      const d = (u - 0.3 - k * 0.09) / 0.35; if (d <= 0) continue;
      const yy = y - 520 * (1 - ease.outBounce(clamp(d)));
      G.rrect(ctx, x, yy, cs, cs, 14, { fill: '#FFFFFF', stroke: INK, lw: 4, seed: 400 + k });
      G.rrect(ctx, x + 10, yy + 10, cs * 0.35, cs * 0.22, 6, { fill: 'rgba(200,215,235,0.8)', lw: 0, seed: 430 + k });
    }
    const lt = 0.3 + n * 0.09 + 0.3;
    if (c.label) pillTxt(ctx, c.label, CX, 1240, { bg: GOLD, size: 48, fam: HEAD, weight: 400, scale: pop(u - lt, 0.35), seed: 460 });
  }

  const TIERS = [['S', '#FF7F7F'], ['A', '#FFBF7F'], ['B', '#FFDF80'], ['C', '#BFF27F'], ['F', '#9AC8FF']];
  function sTier(ctx, sc, t, u) {
    const tr = sc.tier;
    pillTxt(ctx, tr.title || (TL.scenes.find((s) => s.tier && s.tier.title) || { tier: {} }).tier.title || 'TIER LIST', CX, 370, { bg: GOLD, size: 50, fam: HEAD, weight: 400, scale: sc.i === 0 ? 1 : pop(u, 0.35), seed: 470 });
    const y0 = 450, rh = 124, lw = 120, x0 = 70, bw = W - 140;
    const placed = [];
    for (const s of TL.scenes) { if (s.i > sc.i) break; if (s.tier && s.tier.add) placed.push({ add: s.tier.add, cur: s === sc }); }
    TIERS.forEach(([lab, col], r) => {
      const y = y0 + r * rh;
      G.rrect(ctx, x0, y, bw, rh - 10, 18, { fill: 'rgba(255,255,255,0.88)', stroke: INK, lw: 4, seed: 480 + r });
      G.rrect(ctx, x0, y, lw, rh - 10, 18, { fill: col, stroke: INK, lw: 4, seed: 490 + r });
      G.text(ctx, lab, x0 + lw / 2, y + (rh - 10) / 2 + 4, { size: 72, fam: HEAD, weight: 400, color: INK, align: 'center', baseline: 'middle', boil: 0 });
    });
    const counts = {};
    placed.forEach(({ add: [e, , tierL], cur }) => {
      const r = Math.max(0, TIERS.findIndex(([l]) => l === String(tierL).toUpperCase()));
      const j = counts[r] = (counts[r] || 0) + 1;
      const x = x0 + lw + 20 + (j - 1) * 118 + 50, y = y0 + r * rh + (rh - 10) / 2;
      let yy = y, s_ = 1;
      if (cur) { const d = (u - 0.25) / 0.35; if (d <= 0) return; yy = y - 600 * (1 - ease.outBounce(clamp(d))); s_ = 1 + 0.25 * Math.max(0, 1 - (u - 0.6) / 0.3); }
      emoji(ctx, e, x, yy, 96 * s_);
    });
    if (sc.headline) headline(ctx, sc.headline, y0 + 5 * rh + 70, u, { size: 76 });
  }

  function sGrid(ctx, sc, t, u) {
    const rows = sc.grid || [];
    const hEnd = headline(ctx, sc.headline || 'SCREENSHOT THIS', 395, u, { size: 92 });
    rows.slice(0, 4).forEach(([fe, te, badge], k) => {
      const a = pop(u - 0.25 - k * 0.35, 0.35); if (a <= 0) return;
      const y = Math.max(520, hEnd + 20) + k * 175;
      ctx.save(); ctx.translate(CX, y + 75); ctx.scale(a, a); ctx.translate(-CX, -(y + 75));
      card(ctx, 80, y, W - 160, 150, { seed: 500 + k, fill: '#FFFFFF' });
      emoji(ctx, fe, 190, y + 75, 100); emoji(ctx, '❌', 245, y + 30, 44, { shadow: false });
      emoji(ctx, '➡️', 345, y + 75, 70, { shadow: false });
      emoji(ctx, te, 490, y + 75, 100); emoji(ctx, '✅', 545, y + 30, 44, { shadow: false });
      if (badge) pillTxt(ctx, badge, 790, y + 75, { bg: LOOK.accent, fg: '#FFFFFF', size: 36, padX: 18, seed: 510 + k });
      ctx.restore();
    });
  }

  function gauge(ctx, cx, cy, v, label) {
    const r = 82;
    [['#5DBB63', Math.PI, Math.PI * 1.34], ['#FFD23F', Math.PI * 1.34, Math.PI * 1.67], ['#E8604C', Math.PI * 1.67, Math.PI * 2]].forEach(([c_, a0, a1]) => {
      ctx.save(); ctx.strokeStyle = c_; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke(); ctx.restore();
    });
    const ang = Math.PI + Math.PI * clamp(v);
    G.line(ctx, [[cx, cy], [cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8)]], { color: INK, lw: 8, seed: 520 });
    G.ellipse(ctx, cx, cy, 12, 12, { fill: INK, lw: 0, seed: 521 });
    G.text(ctx, label || 'SPIKE METER', cx, cy + 34, { size: 24, fam: BODY, weight: 800, color: '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 });
  }

  const KINDS = [['curve', (c, s, t, u) => { sCurve(c, s, t, u); answer(c, s, t); }], ['bars', sBars], ['dots', sDots], ['wedge', sWedge], ['hero', sHero], ['stairs', sStairs], ['timeline', sTimeline], ['pan', sPan], ['tin', sTin], ['jar', sJar], ['act', sAct], ['guess', sGuess], ['cubes', sCubes], ['tier', sTier], ['grid', sGrid], ['fight', sFight], ['quiz', sQuiz], ['reveal', sReveal], ['plate', sPlate], ['rank', sRank],
    ['steps', (c, s, t, u) => sList(c, s, t, u, true)], ['items', (c, s, t, u) => sList(c, s, t, u, false)],
    ['swap', sSwap], ['stat', sStat], ['character', sPresenter], ['presenter', sPresenter], ['emoji', sEmoji]];

  function ask(ctx, sc, t, u) {
    if (!sc.ask) return;
    const dur = sc.t1 - sc.t0, a = pop(u - Math.min(1.2, dur * 0.4), 0.4); if (a <= 0) return;
    const txt = typeof sc.ask === 'string' ? sc.ask : sc.ask.text, ems = (sc.ask.emoji || []).concat(SPIKE ? [] : ['👇']);   // spike: a real question, no "comment below" pointer (Facebook demotes engagement bait)
    const fs = SPIKE ? 50 : 44, tw = G.measure(ctx, txt, fs, BODY, 800), w = tw + 70 + ems.length * 68, h = SPIKE ? 108 : 96, y = ((sc.character || sc.presenter) ? 700 : SPIKE && (sc.act || sc.jar || sc.hero || sc.stairs || sc.pan) ? 1256 : 1225) + Math.sin(t * 4) * 4;
    ctx.save(); ctx.translate(CX, y); ctx.scale(a * Math.min(1, (W - 80) / w), a * Math.min(1, (W - 80) / w));
    G.rrect(ctx, -w / 2, -h / 2, w, h, h / 2, { fill: GOLD, stroke: INK, lw: 5, seed: 151 });
    G.text(ctx, txt, -w / 2 + 34, 3, { size: fs, fam: BODY, weight: 800, color: INK, baseline: 'middle', boil: 0 });
    ems.forEach((e, i) => emoji(ctx, e, -w / 2 + 34 + tw + 50 + i * 68, 0, 56, { shadow: false }));
    ctx.restore();
  }

  Studio.film({
    post: { paper: 0.35, vignette: 0.18, grain: 0.03 },
    fadeOut: SPIKE ? 0 : 0.35,   // spike reels loop: no fade to black
    draw(ctx, t) {
      background(ctx, t);
      const sc = sceneAt(t);
      // scene 1 = hook: fully drawn from the first frame. Spike Check hooks start mid-motion instead (headline up, curves rising).
      const u = (t - sc.t0) + (sc.i === 0 ? (SPIKE ? (sc.curve ? 1.3 : sc.plate ? 6.0 : 2.0) : 2.0) : 0);
      // camera: slow push-in, quick whip-in on cuts, a shake on slams/stamps
      const ent = sc.i === 0 ? 1 : ease.outCubic(clamp((t - sc.t0) / 0.22));
      let shx = 0, shy = 0;
      for (const e of TL.events) if ((e.k === 'slam' || e.k === 'stamp') && t >= e.t && t < e.t + 0.3) { const k = 1 - (t - e.t) / 0.3; shx = Math.sin(t * 95) * 18 * k; shy = Math.cos(t * 83) * 18 * k; }
      const z = 1 + 0.03 * clamp((t - sc.t0) / Math.max(1, sc.t1 - sc.t0));
      ctx.save();
      ctx.translate(CX + shx + (1 - ent) * 120, H * 0.45 + shy); ctx.scale(z, z); ctx.translate(-CX, -H * 0.45);
      ctx.globalAlpha *= ent;
      const kind = KINDS.find(([k]) => sc[k] !== undefined);
      if (kind) kind[1](ctx, sc, t, u);
      else { const y = headline(ctx, sc.headline, 700, u); subline(ctx, sc.sub, y + 20, u); }
      ctx.restore();
      if (sc.dee === 'corner' && !sc.character) presenter(ctx, sc, t, u, { x: 135, feetY: 1350, s: 0.52, gesture: sc.gesture || 'point' });
      ask(ctx, sc, t, u);
      // flash on slams / stamps
      for (const e of TL.events) if ((e.k === 'slam' || e.k === 'stamp' || e.k === 'crown') && t >= e.t && t < e.t + 0.16) {
        ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - (t - e.t) / 0.16)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
      // brand tag + progress
      const prog = clamp(t / TL.duration);
      ctx.save();
      G.rrect(ctx, 70, SAFE.y - 6, W - 140, 12, 6, { fill: LOOK.dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.12)', lw: 0, seed: 160 });
      G.rrect(ctx, 70, SAFE.y - 6, Math.max(12, (W - 140) * prog), 12, 6, { fill: LOOK.accent, lw: 0, seed: 161 });
      G.text(ctx, '@DiabeticEats', CX, SAFE.y + 26, { size: 36, fam: BODY, weight: 800, color: LOOK.dark ? 'rgba(255,255,255,0.8)' : 'rgba(43,33,24,0.7)', align: 'center', baseline: 'middle', boil: 0 });
      ctx.restore();
      if (sc.footer) G.text(ctx, sc.footer, CX, SAFE.y + SAFE.h + 40, { size: 28, fam: BODY, weight: 400, color: LOOK.dark ? 'rgba(255,255,255,0.7)' : 'rgba(43,33,24,0.65)', align: 'center', baseline: 'middle', boil: 0 });
      // captions: word-timed, boxed for legibility on any background
      Subs.draw(ctx, t, S.subtitles, { style: 'box', size: SPIKE ? 68 : 58, y: SAFE.y + SAFE.h - (SPIKE ? 18 : 40), highlight: GOLD, fam: 'Inter' });
    },
  });
})();
