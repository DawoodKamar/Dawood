// Exercise each item in the round seven jury report on the existing server.
// The separate frame harness avoids taking screenshots while measuring speed.
import {createRequire} from 'node:module';
import {realpathSync,readFileSync,existsSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const site=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v5/';
const shots=new URL('./screens/v5/',import.meta.url).pathname;
const errors=new Set();
let passed=0;
const reduce=!!process.env.REDUCE;
const local=!!process.env.KITE_LOCAL;
const expect=(value,why)=>assert(value,why);

async function profile(width,height) {
  const phone=width<500;
  const c=await browser.newContext({
    viewport:{width,height},deviceScaleFactor:phone?3:1,isMobile:phone,hasTouch:phone,
    reducedMotion:reduce?'reduce':'no-preference',
  });
  const page=await c.newPage();
  page.setDefaultTimeout(4500);
  if(process.env.KITE_NO_HMR)await page.routeWebSocket('**/*',()=>{});
  if(local)await page.addInitScript(()=>Object.defineProperty(HTMLCanvasElement.prototype,'transferControlToOffscreen',{value:undefined}));
  const fail=message=>errors.add(width+' '+message);
  page.on('response',r=>{if(r.status()>=400)fail('HTTP '+r.status()+' '+r.url())});
  page.on('pageerror',e=>fail(e.message));
  page.on('console',m=>{if(m.type()==='error')fail(m.text())});
  const one=selector=>page.locator(selector).first();
  const sleep=t=>page.waitForTimeout(t);
  const marks=()=>page.evaluate(()=>history.length);
  const world=target=>page.waitForSelector('html[data-world='+target+']');
  const idle=async()=>{
    await page.waitForFunction(()=>document.querySelector('[data-side=night]').getAnimations().every(a=>a.playState!=='running'&&!a.pending));
    await sleep(75);
  };
  async function open(query='') {
    const result=await page.goto(site+query);
    if(result) assert.equal(result.status(),200);
    else assert.equal(page.url(),site+query,'same-document fragment');
    await page.waitForSelector('.water.ready');
    await page.evaluate(()=>document.fonts.ready);
  }
  async function press(selector) {
    const el=typeof selector==='string'?one(selector):selector;
    if(phone)await el.tap();
    else {
      await el.focus();
      expect(await el.evaluate(e=>e===document.activeElement),'keyboard focus '+selector);
      await page.keyboard.press('Enter');
    }
  }
  async function capture(name) {
    if(!process.env.SHOTS)return;
    await page.screenshot({path:shots+name+'-'+width+'.png',scale:'css'});
  }
  const focused=async selector=>expect(await one(selector).evaluate(e=>e===document.activeElement),'focus '+selector);
  async function check(number,task) {
    try {
      const result=await task();
      console.log('PASS',width,number,result||'');
      passed++;
    } catch(error) {
      const issue=String(error.stack).slice(0,680);
      console.log('FAIL',width,number,issue);
      fail(number+' '+issue);
    }
  }
  await check('1 · Platform bar length and colour',async()=>{
    await open('?view=night&project=platform');
    const [before,after]=await page.locator('.builds .bar').evaluateAll(nodes=>nodes.map(el=>({
      text:el.innerText,w:el.getBoundingClientRect().width,bg:getComputedStyle(el).backgroundColor,
    })));
    assert.equal(before.text,'707');assert.equal(after.text,'1,628');
    assert(Math.abs(before.w/after.w-707/1628)<.001);
    assert.notEqual(before.bg,after.bg);
    assert.equal(before.bg,'rgb(161, 190, 219)');
    await capture('platform');
    return Math.round(before.w)+' / '+Math.round(after.w)+' px';
  });
  await check('2 · Day, night and shore-light history',async()=>{
    await open();
    const length=await marks();
    await press('[data-switch]');await world('night');await idle();
    assert.equal(await marks(),length+1);
    assert.equal(new URL(page.url()).search,'?view=night');
    await press('[data-light=sky]');
    await page.waitForURL(site+'?view=night&project=sky');
    assert.equal(await marks(),length+2);
    await press('[data-light=scg]');
    await page.waitForURL(site+'?view=night&project=scg');
    assert.equal(await marks(),length+3);
    await page.goBack();await page.waitForSelector('[data-exhibit=sky]:not([hidden])');
    await page.goBack();await page.waitForSelector('[data-exhibit=musubi]:not([hidden])');
    await page.goBack();await world('day');await idle();assert.equal(page.url(),site);
    await page.goForward();await world('night');await idle();
    await page.goForward();await page.waitForSelector('[data-exhibit=sky]:not([hidden])');
    await press('[data-switch]');await world('day');await idle();
    assert.equal(page.url(),site);
    return 'three native history entries, Back and Forward';
  });
  await check('3 · Reveal geometry, glow and lights',async()=>{
    await open();
    const details=await page.evaluate(()=>{
      const stage=document.querySelector('[data-side=night]');
      const effect=stage.getAnimations()[0].effect;
      const root=document.querySelector('[data-lake]').getBoundingClientRect();
      const sun=document.querySelector('[data-sun]').getBoundingClientRect();
      const shore=document.querySelector('[data-water]').getBoundingClientRect();
      return {duration:effect.getTiming().duration,clip:effect.getKeyframes().at(-1).clipPath,x:sun.left+sun.width/2-root.left,y:shore.top-root.top};
    });
    const coords=details.clip.match(/[\d.]+(?=px)/g).map(Number);
    assert(Math.abs(coords[1]-details.x)<1&&Math.abs(coords[2]-details.y)<1,'circle origin');
    assert(details.duration>=950&&details.duration<=1150);
    const counts=[];
    for(const side of ['night','day']) {
      await press(side==='night'?'[data-sun]':'[data-switch]');
      // In v5 the label is committed halfway through, so start the sample
      // at the gesture and check the destination after the full motion.
      const samples=await page.evaluate(async reduced=>{
        const frames=[];
        const plate=document.querySelector('[data-side=night]');
        const sun=document.querySelector('[data-sun]'),lights=document.querySelector('.lights');
        const until=performance.now()+(reduced?120:1190);
        while(performance.now()<until) {
          const radius=parseFloat(getComputedStyle(plate).clipPath.split('(')[1]);
          frames.push({radius,sun:+getComputedStyle(sun).opacity,lights:+getComputedStyle(lights).opacity});
          await new Promise(resolve=>setTimeout(resolve,80));
        }
        return frames;
      },reduce);
      await world(side);
      const radii=samples.map(x=>x.radius);
      expect(samples.every(x=>!(x.sun>.005&&x.lights>.005)),'sun overlaps a shore light');
      const distinct=new Set(radii.map(Math.round)).size;
      if(reduce)assert(distinct<=1,'reduced motion');
      else {
        assert(distinct>=6,'no circular progression '+radii);
        const delta=radii.slice(1).map((x,i)=>x-radii[i]);
        assert(delta.every(d=>side==='night'?d>=-1:d<=1),'non-monotonic reveal');
        assert(Math.max(...delta.map(Math.abs))<Math.max(...radii)*.38,'single-frame cut');
      }
      counts.push(distinct);
      expect(await page.evaluate(()=>[...document.querySelectorAll('[data-lake] *')].every(el=>getComputedStyle(el).filter==='none')),'CSS filter');
    }
    return 'distinct radii at 80 ms intervals '+counts.join(', ');
  });
  await check('4 · Two-script name, clue, ink and reflection',async()=>{
    await open();
    await sleep(reduce?30:2180);
    const hint=one('.hint');
    assert.equal((await hint.innerText()).trim(),'داوود قمر');
    assert.equal(await hint.evaluate(el=>getComputedStyle(el).opacity),'1');
    expect(await one('[data-signature=day] button').evaluate(el=>getComputedStyle(el).webkitTapHighlightColor==='rgba(0, 0, 0, 0)'),'default tap paint');
    if(!reduce)await press('[data-pause]');
    await sleep(175);
    const photo=()=>page.evaluate(()=>document.querySelector('[data-water] canvas').toDataURL());
    const before=await photo();
    await press('[data-signature=day] button');
    await sleep(reduce?180:1200);
    assert.equal(await one('[data-signature=day] [data-name]').textContent(),'داوود قمر');
    assert(await one('[data-signature=day] [data-script=ar]').isVisible());
    assert(await one('[data-signature=day] [data-script=ar]').evaluate(el=>getComputedStyle(el).fontFamily.includes('Alexandria')&&document.fonts.check('340 32px Alexandria','داوود قمر')));
    expect(await photo()!==before,'frozen water did not reflect new lettering');
    await capture('arabic');
    await press('[data-signature=day] button');
    assert.equal(await one('[data-signature=day] [data-name]').textContent(),'Dawood Kamar');
    if(!reduce) {
      const starts=await page.evaluate(()=>[...document.querySelectorAll('[data-signature=day] path')].filter(el=>parseFloat(el.style.getPropertyValue('--wait'))>425).map(el=>getComputedStyle(el).opacity));
      expect(starts.every(v=>v==='0'),'pen dots before the stroke');
    }
  });
  await check('5 · Portrait, sharp photograph and clear sky',async()=>{
    await open();
    const result=await page.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const picture=document.querySelector('.picture');
      return {
        face:rect('.daylight img').width,source:picture.currentSrc.split('/').at(-1),
        resolution:picture.naturalWidth,sky:rect('[data-water]').top-rect('[data-panorama]').top,
        end:rect('[data-switch]').bottom,border:getComputedStyle(document.querySelector('[data-sun]')).borderTopWidth,
        glow:getComputedStyle(document.querySelector('[data-sun] span')).backgroundImage,
      };
    });
    assert(result.face>=240&&result.sky>=120,'face or sky '+JSON.stringify(result));
    assert(result.end<=height+.5,'switch out of view');
    assert.equal(result.source,phone?'lake-800.webp':'lake.webp');
    assert.equal(result.resolution,phone?800:1920);
    assert.equal(result.border,'0px');assert(result.glow.includes('radial-gradient'));
    return Math.round(result.face)+' px portrait, '+Math.round(result.sky)+' px to shoreline';
  });
  await check('6 · Page ring, weekly audit and three real captures',async()=>{
    await open('#work');
    const ring=one('[data-scale=ring]');
    await ring.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const marks=await ring.evaluate(el=>[...el.querySelectorAll('path')].map(node=>({n:(node.getAttribute('d').match(/M/g)||[]).length,weekly:node.classList.contains('audited')})));
    assert.equal(marks.reduce((n,item)=>n+item.n,0),590);
    assert.equal(marks.filter(m=>m.weekly).reduce((n,item)=>n+item.n,0),220);
    await press('[data-audit]');
    assert.equal(await one('[data-audit]').getAttribute('aria-pressed'),'true');
    assert.match(await one('.audit [role=status]').innerText(),/220/);
    for(const name of ['Home','Neo','Demos']) {
      await press('[data-example='+name+']');
      assert.equal(await one('[data-example='+name+']').getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('.pages .center:visible').count(),1);
      const picture=one('.pages .center:visible img');
      await picture.evaluate(el=>el.decode());
      assert(await picture.evaluate(el=>el.naturalWidth>=1100));
      assert.equal(await one('.notes p:visible a').getAttribute('href'),await one('.center:visible').getAttribute('href'));
    }
    await sleep(400);
    await capture('audit');
    await press('[data-audit]');
    assert.equal(await one('[data-audit]').getAttribute('aria-pressed'),'false');
  });
  await check('7 · Neo tour, context, zoom, exit and form focus',async()=>{
    await open();
    await press('.start');await focused('.next');
    await sleep(reduce?60:850);
    for(let i=0;i<3;i++) {
      const values=await page.evaluate(()=>{
        const current=selector=>[...document.querySelectorAll(selector)].find(el=>el.getClientRects().length);
        const frame=current('.image span');
        const crop=current('.zoom > :not([hidden])');
        const exit=current('.exit').getBoundingClientRect();
        return {
          step:current('.stop h3 span').textContent,
          image:current('.image img').getBoundingClientRect().width,
          contrast:parseFloat(getComputedStyle(frame).outlineWidth),
          crop:crop?.getBoundingClientRect().width,
          zoom:crop?(crop.naturalWidth||1203)/crop.getBoundingClientRect().width:undefined,
          exit:exit.top>=-1&&exit.bottom<=innerHeight,
        };
      });
      assert.equal(values.step,(i+1)+' of 3');
      expect(values.exit,'End tour off screen '+JSON.stringify(values));
      assert(values.image>=width*.5&&values.contrast>=3);
      if(phone)assert(values.crop>=290&&values.zoom>=3,'phone crop too small');
      await capture('tour-stop-'+(i+1));
      if(i<2) {
        if(phone) await press('.next');
        else await page.keyboard.press('ArrowRight');
        await sleep(reduce?40:300);
      }
    }
    await press('.prev');await press('.next');
    if(phone)await press('.exit');else await page.keyboard.press('Escape');
    await focused('.start');
    await press('.start');await press('.next');await press('.next');await press('.next');
    await focused('#contact input[name=name]');
    assert(!await one('[data-tour] figcaption').isVisible());
  });
  await check('8 · Mac deep links, room comparison, full captures, stars and sign-off',async()=>{
    for(const query of ['?project=mac','?view=night&project=apps','?view=night&project=mac']) {
      await open(query);
      await world('night');
      assert(await one('[data-exhibit=mac]').isVisible());
    }
    assert.match(await one('[data-reading]:visible strong').innerText(),/90 to 95%/);
    await press('[data-room=glass]');
    assert.match(await one('[data-reading]:visible strong').innerText(),/64 to 90%/);
    const range=await one('[data-reading]:visible .scale').evaluate(el=>el.querySelector('i').clientWidth/el.clientWidth);
    assert(Math.abs(range-.26)<.01);
    await press('[data-room=normal]');
    await press('[data-dictation] button');
    assert.equal(await one('[data-dictation] .sample span:visible').innerText(),'Dawood Kamar');
    assert(await one('.nocturne [data-signature=night]').isVisible());
    const moving=await page.evaluate(()=>document.querySelector('.stars').getAnimations({subtree:true}).filter(a=>a.playState==='running').length);
    expect(reduce?moving===0:moving>=4,'star motion '+moving);
    for(const project of ['musubi','sky','scg','phone','mac','platform']) {
      await press('[data-light='+project+']');
      await page.waitForURL(u=>u.searchParams.get('project')===project);
      if(!reduce) await sleep(220);
      const card=one('[data-exhibit='+project+']');
      expect(await card.isVisible(),project+' hidden');
      if(['musubi','sky','scg'].includes(project)) {
        const picture=card.locator('img');
        await picture.evaluate(el=>el.decode());
        const image=await picture.evaluate(async el=>{
          // A srcset element's naturalWidth is rounded to CSS pixels. Measure
          // its actual selected file separately to avoid that rounding.
          const original=new Image();
          original.src=el.currentSrc;
          await original.decode();
          const r=el.getBoundingClientRect();
          return [r.top,r.bottom,document.querySelector('.lights').getBoundingClientRect().top,r.width/r.height,original.naturalWidth/original.naturalHeight,getComputedStyle(el).objectFit];
        });
        expect(image[0]>0&&image[1]<=image[2]&&Math.abs(image[3]-image[4])<.005&&image[5]==='contain','cropped '+project+' '+image);
      }
      if(project==='phone') {
        for(let i=0;i<3;i++)await press('[data-exhibit=phone] .step button');
        assert.equal(await card.locator('.passed').count(),52);
      }
    }
    if(!phone) {
      await one('[data-light=platform]').focus();
      await page.keyboard.press('ArrowRight');
      await focused('[data-light=musubi]');
    }
  });
  await check('9 · Five day answers with in-place highlights',async()=>{
    await open('#work');
    const answers=await page.locator('#work details').all();
    assert.equal(answers.length,5);
    for(const item of answers) {
      const trigger=item.locator('summary');
      await press(trigger);
      expect(await item.evaluate(el=>el.open && getComputedStyle(el).backgroundImage!=='none'&&el.querySelector('p').getClientRects().length),'answer or highlight missing');
      await press(trigger);
      assert(!await item.evaluate(el=>el.open));
    }
  });
  await check('10 · Both history triggers, current preview, date and public caption for every entry',async()=>{
    await open();
    let total=0;
    for(const trigger of ['.history .trigger','.nocturne [data-history-open]:visible']) {
      if(trigger.startsWith('.nocturne')){
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await press('[data-switch]');await world('night');await idle();
      }
      await press(trigger);await page.waitForSelector('dialog[open]');
      const archive=one('[data-history]');
      const current=Number(await archive.getAttribute('data-current'));
      const records=JSON.parse(await archive.getAttribute('data-records'));
      total=records.length;
      assert(current>0);
      assert.equal(records[current-1].id,'r7-kite-v5');
      assert.equal(Number(await archive.locator('input').inputValue()),current);
      assert.equal(await archive.locator('a').getAttribute('href'),'/lab/r7/kite/v5/');
      await page.waitForFunction(()=>[...document.querySelectorAll('.shots img')].every(img=>img.naturalWidth>0));
      assert.equal(await archive.locator('time').getAttribute('datetime'),'2026-12-14');
      await press('[data-step="-1"]');
      assert.equal(Number(await archive.locator('input').inputValue()),current-1);
      for (const [i,{id,date,line,preview}] of records.entries()) {
        assert(date&&line&&line.length>25&&preview,'missing archive metadata '+(i+1));
        assert.doesNotMatch(line,/another way to explore|\b(?:Juno|Lark|Kite|Opus|Astra|Fable|studio)\b|Round +\d|Simple:|Free:|Blank:|\/lab\//i);
        const file='public/lab/versions/shots/'+id;
        assert(existsSync(file+'-390.webp')&&existsSync(file+'-1440.webp'),id+' screenshots');
        if(process.env.CHECK_ORIGINAL_DATES) {
          const stamp=statSync(file+'-390.webp').mtime.toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});
          assert.equal(date,stamp,id);
        }
      }
      if(phone) {
        const slider=await archive.locator('input').boundingBox();
        await page.touchscreen.tap(slider.x+slider.width*.43,slider.y+slider.height/2);
        await press('dialog .close');
      } else {
        await archive.locator('input').focus();await page.keyboard.press('Home');
        assert.equal(await archive.locator('input').inputValue(),'1');
        await page.keyboard.press('Escape');
      }
      await page.waitForSelector('dialog[open]',{state:'hidden'});
      await focused(trigger);
    }
    return total+' dated entries';
  });
  await check('11 · Removable personal line and night navigation',async()=>{
    await open('?view=night');
    const source=readFileSync('src/lab/r7/kite/v5/Lake.astro','utf8');
    const moon=source.match(/const moonLine = '([^']*)';/)[1];
    if (moon) {
      assert.equal(await one('.moon-line').textContent(),moon);
      assert.equal(source.split(moon).length,2);
      assert(moon.includes('قمر')&&moon.includes('moon'));
    } else assert.equal(await page.locator('.moon-line').count(),0);
    assert(source.includes('moonLine &&'));
    assert.equal(await one('#projects [href="#more"]').innerText(),'Behind the sites');
    await press('#projects [href="#more"]');await page.waitForURL(url=>url.hash==='#more');
    await press('#more [data-go=day]');await world('day');await idle();
  });
  await check('Water · pause, drag, tap and redraw',async()=>{
    await open();
    const plane=one('[data-water] canvas');
    assert.equal(await plane.getAttribute('data-engine'),local?'local':'worker');
    if (!reduce) await press('[data-pause]');
    assert.equal((await one('[data-pause]').innerText()).trim(),'Play water');
    assert.equal(await one('[data-pause] .play').evaluate(el=>getComputedStyle(el).display),'block');
    const pixels=()=>plane.evaluate(el=>el.toDataURL().slice(-5000));
    await sleep(125);
    const paused=await pixels();
    await sleep(140);
    assert.equal(await pixels(),paused);
    await press('[data-pause]');
    await press('[data-water] button');
    await sleep(165);assert.notEqual(await pixels(),paused);
    if(phone) {
      const cdp=await c.newCDPSession(page);
      const drag=async (x,y,dx,dy)=>{
        for(let i=0;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{
          type:i===0?'touchStart':i===12?'touchEnd':'touchMove',
          touchPoints:i===12?[]:[{x:x+dx*i/11,y:y+dy*i/11}],
        });
      };
      const water=await one('[data-water]').boundingBox();
      const pos=await page.evaluate(()=>scrollY);
      await drag(67,water.y+water.height*.29,210,0);
      assert.equal(await page.evaluate(()=>scrollY),pos);
      assert.equal(page.url(),site);
      const sun=await one('[data-sun]').boundingBox();
      await drag(sun.x+sun.width/2,sun.y+sun.height/2,0,88);
      await world('night');
      if(!reduce)await idle();
      await press('[data-light=sky]');
      await page.waitForSelector('[data-exhibit=sky]:not([hidden])');
      const scg=await one('[data-light=scg]').boundingBox();
      await drag(scg.x+scg.width/2,scg.y+scg.height/2,0,-175);
      expect(await page.evaluate(()=>scrollY)>pos,'vertical pan blocked');
      assert.equal(new URL(page.url()).searchParams.get('project'),'sky');
    } else {
      await one('[data-sun]').focus();await page.keyboard.press('ArrowDown');
      await world('night');await idle();
      await page.keyboard.press('Escape');await world('day');await idle();
    }
  });
  await check('Writing and contact · follow drafts and intercept the POST locally',async()=>{
    await open();
    await press('.paper [href="#thoughts"]');
    await page.waitForURL(site+'#thoughts');
    await press('.posts a');await page.waitForSelector('article .prose');
    assert.equal(await one('article strong').innerText(),'Draft');
    const first=page.url();
    await press('article .prose a');await page.waitForSelector('article .prose');
    assert.equal(await one('article strong').innerText(),'Draft');assert.notEqual(page.url(),first);
    await press('footer a');await page.waitForURL(site+'thoughts/');
    await press('nav .name');await page.waitForURL(site);
    const url=site+'thanks/';
    const response=await page.request.get(url);
    let received;
    await page.route(url,async route=>{
      received=[route.request().method(),Object.fromEntries(new URLSearchParams(route.request().postData()))];
      await route.fulfill({response});
    });
    await one('form [name=name]').fill('Local preview');
    await one('form [name=email]').fill('test@example.org');
    await one('form textarea').fill('Preview only');
    await press('form button');await page.waitForURL(url);
    assert.deepEqual(received,['POST',{'form-name':'contact','bot-field':'',name:'Local preview',email:'test@example.org',message:'Preview only'}]);
  });
  await c.close();
}
try {
  for(const [w,h] of [[390,844],[1440,900]]) {
    if (!process.env.KITE_WIDTH || Number(process.env.KITE_WIDTH)===w) await profile(w,h);
  }
} finally {await browser.close();}
console.log({passed,errors:[...errors]});
if(errors.size)process.exitCode=1;
