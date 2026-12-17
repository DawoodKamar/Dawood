// The ten checks in FINAL-RESULT.md, including scroll restoration. Run from
// the project root. Keep this separate from the uninterrupted frame harness.
import { createRequire } from 'node:module';
import { realpathSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { drawWater as oldWater } from '../../../src/lab/r7/kite/v4/waves.ts';
import { drawWater } from '../../../src/lab/r7/kite/v5/waves.ts';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const base=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v5/';
const exhibits=['musubi','sky','scg','phone','mac','platform'];
const errors=new Set();
const reduced=!!process.env.REDUCE;
const path=new URL('./screens/v5/',import.meta.url).pathname;
const shot=async(p,name)=>{
  if(process.env.SHOTS) await p.screenshot({path:path+name+'.png',scale:'css'});
};
const report=(n,w,h,what)=>console.log('PASS',n,w+'×'+h,what);
async function profile(width,height) {
  const phone=width<500;
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:phone?3:1,isMobile:phone,hasTouch:true,
    reducedMotion:reduced?'reduce':'no-preference'});
  const p=await ctx.newPage();
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.add(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.add(m.text())});
  p.on('response',r=>{if(r.status()>=400)errors.add('HTTP '+r.status()+' '+r.url())});
  if(process.env.KITE_NO_HMR)await p.routeWebSocket('**/*',()=>{});
  await p.addInitScript(()=>{
    // Observe, without changing, the value sent to the separate water renderer.
    const original=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(data,...rest) {
      if(data?.tick)window.waterMix=data.tick.dusk;
      return original.call(this,data,...rest);
    };
  });
  const tap=async sel=>p.locator(sel).first().tap();
  const open=async (suffix='')=>{
    await p.goto(base+suffix);
    await p.waitForSelector('.water.ready');
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(70);
  };
  const settle=async side=>{
    await p.waitForFunction(side=>document.documentElement.dataset.world===side&&
      document.querySelector('.nocturne').getAnimations().every(effect=>!effect.pending&&effect.playState!=='running'),side);
    await p.waitForTimeout(75);
  };
  const log=(n,msg)=>report(n,width,height,msg);
  const screen=width+'x'+height;
  const close=()=>ctx.close();
  return {p,phone,tap,open,settle,log,screen,close};
}

