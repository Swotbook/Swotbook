/* Going somewhere on foot. plan() works out a whole trip before the first step: how fast to go, which way to face, and when
   and where each foot comes down. A foot that's down stays exactly where it is while the body passes over it, so nothing
   slides. A little way is a few steps; a longer one is a trot, with a moment in the air between steps. It gets going, slows
   down again and ends with its feet side by side, facing you. at() is how it looks at one moment of the trip, and leap()
   and air() do the same for a jump up onto something.
   Lengths are in pip units for a full-size pet (js/pip.js scales them), so a small pet takes shorter, quicker steps. Plus x
   is to the right, plus y up, plus z towards you; angles are in degrees. */
const {min, max, abs, sqrt, exp, pow, floor, cos, sin, PI} = Math, RAD = PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const S = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), area = u => u * u * u - u * u * u * u / 2;      // a smooth 0 to 1, and the area under it so far
const TOP = 320;                                          // as fast as it goes, in units a second

/* steps a second at speed v */
const rate = v => 3.7 + 1.2 * (1 - exp(-v / 130));
/* the share of a stride (two steps) that a foot is on the ground: most of it at a walk, under half at a trot. The body can't
   get further past a planted foot than its legs reach */
function duty(v, reach) { const L = v / rate(v), a = 1.24 * L; return L < .5 ? .62 : min(.62, a / pow(1 + pow(a / reach, 4), .25) / (2 * L)); }

/* D: how far (minus is to the left). o: {quick: how brisk this pet's steps are, leg: how long its legs are (1 grown up),
   wide: how far apart its feet stand, yaw: how it's turned now, stay: don't turn back at the end, v: how fast it's already
   going (a trip that only stops), phase and feet: where it is in its stride, and where its feet are} */
export function plan(D, o = {}) {
  const dir = D < 0 ? -1 : 1, brake = o.v > 0, wide = o.wide || 11.5, reach = 26 * (.5 + .5 * (o.leg || 1)), q = o.quick || 1;
  /* speed: up smoothly, along, and smoothly down again */
  let far = abs(D), v = brake ? o.v : clamp(28 + 7.4 * sqrt(far), 40, TOP);
  const up = v => brake ? 0 : .3 + v / 480, down = v => brake ? .22 + v / 640 : .42 + v / 330;
  if (brake) far = v * down(v) / 2; else while (v * (up(v) + down(v)) / 2 > far && v > 1) v *= .98;
  const a = up(v), c = down(v), b = max(0, (far - v * (a + c) / 2) / v), wait = brake ? 0 : .16, end = wait + a + b + c;
  const X = t => { t -= wait; if (t <= 0) return 0; if (t < a) return v * a * area(t / a); t -= a; if (t < b) return v * (a / 2 + t); t -= b; return t < c ? v * (a / 2 + b) + v * c * (t / c - area(t / c)) : far; };
  const V = t => { t -= wait; if (t < 0) return brake ? v : 0; if (t < a) return v * S(t / a); t -= a + b; return t < 0 ? v : t < c ? v * (1 - S(t / c)) : 0; };
  /* turning to face the way it's going (hardly at all for a step or two to the side), and back again at the end */
  const Y = brake ? abs(o.yaw || 0) : o.stay ? 68 : lerp(14, 68, S((far - 12) / 60)), y0 = (o.yaw || 0) * dir, back = max(brake ? .06 : .34, end - .3), still = o.stay ? end : back + .62;
  const yaw = t => { const on = brake ? y0 : lerp(y0, Y, S(t / .44)); return o.stay ? on : on * (1 - S((t - back) / .56)); };
  /* how far through its steps it is, 120 times a second: a whole number is a foot coming down */
  const N = Math.ceil((still + 1.2) * 120), P = new Float32Array(N + 1); P[0] = o.phase || 0;
  for (let i = 1; i <= N; i++) P[i] = P[i - 1] + rate(V((i - .5) / 120)) * q / 120;
  const phase = t => { const f = clamp(t * 120, 0, N), i = min(N - 1, floor(f)); return P[i] + (P[i + 1] - P[i]) * (f - i); };
  const when = p => { let lo = 0, hi = N; if (P[N] <= p) return N / 120 + (p - P[N]) / 3.7; while (hi - lo > 1) { const m = lo + hi >> 1; if (P[m] < p) lo = m; else hi = m; } return (lo + (p - P[lo]) / (P[hi] - P[lo] || 1)) / 120; };
  /* the feet: 0 is the one on the left as you look at it. The one on the side it's off to goes first */
  const lead = dir > 0 ? 1 : 0, spot = t => { const w = min(1, V(t) / 60), h = wide - 3.4 * w, r = yaw(t) * dir * RAD; return s => ({x:cos(r) * s * h, z:-sin(r) * s * h, yaw:dir * lerp(abs(yaw(t)), max(abs(yaw(t)), 82), .6 * w)}); };
  const feet = [0, 1].map(i => [{from:-1, on:-1, ...(o.feet?.[i] || spot(-1)(i ? 1 : -1))}]);
  for (let n = floor(P[0]) + 1, last = 0; n < 400 && last < 2; n++) {
    const i = n % 2 ? lead : 1 - lead, F = feet[i], was = F[F.length - 1], on = when(n), x0 = X(on);
    let off = when(n + 2 * duty(V(on), reach)); while (X(off) - x0 > reach * 1.04) off -= 1 / 240;                // (speeding up, its legs run out sooner)
    const at = spot((on + off) / 2)(i ? 1 : -1), done = on > still, from = was.off ?? max(0, when(n - 2 + 2 * duty(V(on - .1), reach)));
    let x = dir * (x0 + X(off)) / 2 + at.x; last = done ? last + 1 : 0;
    if (was.k) { const m = S(on / .22); x = lerp(was.to.x, x, m); at.z = lerp(was.to.z, at.z, m); at.yaw = lerp(was.to.yaw, at.yaw, m); }      // (nearly down already: it lands where it was going to)
    if (!was.k && abs(x - was.x) + abs(at.z - was.z) < (done ? .3 : 1.6) && abs(at.yaw - was.yaw) < (done ? 2 : 7)) { was.off = off; continue; }       // it's there already
    F.push({from:was.k ? 0 : from, on, off, x, z:at.z, yaw:at.yaw});
  }
  const T = max(still, ...feet.map(F => F[F.length - 1].on)) + .02;
  return {dir, far, v, end, T, X, V, yaw, phase, reach, lead, feet, turn:Y, back, W:{feet:[{}, {}]}};
}

