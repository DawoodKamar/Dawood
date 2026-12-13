import fs from 'node:fs'
const [v,angle]=process.argv.slice(2)
if(!/^v\d+$/.test(v)||!angle||angle.includes("'"))throw Error('Check the version and caption')
const file='src/lab/versions.ts'
const contents=fs.readFileSync(file,'utf8')
const id='r5-sol-'+v
if(!/\n\];\s*$/.test(contents)||contents.includes("'"+id+"'"))throw Error('Check the registry')
const line="  { id: '"+id+"', round: 'Round 5 (Astra)', name: 'sol "+v+"', angle: '"+angle+"', route: '/lab/r5/sol/"+v+"/' },"
fs.writeFileSync(file,contents.replace(/\n\];(\s*)$/,()=> '\n'+line+'\n];\n'))
console.log(id)
