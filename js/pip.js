/* The pets' bodies: Pip the sprout, Biscuit the kitten and Fig the dragon, as small 3D puppets that move like something
   with weight. js/pet/ sculpts and draws them; this file decides how they move.
   Springs ease every joint from one pose to the next. A jump is a real arc under gravity: a crouch first, a stretch on the
   way up and a squash on landing. Leaves, ears and tails aren't told when to move: they feel the head they're on speed up
   and slow down, and follow through. The eyes look first and the head turns after them; the arms reach for places (the
   edge it's peeking over, its own chin) and the elbows work themselves out.
   Left to itself, a pet breathes, blinks (now and then twice), glances about and follows the pointer; where it's
   allowed to, it nods off when nobody has touched the page for a while, then wakes with a start.
   makePip() returns a rig (its methods are below); js/views/buddy.js decides what the pet feels, does and says.
   mountPips() fills the [data-pip] slots on the intro page, and paintPortraits() the still pictures in the menus.
   One animation frame drives every pet on the page: about 24 frames a second while nothing much is moving, and none while
   no pet is on screen. With reduced motion, a pet still changes expression but holds still.
   Each grows up through STAGES (baby to wise). Dropped from high up, it can open a parachute (chute()); put down away from
   home, it walks back on its own feet (walk(); js/pet/walk.js plans every step).
   Places are in "pip units": the pet's box is 120 square, x from the left, y down from the top, feet at the bottom edge. */
import { reduced } from './motion.js';
import { gl } from './pet/gl.js';
import { B, RX, RY, RZ, SX, SY, SZ, TX, TY, newPose, bonesOf, point, paint as draw3d, calmFace, FAR } from './pet/puppet.js';
import { build } from './pet/models.js';
import { recolour } from './pet/colours.js';
import { kit, sew, sewn, CLOTHES } from './pet/kit.js';
import { plan, at as strideAt, feetAt, leap, aloft } from './pet/walk.js';

const {sin, cos, min, max, abs, sqrt, hypot, PI} = Math;
export const FOOT = 120;     // where the ground is, in pip units
const G = 1500;              // gravity, in pip units a second²
const DOZE = 80000;          // ms without a pointer or a key before a pet that may doze nods off
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const pop = k => k < .18 ? 1.2 * k / .18 : k < .3 ? 1.2 - .2 * (k - .18) / .12 : 1;
const fade = (k, a, b) => k < a ? k / a : k > b ? (1 - k) / (1 - b) : 1;

/* Each mood is a set of targets the face and body ease towards:
   o eyes open (1 normal), s happy squint (1 = ^ ^), cl eyes shut, pu pupil size, sm smile (-1 frown), mo mouth open,
   rd round mouth, wd wide mouth, bL bR brows raised, bt brows tilted up in the middle (worried), bl blush,
   aL aR arms raised in degrees (0 down, 150 up; right ones are minus), f arms forward, rc how far they reach, ln lean in degrees, hr hp the head's
   tilt and nod, tp ears or leaves up (1) or down (-1), g where the eyes look ([x, y], -1 to 1),
   h what the hands do: [left, right], places from HANDS */
const BASE = {o:1, s:0, cl:0, pu:1, sm:.6, mo:0, rd:0, wd:0, bL:0, bR:0, bt:0, bl:.25, aL:0, aR:0, f:0, rc:1, ln:0, hr:0, hp:0, tp:0, g:null, h:null};
const MOODS = {
  idle:{},
  smile:{o:1.02, s:.1, sm:1, mo:.46, wd:.42, bL:.3, bR:.3, bl:.5, tp:.35, hr:-2},
  happy:{s:1, sm:1, mo:.55, wd:.4, bL:.5, bR:.5, bl:.75, aL:28, aR:-28, tp:.8, hp:-3},
  cheer:{s:1, sm:1, mo:.95, wd:.6, bL:.8, bR:.8, bl:.85, aL:122, aR:-122, f:14, rc:1.22, tp:1.1, hp:-7},
  hi:{o:1.04, s:.2, sm:1, mo:.5, wd:.35, bL:.45, bR:.45, bl:.55, aR:-122, f:12, rc:1.2, hr:5, tp:.7},
  think:{o:.92, sm:.1, mo:.08, rd:.6, bL:1.1, bR:.05, bt:-.25, bl:.2, ln:3, hr:7, g:[-.6, -.75], tp:.15, h:[null, 'chin']},
  wow:{o:1.16, pu:.8, sm:.25, mo:.75, rd:1, bL:1.25, bR:1.25, bl:.5, tp:1.3, hp:-5, h:['cheek', 'cheek']},
  curious:{o:1.08, sm:.6, mo:0, bL:.75, bR:.2, bl:.3, ln:-3, hr:-10, tp:.9},
  sleepy:{o:.5, s:.1, sm:.3, bL:.15, bR:.15, bt:.75, ln:-2, hr:-4, hp:7, tp:-.5, g:[0, .45]},
  doze:{cl:1, sm:.3, mo:.1, rd:1, bL:-.4, bR:-.4, ln:-3, hr:-7, hp:12, tp:-.7, g:[0, .3]},
  oops:{o:1.05, sm:-.6, mo:.1, bL:.45, bR:.45, bt:1, bl:.15, g:[.1, .5], hp:7, hr:3, tp:-1.15, h:['belly', 'belly']},
  love:{s:1, sm:1, mo:.35, wd:.2, bL:.4, bR:.4, bl:1, tp:.8, hr:-6, h:['chest', 'chest']},
  proud:{s:.42, sm:.95, wd:.2, bL:.6, bR:.6, bt:-.2, bl:.6, hp:-6, tp:.7, h:['hip', 'hip']},
  squish:{cl:1, sm:-.1, mo:.3, rd:.6, bL:-.2, bR:-.2, bt:.6, bl:.9, tp:-.6},
  giggle:{s:1, sm:1, mo:.7, wd:.4, bL:.6, bR:.6, bl:.95, tp:.7, h:['mouth', null], aR:-20},
  read:{o:.8, s:.05, sm:.62, bL:.3, bR:.3, bt:.2, bl:.35, hp:10, tp:.3, g:[0, 1], h:['book', 'book']},
};
for (const k in MOODS) MOODS[k] = {...BASE, ...MOODS[k]};
export const PIP_MOODS = Object.keys(MOODS);
const FACE = ['o', 's', 'cl', 'pu', 'sm', 'mo', 'rd', 'wd', 'bL', 'bR', 'bt', 'bl', 'tp', 'hp'];
/* places a hand can go: which bone they move with, and where (the right hand's; the left mirrors it) */
const HANDS = {
  chin:[B.head, [9.5, 44.5, 27]], cheek:[B.head, [25, 52, 21]], mouth:[B.head, [9, 48.5, 30]], eyes:[B.head, [13, 63, 31]],
  chest:[B.body, [7, 34, 23]], belly:[B.body, [8.5, 27, 23]], hip:[B.body, [25, 23.5, 5]], strings:[B.body, [34, 60, 5]], back:[B.body, [27, 21, -9]], book:[B.body, [22, 24.5, 36]],
};

export const OUTFITS = CLOTHES;
/* the buddies. js/pet/models.js has what they look like */
export const PETS = {
  pip:{name:'Pip', kind:'sprout', hideTop:true},
  cat:{name:'Biscuit', kind:'cat', ears:true},
  dragon:{name:'Fig', kind:'dragon'},
};
/* how each one walks: how brisk its steps are, how much it rolls from side to side and turns at the hips, how far its arms
   swing. Pip waddles, Biscuit is light on its feet and Fig is a bit heavier */
const GAIT = {pip:{quick:1, roll:7.5, twist:6, arm:1}, cat:{quick:1.09, roll:4, twist:5, arm:.85}, dragon:{quick:.95, roll:6, twist:5, arm:.9}};
/* growing up: each stage starts at a number of growth points (js/views/buddy.js counts them); sc is the size.
   The rest of what changes (longer legs, bigger ears, a flower) is in js/pet/models.js */
export const STAGES = [
  {id:'baby', name:'Baby', at:0, sc:.72},
  {id:'kid', name:'Little one', at:3, sc:.81},
  {id:'teen', name:'Teen', at:10, sc:.9},
  {id:'grown', name:'Grown-up', at:25, sc:.97},
  {id:'wise', name:'Wise', at:50, sc:1, star:true},
];

/* ---------- the bodies: sculpted when first needed, a few milliseconds at a time, and kept ---------- */
const models = new Map(), jobs = [[], []];      // jobs: what's wanted now, and what can wait
let making = 0;
/* work to do a slice at a time between frames: a generator, and what to do with what it makes */
function job(g, done, later) { jobs[later ? 1 : 0].push([g, done]); making ||= setTimeout(make, 0); }
function make() {
  making = 0; const t0 = performance.now(), L = () => jobs[0].length ? jobs[0] : jobs[1];
  while (L().length && performance.now() - t0 < 6) {
    const Q = L(), q = Q[0], r = q[0].next();
    if (r.done) { Q.splice(Q.indexOf(q), 1); q[1](r.value); }
  }
  if (L().length) making = setTimeout(make, jobs[0].length ? 4 : 24);
}
function model(k, st, then) {
  const id = k + st, m = models.get(id);
  if (m?.skin) return m;
  if (!m) { models.set(id, {wait:[]}); job(build(k, st), v => { const w = models.get(id).wait; recolour(v); models.set(id, v); for (const f of w) f(v); }); }
  if (then) { const w = models.get(id).wait; if (!w.includes(then)) w.push(then); }
  return null;
}
/* something to wear or use, for this body: made, then in the graphics card's memory */
const sewing = new Map();
function make1(k, m, then, later) {
  const id = k + m.name; if (sewn(k, m)) { sewing.delete(id); return then?.(); }
  if (sewing.has(id)) { if (then) sewing.get(id).push(then); return; }
  sewing.set(id, then ? [then] : []); job(sew(k, m), ts => { const R = gl(); if (R?.ready()) for (const t of ts) R.load(t.m); const w = sewing.get(id) || []; sewing.delete(id); for (const f of w) f(); }, later);
}
/* the theme or the accent colour has changed: Pip's coat follows the accent */
function repaint() { for (const m of models.values()) if (m.skin) recolour(m); for (const r of rigs) r.touch(); }

