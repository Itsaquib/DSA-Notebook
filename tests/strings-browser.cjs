/* Optional Playwright test; local-server prerequisites are in tests/README.md. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const url=process.env.DSA_SITE_URL||'http://127.0.0.1:8765/';
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let checks=0;async function check(fn){assert.ok(await fn());checks++;}
 async function build(mode,text,options={}){
  await page.locator('#string-operation').selectOption(mode);await page.locator('#string-text').fill(text);
  for(const [key,value] of Object.entries(options))await page.locator('#string-'+key).fill(value);
  await page.getByRole('button',{name:'Build run'}).click();
 }
 async function finish(){while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();}
 await page.goto(url+'strings.html');
 await check(()=>page.locator('.problem').count().then(n=>n===5));
 await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
 await check(()=>page.locator('.practice-list li').count().then(n=>n===10));
 await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
 await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();
 const paused=await page.locator('[data-counter]').textContent();await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
 await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));
 await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await build('read','a😊b',{index:'1'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('😊')));
 await check(()=>page.locator('[data-stage] .array-cell').count().then(n=>n===3));
 await build('read','cat',{index:'-1'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('"t"')));
 await build('read','',{index:'0'});await check(()=>page.locator('#string-index').getAttribute('aria-invalid').then(s=>s==='true'));
 await build('read','abc',{index:''});await check(()=>page.locator('#string-error').textContent().then(s=>s.includes('whole-number')));
 await build('replace','a😊b',{index:'1',replacement:'x'});await finish();
 await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('"axb"')));
 await check(()=>page.locator('.animation-lane').first().textContent().then(s=>s.includes('😊')));
 await build('replace','abc',{index:'1',replacement:'ab'});await check(()=>page.locator('#string-replacement').getAttribute('aria-invalid').then(s=>s==='true'));
 await build('slice','hello',{start:'1',stop:'4',step:'1'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('"ell"')));
 await build('slice','a😊b',{start:'',stop:'',step:'-1'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('"b😊a"')));
 await build('slice','hello',{start:'',stop:'-1',step:'-1'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('0 collected')));
 await build('slice','',{start:'',stop:'',step:''});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('""')));
 await build('slice','hello',{step:'0'});await check(()=>page.locator('#string-step').getAttribute('aria-invalid').then(s=>s==='true'));
 await build('palindrome','😊a😊');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('True')));
 await check(()=>page.locator('#string-index').isDisabled());await check(()=>page.locator('#string-pattern').isDisabled());
 await build('palindrome','ab');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('False')));
 await build('palindrome','');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('True')));
 await build('search','a😊b😊',{pattern:'😊b'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('index 1')));
 await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Character comparisons3')));
 await build('search','',{pattern:''});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('index 0')));
 await build('search','a',{pattern:'aa'});await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('-1')));
 await page.locator('#string-text').fill('new input');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await build('read','x'.repeat(25),{index:'0'});await check(()=>page.locator('#string-text').getAttribute('aria-invalid').then(s=>s==='true'));
 // Input text is rendered with textContent, not interpreted as markup.
 await build('slice','<img src=x>',{start:'',stop:'',step:'1'});await finish();await check(()=>page.locator('[data-stage] img').count().then(n=>n===0));
 await page.locator('input[name="strings-quiz-0"][value="0"]').check();await check(()=>page.locator('#strings-feedback-0').textContent().then(s=>s.startsWith('Try again')));
 await page.locator('input[name="strings-quiz-0"][value="1"]').check();await check(()=>page.locator('#strings-feedback-0').textContent().then(s=>s.startsWith('Correct')));
 await page.reload();await check(()=>page.locator('input[name="strings-quiz-0"][value="1"]').isChecked());
 await page.locator('#strings-reset-quiz').click();await check(()=>page.locator('input[name="strings-quiz-0"]:checked').count().then(n=>n===0));
 await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');
 await page.goto(url+'dynamic-arrays.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));
 await page.goto(url+'strings.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
 await check(()=>page.locator('#lesson-navigation a[href="dynamic-arrays.html"]').count().then(n=>n===1));
 await check(()=>page.locator('#lesson-navigation a[href="linked-lists.html"]').count().then(n=>n===1));
 await page.locator('#topic-search').fill('strings');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
 for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html']){
  await page.goto(url+file);
  await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));
  await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
  if(file==='index.html')await check(()=>page.evaluate(()=>document.querySelector('[data-ready-count]').textContent===String(window.DSA.topics.filter(topic=>topic.ready).length)));
  else await check(()=>page.locator('[data-action="play"]').isEnabled());
 }
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'strings-desktop.png')});
 await build('replace','a😊b',{index:'1',replacement:'x'});await finish();await page.locator('#string-player').screenshot({path:path.join(os.tmpdir(),'strings-desktop-player.png')});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));
 await build('slice','a😊e\u0301',{start:'',stop:'',step:'-1'});await finish();
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#string-player').screenshot({path:path.join(os.tmpdir(),'strings-mobile.png')});
 await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await context.close();
 const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));
 const p=await blocked.newPage();await p.goto(url+'strings.html');await p.locator('input[name="strings-quiz-0"][value="1"]').check();assert.match(await p.locator('#strings-quiz-saved').textContent(),/unavailable/);checks++;
 await p.locator('#complete-lesson').click();assert.match(await p.locator('#completion-status').textContent(),/storage|visit/i);checks++;
 assert.deepEqual(errors,[]);console.log(`${checks} Chromium Unicode/result, controls, validation, desktop/mobile, persistence, navigation, and storage-fallback checks passed; main context blocks external requests.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
