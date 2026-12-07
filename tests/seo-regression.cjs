const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=process.argv[2]||'http://localhost:3061';
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try {
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   await page.goto(base+'/team');
   await page.getByRole('button',{name:/Liz Kamaruddin.*Read Full Profile/i}).click();
   await page.locator('#expert-profile-name').filter({hasText:'Liz Kamaruddin'}).waitFor();
   await page.locator('[data-profile-scroll]').evaluate(e=>e.scrollTop=e.scrollHeight);
   assert.equal(await page.locator('[role=dialog]').getByRole('button',{name:'Close profile panel'}).isVisible(),true);
   await page.keyboard.press('Escape');assert.equal(await page.locator('[role=dialog]').count(),0);
   await page.getByRole('button',{name:/Reed Samsudin.*Read Full Profile/i}).click();
   await page.locator('#expert-profile-name').filter({hasText:'Reed Samsudin'}).waitFor();
   assert.equal(await page.locator('[data-profile-scroll]').evaluate(e=>e.scrollTop),0);
   await page.locator('[role=dialog]').getByRole('button',{name:'Close profile panel'}).click();
   await page.goto(base+'/#contact');
   let count=0,mode='error';
   await page.route('**/api/contact',async r=>{count++;await new Promise(r=>setTimeout(r,300));await r.fulfill({status:mode==='error'?502:200,contentType:'application/json',body:JSON.stringify({success:mode!=='error'})});});
   await page.locator('form button[type=submit]').click();
   assert.equal(count,0);
   await page.locator('input[name=fullName]').fill('SEO Test');
   await page.locator('input[name=organisation]').fill('Regression test');
   await page.locator('input[name=workEmail]').fill('seo-test@example.com');
   await page.locator('select[name=areaOfInterest]').selectOption('Strategic Communications Advisory');
   await page.locator('textarea[name=message]').fill('Local regression test, not a live enquiry.');
   await page.locator('form button[type=submit]').evaluate(b=>{b.click();b.click();});
   await page.getByText("We couldn't submit your enquiry. Please try again.").waitFor();
   assert.equal(count,1);assert.equal(await page.locator('input[name=fullName]').inputValue(),'SEO Test');
   mode='success';await page.locator('form button[type=submit]').click();
   await page.getByRole('heading',{name:'Thank you. Your enquiry has been received.'}).waitFor();
   assert.equal(count,2);
   await page.goto(base+'/rsvp');
   await page.route('**/api/academy-rsvp',r=>r.fulfill({status:200,contentType:'application/json',body:'{"success":true}'}));
   await page.getByLabel('Yes, I’ll be there').check();
   await page.locator('#rsvp-name').fill('SEO Test');await page.locator('#rsvp-email').fill('seo-test@example.com');
   await page.getByRole('button',{name:'Send RSVP'}).click();
   await page.getByText('Thank you. We look forward to seeing you.').waitFor();
   assert.equal(await page.getByRole('link',{name:'Add to calendar'}).getAttribute('href'),'/rsvp/calendar');
   await page.close();console.log(width+': Team, ESC/close, enquiry validation/error/retry/double-click, RSVP confirmation passed');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
