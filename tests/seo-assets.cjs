const fs=require('node:fs');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const base='http://localhost:3061';
(async()=>{
 const measurements=[];
 for(const name of ['lka-team-group','liz-kamaruddin','reed-samsudin']){
  const file=`/images/team/${name}.png`;
  const original=fs.statSync('public'+file).size;
  const response=await fetch(base+'/_next/image?url='+encodeURIComponent(file)+'&w=828&q=90',{headers:{Accept:'image/webp'}});
  assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'image/webp');
  measurements.push({file,originalBytes:original,optimized828Bytes:(await response.arrayBuffer()).byteLength});
 }
 const fonts=fs.readdirSync('public/fonts/poppins').filter(n=>n.endsWith('.woff2'));
 for(const font of fonts){const r=await fetch(base+'/fonts/poppins/'+font);assert.equal(r.status,200);assert.ok(r.headers.get('cache-control').includes('immutable'));}
 const dimensions=[];
 for(const route of ['home','team','comms-academy','courses','rsvp'])for(const width of [390,1440]){
  const a=await sharp(`work/seo/baseline-${route}-${width}.png`).metadata();
  const b=await sharp(`work/seo/after-${route}-${width}.png`).metadata();
  assert.equal(a.width,b.width);assert.equal(a.height,b.height);
  dimensions.push({route,width,height:b.height});
 }
 fs.writeFileSync('work/seo/assets.json',JSON.stringify({measurements,dimensions,fontFiles:fonts.length},null,2));
 console.log(measurements);console.log('PASS: responsive WebP images, all font URLs/cache headers, unchanged screenshot dimensions.');
})().catch(e=>{console.error(e);process.exitCode=1});
