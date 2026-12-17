// Exercise this edition's real list filter and static route function in both
// modes. No project build or modification of the actual blog is needed.
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const src=fileURLToPath(new URL('../../../src/',import.meta.url));
const read=path=>readFileSync(src+path,'utf8');
const files=readdirSync(src+'content/blog/',{recursive:true}).filter(x=>/\.mdx?$/.test(x));
const posts=files.map(file=>{
 const text=read('content/blog/'+file).split('---')[1];
 const date=new Date(text.match(/^date:\s*([^\s]+)/m)[1]);
 assert.ok(!isNaN(+date));
 return {id:file.replace(/\.mdx?$/,''),data:{draft:/^draft:\s*true\s*$/m.test(text),date}};
});
const list=read('lab/r7/kite/v10/PostList.astro');
assert.match(list,/const posts = Astro.props.posts \?\? await getPosts\(\);/);
assert.match(read('pages/lab/r7/kite/v10/index.astro'),/Ending posts=\{await getPosts\(\)\}/);
assert.match(list,/display.length === 0 \? <p>\{copy.empty\}<\/p>/);
const source=read('lab/r7/kite/v10/site.ts');
const route=read('pages/lab/r7/kite/v10/thoughts/[slug].astro');
const filter=source.slice(source.indexOf('export const getPosts')).replace('export ','').replace('import.meta.env.PROD','prod');
const paths=route.match(/export async function getStaticPaths\(\) \{[\s\S]*?\n\}/)[0].replace('export ','');
const test=new Function('getCollection','prod',filter+'\n'+paths+'\nreturn {getPosts,getStaticPaths}');
const published={id:'published-test',data:{date:new Date('2026-10-01'),draft:false}};
for (const prod of [false,true]) for (const fixture of [posts,posts.concat(published)]){
 const getCollection=async (name,fn)=>{assert.equal(name,'blog');return fixture.filter(fn)};
 const {getPosts,getStaticPaths}=test(getCollection,prod);
 const expected=fixture.filter(item=>item.id!=='meeting-room-microphone'&&!(prod&&item.data.draft)).sort((a,b)=>b.data.date-a.data.date).map(x=>x.id);
 const out=(await getPosts()).map(x=>x.id);
 assert.deepEqual(out,expected);
 assert.deepEqual((await getStaticPaths()).map(x=>x.params.slug),expected);
 console.log(prod?'production':'development',fixture===posts?'current blog':'with published fixture',out.length,'links and paths',out);
}


