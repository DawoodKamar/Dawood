import {readFileSync as read,existsSync} from 'node:fs'
import {resolve} from 'node:path'
const folder='lab/r5/lyra'
const fail=message=>{throw Error(message)}
const notes=read(folder+'/NOTES.md','utf8').split('## Previous recommendation before round 5b')[0]
const tags=[...notes.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1]).filter(s=>!s.startsWith('http'))
for(const file of tags)if(!existsSync(resolve(folder,file)))fail(file+' missing')
const html=read(folder+'/REVIEW-9.html','utf8')
const srcs=[...html.matchAll(/src="([^"]+)"/g)].map(x=>x[1])
for(const file of srcs)if(!existsSync(resolve(folder,file)))fail(file+' missing')
const items=read('src/lab/versions.ts','utf8').split('\n').filter(s=>s.includes("id: 'r5-lyra-v9'"))
if(items.length!==1||!items[0].includes('/lab/r5/lyra/v9/'))fail('Registration')
const metrics=file=>JSON.parse(read(folder+'/screens/v9/'+file+'.json'))
for(const m of ['normal','reduced']){
 const sizes=metrics('widths-'+m)
 if(sizes.length!==50||sizes.some(s=>s.overflowX||s.overflow.length||s.badText.length||s.badControls.length))fail('Viewport sweep '+m)
}
for(const engine of ['chromium','webkit']){
 if(metrics('clearance-'+engine).some(s=>s.clearance<8))fail('Control clearance')
 if(metrics('full-'+engine).some(s=>s.all.max>240||s.errors.length))fail('Words')
 if(metrics('guard-'+engine).some(s=>s.gap<14||s.cap<5))fail('Hero')
 for(const name of ['interrupt','history','next','arc','resize','flight'])if(metrics(name+'-'+engine).some(row=>row.errors?.length))fail('Console '+name+' '+engine)
}
if(metrics('contrast').some(s=>s.minimum<s.target))fail('Contrast')
if(metrics('axe').some(s=>s.violations.length))fail('Axe')
if(metrics('keyboard').some(s=>s.steps.some(n=>n.el!=='body'&&n.covered)))fail('Keyboard cover')
if(metrics('swaps-final').some(s=>s.errors.length||s.log.length!==12||s.log.some(n=>n.direction==='out'&&(n.focus!==n.id||n.y!==n.start))))fail('Restoration')
for(const size of ['390','390-full','1440'])if(!existsSync('public/lab/versions/shots/r5-lyra-v9-'+size+'.webp'))fail('Version shots')
console.log('Registration, three screenshots, geometry, timing, keyboard, contrast and axe passed.')
console.log(tags.length+' local links in v9 notes and '+srcs.length+' images in the comparison viewer resolve.')
