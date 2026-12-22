/* Pip's body: a small character drawn in SVG and moved by a physics loop, so it moves like something with weight.
   Springs ease the face and limbs from one expression to the next. A jump is a real arc under gravity: a crouch
   first, a stretch on the way up and a squash on landing, and the tuft of hair and the arms follow through.
   Left to itself, Pip breathes, blinks (now and then twice), glances about and follows the pointer; where it's
   allowed to, it nods off when nobody has touched the page for a while, then wakes with a start.
   makePip() returns a rig (its methods are below); js/views/buddy.js decides what Pip feels, does and says.
   mountPips() fills the [data-pip] slots on the intro page. One animation frame drives every Pip on the page:
   about 20 frames a second while nothing much is moving, and none while no Pip is on screen.
   With reduced motion, Pip still changes expression but holds still.
   There are three buddies (PETS: Pip the sprout, Biscuit the cat and Fig the dragon) on one rig: the same face and
   springs, with their own ears, horns, tail or wings. Each grows up through STAGES (baby to wise), smaller with
   bigger eyes when young. Flung about, a buddy can open a parachute or strap on a jetpack (gear()). */
import { reduced } from './motion.js';

const NS = 'http://www.w3.org/2000/svg';
const G = 1500;              // gravity, in Pip units a second² (Pip is about 100 units tall)
const DOZE = 80000;          // ms without a pointer or a key before a Pip that may doze nods off
const K = 4 / 3;             // a cubic with its handles this far out peaks right at the edge of the eye
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const pop = k => k < .18 ? 1.2 * k / .18 : k < .3 ? 1.2 - .2 * (k - .18) / .12 : 1;
const fade = (k, a, b) => k < a ? k / a : k > b ? (1 - k) / (1 - b) : 1;
/* writes an attribute only when it has changed */
const put = (e, a, v) => { const k = '_' + a; if (e[k] !== v) { e[k] = v; e.setAttribute(a, v); } };

/* Each mood is a set of targets the face and body ease towards:
   o eyes open (1 normal), s happy squint (1 = ^ ^), cl eyes shut, pu pupil size, sm smile (-1 frown), mo mouth open,
   rd round mouth, wd wide mouth, bL bR brows raised, bt brows tilted up in the middle (worried), bl blush,
   aL aR arm angles (raised: + for the left arm, - for the right), ln lean in degrees, g where the eyes look ([x, y], -1 to 1) */
const BASE = {o:1, s:0, cl:0, pu:1, sm:.55, mo:0, rd:0, wd:0, bL:0, bR:0, bt:0, bl:.15, aL:0, aR:0, ln:0, g:null};
const MOODS = {
  idle:{},
  smile:{o:1.02, s:.25, sm:.9, mo:.22, wd:.15, bL:.3, bR:.3, bl:.5},
  happy:{s:1, sm:1, mo:.5, wd:.3, bL:.5, bR:.5, bl:.7, aL:14, aR:-14},
  cheer:{s:1, sm:1, mo:.85, wd:.5, bL:.8, bR:.8, bl:.85, aL:95, aR:-95},
  hi:{o:1.04, s:.3, sm:.95, mo:.45, wd:.2, bL:.45, bR:.45, bl:.55, aR:-100},
  think:{o:.88, sm:.05, mo:.14, rd:1, bL:1.1, bR:.05, bt:-.25, bl:.15, ln:5, g:[-.6, -.75], aL:-8},
  wow:{o:1.16, pu:.78, sm:.25, mo:.7, rd:1, bL:1.25, bR:1.25, bl:.5, aL:38, aR:-38},
  curious:{o:1.08, sm:.45, mo:.1, rd:1, bL:.75, bR:.2, bl:.25, ln:-6},
  sleepy:{o:.42, sm:.15, bL:-.35, bR:-.35, bt:.15, ln:-3, g:[0, .45]},
  doze:{cl:1, sm:.25, mo:.08, rd:1, bL:-.4, bR:-.4, ln:-5, g:[0, .3]},
  oops:{o:1.05, sm:-.55, mo:.12, bL:.45, bR:.45, bt:1, bl:.1, g:[.1, .55], aL:-6, aR:6},
  love:{s:1, sm:1, mo:.3, bL:.4, bR:.4, bl:1, aL:20, aR:-20},
  proud:{s:.55, sm:.9, bL:.6, bR:.6, bt:-.2, bl:.55, ln:-3},
  squish:{cl:1, sm:-.1, mo:.3, rd:.6, bL:-.2, bR:-.2, bt:.6, bl:.9},
  giggle:{s:1, sm:1, mo:.65, wd:.4, bL:.6, bR:.6, bl:.9, aL:25, aR:-25},
};
for (const k in MOODS) MOODS[k] = {...BASE, ...MOODS[k]};
export const PIP_MOODS = Object.keys(MOODS);
const FACE = ['o', 's', 'cl', 'pu', 'sm', 'mo', 'rd', 'wd', 'bL', 'bR', 'bt', 'bl'];

/* ---------- the drawing: 120 x 120, feet on the ground at y = 112 ---------- */
const STAR = 'M0-7 1.8-1.8 7 0 1.8 1.8 0 7-1.8 1.8-7 0-1.8-1.8Z';
const HEART = 'M0 5.5C-7 1-8-4.5-4.3-6.3-2.2-7.3-.6-6.2 0-4.8.6-6.2 2.2-7.3 4.3-6.3 8-4.5 7 1 0 5.5Z';
const DROP = 'M0-7C-2.4-3-4-.6-4 1.6A4 4 0 0 0 4 1.6C4-.6 2.4-3 0-7Z';
const BANG = '<path d="M-2.6-14h5.2l-1.1 11h-3Z"/><circle cy="2.8" r="2.7"/>';
const draw = p => `<defs>
<radialGradient id="${p}b" gradientUnits="userSpaceOnUse" cx="48" cy="38" r="78" fx="43" fy="30"><stop offset="0" style="stop-color:var(--pip-hi)"/><stop offset=".45" style="stop-color:var(--pip-body)"/><stop offset="1" style="stop-color:var(--pip-shade)"/></radialGradient>
<clipPath id="${p}l"><path/></clipPath><clipPath id="${p}r"><path/></clipPath><clipPath id="${p}m"><path/></clipPath>
</defs>
<ellipse class="pip-shadow" cx="60" cy="113" rx="27" ry="4.6"/>
<g class="pip-all"><g class="pip-chute" display="none">${CHUTE}</g><g class="pip-bod">
<g class="pip-back"></g><g class="pip-jet" display="none">${JET}</g>
<ellipse class="pip-foot" cx="45" cy="107" rx="11" ry="6"/><ellipse class="pip-foot" cx="75" cy="107" rx="11" ry="6"/>
<path class="pip-arm" d="M25 66q-13 4-13.5 17.5"/><path class="pip-arm" d="M95 66q13 4 13.5 17.5"/>
<g class="pip-tuft"></g>
<path class="pip-skin" fill="url(#${p}b)" d="M60 16C84 16 99 35 101 62C103 90 89 106 60 106C31 106 17 90 19 62C21 35 36 16 60 16Z"/>
<ellipse class="pip-belly" cx="60" cy="88" rx="24" ry="13"/><g class="pip-mark"></g>
<ellipse class="pip-gloss" cx="41" cy="33" rx="12" ry="6.5" transform="rotate(-30 41 33)"/>
<g class="pip-wear pip-low"></g><g class="pip-wear pip-hat"></g>
<g class="pip-face"><g class="pip-snout"></g>
<ellipse class="pip-cheek" cx="33" cy="73" rx="7" ry="4.2"/><ellipse class="pip-cheek" cx="87" cy="73" rx="7" ry="4.2"/>
${['l', 'r'].map(s => `<path class="pip-white"/><g clip-path="url(#${p}${s})"><g class="pip-eye"><circle class="pip-iris" r="5.6"/><circle class="pip-glint" cx="2.1" cy="-2.3" r="1.9"/><circle class="pip-glint" cx="-1.9" cy="2" r=".9"/></g></g><path class="pip-lid"/>`).join('')}
<path class="pip-brow"/><path class="pip-brow"/>
<path class="pip-mouth"/><g clip-path="url(#${p}m)"><ellipse class="pip-tongue" rx="5" ry="4"/></g>
<g class="pip-wear pip-specs"></g></g></g><g class="pip-fx"></g></g>`;
/* outfits, won by levelling up: where each goes (hat over the head, specs on the face, low under the mouth), its drawing,
   and whether the tuft of hair still shows */
