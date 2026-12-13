import {start,context,open,drag,tap,position,dir,sizes} from './browser.mjs'
const [v='v2']=process.argv.slice(2)
const browser=await start()
try {
  for (const [w,h] of sizes) {
    for (const reducedMotion of ['no-preference','reduce']) {
      const {p,c,errors}=await context(browser,w,h,{reducedMotion})
      const check=(ok,name)=>{if(!ok){console.error('FAIL',name);process.exitCode=1}}
      const sleep=ms=>p.waitForTimeout(ms)
      await open(p,v)
      p.on('framenavigated',f=>console.log('navigated',f.url()))
      p.on('console',m=>{if(m.text().includes('vite'))console.log(m.text().slice(0,100))})
      await sleep(1300)
      await tap(p,'.machine')
      await sleep(430)
      check((await p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate'))==='6','case tap')
      await tap(p,'[data-rate="51"]')
      await sleep(540)
      await drag(p,'.dial',.84,.13,11,16)
      await sleep(470)
      check((await p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate'))==='6','thumb rail')
      await position(p,'.window')
      await sleep(320)
      const index=async()=>Number(await p.locator('.screen:not([inert])').getAttribute('data-view'))
      const total=await p.locator('.screen').count()
      for(const direction of [1,1,-1]){
        const before=await index()
        await drag(p,'.window',direction===1?.68:.27,direction===1?.22:.75,11,16)
        await sleep(420)
        const after=await index()
        console.log(w,reducedMotion,before,after)
        check((before+direction+total)%total===after,'archive swipe')
        check(!(await p.locator('dialog').isVisible()),'modal after swipe')
      }
      await p.locator('.screen:not([inert])').focus()
      await p.keyboard.press('ArrowRight')
      await sleep(720)
      check(await p.evaluate(()=>document.activeElement.dataset.view==='2'),'archive keyboard')
      await p.keyboard.press('Enter')
      await sleep(180)
      check(await p.locator('dialog').isVisible(),'keyboard activate')
      await p.keyboard.press('Escape')
      check(await p.evaluate(()=>document.activeElement.dataset.view==='2'),'keyboard close')
      await position(p,'.checks')
      await sleep(390)
      if(await p.locator('.command').count()){
        await tap(p,'.command')
        await sleep(340)
        check(await p.locator('.replay').getAttribute('aria-pressed')==='true','magnify')
        await tap(p,'.command')
        await sleep(400)
        check(await p.locator('.replay').getAttribute('aria-pressed')==='false','reset magnifier')
      }else{
        await tap(p,'.replay')
        await sleep(340)
        await tap(p,'.replay')
        await sleep(1840)
        check((await p.locator('.check-roll b').textContent())==='33','replay')
        check((await p.locator('[data-result]').textContent()).includes('33'),'replay result')
      }
      check(!errors.length,'console')
      await c.close()
    }
  }
} finally {await browser.close()}
