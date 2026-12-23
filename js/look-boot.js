/* the website won't run inside someone else's page, where it could be hidden under something you're tapping: js/main.js stops and offers
   a link instead. The copy in Claude does run inside a page, and doesn't have the content policy tag */
if(self!==top&&document.querySelector('meta[http-equiv="Content-Security-Policy"]'))document.documentElement.setAttribute('data-framed','');
/* the saved look (Settings > Appearance), applied before the page draws; js/look.js keeps it in step */
try{var o=((JSON.parse(localStorage.getItem('alevel-revision-v1'))||{}).prefs||{}).look||{},r=document.documentElement,t=o.theme||'auto',h=r.getAttribute('data-theme');
r.setAttribute('data-look',t==='dark'||(t==='auto'&&(h?h==='dark':matchMedia('(prefers-color-scheme: dark)').matches))?'dark':'light');
if(o.accent)r.setAttribute('data-accent',o.accent);if(o.font&&o.v>=3)r.setAttribute('data-font',o.font);if(o.motion)r.setAttribute('data-motion',o.motion);
var z={s:.92,l:1.1,xl:1.2}[o.size];if(z)r.style.zoom=z;}catch(e){}
