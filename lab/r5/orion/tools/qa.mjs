import { browserFor,visit,dir,version,addr,position } from './shared.mjs';
import fs from 'node:fs';
const browser=await browserFor();
const record=[];
const issues=[];
const check=(name,pass,data)=>{record.push({name,pass,data});if(!pass)issues.push(name);console.log(pass?'ok':'FAIL',name,JSON.stringify(data))};
const mode=process.argv[3] || 'all';
async function drag(p,target,start,end,steps=14,ms=20,dy=0) {
 const c=await p.context().newCDPSession(p);
 const {x,y,width:w,height:h}=await p.locator(target).first().boundingBox();
 const send=(type,t)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+w*(start+t*(end-start)),y:y+h*.5+dy*t,id:1,radiusX:3,radiusY:3}]});
 await send('touchStart',0);
 for(let i=1;i<=steps;i++){await send('touchMove',i/steps);await p.waitForTimeout(ms)}
 await send('touchEnd',1);await c.detach();
}
const state=async p=>p.evaluate(()=>({q:document.querySelector('input[name=quarter]:checked')?.value,n:document.querySelector('[data-count]')?.textContent,pressed:document.querySelector('.plan')?.getAttribute('aria-pressed'),y:scrollY,page:document.body.dataset.page,errs:document.querySelectorAll('vite-error-overlay').length}));
const snap=async (p,n)=>p.screenshot({path:dir+'/'+n+'.png'});
async function sizes(){
 const {context,p,errors}=await visit(browser,390,844,{reducedMotion:'reduce'});
 const fail=[],readings=[];
 const screens=[[360,640],[360,740],[375,667],[375,812],[390,844],[393,852],[412,915],[428,926],[480,800],[520,900],[600,920],[601,870],[700,900],[768,1024],[820,1180],[640,360],[667,375],[740,360],[844,390],[896,414],[926,428],[900,1000],[901,768],[992,824],[1024,768],[1100,790],[1152,720],[1280,720],[1366,768],[1440,900],[1536,864],[1680,1050],[1920,1080]];
 for (const [w,h] of screens){
  await p.setViewportSize({width:w,height:h});
  await p.waitForTimeout(75);
  const result=await p.evaluate(()=>{
   const rect=s=>document.querySelector(s)?.getBoundingClientRect()||{};
   const texts=[],small=[],miss=[];
   const nodes=document.querySelectorAll('main *,nav *,footer *');
   for(const el of nodes){
    const c=getComputedStyle(el);
    const box=el.getBoundingClientRect();
    if(c.display==='none'||c.visibility==='hidden'||!box.width||!box.height||el.closest('[aria-hidden=true],dialog:not([open]),[inert]'))continue;
    if(el.matches('a,button,input:not([type=hidden]),textarea')&&(box.width<43.95||box.height<43.95)) miss.push([el.className,el.innerText?.slice(0,12),box.width,box.height]);
    if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    if(parseFloat(c.fontSize)<12.99)small.push([el.tagName,el.className,c.fontSize]);
    if(box.right>innerWidth+1||box.left< -1)texts.push([el.className,box.left,box.right]);
   }
   return {width:document.documentElement.scrollWidth,inner:innerWidth,scroll:rect('.console').bottom,dock:rect('.dock').top,empty:rect('.intro').height-innerHeight,texts,small,miss};
  });
  const problematic=result.width>w ||result.inner!==w||result.texts.length||result.small.length||result.miss.length||(result.scroll>result.dock+1);
  readings.push([w,h,result]);
  if(problematic)fail.push([w,h,result]);
 }
 fs.writeFileSync(dir+'/sizes.json',JSON.stringify(readings,null,2));
 check('widths / targets / type / console in view',!fail.length,fail);
 check('sizing errors',!errors.length,errors);
 await context.close();
}
async function controls(){
 const {context,p,errors}=await visit(browser,390,844,{deviceScaleFactor:2});
 if(await p.locator('.formation').count()){
  await drag(p,'.console',.833,.167,36,19);await p.waitForTimeout(430);
  check('full rail 51 to 6',(await state(p)).n==='6',await state(p));
  await drag(p,'.console',.16,.84,36,19);await p.waitForTimeout(430);
  check('full rail 6 to 51',(await state(p)).n==='51',await state(p));
 }
 await drag(p,'canvas',.74,.405);await p.waitForTimeout(480);
 let s=await state(p);check('drag 51 to 24',s.n==='24' && s.y===0,s);
 await drag(p,'.console',.52,.12);await p.waitForTimeout(480);
 s=await state(p);check('drag 24 to 6',s.n==='6',s);
 await drag(p,'canvas',.2,.86);await p.waitForTimeout(490);
 s=await state(p);check('drag 6 to 51',s.n==='51',s);
 await drag(p,'canvas',.62,.49,3,9);await p.waitForTimeout(460);
 s=await state(p);check('short flick carries to next',s.n==='24',s);
 await p.locator('.plan').tap();await p.waitForTimeout(900);
 s=await state(p);check('grid tap',s.pressed==='true',s);
 for(const i of [0,1,2]){
  await p.locator('.console label').nth(i).tap();await p.waitForTimeout(780);
  s=await state(p);
  const lit=await p.evaluate(()=>{
   const c=document.querySelector('canvas'),ctx=c.getContext('2d'),w=c.width,h=c.height,data=ctx.getImageData(0,0,w,h).data;
   let n=0;
   for(let i=0;i<40;i++)for(let j=0;j<25;j++){
    const x=Math.floor((25.5+1.085*(i-19.5)+(Math.floor(i/10)-1.5)*.38)*w/51);
    const y=Math.floor((20.8-1.085*(j-12)-(Math.floor(j/5)-2)*.21)*h/39);
    if(data[(y*w+x)*4]>180)n++;
   }
   return n;
  });
  check('grid '+i,s.n===['6','24','51'][i] && lit===Number(s.n),{...s,lit});
 }
 await snap(p,'grid');
 await p.locator('input[name=quarter]').last().focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(720);
 s=await state(p);check('rapid keyboard arrows',s.n==='6'&&s.q==='0',s);
 await p.keyboard.press('Tab');
 console.log('focus',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,150)));
 await p.evaluate(()=>scrollTo(0,0));
 await drag(p,'canvas',.5,.51,8,26,-183);await p.waitForTimeout(390);
 s=await state(p);check('native vertical swipe',s.y>100,s);
 await p.locator('.dock [data-index=contact]').tap();await p.waitForTimeout(1350);
 if(await p.locator('.formation').count()){
  await position(p,'.proof');await p.waitForTimeout(1300);
  for(const side of [0,1]){
   await drag(p,'.prints',side?.8:.2,side?.2:.8,14,19);await p.waitForTimeout(960);
   const value=await p.locator('.proof').getAttribute('data-side');
   check('swipe proof '+side,Number(value)===side&&context.pages().length===1,{value,tabs:context.pages().length});
  }
  await p.locator('.dock [data-index=contact]').tap();await p.waitForTimeout(1350);
 }
 const form=p.locator('form[name=contact]');
 const submit=form.locator('[type=submit]');
 await submit.tap();
 check('empty name invalid',await p.evaluate(()=>document.activeElement?.name==='name'));
 await form.locator('[name=name]').fill('   ');await form.locator('[name=email]').fill('a@b.test');await form.locator('textarea').fill('   ');
 check('whitespace blocked',await form.evaluate(f=>!f.elements.name.validity.valid&&!f.elements.message.validity.valid));
 await form.locator('[name=name]').fill('Test');await form.locator('textarea').fill('Test note');
 check('valid form',await form.evaluate(f=>f.checkValidity()&&f.querySelectorAll('.trio .on').length===3));
 await p.waitForTimeout(400);await snap(p,'ready-to-send');
 let send;
 await p.route('**/thanks/',async route=>{
   const r=route.request();
   if(r.method()==='POST'){send={url:r.url(),method:r.method(),body:r.postData()};return route.fulfill({status:303,headers:{location:r.url()}});}
   return route.continue();
 });
 await submit.tap();await p.waitForTimeout(850);
 check('local submit contract',send?.url===addr+'thanks/'&&send.body.includes('form-name=contact')&&send.body.includes('bot-field=')&&send.body.includes('email=')&&send.body.includes('message=Test+note'),send);
 await snap(p,'thanks');
 check('controls errors',!errors.length,errors);await context.close()
}
async function doors(w,h,reduce=false){
 const {context,p,errors}=await visit(browser,w,h,{reducedMotion:reduce?'reduce':'no-preference'});
 const touch=w<700;
 for(const [i,id] of ['chemistry','hazmat','workshop'].entries()){
  const link='.door[data-door='+id+']';
  await position(p,link);
  await p.evaluate(()=>scrollBy(0,31));
  await p.waitForTimeout(280);
  const y=await p.evaluate(()=>scrollY);
  const click=async s=>touch?p.locator(s).first().tap():p.locator(s).first().click();
  await click(link);
  await p.waitForURL('**/lab/r3/'+id+'/',{timeout:10000});await p.waitForTimeout(1450);
  const room=await p.evaluate(()=>[document.body.dataset.experience,document.querySelector('a[data-back]')?.href]);
  check(w+' open '+id,room[0]===id&&room[1]?.includes(version),room);
  if(i===0)await p.keyboard.press('Escape');
  if(i===1)await p.goBack();
  if(i===2)await click('a[data-back]');
  await p.waitForURL('**/lab/r5/orion/'+version+'/**',{timeout:10000});
  await p.waitForTimeout(1200);
  const result=await p.evaluate(()=>({y:scrollY,focus:document.activeElement?.dataset.door,path:location.pathname,transition:document.documentElement.dataset.r3Trip}));
  check(w+' '+id+' exact restore',Math.abs(result.y-y)<1&&result.focus===id&&!result.transition,{expected:y,...result});
 }
 check(w+' room errors',!errors.length,errors);await context.close()
}
try{
 if(['sizes','all'].includes(mode))await sizes();
 if(['controls','all'].includes(mode))await controls();
 if(['doors','all'].includes(mode)){await doors(390,844);await doors(1440,900);await doors(390,844,true)}
} finally{
 await browser.close();
 fs.writeFileSync(dir+'/qa-'+mode+'.json',JSON.stringify(record,null,2));
 if(issues.length){console.log('Issues:',issues);process.exitCode=1}
}
