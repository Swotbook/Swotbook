/* Puts the words on a page back into text, read from a PDF (js/readpdf.js) or a photo (js/ocr.js): layout() for timetables,
   prose() for notes.
   pages: for each page, its words as [{s, x, w, y, h, sp}]: the text, its left edge and width, the line it sits on, the size of
   the letters, and sp when there's a space before it.
   layout() does it two ways: `lines` as they're printed, and `rows` with each row of a table on one line, for when a cell has wrapped
   onto several. A tab marks a gap as wide as a new column. at(offset) → {x, y}: where that character is on the page. */
const PAGE = 1e4;
function builder() {
  const segs = []; let text = '';
  return {
    add(s, x, w, y) { segs.push({o:text.length, e:text.length + s.length, x, w, y}); text += s; },
    put(s) { text += s; },
    done:() => ({text, at(o) {
      let a = 0, b = segs.length - 1; while (a < b) { const m = (a + b + 1) >> 1; segs[m].o <= o ? a = m : b = m - 1; }
      const s = segs[a]; return s ? {x:s.x + s.w * Math.min(1, Math.max(0, (o - s.o) / (s.e - s.o || 1))), y:s.y} : {x:0, y:0};
    }})
  };
}
export function layout(pages) {
  const A = builder(), B = builder();
  pages.forEach((words, p) => {
    const base = (p + 1) * PAGE, lines = [], runs = [];
    for (const w of words) { let l = lines.find(l => Math.abs(l.y - w.y) < Math.max(1.5, Math.min(l.h, w.h) * .4)); if (!l) lines.push(l = {y:w.y, h:w.h, L:[]}); l.L.push(w); }
    /* the lines, and the pieces of each one between its wide gaps */
    lines.sort((a, b) => a.y - b.y).forEach(l => {
      let end = null, run = null;
      for (const w of l.L.sort((a, b) => a.x - b.x)) {
        const gap = end == null ? 0 : w.x - end, wide = end != null && gap > w.h * 1.1, sp = !wide && end != null && (w.sp || gap > w.h * .12);
        if (end != null) A.put(wide ? '\t' : sp ? ' ' : ''); A.add(w.s, w.x, w.w, base + l.y);
        if (!run || wide) runs.push(run = {x0:w.x, y:l.y, h:w.h, L:[]});
        run.L.push([sp && run.L.length ? ' ' : '', w]); run.x1 = w.x + w.w; end = w.x + w.w;
      }
      A.put('\n');
    });
    /* the rows: everything with no clear gap above or below it, then the pieces that are in the same column */
    const bands = []; let band = null;
    for (const u of runs.sort((a, b) => a.y - a.h * .75 - (b.y - b.h * .75))) {
      const top = u.y - u.h * .75, low = u.y + u.h * .22;
      if (!band || top > band.low + Math.min(u.h, band.h) * .45) bands.push(band = {low, h:u.h, L:[]});
      band.L.push(u); band.low = Math.max(band.low, low);
    }
    for (const b of bands) {
      const cells = [];
      for (const u of b.L) {
        const hit = cells.filter(c => u.x0 < c.x1 - 1 && u.x1 > c.x0 + 1);
        hit.forEach(c => cells.splice(cells.indexOf(c), 1));
        cells.push({x0:Math.min(u.x0, ...hit.map(c => c.x0)), x1:Math.max(u.x1, ...hit.map(c => c.x1)), L:[...hit.flatMap(c => c.L), u]});
      }
      cells.sort((a, b) => a.x0 - b.x0).forEach((c, i) => {
        if (i) B.put('\t');
        c.L.sort((a, b) => a.y - b.y || a.x0 - b.x0).forEach((u, j) => { if (j) B.put(' '); for (const [g, w] of u.L) { B.put(g); B.add(w.s, w.x, w.w, base + u.y); } });
      });
      B.put('\n');
    }
  });
  return {lines:A.done(), rows:B.done()};
}
export const pageOf = y => Math.floor(y / PAGE);

/* Notes, in the order the words come, so two columns stay two columns: one paragraph or bullet to a line, however many lines it
   took on the page, with an empty line where there was a gap. The cells of a table are split by a tab. Page numbers, and headers
   and footers printed on every page, are left out. */
const DOT = /^[\u2022\u25cf\u25cb\u25e6\u25aa\u25ab\u25a0\u25a1\u27a2\u27a4\u2713\u2714\u00b7\ue000-\uf8ff]$/, NUM = /^(?:\d{1,2}|[a-z])[.)]$/i;
/* the printed lines: c the text (more than one in a table), x to end across, dot if it starts with a bullet, cell where its last
   table cell starts, one how wide the first word in that cell is */
