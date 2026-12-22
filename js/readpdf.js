/* Reading the words in a PDF, on this device. Nothing is uploaded: the file stays in the browser.
   The reader is pdf.js (by Mozilla, open source). It loads from a CDN the first time you choose a PDF, pinned to one
   version and checked against its fingerprint, so a changed file is refused. */
import { layout, prose } from './layout.js';
const V = '5.4.624', CDN = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${V}/legacy/build/`;
const LIBS = [['pdf.worker.min.mjs', 'sha384-qU/3Yd3tQf+XgIOPVCGnmZTdZBW4IiQOzd6HTFaPAqaYjhYRQP1PARnOSe5Dowpm'], ['pdf.min.mjs', 'sha384-gODqfmmCm8sQcm/+GXB2MnmEwN/km42l7yz7UyPMxW/N1naqsTlUBbMW+4hVijhi']];
let lib = null;
const script = ([f, integrity]) => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.type = 'module'; s.src = CDN + f; s.integrity = integrity; s.crossOrigin = 'anonymous';
  s.onload = ok; s.onerror = () => { s.remove(); no(new Error('reader')); };
  document.head.append(s);
});
const load = () => lib ||= Promise.all(LIBS.map(script)).then(() => globalThis.pdfjsLib || Promise.reject(new Error('reader'))).catch(e => { lib = null; throw e; });

/* → {lines, rows (see js/layout.js), prose: the words as notes, empty: no words in it, so it's a scan, pages, pics(n) the first pages as pictures, close()} */
export async function readPdf(file, {onStep, signal, max = 40} = {}) {
  const L = await load(), doc = await L.getDocument({data:new Uint8Array(await file.arrayBuffer()), isEvalSupported:false, disableFontFace:true, verbosity:0}).promise;
  const n = Math.min(doc.numPages, max), pages = [];
  for (let p = 1; p <= n; p++) {
    if (signal?.aborted) { doc.destroy(); throw {code:'cancelled'}; }
    onStep?.({i:p - 1, n});
    const page = await doc.getPage(p), vt = page.getViewport({scale:1}).transform, words = [];
    for (const t of (await page.getTextContent()).items) {
      const s = t.str?.trim(); if (!s) continue;
      const m = L.Util.transform(vt, t.transform); if (Math.abs(m[1]) > Math.abs(m[0])) continue;   // words up the side
      const lead = /^\s*/.exec(t.str)[0].length, one = t.width / t.str.length;
      words.push({s, x:m[4] + one * lead, w:one * s.length, y:m[5], h:Math.hypot(m[2], m[3]) || t.height || 10, sp:lead > 0});
    }
    pages.push(words); page.cleanup();
  }
  const pics = async k => {
    const out = [];
    for (let p = 1; p <= Math.min(doc.numPages, k); p++) {
      const page = await doc.getPage(p), v0 = page.getViewport({scale:1}), viewport = page.getViewport({scale:Math.min(3, 2200 / Math.max(v0.width, v0.height))}), canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width); canvas.height = Math.round(viewport.height);
      await page.render({canvas, viewport}).promise;
      out.push(await new Promise(ok => canvas.toBlob(ok, 'image/jpeg', .92)));
    }
    return out.filter(Boolean);
  };
  return {...layout(pages), prose:prose(pages), empty:pages.flat().reduce((a, w) => a + w.s.length, 0) < 20, pages:doc.numPages, pics, close:() => doc.destroy()};
}
/* what to tell someone when it doesn't work */
export const pdfMsg = e => e?.name === 'PasswordException' ? 'That PDF has a password on it. Open it, then copy and paste the text instead.'
  : e?.name === 'InvalidPDFException' ? 'That file wouldn’t open as a PDF. Try downloading it again, or take a photo of it.'
  : 'Couldn’t open that PDF. Check your connection (the reader downloads the first time), or copy and paste the text instead.';
