/* What the pets look like. Each is sculpted from rounded lumps (js/pet/shape.js) round one skeleton (B in puppet.js), with
   its own colours, face and extras. All three are Swotbook's own characters. */
import { egg, limb, ring, both, blend, meshOf, now, sheet, smooth, mix, clamp } from './shape.js';
import { B, sculpt, solid, lin } from './puppet.js';

/* how each stage of growing up is built: a baby has a big head and eyes, short legs, and small ears, tail and wings */
export const SHAPE = [
  {head:1.13, leg:.72, top:.68, eye:1.1, tail:.55, wing:.52, brow:.45, neck:-1.5},
  {head:1.08, leg:.82, top:.8, eye:1.06, tail:.72, wing:.68, brow:.65, neck:-1},
  {head:1.04, leg:.92, top:.92, eye:1.03, tail:.88, wing:.86, brow:.85, neck:-.4},
  {head:1, leg:1, top:1, eye:1, tail:1, wing:1, brow:.95, neck:0},
  {head:1, leg:1, top:1.07, eye:1, tail:1.1, wing:1.12, brow:1, neck:0},
];
const LR = (l, r) => [B[l], B[r]];
const gauss = (d, r) => Math.exp(-d * d / (r * r));
/* arms are sculpted held out from the sides, clear of the hips, so they can go anywhere without pulling the body along.
   x: how far out the shoulder is, r: how thick at the shoulder, elbow and paw; at: where each joint ends up */
const armAt = x => ({arm:[x, 38, 1], fore:[x + 10.5, 32.4, 2.2], hand:[x + 19.4, 27.7, 4]});
const arms = (x, r, k) => { const A = armAt(x); return [{d:both(limb(A.arm, r[0], A.fore, r[1])), k, b:LR('armL', 'armR')}, {d:both(limb(A.fore, r[1], A.hand, r[2])), k:4, b:LR('foreL', 'foreR')}]; };
/* a leaf or petal: from base, leaning a0 then a1 degrees off upright as it grows, len long, wide across, facing turned towards you */
export function leaf({at, len, wide, a0, a1, face = 35, cup = .28, thick = 1.3, side = 1, tip = .72, nu = 18, nv = 10, stem = .55}) {
  const q = Math.PI / 180, S = [], n = 40; let x = 0, y = 0;
  for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n) * q; S.push([x, y, Math.sin(a), Math.cos(a)]); x += Math.sin(a) * len / n; y += Math.cos(a) * len / n; }
  const f = face * q, sp = u => { const t = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(t)), k = t - i; return S[i].map((v, j) => mix(v, S[i + 1][j], k)); };
  const wide_ = u => wide * .5 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, .0, 1), tip)), .8) * smooth(-.02, .1, u) + stem * (1 - u);
  return sheet((u, v) => {
    const [cx, cy, sx, cx2] = sp(u), w = wide_(u) * v;
    /* across the leaf: mostly along the line square to its spine, tipped towards you by face */
    const ax = -cx2 * Math.cos(f), ay = sx * Math.cos(f), az = Math.sin(f), up = cup * Math.abs(v) * Math.abs(w);
    const nx = -cx2 * Math.sin(f), ny = sx * Math.sin(f), nz = -Math.cos(f);
    return [at[0] + side * (cx + ax * w - nx * up), at[1] + cy + ay * w - ny * up, at[2] + az * w - nz * up];
  }, (u, v) => thick * (1 - .75 * v * v) * (1 - .55 * u), nu, nv);
}

