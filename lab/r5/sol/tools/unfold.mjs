import {open, sizes, base, goto} from './browser.mjs'
import {grid} from './study.mjs'
const [v='v3',step='a']=process.argv.slice(2)
const b=await open()
for (const [width,height,targets] of [[390,844,[0,45,100,145,208,260,310,377,446,576,792,940,1140,1350,1595,1780]],[1440,900,[0,90,181,265,360,470,678,920]]]){
 const p=await b.newPage(sizes(width,height))
 await goto(p,base+'/lab/r5/sol/'+v+'/',1200)
 const shots=[]
 for(const top of targets){
   await p.evaluate(y=>scrollTo(0,y),top)
   await p.waitForTimeout(245)
   shots.push(await p.screenshot())
 }
 await grid(v+'-unfold-'+step+'-'+width,shots,width===390?4:2,width===390?213:546,width===390?461:341)
 await p.close()
}
await b.close()
