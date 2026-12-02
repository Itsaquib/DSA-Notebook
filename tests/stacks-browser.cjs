/* Optional Playwright regression test; local-server prerequisites in tests/README.md. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const url=process.env.DSA_SITE_URL||'http://127.0.0.1:8765/',context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let checks=0;async function check(fn){assert.ok(await fn());checks++;}
 async function commands(kind,values,text){await page.locator('#stack-mode').selectOption(kind);await page.locator('#stack-values').fill(values);await page.locator('#stack-commands').fill(text);await page.getByRole('button',{name:'Build run'}).click();}
 async function app(mode,text){await page.locator('#stack-mode').selectOption(mode);await page.locator(mode==='brackets'?'#stack-text':'#stack-tokens').fill(text);await page.getByRole('button',{name:'Build run'}).click();}
 async function finish(){while(await page.locator('[data-action="next"]').isEnabled())await page.locator('[data-action="next"]').click();}
 await page.goto(url+'stacks.html');
 await check(()=>page.locator('.problem').count().then(n=>n===6));await check(()=>page.locator('.practice-list li').count().then(n=>n===10));await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
 await check(()=>page.evaluate(()=>document.getElementById('stack-full-code').textContent===window.StackLesson.codes.list.join('\n')));
 await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));
 await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();const paused=await page.locator('[data-counter]').textContent();await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
 await page.locator('[data-action="play"]').click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});await check(()=>page.locator('[data-action="pause"]').isDisabled());
 await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
 await commands('list','','push 1');await check(()=>page.locator('#stack-values').getAttribute('aria-invalid').then(s=>s==='true'));
 await commands('list','[]','push NaN');await check(()=>page.locator('#stack-commands').getAttribute('aria-invalid').then(s=>s==='true'));
 await commands('list','1,2,3,4,5,6,7,8','push 9; push 10; push 11');await check(()=>page.locator('#stack-error').textContent().then(s=>s.includes('10 live')));
 for(const kind of ['list','linked']){
  await commands(kind,'2,4','push 9; peek; pop; size; empty; pop; pop; pop');await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0')&&s.includes('IndexError: pop from empty stack')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Pushes completed3')&&s.includes('Successful pops3')&&s.includes('Underflows caught1')&&s.includes('Peak stack depth3')));
  await check(()=>page.locator('#stack-error').textContent().then(s=>s===''));
  await commands(kind,'2,4','peek');await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=2')&&s.includes('peek returned 4')));
  await check(()=>page.evaluate(()=>{const cells=[...document.querySelectorAll('#stack-player .animation-lane:first-child .array-cell')];return cells.length===2&&cells[1].getBoundingClientRect().top<cells[0].getBoundingClientRect().top}));
  await check(()=>page.evaluate(()=>document.getElementById('stack-full-code').textContent===window.StackLesson.codes[document.getElementById('stack-mode').value].join('\n')));
 }
 await check(()=>page.locator('#stack-player .animation-lane:nth-child(2)').textContent().then(s=>s.includes('top → N1')&&s.includes('next → N0')));
 await check(()=>page.evaluate(()=>{const row=document.querySelector('#stack-player .current').getBoundingClientRect(),panel=document.querySelector('#stack-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom}));
 await page.locator('#stack-underflow-example').click();await finish();
 await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Underflows caught2')));await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('empty returned True')));
 await commands('list','[]','[]');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0')));
 await app('brackets','([]{})');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('True')));
 await check(()=>page.locator('#stack-values').isDisabled());await check(()=>page.locator('#stack-commands').isDisabled());
 for(const text of ['([)]',')','(((']){await app('brackets',text);await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('False')));}
 await app('brackets','');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('True')));
 await app('brackets','( )');await check(()=>page.locator('#stack-text').getAttribute('aria-invalid').then(s=>s==='true'));
 await app('rpn','2 3 4 * +');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('integer 14')));
 await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Pushes5')&&s.includes('Pops4')&&s.includes('Operators evaluated2')&&s.includes('Peak stack depth3')));
 await app('rpn','2 5 -');await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('integer -3')));
 await page.locator('#stack-rpn-example').click();await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes('integer -2')));
 const bigTokens=[...Array(10).fill('999'),...Array(9).fill('*')].join(' ');await app('rpn',bigTokens);await finish();await check(()=>page.locator('[data-caption]').textContent().then(s=>s.includes(String(999n**10n))));
 for(const [text,clue] of [['2 +','two operands'],['1 2','one result'],['1 0 /','division by zero'],['','Enter postfix']]){
  await app('rpn',text);await check(()=>page.locator('#stack-error').textContent().then(s=>s.includes(clue)));await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 }
 await commands('list','1,2','peek');await page.locator('#stack-values').fill('3');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
 await page.locator('input[name="stacks-quiz-0"][value="0"]').check();await check(()=>page.locator('#stacks-feedback-0').textContent().then(s=>s.startsWith('Try again')));
 await page.locator('input[name="stacks-quiz-0"][value="1"]').check();await check(()=>page.locator('#stacks-feedback-0').textContent().then(s=>s.startsWith('Correct')));
 await page.reload();await check(()=>page.locator('input[name="stacks-quiz-0"][value="1"]').isChecked());await page.locator('#stacks-reset-quiz').click();await check(()=>page.locator('input[name="stacks-quiz-0"]:checked').count().then(n=>n===0));
 await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');
 await page.goto(url+'linked-lists.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));await page.goto(url+'stacks.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
 await check(()=>page.locator('#lesson-navigation a[href="linked-lists.html"]').count().then(n=>n===1));await check(()=>page.locator('#lesson-navigation a[href="queues.html"]').count().then(n=>n===1));
 await page.locator('#topic-search').fill('stacks');await check(()=>page.locator('#topic-list a.topic-link').count().then(n=>n===1));await page.locator('#topic-search').fill('');
 for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html','linked-lists.html','stacks.html']){
  await page.goto(url+file);await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}));await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
  if(file==='index.html')await check(()=>page.evaluate(()=>document.querySelector('[data-ready-count]').textContent===String(window.DSA.topics.filter(topic=>topic.ready).length)));else await check(()=>page.locator('[data-action="play"]').isEnabled());
 }
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'stacks-desktop.png')});
 await commands('linked','2,4,9','peek');await finish();await page.locator('#stack-player').screenshot({path:path.join(os.tmpdir(),'stacks-desktop-player.png')});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));await app('rpn',bigTokens);await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await commands('list','2,4,9','peek');await finish();await page.locator('#stack-player').screenshot({path:path.join(os.tmpdir(),'stacks-mobile.png')});
 await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
 await page.locator('#stack-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await context.close();
 const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));const p=await blocked.newPage();await p.goto(url+'stacks.html');await p.locator('input[name="stacks-quiz-0"][value="1"]').check();assert.match(await p.locator('#stacks-quiz-saved').textContent(),/unavailable/);checks++;
 await p.locator('#complete-lesson').click();assert.match(await p.locator('#completion-status').textContent(),/storage|visit/i);checks++;assert.deepEqual(errors,[]);
 console.log(`${checks} Chromium LIFO/representation, application/result, underflow, controls, persistence, navigation, storage-fallback and desktop/mobile checks passed; main context blocks external requests.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