export const OUTFITS = {
  cap:{name:'Graduation cap', lv:2, at:'hat', tuft:false, d:'<path class="w-dk" d="M42 25C49 19 71 19 78 25L77 32C69 28 51 28 43 32Z"/><path class="w-dk" d="M26 20 60 8l34 12-34 12Z"/><path class="w-ln" d="M60 20 87 23l1.5 12"/><circle class="w-gd" cx="88.5" cy="37" r="3.2"/>'},
  specs:{name:'Swot specs', lv:3, at:'specs', tuft:true, d:'<circle class="w-gl" cx="46" cy="57" r="12.6"/><circle class="w-gl" cx="74" cy="57" r="12.6"/><path class="w-ln" d="M58 55.5Q60 53 62 55.5M33.5 54.5 22 51M86.5 54.5 98 51"/>'},
  phones:{name:'Headphones', lv:4, at:'hat', tuft:true, d:'<path class="w-band" d="M20 60C17 14 103 14 100 60"/><rect class="w-cup" x="13" y="48" width="13" height="24" rx="6.5"/><rect class="w-cup" x="94" y="48" width="13" height="24" rx="6.5"/>'},
  bow:{name:'Bow tie', lv:5, at:'low', tuft:true, d:'<path class="w-rd" d="M60 97 47 90.5v13ZM60 97l13-6.5v13Z"/><circle class="w-rd w-kn" cx="60" cy="97" r="3.6"/>'},
  beanie:{name:'Woolly hat', lv:6, at:'hat', tuft:false, d:'<path class="w-bl" d="M31 29C31 3 89 3 89 29Z"/><rect class="w-bl w-rib" x="28" y="24" width="64" height="10" rx="5"/><circle class="w-wh" cx="60" cy="5" r="6.5"/>'},
  crown:{name:'Crown', lv:8, at:'hat', tuft:false, d:'<path class="w-gd" d="M38 25 41 6l10 10 9-14 9 14 10-10 3 19Z"/><rect class="w-gd" x="37" y="22" width="46" height="6" rx="2"/><circle class="w-rd" cx="60" cy="25" r="2.2"/>'},
};
/* ---------- the buddies: what each draws behind the body (back), on top of the head (top), on the body (mark)
   and around the mouth (snout). A part with data-px/py swings about that point: ears twitch, tails swish, wings flap */
