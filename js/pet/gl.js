/* Draws the pets in 3D with WebGL. One hidden canvas draws every pet on the page; each pet's own canvas gets a copy.
   A pet is a mesh with bones (js/pet/models.js), lit by a warm light over your left shoulder, a soft sky and a light from
   behind. Fur is drawn as thin shells, each with fewer hairs than the last; eyes, lids and mouths are worked out for each
   pixel, so they stay sharp at any size and can take any shape in between. */
export const BONES = 20;
const VS = `
attribute vec3 aP; attribute vec3 aN; attribute vec4 aC; attribute vec4 aB; attribute float aS;      // aS: which layer of fur, 0 (the skin) to 1 (the tips)
uniform vec4 uB[${BONES * 3}]; uniform vec4 uCam; uniform vec2 uVan; uniform float uDist; uniform float uFur; uniform vec3 uComb; uniform vec4 uGrip; uniform vec3 uPaw;
varying vec3 vR; varying vec3 vN; varying vec3 vV; varying vec4 vC; varying float vF; varying float vG; varying float vS;
void main() {
  int a = int(aB.x + .5), b = int(aB.y + .5); float w = aB.z / 255.;
  vec4 r0 = uB[a * 3] * w + uB[b * 3] * (1. - w), r1 = uB[a * 3 + 1] * w + uB[b * 3 + 1] * (1. - w), r2 = uB[a * 3 + 2] * w + uB[b * 3 + 2] * (1. - w);
  vec4 p = vec4(aP, 1.);
  vec3 P = vec3(dot(r0, p), dot(r1, p), dot(r2, p)), N = normalize(vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN)));
  vF = aB.w / 255.;
  float len = uFur * vF;
  P += normalize(N + uComb * aS) * len * aS;
  vS = aS; vR = aP; vN = N; vV = P; vC = aC;
  vG = aB.x == uGrip.x || aB.x == uGrip.y ? w : aB.y == uGrip.x || aB.y == uGrip.y ? 1. - w : 0.;
  vG *= 1. - smoothstep(1.5, 3.5, (uPaw.x - abs(aP.x)) * .88 + (aP.y - uPaw.y) * .46);      // only the paw itself hangs over the edge, not the arm behind it
  float k = 1. - P.z / uDist;
  gl_Position = vec4(((uVan.x - uCam.x) * k + P.x - uVan.x) / uCam.z, ((uVan.y - uCam.y) * k + P.y - uVan.y) / uCam.w, -P.z / 260. * k, k);
}`;
/* the light every surface shares */
const LIGHT = `
precision highp float;
uniform float uLine; uniform float uPx; uniform float uGlow;
varying vec3 vR; varying vec3 vN; varying vec3 vV; varying vec4 vC; varying float vF; varying float vG; varying float vS;
const vec3 KEY = vec3(-.46, .68, .57), BACK = vec3(.72, .42, -.55);
float sq(float x) { return x * x; }
void ledge() { if (vV.y < uLine && vG < .5) discard; }
/* c: the colour, n: which way it faces, sky: how open it is, soft: how far light wraps round it, v: velvet */
vec3 lit(vec3 c, vec3 n, float sky, float soft, float v) {
  float k = max(0., (dot(n, KEY) + soft) / (1. + soft)), up = n.y * .5 + .5, face = clamp(n.z, 0., 1.);
  k *= mix(.55, 1., sky);
  vec3 warm = mix(c * c * 1.15 + c * .12, c, smoothstep(0., .75, k));          // shadows keep their colour, as if light came through
  vec3 l = vec3(1.42, 1.33, 1.2) * k + mix(vec3(.4, .33, .3), vec3(.5, .56, .66), up) * mix(.45, 1., sky);
  float edge = pow(1. - face, 2.6), b = max(0., dot(n, BACK) + .35);
  return warm * l + (c * .6 + .035) * edge * (b * 1.5 + v) * mix(.4, 1., sky);
}
vec3 out_(vec3 c) { return pow(1. - exp(-1.22 * max(c, 0.)), vec3(1. / 2.2)); }
`;
/* skin and fur, with the soft parts of the face: mouth, brows and blush */
const SKIN = LIGHT + `
uniform float uFur; uniform vec3 uPal[4]; uniform float uFace; uniform float uDens; uniform float uSoft; uniform float uGloss;
uniform vec4 uM1; uniform vec4 uM2; uniform vec4 uBrow; uniform vec4 uBrow2; uniform vec4 uCheek; uniform vec3 uLip; uniform vec4 uScale;
float hash(vec3 p) { p = fract(p * vec3(.1031, .11369, .13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
/* the mouth: uM1 = middle x, corner height, half width, smile (how far the middle hangs below the corners);
   uM2 = how far it opens, how round it is, where on the face it starts (z), teeth */
vec2 mouth(vec2 p) {
  float t = (p.x - uM1.x) / uM1.z, a = clamp(1. - t * t, 0., 1.), r = mix(a, sqrt(a), .35 + .65 * uM2.y);
  float up = uM1.y - uM1.w * r + uM2.y * uM2.x * .5 * r, dn = up - uM2.x * mix(r, sqrt(a), .5) * (1. + .0 * uM2.y);
  float side = (abs(t) - 1.) * uM1.z;
  float inn = min(up - p.y, p.y - dn);
  float d = side > 0. ? length(vec2(side, p.y - uM1.y)) : -inn / sqrt(1. + sq(2. * t * uM1.w / uM1.z) * (1. - uM2.y));
  return vec2(d, (p.y - dn) / max(.01, up - dn));
}
float brow(vec2 p, float s, float raise, float tilt) {
  vec2 q = vec2(p.x * s - uBrow.x, p.y - uBrow.y - raise); float t = q.x / uBrow.z;
  float y = -1.6 * t * t + tilt * t, w = uBrow.w * (1. - .45 * t * t);
  return max(abs(q.y - y) - w, (abs(t) - 1.) * uBrow.z);
}
void main() {
  ledge();
  vec3 n = normalize(vN); float a = 1., hair = 1.;
  vec3 c = uPal[0] * max(0., 1. - vC.r - vC.g - vC.b) + uPal[1] * vC.r + uPal[2] * vC.g + uPal[3] * vC.b;
  vec2 q = vR.xy; float front = uFace * step(uM2.z, vR.z) * step(44., vR.y);
  if (front > .5) {
    float pink = exp(-(sq((abs(q.x) - uCheek.x) / uCheek.z) + sq((q.y - uCheek.y) / (uCheek.z * .72))) * 1.6);
    c = mix(c, vec3(.93, .27, .3), pink * uCheek.w * .62);
    float b = min(brow(q, -1., uBrow2.x, uBrow2.z), brow(q, 1., uBrow2.y, uBrow2.z));
    c = mix(c, uPal[2] * .42, (1. - smoothstep(-.5, .9, b)) * uBrow2.w);
  }
  if (vS > 0.) {
    if (vF * uFur < .08) discard;
    float clump = .5 + .5 * sin(vR.x * .55 + 2. * sin(vR.y * .31)) * sin(vR.y * .62 + 1.7 * sin(vR.z * .4 + vR.x * .2));
    /* hairs: one in each small cell of space, thinner towards its tip; clumps of them are longer or shorter, lighter or darker */
    vec3 g = mat3(.8, .36, -.48, -.6, .48, -.64, 0., .8, .6) * vR * uDens + .35 * sin(vR.yzx * 1.9), id = floor(g); float h = hash(id);
    vec3 off = (vec3(h, fract(h * 57.3), fract(h * 113.7)) - .5) * .55; float r = length(fract(g) - .5 - off);
    float tall = (.45 + .55 * fract(h * 91.7)) * (.72 + .28 * clump);
    a = 1. - smoothstep(.55, 1., r / max(.05, .95 * sqrt(max(0., 1. - vS / tall))));
    if (front > .5) a *= smoothstep(.2, 1.6, mouth(q).x);
    if (a < .06) discard;
    hair = mix(.7, 1.16, vS) * (.9 + .2 * fract(h * 37.1)) * (.94 + .12 * clump);
  } else if (uFur > 0.) hair = mix(1., .7, vF);
  float sky = vC.a;
  if (uScale.x > 0.) {
    /* small rounded scales, and wide plates across a pale tummy */
    vec3 g = vR * uScale.y, b = vec3(9.), at; float d1 = 9., d2 = 9.;
    for (int i = 0; i < 8; i++) { vec3 o3 = vec3(mod(float(i), 2.), mod(floor(float(i) / 2.), 2.), floor(float(i) / 4.)), id = floor(g - .5) + o3; float h = hash(id); vec3 v = id + .5 + (vec3(h, fract(h * 57.3), fract(h * 113.7)) - .5) * .5 - g; float e = dot(v, v); if (e < d1) { d2 = d1; d1 = e; at = v; } else d2 = min(d2, e); }
    float groove = 1. - smoothstep(.02, .3, sqrt(d2) - sqrt(d1)), sc = uScale.x * (1. - vC.r);
    n = normalize(n - at * .55 * sc); c *= 1. - .16 * groove * sc;
    float y = fract(vR.y / uScale.z + .02 * sq(vR.x / 6.)), line = smoothstep(.0, .12, y) * smoothstep(.34, .12, y), pl = vC.r * (1. - front) * uScale.w; if (vR.y > 45.) pl = 0.;
    c *= 1. - .22 * line * pl; n = normalize(n + vec3(0., .35 * (smoothstep(.12, .3, y) * smoothstep(.6, .3, y) - line), 0.) * pl);
  }
  vec3 o = lit(c * hair, n, sky, uSoft, uFur > 0. ? .5 : .12);
  if (uGloss > 0. && vS == 0.) { vec3 H = normalize(KEY + vec3(0., 0., 1.)); o += uGloss * (pow(max(0., dot(n, H)), 42.) * .55 + pow(max(0., dot(n, H)), 9.) * .1) * sky; }
  if (front > .5 && vS == 0.) {
    vec2 m = mouth(q); float open = smoothstep(.6, 2.2, uM2.x), lw = mix(.95, .6, open);
    float in_ = (1. - smoothstep(-uPx, uPx, m.x)) * open, line = 1. - smoothstep(lw - uPx, lw + uPx, abs(m.x));
    float t = (q.x - uM1.x) / uM1.z, floor_ = uM1.y - uM1.w - uM2.x * (1. - .5 * uM2.y);
    vec3 deep = mix(vec3(.3, .035, .05), vec3(.09, .008, .014), smoothstep(.2, 1., m.y));
    float tg = 1. - smoothstep(-.12, .12, length(vec2(t / .72, (q.y - floor_) / max(.5, uM2.x * .55))) - 1.);
    deep = mix(deep, vec3(.86, .2, .24) * (.62 + .4 * clamp(1. - m.y, 0., 1.)), tg * (1. - .85 * uM2.y));
    float th = (1. - smoothstep(.2 - .06, .2 + .06, 1. - m.y)) * (1. - smoothstep(.62, .74, abs(t))) * uM2.w; deep = mix(deep, vec3(.93, .9, .86), th);
    o = mix(o, deep, in_); o = mix(o, uLip, line * mix(.92, .75, open));
    o *= 1. - .16 * (1. - smoothstep(0., 2.6, m.x - lw)) * (1. - in_);
  }
  gl_FragColor = vec4(out_(o) * a, a);
}`;
/* shiny or matt things: leaves, horns, claws, clothes, the parachute. uMat = gloss, how much light comes through, velvet, ribs */
const HARD = LIGHT + `
uniform vec3 uPal[4]; uniform vec4 uMat; uniform float uAlpha;
void main() {
  ledge();
  vec3 n = normalize(vN);
  vec3 c = uPal[0] * max(0., 1. - vC.r - vC.g - vC.b) + uPal[1] * vC.r + uPal[2] * vC.g + uPal[3] * vC.b;
  vec3 o = lit(c, n, vC.a, .3 + .4 * uMat.y, uMat.z);
  o += c * uMat.y * (max(0., dot(-n, KEY)) * .75 + max(0., dot(n, BACK)) * .5);
  vec3 H = normalize(KEY + vec3(0., 0., 1.)); float s = max(0., dot(n, H));
  o += uMat.x * (pow(s, 60.) * .9 + pow(s, 12.) * .16) * vC.a;
  gl_FragColor = vec4(out_(o), 1.) * uAlpha;
}`;
/* an eye. uLid = how far the top lid is up, how far the bottom one is down (1 = out of sight), the line they meet on (its height
   and its curve: + for a happy ^, - for sleep), uLook = where it looks and how big the pupil is, uTilt = how far the top lid slopes */
