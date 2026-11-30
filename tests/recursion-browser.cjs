/* Optional real-browser regression checks. See tests/README.md for prerequisites. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:1000},offline:false});
 await context.route('**/*', route => route.request().url().startsWith(process.env.DSA_SITE_URL || 'http://127.0.0.1:8765/') ? route.continue() : route.abort());
 const page=await context.newPage(), errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const url=process.env.DSA_SITE_URL || 'http://127.0.0.1:8765/';
 let checks=0;
 async function check(fn){assert.ok(await fn());checks++;}
 await page.goto(url+'recursion.html');
 await check(()=>page.locator('.problem').count().then(n=>n===5));
 await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s.includes('Paused')));
 await page.locator('[data-action="next"]').click();
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
 await page.locator('[data-action="back"]').click();
 await page.locator('[data-action="play"]').click();
 await page.waitForTimeout(1200);
 await page.locator('[data-action="pause"]').click();
 const paused=await page.locator('[data-counter]').textContent();
 await page.waitForTimeout(1200);
 await check(async()=>paused===await page.locator('[data-counter]').textContent());
 await page.locator('[data-speed]').fill('2');
 await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));
 await page.locator('[data-action="reset"]').click();
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await page.locator('#recursion-input').fill('');
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await page.getByRole('button',{name:'Build run'}).click();
 await check(()=>page.locator('#recursion-input').getAttribute('aria-invalid').then(s=>s==='true'));
 for(const name of ['sum','fibonacci','factorial']){
  await page.locator('#recursion-operation').selectOption(name);
  await page.locator('#recursion-input').fill(name==='sum'?'[]':'0');
  await page.getByRole('button',{name:'Build run'}).click();
  while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();
  await check(()=>page.locator('[data-counter]').textContent().then(s=>s.endsWith('Finished')));
 }
 await page.locator('#recursion-input').fill('4');await page.getByRole('button',{name:'Build run'}).click();
 while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();
 await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Peak live frames5')));
 await page.screenshot({path:require('node:path').join(require('node:os').tmpdir(),'recursion-desktop.png'),fullPage:true});
 await page.locator('input[name="recursion-quiz-0"][value="0"]').check();
 await check(()=>page.locator('#recursion-feedback-0').textContent().then(s=>s.includes('Try again')));
 await page.locator('input[name="recursion-quiz-0"][value="1"]').check();
 await check(()=>page.locator('#recursion-feedback-0').textContent().then(s=>s.startsWith('Correct')));
 await page.reload();
 await check(()=>page.locator('input[name="recursion-quiz-0"][value="1"]').isChecked());
 await page.locator('#recursion-reset-quiz').click();
 await check(()=>page.locator('input[name="recursion-quiz-0"]:checked').count().then(n=>n===0));
 await page.locator('#complete-lesson').click();
 await page.locator('#theme-toggle').click();
 const theme=await page.locator('html').getAttribute('data-theme');
 await page.goto(url+'big-o.html');
 await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));
 await page.goto(url+'recursion.html');
 await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
 await page.locator('#topic-search').fill('recursion');
 await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));
 await page.locator('#topic-search').fill('');
 await check(()=>page.locator('#lesson-navigation a[href="amortized-analysis.html"]').count().then(n=>n===1));
 // Check ready pages with requests outside the local site blocked.
 for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html']){
  await page.goto(url+file);
  await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));
  await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
  if(file!=='index.html'){
   await check(()=>page.locator('[data-action="play"]').isEnabled());
  }
 }
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'recursion.html');
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#menu-toggle').click();
 await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));
 await page.keyboard.press('Escape');
 await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
 await page.locator('#recursion-input').fill('10');await page.getByRole('button',{name:'Build run'}).click();
 // Reach deepest stack directly through the exported pure generator, then walk through controls.
 for(let i=0;i<32;i++)await page.locator('[data-action="next"]').click();
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#recursion-player').screenshot({path:require('node:path').join(require('node:os').tmpdir(),'recursion-mobile.png')});
 await context.close();
 const blocked=await browser.newContext();
 await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})});
 const p=await blocked.newPage();await p.goto(url+'recursion.html');
 await p.locator('input[name="recursion-quiz-0"][value="1"]').check();
 assert.match(await p.locator('#recursion-quiz-saved').textContent(),/unavailable/);checks++;
 assert.deepEqual(errors,[]);
 await browser.close();console.log(`${checks} Chromium checks passed: desktop/mobile, controls, persistence, navigation, storage fallback; external requests blocked.`);
})().catch(e=>{console.error(e);process.exit(1)});