async function inspect(p) {
  return p.evaluate(()=>{
    const sel=s=>document.querySelector(s);
    const box=s=>sel(s).getBoundingClientRect();
    const safe=r=>r.left>=-.5&&r.top>=-.5&&r.right<=visualViewport.width+.5&&r.bottom<=visualViewport.height+.5;
    const hit=(el,r)=>el.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2));
    const lights=[...document.querySelectorAll('[data-light]')];
    const labels=lights.map(el=>{
      const r=el.getBoundingClientRect(), words=el.lastElementChild.getBoundingClientRect();
      return {name:el.innerText,top:r.top,bottom:r.bottom,ok:safe(r)&&safe(words)&&hit(el,words)&&
        r.width>=44&&r.height>=44&&words.left>=r.left-.5&&words.right<=r.right+.5&&words.bottom<=r.bottom};
    });
    const active=sel('[data-exhibit]:not([inert]):not([hidden])');
    const moon=sel('.moon-line'), copy=active.querySelector('.copy').getBoundingClientRect();
    const sign=box('.nocturne .closing'), control=box('[data-switch]');
    const content=[...active.querySelectorAll('.artifact :is(img,button,figcaption,.domain,p,.bar)')].map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
    const collisions=[];
    const stars=[...document.querySelectorAll('.stars i:not([hidden])')];
    const protectedAreas=[];
    for(const e of document.querySelectorAll('.nocturne :is(p,h2,button,nav,figcaption,.domain,.signoff,img,.scale,.bar)')){
      if(!e.getClientRects().length) continue;
      const range=new Range();
      range.selectNodeContents(e);
      protectedAreas.push(...(e.matches('img,.signoff,.bar,.scale')?e.getClientRects():range.getClientRects()));
    }
    for(const star of stars) {
      const pt=star.getBoundingClientRect();
      if(protectedAreas.some(r=>pt.right>=r.left-6&&pt.left<=r.right+6&&pt.bottom>=r.top-6&&pt.top<=r.bottom+6))collisions.push([pt.x,pt.y]);
    }
    const photo=active.querySelector('img'),domain=active.querySelector('.domain');
    const img=photo?.getBoundingClientRect();
    const link=domain&&domain.closest('a'),rect=domain?.getBoundingClientRect();
    return {key:active.dataset.exhibit,w:innerWidth,h:visualViewport.height,scroll:scrollY,scene:box('.scene').bottom,
      end:control.bottom,control:safe(control)&&hit(sel('[data-switch]'),control)&&sel('[data-switch]').innerText.includes('Day job'),
      labels,gap:labels[0].top-sign.bottom,moon:moon&&!moon.hidden?moon.getBoundingClientRect().top:null,
      title:active.querySelector('h2').getBoundingClientRect().top,sign:sign.bottom,stars:stars.length,collisions,
      twinkles:sel('.stars').getAnimations({subtree:true}).filter(a=>a.playState==='running').length,
      before:Math.min(...content.map(r=>r.top))-copy.bottom,after:sign.top-Math.max(...content.map(r=>r.bottom)),
      art:!img?null:{w:img.width,h:img.height,ratio:img.width/img.height,domain:link.hostname,
        label:domain.innerText,live:safe(rect)&&hit(link,rect)&&hit(link,img)&&link.protocol==='https:'},
    };
  });
}