function linesOf(words) {
  const out = []; let l = null;
  for (const w of words) {
    if (!l || Math.abs(w.y - l.y) > Math.max(l.h, w.h) * .5 || w.x < l.end - w.h * 2) out.push(l = {c:[''], x:w.x, y:w.y, h:w.h, end:w.x, n:0});
    const gap = w.x - l.end, i = l.c.length - 1;
    if (l.n === 1 && (DOT.test(l.c[0]) || /^[-\u2013*]$/.test(l.c[0]) || l.c[0] === 'o' && gap > w.h * .4)) Object.assign(l, {c:['\u2022'], dot:true, x:w.x, h:w.h});
    else if (l.n === 1 && NUM.test(l.c[0])) Object.assign(l, {dot:true, x:w.x});
    const cell = l.n > (l.dot ? 1 : 0) && gap > w.h * 1.6;
    if (cell) { l.cell = w.x; l.c.push(w.s); } else l.c[i] += (l.c[i] && (w.sp || gap > w.h * .12 || l.dot && l.n === 1) ? ' ' : '') + w.s;
    if (cell || !l.n) l.one = w.w / w.s.length * w.s.split(' ')[0].length;
    l.end = w.x + w.w; l.h = Math.max(l.h, w.h); l.n++;
  }
  for (const x of out) if (!x.dot && DOT.test(x.c[0][0]) && x.c[0].length > 2) { x.dot = true; x.c[0] = '\u2022 ' + x.c[0].slice(1).trim(); }
  return out;
}
const alike = (a, b) => Math.abs(a.h - b.h) < a.h * .13 && Math.abs(a.x - b.x) < a.h * 4;   // the same size of letters, and much the same left edge
export function prose(pages) {
  const P = pages.map(linesOf), key = l => l.c.join(' ').replace(/\d+/g, '#') + Math.round(l.y / l.h / 2), seen = {};
  P.forEach(L => new Set(L.map(key)).forEach(k => { seen[k] = (seen[k] || 0) + 1; }));
  const keep = P.map(L => L.filter(l => !/^(?:page\s*)?\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(l.c.join(' ')) && !(P.length > 2 && seen[key(l)] > Math.max(2, P.length * .5))));
  const steps = keep.flatMap(L => L.slice(1).map((l, i) => (l.y - L[i].y) / l.h).filter(s => s > .8 && s < 4)).sort((a, b) => a - b), usual = steps[steps.length >> 1] || 1.3;
  const up = (l, p) => l.y < p.y - l.h * .3, near = (l, x) => Math.abs(l.x - x) < l.h * .8, join = (a, b) => /[a-z]-$/.test(a) && /^[a-z]/.test(b) ? a.slice(0, -1) + b : a + ' ' + b;
  /* in a table: was the line above too full for the first word of this one? */
  const over = (p, l) => p.end + l.one + l.h * .6 > Math.max(...keep.flat().filter(k => k.cell && Math.abs(k.cell - p.cell) < l.h * .8).map(k => k.end));
  /* blocks: lines one under another with the same left edge, or one row of a table. A page where a line goes back up has columns or
     a table with cells that wrap */
  const blocks = keep.map(L => L.reduce((out, l, i) => {
    const p = L[i - 1], b = out[out.length - 1];
    l.gap = !p || up(l, p) || (l.y - p.y) / l.h > usual * 1.35 || Math.abs(l.h - p.h) > l.h * .13;
    l.run = !p ? 0 : p.run + (up(l, p) ? 1 : 0);
    if (p?.cell && !l.gap && (l.cell ? near(l, p.x) && Math.abs(l.cell - p.cell) < l.h * .8 && over(p, l) : near(l, p.cell))) { l.more = l.cell ? 2 : 1; l.cell = p.cell; }   // the rest of that row
    if (!p || up(l, p) || !l.more && (p.cell || Math.abs(l.x - b[0].x) > Math.max(l.h, p.h) * 4)) out.push([l]); else b.push(l);
    return out;
  }, []));
  const plain = keep.map(L => !L.some((l, i) => i && up(l, L[i - 1]))), wide = keep.filter((L, i) => plain[i]).flat();
  return blocks.map((B, n) => {
    const paras = B.map(C => C.reduce((out, l, i) => {
      /* the same paragraph goes on: in a table cell, under a bullet, or the line above was too full for this one's first word */
      const p = out[out.length - 1], b = C[i - 1], full = A => b.end + l.one + l.h * .6 > Math.max(...A.filter(k => alike(k, b)).map(k => k.end));
      if (p && (l.more || !l.gap && !l.dot && !l.cell && (full(plain[n] ? wide : C) || p.dot && near(l, p.x) && full(C)))) { const i = p.c.length - 1; if (l.more === 2) p.c = p.c.map((t, j) => l.c[j] ? join(t, l.c[j]) : t); else p.c[i] = join(p.c[i], l.c.join(' ')); p.rest ??= l.x; }
      else out.push({c:[...l.c], x:l.x, h:l.h, dot:l.dot, row:!!l.cell, gap:l.gap, run:l.run});
      return out;
    }, []));
    /* a short cell that wrapped, with the next cell beside it: one row of a table */
    const box = C => ({y0:C[0].y - C[0].h, y1:C[C.length - 1].y, x0:Math.min(...C.map(l => l.x)), x1:Math.max(...C.map(l => l.end))});
    for (let i = 0; i + 1 < B.length; i++) {
      const a = box(B[i]), b = box(B[i + 1]), t = paras[i].map(p => p.c.join('\t')).join(' ');
      if (B[i].length < 5 && t.length < 80 && !/\t/.test(t) && b.x0 > a.x1 && b.y0 < a.y1 && b.y1 > a.y0) { paras[i + 1] = [{...paras[i][0], row:true, c:[t, paras[i + 1].map(p => p.c.join(' ')).join(' ')]}]; paras[i] = []; }
    }
    const L = paras.flat();
    /* bullets drawn as shapes, or missed in a photo, aren't words, but their lines sit further in: beside another one, or after a ":" */
    const left = p => Math.min(...L.filter(q => q.run === p.run).map(q => q.x)), inn = p => p && !p.dot && !p.row && p.x > left(p) + p.h * .9 && !(p.rest < p.x - p.h * .5), like = (p, q) => q && (q.dot || inn(q)) && Math.abs(p.x - q.x) < p.h * .4;
    const marks = L.map((p, i) => inn(p) && (like(p, L[i - 1]) || like(p, L[i + 1]) || /:$/.test(L[i - 1]?.c[0])));
    return L.map((p, i) => (i && p.gap && !(p.row && L[i - 1].row) ? '\n' : '') + (marks[i] ? '\u2022 ' : '') + p.c.join('\t')).join('\n');
  }).filter(Boolean).join('\n\n').trim();
}
