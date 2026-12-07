const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const r=await fetch('https://schema.org/version/latest/schemaorg-current-https.jsonld');if(!r.ok)throw Error('Schema.org vocabulary unavailable');
 const vocabulary=await r.json();
 const terms=new Set(vocabulary['@graph'].map(n=>n['@id'].replace(/^schema:|^https?:\/\/schema.org\//,'')));
 const report=JSON.parse(fs.readFileSync('work/seo/after.json','utf8'));
 const checked=new Set();
 function inspect(value){if(!value||typeof value!=='object')return;if(Array.isArray(value)){value.forEach(inspect);return;}
  for(const [key,v] of Object.entries(value)){
   if(!key.startsWith('@')){assert.ok(terms.has(key),'Unknown property '+key);checked.add(key);}
   if(key==='@type')for(const type of [].concat(v)){assert.ok(terms.has(type),'Unknown type '+type);checked.add(type);}
   inspect(v);
  }
 }
 report.pages.forEach(page=>page.jsonLd.forEach(inspect));
 fs.writeFileSync('work/seo/schema-vocabulary.json',JSON.stringify({source:'https://schema.org/version/latest/schemaorg-current-https.jsonld',checkedTerms:[...checked].sort(),result:'All emitted properties and types exist in Schema.org vocabulary. This is not Google rich-result eligibility validation.'},null,2));
 console.log('PASS: all emitted types and properties exist in the official Schema.org vocabulary.');
})().catch(e=>{console.error(e);process.exitCode=1});