/* ---------- one loop for every pet ---------- */
const rigs = new Set(), ptr = {x:0, y:0, t:-1e9};
let raf = 0, idle = 0, last = 0, act = performance.now(), io = null, ro = null, heard = false, slowT = 0;
/* how finely to draw, from 0 (best) to 3. A device that can't keep up gets thinner fur and fewer pixels, not a slower page */
let lite = 0, late = 0, fine = 0, ups = 0, chain = false;
function pace(gap) {
  if (gap > 24 && gap < 250) { fine = 0; if (++late > 7 && lite < 3) { lite++; late = 0; } }
  else { late = max(0, late - .3); if (gap < 19 && ++fine > 500 && lite && ups < 2) { lite--; ups++; fine = 0; } }
}
function kick() {
  if (idle) { clearTimeout(idle); idle = 0; }
  if (!raf) raf = requestAnimationFrame(frame);
}
function frame(now) {
  raf = 0;
  if (chain) pace(now - last);
  const dt = clamp((now - last) / 1000, .001, .05); last = now; chain = false;
  if (reduced()) { let wait = false; for (const r of rigs) if (!r.still) { r.settle(); wait = wait || !r.still; } if (wait) idle = setTimeout(() => { idle = 0; kick(); }, 60); return; }
  if (document.hidden) return;
  const on = [];
  for (const r of rigs) if (r.vis && r.el.isConnected) on.push(r);
  if (!on.length) return;
  for (const r of on) r.read(now);       // every layout read first, then every write: one layout a frame
  let calm = true;
  for (const r of on) { r.step(now, dt); r.paint(now); calm = calm && r.calm; }
  /* drawn by the processor (no graphics card), it's given fewer frames so the page stays quick */
  const G3 = gl();
  if (calm) idle = setTimeout(() => { idle = 0; kick(); }, G3?.slow ? 110 : now - act > 30000 ? 70 : 38);
  else if (G3?.slow) idle = setTimeout(() => { idle = 0; kick(); }, on.some(r => r.lift || r.trip) ? clamp(slowT * 3, 34, 100) : clamp(slowT * 1.5, 12, 60));
  else { chain = true; raf = requestAnimationFrame(frame); }
}
/* the pointer (for the eyes) and any sign of life (to wake a dozing pet) */
function listen() {
  if (heard) return; heard = true;
  const on = e => {
    act = performance.now();
    if (e.type !== 'keydown' && e.clientX != null) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = act; }
    for (const r of rigs) if (r.asleep) r.poke();
    kick();
  };
  for (const t of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(t, on, {passive:true, capture:true});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  new MutationObserver(repaint).observe(document.documentElement, {attributes:true, attributeFilter:['data-look', 'data-accent', 'style', 'class']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change', repaint);
}
/* a pet off screen (or hidden) isn't drawn; one whose box changes size is drawn at its new size */
function watch(r) {
  r.el._pip = r;
  if (window.IntersectionObserver) { io ||= new IntersectionObserver(es => { for (const e of es) if (e.target._pip) e.target._pip.vis = e.isIntersecting; kick(); }); io.observe(r.el); }
  if (window.ResizeObserver) { ro ||= new ResizeObserver(es => { for (const e of es) { const q = e.target._pip; if (q) { q.css = e.contentRect.width; q.touch(); } } }); ro.observe(r.el); }
}
const sp = (x, k, d) => ({x, v:0, t:x, k, d});
const ROOM = {x:90, y:120, s:300};   // the box with room: 300 across, the body's own 120 starting 90 in and 120 down
const V = (x = 0, y = 0, z = 0) => [x, y, z];

class Rig {
  constructor(o = {}) {
    this.o = {follow:true, doze:false, fidget:true, ...o};
    const el = this.el = document.createElement('canvas'), R = this.o.room;
    el.width = el.height = 1; el.className = R ? 'pip room' : 'pip'; el.setAttribute('aria-hidden', 'true');
    this.x2 = el.getContext('2d'); this.css = 0;
    const now = performance.now();
    this.mood = this.base = MOODS[o.mood] ? o.mood : 'idle'; this.until = 0;
    const M = MOODS[this.mood];
    /* springs: position, stiffness, damping; low damping wobbles, high damping glides */
    this.s = {
      by:sp(o.y || 0, 170, 21), dz:sp(0, 40, 13), bx:sp(0, 320, 15), ln:sp(M.ln, 120, 13), sq:sp(0, 430, 13), nod:sp(0, 320, 15),
      aL:sp(M.aL, 190, 16), aR:sp(M.aR, 190, 16), fw:sp(M.f, 160, 16), rc:sp(M.rc, 160, 16), gr:sp(0, 190, 24),
      o:sp(M.o, 260, 26), s:sp(M.s, 240, 24), cl:sp(M.cl, 300, 28), pu:sp(M.pu, 220, 22), sm:sp(M.sm, 220, 22), mo:sp(M.mo, 320, 24),
      rd:sp(M.rd, 240, 24), wd:sp(M.wd, 220, 22), bL:sp(M.bL, 240, 24), bR:sp(M.bR, 240, 24), bt:sp(M.bt, 240, 24), bl:sp(M.bl, 120, 18),
      gx:sp(0, 650, 44), gy:sp(0, 650, 44), hy:sp(0, 85, 15), hx:sp(0, 85, 15), hr:sp(M.hr, 90, 13), hp:sp(M.hp, 110, 15), yb:sp(0, 60, 12),
      tp:sp(M.tp, 130, 12), tu:sp(0, 190, 7), tt:sp(0, 260, 9), tv:sp(0, 210, 8), lg:sp(0, 120, 6), lk:sp(0, 150, 12), sw:sp(0, 55, 3.4), wg:sp(0, 80, 12),
      tl:sp(0, 120, 14), lw:sp(0, 210, 26), pl:sp(1, 1100, 62), ck:sp(0, 150, 10), gs:sp(1, 90, 9)};
    this.hand = [0, 1].map(() => ({p:null, v:V(), on:false, held:false}));      // where each hand is: springs in space. on: it's over the edge. held: it's settled there
    this.J = newPose(); this.M = null; this.face = calmFace(); this.was = null;
    this.jy = 0; this.jv = 0; this.air = false; this.pend = null; this.flip = null; this.held = null; this.lift = false; this.piv = [60, 38]; this.flapTo = 0;
    this.blinks = []; this.blinkAt = now + rnd(1200, 3500); this.bk = 0;
    this.wander = [0, 0]; this.sacAt = now + rnd(600, 2000); this.glance = null; this.tilt = 0; this.gest = null;
    this.fidgetAt = now + rnd(6000, 13000);
    this.talkTo = 0; this.syl = 0; this.sylR = 0; this.sylAt = 0; this.waveTo = 0; this.dizzyTo = 0; this.press = false;
    this.see_ = null; this.lookTo = 0; this.lp = null; this.rect = null; this.eyes = null;
    this.asleep = false; this.slept = 0; this.zAt = 0;
    this.jobs = []; this.parts = []; this.vis = true; this.calm = false; this.still = false;
    this.chuteOn = false; this.trip = this.W = null; this.facing = 0; this.twitch = null; this.twAt = now + rnd(2500, 7000); this.prop = null;
    this.outfit = null; this.species(o.species); this.grow(o.stage ?? 3, true); if (o.wear) this.wear(o.wear);
    rigs.add(this); watch(this); this.touch();
  }

  /* ---------- what the rest of the app calls ---------- */
  /* a feeling: the face and pose ease into it; with ms, it lasts that long and then the usual mood returns */
  feel(m, ms) {
    m = MOODS[m] ? m : 'idle';
    if (m !== 'doze') this.asleep = false;
    this.mood = m; this.until = ms ? performance.now() + ms : 0;
    return this.touch();
  }
  /* the usual mood, to go back to */
  rest(m) { this.base = MOODS[m] ? m : 'idle'; if (!this.until && !this.asleep) this.mood = this.base; return this.touch(); }
  /* hop, jump, flip, wobble, shake, nod, wave, giggle, dizzy, startle, stretch, yawn, clap, glance, tilt, blink, tap, chin
     or an effect: sparkle, heart, sweat, bang (!), ask (?), z */
  do(a, o = {}) {
    if (reduced()) return this;
    const s = this.s, now = performance.now();
    if (a === 'hop') this.jump(o.h || 14);
    else if (a === 'jump') this.jump(o.h || 30);
    else if (a === 'flip') this.jump(o.h || 46, true);
    else if (a === 'wobble') { s.ln.v += 170; s.hr.v += 90; this.later(170, () => { s.ln.v -= 240; s.hr.v -= 130; }); }
    else if (a === 'shake') for (let i = 0; i < 5; i++) this.later(i * 80, () => { s.hr.v += i % 2 ? -260 : 260; s.hy.v += i % 2 ? -170 : 170; });
    else if (a === 'nod') { s.nod.v += 210; this.later(270, () => { s.nod.v += 190; }); }
    else if (a === 'wave') this.waveTo = now + (o.ms || 1500);
    else if (a === 'giggle') for (let i = 0; i < 3; i++) this.later(i * 290, () => { this.jump(4.5); s.ln.v += i % 2 ? -80 : 80; });
    else if (a === 'dizzy') { this.dizzyTo = now + 2300; this.fx('stars'); }
    else if (a === 'startle') { this.jump(10); s.tv.v += 500; this.fx('bang'); }
    else if (a === 'stretch') { this.gest = {k:'stretch', to:now + 1300}; s.sq.t = -.08; }
    else if (a === 'yawn') { this.gest = {k:'yawn', to:now + 1900}; }
    else if (a === 'clap') { this.gest = {k:'clap', to:now + (o.ms || 1300)}; }
    else if (a === 'tap' || a === 'chin') this.gest = {k:a, to:now + (a === 'tap' ? 1100 : 4200)};
    else if (a === 'glance' || a === 'tilt' || a === 'blink') this.fidget(now, a);
    else this.fx(a);
    return this.touch();
  }
  /* the mouth moves as if speaking, for ms (0 stops it) */
  talk(ms) { this.talkTo = ms ? performance.now() + ms : 0; return this.touch(); }
  /* look at an element or a point {x, y} on screen for a while */
  see(t, ms = 1600) { this.see_ = t || null; this.lookTo = performance.now() + ms; return this.touch(); }
  /* keep the eyes this way, [x, y] from -1 to 1 (null: wherever they like). Costs nothing, unlike see() */
  peer(d) { this.eyes = d || null; return this; }
  /* squashed while a finger or the mouse button is down on it */
  squeeze(on) { this.press = !!on; return this.touch(); }
  /* how far down it sits, in pip units (0 standing; 130 or so is out of sight below its box).
     how: 'snap' at once, 'hop' to jump up to it, anything else to glide there */
  place(y, how) {
    const p = this.s.by, up = y < p.t - 1;
    p.t = y;
    if (how === 'snap' || reduced()) { p.x = y; p.v = 0; this.was = null; }
    else if (how === 'hop' && up) this.jump(clamp(10 + (p.x - y) * .25, 10, 30));
    else if (!up) this.s.sq.v += 1.6;
    return this.touch();
  }
  /* picked up at (x, y), in pip units: it hangs from there and swings as it's carried. hold(null) lets go, but
     it's still in the air until thud() */
  hold(at) {
    if (at) { this.halt(); this.held = at; this.piv = at; this.lift = true; this.air = false; this.pend = this.flip = this.gest = null; this.jy = this.jv = 0; this.asleep = false; this.press = false; }
    else this.held = null;
    return this.touch();
  }
  /* flying: the arms (and wings) flap, for ms (0 stops) */
  flap(ms) { this.flapTo = ms ? performance.now() + ms : 0; return this.touch(); }
  /* carried, or flying, at vx px a second: it trails behind, and swings back when it stops */
  carry(vx) { this.s.sw.t = reduced() ? 0 : clamp(-vx * .022, -65, 65); return this.touch(); }
  /* back on the ground after a fall at v pip units a second: a squash, and everything loose follows through */
  thud(v) { this.lift = false; this.held = null; this.flapTo = 0; this.s.sw.t = 0; this.s.tl.t = 0; if (reduced()) return this.touch(); this.jv = v; this.land(); return this.touch(); }
  /* an outfit from OUTFITS (or none) */
  wear(id) { this.outfit = OUTFITS[id] ? id : null; return this.touch(); }
  /* something in its hands: 'book', or null */
  carryThing(k) { this.prop = k || null; return this.touch(); }
  /* which buddy this is: a key of PETS */
  species(k) { this.pet = PETS[k] ? k : 'pip'; return this.dress(); }
  /* how grown up: an index into STAGES. Growing (not at the start) is a little boing */
  grow(i, snap) {
    i = clamp(Math.round(+i || 0), 0, STAGES.length - 1);
    const was = this.stage; this.stage = i; this.st = STAGES[i]; this.sc = this.st.sc;
    this.low = (1 - this.sc) * 63;      // a smaller buddy's eyes sit lower: how much further up it has to come to peek
    this.s.gs.t = this.sc; if (snap || reduced()) { this.s.gs.x = this.sc; this.s.gs.v = 0; } else if (was != null && i > was) this.s.gs.v += 2.2;
    return was !== i ? this.dress() : this.touch();
  }
  /* the right body for its kind and age, as soon as it's been sculpted (the old one until then) */
  dress() {
    if (this.pet == null || this.stage == null) return this;
    const k = this.pet, st = this.stage, on = m => { if (this.pet === k && this.stage === st) { this.model = m; this.hand[0].p = this.hand[1].p = null; this.was = null; this.touch(); if (this.o.flies) setTimeout(() => this.pack(), 1500); } }, m = model(k, st, on);
    if (m) on(m); return this.touch();
  }
  /* is everything it's drawn with made? If not, it's asked for, and then() is called when there's more */
  ready(then) {
    if (!gl()) return true;
    const m = model(this.pet, this.stage, then); if (!m) return false;
    if (this.outfit && !sewn(this.outfit, m)) { make1(this.outfit, m, then); return false; }
    return true;
  }
  /* has its parachute ready before it's wanted */
  pack() { if (this.model) make1('chute', this.model, null, true); return this; }
  /* opens its parachute, or puts it away */
  chute(on) {
    const p = this.s.ck; this.chuteOn = !!on; p.t = on ? 1 : 0;
    if (on) { p.x = max(p.x, .08); p.v += 2; }
    if (reduced()) { p.x = p.t; p.v = 0; }
    this.lift = !!on || !!this.held;
    return this.touch();
  }
  /* off to a place dx pip units away (minus is to the left) on its own feet: it turns to face the way it's going, and back
     to you at the end (stay: it doesn't turn back). on(x, y) is called with how far it has got as each frame is drawn, so
     whoever moves the canvas keeps in step with its feet; step() as a foot comes down; then() when it's there */
  walk(dx, o = {}) {
    if (reduced() || abs(dx) < 2) { o.on?.(dx, 0); o.then?.(); return this; }
    const g = this.sc, w = GAIT[this.pet];
    this.asleep = false; this.press = false; this.pend = this.gest = null;
    this.trip = {...o, g, t0:performance.now(), n:[0, 0], p:plan(dx / g, {quick:w.quick / sqrt(g), leg:this.model?.shape.leg, wide:this.model?.piv[B.footR][0], yaw:this.facing || clamp(this.s.yb.x, -20, 20), stay:o.stay})};
    this.facing = 0; return this.touch();
  }
  /* jumps to a place dx across and dy up */
  spring(dx, dy, o = {}) {
    if (reduced()) { o.on?.(dx, dy); o.then?.(); return this; }
    const g = this.sc; this.pend = this.gest = null; this.trip = {...o, g, up:true, t0:performance.now(), p:leap(dx / g, dy / g)}; return this.touch();
  }
  /* changes its mind: slows down over a step or two, turns to you, then() */
  stop(then) {
    const T = this.trip; if (!T) { then?.(); return this; }
    if (T.up) { T.then = then; return this; }      // it can't stop in mid-air
    const t = clamp((performance.now() - T.t0) / 1000, 0, T.p.T), W = strideAt(T.p, t), x0 = (T.x0 || 0) + W.x;
    this.trip = {...T, x0, then, t0:performance.now(), n:[0, 0], p:plan(T.p.dir, {quick:GAIT[this.pet].quick / sqrt(T.g), leg:this.model?.shape.leg, wide:this.model?.piv[B.footR][0], yaw:W.yaw, v:max(1, abs(W.v)), phase:T.p.phase(t) % 2, feet:feetAt(T.p, t)})};
    return this.touch();
  }
  /* stops dead, wherever it is (it's been picked up, or it's gone) */
  halt() { this.trip = this.W = null; this.facing = 0; return this; }
  /* leaning in flight, in degrees: swinging under a parachute */
  fly(deg) { this.s.tl.t = reduced() ? 0 : clamp(deg, -35, 35); return this.touch(); }
  /* wake up: with a start after a proper nap */
  poke() {
    if (!this.asleep) return this;
    const long = performance.now() - this.slept > 10000;
    this.asleep = false; this.until = 0; this.mood = this.base;
    if (long) { this.feel('wow', 800); this.do('startle'); }
    return this.touch();
  }
  destroy() { rigs.delete(this); io?.unobserve(this.el); ro?.unobserve(this.el); this.el.remove(); }

  /* ---------- inside ---------- */
  touch() { this.still = false; kick(); return this; }
  later(ms, f) { const t = performance.now() + ms, j = this.jobs; let i = j.length; while (i && j[i - 1][0] > t) i--; j.splice(i, 0, [t, f]); this.touch(); }
  jump(h, flip) {
    if (this.air || this.pend) return;
    this.pend = {h, flip, at:performance.now() + 95}; this.s.sq.v += 3.4; this.touch();   // crouch first
  }
  launch(now) {
    const {h, flip} = this.pend; this.pend = null;
    this.air = true; this.jv = -sqrt(2 * G * h); this.jy = -.01;
    this.s.sq.v -= 2.6;
    if (flip) this.flip = {t0:now, dur:-2 * this.jv / G * 1000};
  }
  land() {
    const v = this.jv, s = this.s; this.jy = 0; this.jv = 0; this.air = false; this.flip = null;
    s.sq.v += clamp(v / 70, 1.5, 9); s.hp.v += min(140, v * .3);
  }
  blink(now) { this.blinks.push(now); if (Math.random() < .2) this.blinks.push(now + 250); }
  sleep(now) { this.asleep = true; this.slept = now; this.mood = 'doze'; this.until = 0; this.zAt = now + 1200; this.talkTo = 0; this.gest = null; }
  fidget(now, f) {
    const F = this.o.fidgets || ['glance', 'blink', 'tilt', 'shake'];
    f ||= F[Math.floor(Math.random() * F.length)];
    if (f === 'glance') { const d = Math.random() < .5 ? -1 : 1; this.glance = {g:[.95 * d, .05], to:now + 900}; this.later(950, () => { this.glance = {g:[-.85 * d, .1], to:performance.now() + 800}; }); }
    else if (f === 'blink') this.blinks.push(now, now + 240);
    else if (f === 'tilt') { this.tilt = Math.random() < .5 ? -11 : 11; this.later(1600, () => { this.tilt = 0; }); }
    else this.do(f);
  }
  /* what the mood, the talking and the jumping ask of the springs */
  targets(now) {
    const M = MOODS[this.mood], s = this.s, g = this.gest && now < this.gest.to ? this.gest.k : (this.gest = null);
    for (const k of FACE) s[k].t = M[k];
    if (now < this.talkTo) {
      if (now >= this.sylAt) { const gap = Math.random() < .16; this.syl = gap ? 0 : rnd(.16, .6); this.sylR = gap ? 0 : rnd(0, .6); this.sylAt = now + (gap ? rnd(110, 190) : rnd(80, 150)); if (!gap) s.nod.v += rnd(-14, 26); }
      s.mo.t = max(M.mo * .4, this.syl); s.rd.t = max(M.rd * .5, this.sylR);
    }
    let aL = M.aL, aR = M.aR, ln = M.ln + this.tilt * .3, hr = M.hr + this.tilt, f = M.f;
    if (this.mood === 'cheer') { const w = 14 * sin(now / 85); aL += w; aR += w; }
    let rc = M.rc; if (now < this.waveTo) { aR = -118 + 24 * sin(now / 62); f = 12; rc = 1.22; }
    if (now < this.dizzyTo) { ln += 7 * sin(now / 175); hr += 11 * sin(now / 175 - 1); }
    if (g === 'yawn') { const k = 1 - (this.gest.to - now) / 1900, y = sin(PI * clamp((k - .08) / .8, 0, 1)); s.mo.t = .95 * y; s.rd.t = .9 * y; s.cl.t = y > .25 ? 1 : 0; s.hp.t = -10 * y; s.bL.t = s.bR.t = .8 * y; }
    if (g === 'stretch') { aL = 128; aR = -128; f = 10; rc = 1.3; s.cl.t = 1; s.hp.t = -8; s.tp.t = 1; }
    if (this.air) { const w = clamp(this.jv * .1, -26, 70); aL += w; aR -= w; }
    if (this.lift) { const w = clamp(s.sw.v * .05, -25, 25); aL = max(aL, 48) + w; aR = min(aR, -48) + w; s.tp.t = min(s.tp.t, .2); }
    if (now < this.flapTo) { const w = sin(now / 42); aL = 75 + 45 * w; aR = -75 - 45 * w; }
    /* a jump to somewhere: arms back in the crouch, up and forward to take off, out to the sides to land */
    const go = this.trip?.up ? this.trip : null, up = go && this.air ? this.jv < 0 ? 1 : 2 : 0;
    if (go) { const off = up === 1 || !up && now - go.t0 > go.p.crouch * 560; f = off ? 96 : up ? 30 : -46; aL = off ? 20 : up ? 50 : 6; aR = -aL; }
    s.aL.t = aL; s.aR.t = aR; s.fw.t = f; s.rc.t = rc; s.ln.t = ln; s.hr.t = hr;
    s.sq.t = g === 'stretch' ? -.09 : this.chuteOn ? -.03 : this.lift ? -.06 : this.press ? .2 : this.air ? -clamp(abs(this.jv) / 3600, 0, .07) : clamp(s.by.v / 2600, -.1, .1);
    s.dz.t = this.asleep || g === 'chin' ? 8 : 0;
    /* its paws hold the edge while it's peeking over it. A jump lifts them off, and they reach for it again on the way down */
    s.gr.t = this.o.ledge && !this.lift && !(this.air && this.jv < 0) && s.by.t > 14 && s.by.t < 78 ? 1 : 0;
    s.lk.t = up ? up === 1 ? 34 : -20 : this.air ? clamp(this.jv * .05, -24, 16) : this.lift ? 6 : 0; s.pl.t = this.air || this.lift ? 0 : 1;
    s.wg.t = this.chuteOn || now < this.flapTo || this.air ? 1 : this.W ? .42 * this.W.run : 0;
    s.tt.t = s.tu.x;
  }
  /* where the eyes want to be */
  gaze(now) {
    const M = MOODS[this.mood];
    if (now < this.dizzyTo) { const a = now / 118; return [.75 * cos(a), .6 * sin(a)]; }
    if (this.trip) return this.ahead(now);
    if (this.eyes) return this.eyes;
    if (this.held) return [clamp(-this.s.sw.x / 30, -.9, .9), -.3];       // where it's being taken, and up at your finger
    if (this.glance && now < this.glance.to) return this.glance.g;
    if (this.mood === 'read') return this.along(now);
    if (M.g) return M.g;
    if (this.see_ && this.lp) return this.toward(this.lp);
    if (this.o.follow && now - ptr.t < 2600) return this.toward(ptr);
    if (now >= this.sacAt) {
      const far = Math.random() < .35;
      this.wander = far ? [rnd(-.85, .85), rnd(-.5, .4)] : [rnd(-.25, .25), rnd(-.12, .2)];
      this.sacAt = now + (far ? rnd(900, 1900) : rnd(1400, 3800));
      if (far && Math.random() < .4) this.blink(now);
    }
    return this.wander;
  }
  /* on its way somewhere: eyes on where it's going, with a look at you now and then */
  ahead(now) {
    const T = this.trip, d = T.up ? Math.sign(T.p.dx) || 1 : T.p.dir, t = (now - T.t0) / 1000;
    if (T.up) return [.3 * d, t < T.p.crouch + .1 ? -.7 : .4];
    const you = t > T.p.back - .1 || (t - .9) % 3.1 > 2.2 && t < T.p.back - .5; T.you = you;
    return you ? [-.42 * d, -.1] : [.34 * d, .06];
  }
  /* reading: along the line in little jumps, back to the start of the next one, and now and then a look up at you */
  along(now) {
    const line = 2700, n = Math.floor(now / line), t = now % line / line; if (n % 9 === 8) return [0, -.12];
    return [-.62 + 1.24 * min(4, Math.floor(t * 5.4)) / 4, .92 + .02 * (n % 9)];
  }
  toward(p) {
    const r = this.rect; if (!r || !r.height) return [0, 0];
    const R = this.o.room, u = r.height / (R ? ROOM.s : 120), x = r.left + ((R ? ROOM.x : 0) + 60 + this.s.bx.x) * u, y = r.top + ((R ? ROOM.y : 0) + FOOT - 64 * this.s.gs.x + this.s.by.x + this.s.dz.x + this.jy) * u;
    const dx = p.x - x, dy = p.y - y, d = hypot(dx, dy) || 1, k = min(1, d / 200);
    return [dx / d * k, dy / d * k];
  }
  read(now) {
    if (this.see_ && now >= this.lookTo) { this.see_ = null; this.lp = null; }
    if (!this.lift && !this.trip && (this.see_ || (this.o.follow && now - ptr.t < 2600))) this.rect = this.el.getBoundingClientRect();      // (not while it's being moved: see measure() in buddy.js)
    if (this.see_) { const t = this.see_; if (t.getBoundingClientRect) { const b = t.getBoundingClientRect(); this.lp = {x:b.left + b.width / 2, y:b.top + b.height / 2}; } else this.lp = t; }
    if (!this.css) this.css = this.el.clientWidth;
  }
  step(now, dt) {
    const s = this.s;
    while (this.jobs.length && this.jobs[0][0] <= now) this.jobs.shift()[1]();
    if (this.until && now >= this.until) { this.until = 0; this.mood = this.asleep ? 'doze' : this.base; }
    if (this.o.doze && !this.asleep && !this.until && this.mood === 'idle' && now - act > DOZE && now > this.talkTo) this.sleep(now);
    if (this.asleep && now >= this.zAt) { this.fx('z'); this.zAt = now + 2200; }
    if (this.o.fidget && now >= this.fidgetAt) {
      this.fidgetAt = now + rnd(6500, 15000);
      if (!this.until && !this.asleep && !this.air && !this.gest && this.mood === this.base && now > this.talkTo) this.fidget(now);
    }
    if (now >= this.blinkAt) { this.blink(now); this.blinkAt = now + rnd(2200, 5800); }
    if (now >= this.twAt) { this.twitch = {i:Math.random() < .5 ? 0 : 1, t0:now}; this.twAt = now + rnd(3000, 9000); }
    if (this.pend && now >= this.pend.at) this.launch(now);
    if (this.trip) this.travel(now);
    this.targets(now);
    const g = this.gaze(now); s.gx.t = g[0]; s.gy.t = g[1];
    s.hy.t = clamp(g[0], -1, 1) * 26; s.hx.t = clamp(g[1], -1, 1) * 15;      // the head turns after the eyes
    s.yb.t = this.chuteOn ? clamp(s.tl.x * 2.2, -52, 52) : this.lift ? clamp(-s.sw.x * .5, -30, 30) : this.facing || clamp(g[0], -1, 1) * 6;
    /* hanging or floating, it swings; falling or on its feet, it straightens up */
    const hung = this.held || this.chuteOn; s.sw.k = hung ? 55 : 150; s.sw.d = hung ? 3.4 : 19;
    const W = this.W; s.lw.t = W ? W.lean : this.trip?.up ? this.air ? this.jv < 0 ? 9 : -5 : 13 : 0;
    if (W) {      // walking: the body turns as planned, and the head not quite so far, so you still see its face
      s.yb.x = s.yb.t = W.yaw; s.yb.v = 0; s.hy.t = this.trip.you ? -W.yaw * .72 : -W.yaw * .37; s.hx.t = this.trip.you ? -2 : 3;
    } else if (this.facing) s.hy.t = -this.facing * .37;
    for (let h = dt; h > 1e-6;) {
      const d = min(h, 1 / 120); h -= d;
      for (const k in s) { const p = s[k]; p.v += (p.k * (p.t - p.x) - p.d * p.v) * d; p.x += p.v * d; }
      if (this.air && !this.trip) { this.jv += G * d; this.jy += this.jv * d; if (this.jy >= 0) this.land(); }
    }
    this.dt = dt;
    let e = 0;
    for (const k in s) if (this.mood !== 'read' || k !== 'gx' && k !== 'hy') { const p = s[k]; e = max(e, abs(p.v), abs(p.t - p.x) * 4); }   // (eyes moving along a line don't need every frame)
    let b = 0;
    if (this.blinks.length) {
      this.blinks = this.blinks.filter(t0 => now - t0 < 250);
      for (const t0 of this.blinks) { const t = now - t0; if (t >= 0) b = max(b, t < 70 ? ease(t / 70) : t < 110 ? 1 : 1 - ease((t - 110) / 140)); }
    }
    this.bk = b;
    this.calm = e < .5 && !this.held && !this.chuteOn && !this.trip && !this.gest && !(this.twitch && now - this.twitch.t0 < 300) && now > this.flapTo && !this.blinks.length && !this.air && !this.pend && !this.parts.length && now > this.talkTo && now > this.waveTo && now > this.dizzyTo && !(this.glance && now < this.glance.to) && this.mood !== 'cheer';
    this.still = false;
  }

  /* one frame of a trip on foot, or of a jump to somewhere */
  travel(now) {
    const T = this.trip, t = max(0, (now - T.t0) / 1000), s = this.s, done = t >= T.p.T;
    if (T.up) {
      const a = aloft(T.p, t); T.on?.(a.x * T.g, a.y * T.g);
      if (t < T.p.crouch) s.sq.t = .22; else if (!this.air) { this.air = true; s.sq.v -= 2.4; }
      this.jv = a.v * T.g; if (done) { this.trip = null; this.land(); T.then?.(); }
      return;
    }
    const W = this.W = strideAt(T.p, min(t, T.p.T)); T.on?.(((T.x0 || 0) + W.x) * T.g, 0);
    for (const i of [0, 1]) if (W.feet[i].down && T.n[i] !== W.feet[i].n) { T.n[i] = W.feet[i].n; T.step?.(W.run); }
    if (done) { this.trip = this.W = null; if (T.stay) { this.facing = W.yaw; s.yb.x = s.yb.t = W.yaw; } T.then?.(); }
  }
  /* ---------- the pose: springs to joints ---------- */
  pose(now, rest) {
    const s = this.s, m = this.model, J = this.J, t = now / 1000, Q = m.shape, W = this.W, gait = GAIT[this.pet], set = (b, i, v) => { J[b * 9 + i] = v; };
    J.fill(0); for (let i = 0; i < J.length; i += 9) J[i + 3] = J[i + 4] = J[i + 5] = 1;
    /* breathing: slower and deeper asleep; the chest first, then the shoulders and the head */
    const bw = this.asleep ? 1.45 : 1.9, ba = rest ? 0 : this.asleep ? 1.7 : 1, br = ba * sin(t * bw), br2 = ba * sin(t * bw - .7);
    const lean = s.ln.x + (rest ? 0 : .8 * sin(t * .53) * (this.lift ? 0 : 1)), gx = clamp(s.gx.x, -1.2, 1.2), gy = clamp(s.gy.x, -1.2, 1.2);
    /* the body: most of a lean is in the hips, and the feet stay flat. Its knees bend when it crouches, lands or is pressed:
       the body comes down over its feet, and only a little of it is squash */
    const roll = -lean * .65, knee = clamp(s.sq.x * 34, -1, 6.8 * (Q.leg || 1) ** 2) * clamp(s.pl.x, 0, 1);
    set(B.body, RY, s.yb.x + (W ? W.twist * gait.twist : 0)); set(B.body, RZ, roll - (W ? W.roll * gait.roll * (1 - .5 * W.run) : 0)); set(B.body, RX, s.lw.x); set(B.body, SX, 1 + .012 * br); set(B.body, SZ, 1 + .022 * br); set(B.body, SY, 1 + .008 * br); set(B.body, TY, -12.5 * (1 - (Q.leg || 1)) + (W ? W.up : 0) - knee);
    set(B.head, RY, s.hy.x - (W ? W.twist * gait.twist * .7 : 0)); set(B.head, RX, s.hx.x + s.hp.x + s.nod.x * .5 + .5 * br2 + (W ? 2.4 * W.nod : 0) - .75 * s.lw.x); set(B.head, RZ, -s.hr.x + lean * .25 + (W ? W.roll * gait.roll * .45 : 0));
    set(B.head, TY, .45 * br2 + (Q.neck || 0) - (W ? .22 * (W.up - W.w) : 0)); set(B.head, TX, gx * .9); for (const i of [SX, SY, SZ]) set(B.head, i, Q.head || 1);
    /* legs: hanging in the air, planted on the ground */
    const lag = clamp(s.lg.x, -50, 50);
    for (const [L, F, d] of [[B.legL, B.footL, -1], [B.legR, B.footR, 1]]) {
      const kickS = this.held && !rest ? 10 * sin(t * 6 + d) : this.lift && !rest ? 5 * sin(t * 3 + d * 1.3) : 0;
      set(L, RX, s.lk.x + kickS + (this.trip?.up ? d * 13 * (1 - clamp(s.pl.x, 0, 1)) : 0)); set(L, RZ, (this.lift ? lag * .8 : -roll) + (this.lift ? d * 3 : 0)); set(F, RX, this.air || this.lift ? 14 : 0); set(L, SY, Q.leg || 1);
    }
    /* ears or leaves: up with a good mood, down with a bad one, and dragged behind the head as it moves */
    const top = s.tp.x, tu = clamp(s.tu.x, -55, 55), tt = clamp(s.tt.x, -60, 60), tv = clamp(s.tv.x, -40, 50), T = m.top;
    for (const d of [-1, 1]) {
      const A = d < 0 ? B.topL : B.topR, K = d < 0 ? B.tipL : B.tipR, tw = this.twitch && this.twitch.i === (d < 0 ? 0 : 1) && !rest ? sin(PI * clamp((now - this.twitch.t0) / 280, 0, 1)) : 0;
      const sway = rest ? 0 : T.sway * sin(t * 1.3 + d), dn = -top, blow = W ? min(1.1, abs(W.v) / 290) * 15 : 0;      // (blown back as it runs)
      set(A, RZ, -d * dn * T.drop[dn > 0 ? 0 : 1] + tu * T.lag - d * tv * T.lag * .8 + sway - d * tw * T.twitch); set(A, RX, T.back * max(0, dn) + T.fwd * max(0, top) - tw * T.twitch * .6 - blow);
      set(K, RZ, tt * T.lag * .9 - d * tv * T.lag * .7 + sway * .8 - d * max(0, dn) * T.drop[0] * .4);
      for (const i of [SX, SY, SZ]) set(A, i, Q.top || 1);
    }
    /* the tail: a wave that runs along it, quick when happy; it curls round to one side so you can see it */
    if (m.tail) {
      const glad = ['happy', 'cheer', 'love', 'giggle', 'hi', 'proud'].includes(this.mood), w = glad ? 7.5 : 1.7, a = rest ? 0 : (this.asleep ? .3 : glad ? 1.5 : 1) * m.wag, up = clamp(top, -1, 1);
      [B.tail1, B.tail2, B.tail3].forEach((b, i) => { set(b, RY, (i ? m.curl[i] : m.curl[0]) + a * (.7 + .5 * i) * sin(t * w - i * .8) - tu * .3); set(b, RX, (i ? 5 : 9) * up * m.wag * .16 - tv * .25 + (W ? (i ? 3 : 10) * W.run : 0)); });
      const tuck = this.o.ledge && !this.lift ? clamp(1 - (s.by.x - 12) / 24, .02, 1) : 1;      // out of sight when it's behind an edge
      for (const i of [SX, SY, SZ]) set(B.tail1, i, (Q.tail || 1) * tuck);
    }
    /* wings: half folded, and beating in the air */
    if (m.wings) for (const [b, d] of [[B.wingL, -1], [B.wingR, 1]]) {
      const w = clamp(s.wg.x, 0, 1.2), beat = rest ? 0 : sin(now / (now < this.flapTo ? 42 : 58)), f = rest ? 0 : sin(t * 1.9 + .6);
      set(b, RY, d * lerp(m.fold - 3 * f - 14 * max(0, top) + 10 * max(0, -top), 8 + 26 * beat * w, w)); set(b, RZ, d * lerp(-6 + 2 * f, 14 + 30 * beat, w)); for (const i of [SX, SY, SZ]) set(b, i, (Q.wing || 1) * (i === SX ? lerp(.86, 1.08, w) : 1));
    }
    bonesOf(m.piv, J, this.M ||= new Float32Array(J.length / 9 * 12));
    /* the arms: reach for where the hands should be */
    const gest = this.gest?.k, spec = MOODS[this.mood].h, R0 = this.root(now, rest), ups = [s.aL.x, -s.aR.x];
    for (const i of [0, 1]) {
      const d = i ? 1 : -1, S0 = m.piv[i ? B.armR : B.armL], H0 = [m.hand[0] * d, m.hand[1], m.hand[2]], Sh = point(this.M, B.body, S0), L = hypot(H0[0] - S0[0], H0[1] - S0[1], H0[2] - S0[2]) * s.rc.x;
      let w = null, k = gest === 'clap' ? 'chest' : gest === 'yawn' && i ? 'mouth' : now < this.waveTo && i ? null : this.lift || this.air || gest === 'stretch' ? null : spec?.[i];
      if (W) k = null; if (this.chuteOn) k = 'strings'; if (this.prop === 'book' && !this.lift) k = 'book';
      if (k) { const [b, p] = HANDS[k], q = Q.head && b === B.head ? 1 : 1; w = point(this.M, b, [p[0] * d * q, p[1], p[2]]); if (gest === 'clap') w[0] += d * 7 * abs(sin(now / 90)); }
      else {
        /* on the move, each arm swings with the opposite leg, and they're tucked up a little at a trot */
        const sw = W ? -d * W.swing * gait.arm : 0, go = sw * lerp(26, sw > 0 ? 44 : 30, W ? W.run : 0) + (W ? 16 * W.run : 0), L1 = L * (W ? 1 - .1 * W.run : 1);
        const a = ((m.armOut ?? 32) + ups[i] * .8 + 2 * br2 + (W ? 7 * W.w + 6 * max(0, -sw) : 0)) * PI / 180, f = (18 + s.fw.x + go + (this.air || this.lift || W ? 0 : clamp(s.lg.x, -20, 20))) * PI / 180, b = this.M, o = B.body * 12;
        const v = [d * sin(a) * cos(f) * L1, -cos(a) * cos(f) * L1, sin(f) * L1]; w = [Sh[0] + b[o] * v[0] + b[o + 1] * v[1] + b[o + 2] * v[2], Sh[1] + b[o + 4] * v[0] + b[o + 5] * v[1] + b[o + 6] * v[2], Sh[2] + b[o + 8] * v[0] + b[o + 9] * v[1] + b[o + 10] * v[2]];
      }
      /* holding on to the edge: a place on the screen, whatever the body does. A paw comes over the edge from above, and leaves
         the same way: until it's over it's behind, out of sight like the rest of the body */
      const H = this.hand[i], grab = s.gr.t > 0, gr = clamp(s.gr.x, 0, 1); let elbow = null;
      if (!this.o.ledge || this.lift) H.on = H.held = false; else if (rest) H.on = H.held = grab;
      if (gr > .01 || H.on) {
        /* the forearm lies flat across the edge, so what you see is the round end of a paw */
        const tapUp = gest === 'tap' && i ? 5 * max(0, sin(now / 75)) : 0, x = d * (m.hold || 25) * R0.g + s.bx.x * .3, y = (!this.o.over ? 6.4 : H.on && grab ? .4 : 11) * R0.g, k = H.on ? 1 : min(1, gr * 1.6);
        const e = R0.un([x, y + tapUp, 25 * R0.g]); elbow = R0.un([x + d * R0.g, y + 1.2 * R0.g + tapUp * .4, 9 * R0.g]);
        for (let j = 0; j < 3; j++) w[j] = lerp(w[j], e[j], k);
      }
      if (H.on && H.p && this.rootWas) H.p = R0.un(this.rootWas.to(H.p));      // over the edge, it keeps its place on the screen while the body moves
      if (!H.p || rest) { H.p = w.slice(); H.v = V(); }
      else { const hk = W ? 900 : 260, hd = W ? 44 : 24; for (let h = min(this.dt || .016, .05); h > 1e-6;) { const e = min(h, 1 / 120); h -= e; for (let j = 0; j < 3; j++) { H.v[j] += (hk * (w[j] - H.p[j]) - hd * H.v[j]) * e; H.p[j] += H.v[j] * e; } } }
      if (H.held &&= grab) H.p = w.slice();
      else if (H.on && grab) H.held = hypot(H.p[0] - w[0], H.p[1] - w[1], H.p[2] - w[2]) < 1.2;
      this.reach(i, Sh, H.p, H0, elbow, H.on ? 1 : gr);
      const up = R0.to(H.p)[1] > 7 * R0.g;
      if (grab) H.on ||= up; else if (up || s.by.x > 110) H.on = false;
    }
    if (W || !rest && s.pl.x > .02 && s.by.x < 30) this.tread(W, R0);
    this.rootWas = R0; R0.apply(this.M);
    /* how the head is speeding up, for everything that hangs off it */
    const p = point(this.M, B.head, m.piv[B.topR]), f = point(this.M, B.body, [0, 10, 0]);
    if (this.was && !rest && this.dt) {
      const W = this.was, dt = max(.008, this.dt), vx = (p[0] - W.p[0]) / dt, vy = (p[1] - W.p[1]) / dt, fx = (f[0] - W.f[0]) / dt, soft = 1 - Math.pow(.0008, dt), a = (n, o) => clamp((n - o) / dt, -5200, 5200);
      const own = this.W ? this.W.a * this.trip.g : 0, ax = a(vx, W.vx) + own, ay = a(vy, W.vy), lx = a(fx, W.fx) + own;
      s.tu.v += ax * dt * 1.35 * soft * 2; s.tv.v += ay * dt * .8 * soft * 2; s.lg.v -= lx * dt * .9 * soft * 2;
      this.was = {p, f, vx, vy, fx};
    } else this.was = {p, f, vx:0, vy:0, fx:0};
    return R0;
  }
  /* what's done to the whole body on screen: size, squash, lean, somersaults, swinging, and where it is */
  root(now, rest) {
    const s = this.s, g = max(.3, s.gs.x), q = clamp(s.sq.x * .5 + (this.W ? this.W.sq : 0), -.2, .2), sx = g * (1 + .5 * q), sy = g * (1 - q), Rr = PI / 180;
    let a = 0, tx = 0, ty = .9 * g; const spin = (deg, px, py) => { if (!deg) return; const c = cos(deg * Rr), n = sin(deg * Rr), x = tx - px, y = ty - py; tx = px + c * x - n * y; ty = py + n * x + c * y; a += deg; };
    spin(-s.ln.x * .35, 0, 0);
    if (this.flip) spin(-360 * ease(clamp((now - this.flip.t0) / this.flip.dur, 0, 1)), 0, 54 * g);
    if (abs(s.tl.x) > .05) spin(-s.tl.x, 0, s.ck.x > .3 ? 150 * g : 56 * g);
    if (abs(s.sw.x) > .05) spin(-s.sw.x, this.piv[0] - 60, FOOT - this.piv[1]);
    tx += s.bx.x; ty -= s.by.x + s.dz.x + this.jy;
    const c = cos(a * Rr), n = sin(a * Rr);
    return {
      g, tx, ty, a,
      un:([x, y, z]) => { x -= tx; y -= ty; return [(c * x + n * y) / sx, (-n * x + c * y) / sy, z / sx]; },
      to:([x, y, z]) => [c * x * sx - n * y * sy + tx, n * x * sx + c * y * sy + ty, z * sx],
      apply:M => { for (let o = 0; o < M.length; o += 12) for (let j = 0; j < 4; j++) { const x = M[o + j], y = M[o + 4 + j], z = M[o + 8 + j]; M[o + j] = c * sx * x - n * sy * y + (j === 3 ? tx : 0); M[o + 4 + j] = n * sx * x + c * sy * y + (j === 3 ? ty : 0); M[o + 8 + j] = sx * z; } },
    };
  }
  /* feet on the ground. Walking, each goes where the trip puts it, there or on its way there; standing, they stay side by side
     while the body moves over them. The leg reaches for its foot from high up inside the body, so a long step swings the whole
     leg rather than stretching what shows of it, and a crouch folds it away */
  tread(W, R0) {
    const m = this.model, M = this.M, leg = m.shape.leg || 1, g = W ? this.trip.g : R0.g, s = this.s, floor = .9 * R0.g - s.by.x - s.dz.x, on1 = W ? 1 : clamp(s.pl.x, 0, 1), turn = W ? 0 : this.facing || 0, wide = m.piv[B.footR][0];
    for (const i of [0, 1]) {
      const d = i ? 1 : -1, f = W ? W.feet[i] : {x:cos(turn * PI / 180) * d * wide, z:-sin(turn * PI / 180) * d * wide, y:0, pitch:0, yaw:turn}, L = i ? B.legR : B.legL, F = i ? B.footR : B.footL, H0 = m.piv[L], A0 = m.piv[F], a = f.pitch * PI / 180, y = f.yaw * PI / 180, ca = cos(a), sa = sin(a), cy = cos(y), sy = sin(y);
      /* it rolls over the ball of the foot, or lands on the heel */
      const h = A0[1] * leg, z = a > 0 ? 11 : -4, on = z * (1 - ca) + h * sa, w = R0.un([(f.x + sy * on) * g + s.bx.x, floor + (h * ca + z * sa + f.y) * g, (f.z + cy * on) * g]);
      const o = F * 12, R = [cy, sy * sa * leg, sy * ca, 0, ca * leg, -sa, -sy, cy * sa * leg, cy * ca];
      if (on1 < 1) { const p = point(M, F, A0); for (let j = 0; j < 3; j++) w[j] = lerp(p[j], w[j], on1); for (let j = 0; j < 9; j++) R[j] = lerp(M[o + (j / 3 | 0) * 4 + j % 3], R[j], on1); }      // just landing
      const A1 = [A0[0], H0[1] + (A0[1] - H0[1]) * leg, A0[2]], k = 11 / (H0[1] - A1[1]), up = H0.map((c, j) => c + (c - A1[j]) * k), v = point(M, B.body, up), len = (p, q) => hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      const D = len(w, v) || 1, own = len(A1, H0) * clamp(D / len(A1, up), .8, 1.2);
      this.aim(L, H0, A0, w.map((c, j) => c + (v[j] - c) / D * own), w);
      for (let r = 0; r < 3; r++) { for (let j = 0; j < 3; j++) M[o + r * 4 + j] = R[r * 3 + j]; M[o + r * 4 + 3] = w[r] - (R[r * 3] * A0[0] + R[r * 3 + 1] * A0[1] + R[r * 3 + 2] * A0[2]); }
    }
  }
  /* bends an arm so its hand is at H: two bones and an elbow that points down and out (or is at el, by gr: 0 to 1) */
  reach(i, S, H, H0, el, gr) {
    const m = this.model, M = this.M, d = i ? 1 : -1, a = i ? B.armR : B.armL, f = a + 1, S0 = m.piv[a], E0 = m.piv[f], sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], len = v => hypot(v[0], v[1], v[2]) || 1e-6;
    let L1 = len(sub(E0, S0)), L2 = len(sub(H0, E0)); const v = sub(H, S), D = len(v), u = v.map(x => x / D), most = (L1 + L2) * .995, k = D > most ? min(1.7, D / most) : 1; L1 *= k; L2 *= k;
    const D1 = min(D, L1 + L2 - .02), x = clamp((L1 * L1 - L2 * L2 + D1 * D1) / (2 * D1), -L1, L1), h = sqrt(max(0, L1 * L1 - x * x));
    let p = [d * .75, -.45, -.5]; const pu = p[0] * u[0] + p[1] * u[1] + p[2] * u[2]; p = p.map((c, j) => c - pu * u[j]); const pl = len(p); p = p.map(c => c / pl);
    const E = S.map((c, j) => c + u[j] * x + p[j] * h), end = S.map((c, j) => c + u[j] * D1);
    if (el) for (let j = 0; j < 3; j++) { E[j] = lerp(E[j], el[j], gr); end[j] = lerp(end[j], H[j], gr); }
    this.aim(a, S0, E0, S, E); this.aim(f, E0, H0, E, end);
  }
  /* turns bone b so the line p0 -> q0 in the resting body lies along p -> q */
  aim(b, p0, q0, p, q) {
    const M = this.M, o = B.body * 12, R = [0, 1, 2].map(r => [M[o + r * 4], M[o + r * 4 + 1], M[o + r * 4 + 2]]), v0 = [q0[0] - p0[0], q0[1] - p0[1], q0[2] - p0[2]];
    const w = R.map(r => r[0] * v0[0] + r[1] * v0[1] + r[2] * v0[2]), lw = hypot(...w) || 1, g = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], lg = hypot(...g) || 1, a = w.map(x => x / lw), c = g.map(x => x / lg);
    const k = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], cs = a[0] * c[0] + a[1] * c[1] + a[2] * c[2], f = 1 / (1 + max(-.98, cs)), st = lg / lw - 1;
    const T = [[cs + k[0] * k[0] * f, k[0] * k[1] * f - k[2], k[0] * k[2] * f + k[1]], [k[0] * k[1] * f + k[2], cs + k[1] * k[1] * f, k[1] * k[2] * f - k[0]], [k[0] * k[2] * f - k[1], k[1] * k[2] * f + k[0], cs + k[2] * k[2] * f]];
    for (let r = 0; r < 3; r++) for (let j = 0; j < 3; j++) M[b * 12 + r * 4 + j] = T[r][0] * R[0][j] + T[r][1] * R[1][j] + T[r][2] * R[2][j];
    if (abs(st) > .004) { const n = [0, 1, 2].map(j => c[0] * M[b * 12 + j] + c[1] * M[b * 12 + 4 + j] + c[2] * M[b * 12 + 8 + j]); for (let r = 0; r < 3; r++) for (let j = 0; j < 3; j++) M[b * 12 + r * 4 + j] += st * c[r] * n[j]; }
    for (let r = 0; r < 3; r++) M[b * 12 + r * 4 + 3] = p[r] - (M[b * 12 + r * 4] * p0[0] + M[b * 12 + r * 4 + 1] * p0[1] + M[b * 12 + r * 4 + 2] * p0[2]);
  }
  /* ---------- the face: springs to lids, brows and mouth ---------- */
  look() {
    const s = this.s, f = this.face, Q = this.model.shape, op = clamp(s.o.x, .1, 1.3), sq = clamp(s.s.x, 0, 1), cl = clamp(max(this.bk, s.cl.x), 0, 1), glad = sq / (sq + cl + .001), shut = clamp(max(cl, smoothstep(.3, .85, sq)), 0, 1);
    /* a blink meets low, in a gentle curve; a happy squint meets high, in an arch */
    const top = min(1, op) * (1 - shut) * (1 - .12 * sq), bot = (1 - shut) * (1 - .9 * sq);
    for (const e of [f.eyeL, f.eyeR]) { e.top = top; e.bot = bot; e.meet = lerp(-.24, .16, glad); e.arc = lerp(.26, -.62, glad); e.tilt = .24 * s.bt.x; }
    f.eyeBig = (Q.eye || 1) * (1 + .22 * max(0, op - 1)); f.pupil = .52 * s.pu.x;
    f.look[0] = clamp(s.gx.x, -1.1, 1.1) * .5 - s.hy.x / 26 * .16; f.look[1] = -(clamp(s.gy.x, -1.1, 1.1) * .42 - s.hx.x / 15 * .12);
    f.browL = 2.6 * s.bL.x; f.browR = 2.6 * s.bR.x; f.browTilt = -1.5 * s.bt.x; f.brow = Q.brow ?? 1; f.blush = clamp(s.bl.x, 0, 1);
    const sm = s.sm.x, mo = clamp(s.mo.x, 0, 1.1), rd = clamp(s.rd.x, 0, 1), W = this.model.mouth.wide || 1, F = f.mouth;
    F.w = lerp(5.4 + 2.2 * s.wd.x + 1.7 * mo, 2.7 + 1.5 * mo, rd) * W; F.sm = 2.9 * sm * (1 - rd); F.up = (1.1 * sm + .8 * mo) * (1 - rd) - .4 * rd; F.open = 8.6 * mo * (1 + .25 * s.wd.x); F.round = rd; F.teeth = clamp((mo - .55) * 3, 0, 1) * (1 - rd);
  }
  /* ---------- drawing ---------- */
  paint(now, rest) {
    const m = this.model, R = gl(), el = this.el, x2 = this.x2;
    if (!m) return;
    const css = this.css || el.clientWidth; if (!css) return;
    if (!R) return this.flat(now, css);
    if (!R.ready()) { if (R.g) { clearTimeout(this.waitT); this.waitT = setTimeout(() => this.touch(), 40); } return; }
    const slow = R.slow && !this.o.fine, t0 = R.slow ? performance.now() : 0, dpr = min(window.devicePixelRatio || 1, 3), px = Math.round(min(this.o.fine ? 4096 : 1500, css * (slow ? min(dpr, 1.5) : dpr)));
    if (el.width !== px) { el.width = el.height = px; }
    const room = this.o.room, zoom = this.o.zoom || 1, box = (room ? ROOM.s : 130) / zoom, u = px / box;           // canvas pixels for each unit
    const ox = room ? ROOM.x + 60 : 65 / zoom, oy = room ? ROOM.y + FOOT : (this.o.foot || 127) / zoom;   // where the feet are on the canvas, in units
    const R0 = this.pose(now, rest); this.look();
    /* just the part of the picture the body is in */
    const M = this.M, E = m.hull, vx = R0.tx, vy = R0.ty + 58 * R0.g; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < E.length; i += 4) {
      const o = E[i] * 12, a = E[i + 1], b = E[i + 2], c = E[i + 3], k = 1 / (1 - (M[o + 8] * a + M[o + 9] * b + M[o + 10] * c + M[o + 11]) / FAR);      // what's nearer looks bigger
      const X = vx + (M[o] * a + M[o + 1] * b + M[o + 2] * c + M[o + 3] - vx) * k, Y = vy + (M[o + 4] * a + M[o + 5] * b + M[o + 6] * c + M[o + 7] - vy) * k;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    const mg = 8 * R0.g, sc = kit(this, m, R0, now, rest); if (sc.wait) make1(sc.wait, m, () => this.touch());
    if (sc.box) { x0 = min(x0, sc.box[0]); x1 = max(x1, sc.box[1]); y0 = min(y0, sc.box[2]); y1 = max(y1, sc.box[3]); }
    x0 = max(x0 - mg, -ox); x1 = min(x1 + mg, box - ox); y1 = min(y1 + mg, oy); y0 = max(y0 - mg, oy - box);
    const ledge = this.o.ledge && !this.lift && this.jy > -60 && !(this.trip?.up && this.air); if (ledge) y0 = max(y0, -11 * R0.g);
    x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, px, px);
    if (x1 > x0 && y1 > y0) {
      const ss = slow || this.o.fine ? 1 : clamp(2 / dpr, 1, 2) * [1, .85, .72, .6][lite], L = Math.floor((x0 + ox) * u), T = Math.floor((oy - y1) * u), W = Math.ceil((x1 - x0) * u), H = Math.ceil((y1 - y0) * u), w = Math.round(W * ss), h = Math.round(H * ss);
      const cx0 = L / u - ox, cy1 = oy - T / u;
      this.shade(x2, u, ox, oy, R0, ledge);
      if (ledge && this.o.over) this.grips(x2, u, ox, oy, R0);
      if (sc.behind) sc.behind(x2, u, ox, oy);
      const G3 = draw3d(m, {M:this.M, f:this.face, w, h, cx:cx0 + W / u / 2, cy:cy1 - H / u / 2, hw:W / u / 2, hh:H / u / 2, vx, vy, line:ledge ? 0 : this.o.cut ?? -999, paw:m.hand, grip:[this.hand[0].on ? B.foreL : -9, this.hand[1].on ? B.foreR : -9, 0, 0], extra:sc.things, hide:sc.hide, bare:sc.bare, shells:this.o.fine ? 26 : slow ? 4 : [R0.g * u * ss > 2.2 ? 14 : 10, 9, 7, 5][lite], size:R0.g, comb:[-s_(this.s.lg.x), -.5, 0]});
      if (G3) { x2.drawImage(G3.c, 0, 0, w, h, L, T, W, H); }
    }
    if (this.parts.length) this.effects(now, u, ox, oy);
    this.drawn = !sc.wait;
    if (R.slow) slowT = lerp(slowT, performance.now() - t0, .2);
  }
  /* a soft shadow where it meets the ground */
  shade(x, u, ox, oy, R0, ledge) {
    if (this.lift || this.o.shadow === false) return;
    if (this.trip?.up && this.air) return;
    const up = clamp((this.W ? max(0, this.W.up - 1) * 1.6 : 0) / 60 - this.jy / 60, 0, 1), dark = document.documentElement.dataset.look === 'dark', down = this.s.by.x + this.s.dz.x; if (down > 12) return;
    const w = 31 * R0.g * (1 - .45 * up), h = 4.6 * R0.g, cx = (ox + this.s.bx.x) * u, cy = (oy - 1.7 * R0.g) * u, a = (dark ? .55 : .3) * (1 - .7 * up) * (1 - down / 12);
    x.save(); if (ledge) { x.beginPath(); x.rect(0, 0, 1e4, cy); x.clip(); }
    x.translate(cx, cy); x.scale(w * u, h * u); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(10,14,24,${a})`); g.addColorStop(.45, `rgba(10,14,24,${a * .55})`); g.addColorStop(1, 'rgba(10,14,24,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore();
  }
  /* and under each paw that's holding the edge */
  grips(x, u, ox, oy, R0) {
    const dark = document.documentElement.dataset.look === 'dark', r = 9.5 * R0.g;
    for (const h of this.hand) {
      if (!h.p || !h.on) continue; const [hx, hy] = R0.to(h.p), a = (dark ? .6 : .26) * clamp(1 - hy / (8 * R0.g), 0, 1), cx = (ox + hx) * u, cy = (oy - hy + 3.4 * R0.g) * u, g = x.createRadialGradient(cx, cy, 0, cx, cy, r * u);
      g.addColorStop(0, `rgba(10,14,24,${a})`); g.addColorStop(.55, `rgba(10,14,24,${a * .6})`); g.addColorStop(1, 'rgba(10,14,24,0)'); x.fillStyle = g; x.beginPath(); x.rect(cx - r * u, max(oy * u, cy - r * u), 2 * r * u, 2 * r * u); x.fill();
    }
  }
  /* reduced motion: straight to the pose, no breathing, no jumps */
  settle() {
    const now = performance.now(), s = this.s;
    this.jy = this.jv = 0; this.air = false; this.pend = this.flip = this.glance = this.gest = null; this.blinks.length = 0; this.bk = 0; this.talkTo = 0; this.tilt = 0; this.waveTo = 0; this.dizzyTo = 0;
    this.parts.length = 0; this.jobs.length = 0; if (this.trip) { const T = this.trip; this.halt(); T.on?.(T.up ? T.p.dx * T.g : ((T.x0 || 0) + T.p.dir * T.p.far) * T.g, T.up ? T.p.dy * T.g : 0); T.then?.(); }
    if (this.until && now >= this.until) { this.until = 0; this.mood = this.asleep ? 'doze' : this.base; }
    this.rested(now); this.read(now);
    this.drawn = false; this.paint(now, true); this.still = this.drawn || !this.css && !this.el.clientWidth;
    if (this.until) setTimeout(() => this.touch(), this.until - now + 20);   // back to the usual mood when the feeling ends
  }
  /* every spring at its target */
  rested(now) {
    const s = this.s; this.targets(now); s.pl.t = 1;
    const g = MOODS[this.mood].g || [0, 0]; s.gx.t = g[0]; s.gy.t = g[1]; s.hy.t = g[0] * 26; s.hx.t = g[1] * 15; s.tu.t = s.tt.t = s.tv.t = s.lg.t = 0;
    for (const k in s) { s[k].x = s[k].t; s[k].v = 0; }
    this.hand[0].p = this.hand[1].p = null;
  }
  /* no 3D in this browser: a still picture of it, moved about */
  flat(now, css) {
    const el = this.el, dpr = min(window.devicePixelRatio || 1, 2), px = Math.round(css * dpr), room = this.o.room; if (el.width !== px) el.width = el.height = px;
    const x = this.x2, R0 = this.root(now, true), u = px / (room ? ROOM.s : 130), pic = still(this.pet, () => this.touch());
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, px, px); this.drawn = true; if (!pic) return;
    const ox = room ? ROOM.x + 60 : 65, oy = room ? ROOM.y + FOOT : 127;
    x.save(); if (this.o.ledge && !this.lift) { x.beginPath(); x.rect(0, 0, px, oy * u); x.clip(); }
    const W = this.W;
    this.shade(x, u, ox, oy, R0, false); x.translate((ox + R0.tx) * u, (oy - R0.ty - (W ? W.up * R0.g : 0)) * u); x.rotate((W ? W.roll * 6 : 0) * PI / 180 - R0.a * PI / 180); const q = clamp(this.s.sq.x, -.3, .38), w = 130 * R0.g * u; x.scale(1 + .5 * q, 1 - q); x.drawImage(pic, -w / 2, -w * 127 / 130, w, w); x.restore();
    if (this.parts.length) this.effects(now, u, ox, oy);
  }
  /* little effects round the pet: each is {t0, life, f(k)} giving where, how big, turned and see-through */
  fx(kind) {
    if (reduced() || !this.vis) return;
    const add = (d, life, f, delay = 0) => this.parts.push({...d, kind, t0:performance.now() + delay, life, f});
    if (kind === 'sparkle') for (let i = 0; i < 5; i++) {
      const a = (-168 + i * 39 + rnd(-10, 10)) * PI / 180, r = rnd(54, 66), x = 60 + cos(a) * r, y = 60 + sin(a) * r * .92, sc = rnd(.75, 1.2);
      add({p:STAR, c:'#f5b301'}, 750, k => [x, y - 6 * k, sc * 1.15 * sin(PI * k), 100 * k, 1], i * 65);
    }
    else if (kind === 'heart') for (let i = 0; i < 3; i++) {
      const x = 60 + (i - 1) * 16 + rnd(-4, 4), w = rnd(.6, 1.2) * (i % 2 ? 1 : -1);
      add({p:HEART, c:'#ff5f7e'}, 1300, k => [x + 5 * w * sin(k * 7), 14 - 36 * k, min(1, k * 6) * (1 - .35 * k), 0, fade(k, .08, .7)], i * 200);
    }
    else if (kind === 'sweat') add({p:DROP, c:'#8ecbff'}, 1200, k => [96 + 2 * k, 34 + 16 * ease(k), min(1, k * 7), 0, fade(k, .05, .75)]);
    else if (kind === 'bang' || kind === 'ask') add({txt:kind === 'bang' ? '!' : '?', c:'#f5a000', size:23}, 1100, k => [99, 18, pop(k), 12 * (1 - min(1, k * 4)), fade(k, .02, .8)]);
    else if (kind === 'z') add({txt:'z', c:'#8a90a0', size:16}, 2400, k => [90 + 14 * k, 36 - 28 * k, .55 + .7 * k, 0, fade(k, .2, .6)]);
    else if (kind === 'stars') for (let i = 0; i < 3; i++) add({p:STAR, c:'#f5b301'}, 2300, k => { const a = k * 15 + i * 2.094; return [60 + 30 * cos(a), 14 + 8 * sin(a), .7, 0, fade(k, .08, .85)]; });
    else if (kind === 'dust') for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, v = rnd(14, 34) * d, r = rnd(3, 5.5); add({p:PUFF, c:'#b9bdc8'}, rnd(380, 560), k => [60 + d * 16 + v * ease(min(1, k * .6 + .3)), FOOT - 2 - r * .5 - 5 * k, r / 6 * (.6 + .7 * k), 0, .55 * (1 - k)]); }
    this.touch();
  }
  effects(now, u, ox, oy) {
    const x = this.x2, X = ox - 60, Y = oy - FOOT;
    this.parts = this.parts.filter(p => {
      const k = (now - p.t0) / p.life; if (k >= 1) return false; if (k < 0) return true;
      const [px, py, sc, rot, a] = p.f(k); x.setTransform(1, 0, 0, 1, 0, 0); x.translate((px + X) * u, (py + Y) * u); x.rotate(rot * PI / 180); x.scale(sc * u, sc * u); x.globalAlpha = clamp(a, 0, 1);
      if (p.txt) { x.font = `800 ${p.size}px Inter,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.92)'; x.strokeText(p.txt, 0, 0); x.fillStyle = p.c; x.fillText(p.txt, 0, 0); }
      else { p.path ||= new Path2D(p.p); x.fillStyle = p.c; x.fill(p.path); }
      return true;
    });
    x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0);
  }
}
const s_ = v => clamp(v, -30, 30) * .02;
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const STAR = 'M0-7C.8-2.2 2.2-.8 7 0 2.2 .8 .8 2.2 0 7-.8 2.2-2.2 .8-7 0-2.2-.8-.8-2.2 0-7Z', HEART = 'M0 5.5C-7 1-8-4.5-4.3-6.3-2.2-7.3-.6-6.2 0-4.8.6-6.2 2.2-7.3 4.3-6.3 8-4.5 7 1 0 5.5Z', DROP = 'M0-7C-2.4-3-4-.6-4 1.6A4 4 0 0 0 4 1.6C4-.6 2.4-3 0-7Z', PUFF = 'M-6 0A6 6 0 1 0 6 0 6 6 0 1 0-6 0Z';
/* pictures for browsers without 3D */
const pics = {};
function still(k, then) { let p = pics[k]; if (!p) { p = pics[k] = new Image(); p.src = new URL(`../img/pet-${k}.webp`, import.meta.url).href; } if (p.complete && p.naturalWidth) return p; p.addEventListener('load', then, {once:true}); return null; }

