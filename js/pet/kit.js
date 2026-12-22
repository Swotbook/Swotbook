/* Things the pets put on: outfits won by levelling up, the parachute, the jetpack and a book to read. Each is made the
   first time it's needed, to fit a head of about the same size on every pet. */
import { egg, limb, box, ring, both, blend, smin, smax, meshOf, skyOf, now as run, smooth, mix, clamp } from './shape.js';
import { B, solid, lin, point } from './puppet.js';
const {sin, cos, abs, hypot, PI, min, max, atan2} = Math;
export const CLOTHES = {
  cap:{name:'Graduation cap', lv:2, at:'hat', tuft:false},
  specs:{name:'Swot specs', lv:3, at:'specs', tuft:true},
  phones:{name:'Headphones', lv:4, at:'hat', tuft:true},
  bow:{name:'Bow tie', lv:5, at:'low', tuft:true},
  beanie:{name:'Woolly hat', lv:6, at:'hat', tuft:false},
  crown:{name:'Crown', lv:8, at:'hat', tuft:false},
};
const flat = p => new Float32Array(p.flatMap(lin)), made = {};
/* a thing made of parts, each with its own colour: [{d, k, c}], c = [light, deep, extra] weights */
function* thing(parts, lo, hi, h, b, pal, mat, sym = true, shade) {
  const sd = blend(parts), M = yield* meshOf(sd, lo, hi, h, sym), A = yield* skyOf(sd, M, 7);
  return {m:solid(M, b, (i, x, y, z) => { let j = 0, e = 1e9; parts.forEach((p, n) => { const d = p.d(x, y, z); if (d < e) { e = d; j = n; } }); const c = parts[j].c || [0, 0, 0], s = shade ? shade(x, y, z, j) : 0; return [c[0], c[1] + s, c[2], A[i]]; }), palFlat:flat(pal), mat};
}
const MAKE = {
  *cap() {
    const t = [-9, 0, 0], up = f => (x, y, z) => { const c = cos(.13), s = sin(.13); return f(c * x + s * (y - 88), 88 - s * x + c * (y - 88), z); };       // worn at a slight tilt
    return [yield* thing([
      {d:up((x, y, z) => max(egg([0, 84, -2], [21, 14, 20])(x, y, z), 85 - y)), k:0}, {d:up(box([0, 99, -2], [21, 1.5, 21], 1, [0, 38, 0])), k:1.6}, {d:up(egg([0, 100.8, -2], [2.6, 1.5, 2.6])), k:0, c:[0, 0, 1]},
      {d:up(limb([0, 100.8, -2], .75, [23.5, 100.6, 5], .75)), k:0, c:[0, 0, 1]}, {d:up(limb([23.5, 100.4, 5], .75, [24.6, 90, 5.5], .75)), k:0, c:[0, 0, 1]}, {d:up(limb([24.6, 91, 5.5], 1.5, [24.9, 82.5, 5.6], 2.5)), k:0, c:[0, 0, 1]},
    ], [-32, 80, -34], [34, 108, 32], 1.15, B.head, ['#28324f', '#4d5a80', '#161c30', '#f0b93a'], [.25, .05, .35, 0], false)];
  },
  *specs(m) {
    const [x, y, z] = m.eye.at, f = m.specs || 7.4, tilt = [-3, 13, 0], R = 11.2;
    return [yield* thing([{d:both(ring([x, y, z + f], R, 1.15, tilt)), k:0}, {d:limb([-3, y + 2.4, z + f + 2.6], 1, [3, y + 2.4, z + f + 2.6], 1), k:1.2}, {d:both(limb([x + 10.6, y + 2, z + f - 2.6], 1, [32, y + 4, -2], .9)), k:1}], [-36, y - 15, -6], [36, y + 15, 34], .95, B.head, ['#2b2f45', '#5d668c', '#171a2a', '#fff'], [.75, .05, .1, 0]),
      ...[-1, 1].map(s => ({m:lens(s * x, y, z + f + .2, R - .6, 13 * s), palFlat:flat(['#dff0ff', '#fff', '#fff', '#fff']), mat:[1.4, 0, 0, 0], alpha:.17}))];
  },
  *phones() { return [yield* thing([
    {d:(x, y, z) => smax(ring([0, 63, -2], 35, 2.5, [0, 0, 0], 1)(x, y, z), 62 - y, 2), k:0}, {d:(x, y, z) => { const r = hypot(x, y - 63), q = hypot(r - 33.6, max(0, abs(z + 2) - 3.4)) - 1.9; return smax(q, 84 - y, 3); }, k:.5, c:[0, 1, 0]},
    {d:both(egg([35, 61, -2], [5.4, 11, 10.5])), k:0}, {d:both(egg([31.6, 61, -2], [4, 10, 9.4])), k:0, c:[0, 1, 0]}, {d:both(egg([39.4, 61, -2], [1.8, 6, 5.7])), k:0, c:[1, 0, 0]},
  ], [-45, 46, -17], [45, 104, 13], 1.3, B.head, ['#ec5f55', '#fff1e4', '#2b2f45', '#fff'], [.5, .1, .12, 0])]; },
  *bow(m) {
    const [y, z] = m.neck; return [yield* thing([
      {d:both((x, Y, Z) => { const u = clamp((x - 1) / 11, 0, 1), h = 2.4 + 4 * u, e = hypot(max(0, abs(Y - y) - h + 1.4), max(0, abs(Z - z + 2.2 * u) - 1.1 - .8 * sin(PI * u)), max(0, x - 11.6, 1 - x)) - 1.4; return e; }), k:0},
      {d:egg([0, y, z + 1], [2.7, 3.1, 2.7]), k:0, c:[.35, 0, 0]}], [-16, y - 11, z - 8], [16, y + 11, z + 7], .8, B.body, ['#d8434b', '#f58a86', '#7d1722', '#fff'], [.22, .1, .5, 0], true, (x, Y) => abs(x) > 2.4 ? .5 * smooth(.5, 0, abs(abs(Y - y) - abs(x) * .2)) * smooth(11, 4, abs(x)) : 0)];
  },
  *beanie() {
    const dome = (x, y, z) => { const a = atan2(z + 2, x), rib = .35 * sin(a * 30), d = egg([0, 73, -2], [31.5, 26.5, 28.5])(x, y, z) - rib; return smax(d, 83 - y, 2); };
    const band = (x, y, z) => { const a = atan2((z + 2) * 1.1, x), R = 28.6 + .55 * sin(a * 36), q = hypot(x, (z + 2) * 1.1) - R; return hypot(max(0, abs(q) - .8), max(0, abs(y - 82.6 + z * .06) - 3.4)) - 1.9; };
    return [yield* thing([{d:dome, k:0}, {d:band, k:0, c:[1, 0, 0]}], [-36, 74, -36], [36, 104, 33], 1.25, B.head, ['#3d74c9', '#f6f1e4', '#24488a', '#fff'], [.03, .05, .6, 0]), {...puff(0, 103.5, -2, 7.2), pal:0}];
  },
  *crown() {
    const R = 17.5, wall = (x, y, z) => { const a = atan2(z + 1, x), t = abs(((a / (2 * PI) * 7 + 7) % 1) - .5) * 2, top = 93.5 + 8.2 * Math.pow(t, 1.25) - .02 * z, r = hypot(x, z + 1), lean = (y - 88) * .16; return max(abs(r - R - lean) - 1.05, 85.6 - y, y - top) * .8; };
    const tips = [], gems = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI, r = R + 2.6; tips.push({d:egg([r * cos(a), 103, r * sin(a) - 1], [2, 2, 2]), k:0, c:[.6, 0, 0]}); const g = (i + .5) / 7 * 2 * PI; gems.push({d:egg([(R + 1) * cos(g), 89.4, (R + 1) * sin(g) - 1], [1.7, 1.9, 1.7]), k:0, c:[0, 0, 1]}); }
    return [yield* thing([{d:wall, k:0}, {d:(x, y, z) => hypot(hypot(x, z + 1) - R, y - 86) - 1.7, k:.8, c:[.3, 0, 0]}, ...tips, ...gems], [-26, 82, -26], [26, 107, 24], 1.05, B.head, ['#e8a82a', '#ffe39a', '#9a5f10', '#e2434f'], [1.1, .05, .25, 0], false)];
  },
  *jet() {
    const T = [{d:both(limb([20, 25, -20], 7.6, [20, 45, -20], 7.6)), k:0}, {d:both(limb([20, 47, -20], 7.4, [20, 56, -20], 2.2)), k:.6, c:[0, 0, 1]}, {d:both((x, y, z) => max(abs(hypot(x - 20, z + 20) - 7.4) - .9, abs(y - 35) - 2.4)), k:0, c:[0, 0, 1]},
      {d:both(limb([20, 20, -20], 4.2, [20, 14.5, -20], 6)), k:.5, c:[0, 1, 0]}, {d:box([0, 35, -19], [14, 9, 3.4], 2), k:2, c:[0, .6, 0]},
      {d:both(limb([13, 45, -9], 1.7, [13.2, 44.5, 9], 1.7)), k:0, c:[0, 1, 0]}, {d:both(limb([13.2, 44.5, 9], 1.7, [13.6, 34, 18.6], 1.7)), k:1, c:[0, 1, 0]}, {d:both(limb([13.6, 34, 18.6], 1.7, [17.5, 22, 15], 1.7)), k:1, c:[0, 1, 0]}];
    return [yield* thing(T, [-31, 7, -31], [31, 61, 24], 1.35, B.body, ['#e9edf3', '#ffffff', '#38415a', '#ec5548'], [.8, 0, .1, 0])];
  },
  *flame() {
    const P = [], N = [], I = [], C = [], nu = 12, nv = 12; for (const s of [-1, 1]) { const b = P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const t = i / nu, a = j / nv * 2 * PI, r = 5.6 * Math.pow(1 - t, .7) * (1 + .5 * sin(PI * min(1, t * 1.6))) * (1 - .1 * t); P.push(s * 20 + r * cos(a), 14 - 34 * t, -20 + r * sin(a)); N.push(cos(a), 0, sin(a)); C.push(t); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = b + i * (nv + 1) + j; I.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1); } }
    return [{m:solid({P:new Float32Array(P), N:new Float32Array(N), I:new Uint16Array(I)}, B.body, i => [C[i], 0, 0, 1]), palFlat:flat(['#ff8a1c', '#fff0ae', '#e8361c', '#fff']), glow:1}];
  },
  *chute() {
    /* ten panels, each a little puffed out, with a scalloped edge */
    const P = [], N = [], I = [], C = [], nu = 14, nv = 80, G = 10, at = (u, a) => { const q = abs(sin(a * G / 2)), b = 1 + .055 * q * smooth(.1, .8, u), r = Math.pow(sin(u * PI / 2 * .98), .92); return [53 * r * cos(a) * b, 132 + 41 * Math.pow(cos(u * PI / 2 * .98), .85) + 5 * q * smooth(.75, 1, u) * .9, 42 * r * sin(a) * b]; };
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = max(.001, i / nu), a = j / nv * 2 * PI, p = at(u, a), e = .004, x = at(min(1, u + e), a), y = at(max(0, u - e), a), w = at(u, a + e), v = at(u, a - e), s = [x[0] - y[0], x[1] - y[1], x[2] - y[2]], t = [w[0] - v[0], w[1] - v[1], w[2] - v[2]];
      let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = hypot(...n) || 1; n = n.map(c => c / l); if (n[1] < 0 && u < .8) n = n.map(c => -c); if (n[0] * p[0] + n[2] * p[2] < 0 && u >= .8) n = n.map(c => -c);
      P.push(...p); N.push(...n); C.push(Math.floor(a / (2 * PI) * G + 1e-6) % 2, sin(a * G / 2));
    }
    /* each panel keeps its own colour right up to the seam */
    const row = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * row + j; I.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); }
    return [{m:solid({P:new Float32Array(P), N:new Float32Array(N), I:new Uint16Array(I)}, B.root, i => [smooth(-.12, .12, sin((i % row) / nv * 2 * PI * G / 2 + 1e-3)), .35 * smooth(.25, 0, abs(C[2 * i + 1])), 0, 1]), palFlat:flat(['#ee5a4a', '#fff5e2', '#a8322a', '#fff']), mat:[.1, .55, .2, 0]}];
  },
  *book() {
    const page = s => box([s * 9.4, 27, 37], [9.4, 10.6, .9], .5, [-28, s * 17, 0]), cov = s => box([s * 9.6, 27, 38.4], [10, 11.4, .8], .5, [-28, s * 17, 0]);
    return [yield* thing([{d:cov(-1), k:0}, {d:cov(1), k:0}, {d:page(-1), k:0, c:[1, 0, 0]}, {d:page(1), k:0, c:[1, 0, 0]}, {d:box([9.8, 30, 40], [5.4, 3, .5], .3, [-28, 17, 0]), k:0, c:[1, 0, 0]}], [-23, 11, 26], [23, 43, 50], 1, B.body, ['#24407e', '#fbf7ea', '#152750', '#fff'], [.2, 0, .2, 0], false)];
  },
};
function lens(x, y, z, r, turn) {
  const P = [], N = [], I = [], n = 28, q = turn * PI / 180; P.push(x, y, z + .6); N.push(sin(q), .1, cos(q));
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, u = r * cos(a), v = r * sin(a); P.push(x + u * cos(q), y + v, z - u * sin(q)); const nx = .5 * cos(a), ny = .5 * sin(a), l = hypot(nx, ny, 1); N.push(nx / l, ny / l, 1 / l); I.push(0, i + 1, (i + 1) % n + 1); }
  return solid({P:new Float32Array(P), N:new Float32Array(N), I:new Uint16Array(I)}, B.head, () => [0, 0, 0, 1]);
}
/* a fluffy ball */
function puff(x, y, z, r) {
  const d = egg([x, y, z], [r, r, r]), M = run(meshOf(d, [x - r - 3, y - r - 3, z - r - 3], [x + r + 3, y + r + 3, z + r + 3], 1.5, false));
  const m = solid(M, B.head, () => [0, 0, 0, 1]); for (let i = 3; i < m.B.length; i += 4) m.B[i] = 255; return {m, furry:3.4, palFlat:flat(['#f6f1e4', '#fff', '#d9d0bb', '#fff']), mat:[0, 0, 0, 0]};
}
/* the specs and the bow tie are cut to fit each pet; the rest are one size */
const key = (k, m) => k + (k === 'specs' || k === 'bow' ? m.name : ''), get = (k, m) => made[key(k, m)] ||= run(MAKE[k](m));
/* made ahead of time, a slice at a time, so nothing has to stop while it's sewn (a parachute that opens mustn't) */
export const sewn = (k, m) => !!made[key(k, m)];
export function* sew(k, m) { if (!sewn(k, m)) { const t = yield* MAKE[k](m); made[key(k, m)] ||= t; } return made[key(k, m)]; }
/* a copy of the bones with one of them scaled about a point */
function scaled(M, b, p, k, buf) { buf.set(M); const o = b * 12, q = point(M, b, p), s = Array.isArray(k) ? k : [k, k, k]; for (let r = 0; r < 3; r++) for (let j = 0; j < 3; j++) buf[o + r * 4 + j] *= s[j]; for (let r = 0; r < 3; r++) buf[o + r * 4 + 3] = q[r] - (buf[o + r * 4] * p[0] + buf[o + r * 4 + 1] * p[1] + buf[o + r * 4 + 2] * p[2]); return buf; }