const mir = d => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${Math.round((120 - x) * 100) / 100} ${y}`);
const EAR = 'M24 44C22 28 22 16 27 7C36 10 46 16 53 23Z', EARIN = 'M29 34C28 26 28 19 30.5 13.5C36 16.5 41 20 45.5 24Z';
const WING = 'M31 55C22 40 10 35 3 38C7 42 7 47 5 51C10 51 13 55 12 60C17 58 22 61 25 66Z', HORN = 'M45 24C42 16 42 9 45 3C48 9 51 14 55 19Z';
export const PETS = {
  pip:{name:'Pip', kind:'sprout', hideTop:true,
    top:'<path d="M60 18C58 10 62 4 70 3C69 10 65 14 60 18Z"/><path d="M60 18C57 12 53 10 48 11C50 15 55 17 60 18Z"/>'},
  cat:{name:'Biscuit', kind:'cat', ears:true,
    top:[EAR, mir(EAR)].map((d, i) => `<g class="pip-ear" data-px="${i ? 82 : 38}" data-py="32"><path class="pip-earo" d="${d}"/><path class="pip-eari" d="${i ? mir(EARIN) : EARIN}"/></g>`).join(''),
    back:'<g class="pip-tail" data-px="90" data-py="98" data-amp="9"><path class="pip-tailc" d="M90 98C107 101 114 88 110 76C108 70 110 64 115 63"/></g>',
    mark:'<path class="pip-stripe" d="M60 17.5Q62.6 24 60 31Q57.4 24 60 17.5Z"/><path class="pip-stripe" d="M49.5 20Q52.8 25 51.4 30.5Q48 25.5 49.5 20Z"/><path class="pip-stripe" d="M70.5 20Q67.2 25 68.6 30.5Q72 25.5 70.5 20Z"/>',
    snout:'<ellipse class="pip-muzzle" cx="60" cy="77" rx="13.5" ry="9"/><path class="pip-nose" d="M56.4 69.4Q60 68.3 63.6 69.4Q61.7 72.9 60 73.1Q58.3 72.9 56.4 69.4Z"/><path class="pip-whisk" d="M27 73 13 70M27 77H12M27 81 14 85M93 73 107 70M93 77H108M93 81 106 85"/>'},
  dragon:{name:'Fig', kind:'dragon',
    top:`<path class="pip-horn" d="${HORN}"/><path class="pip-horn" d="${mir(HORN)}"/>`,
    back:[WING, mir(WING)].map((d, i) => `<g class="pip-wing" data-px="${i ? 89 : 31}" data-py="58"><path d="${d}"/></g>`).join('') +
      '<g class="pip-tail" data-px="88" data-py="99" data-amp="5"><path class="pip-tailc" d="M88 99C104 104 112 98 114 87"/><path class="pip-spade" d="M114 89 108 86.5 115.5 75 120.5 87.5Z"/></g>',
    mark:'<path class="pip-plate" d="M41 83Q60 88 79 83M38.5 90.5Q60 96.5 81.5 90.5"/><circle class="pip-spot" cx="37" cy="37" r="3.2"/><circle class="pip-spot" cx="45" cy="28.5" r="2.1"/><circle class="pip-spot" cx="83" cy="37" r="3.2"/>',
    snout:'<circle class="pip-nostril" cx="56" cy="69.5" r="1.2"/><circle class="pip-nostril" cx="64" cy="69.5" r="1.2"/>'},
};
/* growing up: each stage starts at a number of growth points (js/views/buddy.js counts them). sc is the size,
   es the eyes (a baby's are bigger for its size), top the ears, horns, tuft and tail, brow how strong the brows are */
export const STAGES = [
  {id:'baby', name:'Baby', at:0, sc:.7, es:1.2, top:.55, brow:.4},
  {id:'kid', name:'Little one', at:3, sc:.8, es:1.11, top:.72, brow:.65},
  {id:'teen', name:'Teen', at:10, sc:.9, es:1.04, top:.88, brow:.85},
  {id:'grown', name:'Grown-up', at:25, sc:1, es:1, top:1, brow:.92},
  {id:'wise', name:'Wise', at:50, sc:1, es:.97, top:1.12, brow:1, star:true},
];
/* the parachute (above the head, on strings) and the jetpack (two tanks behind the body) */
const CHUTE = `<path class="ch-ln" d="M10 -20 25 60M34 -17 33 52M86 -17 87 52M110 -20 95 60"/>
<path class="ch-a" d="M60 -60C30 -60 8 -46 8 -20Q21 -27 34 -17C35 -38 47 -57 60 -60Z"/><path class="ch-b" d="M60 -60C47 -57 35 -38 34 -17Q47 -25 60 -17Q73 -25 86 -17C85 -38 73 -57 60 -60Z"/><path class="ch-a" d="M60 -60C90 -60 112 -46 112 -20Q99 -27 86 -17C85 -38 73 -57 60 -60Z"/>`;
const JET = [16, 104].map(c => `<g class="jet-fl" data-px="${c}"><path class="jf1" d="M${c - 7} 92Q${c} 126 ${c + 7} 92Z"/><path class="jf2" d="M${c - 4} 92Q${c} 114 ${c + 4} 92Z"/></g>`).join('') +
  [7, 95].map(x => `<rect class="jet-can" x="${x}" y="48" width="18" height="41" rx="9"/><rect class="jet-band" x="${x}" y="60" width="18" height="5"/><path class="jet-noz" d="M${x + 2} 86h14l-2.5 7h-9Z"/>`).join('');

/* an eye: two cubics, the top one hu above the middle line and the bottom one hl below it; equal and opposite, it's shut */
const eye = (cx, cy, w, hu, hl) => { const a = r2(cx - w), b = r2(cx + w), y = r2(cy), t = r2(cy - K * hu), u = r2(cy + K * hl); return `M${a} ${y}C${a} ${t} ${b} ${t} ${b} ${y}C${b} ${u} ${a} ${u} ${a} ${y}Z`; };
const lidLine = (cx, cy, w, hu) => { const a = r2(cx - w), b = r2(cx + w), y = r2(cy), t = r2(cy - K * hu); return `M${a} ${y}C${a} ${t} ${b} ${t} ${b} ${y}`; };
/* the mouth: corners at yc, the upper lip through yu and the lower one through yl; kx pulls the handles out for an O */
const mouth = (w, yc, yu, yl, kx) => { const a = r2(60 - w), b = r2(60 + w), i = r2(60 - w * kx), j = r2(60 + w * kx), c = r2(yc), u = r2(yu), l = r2(yl); return `M${a} ${c}C${i} ${u} ${j} ${u} ${b} ${c}C${j} ${l} ${i} ${l} ${a} ${c}Z`; };

/* ---------- one loop for every Pip ---------- */
const rigs = new Set(), ptr = {x:0, y:0, t:-1e9};
let raf = 0, idle = 0, last = 0, act = performance.now(), io = null, heard = false, seq = 0;
function kick() {
  if (idle) { clearTimeout(idle); idle = 0; }
  if (!raf) raf = requestAnimationFrame(frame);
}
function frame(now) {
  raf = 0;
  const dt = clamp((now - last) / 1000, .001, .05); last = now;
  if (reduced()) { for (const r of rigs) if (!r.still) r.settle(); return; }
  if (document.hidden) return;
  const on = [];
  for (const r of rigs) if (r.vis && r.el.isConnected) on.push(r);
  if (!on.length) return;
  for (const r of on) r.read(now);       // every layout read first, then every write: one layout a frame
  let calm = true;
  for (const r of on) { r.step(now, dt); r.paint(now); calm = calm && r.calm; }
  if (calm) idle = setTimeout(() => { idle = 0; kick(); }, 45);
  else raf = requestAnimationFrame(frame);
}
/* the pointer (for the eyes) and any sign of life (to wake a dozing Pip) */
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
}
/* a Pip off screen (or hidden) isn't drawn */
function watch(r) {
  if (!window.IntersectionObserver) return;
  io ||= new IntersectionObserver(es => { for (const e of es) if (e.target._pip) e.target._pip.vis = e.isIntersecting; kick(); });
  r.el._pip = r; io.observe(r.el);
}
const sp = (x, k, d) => ({x, v:0, t:x, k, d});
const ROOM = {x:90, y:120, s:300};   // the box with room: 300 across, the body's own 120 starting 90 in and 120 down

class Rig {
  constructor(o = {}) {
    this.o = {follow:true, doze:false, fidget:true, ...o};
    const p = 'pip' + (++seq) + '-', el = this.el = document.createElementNS(NS, 'svg');
    /* Safari only repaints what's inside an SVG's own box, so a parachute, a jump or a swing that leaves it gets cut
       off. With room, the box reaches well past the body on every side (.pip.room puts it back in line) */
    const R = this.o.room;
    el.setAttribute('viewBox', R ? `${-ROOM.x} ${-ROOM.y} ${ROOM.s} ${ROOM.s}` : '0 0 120 120'); el.setAttribute('class', R ? 'pip room' : 'pip'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('focusable', 'false');
    el.innerHTML = draw(p);
    const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)];
    this.n = {wear:{hat:q('.pip-hat'), specs:q('.pip-specs'), low:q('.pip-low')}, all:q('.pip-all'), bod:q('.pip-bod'), shadow:q('.pip-shadow'), arms:qa('.pip-arm'), tuft:q('.pip-tuft'), face:q('.pip-face'),
      cheeks:qa('.pip-cheek'), whites:qa('.pip-white'), clips:[q(`#${p}l path`), q(`#${p}r path`)], eyes:qa('.pip-eye'), lids:qa('.pip-lid'),
      brows:qa('.pip-brow'), mouth:q('.pip-mouth'), mclip:q(`#${p}m path`), tongue:q('.pip-tongue'), fx:q('.pip-fx'),
      back:q('.pip-back'), mark:q('.pip-mark'), snout:q('.pip-snout'), chute:q('.pip-chute'), jet:q('.pip-jet'), flames:qa('.jet-fl').map(e => Object.assign(e, {_px:+e.dataset.px})), ears:[], tails:[], wings:[]};
    const now = performance.now();
    this.mood = this.base = MOODS[o.mood] ? o.mood : 'idle'; this.until = 0;
    const M = MOODS[this.mood];
    /* springs: [position, stiffness, damping]; low damping wobbles, high damping glides */
    this.s = {
      by:sp(o.y || 0, 170, 21), dz:sp(0, 40, 13), bx:sp(0, 320, 15), ln:sp(M.ln, 150, 14), sq:sp(0, 430, 13), nod:sp(0, 320, 15),
      aL:sp(M.aL, 230, 15), aR:sp(M.aR, 230, 15), tu:sp(0, 150, 5),
      o:sp(M.o, 260, 26), s:sp(M.s, 240, 24), cl:sp(M.cl, 300, 28), pu:sp(M.pu, 220, 22), sm:sp(M.sm, 220, 22), mo:sp(M.mo, 320, 24),
      rd:sp(M.rd, 240, 24), wd:sp(M.wd, 220, 22), bL:sp(M.bL, 240, 24), bR:sp(M.bR, 240, 24), bt:sp(M.bt, 240, 24), bl:sp(M.bl, 120, 18),
      gx:sp(0, 650, 44), gy:sp(0, 650, 44), sw:sp(0, 55, 3.4),
      tl:sp(0, 120, 14), ck:sp(0, 150, 10), jk:sp(0, 260, 20), th:sp(0, 400, 30), gs:sp(1, 90, 9)};
    this.jy = 0; this.jv = 0; this.air = false; this.pend = null; this.flip = null; this.held = null; this.lift = false; this.piv = [60, 30]; this.flapTo = 0;
    this.blinks = []; this.blinkAt = now + rnd(1200, 3500); this.bk = 0;
    this.wander = [0, 0]; this.sacAt = now + rnd(600, 2000); this.glance = null; this.tilt = 0;
    this.fidgetAt = now + rnd(6000, 13000);
    this.talkTo = 0; this.syl = 0; this.sylR = 0; this.sylAt = 0; this.waveTo = 0; this.dizzyTo = 0; this.press = false;
    this.look = null; this.lookTo = 0; this.lp = null; this.rect = null;
    this.asleep = false; this.slept = 0; this.zAt = 0;
    this.jobs = []; this.parts = []; this.vis = true; this.calm = false; this.still = false;
    this.chuteOn = this.jetOn = false; this.twitch = null; this.twAt = now + rnd(2500, 7000);
    this.outfit = null; this.species(o.species); this.grow(o.stage ?? 3, true); if (o.wear) this.wear(o.wear);
    rigs.add(this); watch(this); this.paint(now, true); kick();
  }

  /* ---------- what the rest of the app calls ---------- */
  /* a feeling: the face and pose ease into it; with ms, it lasts that long and then Pip goes back to its usual mood */
  feel(m, ms) {
    m = MOODS[m] ? m : 'idle';
    if (m !== 'doze') this.asleep = false;
    this.mood = m; this.until = ms ? performance.now() + ms : 0;
    return this.touch();
  }
  /* the usual mood, to go back to */
  rest(m) { this.base = MOODS[m] ? m : 'idle'; if (!this.until && !this.asleep) this.mood = this.base; return this.touch(); }
  /* hop, jump, flip, wobble, shake, nod, wave, giggle, dizzy, startle, stretch, glance, tilt, blink, or an effect:
     sparkle, heart, sweat, bang (!), ask (?), z */
  do(a, o = {}) {
    if (reduced()) return this;
    const s = this.s, now = performance.now();
    if (a === 'hop') this.jump(o.h || 14);
    else if (a === 'jump') this.jump(o.h || 30);
    else if (a === 'flip') this.jump(o.h || 46, true);
    else if (a === 'wobble') { s.ln.v += 190; s.bx.v += 40; this.later(170, () => { s.ln.v -= 260; s.bx.v -= 60; }); }
    else if (a === 'shake') for (let i = 0; i < 4; i++) this.later(i * 85, () => { s.bx.v += i % 2 ? -150 : 150; s.tu.v += i % 2 ? -160 : 160; });
    else if (a === 'nod') { s.nod.v += 60; s.sq.v += 1.2; this.later(280, () => { s.nod.v += 50; }); }
    else if (a === 'wave') this.waveTo = now + (o.ms || 1500);
    else if (a === 'giggle') for (let i = 0; i < 3; i++) this.later(i * 290, () => { this.jump(4.5); s.ln.v += i % 2 ? -80 : 80; });
    else if (a === 'dizzy') { this.dizzyTo = now + 2300; this.fx('stars'); }
    else if (a === 'startle') { this.jump(10); s.tu.v += 380; this.fx('bang'); }
    else if (a === 'stretch') { s.aL.v += 600; s.aR.v -= 600; s.sq.v -= 3; }
    else if (a === 'glance' || a === 'tilt' || a === 'blink') this.fidget(now, a);
    else this.fx(a);
    return this.touch();
  }
  /* the mouth moves as if speaking, for ms (0 stops it) */
  talk(ms) { this.talkTo = ms ? performance.now() + ms : 0; return this.touch(); }
  /* look at an element or a point {x, y} on screen for a while */
  see(t, ms = 1600) { this.look = t || null; this.lookTo = performance.now() + ms; return this.touch(); }
  /* squashed while a finger or the mouse button is down on Pip */
  squeeze(on) { this.press = !!on; return this.touch(); }
  /* how far down Pip sits, in Pip units (0 standing; 130 or so is out of sight below its box).
     how: 'snap' at once, 'hop' to jump up to it, anything else to glide there */
  place(y, how) {
    const p = this.s.by, up = y < p.t - 1;
    p.t = y;
    if (how === 'snap' || reduced()) { p.x = y; p.v = 0; }
    else if (how === 'hop' && up) this.jump(clamp(10 + (p.x - y) * .25, 10, 30));
    else if (!up) this.s.sq.v += 1.6;
    return this.touch();
  }
  /* picked up at (x, y), in Pip units: Pip hangs from there and swings as it's carried. hold(null) lets go, but
     Pip is still in the air until thud() */
  hold(at) {
    if (at) { this.held = at; this.piv = at; this.lift = true; this.air = false; this.pend = this.flip = null; this.jy = this.jv = 0; this.asleep = false; this.press = false; }
    else this.held = null;
    return this.touch();
  }
  /* carried, or flying, at vx px a second: Pip trails behind, and swings back when it stops */
  /* flying: the arms flap, for ms (0 stops) */
  flap(ms) { this.flapTo = ms ? performance.now() + ms : 0; return this.touch(); }
  carry(vx) { this.s.sw.t = reduced() ? 0 : clamp(-vx * .022, -65, 65); return this.touch(); }
  /* back on the ground after a fall at v Pip units a second: a squash, and the tuft and arms follow through */
  thud(v) { this.lift = false; this.held = null; this.flapTo = 0; this.s.sw.t = 0; this.s.tl.t = 0; if (reduced()) return this.touch(); this.jv = v; this.land(); return this.touch(); }
  /* an outfit from OUTFITS (or none) */
  wear(id) {
    const w = OUTFITS[id] || null, n = this.n.wear;
    this.outfit = w ? id : null;
    for (const k in n) n[k].innerHTML = w && w.at === k ? w.d : '';
    this.n.tuft.style.display = w && !w.tuft && PETS[this.pet].hideTop ? 'none' : '';
    return this.touch();
  }
  /* which buddy this is: a key of PETS */
  species(k) {
    const id = PETS[k] ? k : 'pip', P = PETS[id], n = this.n, parts = s => [...this.el.querySelectorAll(s)].map(e => Object.assign(e, {_px:+e.dataset.px, _py:+e.dataset.py, _amp:+e.dataset.amp || 0}));
    this.pet = id; this.el.setAttribute('class', (this.o.room ? 'pip room sp-' : 'pip sp-') + id);
    n.back.innerHTML = P.back || ''; n.tuft.innerHTML = P.top; n.snout.innerHTML = P.snout || '';
    n.mark.innerHTML = (P.mark || '') + (this.st?.star ? `<path class="pip-badge" d="${STAR}" transform="translate(60 89) scale(1.1)"/>` : '');
    n.ears = parts('.pip-ear'); n.tails = parts('.pip-tail'); n.wings = parts('.pip-wing');
    if (this.outfit !== undefined) this.wear(this.outfit);
    return this.touch();
  }
  /* how grown up: an index into STAGES. Growing (not at the start) is a little boing */
  grow(i, snap) {
    i = clamp(Math.round(+i || 0), 0, STAGES.length - 1);
    const was = this.stage; this.stage = i; this.st = STAGES[i]; this.sc = this.st.sc;
    this.low = (1 - this.sc) * 55;      // a smaller buddy's eyes sit lower: how much further up it has to come to peek
    this.s.gs.t = this.sc; if (snap || reduced()) { this.s.gs.x = this.sc; this.s.gs.v = 0; } else if (was != null && i > was) this.s.gs.v += 2.2;
    for (const b of this.n.brows) b.setAttribute('opacity', this.st.brow);
    if (was !== i) this.species(this.pet);
    return this.touch();
  }
  /* 'chute' (a parachute), 'jet' (a jetpack) or null to put it away */
  gear(k) {
    const s = this.s;
    this.chuteOn = k === 'chute'; this.jetOn = k === 'jet';
    s.ck.t = this.chuteOn ? 1 : 0; s.jk.t = this.jetOn ? 1 : 0;
    if (this.chuteOn) { s.ck.x = Math.max(s.ck.x, .08); s.ck.v += 2; }
    if (!this.jetOn) s.th.t = 0;
    if (reduced()) for (const q of [s.ck, s.jk, s.th]) { q.x = q.t; q.v = 0; }
    this.lift = !!k || !!this.held;
    return this.touch();
  }
  /* the jetpack's flames, 0 to 1 */
  thrust(v) { this.s.th.t = this.jetOn ? clamp(v, 0, 1.2) : 0; return this.touch(); }
  /* leaning in flight, in degrees: into the turn on a jetpack, swinging under a parachute */
  fly(deg) { this.s.tl.t = reduced() ? 0 : clamp(deg, -35, 35); return this.touch(); }
  /* wake up: with a start after a proper nap */
  poke() {
    if (!this.asleep) return this;
    const long = performance.now() - this.slept > 10000;
    this.asleep = false; this.until = 0; this.mood = this.base;
    if (long) { this.feel('wow', 800); this.do('startle'); }
    return this.touch();
  }
  destroy() { rigs.delete(this); io?.unobserve(this.el); this.el.remove(); }

  /* ---------- inside ---------- */
  touch() { this.still = false; kick(); return this; }
  later(ms, f) { const t = performance.now() + ms, j = this.jobs; let i = j.length; while (i && j[i - 1][0] > t) i--; j.splice(i, 0, [t, f]); this.touch(); }
  jump(h, flip) {
    if (this.air || this.pend) return;
    this.pend = {h, flip, at:performance.now() + 95}; this.s.sq.v += 3.4; this.touch();   // crouch first
  }
  launch(now) {
    const {h, flip} = this.pend; this.pend = null;
    this.air = true; this.jv = -Math.sqrt(2 * G * h); this.jy = -.01;
    this.s.sq.v -= 4; this.s.tu.v += 240;
    if (flip) this.flip = {t0:now, dur:-2 * this.jv / G * 1000};
  }
  land() {
    const v = this.jv, s = this.s; this.jy = 0; this.jv = 0; this.air = false; this.flip = null;
    s.sq.v += clamp(v / 70, 1.5, 9); s.tu.v -= v * .55; s.aL.v -= v * .35; s.aR.v += v * .35;
  }
  blink(now) { this.blinks.push(now); if (Math.random() < .2) this.blinks.push(now + 250); }
  sleep(now) { this.asleep = true; this.slept = now; this.mood = 'doze'; this.until = 0; this.zAt = now + 1200; this.talkTo = 0; }
  fidget(now, f) {
    const F = this.o.fidgets || ['glance', 'blink', 'tilt', 'shake'];
    f ||= F[Math.floor(Math.random() * F.length)];
    if (f === 'glance') { const d = Math.random() < .5 ? -1 : 1; this.glance = {g:[.9 * d, .05], to:now + 700}; this.later(750, () => { this.glance = {g:[-.85 * d, .1], to:performance.now() + 650}; }); }
    else if (f === 'blink') this.blinks.push(now, now + 240);
    else if (f === 'tilt') { this.tilt = Math.random() < .5 ? -7 : 7; this.later(1400, () => { this.tilt = 0; }); }
    else this.do(f);
  }
  /* what the mood, the talking and the jumping ask of the springs */
  targets(now) {
    const M = MOODS[this.mood], s = this.s;
    for (const k of FACE) s[k].t = M[k];
    if (now < this.talkTo) {
      if (now >= this.sylAt) { const gap = Math.random() < .16; this.syl = gap ? 0 : rnd(.16, .6); this.sylR = gap ? 0 : rnd(0, .6); this.sylAt = now + (gap ? rnd(110, 190) : rnd(80, 150)); }
      s.mo.t = Math.max(M.mo * .4, this.syl); s.rd.t = Math.max(M.rd * .5, this.sylR);
    }
    let aL = M.aL, aR = M.aR, ln = M.ln + this.tilt;
    if (now < this.waveTo) aR = -100 + 22 * Math.sin(now / 51);
    if (now < this.dizzyTo) ln += 9 * Math.sin(now / 175);
    if (this.air) { const f = clamp(this.jv * .085, -28, 45); aL += f; aR -= f; }
    if (this.lift) { const f = clamp(s.sw.v * .05, -25, 25); aL = Math.max(aL, 62) + f; aR = Math.min(aR, -62) + f; }
    if (now < this.flapTo) { const f = Math.sin(now / 42); aL = 75 + 45 * f; aR = -75 - 45 * f; }
    if (this.chuteOn) { aL = 128 + 5 * Math.sin(now / 320); aR = -128 - 5 * Math.sin(now / 320 + 1); }      // holding the strings
    else if (this.jetOn) { const f = 7 * Math.sin(now / 95); aL = 36 + f; aR = -36 + f; }
    s.aL.t = aL; s.aR.t = aR; s.ln.t = ln; s.tu.t = ln * .5;
    s.sq.t = this.chuteOn || this.jetOn ? -.04 : this.lift ? -.09 : this.press ? .2 : this.air ? -clamp(Math.abs(this.jv) / 2600, 0, .12) : clamp(s.by.v / 2600, -.1, .1);
    s.dz.t = this.asleep ? 7 : 0;
  }
  /* where the eyes want to be */
  gaze(now) {
    const M = MOODS[this.mood];
    if (now < this.dizzyTo) { const a = now / 118; return [.75 * Math.cos(a), .6 * Math.sin(a)]; }
    if (this.glance && now < this.glance.to) return this.glance.g;
    if (M.g) return M.g;
    if (this.look && this.lp) return this.toward(this.lp);
    if (this.o.follow && now - ptr.t < 2600) return this.toward(ptr);
    if (now >= this.sacAt) {
      const far = Math.random() < .35;
      this.wander = far ? [rnd(-.85, .85), rnd(-.5, .4)] : [rnd(-.25, .25), rnd(-.12, .2)];
      this.sacAt = now + (far ? rnd(700, 1600) : rnd(1400, 3800));
      if (far && Math.random() < .3) this.blink(now);
    }
    return this.wander;
  }
  toward(p) {
    const r = this.rect; if (!r || !r.height) return [0, 0];
    const R = this.o.room, u = r.height / (R ? ROOM.s : 120), x = r.left + ((R ? ROOM.x : 0) + 60 + this.s.bx.x) * u, y = r.top + ((R ? ROOM.y : 0) + 112 - 55 * this.s.gs.x + this.s.by.x + this.s.dz.x + this.jy) * u;
    const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
    return [dx / d * k, dy / d * k];
  }
  read(now) {
    if (this.look && now >= this.lookTo) { this.look = null; this.lp = null; }
    if (this.look || (this.o.follow && now - ptr.t < 2600)) this.rect = this.el.getBoundingClientRect();
    if (this.look) { const t = this.look; if (t.getBoundingClientRect) { const b = t.getBoundingClientRect(); this.lp = {x:b.left + b.width / 2, y:b.top + b.height / 2}; } else this.lp = t; }
  }
  step(now, dt) {
    const s = this.s;
    while (this.jobs.length && this.jobs[0][0] <= now) this.jobs.shift()[1]();
    if (this.until && now >= this.until) { this.until = 0; this.mood = this.asleep ? 'doze' : this.base; }
    if (this.o.doze && !this.asleep && !this.until && this.mood === 'idle' && now - act > DOZE && now > this.talkTo) this.sleep(now);
    if (this.asleep && now >= this.zAt) { this.fx('z'); this.zAt = now + 2200; }
    if (this.o.fidget && now >= this.fidgetAt) {
      this.fidgetAt = now + rnd(6500, 15000);
      if (!this.until && !this.asleep && !this.air && this.mood === this.base && now > this.talkTo) this.fidget(now);
    }
    if (now >= this.blinkAt) { this.blink(now); this.blinkAt = now + rnd(2200, 5800); }
    if (this.n.ears.length && now >= this.twAt) { this.twitch = {i:Math.random() < .5 ? 0 : 1, t0:now}; this.twAt = now + rnd(3000, 9000); }
    if (this.pend && now >= this.pend.at) this.launch(now);
    this.targets(now);
    const g = this.gaze(now); s.gx.t = g[0]; s.gy.t = g[1];
    for (let h = dt; h > 1e-6;) {
      const d = Math.min(h, 1 / 120); h -= d;
      for (const k in s) { const p = s[k]; p.v += (p.k * (p.t - p.x) - p.d * p.v) * d; p.x += p.v * d; }
      if (this.air) { this.jv += G * d; this.jy += this.jv * d; if (this.jy >= 0) this.land(); }
    }
    let e = 0;
    for (const k in s) { const p = s[k]; e = Math.max(e, Math.abs(p.v), Math.abs(p.t - p.x) * 4); }
    let b = 0;
    if (this.blinks.length) {
      this.blinks = this.blinks.filter(t0 => now - t0 < 230);
      for (const t0 of this.blinks) { const t = now - t0; if (t >= 0) b = Math.max(b, t < 70 ? ease(t / 70) : t < 110 ? 1 : 1 - ease((t - 110) / 120)); }
    }
    this.bk = b;
    this.calm = e < .08 && !this.held && !this.chuteOn && !this.jetOn && !(this.twitch && now - this.twitch.t0 < 260) && now > this.flapTo && !this.blinks.length && !this.air && !this.pend && !this.parts.length && now > this.talkTo && now > this.waveTo && now > this.dizzyTo && !(this.glance && now < this.glance.to);
    this.still = false;
  }
  paint(now, rest) {
    const s = this.s, n = this.n, t = now / 1000;
    /* breathing, slower and deeper asleep */
    const br = rest ? 0 : this.asleep ? .03 * Math.sin(t * 1.45) : .013 * Math.sin(t * 1.9);
    const q = clamp(s.sq.x + br, -.3, .35), sx = 1 + .55 * q, sy = 1 - q;
    const fl = this.flip ? -360 * ease(clamp((now - this.flip.t0) / this.flip.dur, 0, 1)) : 0;
    const x = s.bx.x, y = s.by.x + s.dz.x;
    const sw = Math.abs(s.sw.x) > .05 ? ` rotate(${r2(s.sw.x)} ${r2(this.piv[0])} ${r2(this.piv[1])})` : '';
    const tl = Math.abs(s.tl.x) > .05 ? ` rotate(${r2(s.tl.x)} 60 ${s.ck.x > .3 ? -30 : 64})` : '';   // under a parachute it swings from the canopy
    const gs = Math.max(.3, s.gs.x), size = Math.abs(gs - 1) > .002 ? ` translate(60 112) scale(${r3(gs)}) translate(-60 -112)` : '';
    put(n.all, 'transform', `translate(${r2(x)} ${r2(y + this.jy)})${sw}${tl}${size}`);
    put(n.bod, 'transform', `${fl ? `rotate(${r2(fl)} 60 64) ` : ''}rotate(${r2(s.ln.x)} 60 104) translate(60 110) scale(${r3(sx)} ${r3(sy)}) translate(-60 -110)`);
    const up = clamp(-this.jy / 70, 0, 1);
    put(n.shadow, 'transform', `translate(${r2(x + 60)} ${r2(y + 113)}) scale(${r3((1 - .5 * up) * sx * gs)} 1) translate(-60 -113)`);
    put(n.shadow, 'opacity', this.lift ? 0 : r2(1 - .65 * up));
    put(n.arms[0], 'transform', `rotate(${r2(s.aL.x)} 25 66)`);
    put(n.arms[1], 'transform', `rotate(${r2(s.aR.x)} 95 66)`);
    /* the tuft sways; ears flop with it and twitch now and then; horns barely move; tails swish (faster when happy); wings breathe, and flap in flight */
    const ts = this.st.top, grown = (px, py) => ts !== 1 ? ` translate(${px} ${py}) scale(${ts}) translate(${-px} ${-py})` : '';
    if (this.pet === 'pip') put(n.tuft, 'transform', `rotate(${r2(s.tu.x + (rest ? 0 : 4 * Math.sin(t * 1.9 + 1)))} 60 18)${grown(60, 18)}`);
    else put(n.tuft, 'transform', `rotate(${r2(s.tu.x * (n.ears.length ? .12 : .15))} 60 26)${grown(60, 26)}`);
    n.ears.forEach((e, i) => {
      const tw = this.twitch && this.twitch.i === i ? Math.sin(Math.PI * clamp((now - this.twitch.t0) / 240, 0, 1)) * 16 : 0;
      put(e, 'transform', `rotate(${r2((i ? -1 : 1) * (s.tu.x * .3 - tw))} ${e._px} ${e._py})`);
    });
    const glad = ['happy', 'cheer', 'love', 'giggle'].includes(this.mood);
    for (const e of n.tails) {
      const a = rest ? 0 : e._amp * (glad ? 1.6 : 1) * Math.sin(t * (glad ? 7 : 1.7)) + s.tu.x * .25;
      put(e, 'transform', `rotate(${r2(a)} ${e._px} ${e._py})${grown(e._px, e._py)}`);
    }
    const flap = now < this.flapTo || this.air;
    n.wings.forEach((e, i) => {
      const f = rest ? 1 : flap ? .4 + .6 * Math.abs(Math.sin(now / 55)) : this.jetOn ? .72 : 1 + .06 * Math.sin(t * 2.3 + i);
      put(e, 'transform', `translate(${e._px} ${e._py}) scale(${r3(f * ts)} ${r3(ts)}) translate(${-e._px} ${-e._py})`);
    });
    /* the parachute pops open from a bundle and breathes as it falls; the jetpack swings into place, its flames flicker */
    const ck = clamp(s.ck.x, 0, 1.3), jk = clamp(s.jk.x, 0, 1.2), th = clamp(s.th.x, 0, 1.3);
    put(n.chute, 'display', ck > .02 || this.chuteOn ? 'inline' : 'none');
    if (ck > .02 || this.chuteOn) {
      const b = rest ? 1 : 1 + .035 * Math.sin(t * 5.5);
      put(n.chute, 'transform', `translate(60 50) scale(${r3(Math.max(.02, ck))} ${r3(Math.max(.02, ck * b))}) translate(-60 -50)`);
      put(n.chute, 'opacity', r2(clamp(ck * 2.5, 0, 1)));
    }
    put(n.jet, 'display', jk > .02 || this.jetOn ? 'inline' : 'none');
    if (jk > .02 || this.jetOn) {
      put(n.jet, 'transform', `translate(60 70) scale(${r3(Math.max(.02, jk))}) translate(-60 -70)`);
      put(n.jet, 'opacity', r2(clamp(jk * 2, 0, 1)));
      for (const e of n.flames) {
        const f = th < .02 ? 0 : th * (rest ? 1 : .75 + .5 * Math.random());
        put(e, 'display', f ? 'inline' : 'none');
        if (f) put(e, 'transform', `translate(${e._px} 92) scale(${r3(.8 + .25 * th)} ${r3(f)}) translate(${-e._px} -92)`);
      }
    }
    /* the face slides a little towards where Pip is looking, so the head seems to turn */
    const gx = clamp(s.gx.x, -1.2, 1.2), gy = clamp(s.gy.x, -1.2, 1.2);
    put(n.face, 'transform', `translate(${r2(gx * 2.4)} ${r2(gy * 1.8 + s.nod.x)})`);
    /* eyes: U and L are the upper and lower halves; a happy squint pushes the lower lid up until the eye is a ^;
       a blink brings both lids to a line just below the middle (c), so a shut eye is a gentle curve */
    const op = Math.max(.12, s.o.x), sq = clamp(s.s.x, 0, 1), b = Math.max(this.bk, clamp(s.cl.x, 0, 1)), es = this.st.es;
    const U0 = 11 * op * es, U = U0 * (1 - .5 * sq), L = 11 * es + (-.5 * U0 - 11 * es) * sq, c = L > 0 ? .35 * L : L;
    const hu = U + (-c - U) * b, hl = L + (c - L) * b, w = (9.2 + 3.5 * Math.max(0, op - 1)) * es;
    const lid = r2(Math.max(clamp((.45 - (hu + hl) / 22) / .3, 0, 1), clamp((.8 - hu / 11) / .4, 0, 1) * .85));
    for (let i = 0; i < 2; i++) {
      const cx = i ? 74 : 46, d = eye(cx, 57, w, hu, hl);
      put(n.whites[i], 'd', d); put(n.clips[i], 'd', d);
      put(n.lids[i], 'd', lidLine(cx, 57, w, hu)); put(n.lids[i], 'opacity', lid);
      put(n.eyes[i], 'transform', `translate(${r2(cx + gx * 2.9)} ${r2(58.2 + gy * 3.4)}) scale(${r3(s.pu.x * es)})`);
      const side = i ? 1 : -1, raise = i ? s.bR.x : s.bL.x, y0 = 40.5 - 3.4 * raise - 3.5 * Math.max(0, op - 1) - (es - 1) * 12, yi = y0 - 2.8 * s.bt.x, yo = y0 + 1.2 * s.bt.x;
      put(n.brows[i], 'd', `M${r2(60 + side * 21)} ${r2(yo)}Q${r2(60 + side * 13.5)} ${r2(Math.min(yi, yo) - 2.4)} ${r2(60 + side * 6.5)} ${r2(yi)}`);
    }
    /* mouth: the corners rise with a smile; opening drops the lower lip; round pulls it into an O */
    const sm = s.sm.x, mo = clamp(s.mo.x, 0, 1.1), rd = clamp(s.rd.x, 0, 1), wd = s.wd.x;
    const mw = lerp(7 + 3 * wd + 2.5 * mo, 4.6 + 1.5 * mo, rd), yc = 76 - 3 * sm * (1 - rd);
    const yu = yc + 5.5 * sm * (1 - .55 * mo) * (1 - rd) - 7.5 * rd * mo, yl = yu + 18 * mo, md = mouth(mw, yc, yu, yl, lerp(.42, 1, rd));
    put(n.mouth, 'd', md); put(n.mclip, 'd', md);
    put(n.tongue, 'transform', `translate(60 ${r2(.25 * yc + .75 * yl - 1.2)}) scale(${r3(mw / 9)} 1)`);
    put(n.tongue, 'opacity', r2(clamp((mo - .2) * 4, 0, 1) * (1 - rd)));
    const bl = r2(clamp(s.bl.x, 0, 1) * .8), ch = `translate(0 ${r2(-2 * sq)})`;
    for (const e of n.cheeks) { put(e, 'opacity', bl); put(e, 'transform', ch); }
    if (this.parts.length) this.parts = this.parts.filter(p => {
      const k = (now - p.t0) / p.life;
      if (k >= 1) { p.g.remove(); return false; }
      if (k >= 0) { const [tr, o] = p.f(k); p.g.setAttribute('transform', tr); p.g.setAttribute('opacity', r2(clamp(o, 0, 1))); }
      return true;
    });
  }
  /* reduced motion: straight to the pose, no breathing, no jumps */
  settle() {
    const now = performance.now(), s = this.s;
    this.jy = this.jv = 0; this.air = false; this.pend = this.flip = this.glance = null; this.blinks.length = 0; this.bk = 0; this.talkTo = 0; this.tilt = 0;
    for (const p of this.parts) p.g.remove();
    this.parts.length = 0; this.jobs.length = 0;
    if (this.until && now >= this.until) { this.until = 0; this.mood = this.asleep ? 'doze' : this.base; }
    this.targets(now);
    const g = MOODS[this.mood].g || [0, 0]; s.gx.t = g[0]; s.gy.t = g[1];
    for (const k in s) { s[k].x = s[k].t; s[k].v = 0; }
    this.paint(now, true); this.still = true;
    if (this.until) setTimeout(() => this.touch(), this.until - now + 20);   // back to the usual mood when the feeling ends
  }
  /* little effects around Pip, drawn in Pip units and moved each frame */
  fx(kind) {
    if (reduced() || !this.vis) return;
    const add = (html, life, f, delay = 0) => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pip-p pip-' + kind); g.setAttribute('opacity', '0'); g.innerHTML = html;
      this.n.fx.append(g); this.parts.push({g, t0:performance.now() + delay, life, f});
    };
    if (kind === 'sparkle') for (let i = 0; i < 4; i++) {
      const a = (-160 + i * 47 + rnd(-10, 10)) * Math.PI / 180, r = rnd(52, 62), x = 60 + Math.cos(a) * r, y = 58 + Math.sin(a) * r * .92, sc = rnd(.75, 1.15);
      add(`<path d="${STAR}"/>`, 700, k => [`translate(${r2(x)} ${r2(y - 6 * k)}) rotate(${r2(100 * k)}) scale(${r3(sc * 1.15 * Math.sin(Math.PI * k))})`, 1], i * 70);
    }
    else if (kind === 'heart') for (let i = 0; i < 3; i++) {
      const x = 60 + (i - 1) * 16 + rnd(-4, 4), w = rnd(.6, 1.2) * (i % 2 ? 1 : -1);
      add(`<path d="${HEART}"/>`, 1300, k => [`translate(${r2(x + 5 * w * Math.sin(k * 7))} ${r2(14 - 36 * k)}) scale(${r3(Math.min(1, k * 6) * (1 - .35 * k))})`, fade(k, .08, .7)], i * 200);
    }
    else if (kind === 'sweat') add(`<path d="${DROP}"/>`, 1200, k => [`translate(${r2(97 + 2 * k)} ${r2(30 + 16 * ease(k))}) scale(${r3(Math.min(1, k * 7))})`, fade(k, .05, .75)]);
    else if (kind === 'bang' || kind === 'ask') add(kind === 'bang' ? BANG : '<text>?</text>', 1100, k => [`translate(97 15) rotate(${r2(12 * (1 - Math.min(1, k * 4)))}) scale(${r3(pop(k))})`, fade(k, .02, .8)]);
    else if (kind === 'z') add('<text>z</text>', 2400, k => [`translate(${r2(86 + 14 * k)} ${r2(32 - 28 * k)}) scale(${r3(.55 + .7 * k)})`, fade(k, .2, .6)]);
    else if (kind === 'stars') for (let i = 0; i < 3; i++) add(`<path d="${STAR}"/>`, 2300, k => { const a = k * 15 + i * 2.094; return [`translate(${r2(60 + 30 * Math.cos(a))} ${r2(12 + 8 * Math.sin(a))}) scale(.6)`, fade(k, .08, .85)]; });
    this.touch();
  }
}