const EYE = LIGHT + `
uniform vec4 uLid; uniform vec4 uLook; uniform vec3 uIris[3]; uniform vec3 uSkin; uniform vec3 uLash; uniform vec2 uTilt; uniform vec2 uR; uniform vec3 uSclera; uniform float uSlit;
void main() {
  ledge();
  vec3 q = vR; vec2 p = q.xy; float px = uPx / uR.x;
  vec3 n = normalize(vN);
  float meet = uLid.z + uLid.w * p.x * p.x, rim = sqrt(max(0., 1. - p.x * p.x));
  float top = mix(meet, rim * 1.04 + uTilt.x * p.x - uTilt.y, uLid.x), bot = mix(meet, -rim * 1.04, uLid.y);
  /* the ball: white, a wide iris that's lighter opposite the light, a soft pupil */
  vec3 g = normalize(vec3(uLook.xy, 1.)); float ang = acos(clamp(dot(normalize(vec3(q.xy, max(q.z, 0.))), g), -1., 1.));
  vec3 up = normalize(vec3(-.45, .8, .4) - g * dot(vec3(-.45, .8, .4), g)); float lo = dot(normalize(q - g * dot(q, g) + 1e-4), up);
  float ir = uLook.w, aa = px * 1.2; vec2 pq = q.xy - g.xy; float pu = uLook.z * ir * mix(uSlit, 1., abs(pq.y) / (length(pq) + .001));
  vec3 iris = mix(uIris[0], uIris[1], smoothstep(.25, -.95, lo) * smoothstep(pu * .8, ir, ang));
  iris = mix(iris, uIris[2], smoothstep(ir * .8, ir, ang) * .85);
  vec3 c = mix(iris, vec3(.004, .004, .006), 1. - smoothstep(pu - .1, pu + .06, ang));
  c = mix(c, uSclera * (1. - .28 * smoothstep(.55, 1., length(p))), smoothstep(ir - aa, ir + aa, ang));
  float shade = smoothstep(-.02, .62, top - p.y);                                   // the lid's shadow on the ball
  c *= mix(.34, 1., shade) * (.72 + .5 * max(0., dot(n, KEY)));
  /* reflections: a window, a smaller light low on the other side, and the sky round the edge */
  vec2 w = p - vec2(-.3, .36) - uLook.xy * .1; float win = 1. - smoothstep(.0, 1., (length(w * vec2(1., .84)) - .235) / max(px * 1.4, .03));
  vec2 w2 = p - vec2(.33, -.36) - uLook.xy * .12; float dot2 = 1. - smoothstep(.0, 1., (length(w2) - .1) / max(px * 1.4, .05));
  c += vec3(1.) * win * .97 + vec3(.8, .9, 1.) * dot2 * .5;
  c += vec3(.55, .7, .9) * pow(1. - clamp(n.z, 0., 1.), 3.) * .22 * smoothstep(-.3, .7, n.y);
  /* the lids, and the dark line along the top one */
  float dt = p.y - top, db = bot - p.y, lid = max(dt, db), cov = smoothstep(-px, px, lid);
  vec3 sk = lit(uSkin, n, .93, .45, .1);
  sk *= 1. - .22 * smoothstep(.3, .0, lid);
  vec3 o = mix(c, sk, cov);
  float shut = 1. - clamp((top - bot) * 1.6, 0., 1.), lw = mix(.085, .15, shut);
  float ln = 1. - smoothstep(lw - px, lw + px, abs(dt - lw * .35)); ln *= smoothstep(1.02, .9, length(vec2(p.x, min(p.y, 0.) * .2)));
  float lb = (1. - smoothstep(.03, .03 + 2. * px, abs(db))) * .55 * step(bot, top);
  o = mix(o, uLash, max(ln, lb));
  float edge = smoothstep(.9, 1.0, length(p)); o = mix(o, uLash, edge * (1. - cov) * .9);
  gl_FragColor = vec4(out_(o), 1.);
}`;
/* flames: pale yellow in the middle by the nozzle, orange round the outside, red at the tips */
const FLAME = LIGHT + `
uniform vec3 uPal[4]; uniform float uAlpha;
void main() {
  float f = clamp(normalize(vN).z, 0., 1.), t = vC.r, q = t + (1. - f) * .55;
  vec3 c = mix(uPal[1], uPal[0], smoothstep(.12, .62, q)); c = mix(c, uPal[2], smoothstep(.6, 1.15, q));
  float a = smoothstep(.0, .5, f) * (1. - smoothstep(.55, 1., t)) * uAlpha; gl_FragColor = vec4(pow(c, vec3(1. / 2.2)) * a, a);
}`;

