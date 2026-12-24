/* Sounds: short, quiet and made on the spot with the Web Audio API, so there are no files to load.
   sfx(name) plays one. Each means one thing: an answer, a page turning, something saved or deleted, a timer starting. They're
   all in one key, so two at once still sound right, and some follow how you're doing: right answers in a row climb a scale, and
   flashcards rise as you get through the pile. The study buddy has its own: squeaks, landings, pops and soft footsteps.
   soft(name) is for the smallest, like something closing: it's dropped if anything else plays just before or after.
   ambient(kind) plays a steady bed of rain, waves, a fire or brown noise while the focus timer runs. Nothing plays until you've
   clicked or pressed a key on the page (browsers don't allow it before), while the page is hidden (apart from the timer's bell),
   or with sounds turned off in Settings (S.prefs.sound = 'off'). */
import { S } from './store.js';

let ctx = null, out = null, armed = false;
/* an iPhone puts sound to sleep whenever you leave the page or lock it, and only wakes it for a tap that's finished */
const arm = () => { armed = true; if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); };
for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(e, arm, {capture:true, passive:true});

function audio() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A();
    out = ctx.createGain(); out.gain.value = .56; out.connect(ctx.destination);   // not a compressor: they start up slowly, and the first sound comes out muffled
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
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
/* a note with a faint higher one in it, like a small bell */
const chime = (f, t, d, v) => { tone(f, f, t, d, v, 'triangle'); tone(f * 3, f * 3, t, d * .4, v * .16); };
/* notes from one scale, so any of them go together */
const N = {G4:392, C5:523.25, D5:587.33, E5:659.25, G5:783.99, A5:880, C6:1046.5, D6:1174.7, E6:1318.5, G6:1568, A6:1760, C7:2093};
const SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6], step = i => SCALE[Math.max(0, Math.min(SCALE.length - 1, Math.round(i) || 0))];
const CLIMB = [[N.G5, N.C6], [N.A5, N.D6], [N.C6, N.E6], [N.D6, N.G6], [N.E6, N.A6]];
const SOUNDS = {
  /* answers. run: how many right in a row. how: how far through the pile you are, 0 to 1 */
  right:(run = 1) => { const [a, b] = CLIMB[Math.max(0, Math.min(5, run) - 1)]; tone(a, a, 0, .1, .11, 'triangle'); tone(b, b, .08, .2, .11, 'triangle'); if (run >= 5 && !(run % 5)) tone(N.C7, N.C7, .18, .3, .035); },
  wrong:() => { tone(330, 320, 0, .12, .1); tone(262, 245, .1, .2, .1); },
  got:(how = 0, easy) => { const f = step(how * 7); tone(f, f, 0, .13, .1, 'triangle'); if (easy) tone(f * 1.5, f * 1.5, .07, .16, .08, 'triangle'); },
  again:() => tone(330, 294, 0, .15, .09),
  mark:(n = 1) => { const f = step(n - 1); tone(f, f, 0, .1, .1, 'triangle'); tone(f * 2, f * 2, .04, .07, .03, 'triangle'); },
  goal:() => [N.C5, N.E5, N.G5].forEach((f, i) => tone(f, f, i * .09, .22, .1, 'triangle')),
  done:() => [N.E5, N.G5].forEach((f, i) => tone(f, f, i * .1, .2, .09, 'triangle')),
  green:() => [N.A5, N.C6, N.E6].forEach((f, i) => chime(f, i * .07, .32, .08)),
  day:() => [N.C5, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => chime(f, i * .06, 1, .07)),
  win:() => { [0, .1, .2].forEach(t => tone(N.G5, N.G5, t, .09, .09, 'triangle')); chime(N.C6, .32, .55, .09); chime(N.E6, .32, .55, .06); },
  draw:() => [0, .15].forEach(t => tone(N.C6, N.C6, t, .16, .09, 'triangle')),
  lose:() => { chime(N.G5, 0, .22, .08); chime(N.E5, .14, .4, .08); },
  badge:() => { tone(N.C6, N.C6, 0, .5, .06, 'triangle'); [N.E6, N.G6, N.C7].forEach((f, i) => chime(f, .06 + i * .07, .4, .05)); },
  streak:() => { noise(0, .26, .1, 620, .6); noise(.06, .24, .08, 1500, .6); [N.G5, N.C6].forEach((f, i) => tone(f, f, .1 + i * .1, .25, .095, 'triangle')); },
  /* timers */
  start:() => { tone(N.C5, N.C5, 0, .14, .09, 'triangle'); tone(N.G5, N.G5, .1, .26, .09, 'triangle'); },
  pause:() => { tone(N.G5, N.G5, 0, .12, .08, 'triangle'); tone(N.C5, N.C5, .1, .22, .08, 'triangle'); },
  begin:() => { chime(N.G4, 0, 1, .11); chime(N.D5, .2, 1, .08); },
  soon:() => [0, .24].forEach(t => chime(N.A5, t, .32, .08)),
  /* things you've done */
  next:() => noise(0, .08, .1, 2100, .6),
  made:() => { [N.G5, N.C6, N.E6].forEach((f, i) => tone(f, f, i * .06, .17, .085, 'triangle')); noise(.02, .16, .03, 5200, .6); },
  sent:() => { noise(0, .24, .1, 1900, .5); tone(480, 1350, .02, .18, .06); },
  snap:() => { noise(0, .03, .24, 3400, .9); noise(.075, .04, .18, 2300, .9); },
  back:() => { noise(0, .09, .09, 1100, .7); tone(260, 520, 0, .14, .07, 'triangle'); },
  on:() => tone(660, 990, 0, .07, .08, 'triangle'),
  no:() => tone(760, 500, 0, .07, .07, 'triangle'),
  shut:() => { noise(0, .1, .06, 1200, .5); tone(560, 390, 0, .09, .03); },
  tap:() => tone(900, 620, 0, .05, .09, 'triangle'),
  tick:() => { tone(1250, 1250, 0, .05, .08, 'triangle'); tone(1870, 1870, .045, .07, .06, 'triangle'); },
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
  level:() => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, f, i * .085, .26, .1, 'triangle')); tone(N.E6, N.E6, .36, .5, .07); tone(N.G6, N.G6, .36, .5, .05); },
  bell:() => { tone(N.C6, N.C6, 0, 1.4, .12); tone(N.G6, N.G6, 0, .9, .05); tone(N.C6, N.C6, .5, 1.4, .1); },
};
export const SOUND_NAMES = Object.keys(SOUNDS);
/* these play even while you're on another tab */
const ANYWHERE = ['bell', 'soon'];
let last = 0, wait = 0;   // when one last played, and a soft one about to
/* how: anything the sound follows, like how many you've got right in a row */
export function sfx(name, ...how) {
  if (!armed || S.prefs?.sound === 'off' || document.hidden && !ANYWHERE.includes(name) || !SOUNDS[name]) return;
  clearTimeout(wait); last = Date.now();
  const play = () => { try { SOUNDS[name](...how); } catch (_) {} };
  try {
    const c = audio(); if (!c) return;
    /* still waking up: play it if that's quick, or it would come out late, along with every other one that was waiting */
    if (c.state === 'running') play(); else { const at = last; c.resume().then(() => { if (Date.now() - at < 300) play(); }).catch(() => {}); }
  } catch (_) {}
}
export function soft(name, ...how) { clearTimeout(wait); if (Date.now() - last > 80) wait = setTimeout(() => sfx(name, ...how), 30); }
/* something to celebrate: it lets the sound before it finish */
export const cheer = name => setTimeout(() => sfx(name), Math.max(250, last + 480 - Date.now()));

