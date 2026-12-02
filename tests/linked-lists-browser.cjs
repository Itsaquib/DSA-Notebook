/* Optional Playwright regression check; serve the root as described in tests/README.md. */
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
 async function build(kind,values,commands){await page.locator('#linked-kind').selectOption(kind);await page.locator('#linked-input').fill(values);await page.locator('#linked-commands').fill(commands);await page.getByRole('button',{name:'Build run'}).click();}
 async function finish(){while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();}
 await page.goto(url+'linked-lists.html');
 await check(()=>page.locator('.problem').count().then(n=>n===6));
 await check(()=>page.locator('.practice-list li').count().then(n=>n===10));
 await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
 await check(()=>page.evaluate(()=>document.getElementById('linked-full-code').textContent===window.LinkedListLesson.codes.singly.join('\n')));
 await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
 await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();
 const paused=await page.locator('[data-counter]').textContent();await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
 await page.locator('[data-action="play"]').click();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
 await check(()=>page.locator('[data-action="pause"]').isDisabled());
 await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));
 await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await build('singly','','walk');await check(()=>page.locator('#linked-input').getAttribute('aria-invalid').then(s=>s==='true'));
 await build('singly','[]','remove 0');await check(()=>page.locator('#linked-error').textContent().then(s=>s.includes('empty')));
 await build('singly','1','backward');await check(()=>page.locator('#linked-commands').getAttribute('aria-invalid').then(s=>s==='true'));
 await build('singly','1,2,3,4,5,6,7,8','append 1; append 2; append 3');await check(()=>page.locator('#linked-error').textContent().then(s=>s.includes('10 live')));
 for(const kind of ['singly','doubly','circular']){
  await build(kind,'4,8,1','insert 1 7; remove 2; find 1; reverse; walk');await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=N2, tail=N0, size=3')&&s.includes('[1,7,4]')));
  await check(()=>page.locator('.ll-node').count().then(n=>n===3));
  await check(()=>page.locator('[data-node-id="N0"] .ll-value').textContent().then(s=>s.includes('4')));
  await check(()=>page.evaluate(()=>{const paths=[...document.querySelectorAll('.ll-edges > path')];return paths.length>0&&paths.every(p=>!/(NaN|undefined)/.test(p.getAttribute('d')))}));
  await check(()=>page.evaluate(()=>document.getElementById('linked-full-code').textContent===window.LinkedListLesson.codes[document.getElementById('linked-kind').value].join('\n')));
  await build(kind,'[]','reverse; walk; append 4; remove 0; prepend 8; walk');await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=N1, tail=N1, size=1')&&s.includes('[8]')));
 }
 await page.locator('#linked-double-example').click();await finish();
 await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('backward returned [4,7,8]')));
 await check(()=>page.locator('[data-node-id="N1"] .ll-prev').textContent().then(s=>s==='prev → None'));
 await check(()=>page.locator('.ll-next-edge').count().then(n=>n===2));await check(()=>page.locator('.ll-prev-edge').count().then(n=>n===2));
 await check(()=>page.evaluate(()=>{const row=document.querySelector('#linked-player .current').getBoundingClientRect(),panel=document.querySelector('#linked-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom}));
 await page.locator('#linked-ring-example').click();await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=None, tail=None, size=0')&&s.includes('walk returned []')));
 await build('circular','5','walk');await finish();
 await check(()=>page.locator('[data-node-id="N0"] .ll-next').textContent().then(s=>s==='next → N0'));
 await check(()=>page.locator('.ll-next-edge').count().then(n=>n===1));
 await build('circular','1,2,3','reverse; walk');await finish();
 await check(()=>page.locator('[data-node-id="N0"] .ll-next').textContent().then(s=>s==='next → N2'));
 await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('[3,2,1]')));
 await page.locator('#linked-commands').fill('walk');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await page.locator('#linked-kind').selectOption('singly');await check(()=>page.locator('#linked-full-code').textContent().then(s=>!s.includes('.prev')));
 await page.locator('input[name="linked-lists-quiz-0"][value="0"]').check();await check(()=>page.locator('#linked-lists-feedback-0').textContent().then(s=>s.startsWith('Try again')));
 await page.locator('input[name="linked-lists-quiz-0"][value="1"]').check();await check(()=>page.locator('#linked-lists-feedback-0').textContent().then(s=>s.startsWith('Correct')));
 await page.reload();await check(()=>page.locator('input[name="linked-lists-quiz-0"][value="1"]').isChecked());
 await page.locator('#linked-lists-reset-quiz').click();await check(()=>page.locator('input[name="linked-lists-quiz-0"]:checked').count().then(n=>n===0));
 await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');
 await page.goto(url+'strings.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));
 await page.goto(url+'linked-lists.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
 await check(()=>page.locator('#lesson-navigation a[href="strings.html"]').count().then(n=>n===1));
 await check(()=>page.locator('#lesson-navigation a[href="stacks.html"]').count().then(n=>n===1));
 await page.locator('#topic-search').fill('linked lists');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
 for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html','linked-lists.html']){
  await page.goto(url+file);
  await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));
  await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
  if(file==='index.html')await check(()=>page.evaluate(()=>document.querySelector('[data-ready-count]').textContent===String(window.DSA.topics.filter(topic=>topic.ready).length)));else await check(()=>page.locator('[data-action="play"]').isEnabled());
 }
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'linked-lists-desktop.png')});
 await page.locator('#linked-double-example').click();await finish();await page.locator('#linked-player').screenshot({path:path.join(os.tmpdir(),'linked-lists-desktop-player.png')});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));
 await build('circular','1,2,3','reverse; walk');await finish();
 await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await check(()=>page.evaluate(()=>document.querySelector('.ll-edges').getAttribute('viewBox').split(' ').map(Number).every(Number.isFinite)));
 await page.locator('#linked-player').screenshot({path:path.join(os.tmpdir(),'linked-lists-mobile.png')});
 await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
 await page.locator('#linked-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await context.close();
 const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));
 const p=await blocked.newPage();await p.goto(url+'linked-lists.html');await p.locator('input[name="linked-lists-quiz-0"][value="1"]').check();assert.match(await p.locator('#linked-lists-quiz-saved').textContent(),/unavailable/);checks++;
 await p.locator('#complete-lesson').click();assert.match(await p.locator('#completion-status').textContent(),/storage|visit/i);checks++;
 assert.deepEqual(errors,[]);console.log(`${checks} Chromium node/link, controls, code-following, persistence, navigation, storage-fallback, and desktop/mobile checks passed; main context blocks external requests.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
