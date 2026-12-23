/* Gets a photo or screenshot of a page ready to be read (js/ocr.js): makes it a sensible size, evens out shadows, straightens
   it, and takes out the lines of tables, which get mistaken for letters. All on this device, on a canvas.
   smaller() is for photos sent to Claude: a JPEG no bigger than it needs to read them. */
const SIDE = 2200;
const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pen = c => c.getContext('2d', {willReadFrequently:true});

/* how far the page is turned, in radians: the angle at which its words and lines fall into the neatest rows */
function tilt(px, w, h) {
  const k = Math.max(1, Math.round(w / 700)), xs = [], ys = [];
  for (let y = 0; y < h; y += k) for (let x = 0; x < w; x += k) if (px[y * w + x] < 110) { xs.push(x / k); ys.push(y / k); }
  if (xs.length < 200) return 0;
  const H = Math.ceil(h / k), pad = Math.ceil(w / k * .16), rows = new Float32Array(H + 2 * pad), step = Math.max(1, Math.floor(xs.length / 40000));
  const score = a => { rows.fill(0); const t = Math.tan(a); for (let i = 0; i < xs.length; i += step) rows[Math.round(ys[i] - xs[i] * t) + pad]++; let s = 0; for (let i = 1; i < rows.length; i++) { const d = rows[i] - rows[i - 1]; s += d * d; } return s; };
  let best = 0, top = score(0) * 1.02; const deg = Math.PI / 180;
  for (let a = -8; a <= 8; a += .5) { const s = score(a * deg); if (s > top) { top = s; best = a; } }
  for (const d of [.25, .1, .05]) for (const a of [best - 2 * d, best - d, best + d, best + 2 * d]) { const s = score(a * deg); if (s > top) { top = s; best = a; } }
  return best * deg;
}
/* the ruled lines of a table: dark runs far longer than any stroke of a letter, across and down */
function unrule(px, w, h) {
  const min = Math.round(Math.max(w, h) * .034), out = new Uint8Array(w * h);
  const run = (at, n, step) => { let s = -1, gap = 0; for (let i = 0; i <= n; i++) { const dark = i < n && px[at + i * step] < 150; if (dark) { if (s < 0) s = i; gap = 0; } else if (s >= 0 && (++gap > 2 || i === n)) { const e = i - gap; if (e - s >= min) for (let j = s; j <= e; j++) out[at + j * step] = 1; s = -1; gap = 0; } } };
  for (let y = 0; y < h; y++) run(y * w, w, 1);
  for (let x = 0; x < w; x++) run(x, h, w);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (out[i]) for (const j of [i, i - 1, i + 1, i - w, i + w]) px[j] = 255; }
}
export async function smaller(file, side = 2000) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;   // a picture on the page is always turned the right way up
  try {
    const b = await img.decode().then(() => img, () => createImageBitmap(file)), w = b.naturalWidth || b.width, h = b.naturalHeight || b.height;
    const k = Math.min(1, side / Math.max(w, h)), c = board(Math.round(w * k), Math.round(h * k));
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return (await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9))) || file;
  } catch (e) { return file; } finally { URL.revokeObjectURL(url); }
}
export async function tidyPhoto(file) {
  const b = await createImageBitmap(file), k = Math.min(2, SIDE / Math.max(b.width, b.height)), w = Math.round(b.width * k), h = Math.round(b.height * k);
  let c = board(w, h), g = pen(c); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, w, h); b.close?.();
  let img = g.getImageData(0, 0, w, h), d = img.data, sum = 0; const px = new Uint8ClampedArray(w * h);
  for (let i = 0; i < px.length; i++) { const v = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; px[i] = v; sum += v; }
  if (sum / px.length < 100) for (let i = 0; i < px.length; i++) px[i] = 255 - px[i];   // light words on a dark screen
  /* the brightness of the paper in each part of the picture, so shadows can be taken out */
  const B = 40, bw = Math.ceil(w / B), bh = Math.ceil(h / B), paper = new Float32Array(bw * bh);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    let s = 0, n = 0, s2 = 0, n2 = 0; const x1 = Math.min(w, (bx + 1) * B), y1 = Math.min(h, (by + 1) * B);
    for (let y = by * B; y < y1; y += 2) for (let x = bx * B; x < x1; x += 2) { s += px[y * w + x]; n++; }
    const m = s / n; for (let y = by * B; y < y1; y += 2) for (let x = bx * B; x < x1; x += 2) { const v = px[y * w + x]; if (v >= m) { s2 += v; n2++; } }
    paper[by * bw + bx] = Math.max(40, s2 / n2);
  }
  for (let y = 0; y < h; y++) {
    const fy = Math.min(bh - 1, Math.max(0, y / B - .5)), y0 = Math.floor(fy), yb = Math.min(bh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(bw - 1, Math.max(0, x / B - .5)), x0 = Math.floor(fx), xb = Math.min(bw - 1, x0 + 1), tx = fx - x0;
      const p = (paper[y0 * bw + x0] * (1 - tx) + paper[y0 * bw + xb] * tx) * (1 - ty) + (paper[yb * bw + x0] * (1 - tx) + paper[yb * bw + xb] * tx) * ty;
      px[y * w + x] = (px[y * w + x] / p * 255 - 70) * 1.6;
    }
  }
  const show = () => { for (let i = 0; i < px.length; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = px[i]; d[i * 4 + 3] = 255; } g.putImageData(img, 0, 0); };
  const a = tilt(px, w, h); show();
  if (Math.abs(a) > .002) {
    const c2 = board(w, h), g2 = pen(c2); g2.fillStyle = '#fff'; g2.fillRect(0, 0, w, h); g2.imageSmoothingQuality = 'high';
    g2.translate(w / 2, h / 2); g2.rotate(-a); g2.drawImage(c, -w / 2, -h / 2); c.width = 0; c = c2; g = g2; g.setTransform(1, 0, 0, 1, 0, 0);
    img = g.getImageData(0, 0, w, h); d = img.data; for (let i = 0; i < px.length; i++) px[i] = d[i * 4];
  }
  unrule(px, w, h); show();
  return c;
}
