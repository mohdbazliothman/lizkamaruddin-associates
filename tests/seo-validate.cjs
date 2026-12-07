const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const vm=require('node:vm');
const before=JSON.parse(fs.readFileSync('work/seo/baseline.json','utf8'));
const after=JSON.parse(fs.readFileSync('work/seo/after.json','utf8'));
const host='https://www.lizkamaruddinassociates.com';
const allTypes=new Set();
function walk(value){if(!value||typeof value!=='object')return;if(value['@type']){for(const t of [].concat(value['@type']))allTypes.add(t);}
 for(const [key,v] of Object.entries(value)){if(typeof v==='string')assert.ok(!v.includes('example.com'),'Placeholder in structured data');walk(v);}}
for(const page of after.pages){
 assert.equal(page.status,200);assert.equal(page.h1.length,1);assert.equal(page.hiddenH1,false);
 assert.equal(new URL(page.canonical).href,host+(page.route==='/'?'/':page.route));assert.equal(new URL(page.ogUrl).href,new URL(page.canonical).href);
 assert.equal(page.twitterTitle,page.title);assert.equal(page.ogTitle,page.title);
 assert.ok(page.description.length>=80&&page.description.length<=165);
 assert.equal(page.overflow390,false);assert.equal(page.overflow1440,false);
 if(page.route==='/rsvp')assert.ok(page.robots.includes('noindex'));else assert.ok(!page.robots?.includes('noindex'));
 const old=before.pages.find(p=>p.route===page.route);
 assert.deepEqual(page.h1,old.h1);assert.equal(page.title,old.title);
 assert.equal(page.bodyText,old.bodyText,'Visible copy changed on '+page.route);
 assert.ok(page.jsonLd.length>0);page.jsonLd.forEach(walk);
 assert.ok(page.images.every(i=>i.alt!==null),'Missing ALT attribute');
}
assert.equal(new Set(after.pages.map(p=>p.description)).size,after.pages.length);
for(const t of ['Organization','WebSite','Person','Service','Course','CourseInstance','Event','BreadcrumbList'])assert.ok(allTypes.has(t),'Missing schema '+t);
for(const link of after.links)assert.ok(link.status<400||link.href==='/not-a-real-page',JSON.stringify(link));
const source=fs.readFileSync('app/layout.tsx','utf8');
// Verification tokens are optional public metadata, never form credentials.
assert.ok(source.includes('process.env.GOOGLE_SITE_VERIFICATION'));assert.ok(source.includes('msvalidate.01'));
assert.ok(!source.includes('keywords:'));
function loadModule(file,env) {
 const box={exports:{},process:{env},URL,require:name=>{
  if(name.endsWith('.css'))return {};
  if(name==='@/lib/seo')return loadModule('lib/seo.ts',env);
  if(name==='@/components/json-ld')return loadModule('components/json-ld.tsx',env);
  return require(name);
 }};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,box);
 return box.exports;
}
const configured=loadModule('app/layout.tsx',{GOOGLE_SITE_VERIFICATION:'test-google',BING_SITE_VERIFICATION:'test-bing'}).metadata;
assert.equal(configured.verification.google,'test-google');assert.equal(configured.verification.other['msvalidate.01'],'test-bing');
assert.equal(loadModule('app/layout.tsx',{}).metadata.verification.google,undefined);
const rendered=require('react-dom/server').renderToStaticMarkup(loadModule('components/json-ld.tsx',{}).JsonLd({data:{name:'</script><script>alert(1)</script>'}}));
assert.ok(rendered.includes('\\u003c/script>'));assert.equal((rendered.match(/<script/g)||[]).length,1);
console.log('PASS: unique metadata, canonicals, no-JS H1s, unchanged titles/H1s/copy, schema JSON/types, ALT, layouts and link statuses.');
(async()=>{
 const r=await fetch(after.base+'/sitemap.xml');assert.equal(r.status,200);const xml=await r.text();
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.deepEqual(urls,[host+'/',host+'/team',host+'/comms-academy',host+'/courses']);
 const robots=await (await fetch(after.base+'/robots.txt')).text();assert.ok(robots.includes('Disallow: /api/'));assert.ok(robots.includes(host+'/sitemap.xml'));assert.ok(!robots.includes('Disallow: /rsvp'));
 const calendar=await fetch(after.base+'/rsvp/calendar');assert.equal(calendar.headers.get('x-robots-tag'),'noindex');
 for(const api of ['contact','academy-rsvp']){const r=await fetch(after.base+'/api/'+api,{method:'POST',headers:{'content-type':'application/json'},body:'{}'});assert.equal(r.status,400);assert.ok(r.headers.get('x-robots-tag').includes('noindex'));}
 console.log('PASS: sitemap, robots, calendar noindex and real API validation (no records submitted).');
})().catch(e=>{console.error(e);process.exitCode=1});
