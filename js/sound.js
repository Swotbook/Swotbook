/* Sounds: short, quiet and made on the spot with the Web Audio API, so there are no files to load.
   sfx(name) plays one: right and wrong answers, a card flipping, a tick, a sheet opening, something deleted, a level or goal,
   the focus timer's bell,
   and the study buddy's squeaks, landings, pops, parachute and soft footsteps. ambient(kind) plays a steady bed of rain,
   brown noise or a fire while the focus timer runs. Nothing plays until you've clicked or pressed a key on the page (browsers
   don't allow it before), while the page is hidden, or with sounds turned off in Settings (S.prefs.sound = 'off'). */
import { S } from './store.js';

let ctx = null, out = null, armed = false;
const on = () => armed && S.prefs?.sound !== 'off' && !document.hidden;
const arm = () => { armed = true; if (ctx?.state === 'suspended') ctx.resume().catch(() => {}); };
addEventListener('pointerdown', arm, {capture:true, passive:true});
addEventListener('keydown', arm, {capture:true, passive:true});

function audio() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A();
    out = ctx.createDynamicsCompressor(); out.threshold.value = -18; out.ratio.value = 4;
    const g = ctx.createGain(); g.gain.value = .5; out.connect(g); g.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
/* one note: a wave from f0 to f1 Hz, starting at t (seconds from now) and lasting d, at volume v */
function tone(f0, f1, t, d, v, type = 'sine') {
  const c = ctx, o = c.createOscillator(), g = c.createGain(), at = c.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f0, at);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + d);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + Math.min(.012, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, at + d);
  o.connect(g); g.connect(out); o.start(at); o.stop(at + d + .02);
}
/* a puff of filtered noise: paper, a whoosh */
function noise(t, d, v, f = 2400, q = .8) {
  const c = ctx, n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), at = c.currentTime + t;
  s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.value = v;
  s.connect(bp); bp.connect(g); g.connect(out); s.start(at);
}
const N = {C5:523.25, E5:659.25, G5:783.99, A5:880, C6:1046.5, E6:1318.5, G6:1568};
const SOUNDS = {
  tap:() => tone(900, 620, 0, .05, .09, 'triangle'),
  tick:() => { tone(1250, 1250, 0, .05, .08, 'triangle'); tone(1870, 1870, .045, .07, .06, 'triangle'); },
  right:() => { tone(N.A5, N.A5, 0, .1, .11, 'triangle'); tone(N.E6, N.E6, .08, .2, .11, 'triangle'); },
  wrong:() => { tone(330, 320, 0, .12, .1); tone(262, 245, .1, .2, .1); },
  flip:() => noise(0, .09, .22, 2600, .7),
  sheet:() => { noise(0, .13, .09, 1500, .5); tone(430, 620, .01, .09, .035); },
  off:() => { noise(0, .1, .12, 900, .7); tone(420, 210, 0, .13, .06, 'triangle'); },
  pop:() => tone(520, 1050, 0, .07, .08),
  squeak:() => tone(780, 1450, 0, .09, .07, 'triangle'),
  lift:() => tone(380, 920, 0, .16, .07, 'triangle'),
  whoosh:() => { noise(0, .32, .16, 700, .5); noise(.08, .3, .1, 1400, .5); },
  land:() => { tone(170, 70, 0, .14, .22); noise(0, .05, .1, 600, 1); },
  chute:() => { noise(0, .22, .2, 480, .7); tone(210, 150, .02, .2, .1); },
  step:() => { noise(0, .035, .05, 420 + Math.random() * 160, 1); tone(150 + Math.random() * 30, 80, 0, .05, .035); },
  bonk:() => { tone(240, 90, 0, .22, .22); tone(600, 420, .04, .3, .04, 'triangle'); },
  giggle:() => [0, .11, .22].forEach((t, i) => tone(950 + i * 120, 1300 + i * 120, t, .07, .06, 'triangle')),
  goal:() => [N.C5, N.E5, N.G5].forEach((f, i) => tone(f, f, i * .09, .22, .1, 'triangle')),
  level:() => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, f, i * .085, .26, .1, 'triangle')); tone(N.E6, N.E6, .36, .5, .07); tone(N.G6, N.G6, .36, .5, .05); },
  bell:() => { tone(N.C6, N.C6, 0, 1.4, .12); tone(N.G6, N.G6, 0, .9, .05); tone(N.C6, N.C6, .5, 1.4, .1); },
};
export const SOUND_NAMES = Object.keys(SOUNDS);
/* sfx(name) plays one; with bg it plays even while you're on another tab (the focus timer's bell) */
export function sfx(name, bg) {
  if (!armed || S.prefs?.sound === 'off' || (document.hidden && !bg) || !SOUNDS[name]) return;
  try { if (audio()) SOUNDS[name](); } catch (e) {}
}