async function gallery(w,h) {
  const {p,open,tap,settle,log,screen,phone,close}=await profile(w,h);
  try {
    await open('?view=night');
    await settle('night');
    const moonSource=readFileSync('src/lab/r7/kite/v5/Lake.astro','utf8').match(/const moonLine = '([^']*)';/)[1];
    assert.equal(await p.locator('.moon-line').innerText(),moonSource);
    const arabic=await p.locator('.moon-line bdi').evaluate(e=>[e.lang,e.textContent,getComputedStyle(e).fontFamily]);
    assert.equal(arabic[0],'ar');assert.equal(arabic[1],'قمر');assert.match(arabic[2],/Alexandria/);
    const samples=[];
    const fades=[];
    for(const [i,key] of exhibits.entries()){
      if(i) {
        await tap('[data-light='+key+']');
        const info=await p.evaluate(()=>[...document.querySelectorAll('.projection article')].flatMap(a=>a.getAnimations().map(fx=>({
          duration:fx.effect.getTiming().duration,from:Number(fx.effect.getKeyframes()[0].opacity),
          to:Number(fx.effect.getKeyframes().at(-1).opacity),inert:a.inert,
        }))));
        if(reduced)assert.equal(info.length,0);
        else {
          assert.equal(info.length,2,'overlapping layers '+key+' '+JSON.stringify(info));
          assert(info.every(f=>f.duration>=150&&f.duration<=200));
          assert(info.some(f=>f.from===1&&f.to===0&&f.inert));
          assert(info.some(f=>f.from===0&&f.to===1&&!f.inert));
          fades.push(info[0].duration);
        }
      }
      await p.waitForFunction(()=>document.querySelectorAll('.projection article:not([hidden])').length===1);
      await p.waitForTimeout(40);
      const s=await inspect(p);
      samples.push(s);
      assert.equal(s.scroll,0,'automatic scroll '+key);
      assert.equal(s.key,key);
      assert.equal(s.labels.length,6);assert(s.labels.every(l=>l.ok),JSON.stringify(s.labels));
      assert(s.control&&s.end<=h+.5,'Day job '+JSON.stringify(s));
      assert.equal(Math.round(s.scene),h);
      assert(s.gap>3&&s.gap<112,'gap '+s.gap);
      if(w===390&&h===844) assert(s.gap<65);
      if(phone)assert(s.before>=0&&s.after>=0,'overlap '+JSON.stringify(s));
      assert.equal(s.moon,samples[0].moon);assert(s.moon>0);
      assert.equal(s.title,samples[0].title);
      assert.equal(s.sign,samples[0].sign);
      assert(s.stars>0&&!s.collisions.length,'star collision '+JSON.stringify(s.collisions));
      assert(reduced?s.twinkles===0:s.twinkles>=3,'twinkles '+s.twinkles);
      if(i<3){
        assert(s.art.live,'unclickable preview '+JSON.stringify(s.art));
        assert.equal(s.art.label,'Visit '+s.art.domain+' ↗');
        assert(Math.abs(s.art.ratio-(key==='sky'?1100/565:1100/611))<.003);
        if(w===1440)assert(s.art.w>=600,'desktop projection '+s.art.w);
      }
      if(!i||h===664||w===1440)await shot(p,(i?key:'night')+'-'+screen);
    }
    const first=samples[0];
    log(1,'six projects × six lights '+Math.round(first.labels[0].top)+'–'+Math.round(first.labels[0].bottom)+', Day job bottom '+Math.round(first.end)+', gap '+Math.round(first.gap));
    log(3,'moon y='+Math.round(first.moon)+', title y='+Math.round(first.title)+', '+(fades.length?fades.join('/')+' ms':'no fades in reduced motion'));
    log(9,samples.slice(0,3).map(s=>s.art.domain+' '+Math.round(s.art.w)+'px').join(', '));
    if(!reduced) {
      await tap('[data-pause]');
      assert.equal((await inspect(p)).twinkles,0);
      await tap('[data-pause]');
    }
    log(8,'no star collisions, '+samples.map(s=>s.twinkles).join('/')+' twinkles');
    if(w===390&&h===844){
      for(const height of [664,735,844]){
        await p.setViewportSize({width:w,height});await p.waitForTimeout(180);
        const z=await inspect(p);
        assert(z.control&&z.labels.every(l=>l.ok)&&z.end<=height+.5&&Math.abs(z.scene-height)<.5);
      }
      log(1,'live resize 844 → 664 → 735 → 844');
    }
    await tap('[data-switch]');await settle('day');
    await tap('[data-switch]');await settle('night');
    assert(await p.locator('.moon-line').isHidden());
    const again=await inspect(p);
    assert(again.control&&again.labels.every(l=>l.ok)&&again.moon===null&&again.title<first.title);
    log(1,'moon line present through first visit only');
    await shot(p,'revisit-'+screen);
  }finally{await close()}
}

// A shallow vertical ramp records where the renderer sampled its source.
// Count row inversions and the change in slope through the signature band.
function displacement(draw) {
  const width=390,height=102;
  const day=Uint32Array.from({length:width*height},(_,i)=>0xff000000+2*Math.floor(i/width)*0x10101);
  const out=new Uint32Array(day.length);
  let total=0,folds=0,curvature=0;
  for(let t=0;t<5;t++) {
    draw(out,{width,height,ratio:1,day,night:day},{seconds:t/3,dusk:0,drops:[]});
    for(let y=6;y<62;y++)for(let x=90;x<300;x++){
      const i=y*width+x;
      const a=out[i-width]&255,b=out[i]&255,c=out[i+width]&255;
      total++;folds+=b<a;curvature+=Math.abs(c-2*b+a);
    }
  }
  return {total,folds,slopeChange:curvature/total};
}