/* o: {mood, y (how far down it sits, see place), follow (the eyes follow the pointer; default yes),
       doze (may nod off), fidget (glances, tilts and the like now and then; default yes), fidgets (which ones),
       wear (an outfit from OUTFITS), species (a key of PETS; default pip), stage (an index into STAGES; default grown-up),
       fine (as good as it can look, however long it takes: for making pictures), room (the canvas reaches past the body, for jumps and parachutes), ledge (it's cut off at its feet's line, and holds
       on to that edge when it's lower down), over (its paws may hang over the edge), cut, zoom, cx, foot: how it's framed} */
export function makePip(o) { listen(); return new Rig(o); }
/* a still picture of a pet for a menu, as markup; paintPortraits() draws them once they're on the page */
export const portrait = (o = {}) => `<canvas class="pip por" aria-hidden="true" data-por='${JSON.stringify(o).replace(/'/g, '&#39;')}'></canvas>`;
export function paintPortraits(root) {
  listen();
  for (const c of root.querySelectorAll('canvas[data-por]')) {
    const o = JSON.parse(c.dataset.por); c.removeAttribute('data-por');
    const r = new Rig({...o, follow:false, fidget:false}), out = c.getContext('2d'); rigs.delete(r);
    let tries = 0;
    const go = () => {
      if (!c.isConnected || tries > 200) return r.destroy();
      if (!r.ready(go)) return;      // it's called again when what's missing is made
      r.css = c.clientWidth; const now = performance.now(); if (r.css) { r.rested(now); r.drawn = false; r.paint(now, true); }
      if (!r.drawn) { tries++; return setTimeout(go, 40); }
      c.width = r.el.width; c.height = r.el.height; if (o.lock) out.filter = 'brightness(0)'; out.drawImage(r.el, 0, 0); c.classList.add('on'); r.destroy();
    };
    go();
  }
}
/* fills each empty [data-pip="mood"] slot in root with a pet; data-fidgets="hop,glance" picks what it does now and then */
export function mountPips(root) {
  for (const r of [...rigs]) if (r.o.slot && !r.el.isConnected) r.destroy();
  root.querySelectorAll('[data-pip]').forEach(sl => {
    if (sl.querySelector('.pip')) return;
    const r = makePip({mood:sl.dataset.pip, slot:true, room:true, wear:sl.dataset.wear, species:sl.dataset.pet, stage:sl.dataset.stage, fidgets:sl.dataset.fidgets ? sl.dataset.fidgets.split(',') : undefined});
    sl.append(r.el); sl._rig = r;
  });
}
