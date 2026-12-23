/* A pet as a puppet: its mesh, its bones and how to draw it in a pose. js/pet/models.js says what each one looks like,
   js/pip.js decides how it moves. */
import { meshOf, skyOf, blend, ball, clamp } from './shape.js';
import { gl, BONES } from './gl.js';

/* the bones, and what each hangs from. L is on the left as you look at it */
export const B = {root:0, body:1, head:2, armL:3, foreL:4, armR:5, foreR:6, legL:7, legR:8, footL:9, footR:10, topL:11, topR:12, tipL:13, tipR:14, tail1:15, tail2:16, tail3:17, wingL:18, wingR:19};
export const FAR = 520;      // how far away you're looking from
const UP = [-1, 0, 1, 1, 3, 1, 5, 1, 1, 7, 8, 2, 2, 11, 12, 1, 15, 16, 1, 1];
/* a joint's nine numbers: turns about x, y and z (degrees), stretches, shifts */
export const RX = 0, RY = 1, RZ = 2, SX = 3, SY = 4, SZ = 5, TX = 6, TY = 7, TZ = 8;
export const newPose = () => { const J = new Float32Array(BONES * 9); for (let i = 0; i < BONES; i++) J[i * 9 + 3] = J[i * 9 + 4] = J[i * 9 + 5] = 1; return J; };
export const lin = h => { const n = typeof h === 'string' ? parseInt(h.replace('#', ''), 16) : h; return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2)); };

/* bone matrices (three rows of four each) for a pose */
export function bonesOf(piv, J, out) {
  const M = out || new Float32Array(BONES * 12), q = Math.PI / 180;
  for (let b = 0; b < BONES; b++) {
    const o = b * 9, a = J[o] * q, c = J[o + 1] * q, d = J[o + 2] * q, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(c), cb = Math.cos(c), sc = Math.sin(d), cc = Math.cos(d), X = J[o + 3], Y = J[o + 4], Z = J[o + 5];
    const m = [(cb * cc + sb * sa * sc) * X, (-cb * sc + sb * sa * cc) * Y, sb * ca * Z, ca * sc * X, ca * cc * Y, -sa * Z, (-sb * cc + cb * sa * sc) * X, (sb * sc + cb * sa * cc) * Y, cb * ca * Z];
    const [px, py, pz] = piv[b], tx = px + J[o + 6] - (m[0] * px + m[1] * py + m[2] * pz), ty = py + J[o + 7] - (m[3] * px + m[4] * py + m[5] * pz), tz = pz + J[o + 8] - (m[6] * px + m[7] * py + m[8] * pz);
    const w = b * 12, u = UP[b];
    if (u < 0) { M.set([m[0], m[1], m[2], tx, m[3], m[4], m[5], ty, m[6], m[7], m[8], tz], w); continue; }
    const p = u * 12;
    for (let r = 0; r < 3; r++) {
      const A = M[p + r * 4], E = M[p + r * 4 + 1], C = M[p + r * 4 + 2], D = M[p + r * 4 + 3];
      M[w + r * 4] = A * m[0] + E * m[3] + C * m[6]; M[w + r * 4 + 1] = A * m[1] + E * m[4] + C * m[7]; M[w + r * 4 + 2] = A * m[2] + E * m[5] + C * m[8]; M[w + r * 4 + 3] = A * tx + E * ty + C * tz + D;
    }
  }
  return M;
}
export const point = (M, b, [x, y, z]) => { const o = b * 12; return [M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3], M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7], M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]]; };