/* what a pet is wearing and using right now: things to draw with it, which of its own parts that hides, how far they reach,
   and anything to draw behind it */
export function kit(rig, m, R0, now, rest) {
  const things = [], out = {things, hide:false, box:null, behind:null, wait:null}, w = CLOTHES[rig.outfit], s = rig.s, T = rig.kitBuf ||= [0, 1, 2].map(() => new Float32Array(rig.M.length));
  if (w && !sewn(rig.outfit, m)) out.wait = rig.outfit;
  else if (w) { things.push(...get(rig.outfit, m)); out.hide = !w.tuft; out.bare = w.at === 'low'; if (w.at === 'hat') out.box = grow(out.box, [[-40, 60], [40, 110]].map(([x, y]) => point(rig.M, B.head, [x, y, 0]))); }
  if (rig.prop === 'book' && !rig.lift) { things.push(...get('book', m)); out.box = grow(out.box, [point(rig.M, B.body, [-28, 11, 34]), point(rig.M, B.body, [28, 43, 34])]); }
  const jk = clamp(s.jk.x, 0, 1.2), ck = clamp(s.ck.x, 0, 1.3), th = clamp(s.th.x, 0, 1.3);
  if (jk > .02 || rig.jetOn) {
    const M = scaled(rig.M, B.body, [0, 34, -18], max(.02, jk), T[0]); for (const t of get('jet', m)) things.push({...t, M});
    if (th > .02) { const f = rest ? 1 : .8 + .4 * Math.random(), F = scaled(M, B.body, [0, 14, -20], [1, max(.05, th * f), 1], T[1]); for (const t of get('flame', m)) things.push({...t, M:F, glow:min(1, .5 + th * .6)}); }
    out.box = grow(out.box, [[-31, -26, -20], [31, 60, -20]].map(p => point(rig.M, B.body, p)));
  }
  if (ck > .02 || rig.chuteOn) {
    const k = max(.02, ck), b = rest ? 1 : 1 + .03 * sin(now / 180), M = scaled(rig.M, B.root, [0, 62, 0], [k, k * b, k], T[2]); for (const t of get('chute', m)) things.push({...t, M});
    out.box = grow(out.box, [[-56, 128], [56, 128], [-56, 176], [56, 176]].map(([x, y]) => point(M, B.root, [x, y, 0])));
    /* the strings, from the edge of the canopy to its paws and shoulders */
    out.behind = (x, u, ox, oy) => {
      x.strokeStyle = document.documentElement.dataset.look === 'dark' ? 'rgba(226,230,240,.62)' : 'rgba(60,66,86,.6)'; x.lineWidth = max(1, .8 * u); x.beginPath();
      for (const i of [0, 1]) { const h = rig.hand[i].p; if (!h) continue; const e = R0.to(h), d = i ? 1 : -1; for (const a of [6, 40, 74, 118, 150]) { const q = a * PI / 180, p = point(M, B.root, [53 * cos(q) * d * (d * cos(q) * d < 0 ? .0 : 1), 134, 0]); if (cos(q) < -.01) continue; x.moveTo((p[0] + ox) * u, (oy - p[1]) * u); x.lineTo((e[0] + ox) * u, (oy - e[1]) * u); } }
      x.stroke();
    };
  }
  return out;
}
const grow = (b, ps) => { b ||= [1e9, -1e9, 1e9, -1e9]; for (const p of ps) { b[0] = min(b[0], p[0]); b[1] = max(b[1], p[0]); b[2] = min(b[2], p[1]); b[3] = max(b[3], p[1]); } return b; };
