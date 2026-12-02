/* Optional Playwright/Chromium checks; see tests/README.md for the local server. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const url=process.env.DSA_SITE_URL||'http://127.0.0.1:8765/',context=await browser.newContext({viewport:{width:1440,height:1000}});
  await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  let checks=0;async function check(fn){assert.ok(await fn());checks++;}
  async function finish(){await page.evaluate(()=>{const next=document.querySelector('[data-action="next"]');let steps=0;while(!next.disabled&&steps++<1000)next.click();if(!next.disabled)throw new Error('run did not terminate');});}
  async function commands(capacity,values,text){await page.locator('#circular-mode').selectOption('commands');await page.locator('#circular-capacity').fill(capacity);await page.locator('#circular-values').fill(values);await page.locator('#circular-commands').fill(text);await page.getByRole('button',{name:'Build run'}).click();}
  async function latest(capacity,values){await page.locator('#circular-mode').selectOption('latest');await page.locator('#circular-capacity').fill(capacity);await page.locator('#circular-samples').fill(values);await page.getByRole('button',{name:'Build run'}).click();}
  const lane=index=>page.locator('[data-stage] .animation-lane').nth(index);
  await page.goto(url+'circular-queue.html');
  await check(()=>page.locator('h1').textContent().then(s=>s.includes('Circular queue')));
  await check(()=>page.locator('svg[role="img"]').getAttribute('aria-labelledby').then(s=>s==='ring-title ring-desc'));
  await check(()=>page.locator('.problem').count().then(n=>n===6));await check(()=>page.locator('.practice-list li').count().then(n=>n===10));await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
  await check(()=>page.evaluate(()=>document.getElementById('circular-full-code').textContent===window.CircularQueueLesson.codes.commands.join('\n')));
  await check(()=>lane(0).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["·","·","·","·"]'));
  await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
  await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();
  const paused=await page.locator('[data-counter]').textContent();await check(()=>Promise.resolve(!paused.startsWith('Step 1 ')));await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
  await page.locator('[data-action="play"]').click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});await check(()=>page.locator('[data-action="pause"]').isDisabled());
  await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));
  await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await finish();
  await check(()=>lane(0).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["0","-3","6","8"]'));
  await check(()=>lane(1).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["6","8","0","-3"]'));
  await check(()=>lane(0).locator('.array-cell').nth(2).textContent().then(s=>s.includes('HEAD')&&s.includes('NEXT')));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=2, size=4/4, next=2 (full')&&s.includes('size returned 4')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Enqueues completed6')&&s.includes('Successful dequeues2')&&s.includes('Overflows caught1')&&s.includes('Slot writes / clears8')&&s.includes('Peak live values4')));
  await check(()=>page.evaluate(()=>{const row=document.querySelector('#circular-player .current').getBoundingClientRect(),panel=document.querySelector('#circular-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom;}));
  await page.locator('[data-action="play"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')&&s.includes('Playing')));await page.locator('[data-action="pause"]').click();
  await page.locator('#circular-wrap-example').click();await finish();
  await check(()=>lane(0).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["4","5","6"]'));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=0, size=3/3, next=0')&&s.includes('full returned True')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Head / next wraps1 / 2')&&s.includes('Slot writes / clears9')));
  await page.locator('#circular-one-example').click();await finish();
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Underflows caught3')&&s.includes('Overflows caught1')&&s.includes('Enqueues completed2')&&s.includes('Successful dequeues2')&&s.includes('Head / next wraps2 / 2')));
  await check(()=>lane(0).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["·"]'));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0/1')&&s.includes('empty returned True')));
  await commands('1','[]','enqueue 0; front');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('front returned 0')&&s.includes('size=1/1')));
  await commands('4','1,2,3,4','dequeue; enqueue 5; back');await finish();await check(()=>lane(0).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["5","2","3","4"]'));
  await check(()=>lane(1).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["2","3","4","5"]'));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('back returned 5')));
  await commands('3','[]','[]');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=0, size=0/3, next=0 (empty)')));
  for(const bad of ['', '0','9','1.5']){await commands(bad,'[]','[]');await check(()=>page.locator('#circular-capacity').getAttribute('aria-invalid').then(s=>s==='true'));}
  await commands('2','1,2,3','[]');await check(()=>page.locator('#circular-values').getAttribute('aria-invalid').then(s=>s==='true'));
  await commands('3','','[]');await check(()=>page.locator('#circular-values').getAttribute('aria-invalid').then(s=>s==='true'));
  for(const bad of ['', 'enqueue 100','back 2',Array(21).fill('full').join(';')]){await commands('3','[]',bad);await check(()=>page.locator('#circular-commands').getAttribute('aria-invalid').then(s=>s==='true'));}
  await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await page.locator('#circular-latest-example').click();await finish();
  await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('latest [30,40,50] and evicted [10,20]')));
  await check(()=>lane(0).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["40","50","30"]'));
  await check(()=>lane(1).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["30","40","50"]'));
  await check(()=>lane(3).locator('b').allTextContents().then(a=>JSON.stringify(a)==='["10","20"]'));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Enqueues completed5')&&s.includes('Successful dequeues2')&&s.includes('Overflows caught0')&&s.includes('Peak live values3')));
  await check(()=>page.locator('#circular-values').isDisabled());await check(()=>page.locator('#circular-commands').isDisabled());await check(()=>page.locator('#circular-samples').isVisible());
  await check(()=>page.evaluate(()=>document.getElementById('circular-full-code').textContent===window.CircularQueueLesson.codes.latest.join('\n')));
  await latest('1','0,-1,0');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('latest [0] and evicted [0,-1]')));
  await latest('8','[]');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('latest [] and evicted []')));
  await latest('3',Array(21).fill('1').join(','));await check(()=>page.locator('#circular-samples').getAttribute('aria-invalid').then(s=>s==='true'));
  await commands('3','1','front');await page.locator('#circular-values').fill('2');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await page.getByRole('button',{name:'Build run'}).click();await page.locator('[data-action="play"]').click();await page.locator('#circular-capacity').fill('4');await check(()=>page.locator('[data-action="play"]').isDisabled());
  await page.locator('input[name="circular-quiz-0"][value="0"]').check();await check(()=>page.locator('#circular-feedback-0').textContent().then(s=>s.startsWith('Try again')));
  await page.locator('input[name="circular-quiz-0"][value="1"]').check();await check(()=>page.locator('#circular-feedback-0').textContent().then(s=>s.startsWith('Correct')));
  await page.reload();await check(()=>page.locator('input[name="circular-quiz-0"][value="1"]').isChecked());
  const answers=await page.evaluate(()=>window.CircularQueueLesson.quiz.map(q=>q.correct));
  for(let i=0;i<answers.length;i++)await page.locator(`input[name="circular-quiz-${i}"][value="${answers[i]}"]`).check();
  await check(()=>page.locator('#circular-quiz-summary').textContent().then(s=>s.includes('5 / 5 correct')));
  await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='false'));
  await page.locator('#circular-reset-quiz').click();await check(()=>page.locator('#circular-quiz input:checked').count().then(n=>n===0));
  await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');await page.goto(url+'queues.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));await page.goto(url+'circular-queue.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
  await check(()=>page.locator('#lesson-navigation a[href="queues.html"]').count().then(n=>n===1));await check(()=>page.locator('#lesson-navigation a[href="deque.html"]').count().then(n=>n===1));
  await page.locator('#topic-search').fill('circular queue');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
  for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html','linked-lists.html','stacks.html','queues.html','circular-queue.html']){
   await page.goto(url+file);await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length;}));await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
   if(file==='index.html'){await check(()=>page.evaluate(()=>Number(document.querySelector('[data-ready-count]').textContent)===window.DSA.topics.filter(t=>t.ready).length));await check(()=>page.evaluate(()=>document.querySelector('.start-panel a.button').getAttribute('href')===window.DSA.topics.filter(t=>t.ready).at(-1).id+'.html'));}
   else await check(()=>page.locator('[data-action="play"]').isEnabled());
  }
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'circular-queue-desktop.png')});
  await commands('4','1,2,3,4','dequeue; enqueue 5; front');await finish();await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'circular-queue-desktop-player.png')});
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));
  await latest('3','10,20,30,40,50');await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'circular-queue-mobile.png')});
  await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
  await commands('3','[]','front');await page.locator('#circular-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
  await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await check(()=>page.locator('svg[role="img"]').evaluate(n=>n.getBoundingClientRect().width<=innerWidth));
  await context.close();
  const blocked=await browser.newContext();await blocked.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));
  const fallback=await blocked.newPage();fallback.on('pageerror',e=>errors.push(e.message));await fallback.goto(url+'circular-queue.html');await fallback.locator('input[name="circular-quiz-0"][value="1"]').check();await check(()=>fallback.locator('#circular-quiz-saved').textContent().then(s=>s.includes('unavailable')));await fallback.locator('#complete-lesson').click();await check(()=>fallback.locator('#completion-status').textContent().then(s=>/storage|visit/i.test(s)));await check(()=>fallback.locator('[data-action="play"]').isEnabled());await blocked.close();
  assert.deepEqual(errors,[]);
  console.log(`${checks} Chromium ring/slot, wraparound, overflow/underflow, eviction, controls, persistence, navigation, storage-fallback and desktop/mobile checks passed; external requests blocked.`);
  const local=await browser.newContext(),file=await local.newPage();
  try{
   await file.goto(pathToFileURL(path.join(__dirname,'..','circular-queue.html')).href);
   assert.ok(await file.locator('[data-action="play"]').isEnabled());
   await file.locator('#complete-lesson').click();await file.locator('#theme-toggle').click();const fileTheme=await file.locator('html').getAttribute('data-theme');
   await file.goto(pathToFileURL(path.join(__dirname,'..','index.html')).href);assert.equal(await file.locator('html').getAttribute('data-theme'),fileTheme);
   await file.goto(pathToFileURL(path.join(__dirname,'..','circular-queue.html')).href);assert.equal(await file.locator('#complete-lesson').getAttribute('aria-pressed'),'true');
   console.log('Direct local-file startup and cross-page theme/completion checks passed.');
  }catch(error){if(!String(error).includes('ERR_BLOCKED_BY_ADMINISTRATOR'))throw error;console.log('Direct file:// QA unavailable: managed Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR.');}
  finally{await local.close();}
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
