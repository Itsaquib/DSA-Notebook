/* Optional Playwright regression test; see tests/README.md for the local server. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const url=process.env.DSA_SITE_URL||'http://127.0.0.1:8765/',context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let checks=0;async function check(fn){assert.ok(await fn());checks++;}
 async function commands(kind,values,text){await page.locator('#queue-mode').selectOption(kind);await page.locator('#queue-values').fill(values);await page.locator('#queue-commands').fill(text);await page.getByRole('button',{name:'Build run'}).click();}
 async function recent(times,window){await page.locator('#queue-mode').selectOption('recent');await page.locator('#queue-times').fill(times);await page.locator('#queue-window').fill(window);await page.getByRole('button',{name:'Build run'}).click();}
 async function round(work){await page.locator('#queue-mode').selectOption('round');await page.locator('#queue-work').fill(work);await page.getByRole('button',{name:'Build run'}).click();}
 async function finish(){while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();}
 await page.goto(url+'queues.html');
 await check(()=>page.locator('.problem').count().then(n=>n===6));await check(()=>page.locator('.practice-list li').count().then(n=>n===10));await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
 await check(()=>page.evaluate(()=>document.getElementById('queue-full-code').textContent===window.QueueLesson.codes.deque.join('\n')));
 await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();const paused=await page.locator('[data-counter]').textContent();await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
 await page.locator('[data-action="play"]').click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});await check(()=>page.locator('[data-action="pause"]').isDisabled());
 await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await commands('deque','','enqueue 1');await check(()=>page.locator('#queue-values').getAttribute('aria-invalid').then(s=>s==='true'));
 await commands('deque','[]','enqueue NaN');await check(()=>page.locator('#queue-commands').getAttribute('aria-invalid').then(s=>s==='true'));
 await commands('deque','1,2,3,4,5,6,7,8','enqueue 9; enqueue 10; enqueue 11');await check(()=>page.locator('#queue-error').textContent().then(s=>s.includes('10 live')));
 for(const kind of ['list','deque','linked']){
  await commands(kind,'2,4','enqueue 9; front; dequeue; enqueue 0; size; front; dequeue; empty');await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=2')&&s.includes('empty returned False')));
  await check(()=>page.locator('[data-stage] .animation-lane').first().locator('b').allTextContents().then(values=>JSON.stringify(values)==='["9","0"]'));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Enqueues completed4')&&s.includes('Successful dequeues2')&&s.includes('Front reads2')));
  await check(()=>page.evaluate(()=>document.getElementById('queue-full-code').textContent===window.QueueLesson.codes[document.getElementById('queue-mode').value].join('\n')));
  await commands(kind,'[]','dequeue; front; enqueue 0; front; dequeue; enqueue 4; dequeue; empty');await finish();
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Underflows caught2')));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0')&&s.includes('empty returned True')));
  await check(()=>page.locator('#queue-error').textContent().then(s=>s===''));
 }
 await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=None, tail=None')));
 await commands('linked','[]','enqueue 4; front');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=N0, tail=N0')&&s.includes('front returned 4')));
 await page.locator('#queue-shift-example').click();await finish();await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Reference shift writes28')));
 await page.locator('#queue-mode').selectOption('deque');await page.getByRole('button',{name:'Build run'}).click();await finish();await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Reference shift writes0')));
 await check(()=>page.evaluate(()=>{const row=document.querySelector('#queue-player .current').getBoundingClientRect(),panel=document.querySelector('#queue-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom}));
 await commands('list','[]','[]');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0')));
 await recent('1,100,3001,3002','3000');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[1,2,3,3]')));
 await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Queue enqueues4')&&s.includes('Expired dequeues1')&&s.includes('Peak queue length4')));
 await check(()=>page.locator('#queue-values').isDisabled());await check(()=>page.locator('#queue-commands').isDisabled());
 await recent('0,3000','3000');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[1,2]')));
 await recent('1,2,100000','0');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[1,1,1]')));
 await recent('[]','3000');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[]')));
 await recent('1,1','3000');await check(()=>page.locator('#queue-times').getAttribute('aria-invalid').then(s=>s==='true'));
 await recent('1,2','');await check(()=>page.locator('#queue-window').getAttribute('aria-invalid').then(s=>s==='true'));
 await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await page.locator('#queue-round-example').click();await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[4,2,6]')));
 await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Service units6')&&s.includes('Queue enqueues6')&&s.includes('Queue dequeues6')&&s.includes('Peak queue length3')));
 await round('0,2,0');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[0,2,0]')));
 await round('0,0,0');await finish();await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Service units0')&&s.includes('Queue enqueues0')));
 await round('[]');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('[]')));
 await round('9,9,9,9');await check(()=>page.locator('#queue-work').getAttribute('aria-invalid').then(s=>s==='true'));
 await commands('deque','1,2','front');await page.locator('#queue-values').fill('3');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await page.locator('input[name="queues-quiz-0"][value="0"]').check();await check(()=>page.locator('#queues-feedback-0').textContent().then(s=>s.startsWith('Try again')));await page.locator('input[name="queues-quiz-0"][value="1"]').check();await check(()=>page.locator('#queues-feedback-0').textContent().then(s=>s.startsWith('Correct')));
 await page.reload();await check(()=>page.locator('input[name="queues-quiz-0"][value="1"]').isChecked());await page.locator('#queues-reset-quiz').click();await check(()=>page.locator('input[name="queues-quiz-0"]:checked').count().then(n=>n===0));
 await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');await page.goto(url+'stacks.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));await page.goto(url+'queues.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
 await check(()=>page.locator('#lesson-navigation a[href="stacks.html"]').count().then(n=>n===1));await check(()=>page.locator('#lesson-navigation a[href="circular-queue.html"]').count().then(n=>n===1));
 await page.locator('#topic-search').fill('queues');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
 for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html','linked-lists.html','stacks.html','queues.html']){
  await page.goto(url+file);await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
  if(file==='index.html')await check(()=>page.evaluate(()=>Number(document.querySelector('[data-ready-count]').textContent)===window.DSA.topics.filter(t=>t.ready).length));else await check(()=>page.locator('[data-action="play"]').isEnabled());
 }
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'queues-desktop.png')});
 await commands('linked','2,4,9','front');await finish();await page.locator('#queue-player').screenshot({path:path.join(os.tmpdir(),'queues-desktop-player.png')});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));await recent('1,100,3001,3002','3000');await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#queue-player').screenshot({path:path.join(os.tmpdir(),'queues-mobile.png')});
 await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
 await commands('list','2,4,9','front');await page.locator('#queue-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await context.close();const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));const p=await blocked.newPage();await p.goto(url+'queues.html');await p.locator('input[name="queues-quiz-0"][value="1"]').check();assert.match(await p.locator('#queues-quiz-saved').textContent(),/unavailable/);checks++;await p.locator('#complete-lesson').click();assert.match(await p.locator('#completion-status').textContent(),/storage|visit/i);checks++;assert.deepEqual(errors,[]);
 console.log(`${checks} Chromium FIFO/representation, shifting, window/schedule, underflow, controls, persistence, navigation, storage-fallback and desktop/mobile checks passed; main context blocks external requests.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
