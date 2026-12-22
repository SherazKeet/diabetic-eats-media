// THE SOUNDTRACK — music bed (genre per style) + SFX on every hit + the voiceover, ducked and mastered.
//   node song.js   -> out/music.wav (the reel's complete audio: render.js mux puts it under the picture)
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { DURATION, clock, chordAt, TL, m } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), verb = bus();

// ---------- music bed: the style's genre pack, the whole reel ----------
const bars = Math.ceil(DURATION / clock.BAR);
const { kicks } = Genre.play(TL.genre, { clock, from: 0, to: bars, chordAt, buses: { drums, bass, pad, keys }, gain: 1 });
try { Genre.fx(TL.genre, { drums, bass, pad, keys }, { kicks, buses: { drums, bass, pad, keys } }); } catch (e) { /* optional */ }

// a little hook on the keys every 2 bars so it sounds like a song, not a loop
const HOOK = { talk: ['A4', 'C5', 'D5', 'C5'], fight: ['D5', 'F5', 'A5', 'G5'], quiz: ['E5', 'C5', 'D5', 'B4'],
  kitchen: ['E5', 'G5', 'A5', 'G5'], countdown: ['D5', 'F5', 'G5', 'A5'] }[TL.style] || ['A4', 'C5', 'D5', 'C5'];
const lead = (() => { try { return Genre.lead(TL.genre); } catch (e) { return null; } })();
for (let b = 0; b < bars; b += 2) {
  HOOK.forEach((n, i) => {
    const t = clock.T(b, i * 0.5 + 0.5); if (t > DURATION - 1.5) return;
    const buf = lead ? lead(m(n), clock.BEAT * 0.45) : I.marimba(m(n));
    keys.addMono(buf, t, 0.22, (i % 2 ? 0.25 : -0.25));
  });
}

// ---------- SFX: one sound per hit in the timeline ----------
const SFX = {
  cut: (t) => fx.addMono(I.noiseSweep(0.32, 500, 5500, { q: 1.4, pink: true }), t - 0.16, 0.22),
  slam: (t) => { fx.addMono(I.subBoom(1.0, 95, 38), t, 0.5); fx.addMono(I.crash(7), t, 0.25); fx.addMono(I.thwack(), t, 0.4); },
  bar: (t) => fx.addMono(I.woodTick(1.3), t, 0.5),
  point: (t) => fx.addMono(I.ting(m('A5')), t, 0.35),
  crown: (t) => { for (const n of ['F4', 'A4', 'C5', 'F5']) { const b = I.brassNote(m(n), 0.6, { stab: true }); fx.addStereo(b.L, b.R, t, 0.22); } fx.addMono(I.crash(9), t, 0.3); },
  confetti: (t) => { for (let k = 0; k < 6; k++) fx.addMono(I.pop(1600 + k * 260, 40 + k), t + k * 0.045, 0.18, (k % 2 ? 0.4 : -0.4)); },
  tick: (t) => fx.addMono(I.woodTick(1.6), t, 0.55),
  stamp: (t) => { fx.addMono(I.thud(70, 0.22), t, 0.6); fx.addMono(I.thwack(), t, 0.4); },
  flip: (t) => fx.addMono(I.paperFwip(1.1), t - 0.05, 0.5),
  pop: (t) => fx.addMono(I.pop(1900), t, 0.32),
  drop: (t) => { fx.addMono(I.thud(140, 0.08), t, 0.5); fx.addMono(I.pop(1400), t, 0.18); },
  whoosh: (t) => fx.addMono(I.noiseSweep(0.3, 800, 6000, { q: 1.2 }), t - 0.15, 0.2),
  drum: (t) => { for (let k = 0; k < 10; k++) fx.addMono(I.woodTick(1.0 + k * 0.04), t + k * 0.05, 0.18 + k * 0.03); },
  ding: (t) => { fx.addMono(I.ting(m('E6')), t, 0.4); fx.addMono(I.ting(m('B5')), t + 0.08, 0.3); },
  cube: (t) => fx.addMono(I.woodTick(1.9), t, 0.28),
  thud: (t) => { fx.addMono(I.thud(90, 0.18), t, 0.7); fx.addMono(I.pop(900), t, 0.2); },
  draw: (t) => fx.addMono(I.noiseSweep(2.2, 300, 2400, { q: 2.5, pink: true }), t, 0.12),
  whoomp: (t) => { fx.addMono(I.subBoom(0.6, 120, 60), t, 0.35); fx.addMono(I.ting(m('A5')), t + 0.05, 0.25); },
};
for (const e of TL.events) if (SFX[e.k] && e.t < DURATION - 0.2) SFX[e.k](e.t);
fx.mixInto(verb, 0.15);

// ---------- voice on top, music ducked under it ----------
const voice = MIX.loadAudio(path.join(__dirname, 'out', 'voice.wav'), { length: DURATION });
const vbus = bus(); voice.mixInto(vbus, 1.0);
const wet = reverb(verb, { room: 0.5, damp: 0.5 });
// spike reels: music well under the voice (~15 dB below it while she speaks; it used to sit ~1 dB below and buried her)
const SPIKE = TL.style === 'spike';
MIX.duck([drums, bass, pad, keys], vbus, { depth: SPIKE ? 0.84 : 0.72, attack: 0.02, release: 0.35 });

const stems = { drums, bass, pad, keys, fx, wet, voice: vbus };
const GAIN = { drums: 0.58, bass: 0.52, pad: 0.34, keys: 0.42, fx: 0.6, wet: 0.45, voice: 1.0 };
if (SPIKE) { for (const k of ['drums', 'bass', 'pad', 'keys']) GAIN[k] *= 0.36; GAIN.fx = 0.42; }
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - (TL.style === 'spike' ? 0.25 : 0.8), DURATION);  // spike reels loop
MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-14') });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${TL.genre} @ ${TL.bpm} bpm, ${TL.events.length} sfx)`);
