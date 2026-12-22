/* Files pasted (a screenshot) or dropped anywhere on a page that can take them. A file dropped anywhere else does nothing,
   instead of opening in place of Swotbook.
   takeFiles(box, take): box() is what to outline while a file is over the page, if that page is showing; take(files) gets them. */
const takers = [];
export function takeFiles(box, take) { takers.push({box, take}); }
export const isPdf = f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
export const isPic = f => /^image\//.test(f.type) || /\.(?:jpe?g|png|heic|webp)$/i.test(f.name);

const ready = () => takers.find(t => t.box()?.offsetParent);
const some = e => [...(e.dataTransfer?.types || [])].includes('Files') && !e.target.closest?.('input[type=file]');
const outline = on => takers.forEach(t => t.box()?.classList.toggle('over', on === t));
addEventListener('paste', e => {
  const t = ready(), f = [...(e.clipboardData?.files || [])];
  if (!t || !f.length || e.clipboardData.getData('text/plain')) return;   // a copied table comes with a picture of itself: its words are better
  e.preventDefault(); t.take(f);
});
addEventListener('dragover', e => { if (!some(e)) return; e.preventDefault(); const t = ready(); if (t) outline(t); else e.dataTransfer.dropEffect = 'none'; });
addEventListener('dragleave', e => { if (!e.relatedTarget) outline(); });
addEventListener('drop', e => { if (!some(e)) return; e.preventDefault(); outline(); ready()?.take([...e.dataTransfer.files]); });
