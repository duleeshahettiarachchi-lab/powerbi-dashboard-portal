const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
 const root = path.resolve('_site');
 const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/session') { res.setHeader('Content-Type','application/json'); return res.end(JSON.stringify({role:'user'})); }
  const file = path.join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  res.setHeader('Content-Type', ({'.html':'text/html','.js':'application/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webmanifest':'application/manifest+json'})[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 let browser;
 try {
  browser = await chromium.launch({channel:'chrome',headless:true});
  const page = await browser.newPage({viewport:{width:1366,height:900}, reducedMotion:'reduce'});
  const errors=[]; page.on('pageerror', e => errors.push(e.message));
  const base='http://127.0.0.1:'+server.address().port;
  await page.goto(base+'/home.html');
  await page.locator('#eventPhoto').evaluate(img => img.decode());
  assert.equal(await page.title(), 'Home | Dashboard Portal');
  assert.equal(await page.locator('#eventDots button').count(),20);
  assert.equal(await page.locator('#photoCount').textContent(),'20 photos');
  const selected=[];
  for(let i=0;i<20;i++) {
   selected.push(await page.locator('#eventPhoto').getAttribute('src'));
   await page.locator('#eventPhoto').evaluate(img => img.decode());
   await page.locator('#homeBackgroundNext').click();
  }
  assert.equal(new Set(selected).size,20);
  const firstTwenty = await page.evaluate(() => window.EVENT_PHOTOS.slice(0,20).map(photo => photo.src));
  assert.deepEqual([...selected].sort(), [...firstTwenty].sort());
  for(let i=0;i<20;i++) await page.locator('#homeBackgroundPrevious').click();
  assert.equal(await page.locator('#eventPhoto').getAttribute('src'),selected[0]);
  await page.locator('#homeBackgroundPrevious').click();
  assert.notEqual(await page.locator('#eventPhoto').getAttribute('src'),selected[0]);
  await page.locator('#homeBackgroundNext').click();
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.locator('#homeBackgroundPause').click();
  await page.clock.runFor(2999);
  assert.equal(await page.locator('#eventPosition').textContent(),'1 / 20');
  await page.clock.runFor(1);
  assert.equal(await page.locator('#eventPosition').textContent(),'2 / 20');
  await page.locator('#homeBackgroundPause').click();
  await page.clock.runFor(6000);
  assert.equal(await page.locator('#eventPosition').textContent(),'2 / 20');
  await page.locator('#shufflePhotos').dispatchEvent('click');
  assert.equal(await page.locator('#homeBackgroundPosition').textContent(),'1 / 20');
  const reshuffled = [];
  for (let i = 0; i < 20; i++) {
   reshuffled.push(await page.locator('#eventPhoto').getAttribute('src'));
   await page.locator('#homeBackgroundNext').click();
  }
  assert.equal(new Set(reshuffled).size,20);
  assert.deepEqual([...reshuffled].sort(), [...firstTwenty].sort());
  assert.notDeepEqual(reshuffled,selected);
  await page.screenshot({path:path.join(process.env.TEMP,'portal-home-desktop.png'),fullPage:true});
  for(const width of [768,390]) {
   await page.setViewportSize({width,height:900});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'Horizontal overflow at '+width);
  }
  await page.screenshot({path:path.join(process.env.TEMP,'portal-home-mobile.png'),fullPage:true});
  await page.getByRole('link',{name:'Dashboards',exact:true}).click();
  await page.getByRole('heading',{name:'BI Dashboards',exact:true}).waitFor();
  await page.waitForFunction(() => document.getElementById('dashboardGrid').textContent.length > 0);
  assert.equal(await page.locator('.site-nav a[href="value-stream-maps.html"]').evaluate(el=>getComputedStyle(el).textTransform),'none');
  for (const route of ['dashboards','value-stream-maps','manuals']) {
   await page.goto(base+'/'+route+'.html');
   await page.locator('.dashboard-card').first().waitFor();
   for (const [selector, expected] of [['.open-dashboard.enabled','rgb(237, 28, 36)'],['.snapshot-dashboard','rgb(17, 17, 17)']]) {
    const colors=await page.locator(selector).evaluateAll(elements=>elements.map(el=>({background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color})));
    for (const color of colors) { assert.equal(color.background,expected); assert.equal(color.color,'rgb(255, 255, 255)'); }
   }
   const search=page.locator('input[type="search"]');
   const original=await page.locator('.dashboard-card:visible').count();
   await search.fill('no-matching-resource-xyz');
   await search.press('ArrowRight');
   assert.equal(await page.locator('.dashboard-card:visible').count(),0);
   await search.fill('');
   await search.press('ArrowRight');
   assert.equal(await page.locator('.dashboard-card:visible').count(),original);
   for (const width of [1366,768,390]) {
    await page.setViewportSize({width,height:900});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), route+' overflow '+width);
    if(width!==768) await page.screenshot({path:path.join(process.env.TEMP,'portal-'+route+'-'+width+'.png'),fullPage:true});
   }
   if(route==='value-stream-maps') {
    await page.getByRole('button',{name:/Watch Video/}).first().click();
    assert(await page.locator('#vsmPlayer').isVisible());
    await page.locator('#vsmClose').click();
    assert(!(await page.locator('#vsmPlayer').isVisible()));
   }
  }
  await page.route('**/api/session',route=>route.fulfill({json:{role:null}}));
  await page.goto(base+'/login.html');
  await page.locator('#authPassword').waitFor();
  await page.getByRole('button',{name:'Show password'}).click();
  assert.equal(await page.locator('#authPassword').getAttribute('type'),'text');
  await page.getByRole('button',{name:'Hide password'}).click();
  await page.screenshot({path:path.join(process.env.TEMP,'portal-login.png'),fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: landing page, 20 distinct photos, photo decoding, wraparound, shuffle, autoplay, pause, responsive widths, dashboard navigation, VSMs casing, resource search, video dialog, page layouts, sign-in controls.');
 } finally { if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve)); }
})().catch(e=>{console.error(e);process.exitCode=1;});
