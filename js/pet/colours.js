/* The pets' colours. Pip's coat follows the accent colour you've chosen (Settings > Appearance); the others keep their own. */
import { colour } from './models.js';
const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
let probe = null;
/* the accent's hue and strength, from whatever the page's --tint is */
export function accent() {
  if (!probe) { probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--tint)'; document.body.append(probe); }
  const m = getComputedStyle(probe).color.match(/[\d.]+/g); if (!m) return [140, .5];
  const k = /srgb/.test(getComputedStyle(probe).color) ? 1 : 255, [r, g, b] = m.map(v => v / k), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
  if (d < .04) return [140, 0];
  const h = 60 * (hi === r ? (g - b) / d % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4); return [(h + 360) % 360, d / (1 - Math.abs(hi + lo - 1) || 1)];
}
export function recolour(m) {
  if (m.name !== 'pip') return m;
  const [h, s] = accent();
  if (h >= 85 && h <= 172 && s > .05) return colour(m, m);          // green: Pip's own coat
  const v = Math.min(.5, .16 + s * .36), warm = h < 60 || h > 330;
  return colour(m, {...m, pal:[hsl(h, v, warm ? .64 : .62), hsl(h, v * .55, .915), hsl(h, v * 1.05, warm ? .42 : .38), m.pal[3]], lidc:hsl(h, v * .5, .86)});
}
