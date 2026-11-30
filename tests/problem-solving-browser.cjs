/* Optional Playwright check; serve the repository as described in tests/README.md. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const url=process.env.DSA_SITE_URL||'http://127.0.0.1:8765/';
 await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let checks=0;
 async function check(fn){assert.ok(await fn());checks++;}
 async function build(nums,target,mode='seen'){
  await page.locator('#plan-operation').selectOption(mode);
  await page.locator('#plan-input').fill(nums);
  if(mode!=='best')await page.locator('#plan-target').fill(target);
  await page.getByRole('button',{name:'Build run'}).click();
 }
 async function finish(){while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();}
 await page.goto(url+'problem-solving.html');
 await check(()=>page.locator('.problem').count().then(n=>n===5));
 await check(()=>page.locator('.practice-list li').count().then(n=>n===10));
 await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
 await page.locator('[data-action="next"]').click();
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
 await page.locator('[data-action="back"]').click();
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);
 await page.locator('[data-action="pause"]').click();const paused=await page.locator('[data-counter]').textContent();await page.waitForTimeout(1200);
 await check(async()=>paused===await page.locator('[data-counter]').textContent());
 await page.locator('[data-speed]').fill('2');
 await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));
 await page.locator('[data-action="reset"]').click();
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await build('','9');
 await check(()=>page.locator('#plan-input').getAttribute('aria-invalid').then(s=>s==='true'));
 await build('1,2','');
 await check(()=>page.locator('#plan-target').getAttribute('aria-invalid').then(s=>s==='true'));
 for(const mode of ['pairs','seen']){
  await build('3,3','6',mode);await finish();
  await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('0')&&s.includes('1')));
  await check(()=>page.locator('[data-stage] .array-cell.done').count().then(n=>n===2));
  await build('3','6',mode);await finish();
  await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('None')));
  await build('[]','0',mode);await finish();
  await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('None')));
 }
 await build('-5,-2','', 'best');await finish();
 await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('-2')));
 await check(()=>page.locator('#plan-target').isDisabled());
 await build('[]','','best');await finish();
 await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('None')));
 await page.locator('#plan-input').fill('2,3');
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await page.locator('input[name="problem-solving-quiz-0"][value="0"]').check();
 await check(()=>page.locator('#problem-solving-feedback-0').textContent().then(s=>s.includes('Try again')));
 await page.locator('input[name="problem-solving-quiz-0"][value="1"]').check();
 await check(()=>page.locator('#problem-solving-feedback-0').textContent().then(s=>s.startsWith('Correct')));
 await page.reload();await check(()=>page.locator('input[name="problem-solving-quiz-0"][value="1"]').isChecked());
 await page.locator('#problem-solving-reset-quiz').click();
 await check(()=>page.locator('input[name="problem-solving-quiz-0"]:checked').count().then(n=>n===0));
 await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();
 const theme=await page.locator('html').getAttribute('data-theme');
 await page.goto(url+'recursion.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));
 await page.goto(url+'problem-solving.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
 await check(()=>page.locator('#lesson-navigation a[href="recursion.html"]').count().then(n=>n===1));
 await check(()=>page.locator('#lesson-navigation a[href="arrays.html"]').count().then(n=>n===1));
 await page.locator('#topic-search').fill('approach');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
 await build('1,2,3,4','20');await finish();
 await page.evaluate(()=>{document.querySelectorAll('.problem').forEach(e=>e.open=true);window.scrollTo(0,0)});
 await page.screenshot({path:path.join(os.tmpdir(),'problem-solving-desktop.png'),fullPage:true});
 for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html']){
  await page.goto(url+file);
  await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));
  await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
  if(file==='index.html')await check(()=>page.evaluate(()=>document.querySelector('[data-ready-count]').textContent===String(window.DSA.topics.filter(topic=>topic.ready).length)));
  else await check(()=>page.locator('[data-action="play"]').isEnabled());
 }
 await page.setViewportSize({width:390,height:844});await page.goto(url+'problem-solving.html');
 await page.evaluate(()=>document.querySelectorAll('.problem').forEach(e=>e.open=true));
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');
 await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
 await build('-99,-88,-77,-66,-55,-44,-33,-22,-11,0,11,22','198');await finish();
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#plan-player').screenshot({path:path.join(os.tmpdir(),'problem-solving-mobile.png')});
 // Reduced-motion and narrow input layout still keep all controls usable.
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:320,height:740});
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await context.close();
 const blocked=await browser.newContext();await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})});
 const p=await blocked.newPage();await p.goto(url+'problem-solving.html');
 await p.locator('input[name="problem-solving-quiz-0"][value="1"]').check();
 assert.match(await p.locator('#problem-solving-quiz-saved').textContent(),/unavailable/);checks++;
 assert.deepEqual(errors,[]);console.log(`${checks} Chromium controls, desktop/mobile, persistence, storage fallback and navigation checks passed; external requests blocked in main context.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
