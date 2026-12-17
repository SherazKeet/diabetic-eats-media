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
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
    ctx.font = `${Math.round(size)}px "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = size * 0.08; ctx.shadowOffsetY = size * 0.06; }
    ctx.fillText(ch, 0, size * 0.04);
    ctx.restore();
  }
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
    for (let i = 0; i < 9 && icons.length; i++) {
      const sp = 26 + U.hash(i, 1) * 30, x = 60 + U.hash(i, 2) * (W - 120) + Math.sin(t * 0.8 + i) * 24;
      const y = ((U.hash(i, 3) * (H + 200) - sp * t) % (H + 200) + H + 200) % (H + 200) - 100;
      emoji(ctx, icons[i % icons.length], x, y, 70 + U.hash(i, 4) * 40, { alpha: LOOK.dark ? 0.16 : 0.2, rot: Math.sin(t + i) * 0.2, shadow: false });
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
      const st = 0.25 + k * span / Math.max(1, n), a = ease.outCubic(clamp((u - st) / 0.35));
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
      const a = pop(u - 0.2 - k * 0.3, 0.45); if (a <= 0) return;
      const x = SAFE.x + k * (cw + 40);
      ctx.save(); ctx.translate(x + cw / 2, y + 230); ctx.scale(a, a);
      card(ctx, -cw / 2, -230, cw, 460, { seed: 40 + k, fill: '#FFFDF7' });
      G.text(ctx, lab, 0, -150, { size: 50, fam: BODY, weight: 800, color: k === 0 ? (LOOK.dark ? '#C9302C' : LOOK.accent) : '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 });
      const m = /^(\d+)(.*)$/.exec(String(val));
      const shown = m ? Math.round(parseInt(m[1], 10) * ease.outCubic(clamp((u - 0.25 - k * 0.3) / 1.0))) + m[2] : val;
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
      const st = 0.3 + k * span / Math.max(1, n); last = st + 0.5;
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
    [['0', 0], ['1 HR', 0.5], ['2 HR', 1]].forEach(([l, f]) => G.text(ctx, l, gx + gw * f, gy + gh + 38, { size: 30, fam: BODY, weight: 800, color: '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 }));
    ctx.save(); ctx.translate(gx - 26, gy + gh / 2); ctx.rotate(-Math.PI / 2);
    G.text(ctx, 'BLOOD SUGAR', 0, 0, { size: 28, fam: BODY, weight: 800, color: '#6B5B4E', align: 'center', baseline: 'middle', boil: 0 }); ctx.restore();
    G.text(ctx, c.note || 'ILLUSTRATIVE · TYPICAL RESPONSE', gx + gw, gy - 6, { size: 24, fam: BODY, weight: 600, color: '#8A7A6E', align: 'right', baseline: 'bottom', boil: 0 });
    ctx.restore();
    const p = clamp((u - 0.35) / curveDraw(sc));
    const sides = [c.left, c.right], peaks = sides.map((s_) => +s_[2]);
    sides.forEach(([e, lab, pk], k) => {
      const hi = peaks[k] >= Math.max(...peaks) && peaks[0] !== peaks[1];
      const col = peaks[0] === peaks[1] ? (k ? '#3F7BF0' : '#E8434F') : hi ? BAD : GOOD;
      const N = 64, pts = [];
      for (let i = 0; i <= N * p; i++) { const x = i / N; pts.push([gx + gw * x, gy + gh * 0.85 - curveY(x, +pk) * gh * 0.8]); }
      if (pts.length > 1) G.line(ctx, pts, { color: col, lw: 12, seed: 320 + k, boil: 0.4 });
      if (pts.length) { const tip = pts[pts.length - 1]; emoji(ctx, e, tip[0], tip[1] - 46, 74, { shadow: false }); }
      const lx = CX + (k ? 1 : -1) * 225, ly = gy + gh + 120;
      pillTxt(ctx, lab, lx, ly, { bg: col, fg: '#FFFFFF', size: 34, padX: 22, scale: pop(u - 0.2 - k * 0.15, 0.35), seed: 330 + k });
    });
    if (p >= 1 && peaks[0] !== peaks[1]) {
      const k = peaks[0] > peaks[1] ? 0 : 1, xp = 0.34 - 0.1 * peaks[k];
      const yTop = gy + gh * 0.85 - curveY(xp, peaks[k]) * gh * 0.8, yLow = gy + gh * 0.85 - curveY(xp, peaks[1 - k]) * gh * 0.8;
      const s_ = pop(u - 0.35 - curveDraw(sc), 0.3);
      if (s_ > 0) {
        const ax = gx + gw * xp + 70;
        G.line(ctx, [[ax, yLow - 6], [ax, yTop + 14]], { color: INK, lw: 6, seed: 340 });
        G.line(ctx, [[ax - 16, yTop + 34], [ax, yTop + 10], [ax + 16, yTop + 34]], { color: INK, lw: 6, seed: 341 });
        pillTxt(ctx, 'BIGGER SPIKE', ax + 150, (yTop + yLow) / 2, { bg: BAD, fg: '#FFFFFF', size: 30, padX: 18, scale: s_, seed: 342 });
      }
    }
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

  const KINDS = [['curve', sCurve], ['guess', sGuess], ['cubes', sCubes], ['tier', sTier], ['grid', sGrid], ['fight', sFight], ['quiz', sQuiz], ['reveal', sReveal], ['plate', sPlate], ['rank', sRank],
    ['steps', (c, s, t, u) => sList(c, s, t, u, true)], ['items', (c, s, t, u) => sList(c, s, t, u, false)],
    ['swap', sSwap], ['stat', sStat], ['character', sPresenter], ['presenter', sPresenter], ['emoji', sEmoji]];

  function ask(ctx, sc, t, u) {
    if (!sc.ask) return;
    const dur = sc.t1 - sc.t0, a = pop(u - Math.min(1.2, dur * 0.4), 0.4); if (a <= 0) return;
    const txt = typeof sc.ask === 'string' ? sc.ask : sc.ask.text, ems = (sc.ask.emoji || []).concat(['👇']);
    const fs = 44, tw = G.measure(ctx, txt, fs, BODY, 800), w = tw + 70 + ems.length * 68, h = 96, y = ((sc.character || sc.presenter) ? 700 : 1225) + Math.sin(t * 4) * 4;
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
      const u = (t - sc.t0) + (sc.i === 0 ? (SPIKE ? 0.6 : 2.0) : 0);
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
      Subs.draw(ctx, t, S.subtitles, { style: 'box', size: 58, y: SAFE.y + SAFE.h - 40, highlight: GOLD, fam: 'Inter' });
    },
  });
})();
