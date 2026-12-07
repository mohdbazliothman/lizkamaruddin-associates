const fs=require('node:fs');
(async()=>{
 const out=[];
 for(const url of ['https://www.lizkamaruddinassociates.com/','https://www.lizkamaruddinassociates.com/team','https://www.lizkamaruddinassociates.com/comms-academy','https://www.lizkamaruddinassociates.com/courses','https://www.lizkamaruddinassociates.com/rsvp','https://www.lizkamaruddinassociates.com/robots.txt','https://www.lizkamaruddinassociates.com/sitemap.xml','https://www.lizkamaruddinassociates.com/academylaunch','https://lizkamaruddinassociates.com/','http://www.lizkamaruddinassociates.com/']){
  try{const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});const html=await r.text();out.push({url,status:r.status,location:r.headers.get('location'),cache:r.headers.get('cache-control'),title:html.match(/<title>(.*?)<\/title>/)?.[1],canonical:html.match(/<link rel="canonical" href="([^"]+)/)?.[1],bodySample:r.status===200&&!html.includes('<html')?html.slice(0,1500):undefined});}catch(e){out.push({url,error:e.message});}
 }
 fs.mkdirSync('work/seo',{recursive:true});fs.writeFileSync('work/seo/live-before.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
