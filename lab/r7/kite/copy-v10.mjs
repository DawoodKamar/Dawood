// Check rendered page copy, including all hidden panels, captions and
// accessible names. Source JavaScript, editorial comments and styles do not
// belong to the public copy. Check the printed text and its links separately.
import {createRequire} from 'node:module';
import {execFileSync as exec} from 'node:child_process';
import {readFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(exec('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const browser=await chromium.launch();
const url=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
const role='Website & Product-Led Growth Lead at Squirro';
const forbidden=/—|\b(Devood|agency|startup|co-founder|clients?|revenue|pricing|hand-coded|Kokoro|Parakeet|Claude|OpenAI|Gemini|Ollama|ChatGPT|Grok|Head of Web|one goal|free trial|demo form|book a demo|only email|eight required|8 required|step one|demo page|meeting note-taker|meeting room|glass walls?|glass-walled|speaker separation|speaker accuracy|what the microphone heard|many hats|sales, sales enablement|what to build for product|sales and product|707|1,628|agents write|most of (?:my|the) code)\b|(?:90|64)(?:\s*to\s*|[-–])(?:95|90)%|(?:live|living|based) in (?:Zurich|Zürich)/ig;
const ai=/architecture.*spec.*standards.*release checks/is;
function validate(name,s) {
 const copy=s.replace(/\s+/g,' ').trim();
 assert.deepEqual(copy.match(forbidden),null,name+' '+copy.match(forbidden));
 console.log(name,'reviewed',copy.length,'characters');
 return copy;
}
const src=path=>JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v9/'+path,import.meta.url)));
try{
 const p=await browser.newPage({viewport:{width:390,height:664},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(6000);
 await p.routeWebSocket('**/*',()=>{});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 for(const tail of ['', 'thoughts/','thoughts/tools-i-kept-meaning-to-build/','thanks/','cv/']){
  const res=await p.goto(url+tail);assert.equal(res.status(),200);
  await p.evaluate(()=>document.fonts.ready);
  const material=await p.evaluate(()=>{
    const doc=document.body.cloneNode(true);
    // Parse the no-script fallback as markup so its alt text counts and
    // local Astro dev-server instrumentation paths remain attributes.
    doc.querySelectorAll('noscript').forEach(el=>{
      const template=document.createElement('template');
      template.innerHTML=el.textContent;
      el.replaceWith(template.content);
    });
    doc.querySelectorAll('script,style,astro-dev-toolbar').forEach(el=>el.remove());
    return [document.title,document.querySelector('meta[name=description]')?.content,doc.textContent,...[...doc.querySelectorAll('[aria-label],[alt],[title]')].map(el=>[el.getAttribute('alt'),el.getAttribute('title'),el.getAttribute('aria-label')].join(' '))].join('\n');
  });
  validate(tail||'lake',material);
  if(tail===''||tail==='cv/'){
   const description=await p.locator('meta[name=description]').getAttribute('content');
   for(const area of ['Marketing strategy','go-to-market','sales enablement','product positioning and demos for the website','technical SEO','AI search visibility'])assert.ok(description.includes(area),area);
   assert.equal(await p.locator('meta[property="og:description"]').getAttribute('content'),description);
   assert.doesNotMatch(material,/investors?|executive briefs?|internal briefs?|French phone agent|Demo Studio/i);
  }
  if(!tail){
   await p.waitForSelector('.water.ready');
   const day=(await p.locator('div[data-scene=day]').innerText()).replace(/\s+/g,' ');
   assert.equal(await p.locator('.role').innerText(),role);
   for(const line of ['marketing strategy','go-to-market strategy','product positioning and demos for the website','technical SEO and AI search visibility','campaigns we run','sales enablement','five languages, with a talk track','With our SEO consultant, I rewrote 14 agent pages','7 competitor homepages','about 190 live homepages','4,771 pixels','I made the Demo Center the main button on the homepage','user experience, layout, design and messaging','0.6%','2.4%','5.1%','manual steps','review what my agents propose','I deploy by hand'])assert.ok(day.includes(line),line);
   assert.match(day,ai);
   assert.deepEqual(await p.locator('[data-proof]').evaluateAll(els=>els.map(el=>el.dataset.proof)),['try','answers','length']);
   await p.locator('[data-proof=answers] [data-pick="1"]').tap();
   assert.deepEqual(JSON.parse(await p.locator('code.snippet').innerText()),src('hr.json'));
   const night=await p.locator('section[data-scene=night]').textContent();
   assert.match(night,ai);assert.match(night,/manual steps.*faster.*review.*approve what ships/);
   assert.equal((material.match(/meeting transcriber/gi)||[]).length,1);
   assert.match(await p.locator('#strategy').textContent(),/11 competitors.*category positioning.*register.*evidence/);
   assert.equal(await p.locator('[data-light=phone],[data-sketch=phone],.scene [data-pause]').count(),0);
   assert.equal(await p.locator('footer [data-pause]').count(),1);
   assert.equal(await p.locator('[data-light]').count(),6);
   assert.equal(await p.locator('[data-light=trucks]').innerText(),'Trucks');
   assert.doesNotMatch(day,/campaign bar|22 messages|time the invitation/i);
   const platform=await p.locator('#exhibit-platform').textContent();
   assert.match(platform,/several businesses.*AI voice receptionist.*table bookings.*passkeys.*EU.*ten weeks.*217 pull requests.*opens every page/s);
   assert.equal(await p.locator('.posts a').count(),1);
  }
  if(tail.startsWith('thoughts/tools-')){
   const story=await p.locator('article').innerText();
   assert.equal((story.match(/meeting transcriber/gi)||[]).length,1);
   assert.ok(story.includes('The meeting transcriber. It runs on my Mac.'));
  }
  if(tail==='cv/'){
   assert.equal(await p.locator('.role').innerText(),role);
   assert.equal(await p.locator('.path,ol,[aria-label="My path to Squirro"]').count(),0);
   const chapter=await p.locator('header + section').textContent();
   assert.match(chapter,/With our SEO consultant, I rewrote 14 agent pages/);
   await p.locator('header img').evaluate(img=>img.decode());
   assert.equal(await p.locator('.identity a:visible').count(),2);
   await p.evaluate(()=>{window.print=()=>{window.invoked=true}});
   await p.locator('[data-print]').press('Enter');assert.ok(await p.evaluate(()=>window.invoked));
   await p.emulateMedia({media:'print'});await p.evaluate(()=>document.fonts.ready);
   assert.equal(await p.locator('[data-print]').isVisible(),false);
  }
 }
 const archive=await (await p.request.get(url+'designs.json')).json();
 assert.equal(archive.filter(x=>x.id==='r7-kite-v10'&&x.preview).length,1);
 validate('archive',archive.map(r=>r.line).join('\n'));
 validate('dictation',src('lines.json').flat().join('\n'));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
const pdf=fileURLToPath(new URL('screens/v10/cv-print.pdf',import.meta.url));
const meta=exec('pdfinfo',[pdf],{encoding:'utf8'});
assert.match(meta,/Pages:\s+1\b/);assert.match(meta,/\(A4\)/);
const text=validate('A4',exec('pdftotext',['-layout',pdf,'-'],{encoding:'utf8'}));
assert.ok(text.includes(role));assert.match(text,ai);
assert.doesNotMatch(text,/Skip to content|Chemistry degree|Fleet software|Freelance web/);
for(const match of ['11-competitor benchmark','category positioning','claims register','SEO consultant','7 competitor homepages','190 live homepages','13,080 to 8,309','five languages','talk track','AI search visibility','manual steps','approve what ships','0.6%','5.1%','user experience, layout, design and messaging','sales enablement','positioning and demos for the website','Technical SEO','217 pull requests','earlier work','Education','Tools','AI evaluation sets'])assert.ok(text.toLowerCase().includes(match.toLowerCase()),match);
const links=exec('pdfinfo',['-url',pdf],{encoding:'utf8'});
for(const href of ['https://dawoodkamar.com/','https://linkedin.com/in/dawood-kamar','https://www.squirro.com/neo','https://www.squirro.com/demo-center'])assert.ok(links.includes(href));
assert.doesNotMatch(links,/127\.0\.0\.1|localhost|\/lab\//);
console.log('Claims, source excerpt, one-page A4, four public links and keyboard printing passed.');