const ATTR = ['aP', 'aN', 'aC', 'aB', 'aS'];
class Gl {
  constructor() {
    this.c = document.createElement('canvas');
    const g = this.g = this.c.getContext('webgl', {alpha:true, antialias:true, premultipliedAlpha:true, depth:true, stencil:false, powerPreference:'low-power'});
    if (!g) return;
    const d = g.getExtension('WEBGL_debug_renderer_info');
    /* no graphics card: drawn by the processor, so with less fur and fewer frames */
    this.slow = !!d && /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(d.UNMASKED_RENDERER_WEBGL) || '');
    this.max = Math.min(2048, g.getParameter(g.MAX_RENDERBUFFER_SIZE));
    this.par = g.getExtension('KHR_parallel_shader_compile'); this.many = g.getExtension('ANGLE_instanced_arrays');
    this.lost = false; this.made = 0;
    this.c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    this.c.addEventListener('webglcontextrestored', () => { this.lost = false; this.made++; this.build(); });
    this.build();
  }
  build() {
    const g = this.g; this.P = {}; this.w = this.h = 0; this.steps = {};
    for (const [k, fs] of Object.entries({skin:SKIN, hard:HARD, eye:EYE, flame:FLAME})) {
      const p = g.createProgram();
      for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const sh = g.createShader(t); g.shaderSource(sh, s); g.compileShader(sh); g.attachShader(p, sh); }
      ATTR.forEach((a, i) => g.bindAttribLocation(p, i, a));
      g.linkProgram(p); this.P[k] = {p, u:null};
    }
  }
  /* have the shaders been made yet? (asking too early would hold the page up) */
  ready() {
    if (!this.g || this.lost) return false;
    if (this.done === this.made) return true;
    const g = this.g;
    if (this.par) for (const k in this.P) if (!g.getProgramParameter(this.P[k].p, this.par.COMPLETION_STATUS_KHR)) return false;
    for (const k in this.P) {
      const P = this.P[k];
      if (!g.getProgramParameter(P.p, g.LINK_STATUS)) { if (!g.isContextLost()) { this.bad = k + ': ' + g.getAttachedShaders(P.p).map(s => g.getShaderInfoLog(s)).join(' ') + g.getProgramInfoLog(P.p); console.warn('3D pets:', this.bad); } this.g = null; return false; }
      P.u = {}; const n = g.getProgramParameter(P.p, g.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = g.getActiveUniform(P.p, i), nm = a.name.replace('[0]', ''); P.u[nm] = {l:g.getUniformLocation(P.p, a.name), t:a.type}; }
    }
    this.done = this.made; return true;
  }
  /* a mesh in the graphics card's memory: {P, N, C (4 bytes a point), B (4 bytes: two bones, how much of the first, fur), I} */
  load(m) {
    if (m.gl && m.gl.made === this.made) return m.gl;
    const g = this.g, n = m.P.length / 3, buf = new ArrayBuffer(n * 32), f = new Float32Array(buf), b = new Uint8Array(buf);
    for (let i = 0; i < n; i++) { f.set([m.P[3 * i], m.P[3 * i + 1], m.P[3 * i + 2], m.N[3 * i], m.N[3 * i + 1], m.N[3 * i + 2]], i * 8); for (let j = 0; j < 4; j++) { b[i * 32 + 24 + j] = m.C[4 * i + j]; b[i * 32 + 28 + j] = m.B[4 * i + j]; } }
    const v = g.createBuffer(), e = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, v); g.bufferData(g.ARRAY_BUFFER, buf, g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.I, g.STATIC_DRAW);
    return m.gl = {v, e, n:m.I.length, made:this.made};
  }
  free(m) { if (m.gl && this.g && m.gl.made === this.made) { this.g.deleteBuffer(m.gl.v); this.g.deleteBuffer(m.gl.e); } m.gl = null; }
  use(k, u) { const P = this.P[k]; if (this.cur !== P) { this.cur = P; this.g.useProgram(P.p); } this.set(u); }
  set(u) {
    const g = this.g, U = this.cur.u;
    for (const k in u) {
      const x = U[k], v = u[k]; if (!x || v == null) continue;
      if (x.t === g.FLOAT) g.uniform1f(x.l, v); else if (x.t === g.FLOAT_VEC2) g.uniform2fv(x.l, v); else if (x.t === g.FLOAT_VEC3) g.uniform3fv(x.l, v); else g.uniform4fv(x.l, v);
    }
  }
  bind(m) {
    const g = this.g, b = this.load(m); if (this.on === b) return b; this.on = b;
    g.bindBuffer(g.ARRAY_BUFFER, b.v); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b.e);
    for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i);
    g.vertexAttribPointer(0, 3, g.FLOAT, false, 32, 0); g.vertexAttribPointer(1, 3, g.FLOAT, false, 32, 12);
    g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 32, 24); g.vertexAttribPointer(3, 4, g.UNSIGNED_BYTE, false, 32, 28);
    return b;
  }
  /* start a picture w x h pixels, showing the box centred on cam (x, y) and reaching cam (w, h) either way, in pet units */
  begin(w, h, all) {
    const g = this.g, W = Math.min(this.max, w), H = Math.min(this.max, h), c = this.c;
    if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); this.big = 0; }
    /* a large picture was drawn a while ago: back to a small canvas, since copying from a large one takes longer */
    else if (c.width * c.height > 3 * W * H && c.width * c.height > 2e5) { if (++this.big > 150) { c.width = W; c.height = H; this.big = 0; } } else this.big = 0;
    this.w = W; this.h = H; this.on = this.cur = null; this.all = all;
    g.viewport(0, this.c.height - H, W, H); g.enable(g.SCISSOR_TEST); g.scissor(0, this.c.height - H, W, H);
    g.clearColor(0, 0, 0, 0); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.disable(g.CULL_FACE); g.disable(g.BLEND);
  }
  /* layers: the mesh this many times over, each a little further out than the last (fur). All in one go where the graphics card can */
  draw(kind, m, u, blend, layers) {
    const g = this.g; if (!m.I.length) return;
    this.use(kind, this.all); this.set(u);
    if (blend) { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(blend !== 'glow'); } else { g.disable(g.BLEND); g.depthMask(true); }
    const b = this.bind(m), X = this.many;
    if (!layers) { g.vertexAttrib1f(4, 0); g.drawElements(g.TRIANGLES, b.n, g.UNSIGNED_SHORT, 0); }
    else if (X) {
      let st = this.steps[layers]; if (!st) { st = this.steps[layers] = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, st); g.bufferData(g.ARRAY_BUFFER, Float32Array.from({length:layers}, (_, i) => (i + 1) / layers), g.STATIC_DRAW); }
      else g.bindBuffer(g.ARRAY_BUFFER, st);
      g.enableVertexAttribArray(4); g.vertexAttribPointer(4, 1, g.FLOAT, false, 0, 0); X.vertexAttribDivisorANGLE(4, 1);
      X.drawElementsInstancedANGLE(g.TRIANGLES, b.n, g.UNSIGNED_SHORT, 0, layers);
      X.vertexAttribDivisorANGLE(4, 0); g.disableVertexAttribArray(4);
    }
    else for (let i = 1; i <= layers; i++) { g.vertexAttrib1f(4, i / layers); g.drawElements(g.TRIANGLES, b.n, g.UNSIGNED_SHORT, 0); }
  }
}
let one = null;
/* the shared renderer, or null if this browser can't draw in 3D */
export function gl() { if (one === null) { try { one = new Gl(); } catch (e) { one = false; } if (one && !one.g) one = false; } return one || null; }
