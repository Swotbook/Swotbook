/* Reading the words in photos of notes, on this device. Nothing is uploaded: the photo stays in the browser.
   The reader is Tesseract (open source). It loads from a CDN, pinned to one version, the first time you scan
   (about 7 MB, which the browser then keeps), and reads printed or typed text best. */
import { tidyPhoto } from './tidyphoto.js';
import { prose } from './layout.js';
const V = '7.0.0', CDN = 'https://cdn.jsdelivr.net/npm/';
const LIB = CDN + `tesseract.js@${V}/dist/tesseract.min.js`, LIB_SRI = 'sha384-2BQ3U3OdKOb0Uczxqr41I9UvZkzr4V9Hv8uSzMMZAlmhsFClvdZX5wi5fDCzG+tM';
const PATHS = {workerPath:CDN + `tesseract.js@${V}/dist/worker.min.js`, corePath:CDN + `tesseract.js-core@${V}`, langPath:CDN + '@tesseract.js-data/eng@1.0.0/4.0.0_best_int'};
let lib = null;
function load() {
  return lib ||= new Promise((ok, no) => {
    if (window.Tesseract) return ok(window.Tesseract);
    const s = document.createElement('script');
    s.src = LIB; s.integrity = LIB_SRI; s.crossOrigin = 'anonymous';
    s.onload = () => window.Tesseract ? ok(window.Tesseract) : no(new Error('reader'));
    s.onerror = () => { lib = null; s.remove(); no(new Error('reader')); };
    document.head.append(s);
  });
}
/* a photo tidied up, as the bytes of a PNG */
async function bytes(file) {
  const c = await tidyPhoto(file).catch(() => null), b = c ? await new Promise(ok => c.toBlob(ok)) : file;
  return new Uint8Array(await (b || file).arrayBuffer());
}
/* reads each photo in turn, once for each mode. onStep({i, n, p, ready}) reports progress: p from 0 to 1.
   Once it's stopped the reader never answers, so nothing here waits for it: gone fails instead */
async function read(files, {onStep, signal, modes = [''], want}, take) {
  let i = 0, m = 0, stop; const n = files.length, gone = new Promise((_, no) => { stop = () => no({code:'cancelled'}); }), or = p => Promise.race([gone, p]);
  gone.catch(() => {}); signal?.addEventListener('abort', stop); if (signal?.aborted) stop();
  let made;
  try {
    const T = await or(load()), out = [];
    made = T.createWorker('eng', 1, {...PATHS, logger:x => { if (x.status === 'recognizing text') onStep?.({i, n, p:(m + (x.progress || 0)) / modes.length, ready:true}); else onStep?.({i, n, p:0, ready:false}); }});
    const w = await or(made);
    for (; i < n; i++) {
      const img = await or(bytes(files[i])), got = [];
      for (m = 0; m < modes.length; m++) { if (modes[m]) await or(w.setParameters({tessedit_pageseg_mode:modes[m]})); got.push(take((await or(w.recognize(img, {}, want))).data)); }
      out.push(got);
    }
    return out;
  } finally { signal?.removeEventListener('abort', stop); made?.then(w => w.terminate(), () => {}); }
}
/* the text in photos of notes, in order, with each paragraph and bullet on a line of its own */
export const readPhotos = async (files, o = {}) => { const got = (await read(files, {...o, modes:['3'], want:{text:true, blocks:true}}, d => [words(d, true), d.text.trim()])).flat(); return prose(got.map(g => g[0])) || got.map(g => g[1]).filter(Boolean).join('\n\n'); };
/* the words in each photo and where they are, for js/layout.js: a timetable means nothing without its columns. Each photo is
   read two ways, as a page and as scattered words, so one can catch what the other misses → [the pages, the pages again] */
export const readWords = async (files, o = {}) => { const got = await read(files, {...o, modes:['3', '11'], want:{text:true, blocks:true}}, words); return [0, 1].map(j => got.map(g => g[j])); };
/* notes: keeps dashes, equals signs and bullets (often read as « or e), evens out the size of the letters, and leaves out specks read as letters */
function words(d, notes) {
  let L = (d.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines)); const tilt = l => (l.baseline.y1 - l.baseline.y0) / (l.baseline.x1 - l.baseline.x0 || 1), size = l => (l.bbox.y1 - l.bbox.y0) * .8;
  const long = L.filter(l => l.baseline.x1 - l.baseline.x0 > (l.bbox.y1 - l.bbox.y0) * 4).map(tilt).sort((a, b) => a - b), k = long[long.length >> 1] || 0;
  if (notes) L = L.filter(l => l.words.some(w => /[a-z]{3}|\d/i.test(w.text) && w.confidence > 50));
  const hs = L.map(size).sort((a, b) => a - b), usual = hs[hs.length >> 1];
  return L.flatMap(l => l.words.filter(w => /[a-z0-9]/i.test(w.text) || notes && /^[-–—=→:+•«»*¢©®°·>]$/.test(w.text)).map((w, i) => {
    const x = w.bbox.x0, mid = (x + w.bbox.x1) / 2, y = l.baseline.y0 + (mid - l.baseline.x0) * tilt(l), h = size(l);
    const s = w.text.replace(/^[|[\]{}_]+|[|[\]{}_]+$/g, ''), dot = notes && !i && l.words.length > 2 && /^[«»*¢©®°·>eo]$/.test(s);
    return {s:dot ? '•' : s, x, w:w.bbox.x1 - x, y:y - k * mid, h:notes && Math.abs(h - usual) < usual * .35 ? usual : h, sp:true};
  }));
}
