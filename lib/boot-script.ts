/* Two tiny scripts that run before the first paint. They are strings: nothing here may use anything from outside. */

/** In the <head> of every page: `js`, the chosen mode, and the browser bar's colour for it. */
export const HEAD_SCRIPT = `(function(d){d.classList.add('js');try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){d.dataset.theme=t;var m=document.createElement('meta');m.name='theme-color';m.id='theme-chosen';m.content=t==='dark'?'#0F0F10':'#F3F3F4';document.head.prepend(m)}}catch(e){}})(document.documentElement)`;

/** On the landing page, before the journey: \`run\` pins the stage. Without a running journey after 3 s it is taken away again. */
export const RUN_SCRIPT = `(function(d){if(matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 520px)').matches){d.classList.add('run');window.__runTimer=setTimeout(function(){d.classList.remove('run');window.__runLate=true;dispatchEvent(new Event('run:late'))},3000)}})(document.documentElement)`;
