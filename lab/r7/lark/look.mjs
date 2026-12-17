// Quick inspection of a live version, including its focus and console.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
const cli = realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium} = createRequire(cli)('playwright-core');
const folder = dirname(fileURLToPath(import.meta.url));
const [edition = 'v1', id = 'top', widths = '390,1440', key = '', wait = '1800'] = process.argv.slice(2);
const browser = await chromium.launch();
try {
await Promise.all(widths.split(',').map(async str => {
  const width=Number(str),height=width<700?844:900;
  const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700});
  const page=await context.newPage();
  page.on('pageerror',e=>console.error(e.message));
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});
  const response=await page.goto('http://127.0.0.1:4321/lab/r7/lark/'+edition+'/',{waitUntil:'domcontentloaded'});
  if(!response.ok()) console.log(response.status());
  await page.evaluate(()=>document.fonts.ready);
  if(id!=='top' && id!=='full') await page.locator('#'+id).first().evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  if(key) for(const selector of key.split(';;')) {
    const l=page.locator(selector).first();
    if(width<700)await l.tap(); else await l.click();
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(Number(wait));
  console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,Math.round(scrollY),document.querySelector('h1')?.innerText]));
  await page.screenshot({path:join(folder,'review',edition.split('/').join('-')+'-'+id+'-'+width+'.png'),fullPage:id==='full'});
  await context.close();
}));
} finally { await browser.close(); }