async function monitor(p) {
  await p.evaluate(()=>{
    const one=s=>document.querySelector(s);
    const fx=one('.nocturne').getAnimations()[0];
    const opacity=sel=>Number(getComputedStyle(one(sel)).opacity);
    const data=window.motionSamples=[];
    function sample(t){
      const phase=Number(fx.currentTime)/fx.effect.getTiming().duration;
      const night=document.documentElement.dataset.world==='night';
      const label=one('[data-switch] [data-scene=night]').getClientRects().length>0;
      const body=getComputedStyle(document.body).backgroundColor;
      const radius=parseFloat(getComputedStyle(one('.nocturne')).clipPath.split('(')[1]);
      data.push({t,phase,night,label,body,radius,water:window.waterMix,sky:opacity('[data-grade]'),
        dusk:opacity('.dusk'),wake:opacity('.afterglow'),
        lights:opacity('.lights'),sun:opacity('[data-sun]'),dayNav:opacity('.paper header'),nightNav:opacity('.nocturne header')});
      window.frameSample=requestAnimationFrame(sample);
    }
    window.frameSample=requestAnimationFrame(sample);
  });
}
async function stopMonitor(p) {
  return await p.evaluate(()=>{cancelAnimationFrame(window.frameSample);return window.motionSamples});
}
function validate(samples,continuous=true) {
  const flips=[];
  let delta=0;
  const frames=samples.filter(s=>s.water!=null);
  assert(frames.length>0);
  for (const [i,f] of frames.entries()) {
    assert(f.phase>=0&&f.phase<=1,'invalid time');
    assert.equal(f.label,f.night,'label and world differ');
    assert.equal(f.body==='rgb(8, 30, 56)',f.night,'body '+f.body);
    assert(Math.min(f.dayNav,f.nightNav)<.001,'two menus');
    assert(Math.min(f.lights,f.sun)<.001,'sun over lights');
    assert(Math.abs(f.dusk-f.wake)<.001,'warmth of reflected sky lost');
    if(!continuous)continue;
    if(f.phase<.30)assert(f.sun>.998,'sun lost at '+f.phase);
    assert(Math.abs(f.phase-.5)<.04||f.night===(f.phase>=.5),'early/late world flip '+JSON.stringify(f));
    delta=Math.max(delta,Math.abs(f.sky-f.water));
    const prev=frames[i-1];
    if(prev) {
      if(prev.night!==f.night)flips.push(f.phase);
      // The animation can advance only as far as elapsed real time permits.
      assert(Math.abs(prev.phase-f.phase)<(f.t-prev.t)/1080+.018,'phase jumped');
      assert(Math.abs(prev.sky-f.sky)<(f.t-prev.t)*.0022+.039,'sky jumped');
      assert(Math.abs(prev.water-f.water)<(f.t-prev.t)*.0022+.039,'water jumped');
    }
  }
  assert(delta<.065,'sky/water disagreement '+delta);
  return {flips,delta};
}