/* a body from its parts: each part {d (distance), k (how it melts into the rest), b (its bone, or [left, right])} */
export function* sculpt(m) {
  const sd = blend(m.parts, m.carve), M = yield* meshOf(sd, m.lo, m.hi, m.h || 1.8, m.sym !== false), n = M.P.length / 3;
  const A = yield* skyOf(m.shade ? (x, y, z) => Math.min(sd(x, y, z), m.shade(x, y, z)) : sd, M, m.reach || 16), C = new Uint8Array(n * 4), W = new Uint8Array(n * 4), ds = new Float32Array(m.parts.length), w = new Float32Array(BONES), out = {l:0, d:0, x:0, f:1};
  for (let i = 0; i < n; i++) {
    const x = M.P[3 * i], y = M.P[3 * i + 1], z = M.P[3 * i + 2]; let lo = 1e9;
    for (let j = 0; j < ds.length; j++) { ds[j] = m.parts[j].d(x, y, z); lo = Math.min(lo, ds[j]); }
    w.fill(0);
    for (let j = 0; j < ds.length; j++) { const p = m.parts[j], b = Array.isArray(p.b) ? p.b[x < 0 ? 0 : 1] : p.b; w[b] += Math.exp(-(ds[j] - lo) / (p.s || 2.2)); }
    let a = 0, b = 0; for (let j = 1; j < BONES; j++) if (w[j] > w[a]) a = j;
    /* the skin only bends between bones that join: a paw that rests by the hip mustn't be tied to it */
    b = a ? UP[a] : 1; for (let j = 0; j < BONES; j++) if (j !== a && (UP[j] === a || UP[a] === j) && w[j] > w[b]) b = j;
    W[4 * i] = a; W[4 * i + 1] = b; W[4 * i + 2] = Math.round(255 * w[a] / (w[a] + w[b]));
    if (a >= 3 && a <= 6) A[i] = .5 + .5 * A[i];      // arms move about, so the shade they rest in doesn't stay with them
    out.l = out.d = out.x = 0; out.f = 1; m.paint(x, y, z, M.N[3 * i], M.N[3 * i + 1], M.N[3 * i + 2], ds, out);
    C[4 * i] = 255 * clamp(out.l, 0, 1); C[4 * i + 1] = 255 * clamp(out.d, 0, 1); C[4 * i + 2] = 255 * clamp(out.x, 0, 1); C[4 * i + 3] = 255 * A[i]; W[4 * i + 3] = 255 * clamp(out.f, 0, 1);
    if (i % 500 === 499) yield;
  }
  return {...M, C, B:W};
}
/* a ready-made mesh on one bone (or bending between two: k(i) says how much it follows the first); col(i, x, y, z) paints it */
export function solid(M, b, col, b2, k) {
  const n = M.P.length / 3, C = new Uint8Array(n * 4), W = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const c = col ? col(i, M.P[3 * i], M.P[3 * i + 1], M.P[3 * i + 2]) : [0, 0, 0, 1];
    for (let j = 0; j < 4; j++) C[4 * i + j] = 255 * clamp(c[j] ?? 1, 0, 1);
    W[4 * i] = b; W[4 * i + 1] = b2 ?? b; W[4 * i + 2] = b2 == null ? 255 : Math.round(255 * clamp(k(i), 0, 1));
  }
  return {...M, C, B:W};
}
/* the points of a body that stick out furthest, bone by bone and all the way round, as one list of bone, x, y, z. However it
   turns or bends these are its edges, so each picture can be drawn just big enough for it */
const ROUND = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) ROUND.push([x, y, z]);
export function outline(meshes) {
  const n = ROUND.length, far = new Float32Array(BONES * n).fill(-1e9), at = new Array(BONES * n);
  for (const M of meshes) if (M) for (let i = 0; i < M.P.length / 3; i++) {
    const x = M.P[3 * i], y = M.P[3 * i + 1], z = M.P[3 * i + 2], w = M.B[4 * i + 2];
    for (const b of [w > 12 ? M.B[4 * i] : -1, w < 243 ? M.B[4 * i + 1] : -1]) if (b >= 0) for (let d = 0; d < n; d++) { const r = ROUND[d], v = r[0] * x + r[1] * y + r[2] * z, j = b * n + d; if (v > far[j]) { far[j] = v; at[j] = [b, x, y, z]; } }
  }
  return new Float32Array([...new Set(at.filter(Boolean).map(p => p.join()))].flatMap(p => p.split(',').map(Number)));
}
let BALL = null;
export const theBall = () => BALL ||= solid(ball(28, 20), 0);

/* an eye's own matrix: the ball stretched to size, turned to face out from the head, then moved with the head */
function eyeBone(M, E, s, big, out) {
  const q = Math.PI / 180, a = -(E.up || 0) * q, c = (E.out || 0) * s * q, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(c), cb = Math.cos(c), [rx, ry, rz] = E.r.map((v, i) => i < 2 ? v * big : v);
  const m = [cb * rx, sb * sa * ry, sb * ca * rz, 0, ca * ry, -sa * rz, -sb * rx, cb * sa * ry, cb * ca * rz], t = [E.at[0] * s, E.at[1], E.at[2]], H = B.head * 12;
  for (let r = 0; r < 3; r++) {
    const A = M[H + r * 4], F = M[H + r * 4 + 1], C = M[H + r * 4 + 2];
    for (let j = 0; j < 3; j++) out[r * 4 + j] = A * m[j] + F * m[3 + j] + C * m[6 + j];
    out[r * 4 + 3] = A * t[0] + F * t[1] + C * t[2] + M[H + r * 4 + 3];
  }
  return out;
}
const EB = new Float32Array(BONES * 12);
/* draws a pet. o: the size of the picture in pixels (w, h), the box it shows (cx, cy: the middle, hw, hh: half its size),
   M: its bones, f: its face, line: where the ledge cuts it off, grip: the forearms whose paws are over it, extra: things to draw with it (clothes, a parachute) */