const flat = p => new Float32Array(p.flatMap(lin));
/* ---------- Pip: a sprout. A round, downy green body, a pale face and tummy, and leaves that grow as you do ---------- */
function pip(st) {
  const parts = [
    {d:egg([0, 65, 0], [31, 26.5, 27]), k:0, b:B.head}, {d:both(egg([14.5, 56, 6.5], [15.5, 12.5, 16.5])), k:10, b:B.head}, {d:limb([0, 84, -2], 9, [0, 93, -3], 2.4), k:13, b:B.head},
    {d:egg([0, 29, 0], [22, 23, 18.5]), k:15, b:B.body}, {d:egg([0, 21.5, 3], [22, 16, 17.5]), k:8, b:B.body},
    ...arms(18.5, [5.6, 5.2, 6], 7),
    {d:both(limb([10.5, 13, 0], 8.4, [11.5, 7, 1], 6.8)), k:6, b:LR('legL', 'legR')}, {d:both(egg([12, 5.2, 6], [8.6, 5.4, 11])), k:4, b:LR('footL', 'footR')},
  ];
  const carve = [{d:both(egg([13.2, 64, 33], [10.5, 11.5, 9.5])), k:7}];
  return {
    name:'pip', parts, carve, lo:[-47, -3, -32], hi:[47, 100, 36], h:1.7, fur:2.5, dens:1.55, soft:.5, reach:15,
    paint(x, y, z, nx, ny, nz, d, o) {
      /* a pale face and tummy; deeper green on the crown, down the back, and on the hands and feet */
      const f = smooth(-.05, .5, nz), a = Math.abs(x);
      const mask = Math.min(Math.hypot((a - 12) / 13.5, (y - 63) / 14.5), Math.hypot(a / 19, (y - 53.5) / 11.5)), face = 1 - smooth(.72, 1.12, mask), tum = 1 - smooth(.45, 1.12, Math.hypot(x / 17.5, (y - 23) / 17));
      o.l = Math.max(face, tum * .8) * f * smooth(4, 10, y);
      const arm = smooth(3, 0, Math.min(d[5], d[6]));
      o.d = clamp(.55 * smooth(76, 97, y) + .6 * smooth(.25, -.9, nz) * (1 - arm) + .75 * (1 - smooth(2, 11, y)) + .5 * arm * smooth(29, 40, a), 0, 1) * (1 - o.l);
      const eye = Math.hypot((a - 13.2) / 9.6, (y - 64) / 10.6), lip = Math.hypot(x * .62, (y - 52.2) * 1.15);
      o.f = z > 0 ? smooth(.92, 1.45, eye) * smooth(3.6, 9.5, z > 12 ? lip : 12) : 1; o.f *= mix(1, .6, o.l) * (y < 5 ? .5 : 1);
    },
    piv:piv({body:[0, 14, 0], head:[0, 43, 0], ...armAt(18.5), leg:[10.5, 13, 0], foot:[11.5, 6, 0], top:[1, 92, -3], tip:[10, 107, -3], tail:[0, 14, -14], wing:[8, 36, -12]}),
    eye:{at:[13.2, 63.8, 20.4], r:[8.2, 9.3, 7.2], out:13, up:3, iris:1.12, hood:.16}, mouth:{y:53.2, z:10}, brow:{x:13.4, y:77.6, w:4.8, t:.95, a:.6}, cheek:{x:22.5, y:54.5, r:6},
    /* the skin's four colours: body, pale, deep, spare */
    pal:['#7fb36a', '#eef2d2', '#3b7a48', '#f2a0a0'], iris:['#33561f', '#b4dc62', '#0d160a'], lidc:'#e2eac6', lashc:'#101a0d', lipc:'#45291d', scl:'#fbfaf2',
    top:{drop:[46, 14], lag:1, sway:3.2, twitch:9, back:0, fwd:0}, hold:25, hand:armAt(18.5).hand, neck:[43, 19.5], shape:{...SHAPE[st], top:1},
    hull:[[B.head, [0, 95, -3]], [B.head, [-32, 62, 0]], [B.head, [32, 62, 0]], [B.head, [0, 40, 24]], [B.body, [-24, 10, 0]], [B.body, [24, 10, 0]], [B.foreL, [-38, 27, 5]], [B.foreR, [38, 27, 5]], [B.footL, [-14, 1, 8]], [B.footR, [14, 1, 8]], [B.tipR, [28, 112, -3]], [B.tipR, [16, 122, -3]], [B.tipL, [-24, 112, -3]], [B.topR, [0, st > 3 ? 126 : 110, 0]]],
    solids:() => [() => sprout(st)],
  };
}
/* the leaves grow with it: a seedling's two round ones, then longer pairs, then a bud, and at last a flower */
function sprout(st) {
  const L = [[11, 10.5, 9, 9], [19, 13.5, 14, 11], [25, 15.5, 18.5, 12.5], [28.5, 17, 20.5, 13.5], [29, 17.5, 22, 14.5]][st], green = ['#5aa647', '#b5dc7c', '#2f7034', '#d9f0a8'], mat = [.45, .55, .1, 0], tip = st ? .72 : .95, y = st ? 91.5 : 97;
  const out = [
    {top:1, m:bend(leaf({at:[.6, y, -3], len:L[0], wide:L[1], a0:st ? 10 : 34, a1:st ? 80 : 96, face:38, cup:.3, tip}), 'topR', 'tipR'), pal:green, mat},
    {top:1, m:bend(leaf({at:[-.6, y, -3], len:L[2], wide:L[3], a0:st ? 22 : 38, a1:st ? 88 : 100, face:34, cup:.3, side:-1, tip}), 'topL', 'tipL'), pal:['#52993f', '#a7d06e', '#2f7034', '#d9f0a8'], mat},
  ];
  if (!st) out.push({top:1, m:solid(now(meshOf(limb([0, 90, -3], 2.1, [0, 98.5, -3], 1.5), [-4, 86, -7], [4, 102, 1], .9, true)), B.topR), pal:green, mat});
  if (st === 2) out.push({top:1, m:bend(leaf({at:[0, 92, -4.5], len:14, wide:9, a0:-14, a1:-4, face:12, cup:.4}), 'topL', 'tipL'), pal:['#66b352', '#c4e58c', '#2f7034', '#d9f0a8'], mat});
  if (st === 3) out.push(...bloom([0, 107, -1], 6.2, .16));
  if (st === 4) out.push(...bloom([0, 107.5, 2], 11.5, 1));
  return out;
}
/* a flower on a short stalk: closed up as a bud (open 0) or wide open (1), looking towards you */
function bloom(at, r, open) {
  const stalk = solid(now(meshOf(limb([0, 90, -4], 1.5, [at[0], at[1] - 1.5, at[2] - 1.5], 1.15), [-5, 86, -9], [5, at[1] + 2, at[2] + 3], .9, true)), B.topR), P = [], n = 6, f = mix(80, 20, open) * Math.PI / 180;
  const N = [0, Math.sin(f), Math.cos(f)], Y = [0, Math.cos(f), -Math.sin(f)];         // which way it looks, and up across its face
  for (let k = 0; k < n; k++) {
    const a = (k + .5) / n * 2 * Math.PI, d = [Math.cos(a), Math.sin(a) * Y[1], Math.sin(a) * Y[2]], w = [-Math.sin(a), Math.cos(a) * Y[1], Math.cos(a) * Y[2]], lift = mix(1.5, .16, open), back = k % 2 * .5;
    P.push(sheet((u, v) => { const L = r * u, W = r * mix(.62, .47, open) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * .93 + .04, 0, 1), .8)), .62) * v, e = Math.sin(lift * u) / lift, h = (1 - Math.cos(lift * u)) / lift * 1.6 + .05 * v * v * u - back * .06; return [0, 1, 2].map(i => at[i] + d[i] * e * r + w[i] * W + N[i] * h * r); }, (u, v) => 1 * (1 - .6 * v * v), 10, 8));
  }
  const petals = join(P.map(p => solid(p, B.topR, i => { const u = p.UV[2 * i]; return [smooth(.75, .2, u) * .75, .3 * smooth(.35, 0, u), 0, 1 - .3 * smooth(.4, 0, u)]; })));
  const out = [{top:1, m:stalk, pal:['#5aa647', '#b5dc7c', '#2f7034', '#fff'], mat:[.2, .3, .1, 0]}, {top:1, m:petals, pal:open > .5 ? ['#fff3f5', '#f7a3bb', '#cf5f86', '#fff'] : ['#f59ab4', '#c8dd8a', '#6fae4e', '#fff'], mat:[.15, .55, .3, 0]}];
  if (open > .5) out.push({top:1, m:solid(now(meshOf((x, y, z) => egg([at[0], at[1] + N[1] * .9, at[2] + N[2] * .9], [3.5, 3.5, 2.6])(x, y, z) + .22 * Math.sin(x * 4.2) * Math.sin(y * 4.2), [-6, at[1] - 6, at[2] - 5], [6, at[1] + 7, at[2] + 7], .6, true)), B.topR, (i, x, y) => [0, .5 * smooth(-.2, .8, -Math.sin(x * 4.2) * Math.sin(y * 4.2)), 0, 1]), pal:['#f6bd34', '#ffe08a', '#b87614', '#fff'], mat:[.1, .2, .3, 0]});
  return out;
}
/* a leaf follows one bone at its base and the next at its tip; a pale line down the middle, deeper towards the edge */
function bend(M, a, b) { return solid(M, B[a], i => { const u = M.UV[2 * i], v = Math.abs(M.UV[2 * i + 1]); return [.55 * (1 - smooth(.0, .16, v)) + .22 * u, .45 * smooth(.35, 1, v) + .5 * (1 - smooth(0, .22, u)), 0, 1 - .25 * (1 - smooth(0, .2, u))]; }, B[b], i => 1 - smooth(.15, .85, M.UV[2 * i])); }
/* where each bone turns; the right-hand one is given, the left mirrors it */
function piv(p) {
  const P = Array.from({length:20}, () => [0, 0, 0]), two = (n, v) => { P[B[n + 'R']] = v; P[B[n + 'L']] = [-v[0], v[1], v[2]]; };
  P[B.body] = p.body; P[B.head] = p.head; for (const n of ['arm', 'fore', 'leg', 'foot', 'top', 'tip', 'wing']) two(n, p[n]);
  const t = p.tail; P[B.tail1] = t; P[B.tail2] = p.tail2 || [t[0], t[1], t[2] - 9]; P[B.tail3] = p.tail3 || [t[0], t[1], t[2] - 18]; return P;
}
/* ---------- Biscuit: a ginger tabby kitten. White muzzle, bib and paws, a pink nose, ears that turn and a ringed tail ---------- */
/* a cat's ear: a rounded triangle from its base to its tip, hollow at the front */
function ear(base, tip, w, dep) {
  const ax = [tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]], L = Math.hypot(...ax), t = ax.map(v => v / L), s = [t[1], -t[0], 0], sl = Math.hypot(...s) || 1, X = s.map(v => v / sl), Z = [X[1] * t[2] - X[2] * t[1], X[2] * t[0] - X[0] * t[2], X[0] * t[1] - X[1] * t[0]];
  return (x, y, z) => {
    x -= base[0]; y -= base[1]; z -= base[2];
    const u = (x * t[0] + y * t[1] + z * t[2]) / L, a = x * X[0] + y * X[1] + z * X[2], b = x * Z[0] + y * Z[1] + z * Z[2], k = clamp(u, 0, 1), hw = w * (1 - k) * (1 + .5 * k) + 1.3, hd = dep * (1 - .7 * k) + .8;
    const over = Math.max(u - 1, -u, 0) * L, r = Math.hypot(a / hw, b / hd); return Math.hypot(Math.max(0, r - 1) * Math.min(hw, hd), over) + Math.min(0, r - 1) * Math.min(hw, hd) * .8;
  };
}
function cat(st) {
  const E = both(ear([17, 80, -1], [25.5, 108, -5], 12.5, 6)), IN = both(ear([17.4, 80, 6.2], [24.6, 104, -.6], 8.6, 4.4));
  const parts = [
    {d:egg([0, 65, 0], [31.5, 24.5, 26]), k:0, b:B.head}, {d:both(egg([16.5, 56.5, 6], [15, 11.5, 15])), k:9, b:B.head},
    {d:both(egg([4.6, 54.6, 23], [6.6, 5.6, 6.2])), k:4, b:B.head}, {d:egg([0, 50.6, 20.5], [6.5, 4.4, 5.6]), k:4, b:B.head}, {d:E, k:5, b:LR('topL', 'topR'), s:1.4},
    {d:egg([0, 28, 0], [19.5, 22, 17]), k:13, b:B.body}, {d:egg([0, 21, 2], [20, 15.5, 16.5]), k:8, b:B.body}, {d:egg([0, 37, 9], [11, 8, 8]), k:7, b:B.body},
    ...arms(16.5, [5.6, 5, 6.2], 6),
    {d:both(limb([10.5, 13, 0], 8, [11.5, 7, 1], 6.6)), k:6, b:LR('legL', 'legR')}, {d:both(egg([12, 5.2, 6.4], [7.8, 5.4, 10.6])), k:4, b:LR('footL', 'footR')},
  ];
  const carve = [{d:both(egg([13.2, 65.5, 32.5], [10, 10.5, 9.5])), k:6}, {d:IN, k:2.4}];
  const stripe = (p, c, w) => 1 - smooth(w * .55, w * 1.35, Math.abs(p - c));
  return {
    name:'cat', parts, carve, lo:[-46, -3, -32], hi:[46, 113, 36], h:1.7, fur:3.1, dens:1.5, soft:.5, reach:15,
    paint(x, y, z, nx, ny, nz, d, o) {
      const a = Math.abs(x), f = smooth(-.05, .45, nz), earIn = smooth(-.2, 1.6, d[4] < 3 && y > 82 ? -IN(x, y, z) + 1.6 : -9) * smooth(.1, .5, nz);
      /* white: the muzzle and a blaze up between the eyes, the bib, the tummy, the paws */
      const muz = 1 - smooth(.7, 1.1, Math.hypot(a / 12.5, (y - 52.5) / 8.5)), blaze = (1 - smooth(.5, 1.1, a / (2 + 5 * smooth(76, 56, y)))) * smooth(78, 62, y), bib = 1 - smooth(.55, 1.1, Math.hypot(x / 15, (y - 33) / 15));
      const arm = Math.min(d[8], d[9]) < Math.min(d[5], d[6], d[7]) - 1, paw = Math.max(arm ? smooth(30, 32.5, a) : 0, smooth(9.5, 5.5, y) * smooth(-6, 2, z)), belly = 1 - smooth(.5, 1.1, Math.hypot(x / 14, (y - 20) / 13));
      const w = Math.max(y > 46 ? Math.max(muz, blaze * .85) * f : Math.max(bib, belly * .75) * f, paw); o.l = w;
      /* darker ginger: an M on the forehead, cheeks, arms, back and sides */
      let s = 0;
      if (y > 45) {
        s = Math.max(stripe(x + .5 * Math.sin(y), 0, 1.7) * smooth(76, 81, y), stripe(a - 8.2 - (y - 80) * .16, 0, 1.9) * smooth(76, 80, y)) * smooth(-.2, .3, nz) * smooth(95, 88, y);
        s = Math.max(s, stripe(y - 62 - (a - 25) * .25, 0, 1.6) * smooth(22.5, 26, a), stripe(y - 55.5 - (a - 25) * .1, 0, 1.6) * smooth(23, 26.5, a), (stripe(y, 70, 2.6) + stripe(y, 80, 2.6) + stripe(y, 60, 2.6)) * smooth(-.1, -.5, nz));
        if (d[4] < 1.5 && y > 86) s = Math.max(s, .55 * smooth(98, 107, y));
      } else if (arm) s = (stripe(a, 22.5, 1.5) + stripe(a, 27.5, 1.4)) * smooth(-.35, .3, ny);
      else s = Math.max((stripe(y, 34, 1.9) + stripe(y, 26, 1.9) + stripe(y, 18, 1.9)) * smooth(.45, .0, nz) * smooth(8, 15, a), (stripe(y, 34, 2.6) + stripe(y, 25, 2.6) + stripe(y, 16, 2.6)) * smooth(-.2, -.6, nz));
      o.d = clamp(s, 0, 1) * (1 - w) * (1 - earIn); o.x = earIn; o.l *= 1 - earIn;
      const eye = Math.hypot((a - 13.2) / 9.6, (y - 65.5) / 10), lip = Math.hypot(x * .55, (y - 52) * .9);
      o.f = z > 0 && y > 45 ? smooth(.92, 1.5, eye) * smooth(3, 7, z > 14 ? lip : 9) : 1; o.f *= mix(1, .5, earIn) * (y < 5 ? .4 : 1) * (y > 45 && a > 22 && y < 64 ? 1.2 : .92);
      if (z > 20 && y > 48 && y < 61) o.f *= .45;
    },
    piv:piv({body:[0, 14, 0], head:[0, 42, 0], ...armAt(16.5), leg:[10.5, 13, 0], foot:[11.5, 6, 0], top:[17, 83, -2], tip:[22, 97, -3], tail:[0, 13, -13], tail2:[0, 17, -26], tail3:[0, 27, -36], wing:[8, 36, -12]}),
    eye:{at:[13.2, 65.2, 19.6], r:[8, 8.8, 7.2], out:13, up:3, iris:1.12, hood:.16, slit:.72}, mouth:{y:52.6, z:14, cat:1}, brow:{x:13.4, y:78, w:4.4, t:.85, a:.4}, cheek:{x:22, y:54.5, r:5.5},
    top:{drop:[34, 9], lag:.22, sway:.5, twitch:13, back:-16, fwd:5}, hold:24, hand:armAt(16.5).hand, neck:[42, 19.5], specs:10.4, shape:SHAPE[st], wag:15, curl:[-58, -26, -30],
    hull:[[B.head, [0, 92, 0]], [B.head, [-34, 60, 0]], [B.head, [34, 60, 0]], [B.head, [0, 40, 24]], [B.head, [-36, 54, 12]], [B.head, [36, 54, 12]], [B.tipL, [-27, 112, -5]], [B.tipR, [27, 112, -5]], [B.body, [-23, 10, 0]], [B.body, [23, 10, 0]], [B.foreL, [-37, 27, 5]], [B.foreR, [37, 27, 5]], [B.footL, [-13, 1, 8]], [B.footR, [13, 1, 8]], [B.tail2, [0, 22, -30]], [B.tail3, [0, 34, -40]], [B.tail3, [0, 50, -45]]],
    pal:['#e79a4c', '#fff6e8', '#b8611f', '#f3a3a0'], iris:['#6d6a18', '#e6e06a', '#1c1a06'], lidc:'#eeb06c', lashc:'#2a1608', lipc:'#4b2a1a', scl:'#fdfbf4',
    tailOf:{lo:[-9, 4, -54], hi:[9, 58, -4], h:1.8,
      parts:[{d:limb([0, 13, -13], 5.2, [0, 17, -26], 5.6), k:0, b:B.tail1}, {d:limb([0, 17, -26], 5.6, [0, 27, -36], 5.8), k:4, b:B.tail2}, {d:limb([0, 27, -36], 5.8, [0, 44, -42], 4.6), k:4, b:B.tail3}],
      paint(x, y, z, nx, ny, nz, d, o) { const t = d[2] < 0.5 && y > 27 ? 2 + (y - 27) / 17 : d[1] < .5 && z < -26 ? 1 + (-26 - z) / 10 : (-13 - z) / 13; o.l = smooth(2.62, 2.8, t); o.d = (stripe(t % .62, .31, .13)) * (1 - o.l); o.f = 1.15; }},
    solids:() => [
      () => ({m:solid(nose(), B.head), pal:['#e77f83', '#f7b0ae', '#b5474e', '#fff'], mat:[.55, .25, .1, 0]}),
      () => ({m:whiskers(), pal:['#fff8ee', '#d9b591', '#a77a52', '#fff'], mat:[0, .2, 0, 0], alpha:.75}),
      () => st > 1 ? collar(st) : [],
    ],
  };
}
/* a collar from its teens on: a bell first, and a gold star when it's wise */
function collar(st) {
  const R = (x, y, z) => { const q = Math.hypot(x, (z - 1.5) * 1.08) - 20.6; return Math.hypot(Math.max(0, Math.abs(q) - .5), Math.max(0, Math.abs(y - 42.6 + z * .16) - 1.6)) - .95; };
  const out = [{low:1, m:solid(now(meshOf(R, [-24, 35, -23], [24, 51, 25], 1.05, true)), B.body), pal:['#3a62b5', '#6f95e0', '#22407e', '#fff'], mat:[.25, 0, .3, 0]}];
  const c = [0, 36, 22.6], star = (x, y, z) => { const a = Math.atan2(x, y - c[1]), r = Math.hypot(x, y - c[1]), k = Math.abs(((a / (2 * Math.PI) * 5 + 5.5) % 1) - .5) * 2; return Math.max(r - mix(2.3, 5, Math.pow(k, 1.4)), Math.abs(z - c[2]) - 1.1) * .7 - .25; };
  const bell = blend([{d:egg(c, [3.4, 3.4, 3.4]), k:0}, {d:(x, y, z) => Math.hypot(Math.hypot(x, z - c[2]) - 3.3, y - c[1] + .2) - .55, k:.5}]);
  out.push({low:1, m:solid(now(meshOf(st > 3 ? star : bell, [-7, 29, 17], [7, 43, 28], .6, true)), B.body, (i, x, y, z) => [0, st > 3 ? 0 : z > 24 && Math.abs(x) < .7 && y < c[1] - .6 ? 1 : 0, 0, 1]), pal:['#f0b63c', '#ffe7a2', '#6b430c', '#fff'], mat:[1.1, 0, .2, 0]});
  return out;
}
/* a small rounded triangle of a nose */
function nose() { return now(meshOf(blend([{d:both(egg([1.7, 58.6, 29], [2.3, 1.5, 1.7])), k:0}, {d:egg([0, 57.2, 29.2], [1.5, 1.7, 1.6]), k:1.6}]), [-5, 54, 26], [5, 62, 32], .55, true)); }
function whiskers() {
  const P = [], N = [], I = [], C = [];
  for (const s of [-1, 1]) for (const [y0, a, L, dz] of [[56.5, 9, 23, 2], [54.2, -3, 25, 3], [52.2, -15, 21, 1]]) {
    const n = 8, b = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, w = .34 * (1 - .8 * t), x = 8.5 + L * t, y = y0 + Math.tan(a * Math.PI / 180) * L * t - 3.4 * t * t, z = 25 - 13 * t + dz * t; for (const e of [-1, 1]) { P.push(s * x, y + e * w, z); N.push(0, 0, 1); C.push(t); } }
    for (let i = 0; i < n; i++) { const q = b + i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  return solid({P:new Float32Array(P), N:new Float32Array(N), I:new Uint16Array(I)}, B.head, i => [.6 * (1 - C[i]), 0, 0, 1]);
}

/* ---------- Fig: a small dragon. Smooth scaly skin, a pale plated tummy, a snout, horns, ear fins, wings and a tail ---------- */
function dragon(st) {
  const parts = [
    {d:egg([0, 66, -1], [29.5, 24.5, 25.5]), k:0, b:B.head}, {d:egg([0, 56, 13], [16.5, 10.5, 15.5]), k:11, b:B.head}, {d:both(egg([14, 57, 3], [14, 11, 14])), k:9, b:B.head},
    {d:both(limb([7.5, 76.5, 20.5], 2.8, [19, 76, 14.5], 2.6)), k:7, b:B.head},
    {d:egg([0, 29, -1], [18.5, 22, 16.5]), k:12, b:B.body}, {d:egg([0, 21.5, 3], [19.5, 16, 17.5]), k:8, b:B.body},
    ...arms(16, [5.4, 4.8, 5.7], 5),
    {d:both(limb([11, 13, 0], 8.6, [12, 7, 1], 6.8)), k:6, b:LR('legL', 'legR')}, {d:both(egg([12.4, 5.2, 6.5], [8.2, 5.4, 11])), k:4, b:LR('footL', 'footR')},
  ];
  const carve = [{d:both(egg([13, 66.5, 32], [9.6, 10.4, 9.5])), k:6}];
  return {
    name:'dragon', parts, carve, lo:[-45, -3, -32], hi:[45, 96, 36], h:1.7, fur:0, soft:.55, gloss:.32, reach:15, scale:[.85, .34, 5.4, 1],
    paint(x, y, z, nx, ny, nz, d, o) {
      const a = Math.abs(x), f = smooth(0, .45, nz + (y < 46 ? .15 : 0));
      const jaw = (1 - smooth(.75, 1.05, Math.hypot(a / 15, (y - 50.5) / 6.8))) * smooth(56, 52.5, y), tum = 1 - smooth(.8, 1.04, Math.hypot(x / 13.5, (y - 23) / 19));
      o.l = Math.max(jaw, tum) * f * (y > 6 ? 1 : 0); o.d = clamp(.5 * smooth(80, 92, y) + .6 * smooth(.2, -.9, nz) * (1 - smooth(3, 0, Math.min(d[6], d[7]))) + .4 * (1 - smooth(3, 10, y)) + .3 * smooth(4, 0, d[7]) * smooth(27, 36, a), 0, 1) * (1 - o.l);
      o.x = .35 * gauss(Math.hypot(a - 19, y - 80), 4) + .3 * gauss(Math.hypot(a - 12, y - 86), 3); o.f = 0;
    },
    piv:piv({body:[0, 14, 0], head:[0, 43, 0], ...armAt(16), leg:[11, 13, 0], foot:[12, 6, 0], top:[27, 66, -5], tip:[35, 72, -8], tail:[0, 13, -13], tail2:[0, 13, -27], tail3:[0, 19, -39], wing:[9, 37, -13]}),
    eye:{at:[13, 66, 19.6], r:[8, 9, 7.2], out:13, up:3, iris:1.1, hood:.17, slit:.55}, mouth:{y:52.6, z:10, wide:1.25}, brow:{x:13, y:78.4, w:4.6, t:.9, a:.35}, cheek:{x:21, y:56, r:5.5},
    top:{drop:[36, 16], lag:.4, sway:1.5, twitch:10, back:-10, fwd:4}, hold:24, hand:armAt(16).hand, neck:[42.5, 18], specs:9.6, shape:SHAPE[st], wag:12, curl:[-62, -24, -34], wings:true, fold:30,
    hull:[[B.head, [0, 97, 0]], [B.head, [-31, 62, 0]], [B.head, [31, 62, 0]], [B.head, [0, 40, 26]], [B.head, [-20, 114, -17]], [B.head, [20, 114, -17]], [B.topL, [-44, 68, -8]], [B.topL, [-40, 82, -8]], [B.topR, [44, 68, -8]], [B.topR, [40, 82, -8]], [B.body, [-22, 8, 0]], [B.body, [22, 8, 0]], [B.foreL, [-37, 27, 5]], [B.foreR, [37, 27, 5]], [B.footL, [-14, 1, 8]], [B.footR, [14, 1, 8]], [B.wingL, [-30, 74, -18]], [B.wingR, [30, 74, -18]], [B.wingL, [-46, 52, -18]], [B.wingR, [46, 52, -18]], [B.wingL, [-40, 24, -18]], [B.wingR, [40, 24, -18]], [B.tail2, [0, 18, -34]], [B.tail3, [0, 34, -46]], [B.tail3, [0, 48, -48]]],
    pal:['#9179d6', '#f6e3cf', '#54399c', '#d79be0'], iris:['#94510a', '#ffd257', '#2a1503'], lidc:'#a48fe0', lashc:'#1f1236', lipc:'#35204f', scl:'#fdfaf0',
    tailOf:{lo:[-10, 1, -62], hi:[10, 50, -4], h:1.8,
      parts:[{d:limb([0, 13, -12], 9, [0, 13, -27], 6.4), k:0, b:B.tail1}, {d:limb([0, 13, -27], 6.4, [0, 19, -39], 4.6), k:4, b:B.tail2}, {d:limb([0, 19, -39], 4.6, [0, 32, -47], 2.6), k:4, b:B.tail3}],
      paint(x, y, z, nx, ny, nz, d, o) { o.d = .3 * smooth(-.3, .5, ny); o.l = .8 * smooth(-.35, -.8, ny); o.f = 0; }},
    solids:() => [
      () => st ? {horn:1, m:horns([0, .42, .75, 1, 1.12][st], st > 3), pal:['#f3e2b6', '#fffaf0', '#b88f55', '#f0b63c'], mat:[.45, .3, .1, 0]} : shell(),
      () => ({m:solid(now(meshOf(both(egg([4.4, 60.4, 26.6], [1.15, .85, 1.2], [0, 20, 20])), [-7, 58, 24], [7, 63, 29], .5, true)), B.head), pal:['#35204f', '#35204f', '#1f1236', '#fff'], mat:[.1, 0, 0, 0]}),
      ...[-1, 1].map(s => () => ({m:fin(s), pal:['#b983d8', '#f0b8dc', '#6a47b0', '#fff'], mat:[.25, .6, .15, 0]})),
      ...[-1, 1].map(s => () => ({m:wing(s), pal:['#a97fdc', '#f1b9d8', '#54399c', '#fff'], mat:[.2, .75, .15, 0]})),
      () => ({m:blade(), pal:['#6a47b0', '#b983d8', '#54399c', '#fff'], mat:[.3, .35, .1, 0]}),
      () => ({top:1, m:crest(), pal:['#6a47b0', '#b983d8', '#54399c', '#fff'], mat:[.3, .35, .1, 0]}),
    ],
  };
}
/* the pointed end of the tail: a flat blade shaped like a spade */
const blade = () => { const M = sheet((u, v) => { const w = 8.2 * Math.pow(1 - u, .85) * smooth(-.05, .28, u) * (1 + .25 * Math.sin(u * 3)) + .4; return [w * v, 29 + 19 * u, -46 - 7 * u + 1.2 * Math.abs(v)]; }, (u, v) => 2.6 * (1 - .7 * u) * (1 - .6 * v * v), 12, 8); return solid(M, B.tail3, i => [.3 * smooth(.3, 0, Math.abs(M.UV[2 * i + 1])), .35, 0, 1]); };
function horns(k, rings) {
  const o = [12.5, 85, -4], c = [o, [16.5, 93.5, -7.5], [18.6, 101, -12], [18.4, 107, -17]].map(p => p.map((v, i) => o[i] + (v - o[i]) * k)), r = [4.6, 3.9, 2.7, .9].map(v => v * mix(.75, 1, Math.min(1, k))), d = both(blend(c.slice(1).map((p, i) => ({d:limb(c[i], r[i], p, r[i + 1]), k:i ? 2 : 0}))));
  const gold = both(ring([mix(o[0], c[1][0], .8), mix(o[1], c[1][1], .8), mix(o[2], c[1][2], .8)], 4.1, 1, [68, 0, -22])), sd = (x, y, z) => { const e = d(x, y, z) + .16 * Math.sin((y - z * .55) * 1.55); return rings ? Math.min(e, gold(x, y, z)) : e; };
  const M = now(meshOf(sd, [-27, 78, -24], [27, 114, 4], 1.1, true)), top = c[3][1];
  return solid(M, B.head, (i, x, y, z) => { const g = rings && gold(x, y, z) < .3 ? 1 : 0; return [(1 - g) * .75 * smooth(top - 9, top, y - z * .2), (1 - g) * (.55 * smooth(92, 83, y) + .16 * (Math.sin((y - z * .55) * 1.55) > .3 ? 1 : 0)), g, 1 - .35 * smooth(88, 83, y)]; });
}
/* a hatchling still wears the top of its egg, with a cracked edge and speckles */
function shell() {
  const egg_ = egg([0, 72, -2], [26.5, 27.5, 25]), edge = a => 86.5 + 3 * Math.abs(((a / (2 * Math.PI) * 11 + 11) % 1) - .5) * 2 - 1.5 * Math.sin(a * 3);
  const M = now(meshOf((x, y, z) => Math.max(Math.abs(egg_(x, y, z)) - .9, (edge(Math.atan2(z + 2, x)) - y) * .8), [-30, 80, -30], [30, 104, 28], 1.2, false)), spots = [[.5, 94, 1], [2.3, 93, 1.2], [1.3, 98, .8], [3.6, 95, 1.1], [5.2, 93, 1], [1.7, 91.5, .7], [.05, 97, .7], [4.4, 97.5, .9]];
  return {top:1, m:solid(M, B.head, (i, x, y, z) => { let s = 0; const a = (Math.atan2(z + 2, x) + 2 * Math.PI) % (2 * Math.PI); for (const [b, h, r] of spots) s = Math.max(s, 1 - smooth(1.3 * r, 2.1 * r, Math.hypot((a - b) * 22 * Math.sqrt(Math.max(0, 1 - ((y - 72) / 27.5) ** 2)), y - h))); return [0, .8 * s, 0, 1]; }), pal:['#fbf3e2', '#fff', '#c9a3d8', '#fff'], mat:[.25, .25, .1, 0]};
}
/* a webbed fin beside each cheek, like an ear */
function fin(s) {
  const at = [27 * s, 66, -5];
  return solid(sheet((u, v) => { const a = (v * 34 + 24) * Math.PI / 180, L = 17 * (1 - .22 * Math.abs(Math.sin((v + 1) * Math.PI * 1.5)) * smooth(.4, 1, u)) * (1 - .15 * v); return [at[0] + s * Math.cos(a) * L * u, at[1] + Math.sin(a) * L * u, at[2] - 6 * u + 2.5 * Math.cos(v * 2) * u]; }, (u, v) => 1.6 * (1 - .6 * u), 12, 18),
    B[s < 0 ? 'topL' : 'topR'], () => [0, 0, 0, 1]);
}
/* a wing: three fingers with skin between them, scalloped along the bottom */
function wing(s) {
  const o = [9 * s, 37, -13], F = [[62, 40], [28, 38], [-6, 31], [-38, 20]].map(([a, l]) => [a * Math.PI / 180, l]);
  const at = (u, v) => { const t = (v + 1) / 2 * 3, i = Math.min(2, Math.floor(t)), k = t - i, a = mix(F[i][0], F[i + 1][0], k), L = mix(F[i][1], F[i + 1][1], k) * (1 - .2 * Math.sin(Math.PI * k) * smooth(.3, 1, u)); return [o[0] + s * Math.cos(a) * L * u, o[1] + Math.sin(a) * L * u, o[2] - 7 * Math.sin(u * 1.6) + 2.2 * Math.sin(Math.PI * k) * u]; };
  const M = sheet(at, (u, v) => { const k = Math.abs(((v + 1) / 2 * 3 + .5) % 1 - .5); return (k < .09 ? 2.4 : .9) * (1 - .55 * u); }, 14, 36);
  return solid(M, B[s < 0 ? 'wingL' : 'wingR'], i => { const v = Math.abs(M.UV[2 * i + 1]) * Math.sign(M.UV[2 * i + 1]), k = Math.abs((((M.UV[2 * i + 1] + 1) / 2 * 3) + 3.5) % 1 - .5), u = M.UV[2 * i]; return [.5 * smooth(.3, 1, u) * smooth(.1, .4, k), .9 * smooth(.12, .05, k), 0, 1]; });
}
/* small plates from the top of the head down the back */
function crest() {
  const L = [[0, 91, 2, 7, B.head], [0, 90, -10, 8, B.head], [0, 82, -21, 7, B.head], [0, 40, -17.5, 5.5, B.body], [0, 28, -18.5, 5, B.body]], ms = L.map(([x, y, z, h, b]) => {
    const dir = b === B.head ? [0, y - 66, z + 1] : [0, .25, -1], l = Math.hypot(...dir), t = dir.map(v => v / l), f = [0, -t[2], t[1]];
    const M = sheet((u, v) => { const w = h * .62 * (1 - u) * (1 + .3 * u) * v, up = (u * 1.25 - .25) * h - .0, back = -.35 * h * u * u; return [0, y + t[1] * up + f[1] * (w + back), z + t[2] * up + f[2] * (w + back)]; }, (u, v) => 2.6 * (1 - u * .7) * (1 - .6 * v * v), 8, 8);
    return solid(M, b, i => [.5 * M.UV[2 * i], .5 * (1 - M.UV[2 * i]), 0, 1]);
  });
  return join(ms);
}
export function join(ms) {
  const n = ms.reduce((a, m) => a + m.P.length / 3, 0), out = {P:new Float32Array(n * 3), N:new Float32Array(n * 3), C:new Uint8Array(n * 4), B:new Uint8Array(n * 4), I:[]}; let o = 0;
  for (const m of ms) { out.P.set(m.P, o * 3); out.N.set(m.N, o * 3); out.C.set(m.C, o * 4); out.B.set(m.B, o * 4); for (const i of m.I) out.I.push(i + o); o += m.P.length / 3; }
  out.I = new Uint16Array(out.I); return out;
}
const MAKE = {pip, cat, dragon};
/* a generator: a slice at a time, then the finished puppet */
export function* build(k, st = 3, o = {}) {
  const m = MAKE[k](st); m.skin = yield* sculpt({...m, h:o.h || m.h});
  if (m.tailOf) m.tail = yield* sculpt(m.tailOf);
  /* the hard parts, one at a time */
  const L = []; for (const f of m.solids()) { const r = typeof f === 'function' ? f() : f; L.push(...[r].flat()); yield; }
  m.solids = L; for (const s of L) s.palFlat = flat(s.pal);
  colour(m, m); return m;
}
/* its colours, ready for the renderer; again when the theme changes */
export function colour(m, c) {
  m.palFlat = flat(c.pal); m.irisFlat = flat(c.iris); m.lid = lin(c.lidc); m.lash = lin(c.lashc); m.lip = lin(c.lipc); m.sclera = lin(c.scl); return m;
}