/* the trip t seconds in */
export function at(p, t) {
  const W = p.W, v = p.V(t), g = clamp((p.V(t + .02) - p.V(t - .02)) / .04, -600, 600), f = p.phase(t), d = duty(v, p.reach), w = S(v / 34), r = S((v - 80) / 150), beat = cos(2 * PI * (f - d)), side = p.lead ? -1 : 1;
  W.t = t; W.x = p.dir * p.X(t); W.v = p.dir * v; W.a = p.dir * g; W.w = w; W.run = r; W.yaw = p.dir * p.yaw(t);
  /* at a walk the body is highest over the planted foot; at a trot it dips there, and is highest in the air */
  W.up = w * (1.1 + 2.3 * r) + w * lerp(1.15, -3.4, r) * beat;
  W.lean = 2.5 * w + 8 * r + clamp(g * .018, -6, 7); W.beat = beat; W.sq = (.012 * w + .028 * r) * beat;
  /* over whichever foot is down (even steps are the other foot from the one that led off) */
  W.roll = side * w * cos(PI * (f - d)); W.twist = -side * w * cos(PI * f); W.swing = side * w * cos(PI * f); W.nod = w * cos(2 * PI * (f - d) - 1);
  for (const i of [0, 1]) foot(p, i, t, W.feet[i], W.x, v, r);
  return W;
}
/* a foot: planted, its heel coming up as the body leaves it behind; or on its way to its next spot, toes trailing and then up */
function foot(p, i, t, o, X, v, r) {
  const F = p.feet[i]; let n = F.length - 1; while (n && F[n].from > t) n--;
  const s = F[n], was = F[n - 1], next = F[n + 1], m = min(1, v / 50), toe = 24 * m, heel = -7 * m; let pitch = 0, x = s.x, z = s.z, y = 0, yaw = s.yaw;
  if (t >= s.on) { const k = next ? (t - s.on) / max(.05, next.from - s.on) : 0; pitch = !n ? lerp(s.p || 0, next ? toe : 0, S(t / max(.12, next?.from || 0))) : k < .2 ? lerp(heel, 0, S(k / .2)) : toe * S((k - .5) / .5); o.down = true; }
  else {
    const k = clamp((t - s.from) / (s.on - s.from), 0, 1), e = was.k ? k * (2 - k) : S(k), kick = toe + (10 + 20 * r) * m;
    x = lerp(was.x, s.x, e); z = lerp(was.z, s.z, e); yaw = lerp(was.yaw, s.yaw, S(k * 1.2));
    y = lerp(2.6, 6.5, r) * sin(PI * pow(k, .82)) * (.55 + .45 * m) * (was.k ? .4 : 1) + (was.y || 0) * (1 - e); pitch = was.k ? k < .8 ? lerp(was.p, heel * 1.6, S(k / .8)) : lerp(heel * 1.6, heel, S((k - .8) / .2)) : k < .28 ? lerp(toe, kick, S(k / .28)) : k < .8 ? lerp(kick, heel * 1.6, S((k - .28) / .52)) : lerp(heel * 1.6, heel, S((k - .8) / .2)); o.down = false;
  }
  o.x = x - X; o.z = z; o.y = y; o.pitch = pitch; o.yaw = yaw; o.n = n; o.to = s;
  return o;
}
/* where the feet are now, for a new plan to carry on from (after a change of mind) */
export function feetAt(p, t) { const W = at(p, t); return W.feet.map(f => ({x:f.x, y:f.y, z:f.z, yaw:f.yaw, p:f.pitch, k:!f.down, to:{x:f.to.x - W.x, z:f.to.z, yaw:f.to.yaw}})); }

/* a jump onto something dx across and dy up, after a crouch */
const G = 1500;
export function leap(dx, dy) { const top = max(dy, 0) + 20 + abs(dx) * .06, vy = sqrt(2 * G * top), air = (vy + sqrt(2 * G * (top - dy))) / G; return {dx, dy, vy, air, crouch:.24, T:.24 + air}; }
export function aloft(p, t) { t = clamp(t - p.crouch, 0, p.air); return {x:p.dx * t / p.air, y:p.vy * t - G * t * t / 2, v:G * t - p.vy, k:t / p.air}; }