export function paint(m, o) {
  const R = gl(); if (!R) return null;
  const {M, f} = o, px = o.hw * 2 / o.w;
  R.begin(o.w, o.h, {uCam:[o.cx, o.cy, o.hw, o.hh], uVan:[o.vx ?? 0, o.vy ?? 58], uDist:FAR, uLine:o.line ?? -999, uPx:px, uGrip:o.grip || [-9, -9, 0, 0], uPaw:o.paw || [0, 0, 0], uComb:[0, 0, 0], uFur:0});
  const fur = (m.fur || 0) * (o.size || 1), skin = {uB:M, uFur:fur, uPal:m.palFlat, uFace:1, uDens:m.dens || .8, uSoft:m.soft ?? .45, uGloss:m.gloss || 0, uComb:o.comb || [0, -.5, 0],
    uM1:[0, m.mouth.y + f.mouth.up, f.mouth.w, f.mouth.sm], uM2:[f.mouth.open, f.mouth.round, m.mouth.z, f.mouth.teeth || 0],
    uBrow:[m.brow.x, m.brow.y, m.brow.w, m.brow.t], uBrow2:[f.browL, f.browR, f.browTilt, m.brow.a * (f.brow ?? 1)], uCheek:[m.cheek.x, m.cheek.y, m.cheek.r, f.blush], uLip:m.lip, uScale:m.scale || [0, 1, 1, 0]};
  R.draw('skin', m.skin, skin);
  if (m.tail) R.draw('skin', m.tail, {...skin, uFace:0});
  const things = [...m.solids, ...(o.extra || [])].filter(s => !(o.hide && s.top || o.bare && s.low));
  for (const s of things) if (s.furry) R.draw('skin', s.m, {...skin, uFace:0, uFur:s.furry * (o.size || 1), uPal:s.palFlat});
  for (const s of things) if (!s.furry && !(s.alpha < 1)) R.draw('hard', s.m, {uB:s.M || M, uPal:s.palFlat, uMat:s.mat, uAlpha:1});
  for (const s of [-1, 1]) {
    const e = s < 0 ? f.eyeL : f.eyeR;
    R.draw('eye', theBall(), {uB:eyeBone(M, m.eye, s, f.eyeBig || 1, EB), uLid:[e.top, e.bot, e.meet, e.arc], uLook:[f.look[0], f.look[1], f.pupil, m.eye.iris], uTilt:[e.tilt * -s, m.eye.hood || 0], uIris:m.irisFlat, uSclera:m.sclera, uSkin:m.lid, uLash:m.lash, uSlit:m.eye.slit ?? 1, uR:[m.eye.r[0], m.eye.r[1]]});
  }
  if (fur) {
    R.draw('skin', m.skin, skin, 'fur', o.shells || 10);
    if (m.tail) R.draw('skin', m.tail, {...skin, uFace:0}, 'fur', o.shells || 10);
  }
  for (const s of things) if (s.furry) R.draw('skin', s.m, {...skin, uFace:0, uFur:s.furry * (o.size || 1), uPal:s.palFlat}, 'fur', o.shells || 10);
  for (const s of things) if (s.alpha < 1) R.draw('hard', s.m, {uB:s.M || M, uPal:s.palFlat, uMat:s.mat, uAlpha:s.alpha}, 'clear');
  return R;
}
export const calmFace = () => ({mouth:{up:0, w:6, sm:2, open:0, round:0, teeth:0}, browL:0, browR:0, browTilt:0, brow:1, blush:.3, look:[0, 0], pupil:.56, eyeBig:1, eyeL:{top:1, bot:1, meet:-.2, arc:.2, tilt:0}, eyeR:{top:1, bot:1, meet:-.2, arc:.2, tilt:0}});
