/* Soft 3D shapes. A body is described as rounded lumps that melt into each other (signed distances: how far a point is
   from the surface, negative inside), then turned into a mesh of small triangles. Everything is made on the device from a
   few lines of numbers, so there are no model files to download.
   Units: a pet is about 100 tall, feet at y = 0, x to the right as you look at it, z towards you. */
const {min, max, abs, sqrt, hypot, exp} = Math;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* two surfaces melting into each other over a distance k (and the same for carving one out of another) */
export const smin = (a, b, k) => { if (!k) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

/* an egg: centre and radii, turned by up to three angles (degrees: x tips it forward, y turns it, z leans it) */
export function egg(c, r, rot) {
  const [cx, cy, cz] = c, [rx, ry, rz] = r, ix = 1 / rx, iy = 1 / ry, iz = 1 / rz, ix2 = ix * ix, iy2 = iy * iy, iz2 = iz * iz;
  const raw = (x, y, z) => { const k0 = sqrt(x * x * ix2 + y * y * iy2 + z * z * iz2); if (k0 < 1e-4) return -min(rx, ry, rz); const k1 = sqrt(x * x * ix2 * ix2 + y * y * iy2 * iy2 + z * z * iz2 * iz2); return k0 * (k0 - 1) / k1; };
  if (!rot) return (x, y, z) => raw(x - cx, y - cy, z - cz);
  const m = turn(rot);
  return (x, y, z) => { x -= cx; y -= cy; z -= cz; return raw(m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z); };
}
/* the 3 x 3 matrix for a turn (columns are where x, y and z go) */
export function turn([a = 0, b = 0, c = 0]) {
  const q = Math.PI / 180, sa = Math.sin(a * q), ca = Math.cos(a * q), sb = Math.sin(b * q), cb = Math.cos(b * q), sc = Math.sin(c * q), cc = Math.cos(c * q);
  /* z first, then x, then y */
  return [cb * cc + sb * sa * sc, ca * sc, -sb * cc + cb * sa * sc, -cb * sc + sb * sa * cc, ca * cc, sb * sc + cb * sa * cc, sb * ca, -sa, cb * ca];
}
/* a limb: from a (radius ra) to b (radius rb) */
export function limb(a, ra, b, rb) {
  const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, l2 = 1 / (dx * dx + dy * dy + dz * dz || 1);
  return (x, y, z) => { x -= ax; y -= ay; z -= az; const t = clamp((x * dx + y * dy + z * dz) * l2, 0, 1), px = x - dx * t, py = y - dy * t, pz = z - dz * t; return sqrt(px * px + py * py + pz * pz) - (ra + (rb - ra) * t); };
}
/* a box with rounded edges, turned like an egg */
export function box(c, s, r, rot) {
  const [cx, cy, cz] = c, [sx, sy, sz] = s, m = rot && turn(rot);
  return (x, y, z) => {
    x -= cx; y -= cy; z -= cz;
    if (m) { const X = m[0] * x + m[3] * y + m[6] * z, Y = m[1] * x + m[4] * y + m[7] * z; z = m[2] * x + m[5] * y + m[8] * z; x = X; y = Y; }
    x = abs(x) - sx + r; y = abs(y) - sy + r; z = abs(z) - sz + r;
    return hypot(max(x, 0), max(y, 0), max(z, 0)) + min(max(x, y, z), 0) - r;
  };
}
/* a ring: centre, radius, thickness; flat in the plane whose normal is z unless turned */
export function ring(c, R, r, rot, squash = 1) {
  const [cx, cy, cz] = c, m = rot && turn(rot);
  return (x, y, z) => {
    x -= cx; y -= cy; z -= cz;
    if (m) { const X = m[0] * x + m[3] * y + m[6] * z, Y = m[1] * x + m[4] * y + m[7] * z; z = m[2] * x + m[5] * y + m[8] * z; x = X; y = Y; }
    const q = hypot(x, y / squash) - R; return hypot(q, z) - r;
  };
}
/* the same shape on both sides of the body */
export const both = f => (x, y, z) => f(abs(x), y, z);

/* parts melted together: [{d, k}], and carved: [{d, k}] taken out */
export function blend(parts, carve = []) {
  return (x, y, z) => {
    let d = 1e6;
    for (let i = 0; i < parts.length; i++) { const p = parts[i], e = p.d(x, y, z); d = d > 1e5 ? e : smin(d, e, p.k); }
    for (let i = 0; i < carve.length; i++) d = smax(d, -carve[i].d(x, y, z), carve[i].k);
    return d;
  };
}

/* ---------- a distance field to a mesh ("surface nets"): one point in every small cube the surface passes through, pulled
   onto the surface, joined to its neighbours. A generator, so a big one can be made a slice at a time between frames ---------- */
export function* meshOf(sd, lo, hi, h, sym) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 2), [nx, ny, nz] = n;
  if (sym) { lo = [-(nx - 1) / 2 * h, lo[1], lo[2]]; }
  const at = (i, j, k) => (k * ny + j) * nx + i, D = new Float32Array(nx * ny * nz).fill(1e3), B = 4;
  let t = 0;
  /* a coarse look first: whole blocks far from the surface are skipped */
  const far = h * B * .5 * Math.sqrt(3) * 1.35 + h;
  for (let k0 = 0; k0 < nz; k0 += B) {
    for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
      if (sym && i0 > nx / 2) continue;
      const c = sd(lo[0] + (i0 + B / 2 - .5) * h, lo[1] + (j0 + B / 2 - .5) * h, lo[2] + (k0 + B / 2 - .5) * h);
      const near = abs(c) < far;
      for (let k = k0; k < min(k0 + B, nz); k++) for (let j = j0; j < min(j0 + B, ny); j++) for (let i = i0; i < min(i0 + B, nx); i++) {
        if (sym && i > (nx - 1) / 2) continue;
        const v = near ? sd(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h) : c;
        D[at(i, j, k)] = v; if (sym) D[at(nx - 1 - i, j, k)] = v;
      }
    }
    yield;
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let mask = 0, cnt = 0, px = 0, py = 0, pz = 0;
      const d = []; for (let c = 0; c < 8; c++) { const v = D[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; d.push(v); if (v < 0) mask |= 1 << c; }
      if (!mask || mask === 255) continue;
      for (const [a, b] of EDGE) { const u = d[a], v = d[b]; if (u < 0 === v < 0) continue; const s = u / (u - v); px += mix(a & 1, b & 1, s); py += mix(a >> 1 & 1, b >> 1 & 1, s); pz += mix(a >> 2, b >> 2, s); cnt++; }
      id[at(i, j, k)] = P.length / 3;
      P.push(lo[0] + (i + px / cnt) * h, lo[1] + (j + py / cnt) * h, lo[2] + (k + pz / cnt) * h);
    }
    if (!(++t % 8)) yield;
  }
  /* a square for every grid edge the surface crosses */
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = at(i, j, k), a = D[o];
    for (let ax = 0; ax < 3; ax++) {
      const b = D[o + step[ax]]; if (a < 0 === b < 0) continue;
      const u = step[(ax + 1) % 3], v = step[(ax + 2) % 3], q = [id[o], id[o - u], id[o - u - v], id[o - v]];
      if (q.some(x => x < 0)) continue;
      if (a < 0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  yield;
  /* onto the surface exactly, then the direction it faces */
  const p = new Float32Array(P), N = new Float32Array(p.length), e = h * .35, m = p.length / 3;
  const grad = (x, y, z) => {
    const a = sd(x + e, y - e, z - e), b = sd(x - e, y - e, z + e), c = sd(x - e, y + e, z - e), d = sd(x + e, y + e, z + e);
    const gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d, l = sqrt(gx * gx + gy * gy + gz * gz) || 1; return [gx / l, gy / l, gz / l, l / (4 * e)];
  };
  for (let i = 0; i < m; i++) {
    let x = p[3 * i], y = p[3 * i + 1], z = p[3 * i + 2], g;
    for (let s = 0; s < 2; s++) { g = grad(x, y, z); const d = sd(x, y, z) / max(.5, g[3]); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; }
    p[3 * i] = x; p[3 * i + 1] = y; p[3 * i + 2] = z; N[3 * i] = g[0]; N[3 * i + 1] = g[1]; N[3 * i + 2] = g[2];
    if (i % 600 === 599) yield;
  }
  return {P:p, N, I:new Uint16Array(I)};
}
const EDGE = []; for (let a = 0; a < 8; a++) for (const s of [1, 2, 4]) if (!(a & s)) EDGE.push([a, a | s]);
/* how open to the sky each point is: 1 in the open, less in a crease */
export function* skyOf(sd, M, reach = 14) {
  const {P, N} = M, m = P.length / 3, A = new Float32Array(m);
  for (let i = 0; i < m; i++) {
    let o = 0, w = 1, s = 0;
    for (let k = 1; k <= 4; k++) { const t = reach * k / 4, d = sd(P[3 * i] + N[3 * i] * t, P[3 * i + 1] + N[3 * i + 1] * t, P[3 * i + 2] + N[3 * i + 2] * t); o += w * clamp((t - d) / t, 0, 1); s += w; w *= .7; }
    A[i] = clamp(1 - o / s, 0, 1);
    if (i % 900 === 899) yield;
  }
  return A;
}

/* a sheet swept along a line, like a leaf or a petal: at(u, v) gives a point (u along it 0 to 1, v across it -1 to 1) and
   thick(u, v) how thick it is there. Two skins, joined at the edges */
export function sheet(at, thick, nu = 20, nv = 10) {
  const P = [], N = [], UV = [], I = [], e = 1e-3;
  for (const side of [1, -1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv * 2 - 1, p = at(u, v), a = at(min(1, u + e), v), b = at(max(0, u - e), v), c = at(u, min(1, v + e)), d = at(u, max(-1, v - e));
    const s = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = hypot(...n) || 1; n = n.map(x => x / l * side);
    const w = thick(u, v) * .5; P.push(p[0] + n[0] * w, p[1] + n[1] * w, p[2] + n[2] * w); N.push(...n); UV.push(u, v * side);
  }
  const row = nv + 1, half = (nu + 1) * row;
  for (const s of [0, 1]) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = s * half + i * row + j, b = a + row; if (s) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); }
  const edge = (a, b) => I.push(a, b, a + half, b, b + half, a + half);
  for (let i = 0; i < nu; i++) { edge((i + 1) * row, i * row); edge(i * row + nv, (i + 1) * row + nv); }
  for (let j = 0; j < nv; j++) { edge(j, j + 1); edge(nu * row + j + 1, nu * row + j); }
  return {P:new Float32Array(P), N:new Float32Array(N), UV:new Float32Array(UV), I:new Uint16Array(I)};
}
/* a ball, for eyes: its points are where they'd be on a ball of radius 1 */
export function ball(n = 24, m = 16) {
  const P = [], I = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, b = j / m * Math.PI; P.push(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  return {P:new Float32Array(P), N:new Float32Array(P), I:new Uint16Array(I)};
}
/* runs a generator to the end, straight away */
export function now(g) { for (;;) { const r = g.next(); if (r.done) return r.value; } }
export {exp};
