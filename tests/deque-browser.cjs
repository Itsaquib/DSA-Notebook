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
  async function finish(){await page.evaluate(()=>{const next=document.querySelector('[data-action="next"]');let turns=0;while(!next.disabled&&turns++<1000)next.click();if(!next.disabled)throw new Error('recording did not finish');});}
  async function commands(kind,capacity,values,text){await page.locator('#deque-mode').selectOption(kind);if(kind==='ring')await page.locator('#deque-capacity').fill(capacity);await page.locator('#deque-values').fill(values);await page.locator('#deque-commands').fill(text);await page.getByRole('button',{name:'Build run'}).click();}
  async function palindrome(values){await page.locator('#deque-mode').selectOption('palindrome');await page.locator('#deque-numbers').fill(values);await page.getByRole('button',{name:'Build run'}).click();}
  const lane=index=>page.locator('[data-stage] .animation-lane').nth(index);
  const cells=index=>lane(index).locator('b').allTextContents();
  await page.goto(url+'deque.html');
  await check(()=>page.locator('h1').textContent().then(s=>s.includes('Deque')));
  await check(()=>page.locator('.problem').count().then(n=>n===6));await check(()=>page.locator('.practice-list li').count().then(n=>n===10));await check(()=>page.locator('.quiz-question').count().then(n=>n===5));
  await check(()=>page.evaluate(()=>document.getElementById('deque-full-code').textContent===window.DequeLesson.codes.standard.join('\n')));
  await check(()=>page.locator('#deque-capacity').isDisabled());
  await page.locator('[data-action="next"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 2')));await page.locator('[data-action="back"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await page.locator('[data-action="play"]').click();await page.waitForTimeout(1200);await page.locator('[data-action="pause"]').click();const paused=await page.locator('[data-counter]').textContent();await check(()=>Promise.resolve(!paused.startsWith('Step 1 ')));await page.waitForTimeout(1200);await check(async()=>paused===await page.locator('[data-counter]').textContent());
  await page.locator('[data-action="play"]').click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});await check(()=>page.locator('[data-action="pause"]').isDisabled());
  await page.locator('[data-speed]').fill('2');await check(()=>page.locator('[data-speed-label]').textContent().then(s=>s==='2×'));await page.locator('[data-action="reset"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')));
  await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["2","4"]'));
  await check(()=>cells(1).then(a=>JSON.stringify(a)==='["None","None","0","9","0","9","2","False"]'));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Append right / left3 / 1')&&s.includes('Pop right / left1 / 1')&&s.includes('Front / back reads1 / 1')&&s.includes('Peak live values4')));
  await check(()=>page.evaluate(()=>{const row=document.querySelector('#deque-player .current').getBoundingClientRect(),panel=document.querySelector('#deque-player .animation-code').getBoundingClientRect();return row.top>=panel.top&&row.bottom<=panel.bottom;}));
  await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'deque-light-player.png')});
  await page.locator('[data-action="play"]').click();await check(()=>page.locator('[data-counter]').textContent().then(s=>s.startsWith('Step 1')&&s.includes('Playing')));await page.locator('[data-action="pause"]').click();
  for(const kind of ['standard','ring']){
   await commands(kind,'4','2,4','appendleft 0; append 9; front; back; popleft; pop; size; empty');await finish();
   await check(()=>cells(kind==='ring'?1:0).then(a=>JSON.stringify(a)==='["2","4"]'));
   await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=2')&&s.includes('empty returned False')));
   await check(()=>page.evaluate(()=>document.getElementById('deque-full-code').textContent===window.DequeLesson.codes[document.getElementById('deque-mode').value].join('\n')));
   await commands(kind,'4','[]','pop; popleft; front; back; append 0; front; pop; appendleft -1; back; popleft; empty');await finish();
   await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Underflows caught4')));
   await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0')&&s.includes('empty returned True')));
   await check(()=>cells(kind==='ring'?2:1).then(a=>a.includes('0')&&a.includes('-1')&&a.filter(v=>v.includes('empty deque')).length===4));
  }
  await page.locator('#deque-both-example').click();await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["1","3","-1"]'));
  await check(()=>cells(1).then(a=>JSON.stringify(a)==='["-1","1","3"]'));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('head=2, next=2 (full)')&&s.includes('full returned True')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Append right / left3 / 2')&&s.includes('Slots written / cleared7')&&s.includes('Overflows caught1')));
  await page.locator('#deque-empty-example').click();await finish();
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["·"]'));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Underflows caught4')&&s.includes('Overflows caught1')&&s.includes('Slots written / cleared4')&&s.includes('Peak live values1')));
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0/1')&&s.includes('empty returned True')));
  await commands('ring','1','4','appendleft 0; append 7; back');await finish();await check(()=>cells(0).then(a=>JSON.stringify(a)==='["4"]'));await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Overflows caught2')));
  await commands('standard','4','1,2,3,4,5,6,7,8','append 9; appendleft 0; full');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=10')&&s.includes('full returned False')));
  await commands('standard','4','1,2,3,4,5,6,7,8','append 9; appendleft 0; append 1');await check(()=>page.locator('#deque-error').textContent().then(s=>s.includes('10 live')));
  for(const bad of ['', '0','9','1.5']){await commands('ring',bad,'[]','[]');await check(()=>page.locator('#deque-capacity').getAttribute('aria-invalid').then(s=>s==='true'));}
  await commands('ring','2','1,2,3','[]');await check(()=>page.locator('#deque-values').getAttribute('aria-invalid').then(s=>s==='true'));
  await commands('standard','4','','[]');await check(()=>page.locator('#deque-values').getAttribute('aria-invalid').then(s=>s==='true'));
  for(const bad of ['', 'appendleft 100','pop 0',Array(21).fill('full').join(';')]){await commands('standard','4','[]',bad);await check(()=>page.locator('#deque-commands').getAttribute('aria-invalid').then(s=>s==='true'));}
  await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await commands('ring','3','[]','[]');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('size=0/3')));
  await page.locator('#deque-palindrome-example').click();await finish();
  await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('result=True')));
  await check(()=>page.locator('[data-metrics]').textContent().then(s=>s.includes('Left removals2')&&s.includes('Right removals2')&&s.includes('Pair comparisons2')&&s.includes('Peak live values5')));
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["3"]'));await check(()=>cells(2).then(a=>JSON.stringify(a)==='["2","2"]'));
  await check(()=>page.locator('#deque-values').isDisabled());await check(()=>page.locator('#deque-commands').isDisabled());await check(()=>page.locator('#deque-capacity').isDisabled());
  await check(()=>page.evaluate(()=>document.getElementById('deque-full-code').textContent===window.DequeLesson.codes.palindrome.join('\n')));
  await palindrome('1,2,3');await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('result=False')));
  await check(()=>cells(0).then(a=>JSON.stringify(a)==='["2"]'));await check(()=>cells(1).then(a=>JSON.stringify(a)==='["1","2","3"]'));await check(()=>cells(2).then(a=>JSON.stringify(a)==='["1","3"]'));
  for(const input of ['[]','0','0,0','-1,0,-1']){await palindrome(input);await finish();await check(()=>page.locator('[data-variables]').textContent().then(s=>s.includes('result=True')));}
  for(const input of ['',Array(17).fill('1').join(',')]){await palindrome(input);await check(()=>page.locator('#deque-numbers').getAttribute('aria-invalid').then(s=>s==='true'));}
  await palindrome('1,2,1');await page.locator('#deque-numbers').fill('1,2,3');await check(()=>page.locator('[data-counter]').textContent().then(s=>s==='No run loaded'));
  await commands('standard','4','1','front');await page.locator('[data-action="play"]').click();await page.locator('#deque-mode').selectOption('ring');await check(()=>page.locator('[data-action="play"]').isDisabled());
  await page.locator('input[name="deque-quiz-0"][value="0"]').check();await check(()=>page.locator('#deque-feedback-0').textContent().then(s=>s.startsWith('Try again')));await page.locator('input[name="deque-quiz-0"][value="1"]').check();await check(()=>page.locator('#deque-feedback-0').textContent().then(s=>s.startsWith('Correct')));
  await page.reload();await check(()=>page.locator('input[name="deque-quiz-0"][value="1"]').isChecked());const answers=await page.evaluate(()=>window.DequeLesson.quiz.map(q=>q.correct));for(let i=0;i<answers.length;i++)await page.locator(`input[name="deque-quiz-${i}"][value="${answers[i]}"]`).check();
  await check(()=>page.locator('#deque-quiz-summary').textContent().then(s=>s.includes('5 / 5 correct')));await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='false'));
  await page.locator('#deque-reset-quiz').click();await check(()=>page.locator('#deque-quiz input:checked').count().then(n=>n===0));
  await page.locator('#complete-lesson').click();await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');await page.goto(url+'circular-queue.html');await check(()=>page.locator('html').getAttribute('data-theme').then(s=>s===theme));await page.goto(url+'deque.html');await check(()=>page.locator('#complete-lesson').getAttribute('aria-pressed').then(s=>s==='true'));
  await check(()=>page.locator('#lesson-navigation a[href="circular-queue.html"]').count().then(n=>n===1));await check(()=>page.locator('#lesson-navigation a[href="hash-tables.html"]').count().then(n=>n===1));
  await page.locator('#topic-search').fill('deque');await check(()=>page.locator('#topic-list a.topic-link[href="deque.html"]').count().then(n=>n===1));await page.locator('#topic-search').fill('');
  for(const file of ['index.html','arrays.html','big-o.html','amortized-analysis.html','recursion.html','problem-solving.html','dynamic-arrays.html','strings.html','linked-lists.html','stacks.html','queues.html','circular-queue.html','deque.html']){
   await page.goto(url+file);await check(()=>page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length;}));await check(()=>page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.getAttribute('href').slice(1)))));
   if(file==='index.html'){await check(()=>page.evaluate(()=>Number(document.querySelector('[data-ready-count]').textContent)===window.DSA.topics.filter(t=>t.ready).length));await check(()=>page.evaluate(()=>document.querySelector('.start-panel a.button').getAttribute('href')===window.DSA.topics.filter(t=>t.ready).at(-1).id+'.html'));}else await check(()=>page.locator('[data-action="play"]').isEnabled());
  }
  await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(os.tmpdir(),'deque-desktop.png')});
  await page.locator('#deque-both-example').click();await finish();await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'deque-desktop-player.png')});
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('.problem').forEach(n=>n.open=true));await palindrome('1,2,3,2,1');await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(os.tmpdir(),'deque-mobile.png')});
  await page.locator('#menu-toggle').click();await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='true'));await page.keyboard.press('Escape');await check(()=>page.locator('#menu-toggle').getAttribute('aria-expanded').then(s=>s==='false'));
  await commands('ring','8','1,2,3,4,5,6,7,8',Array(20).fill('appendleft -1').join(';'));await finish();await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#deque-commands').focus();await check(()=>page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
  await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await check(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await context.close();
  const blocked=await browser.newContext();await blocked.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));const fallback=await blocked.newPage();fallback.on('pageerror',e=>errors.push(e.message));await fallback.goto(url+'deque.html');await fallback.locator('input[name="deque-quiz-0"][value="1"]').check();await check(()=>fallback.locator('#deque-quiz-saved').textContent().then(s=>s.includes('unavailable')));await fallback.locator('#complete-lesson').click();await check(()=>fallback.locator('#completion-status').textContent().then(s=>/storage|visit/i.test(s)));await check(()=>fallback.locator('[data-action="play"]').isEnabled());await blocked.close();
  const corrupt=await browser.newContext();await corrupt.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await corrupt.addInitScript(()=>localStorage.setItem('dsa-deque-quiz-v1','{"bad":true}'));const recovery=await corrupt.newPage();recovery.on('pageerror',e=>errors.push(e.message));await recovery.goto(url+'deque.html');await check(()=>recovery.locator('#deque-quiz input:checked').count().then(n=>n===0));await check(()=>recovery.locator('[data-action="play"]').isEnabled());await corrupt.close();
  assert.deepEqual(errors,[]);console.log(`${checks} Chromium endpoint/ring, wraparound, rejection, palindrome, controls, persistence, navigation, storage-fallback and desktop/mobile checks passed; external requests blocked.`);
  const local=await browser.newContext(),file=await local.newPage();
  try{await file.goto(pathToFileURL(path.join(__dirname,'..','deque.html')).href);assert.ok(await file.locator('[data-action="play"]').isEnabled());await file.locator('#complete-lesson').click();await file.locator('#theme-toggle').click();const theme=await file.locator('html').getAttribute('data-theme');await file.goto(pathToFileURL(path.join(__dirname,'..','index.html')).href);assert.equal(await file.locator('html').getAttribute('data-theme'),theme);await file.goto(pathToFileURL(path.join(__dirname,'..','deque.html')).href);assert.equal(await file.locator('#complete-lesson').getAttribute('aria-pressed'),'true');console.log('Direct file:// startup and cross-page theme/completion checks passed.');}
  catch(error){if(!String(error).includes('ERR_BLOCKED_BY_ADMINISTRATOR'))throw error;console.log('Direct file:// QA unavailable: managed Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR.');}finally{await local.close();}
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
