import fs from 'node:fs';
import path from 'node:path';
const [from,to]=process.argv.slice(2);
if(![from,to].every(x=>/^v\d+$/.test(x))) throw Error('Version folders required');
for (const folder of ['src/pages','src','public']){
 const base=path.join(folder,'lab/r5/orion'),src=path.join(base,from),dest=path.join(base,to);
 if(fs.existsSync(dest))throw Error('Never replace a pass');
 fs.cpSync(src,dest,{recursive:true,errorOnExist:true});
 for(const f of fs.readdirSync(dest,{recursive:true}).filter(f=>/\.(astro|js|css)$/.test(f))){
  const file=path.join(dest,f);
  const contents=fs.readFileSync(file,'utf8').replaceAll('orion/'+from+'/', 'orion/'+to+'/').replaceAll('orion-'+from, 'orion-'+to);
  fs.writeFileSync(file,contents);
 }
}
fs.mkdirSync('lab/r5/orion/screens/'+to,{recursive:true});
