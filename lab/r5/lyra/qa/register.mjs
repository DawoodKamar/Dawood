import {readFileSync,writeFileSync} from 'node:fs'
const [pass,angle]=process.argv.slice(2)
if(!/^v\d+$/.test(pass)||!angle||angle.includes("'"))throw Error('pass and plain description required')
const filename='src/lab/versions.ts'
const before=readFileSync(filename,'utf8')
const id='r5-lyra-'+pass
if(before.includes("id: '"+id+"'"))throw Error('Already listed')
const after=before.replace(/\n\];\s*$/,"\n  { id: '"+id+"', round: 'Round 5 (Astra)', name: 'lyra "+pass+"', angle: '"+angle+"', route: '/lab/r5/lyra/"+pass+"/' },\n];\n")
if(before===after||before!==readFileSync(filename,'utf8'))throw Error('Registry changed')
writeFileSync(filename,after)
