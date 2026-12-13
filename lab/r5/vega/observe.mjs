import {browser,open,load,visit} from './browser.mjs'
const b=await browser();
const {p,c}=await open(b,390,844,{reducedMotion:process.argv.includes('rm')?'reduce':'no-preference'});
p.on('console',m=>{if(!m.text().includes('vite'))console.log('console',m.type(),m.text().slice(0,256))});p.on('pageerror',m=>console.log('err:',m.message));
await load(p);await p.waitForTimeout(900);
await p.evaluate(()=>{
 const report=e=>{const n=e?.type||e||'start'; console.log([n,Math.round(performance.now()),location.pathname,innerWidth,innerHeight,document.documentElement.clientWidth,document.documentElement.scrollWidth,scrollY,document.body.getBoundingClientRect().width,document.fonts.status,document.documentElement.dataset.r3Trip||'-'].join(' '))};
 report();
 for (const k of ['astro:before-preparation','astro:before-swap','astro:after-swap','astro:page-load','r3:door-closing','r3:door-closed','r3:door-revealed'])document.addEventListener(k,report);
 document.addEventListener('astro:before-swap',e=>{
  e.viewTransition.ready?.then(()=>report('vt.ready'),err=>report('vt.error '+err.message));
  e.viewTransition.finished?.then(()=>report('vt.finished'));
 });
 window.addEventListener('resize',report);
 let prev=innerWidth;
 const watch=()=>{if(prev!==innerWidth){prev=innerWidth;report('size-changed');console.log(JSON.stringify([...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+2&&e.getBoundingClientRect().width).slice(0,6).map(e=>[e.className?.baseVal||e.className||e.nodeName,Math.round(e.getBoundingClientRect().right)])))}requestAnimationFrame(watch)};
 watch();
});
for(const id of ['chemistry','hazmat','workshop']){
 await visit(p,'[data-lens]',.06);
 await p.waitForTimeout(400);
 await p.locator('[data-door="'+id+'"]').tap();
 await p.waitForURL('**/lab/r3/'+id+'/');await p.waitForTimeout(1250);
 await p.goBack();await p.waitForURL('**/r5/**');await p.waitForTimeout(1250);
}
await b.close();
