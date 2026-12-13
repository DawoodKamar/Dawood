import {pw,here} from './browser.mjs';
import {pathToFileURL} from 'node:url';
const b=await pw.chromium.launch();
const tour=process.argv[3]==='tour';
try{
  for(const width of [728,390]){
    const p=await b.newPage({viewport:{width,height:1300}});
    await p.goto(pathToFileURL(here+(tour?'/walkthrough.html':'/first-screens.html')).href);
    await p.waitForTimeout(100);
    const dims=await p.evaluate(()=>({height:Math.ceil(document.querySelector('main').getBoundingClientRect().bottom),overflow:document.documentElement.scrollWidth-innerWidth,imgs:[...document.images].map(i=>i.naturalWidth)}));
    console.log(width,dims);
    await p.setViewportSize({width,height:dims.height});
    await p.waitForTimeout(140);
    await p.screenshot({path:here+'/review/'+(tour?'walkthrough':'viewer')+'-'+width+'.png'});
    for(const i of (tour?[0,1,2,3,4,5]:[0,1,2])){
      await p.locator('[data-show]').nth(i).click();
      console.log(await p.locator('img:visible').evaluateAll(img=>img.map(i=>i.dataset.picture)));
    }
    await p.close()
  }
}finally{await b.close()}
