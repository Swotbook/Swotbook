/* Notes kept with a deck: plain text, shown neatly. A line starting with # is a heading, - or * a bullet point, and
   **two stars** make words bold. Web addresses become links. In notes from a video, a time at the start of a line (12:34 or
   [1:02:34]) goes to that moment, and a YouTube link on a line of its own means the times after it are in that video.
   Everything is escaped first, so notes can never add anything else to the page. */
import { esc } from './util.js';
import { videoIn, videoBox, timeLink } from './views/video.js';

const TIME = /^\[?((?:\d{1,2}:)?\d{1,3}:[0-5]\d)\]?(?:\s*[-–—:]\s*|\s+|$)/;
export const secs = t => t.split(':').reduce((n, x) => n * 60 + +x, 0);
export const hms = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const words = t => esc(t).replace(/\bhttps?:\/\/[^\s<]+/g, u => { const end = /(?:&(?:quot|#39|gt|lt);|[).,;:!?\]])+$/.exec(u)?.[0] || '', a = u.slice(0, u.length - end.length); return `<a href="${a}" target="_blank" rel="noopener">${a}</a>${end}`; })
  .replace(/\*\*(?=\S)(.+?)\*\*/g, '<b>$1</b>');

/* v: the video the notes are about, if there is one */
export function notesHtml(text, v) {
  const out = []; let list = '', para = [], link = v && timeLink(v);
  const flush = () => { if (para.length) { out.push(`<p>${para.join('<br>')}</p>`); para = []; } if (list) { out.push(`</${list}>`); list = ''; } };
  const line = t => { const m = link && TIME.exec(t); return m ? `${link(secs(m[1]), m[1])} ${words(t.slice(m[0].length))}` : words(t); };
  for (const raw of String(text || '').replace(/\r\n?/g, '\n').split('\n')) {
    const l = raw.trim(); if (!l) { flush(); continue; }
    const yt = /^(?:https?:\/\/)?[\w.-]+\/\S+$/i.test(l) && videoIn(l); if (yt) { flush(); link = timeLink(yt); if (yt.id !== v?.id) out.push(videoBox(yt)); continue; }
    const h = /^(#{1,4})\s+(.+)$/.exec(l), b = /^(?:[-*•·▪◦‣]|(\d{1,3})[.)])\s+(.+)$/.exec(l);
    if (h) { flush(); out.push(`<h4>${line(h[2])}</h4>`); }
    else if (b) {
      const kind = b[1] ? 'ol' : 'ul';
      if (para.length || list !== kind) { flush(); out.push(`<${kind}${b[1] && b[1] !== '1' ? ` start="${+b[1]}"` : ''}>`); list = kind; }
      out.push(`<li${/^\s{2,}|^\t/.test(raw) ? ' class="in"' : ''}>${line(b[2])}</li>`);
    } else { if (list) flush(); para.push(line(l)); }
  }
  flush();
  return out.join('');
}
/* notes without their times or video links, for making cards from */
export const untimed = t => String(t || '').split('\n').filter(l => !(/^\s*(?:https?:\/\/)?[\w.-]+\/\S+\s*$/i.test(l) && videoIn(l))).map(l => l.replace(/^(\s*(?:#{1,4}\s+|[-*•]\s+)?)\[?(?:\d{1,2}:)?\d{1,3}:[0-5]\d\]?(?:\s*[-–—:]\s*|\s+|$)/, '$1')).join('\n');