/* o: {mood, y (how far down Pip sits, see place), follow (the eyes follow the pointer; default yes),
       doze (may nod off), fidget (glances, tilts and the like now and then; default yes), fidgets (which ones),
       wear (an outfit from OUTFITS), species (a key of PETS; default pip), stage (an index into STAGES; default grown-up)} */
export function makePip(o) { listen(); return new Rig(o); }
/* a still drawing of a buddy, as SVG markup: for pictures in a menu */
export function portrait(o = {}) {
  const r = new Rig({...o, follow:false, fidget:false}), now = performance.now(), s = r.s;
  r.targets(now);
  for (const k in s) { s[k].x = s[k].t; s[k].v = 0; }
  const g = MOODS[r.mood].g || [0, 0]; s.gx.x = g[0]; s.gy.x = g[1];
  r.paint(now, true);
  const html = r.el.outerHTML; r.destroy(); return html;
}

/* fills each empty [data-pip="mood"] slot in root with a Pip; data-fidgets="hop,glance" picks what it does now and then */
export function mountPips(root) {
  for (const r of [...rigs]) if (r.o.slot && !r.el.isConnected) r.destroy();
  root.querySelectorAll('[data-pip]').forEach(sl => {
    if (sl.querySelector('.pip')) return;
    const r = makePip({mood:sl.dataset.pip, slot:true, room:true, wear:sl.dataset.wear, fidgets:sl.dataset.fidgets ? sl.dataset.fidgets.split(',') : undefined});
    sl.append(r.el); sl._rig = r;
  });
}