/* ---------- focus sounds: a steady bed that loops, faded in and out ---------- */
export const AMBIENT = {rain:'Rain', brown:'Brown noise', fire:'Fire'};
let amb = null;
function loop(c, secs, fill) {
  const n = c.sampleRate * secs, b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) fill(b.getChannelData(ch), c.sampleRate);
  const s = c.createBufferSource(); s.buffer = b; s.loop = true; return s;
}
const white = a => { for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; };
const brown = a => { let l = 0; for (let i = 0; i < a.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; a[i] = l * 3.5; } };
/* the loop's ends blend into each other, so there's no click where it repeats */
const seam = (a, sr) => { const m = Math.floor(sr * .25); for (let i = 0; i < m; i++) { const k = i / m; a[i] = a[i] * k + a[a.length - m + i] * (1 - k); } };
function filt(c, type, f, q = .7) { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
/* little sounds at random moments over the bed: raindrops, or the crackle and pop of a fire */
function sprinkle(c, g, kind) {
  const burst = (at, d, f, v) => {
    const n = Math.max(8, Math.floor(c.sampleRate * d)), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = c.createBufferSource(), bp = filt(c, 'bandpass', f, kind === 'fire' ? 1.2 : 4), gg = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
    s.buffer = b; gg.gain.value = v; s.connect(bp); bp.connect(gg);
    if (p) { p.pan.value = Math.random() * 1.6 - .8; gg.connect(p); p.connect(g); } else gg.connect(g);
    s.start(at);
  };
  return setInterval(() => {
    const t = c.currentTime + .05;
    if (kind === 'rain') for (let i = 0; i < 6; i++) { if (Math.random() < .55) burst(t + Math.random() * .2, .004 + Math.random() * .01, 2200 + Math.random() * 4500, .05 + Math.random() * .12); }
    else { if (Math.random() < .45) burst(t + Math.random() * .2, .002 + Math.random() * .008, 1400 + Math.random() * 3000, .15 + Math.random() * .5); if (Math.random() < .04) burst(t + .1, .03, 600, .5); }
  }, 200);
}
/* ambient(kind) starts that bed (fading out any other); ambient('') stops it */
export function ambient(kind) {
  if (!AMBIENT[kind] || S.prefs?.sound === 'off') kind = '';
  if ((amb?.kind || '') === kind) return;
  if (amb) {
    const a = amb; amb = null; clearInterval(a.iv);
    try { const t = ctx.currentTime; a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + .8); } catch (e) {}
    setTimeout(() => { a.src.forEach(s => { try { s.stop(); } catch (e) {} }); a.g.disconnect(); }, 900);
  }
  if (!kind || !armed) return;
  const c = audio(); if (!c) return;
  const g = c.createGain(), src = [];
  g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + 2); g.connect(c.destination);
  const bed = (fill, chain, v) => { const s = loop(c, 6, (a, sr) => { fill(a); seam(a, sr); }), gg = c.createGain(); gg.gain.value = v; let n = s; for (const f of chain) { n.connect(f); n = f; } n.connect(gg); gg.connect(g); s.start(); src.push(s); };
  if (kind === 'brown') bed(brown, [filt(c, 'lowpass', 700)], .5);
  if (kind === 'rain') { bed(white, [filt(c, 'highpass', 500), filt(c, 'lowpass', 6000)], .07); bed(brown, [filt(c, 'lowpass', 300)], .25); }
  if (kind === 'fire') bed(brown, [filt(c, 'lowpass', 380)], .45);
  amb = {kind, g, src, iv:kind === 'brown' ? 0 : sprinkle(c, g, kind)};
}

/* the moments the rest of the app reports (emit() in util.js) */
document.addEventListener('swot', e => {
  const m = e.detail || {};
  const k = {
    'quiz-answer':() => m.right ? 'right' : m.check ? 'tap' : 'wrong',
    'drill-answer':() => m.right ? 'right' : m.shown ? 'flip' : m.soft ? 'tap' : 'wrong',
    'drill-hint':() => 'flip',
    'drill-end':() => 'goal',
    'learn-pick':() => m.right ? 'right' : 'wrong',
    'card-rated':() => m.g >= 3 ? 'right' : m.g === 2 ? 'tap' : 'wrong',
    'quiz-end':() => m.n >= 5 ? 'goal' : '',
    'cards-done':() => m.n >= 5 ? 'goal' : '',
    'exam-marked':() => m.pct >= 70 ? 'goal' : 'tap',
    'mock-done':() => 'goal',
    'plan-tick':() => 'tick',
    'blurt-done':() => 'goal',
  }[m.kind]?.();
  if (k) sfx(k);
});
