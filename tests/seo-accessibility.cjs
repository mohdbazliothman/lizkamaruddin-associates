const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});const results=[];
 try{for(const route of ['/','/team','/comms-academy','/courses','/rsvp']){
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await p.goto('http://localhost:3061'+route);await p.evaluate(()=>document.fonts.ready);
  await p.addScriptTag({path:require.resolve('axe-core')});
  const data=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>v.id)};});
  results.push({route,...data});await p.close();
 }}finally{await b.close();}
 fs.writeFileSync('work/seo/accessibility.json',JSON.stringify(results,null,2));console.log(results.map(r=>({route:r.route,violations:r.violations.map(v=>v.id)})));
})().catch(e=>{console.error(e);process.exitCode=1});
