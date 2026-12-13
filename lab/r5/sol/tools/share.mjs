import {open,goto,base,sizes} from './browser.mjs'
import sharp from 'sharp'
const v=process.argv[2]
const b=await open()
const p=await b.newPage(sizes(1200,630,{reducedMotion:'reduce'}))
await goto(p,base+'/lab/r5/sol/'+v+'/',620)
await p.addStyleTag({content:['v4','v5','v6','v7'].includes(v)?'.dock,.cue {display:none!important}.poster{height:630px!important;min-height:630px!important;padding:34px 64px!important;column-gap:4vw}.masthead h1{height:300px!important}.masthead p{font-size:21px!important}.pitch{font-size:31px!important;margin-top:14px!important}.quarters button span{font-size:26px!important}.quarters button{min-height:62px!important}.scale{margin-top:3px!important;width:380px!important}.pile{max-height:108%!important;top:50%!important}':'.dock,.cue {display:none!important}.poster{height:630px!important;min-height:630px!important;padding-block:32px 29px!important}.masthead h1{height:136px!important}'})
const img=await p.screenshot()
await sharp(img).jpeg({quality:90,mozjpeg:true}).toFile('public/lab/r5/sol/'+v+'/share.jpg')
console.log(await p.evaluate(()=>{let m=document.querySelector('main');const words=m.innerText.trim().split(/\s+/);return [words.length,words.join(' ')]}))
await b.close()