/* ---------- focus sounds: a steady bed that loops, faded in and out ---------- */
export const AMBIENT = {rain:'Rain', waves:'Waves', fire:'Fire', brown:'Brown noise'};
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
/* the sea: waves that swell, break and draw back, no two the same. They're planned 20 seconds ahead, because a page you're not
   looking at only gets a turn now and then */
function sea(c, g, src) {
  const water = [0, 1].map(() => { const s = loop(c, 6, (a, sr) => { white(a); seam(a, sr); }), f = filt(c, 'lowpass', 400, .4), v = c.createGain(); v.gain.value = 0; s.connect(f); f.connect(v); v.connect(g); s.start(); src.push(s); return {v:v.gain, f:f.frequency}; });
  let at = c.currentTime + .4, i = 0;
  const plan = () => {
    while (at < c.currentTime + 20) {
      const {v, f} = water[i++ % 2], up = 2.6 + Math.random() * 1.6, down = 4.6 + Math.random() * 2.4, top = .16 + Math.random() * .14;
      v.setValueAtTime(.002, at); v.exponentialRampToValueAtTime(top, at + up); v.exponentialRampToValueAtTime(.002, at + up + down);
      f.setValueAtTime(350, at); f.exponentialRampToValueAtTime(2200 + Math.random() * 1600, at + up); f.exponentialRampToValueAtTime(500, at + up + down);
      at += up + down * .5 + Math.random() * 1.4;
    }
  };
  plan(); return setInterval(plan, 2000);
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
  if (kind === 'waves') bed(brown, [filt(c, 'lowpass', 320)], .06);
  amb = {kind, g, src, iv:kind === 'brown' ? 0 : kind === 'waves' ? sea(c, g, src) : sprinkle(c, g, kind)};
}

