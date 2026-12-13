import {browser,open,load,visit,version,here} from './browser.mjs';
const b=await browser();
for(const width of process.argv.slice(3)){
  const w=Number(width);
  const {p,c}=await open(b,w,w>1000?900:w<375?640:844);
  await load(p);await p.waitForTimeout(950);
  const capture=async id=>p.screenshot({path:here+'/review/'+version+'-'+w+'-'+id+'.png'});
  await capture('top');
  await visit(p,'.production');await p.waitForTimeout(150);await capture('ship');
  await visit(p,'#release');await p.waitForTimeout(150);await capture('tester');
  await p.locator('[data-run]').click();await p.waitForTimeout(780);await capture('working');
  await p.waitForFunction(()=>!document.querySelector('[data-run]')?.getAttribute('aria-disabled'));await p.waitForTimeout(330);
  await capture('checked');
  await c.close();
}
await b.close();
