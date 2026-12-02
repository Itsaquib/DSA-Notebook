/* Optional Playwright/Chromium checks; local server instructions in tests/README.md. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const url=process.env.DSA_SITE_URL||'http://127.0.0.1:8765/',context=await browser.newContext({viewport:{width:1440,height:1000}});
  await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));let checks=0;
  async function check(fn){assert.ok(await fn());checks++;}
  async function advanceUntil(predicate){await page.evaluate(source=>{const test=new Function('return ('+source+')')(),next=document.querySelector('[data-action="next"]');let turns=0;while(!test()&&!next.disabled&&turns++<2000)next.click();if(!test())throw new Error('requested state not reached');},predicate.toString());}
  async function finish(){await advanceUntil(()=>document.querySelector('[data-action="next"]').disabled);}
  async function run(kind,capacity,pairs,commands){await page.locator('#hash-kind').selectOption(kind);await page.locator('#hash-capacity').fill(capacity);await page.locator('#hash-pairs').fill(pairs);await page.locator('#hash-commands').fill(commands);await page.getByRole('button',{name:'Build run'}).click();}
  const lane=index=>page.locator('[data-stage] .animation-lane').nth(index),cells=index=>lane(index).locator('b').allTextContents();
  await page.goto(url+'hash-tables.html');
  await check(()=>page.locator('h1').textContent().then(s=>s.includes('Hash tables')));
  await check(()=>page.locator('.problem').count().then(n=>n===6));await check(()=>page.locator('.practice-list li').count().then(n=>n===10));await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
  await check(()=>page.evaluate(()=>document.getElementById('hash-full-code').textContent===window.HashTableLesson.codes.linear.join('\n')));
  await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();const paused=await page.locator('[data-counter]').textContent();await check(()=>Promise.resolve(!paused.startsWith('Step 1 ')));await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
  await page.locator('[data-action="play"]').click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});await check(()=>page.locator('[data-action="pause"]').isDisabled());
  await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["16: 40","·","·","11: 0","·","·","6: 60","·"]'));
  await check(()=>cells(1).then(a=>JSON.stringify(a)==='["60","None","30","None","None","False","3","None","0"]'));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=3, capacity=8')&&s.includes('deleted=0')&&s.includes('get returned 0')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Hash computations13')&&s.includes('Bucket / slot visits27')&&s.includes('Full-key comparisons17')&&s.includes('Tombstones passed2')&&s.includes('Peak slots / headers13')));
  await check(()=>page.evaluate(()=>{const row=document.querySelector('#hash-player .current').getBoundingClientRect(),panel=document.querySelector('#hash-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom;}));
  await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'hash-tables-light-player.png')});
  await page.locator('[data-action="play"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')&&s.includes('Playing')));await page.locator('[data-action="pause"]').click();
  for(const kind of ['chain','linear']){
   await run(kind,'5','1:10,6:60,11:30','get 6; delete 1; get 11; put 16 40; put 11 0; contains 1; size; rehash 8; get 11');await finish();
   await check(()=>cells(1).then(a=>JSON.stringify(a)==='["60","None","30","None","None","False","3","None","0"]'));
   await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=3, capacity=8')));
   await check(()=>page.evaluate(()=>document.getElementById('hash-full-code').textContent===window.HashTableLesson.codes[document.getElementById('hash-kind').value].join('\n')));
   await run(kind,'5','[]','get 0; delete 0; contains 0; put 0 0; get 0; put 0 -1; get 0; delete 0; size');await finish();
   await check(()=>cells(1).then(a=>JSON.stringify(a)==='["KeyError: 0","KeyError: 0","False","None","0","None","-1","None","0"]'));
   await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Missing / full / resize errors2 / 0 / 0')&&s.includes('New / updated puts1 / 1')));
  }
  await page.locator('#hash-delete-example').click();await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["·","16: 40","6: 60","11: 0","·"]'));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=3')&&s.includes('size returned 3')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Tombstones passed3')&&s.includes('New / updated puts4 / 1')));
  await page.locator('#hash-full-example').click();await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["0: 0","6: -1","·","·","9: 90"]'));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Missing / full / resize errors2 / 1 / 0')&&s.includes('New / updated puts4 / 2')&&s.includes('Peak slots / headers8')));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=3, capacity=5')&&s.includes('get returned 90')));
  await run('linear','3','0:0,3:30,6:60','delete 0; delete 3; delete 6; get 9; contains 9; put 9 -1; get 9; size');await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["9: -1","DELETED","DELETED"]'));
  await check(()=>cells(1).then(a=>a.includes('KeyError: 9')&&a.includes('False')&&a.includes('-1')));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=1')&&s.includes('deleted=2, used=3/3')));
  await run('linear','5','-1:0,4:-1,9:9','get 4; contains -1; delete -1; get 9; put 14 0; get 14');await finish();await check(()=>cells(0).then(a=>JSON.stringify(a)==='["4: -1","9: 9","·","·","14: 0"]'));
  await run('linear','5','0:0,1:1,2:2,3:3','rehash 3; get 3; size');await finish();await check(()=>cells(0).then(a=>a.length===5&&a.includes('3: 3')));await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Missing / full / resize errors0 / 0 / 1')));
  await run('chain','3','0:0,3:3,6:6,9:9','get 9; size');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=4, capacity=3, load=4/3=1.33')));await check(()=>cells(0).then(a=>a[0]==='0: 0\n3: 3\n6: 6\n9: 9'));
  await page.locator('#hash-chain-example').click();await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('get returned -1')&&s.includes('live=3, capacity=10')));
  await page.locator('#hash-rehash-example').click();
  await advanceUntil(()=>document.querySelector('[data-variables]').textContent.includes('new table is being rebuilt'));
  await check(()=>page.locator('[data-stage] .animation-lane').count().then(n=>n===3));await check(()=>cells(0).then(a=>a.length===8&&a.every(v=>v==='·')));await check(()=>cells(1).then(a=>a.length===5&&a.includes('DELETED')&&a.includes('11: 30')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Peak slots / headers13')));
  await advanceUntil(()=>document.querySelector('[data-variables]').textContent.includes('live=1, capacity=8'));
  await check(()=>cells(1).then(a=>a.includes('DELETED')&&a.includes('6: 60')&&a.includes('11: 30')));
  await finish();await check(()=>page.locator('[data-stage] .animation-lane').count().then(n=>n===2));await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=2, capacity=8')&&s.includes('deleted=0')));
  await run('linear','5','1:1,6:6','delete 1; rehash 5; get 6');await finish();await check(()=>cells(0).then(a=>a[1]==='6: 6'&&!a.includes('DELETED')));
  for(const bad of ['', '2','13','1.5']){await run('linear',bad,'[]','[]');await check(()=>page.locator('#hash-capacity').getAttribute('aria-invalid').then(s=>s==='true'));}
  for(const bad of ['', '1','1:100','1:1,']){await run('linear','5',bad,'[]');await check(()=>page.locator('#hash-pairs').getAttribute('aria-invalid').then(s=>s==='true'));}
  await run('linear','3','0:0,1:1,2:2,3:3','[]');await check(()=>page.locator('#hash-pairs').getAttribute('aria-invalid').then(s=>s==='true'));
  for(const bad of ['', 'put 1','put 1 100','rehash 2',Array(21).fill('size').join(';')]){await run('linear','5','[]',bad);await check(()=>page.locator('#hash-commands').getAttribute('aria-invalid').then(s=>s==='true'));}
  await run('chain','5','[]',Array.from({length:11},(_,i)=>`put ${i} 0`).join(';'));await check(()=>page.locator('#hash-error').textContent().then(s=>s.includes('10 live keys')));await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await run('linear','5','1:1,1:0','get 1; size');await finish();await check(()=>cells(1).then(a=>JSON.stringify(a)==='["0","1"]'));
  await run('linear','5','[]','[]');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('live=0')));
  await run('linear','5','1:1','get 1');await page.locator('#hash-pairs').fill('2:2');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await page.getByRole('button',{name:'Build run'}).click();await page.locator('[data-action="play"]').click();await page.locator('#hash-kind').selectOption('chain');await check(()=>page.locator('[data-action="play"]').isDisabled());
  await page.locator('input[name="hash-quiz-0"][value="0"]').check();await check(()=>page.locator('#hash-feedback-0').textContent().then(s=>s.startsWith('Try again')));await page.locator('input[name="hash-quiz-0"][value="1"]').check();await check(()=>page.locator('#hash-feedback-0').textContent().then(s=>s.startsWith('Correct')));
  await page.reload();await check(()=>page.locator('input[name="hash-quiz-0"][value="1"]').isChecked());const answers=await page.evaluate(()=>window.HashTableLesson.quiz.map(q=>q.correct));for(let i=0;i<answers.length;i++)await page.locator(`input[name="hash-quiz-${i}"][value="${answers[i]}"]`).check();
  await check(()=>page.locator('#hash-quiz-summary').textContent().then(s=>s.includes('5 / 5 correct')));await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='false'));await page.locator('#hash-reset-quiz').click();await check(()=>page.locator('#hash-quiz input:checked').count().then(n=>n===0));
  await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');await page.goto(url+'deque.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));await page.goto(url+'hash-tables.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
  await check(()=>page.locator('#lesson-navigation a[href="deque.html"]').count().then(n=>n===1));await check(()=>page.locator('#lesson-navigation a[href="maps.html"]').count().then(n=>n===1));
  await page.locator('#topic-search').fill('collision');await check(()=>page.locator('#topic-list a.topic-link[href="hash-tables.html"]').count().then(n=>n===1));await page.locator('#topic-search').fill('');
  for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html','linked-lists.html','stacks.html','queues.html','circular-queue.html','deque.html','hash-tables.html']){
   await page.goto(url+file);await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length;}));await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
   if(file==='index.html'){await check(()=>page.evaluate(()=>Number(document.querySelector('[data-ready-count]').textContent)===window.DSA.topics.filter(t=>t.ready).length));await check(()=>page.evaluate(()=>document.querySelector('.start-panel a.button').getAttribute('href')===window.DSA.topics.filter(t=>t.ready).at(-1).id+'.html'));}else await check(()=>page.locator('[data-action="play"]').isEnabled());
  }
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'hash-tables-desktop.png')});
  await page.locator('#hash-rehash-example').click();await advanceUntil(()=>document.querySelector('[data-variables]').textContent.includes('live=1, capacity=8'));await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'hash-tables-desktop-rebuild.png')});
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));await run('linear','5','1:10,6:60,11:30','delete 1; get 11; put 11 0');await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'hash-tables-mobile.png')});
  await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
  await run('chain','3','0:0,3:3,6:6,9:9,12:12,15:15,18:18,21:21','put 24 24; put 27 27; get 27');await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#hash-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
  await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await run('linear','12','1:1,2:2','rehash 12; get 99');await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await context.close();
  const blocked=await browser.newContext();await blocked.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));const fallback=await blocked.newPage();fallback.on('pageerror',e=>errors.push(e.message));await fallback.goto(url+'hash-tables.html');await fallback.locator('input[name="hash-quiz-0"][value="1"]').check();await check(()=>fallback.locator('#hash-quiz-saved').textContent().then(s=>s.includes('unavailable')));await fallback.locator('#complete-lesson').click();await check(()=>fallback.locator('#completion-status').textContent().then(s=>/storage|visit/i.test(s)));await check(()=>fallback.locator('[data-action="play"]').isEnabled());await blocked.close();
  const corrupt=await browser.newContext();await corrupt.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await corrupt.addInitScript(()=>localStorage.setItem('dsa-hash-quiz-v1','{"bad":true}'));const recovery=await corrupt.newPage();recovery.on('pageerror',e=>errors.push(e.message));await recovery.goto(url+'hash-tables.html');await check(()=>recovery.locator('#hash-quiz input:checked').count().then(n=>n===0));await check(()=>recovery.locator('[data-action="play"]').isEnabled());await corrupt.close();
  assert.deepEqual(errors,[]);console.log(`${checks} Chromium collision/equality, tombstone/full-table, rebuild/memory, controls, persistence, navigation, storage-fallback and desktop/mobile checks passed; external requests blocked.`);
  const local=await browser.newContext(),file=await local.newPage();
  try{await file.goto(pathToFileURL(path.join(__dirname,'..','hash-tables.html')).href);assert.ok(await file.locator('[data-action="play"]').isEnabled());await file.locator('#complete-lesson').click();await file.locator('#theme-toggle').click();const theme=await file.locator('html').getAttribute('data-theme');await file.goto(pathToFileURL(path.join(__dirname,'..','index.html')).href);assert.equal(await file.locator('html').getAttribute('data-theme'),theme);await file.goto(pathToFileURL(path.join(__dirname,'..','hash-tables.html')).href);assert.equal(await file.locator('#complete-lesson').getAttribute('aria-pressed'),'true');console.log('Direct file:// startup and cross-page theme/completion checks passed.');}
  catch(error){if(!String(error).includes('ERR_BLOCKED_BY_ADMINISTRATOR'))throw error;console.log('Direct file:// QA unavailable: managed Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR.');}finally{await local.close();}
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
