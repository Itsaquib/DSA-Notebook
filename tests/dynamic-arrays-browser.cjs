/* Optional Playwright regression check; see tests/README.md. */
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
  async function build(values,commands){
   await page.locator('#dynamic-input').fill(values);await page.locator('#dynamic-commands').fill(commands);
   await page.getByRole('button',{name:'Build run'}).click();
  }
  async function finish(){while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();}
  await page.goto(url+'dynamic-arrays.html');
  await check(()=>page.locator('.problem').count().then(n=>n===6));
  await check(()=>page.locator('.practice-list li').count().then(n=>n===10));
  await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
  await check(()=>page.locator('#dynamic-full-code').textContent().then(s=>s.includes('class DynamicArray:')&&s.includes('def run_dynamic')));
  await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
  await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);
  await page.locator('[data-action="pause"]').click();const paused=await page.locator('[data-counter]').textContent();await page.waitForTimeout(1200);
  await check(async()=>paused===await page.locator('[data-counter]').textContent());
  await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));
  await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await build('','append 1');await check(()=>page.locator('#dynamic-input').getAttribute('aria-invalid').then(s=>s==='true'));
  await build('[]','pop');await check(()=>page.locator('#dynamic-error').textContent().then(s=>s.includes('empty')));
  await check(()=>page.locator('#dynamic-commands').getAttribute('aria-invalid').then(s=>s==='true'));
  await build('1,2','get 2');await check(()=>page.locator('#dynamic-error').textContent().then(s=>s.includes('size is 2')));
  await build('[]','[]');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size = 0, capacity = 1')));
  await build('0','set 0 -2; get 0; remove 0; insert 0 5; pop');await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size = 0, capacity = 1')&&s.includes('pop returned 5')));
  await page.locator('#dynamic-growth-example').click();await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size = 4, capacity = 8')&&s.includes('pop returned 9')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Reference copies7')&&s.includes('Shift writes8')&&s.includes('Peak live buffer slots12')));
  await check(()=>page.evaluate(()=>{const row=document.querySelector('#dynamic-player .current').getBoundingClientRect(),panel=document.querySelector('#dynamic-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom}));
  await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  // Catch a growing buffer on screen and preserve both lanes in the screenshot.
  for(let i=0;i<14;i++)await page.locator('[data-action="next"]').click();
  await page.locator('#dynamic-player').screenshot({path:path.join(os.tmpdir(),'dynamic-arrays-desktop-player.png')});
  await page.locator('#dynamic-shrink-example').click();await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size = 0, capacity = 1')&&s.includes('pop returned 1')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Reference copies10')&&s.includes('Slots initialized22')));
  await page.locator('#dynamic-commands').fill('append 1');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await page.locator('input[name="dynamic-arrays-quiz-0"][value="0"]').check();await check(()=>page.locator('#dynamic-arrays-feedback-0').textContent().then(s=>s.startsWith('Try again')));
  await page.locator('input[name="dynamic-arrays-quiz-0"][value="1"]').check();await check(()=>page.locator('#dynamic-arrays-feedback-0').textContent().then(s=>s.startsWith('Correct')));
  await page.reload();await check(()=>page.locator('input[name="dynamic-arrays-quiz-0"][value="1"]').isChecked());
  await page.locator('#dynamic-arrays-reset-quiz').click();await check(()=>page.locator('input[name="dynamic-arrays-quiz-0"]:checked').count().then(n=>n===0));
  await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');
  await page.goto(url+'arrays.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));
  await page.goto(url+'dynamic-arrays.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
  await check(()=>page.locator('#lesson-navigation a[href="arrays.html"]').count().then(n=>n===1));
  await check(()=>page.locator('#lesson-navigation a[href="strings.html"]').count().then(n=>n===1));
  await page.locator('#topic-search').fill('dynamic arrays');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
  for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html']){
   await page.goto(url+file);
   await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));
   await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
   if(file==='index.html')await check(()=>page.evaluate(()=>document.querySelector('[data-ready-count]').textContent===String(window.DSA.topics.filter(topic=>topic.ready).length)));
   else await check(()=>page.locator('[data-action="play"]').isEnabled());
  }
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'dynamic-arrays-desktop.png')});
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));
  await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));
  await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
  await page.locator('#dynamic-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
  await build('1,2,3,4,5,6,7,8','append 9');
  while((await page.locator('[data-stage] .animation-lane').count())<2)await page.locator('[data-action="next"]').click();
  await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('#dynamic-player').screenshot({path:path.join(os.tmpdir(),'dynamic-arrays-mobile.png')});
  await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});
  await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await context.close();
  const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));
  const p=await blocked.newPage();await p.goto(url+'dynamic-arrays.html');await p.locator('input[name="dynamic-arrays-quiz-0"][value="1"]').check();
  assert.match(await p.locator('#dynamic-arrays-quiz-saved').textContent(),/unavailable/);checks++;
  await p.locator('#complete-lesson').click();assert.match(await p.locator('#completion-status').textContent(),/storage|visit/i);checks++;
  assert.deepEqual(errors,[]);console.log(`${checks} Chromium controls, buffer/threshold, persistence, navigation, storage-fallback, and desktop/mobile checks passed; main context blocks external requests.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
