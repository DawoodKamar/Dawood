import {open} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
import {grid} from './study.mjs'
const version=process.argv[2]||'v1'
const dest='public/lab/r5/sol/'+version+'/'
const b=await open()
const p=await b.newPage({viewport:{width:1200,height:1120}})
await p.setContent('<style>*{margin:0}body{background:#fff2a0}canvas{width:1190px;height:1100px;filter:drop-shadow(5px 24px 15px #24250940);}</style><canvas width="1320" height="1220"></canvas>')
const mod=fs.readFileSync('src/lab/r5/sol/'+version+'/paper.js','utf-8')
await p.addScriptTag({content:mod.replaceAll('export ','')+';window.printForms=printer(document.querySelector("canvas"));'})
const pics=[]
for(const phase of [0,1,2]){
 const raw=await p.evaluate(f=>{window.printForms.draw(f);return document.querySelector('canvas').toDataURL()},phase)
 if(phase===0&&Number(version.slice(1))>=3) await sharp(Buffer.from(raw.split(',')[1],'base64')).resize(700).webp({quality:85,alphaQuality:85}).toFile(dest+'first.webp')
 if(phase===2) await sharp(Buffer.from(raw.split(',')[1],'base64')).resize(1000).webp({quality:85,alphaQuality:86}).toFile(dest+'forms.webp')
 pics.push(await p.screenshot())
}
await grid('forms-'+version,pics,3,530,498)
await b.close()
