import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {grid} from './study.mjs'
const v=process.argv[2]
const root='lab/r5/sol/'+v+'/motion/'
for(let width of [390,1440]){
 if(v==='v5'||v==='v6'||v==='v7'){
  const video=root+'tour-'+width+'.webm'
  if(!fs.existsSync(video))continue
  const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',video]))
  const grid=width===390?'scale=224:-2,tile=5x4':'scale=360:-2,tile=4x5'
  const filter='fps='+20/duration+','+grid+':padding=5:color=0xe5e2d8'
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',video,'-vf',filter,'-frames:v','1','-quality','87','lab/r5/sol/study/'+v+'-'+width+'-video.webp'])
  continue
 }
 const files=fs.readdirSync(root).filter(x=>x.startsWith('tour-'+width+'-')&&x.endsWith('.png'))
 if(files.length)await grid(v+'-'+width+'-video',files.map(x=>root+x),files.length,width===390?550:580,width===390?690:450)
}
