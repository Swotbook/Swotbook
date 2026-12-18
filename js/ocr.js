/* Reading the words in photos of notes, on this device. Nothing is uploaded: the photo stays in the browser.
   The reader is Tesseract (open source). It loads from a CDN, pinned to one version, the first time you scan
   (about 7 MB, which the browser then keeps), and reads printed or typed text best. */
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
/* a big phone photo, made smaller: quicker to read and just as clear */
async function prep(file) {
  if (!window.createImageBitmap) return file;
  const b = await createImageBitmap(file), k = Math.min(1, 2200 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close?.();
  return c;
}
/* the text in each photo, in order. onStep({i, n, p, ready}) reports progress: p from 0 to 1 */
export async function readPhotos(files, {onStep, signal} = {}) {
  const T = await load(), n = files.length; let i = 0;
  const w = await T.createWorker('eng', 1, {...PATHS, logger:m => { if (m.status === 'recognizing text') onStep?.({i, n, p:m.progress || 0, ready:true}); else onStep?.({i, n, p:0, ready:false}); }});
  const stop = () => w.terminate();
  signal?.addEventListener('abort', stop);
  try {
    const out = [];
    for (; i < n; i++) {
      if (signal?.aborted) throw {code:'cancelled'};
      const img = await prep(files[i]).catch(() => files[i]);
      out.push((await w.recognize(img)).data.text.trim());
    }
    return out.filter(Boolean).join('\n\n');
  } catch (e) { throw signal?.aborted ? {code:'cancelled'} : e; }
  finally { signal?.removeEventListener('abort', stop); w.terminate().catch?.(() => {}); }
}
