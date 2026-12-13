import {browser,open,out,load,version,visit,url} from './browser.mjs';
import fs from 'node:fs';
const b=await browser(),list=[];
for(const [w,h,kind] of [[390,844,'keys'],[1440,900,'keys'],[360,640,'still'],[390,844,'motion'],[390,844,'return']]){
  const {p,c,problems}=await open(b,w,h,{javaScriptEnabled:kind!=='still'});
  const item={w,h,kind,problems};list.push(item);
  const test=(id,ok)=>{item[id]=ok;if(!ok)problems.push(id)};
  p.setDefaultTimeout(5200);
  try{
    await load(p);
    await p.waitForTimeout(900);
    const wheel=p.locator('[data-wheel]');
    if(kind==='keys'){
      item.order=[];
      for(let i=0;i<45;i++){
        await p.keyboard.press('Tab');await p.waitForTimeout(45);
        const focus=await p.evaluate(()=>{
          const a=document.activeElement;
          const b=a.getBoundingClientRect();
          const t=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
          return {name:(a.getAttribute('aria-label')||a.innerText||a.name||a.className).trim().slice(0,55),tag:a.tagName,
            visible:b.height>0&&b.width>0&&b.top<innerHeight&&b.bottom>0&&getComputedStyle(a).visibility!=='hidden',
            covered:!(a===t||a.contains(t)),role:a.getAttribute('role'),left:b.left,top:b.top};
        });
        item.order.push(focus);
        if(focus.tag==='BODY')break;
      }
      const active=item.order.filter(o=>o.tag!=='BODY');
      test('noHiddenTabs',active.every(o=>o.visible));
      test('twoSliders',active.filter(a=>a.role==='slider').length===2);
      test('fieldsReachable',active.filter(o=>o.tag==='INPUT'||o.tag==='TEXTAREA').length===3);
      test('allRooms',active.some(o=>o.name.includes('Chemistry'))&&active.some(o=>o.name.includes('Hazardous waste'))&&active.some(o=>o.name.includes('Trucks')));
      await wheel.focus();
      await p.keyboard.press('Home');await p.waitForTimeout(345);
      test('sliderHome',await wheel.getAttribute('aria-valuenow')==='0');
      await p.keyboard.press('ArrowRight');await p.waitForTimeout(345);
      test('sliderKeyboard',await wheel.getAttribute('aria-valuenow')==='1');
      await p.locator('[data-paper]').focus();await p.keyboard.press('Home');await p.waitForTimeout(330);
      await p.keyboard.press('Enter');await p.waitForTimeout(375);
      test('keyboardReplay',await p.locator('[data-archive]').getAttribute('data-modal')==='true');
      await p.keyboard.press('Escape');
      await p.locator('[data-run]').focus();await p.keyboard.press('Space');
      await p.waitForFunction(()=>document.querySelector('[data-responded]').textContent==='5');
      test('keyboardCheck',await p.locator('[data-responded]').textContent()==='5');
    }
    if(kind==='still'){
      await p.screenshot({path:out+'/360-noscript.png'});
      test('poster',await p.locator('.poster').isVisible());
      test('fullyReadable',await p.locator('main').innerText().then(s=>s.includes('per 1,000')&&s.includes('Q3 2025')&&s.toLowerCase().includes('minutes')&&s.includes('work orders')));
      test('allCaptures',(await p.locator('[data-paper] img:visible').count())===3);
      test('normalLinks',await p.locator('a[data-door]:visible').count()===3);
      test('nativeForm',await p.locator('form[method=POST] button[type=submit]').isVisible());
    }
    if(kind==='motion'){
      await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(150);
      await p.locator('[data-count="6"]').tap();await p.waitForTimeout(40);
      test('instantQuarter',await wheel.getAttribute('aria-valuenow')==='0');
      await visit(p,'.production');await p.waitForTimeout(130);
      test('completedLaunch',await p.locator('.proof .done').count()===4);
      test('motionStops',await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length===0));
      await p.emulateMedia({reducedMotion:'no-preference'});
      await p.evaluate(()=>scrollTo(0,0));await p.locator('[data-count="51"]').tap();await p.waitForTimeout(430);
      test('motionRestored',await wheel.getAttribute('aria-valuenow')==='2');
    }
    if(kind==='return'){
      await p.locator('[data-count="24"]').tap();await p.waitForTimeout(340);
      await visit(p,'[data-lens]',.13);await p.waitForTimeout(440);
      const origin=await p.evaluate(()=>scrollY);
      await p.locator('[data-lens]').tap();await p.waitForURL('**/lab/r3/workshop/');await p.waitForTimeout(1000);
      await p.goBack();await p.waitForURL('**/lab/r5/vega/'+version+'/**');await p.waitForTimeout(1150);
      test('exactScroll',await p.evaluate(()=>scrollY)===origin);
      test('rememberedQuarter',await wheel.getAttribute('aria-valuenow')==='1');
    }
  }catch(e){problems.push(e.message)}
  console.log(w,kind,problems,item.order?.filter(o=>o.covered&&o.tag!=='BODY').map(o=>o.name));
  await c.close()
}
await b.close();fs.writeFileSync(out+'/behaviour.json',JSON.stringify(list,null,2)+'\n');if(list.some(r=>r.problems.length))process.exitCode=1;
