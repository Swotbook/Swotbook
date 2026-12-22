/* The YouTube video a deck's notes are about: reading a pasted link, showing the video, and links to moments in it.
   On the website it plays on the page, in YouTube's own player, once you press play. You can write notes beside it, and a
   time in them jumps to that moment. The copy inside Claude can't show other sites, so there it's a link to YouTube.
   A video is {id, n: its title, by: its channel, web: Claude looked it up, so the notes aren't from watching it}. */
import { esc } from '../util.js';

export const plays = () => !window.claude;
const LINK = /(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\/?\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/|v\/)|youtu\.be\/)([\w-]{11})(?![\w-])\S*/i;
/* the first video linked to in some text: {id, t: the second it starts from}, or null */
export function videoIn(text) {
  const m = LINK.exec(String(text || '').replace(/&amp;/g, '&')); if (!m) return null;
  const t = /[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?/i.exec(m[0]) || [];
  return {id:m[1], t:(+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0)};
}
export const watch = (id, s) => `https://youtu.be/${id}${s ? '?t=' + s : ''}`;
/* a time in the notes: a link to that moment */
export const timeLink = v => (s, label) => `<a class="nt-t" href="${watch(esc(v.id), s)}" target="_blank" rel="noopener" data-ytid="${esc(v.id)}" data-ytat="${s}" aria-label="Go to ${esc(label)} in the video">${esc(label)}</a>`;

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4a.8.8 0 0 0-1.2.7z"/></svg>';
export const videoBox = v => plays()
  ? `<div class="yt" data-yt="${esc(v.id)}"><div class="yt-f"><button type="button" class="yt-play" data-ytplay aria-label="Play the video"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" referrerpolicy="no-referrer"><span>${PLAY}</span></button></div>
      <p class="yt-n"><span>${v.n ? `<b>${esc(v.n)}</b>` : ''}${v.by ? ` ${esc(v.by)}` : ''}</span><a href="${watch(esc(v.id))}" target="_blank" rel="noopener">Open on YouTube ↗</a></p></div>`
  : `<a class="yt-link" href="${watch(esc(v.id))}" target="_blank" rel="noopener"><span class="yt-i">${PLAY}</span><span><b>${esc(v.n || 'YouTube video')}</b><em>${v.by ? esc(v.by) + ' · ' : ''}Opens YouTube</em></span></a>`;

/* ---------- playing it on the page (the website only) ---------- */
let api = null, cur = null, told = null;   // YouTube's script · the video playing: {id, box, yt: its controls, once they've loaded}
const controls = () => api ||= new Promise((ok, no) => {
  if (window.YT?.Player) return ok(window.YT);
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; s.remove(); no(); }; document.head.append(s);
});
const ERR = {100:'That video is private or has been taken down.', 101:'This video can only be watched on YouTube.', 150:'This video can only be watched on YouTube.'};
function play(box, at = 0) {
  const id = box.dataset.yt, f = box.querySelector('.yt-f'), me = cur = {id, box, yt:null}; if (!/^[\w-]{11}$/.test(id)) return;
  f.innerHTML = `<iframe title="YouTube video" src="https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&playsinline=1&rel=0&autoplay=1${at ? `&start=${at}` : ''}&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  controls().then(YT => {
    if (cur !== me || !f.firstChild) return;
    const p = new YT.Player(f.firstChild, {host:'https://www.youtube-nocookie.com', events:{
      onReady:() => { if (cur !== me) return; me.yt = p; const d = p.getVideoData?.() || {}; told?.(id, {n:d.title || '', by:d.author || ''}); },
      onError:e => { if (cur === me && ERR[e.data]) { f.innerHTML = `<p class="yt-err">${ERR[e.data]}</p>`; cur = null; } }}});
  }).catch(() => {});
}
const live = () => cur?.box.isConnected ? cur : null;
/* where the video has got to, in seconds, or null if that can't be read */
export const videoTime = () => { try { const t = live()?.yt?.getCurrentTime?.(); return Number.isFinite(t) ? Math.floor(t) : null; } catch (e) { return null; } };
/* f(id, {n, by}) when the title and channel of the video on the page are known */
export const onVideo = f => { told = f; };
/* the title and channel without playing it, where YouTube allows that */
export async function videoInfo(id) {
  if (!plays()) return null;
  try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); if (!r.ok) return null; const j = await r.json(); return {n:String(j.title || ''), by:String(j.author_name || '')}; } catch (e) { return null; }
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-ytplay]'); if (b) { play(b.closest('.yt')); return; }
  const a = e.target.closest?.('a[data-ytat]'); if (!a || !plays() || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const box = document.querySelector(`.yt[data-yt="${a.dataset.ytid}"]`); if (!box?.offsetParent) return;   // no player for it here: the link opens YouTube
  e.preventDefault(); const at = +a.dataset.ytat, c = live();
  if (c?.box === box && c.yt?.seekTo) { try { c.yt.seekTo(at, true); c.yt.playVideo?.(); } catch (_) { play(box, at); } } else play(box, at);
  const r = box.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) box.scrollIntoView({block:'nearest', behavior:'smooth'});
});

/* a transcript copied from YouTube: one line for about every half minute, starting with its time. Anything else comes back as it was */
export function transcript(text) {
  const L = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(l => l.trim()).filter(Boolean), T = /^\[?((?:\d{1,2}:)?\d{1,3}:[0-5]\d)\]?(?:\s+|$)/;
  if (L.filter(l => T.test(l)).length < 3) return {text:String(text || '').trim(), timed:false};
  const secs = t => t.split(':').reduce((n, x) => n * 60 + +x, 0), out = []; let cur = null;
  for (const l of L) {
    const m = T.exec(l), rest = (m ? l.slice(m[0].length) : l).replace(/^\d+ (?:hours?|minutes?|seconds?)(?:, \d+ (?:minutes?|seconds?))*\s*/, '');   // some copies say the time in words too
    if (m && (!cur || secs(m[1]) - cur.s >= 25)) out.push(cur = {s:secs(m[1]), t:m[1], w:[]});
    if (rest && cur) cur.w.push(rest);
  }
  return {text:out.filter(x => x.w.length).map(x => `[${x.t}] ${x.w.join(' ')}`).join('\n'), timed:true};
}
