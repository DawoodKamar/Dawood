// v14 page wall: the new Neo pages (products, teams, industries) replace the agent catalog.
// Paths and labels come from squirro.com's live menu (16 Dec 2026); every page carries
// the new design's `launch-lite` body class. The Agent Catalog and the Classifier are left out.
import {createRequire} from 'node:module';
import {realpathSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const out=fileURLToPath(new URL('../../../public/lab/r7/kite/v14/scale/pages/',import.meta.url));
const groups={
 products:[
  ['/squirro-enterprise-genai-platform','Platform overview'],['/neo','Squirro Neo'],['/connectors','Connectors'],
  ['/generative-ai-security','Security and Trust Center'],['/on-premises-enterprise-ai','Deployment options'],['/privacy-layer','Privacy Layer and AI Guardrails'],
  ['/enterprise-search','Enterprise AI Search'],['/insight-engine','Insight Engine'],['/agentic-ai','Agents'],
  ['/agent-builder','Agent Builder'],['/graphite','Graphite'],['/knowledge-graphs','Knowledge Graphs'],
 ],
 teams:[
  ['/risk-insights','Risk and Compliance'],['/solutions/legal','Legal'],['/solutions/finance','Finance'],['/solutions/hr','HR'],
  ['/solutions/sales-and-bids','Sales and Bids'],['/service-management','Customer Service'],['/solutions/it','IT and Service Desk'],['/solutions/research','R&D and Research'],
 ],
 industries:[
  ['/industries/banking','Banking and Financial Services'],['/industries/insurance','Insurance'],['/investment-banking-and-portfolio-companies','Private Equity'],
  ['/industries/central-banks-and-supervisors','Central Banks and Supervisors'],['/industries/manufacturing','Industrials and Manufacturing'],
  ['/industries/telecom-and-utilities','Telecom, Energy, and Utilities'],['/industries/healthcare-and-life-sciences','Life Sciences'],['/industries/government','Public Sector'],
 ],
};
let n=1000;
const catalog=Object.fromEntries(Object.entries(groups).map(([g,list])=>[g,list.map(([path,title])=>({i:++n,path,title}))]));
const items=Object.entries(catalog).flatMap(([group,list])=>list.map(x=>({...x,group})));
assert.equal(new Set(items.map(x=>x.path)).size,28);
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1280,height:960},deviceScaleFactor:1});
const hide='#hs-eu-cookie-confirmation,#hs-banner-parent,#hubspot-messages-iframe-container,[id*="cookie-banner"],.cky-consent-container,.leadinModal{display:none!important;visibility:hidden!important}';
const issues=[];let index=0;
async function worker(){
 const page=await context.newPage();
 while(index<items.length){
  const {i,path}=items[index++];
  try{
   const response=await page.goto('https://squirro.com'+path,{waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(response?.status(),200);
   assert.equal(new URL(page.url()).pathname.replace(/\/$/,''),path);
   assert.ok(await page.evaluate(()=>document.body.classList.contains('launch-lite')),'not a new-design page');
   await page.addStyleTag({content:hide});
   await page.waitForLoadState('load',{timeout:8500}).catch(()=>{});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(1500);
   const png=await page.screenshot({type:'png',animations:'disabled',clip:{x:0,y:0,width:1280,height:732},timeout:10000});
   const d=await sharp(png).webp({quality:90,smartSubsample:true}).toFile(out+i+'.webp');
   console.log(i,path,d.width,d.height,d.size);
  }catch(e){console.log('issue',i,path,e.message.split('\n')[0]);issues.push(path)}
 }
 await page.close();
}
await Promise.all([worker(),worker(),worker()]);
await browser.close();
writeFileSync(new URL('v14-assets/catalog.json',import.meta.url),JSON.stringify(catalog,null,1)+'\n');
console.log('issues',issues);if(issues.length)process.exitCode=1;