/* the moments the rest of the app reports (emit() in util.js) */
document.addEventListener('swot', e => {
  const m = e.detail || {};
  const k = {
    'quiz-answer':() => m.right ? ['right', m.run] : m.check ? 'tap' : 'wrong',
    'drill-answer':() => m.right ? ['right', m.run] : m.shown ? 'flip' : m.soft ? 'tap' : 'wrong',
    'drill-hint':() => 'flip',
    'drill-end':() => round(m),
    'learn-pick':() => m.right ? 'right' : 'wrong',
    'card-rated':() => m.g >= 3 ? ['got', m.of ? m.at / m.of : 0, m.g === 4] : m.g === 2 ? 'tap' : 'again',
    'quiz-end':() => m.vs != null ? m.vs > 0 ? 'win' : m.vs ? 'lose' : 'draw' : m.check ? 'goal' : round(m),
    'cards-done':() => m.n >= 5 ? 'goal' : '',
    'exam-marked':() => m.pct >= 70 ? 'goal' : 'done',
    'mock-done':() => 'goal',
    'plan-tick':() => 'tick',
    'day-done':() => 'day',
    'blurt-done':() => 'goal',
  }[m.kind]?.();
  if (k) sfx(...[k].flat());
});
/* the end of a round: a fanfare for full marks, and something quieter if it went badly */
const round = m => m.n < 5 ? '' : m.ok === m.n ? 'win' : m.ok * 2 >= m.n ? 'goal' : 'done';
/* choices, switches, ticks and photos: all of them, wherever they are. A mark scheme's ticks climb as your marks add up */
document.addEventListener('click', e => { if (e.target.closest?.('button[aria-pressed]')) soft('tap'); }, true);
document.addEventListener('change', e => {
  const t = e.target;
  if (t.type === 'checkbox') t.dataset.pt && t.checked ? soft('mark', [...document.querySelectorAll('[data-pt]:checked')].filter(x => x.offsetParent).length) : soft(t.checked ? 'on' : 'no');
  else if (t.type === 'radio') soft('tap');
  else if (t.type === 'file' && t.files.length) soft([...t.files].some(f => /^image/.test(f.type)) ? 'snap' : 'flip');
}, true);
