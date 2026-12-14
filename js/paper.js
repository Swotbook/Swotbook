/* Ruled-paper header: each line of header text sits on a printed rule.
   The CSS makes every line box exactly one rule (--g) tall, so lines start on the grid.
   Where a font puts its baseline inside that box depends on the font (and on which
   font loaded), so this measures each baseline and moves the text down onto its rule.
   It uses `translate`, which doesn't change the layout, so measuring never loops. */
const SEL = 'h1, #today, .kpi .big, .kpi small';
const LIFT = 2; // px the baseline sits above the rule, as if written just on it

export function initPaper() {
  const hdr = document.querySelector('header.band'); if (!hdr) return;
  let queued = 0;
  const snap = () => {
    queued = 0;
    const g = parseFloat(getComputedStyle(hdr).getPropertyValue('--g')) || 32;
    const els = [...hdr.querySelectorAll(SEL)].filter(el => el.getClientRects().length);
    for (const el of els) el.style.translate = '';
    const top = hdr.getBoundingClientRect().top;
    /* an empty inline-block sits with its bottom edge on the baseline */
    const base = els.map(el => {
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0';
      el.prepend(probe); const y = probe.getBoundingClientRect().top - top; probe.remove();
      return y;
    });
    els.forEach((el, i) => {
      const rule = Math.round((base[i] + 1 + LIFT) / g) * g;   // the 1px rule fills [rule - 1, rule)
      const d = rule - 1 - LIFT - base[i];
      if (Math.abs(d) > 0.2) el.style.translate = `0 ${d.toFixed(2)}px`;
    });
  };
  const later = () => { if (!queued) queued = requestAnimationFrame(snap); };
  new ResizeObserver(later).observe(hdr);
  document.fonts?.ready.then(later);
  document.fonts?.addEventListener?.('loadingdone', later);
  later();
}