async function interactions(w,h) {
  const {p,open,tap,settle,log,screen,phone,close}=await profile(w,h);
  const pause=ms=>p.waitForTimeout(ms);
  try {
    await open();
    if (!reduced) {
      const peaks=[];
      for (const delay of [300,735,975]){
        await monitor(p);
        await tap('[data-switch]');
        await pause(delay);
        await tap('[data-switch]');
        await settle('day');
        const samples=await stopMonitor(p);
        const result=validate(samples);
        const peak=Math.max(...samples.map(s=>s.phase));
        assert(peak>.2&&peak<.999,'failed to reverse '+peak);
        const cut=samples.findIndex(s=>s.phase===peak);
        const decreasing=(s,i)=>i===0||s.phase<=samples[cut+i-1].phase+.0001;
        assert(samples.slice(cut).every(decreasing),'second sunset on return');
        assert.equal(samples.at(-1).phase,0);
        assert.equal(samples.at(-1).sun,1);
        assert.equal(p.url(),base);
        assert.equal(result.flips.length,peak<.5?0:2);
        peaks.push(Math.round(peak*1080));
      }
      log(2,'reversed at '+peaks.join('/')+' ms without a jump');
    }else log(2,'reduced motion skips sunset');
    await monitor(p);
    await tap('[data-switch]');await settle('night');
    await tap('[data-switch]');await settle('day');
    const samples=await stopMonitor(p);
    const result=validate(samples,!reduced);
    if (!reduced) {
      assert.equal(result.flips.length,2);
      assert(result.flips.every(n=>Math.abs(n-.5)<.04));
      assert(samples.some(s=>s.night&&s.phase===1));
    }
    log(5,(reduced?'instant switch':'world switches at '+result.flips.map(n=>Math.round(n*1000)/1000).join('/'))+', max sky vs water '+result.delta.toFixed(3)+', zero doubled menus');
    const focus=await p.locator('[data-switch]').evaluate(el=>[el.matches(':focus-visible'),getComputedStyle(el).outlineStyle]);
    assert.deepEqual(focus,[false,'none']);
    await p.keyboard.press('Tab');
    assert(await p.evaluate(()=>document.activeElement.matches(':focus-visible')&&getComputedStyle(document.activeElement).outlineStyle!=='none'));
    await p.locator('[data-switch]').focus();
    assert(await p.locator('[data-switch]').evaluate(el=>el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'));
    log(6,'no outline after touch, visible outline after keyboard');
    if(!reduced)await tap('[data-pause]');
    await pause(125);
    const plane=()=>p.evaluate(()=>document.querySelector('.water canvas').toDataURL());
    const original=await plane();
    await tap('[data-signature=day] button');
    await pause(210);
    const pen=await p.evaluate(()=>{
      const ar=document.querySelector('.intro [data-script=ar]');
      const style=getComputedStyle(ar);
      const anim=ar.getAnimations().find(a=>a.animationName==='reveal');
      return {weight:+style.fontWeight,family:style.fontFamily,loaded:document.fonts.check('340 43px Alexandria','داوود قمر'),mask:style.maskImage,
        rtl:ar.dir,frames:anim?.effect.getKeyframes().map(f=>f.maskPosition??f.maskPositionX??f.webkitMaskPositionX),
        hint:getComputedStyle(document.querySelector('.hint')).textDecorationLine};
    });
    assert(pen.weight>=300&&pen.weight<=380&&pen.loaded&&pen.family.includes('Alexandria'));
    assert.equal(pen.rtl,'rtl');assert.equal(pen.hint,'none');
    if(!reduced){
      assert(pen.mask.includes('linear-gradient')&&pen.mask.includes('46%')&&pen.mask.includes('54%'));
      assert(parseFloat(pen.frames[0])===0&&parseFloat(pen.frames.at(-1))===100,JSON.stringify(pen));
    }
    await pause(reduced?60:970);
    assert.notEqual(original,await plane(),'name not reflected');
    const old=displacement(oldWater),next=displacement(drawWater);
    assert(next.folds<old.folds/5&&next.slopeChange<old.slopeChange*.5);
    await shot(p,'ink-'+screen);
    log(4,'Alexandria '+pen.weight+', RTL, no touch underline, row inversions '+old.folds+' → '+next.folds+' of '+next.total);
    await tap('[data-signature=day] button');
    if(!reduced)await tap('[data-pause]');
    await p.evaluate(()=>document.querySelector('.turn a').scrollIntoView({block:'center',behavior:'instant'}));
    await pause(100);
    const pos=await p.evaluate(()=>scrollY);
    await tap('.turn a');await settle('night');
    await p.goBack();await settle('day');
    assert.equal(await p.evaluate(()=>scrollY),pos);
    log('Back','lower invitation restored at y='+pos);
    await open();
    await tap('.tour .start');await pause(650);
    const widths=[];
    for(let i=0;i<3;i++){
      const values=await p.evaluate(()=>{
        const visible=s=>[...document.querySelectorAll(s)].find(el=>el.getClientRects().length);
        const rect=s=>visible(s).getBoundingClientRect();
        const frame=visible('.tour .image span');
        const img=rect('.tour .image img'),box=frame.getBoundingClientRect();
        const zoom=visible('.zoom > *');
        const factor=zoom?(zoom.naturalWidth?zoom.naturalWidth/zoom.getBoundingClientRect().width:
          Math.min(...[...zoom.querySelectorAll('svg')].map(e=>e.viewBox.baseVal.width/e.getBoundingClientRect().width))):0;
        return {x:(box.x-img.x)*1440/img.width,right:(box.right-img.x)*1440/img.width,
          top:(box.top-img.top)*740/img.height,bottom:(box.bottom-img.top)*740/img.height,
          shadow:getComputedStyle(frame).boxShadow,factor,exit:rect('.exit').top,finish:rect('.steps').bottom,
          clips:[...document.querySelectorAll('.campaign svg')].map(e=>[e.viewBox.baseVal.x,e.viewBox.baseVal.width])};
      });
      assert(values.exit>=0&&values.finish<h,JSON.stringify(values));
      if(phone)assert(values.factor>=3,'insufficient detail '+JSON.stringify(values));
      else assert.match(values.shadow,/rgba\(11, 28, 56, 0\.5/);
      if(i===0) {
        assert(values.x<=347&&values.right>=1093);
        const clips=values.clips;
        assert(clips[0][0]<85&&clips.at(-1)[0]+clips.at(-1)[1]>3817);
        assert(clips.slice(1).every(([x],j)=>x-clips[j][0]-clips[j][1]<=3));
      } else if(i===2) {
        assert(values.x<56&&values.right>294&&values.right<308&&values.top<622&&values.bottom>675,'orange frame '+JSON.stringify(values));
      }
      widths.push(values.factor.toFixed(2));
      await shot(p,'tour-'+screen+'-'+(i+1));
      if(i<2){await tap('.tour .next');await pause(240)}
    }
    log(7,phone?'minimum image densities '+widths.join('/')+'×, full campaign, orange CTA only':'50% surround, full campaign, orange CTA only');
    await tap('.tour .exit');
    await tap('[data-audit]');
    await p.waitForSelector('.weekly .audited');
    await p.evaluate(()=>Promise.all(document.querySelector('.weekly svg').getAnimations({subtree:true}).map(a=>a.finished)));
    const audit=await p.evaluate(()=>{
      const paths=[...document.querySelectorAll('.weekly .audited')];
      return {gold:paths.reduce((n,el)=>n+Number(el.dataset.pages),0),color:getComputedStyle(paths[0]).fill};
    });
    assert.equal(audit.gold,220);
    assert.equal(audit.color,'rgb(237, 183, 71)');
    await shot(p,'weekly-'+screen);
    await tap('#work summary');
    const tint=await p.evaluate(()=>{
      const details=document.querySelector('#work details[open]');
      const style=getComputedStyle(details);
      return [details.getBoundingClientRect().left,details.querySelector('p').getBoundingClientRect().left,style.boxShadow,style.backgroundImage];
    });
    assert.equal(tint[0],tint[1]);assert.equal(tint[2],'none');assert.match(tint[3],/linear-gradient/);
    log(10,'220 sun-gold marks, answer tint and text start at x='+Math.round(tint[0]));
  }finally{await close()}
}

const sizes=[[390,664],[375,667],[390,844],[1440,900],[360,640],[430,932]];
const selected=sizes.filter(([w,h])=>(!process.env.KITE_WIDTH||Number(process.env.KITE_WIDTH)===w)&&(!process.env.KITE_HEIGHT||Number(process.env.KITE_HEIGHT)===h));
try {
  for(const [w,h] of selected) {
    if(!process.env.NO_GALLERY) await gallery(w,h);
    if(!process.env.ONLY_GALLERY && (w===1440 || w===390&&h===664)) await interactions(w,h);
  }
  assert(!errors.size,JSON.stringify([...errors]));
} finally { await browser.close(); }

