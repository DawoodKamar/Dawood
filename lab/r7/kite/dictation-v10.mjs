// Exercise the real key in both directions. Page reload after sample 13
// verifies that the bag and its boundary survive navigation within a tab.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const browser=await chromium.launch();
const url=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/?project=mac';
const notes=JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v9/lines.json',import.meta.url)));
assert.equal(notes.length,50);
assert.equal(new Set(notes.map(x=>x[0])).size,50);
assert.ok(notes.every(x=>x.length===2&&x.join(' ').length<=72));
const trouble=[];
const states=process.env.SHORT ? [[360,640,true],[1440,900,true]] :
  [[360,640,true],[375,667,false],[390,664,true],[390,844,false],[1440,900,true]];
try{
 for(const [width,height,reduced] of states){
  const phone=width<500;
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:phone?3:1,hasTouch:phone,isMobile:phone,reducedMotion:reduced?'reduce':'no-preference'});
  const p=await context.newPage();
  p.setDefaultTimeout(5000);
  await p.routeWebSocket('**/*',()=>{});
  await p.addInitScript(()=>{
   window.micRequests=0;
   if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.micRequests++;return Promise.reject(new Error('No microphone should be requested'))};
  });
  p.on('pageerror',e=>trouble.push(e.message));
  p.on('console',m=>{if(m.type()==='error')trouble.push(m.text())});
  const key=p.locator('[data-speak]'),cdp=await context.newCDPSession(p);
  const ready=async()=>{
   await p.waitForSelector('.water.ready');
   await key.waitFor();
   await p.evaluate(()=>document.fonts.ready);
  };
  await p.goto(url);await ready();
  const label=width+'×'+height+' '+(reduced?'reduced':'motion');
  const read=async()=>await p.evaluate(()=>{
    const node=s=>document.querySelector(s);
    const box=s=>node(s).getBoundingClientRect();
    const msg=box('.message'),txt=box('[data-transcript]'),trigger=box('[data-speak]'),credit=box('.line-credit');
    const bottom=box('.closing').top,tip=box('[data-feedback]');
    const error=[];
    const copy=box('#exhibit-mac .copy');
    if(copy.bottom>=msg.top&&copy.right>=msg.left&&copy.top<=msg.bottom&&copy.left<=msg.right)error.push('lead overlaps message');
    if(credit.top<txt.bottom-.1||credit.right>msg.right||credit.bottom>msg.bottom)error.push('credit location');
    if(credit.width<msg.width*.7||getComputedStyle(node('.line-credit')).textAlign!=='right'||parseFloat(getComputedStyle(node('.line-credit')).fontSize)<13)error.push('credit');
    if(trigger.top<msg.bottom-.1||trigger.bottom>tip.top+.1||tip.bottom>bottom)error.push('button overlap');
    if(txt.height>3.08*parseFloat(getComputedStyle(node('[data-transcript]')).lineHeight))error.push('over three lines');
    if(!node('[data-speak]').contains(document.elementFromPoint(trigger.x+trigger.width/2,trigger.y+trigger.height/2)))error.push('key covered');
    if(node('[data-switch]').getBoundingClientRect().bottom>innerHeight)error.push('no return');
    if(scrollY!==0||document.documentElement.scrollWidth>innerWidth)error.push('page moved');
    if(window.micRequests!==0)error.push('microphone requested');
    if(node('[data-transcript]').getAttribute('aria-busy'))error.push('unfinished');
    if(node('.line-credit').innerText!=='Lines written by AI')error.push('missing credit');
    return {s:node('[data-transcript]').innerText.trim(),tip:node('[data-feedback]').innerText.trim(),top:trigger.top,error};
  });
  let last=-1;
  for(const hold of [false,true]){
   const seen=new Set(),keyRows=new Set();
   for(let i=0;i<50;i++){
    if(i===13){await p.reload();await ready()}
    if(hold&&phone) {
     const r=await key.boundingBox();
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
     await p.waitForTimeout(325);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else if(phone)await key.tap();
    else await key.press(i%2?'Enter':'Space',{delay:hold?325:0});
    const sample=await read();
    const index=notes.findIndex(line=>(hold?line.join(' '):line[0])===sample.s);
    if(index<0||seen.has(index)||index===last||sample.error.length||!sample.tip.includes(hold?'Try another':'That was a tap'))trouble.push([label,i,hold,sample,index]);
    seen.add(index);last=index;keyRows.add(Math.round(sample.top));
   }
   console.log(label,hold?'hold':'tap',seen.size,'unique samples. Key positions',...keyRows);
   if(keyRows.size>1)trouble.push([label,'key moved',[...keyRows]]);
  }
  await key.focus();
  await p.keyboard.down('Space');await p.keyboard.down('Space');
  await p.waitForTimeout(1230);
  await p.keyboard.up('Space');
  const tail=await read();
  assert.equal(JSON.parse(await p.evaluate(()=>sessionStorage.getItem('kite10-dictation'))).bag.length,49);
  assert.ok(notes.some(x=>x.join(' ')===tail.s));
  await p.locator('[data-light=platform]').click();
  await p.locator('[data-light=mac]').click();
  await p.waitForTimeout(230);
  await key.evaluate(el=>el.click());
  assert.equal(JSON.parse(await p.evaluate(()=>sessionStorage.getItem('kite10-dictation'))).bag.length,48);
  await context.close();
 }
}finally{await browser.close()}
console.log('Issues',trouble.length,JSON.stringify(trouble.slice(0,4)));
assert.equal(trouble.length,0);



