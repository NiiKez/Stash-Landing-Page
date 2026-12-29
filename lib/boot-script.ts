/* Two tiny scripts that run before the first paint. They are strings: nothing here may use anything from outside. */

/** In the <head> of every page: `js`, the chosen mode, and the browser bar's colour for it. */
export const HEAD_SCRIPT = `(function(d){d.classList.add('js');try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){d.dataset.theme=t;var m=document.createElement('meta');m.name='theme-color';m.id='theme-chosen';m.content=t==='dark'?'#0F0F10':'#F3F3F4';document.head.prepend(m)}}catch(e){}})(document.documentElement)`;

/** On the landing page, before the journey: \`run\` pins the stage. Without a running journey after 3 s it is taken away again.
    On a slow connection Save is there long before React, so a tap on it is kept for components/journey/Capture.tsx: what stood in the field, and where the page was.
    On mousedown the focus stays in the field, as it does later. */
export const RUN_SCRIPT = `(function(d){window.__runFor=[d.clientWidth,d.clientHeight];if(matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 520px)').matches){d.classList.add('run');window.__runTimer=setTimeout(function(){d.classList.remove('run');window.__runLate=true;dispatchEvent(new Event('run:late'))},3000)}d.onmousedown=d.onclick=function(e){if(e.target.closest('[data-hero] button'))e.type==='click'?window.__tapped=[document.getElementById('idea').value,scrollY]:e.preventDefault()}})(document.documentElement)`;

/** On every page: rules for the browser, not a script. While the pointer rests on a link to another page of this site, Chrome gets that page ready behind this one.
    It leaves out links within the page and to other sites by itself. For the other browsers see components/site/Boot.tsx. */
export const NEXT_PAGE = JSON.stringify({ prerender: [{ where: { href_matches: '/*' }, eagerness: 'moderate' }] });
