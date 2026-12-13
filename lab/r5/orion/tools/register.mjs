import fs from 'node:fs';
const [v,angle]=process.argv.slice(2);
if(!/^v\d+$/.test(v)||!angle||angle.includes("'"))throw Error('Use a distinct version and angle');
const id='r5-orion-'+v;
const entry="  { id: '"+id+"', round: 'Round 5 (Astra)', name: 'orion "+v+"', angle: '"+angle+"', route: '/lab/r5/orion/"+v+"/' },\n";
const path='src/lab/versions.ts';
const s=fs.readFileSync(path,'utf8');
if(s.includes("id: '"+id+"'"))throw Error('Already registered');
const end=s.lastIndexOf('];');
if(end<1 || s.slice(end).trim()!=='];')throw Error('Registry shape changed');
const at=Buffer.byteLength(s.slice(0,end));
const fd=fs.openSync(path,'r+');
try{
 if(fs.fstatSync(fd).size!==Buffer.byteLength(s))throw Error('Versions changed, read again');
 fs.writeSync(fd,entry+s.slice(end),at);
}finally{fs.closeSync(fd)}
console.log(entry.trim())
