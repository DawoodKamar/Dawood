import {browser,open,out,url,load,slide,visit,version,base} from './browser.mjs';
import fs from 'node:fs';
const b=await browser();
const widths=process.argv.slice(3).length?process.argv.slice(3):['390','1440','390rm'];
const all=[];
for(const arg of widths){
  const rm=arg.includes('rm'),w=parseInt(arg),h=w<500?844:900;
  const {c,p,problems}=await open(b,w,h,{reducedMotion:rm?'reduce':'no-preference'});
  const log={version,arg,problems};
  all.push(log);
  const steps=[];
  function check(name,ok,detail){
    if(!ok)problems.push(name+' failed '+JSON.stringify(detail));
    console.log(arg,name,ok?'ok':'FAIL',JSON.stringify(detail??'').slice(0,250));steps.push({name,ok,detail});
  }
  const shot=async (id)=>{if(!rm)await p.screenshot({path:out+'/'+w+'-'+id+'.png'})};
  const click=async sel=>{const loc=p.locator(sel);await (w<500?loc.tap():loc.click())};
  const pause=t=>p.waitForTimeout(t);
  p.setDefaultTimeout(5500);
  try{
    await load(p);
    await pause(1050);
    const wheel=p.locator('[data-wheel]');
    async function verify(value,action){
      await pause(rm?80:400);
      const record=await wheel.evaluate(el=>({
        value:el.getAttribute('aria-valuenow'),label:el.getAttribute('aria-valuetext'),
        active:document.querySelector('.dates [aria-pressed=true]')?.dataset.rate,
        scroll:document.documentElement.scrollWidth
      }));
      check(action,record.value==value&&record.active===['0.6%','2.4%','5.1%'][value]&&record.scroll===w,record)
    }
    await verify(2,'entry');
    await slide(p,'[data-wheel]',.93,.06);await verify(0,'drag-left');await shot('dial-0');
    await click('[data-count="24"]');await verify(1,'middle');await shot('dial-1');
    await slide(p,'[data-wheel]',.12,.85);await verify(2,'drag-right');
    await wheel.focus();await p.keyboard.press('Home');await verify(0,'home key');
    await p.keyboard.press('ArrowRight');await verify(1,'right key');
    await p.keyboard.press('End');await verify(2,'end key');
    await visit(p,'#work');await pause(400);await shot('archive');
    const paper=p.locator('[data-paper]');
    await slide(p,'[data-paper]',.05,.96);
    await pause(380);
    const before=await paper.getAttribute('aria-valuenow');
    await click('[data-edge="1"]');await pause(400);
    const after=await paper.getAttribute('aria-valuenow');
    check('archive',before==='0'&&after==='100',{before,after});
    if(await p.locator('[data-hotspot]').count()){
      await click('[data-hotspot]');await pause(380);await shot('demo');
      const isOpen=await p.locator('[data-archive]').getAttribute('data-modal');
      const source=await p.locator('[data-files]').getAttribute('href');
      check('archived button opens form',isOpen==='true'&&source.includes('modal-demo-form'),{isOpen,source});
      await p.keyboard.press('Escape');await pause(340);
      check('archived form escape',await p.locator('[data-archive]').getAttribute('data-modal')==='false');
      await click('[data-edge="0"]');await pause(330);await click('[data-demo]');await pause(340);
      check('replay from previous design',await p.locator('[data-archive]').getAttribute('data-modal')==='true'&&await paper.getAttribute('aria-valuenow')==='100');
      await click('[data-hotspot]');await pause(345);
      check('archive close',await p.locator('[data-archive]').getAttribute('data-modal')==='false');
    }
    await visit(p,'.production');await pause(260);await shot('production');
    await visit(p,'#release');await pause(250);
    const result=()=>p.locator('[data-responded]').innerText();
    await click('[data-run]');await p.waitForFunction(()=>!document.querySelector('[data-run]')?.getAttribute('aria-disabled'));await pause(380);
    const passed=await result();
    check('page check',passed==='5',passed);await shot('checked');
    await p.route('**/lab/r3/thoughts/',route=>route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html><head><title>Error</title></head><body>Wrong document</body></html>'}));
    await click('[data-run]');await p.waitForFunction(()=>!document.querySelector('[data-run]')?.getAttribute('aria-disabled'));await pause(150);
    const failed=await result();
    check('mismatch detected',failed==='4',failed);
    await p.unroute('**/lab/r3/thoughts/');
    await visit(p,'[data-lens]',w<500?.09:.16);await pause(560);await shot('past');
    await slide(p,'[data-lens]',.76,.18);await pause(400);check('move aperture',(await p.locator('[data-lens]').getAttribute('aria-label')).includes('Chemistry'));
    await shot('past-chemistry');
    const doors=['chemistry','hazmat','workshop'];
    for(const [i,id] of doors.entries()){
      const a=p.locator('[data-door="'+id+'"]');
      await visit(p,'[data-lens]',w<500?.046:.12);
      await pause(410);
      const prevY=await p.evaluate(()=>scrollY);
      const rect=await a.boundingBox();
      if(i===0)await click('[data-lens]');else await click('[data-door="'+id+'"]');
      await p.waitForURL('**/lab/r3/'+id+'/');
      await pause(rm?700:1210);
      check('entered '+id,await p.locator('body').getAttribute('data-experience')===id,{prevY,rect});
      const backlink=await p.locator('.r3-back[data-back]').getAttribute('href');
      if(i===0)await p.keyboard.press('Escape');
      if(i===1)await click('.r3-back[data-back]');
      if(i===2)await p.goBack();
      await p.waitForURL('**/lab/r5/vega/'+version+'/**');
      await pause(rm?740:1300);
      const after=await p.evaluate(()=>({y:scrollY,focus:document.activeElement?.dataset.door,active:document.querySelector('.room[data-selected=true]')?.dataset.door}));
      check('return '+id,Math.abs(after.y-prevY)<=1&&after.focus===id&&after.active===id,{...after,backlink,delta:after.y-prevY});
    }
    await click('.dock [href="#contact"]');await pause(400);
    const form=p.locator('form');
    const fields=await form.evaluate(f=>({valid:f.checkValidity(),controls:Array.from(f.elements,e=>e.name),honey:f.getAttribute('netlify-honeypot'),action:f.action,netlify:f.getAttribute('data-netlify')}));
    check('native form',!fields.valid&&fields.honey==='bot-field'&&fields.netlify==='true'&&fields.action===url+'thanks/',fields);
    await shot('contact');
    await p.locator('[name=name]').fill('Browser test');
    await p.locator('[name=email]').fill('test@example.org');
    await p.locator('[name=message]').fill('Local test only');
    await p.route('**/thanks/',async route=>{
      const req=route.request();
      if(req.method()==='POST'){log.post={method:req.method(),payload:req.postData()};return route.fulfill({status:303,headers:{Location:req.url()}})}
      return route.continue();
    });
    await p.locator('form button[type=submit]').click();
    await p.waitForURL('**/thanks/');await pause(400);
    check('thanks after intercepted POST',log.post?.payload.includes('form-name=contact')&&await p.locator('main h1').textContent()==='Message sent.',log.post);
    await shot('thanks');
  }catch(e){
    console.log('Exception',arg,e.message);problems.push(e.message);await shot('error');
  }finally{log.steps=steps;console.log(arg,'problems',problems);await c.close()}
}
await b.close();
fs.writeFileSync(out+'/checks-'+widths.join('-')+'.json',JSON.stringify(all,null,2)+'\n');
if(all.some(run=>run.problems.length))process.exitCode=1;
