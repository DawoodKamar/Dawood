import {grid} from './study.mjs'
import fs from 'node:fs'
const vs=process.argv.slice(2)
const old='public/lab/versions/shots/'
const anchor='/tmp/claude-1000/jury-ad/'
const ux='/tmp/claude-1000/jury-ux/'
const mobile=vs.map(v=>'lab/r5/sol/'+v+'/screens/final-390.png')
const desktop=vs.map(v=>'lab/r5/sol/'+v+'/screens/final-1440.png')
const name=vs.join('-')+'-against'
const oldIds=['r4-rogue','r4-ember','r4-relic','r3-uniform']
await grid(name+'-phone',[...mobile,...oldIds.map(id=>old+id+'-390.webp'),anchor+'cal1-m1.png',anchor+'cal2-m0.png',anchor+'cal3-m4.png',ux+'cal3-p1.png'],vs.length===1?3:5,303,656)
await grid(name+'-desktop',[...desktop,old+'r4-rogue-1440.webp',old+'r4-ember-1440.webp',anchor+'cal1-d1.png',anchor+'cal3-d0.png',ux+'cal3-d1.png'],2,660,413)
