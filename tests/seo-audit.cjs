const fs = require('node:fs');
const path = require('node:path');
const { chromium, request } = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base = process.argv[2] || 'http://localhost:3060';
const output = process.argv[3] || 'work/seo/baseline.json';
const routes = ['/', '/team', '/comms-academy', '/courses', '/rsvp'];
(async () => {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const browser = await chromium.launch({channel:'msedge',headless:true});
  const report = {base, measuredAt: new Date().toISOString(), pages:[], performance:[], links:[]};
  try {
    for (const route of routes) {
      const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
      const page = await context.newPage();
      const response = await page.goto(base+route);
      const data = await page.evaluate(() => {
        const meta = name => document.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.content;
        const h1 = document.querySelector('h1');
        let hiddenH1 = false;
        for(let e=h1;e;e=e.parentElement) if(getComputedStyle(e).opacity==='0'||getComputedStyle(e).display==='none') hiddenH1=true;
        return {title:document.title,description:meta('description'),canonical:document.querySelector('link[rel="canonical"]')?.href,
          ogUrl:meta('og:url'),ogTitle:meta('og:title'),ogImage:meta('og:image'),twitterTitle:meta('twitter:title'),robots:meta('robots'),
          h1:[...document.querySelectorAll('h1')].map(e=>e.textContent.trim()),hiddenH1,
          bodyText:document.body.innerText.replace(/\s+/g,' ').trim(),
          jsonLd:[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent)),
          links:[...document.querySelectorAll('a[href]')].map(e=>e.getAttribute('href')),
          images:[...document.images].map(e=>({src:e.getAttribute('src'),alt:e.getAttribute('alt'),width:e.getAttribute('width'),height:e.getAttribute('height')}))};
      });
      report.pages.push({route,status:response.status(),...data});
      await context.close();
      for(const width of [390,1440]) {
        const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
        await page.goto(base+route); await page.evaluate(()=>document.fonts.ready);
        const height=await page.evaluate(()=>document.body.scrollHeight);
        for(let y=0;y<height;y+=600){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(60);}
        await page.waitForTimeout(1200);
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await page.screenshot({path:output.replace('.json',`-${route.replaceAll('/','')||'home'}-${width}.png`),fullPage:true});
        report.pages[report.pages.length-1][`overflow${width}`]=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
        await page.close();
      }
    }
    for(const width of [390,1440]) for(let run=0;run<3;run++){
      const page=await browser.newPage({viewport:{width,height:900}});
      await page.addInitScript(()=>{
        window.metrics={lcp:0,cls:0};
        new PerformanceObserver(l=>{for(const e of l.getEntries())window.metrics.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
        new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.metrics.cls+=e.value;}).observe({type:'layout-shift',buffered:true});
      });
      await page.goto(base);await page.waitForTimeout(3000);
      report.performance.push(await page.evaluate(({width,run})=>({width,run,...window.metrics,
        fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        ttfb:performance.getEntriesByType('navigation')[0].responseStart,
        jsBytes:performance.getEntriesByType('resource').filter(e=>e.name.includes('.js')).reduce((s,e)=>s+e.encodedBodySize,0),
        resourceBytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.encodedBodySize,0)}),{width,run}));
      await page.close();
    }
    const urls = new Set(['/robots.txt','/sitemap.xml','/academylaunch','/academylaunch/calendar','/rsvp/calendar','/not-a-real-page',...report.pages.flatMap(p=>p.links).filter(h=>h.startsWith('/'))]);
    for(const href of urls){const u=new URL(href,base);const r=await request.newContext();try{const response=await r.get(u.href,{maxRedirects:0});report.links.push({href,status:response.status(),location:response.headers().location});}finally{await r.dispose();}}
  } finally { await browser.close();fs.writeFileSync(output,JSON.stringify(report,null,2)); }
  console.log('Saved '+output);
})().catch(e=>{console.error(e);process.exitCode=1});
