/* the saved look (Settings > Appearance), applied before the page draws; js/look.js keeps it in step */
try{var o=((JSON.parse(localStorage.getItem('alevel-revision-v1'))||{}).prefs||{}).look||{},r=document.documentElement,t=o.theme||'auto',h=r.getAttribute('data-theme');
r.setAttribute('data-look',t==='dark'||(t==='auto'&&(h?h==='dark':matchMedia('(prefers-color-scheme: dark)').matches))?'dark':'light');
if(o.accent)r.setAttribute('data-accent',o.accent);if(o.font&&(o.v||o.font!=='grotesk'))r.setAttribute('data-font',o.font);if(o.motion)r.setAttribute('data-motion',o.motion);
var z={s:.92,l:1.1,xl:1.2}[o.size];if(z)r.style.zoom=z;}catch(e){}
