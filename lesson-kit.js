/* Shared offline presentation and snapshots for lessons using this kit. */
(() => {
  'use strict';
  function numbers(text,{limit=16,min=-99,max=99}={}) {
    const raw=String(text).trim();if(raw==='[]')return[];
    const body=raw.startsWith('[')&&raw.endsWith(']')?raw.slice(1,-1).trim():raw;
    if(!body||! /^-?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body))throw new Error('Enter comma/space-separated integers, or [] for empty.');
    const values=body.split(/[\s,]+/).map(Number);validateNumbers(values,{limit,min,max});return values;
  }
  function validateNumbers(values,{limit=16,min=-99,max=99}={}) {if(!Array.isArray(values)||values.length>limit||values.some(v=>!Number.isInteger(v)||v<min||v>max))throw new Error(`Use up to ${limit} integers from ${min} to ${max}.`);}
  function integer(text,min=-99,max=99){const raw=String(text).trim();if(!/^-?\d+$/.test(raw)||!Number.isInteger(Number(raw))||Number(raw)<min||Number(raw)>max)throw new Error(`Enter a whole number from ${min} to ${max}.`);return Number(raw);}
  function line(code,text){const i=code.indexOf(text);if(i<0)throw new Error(`Missing Python line: ${text}`);return i+1;}
  const clone=value=>Array.isArray(value)?value.map(clone):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,clone(v)])):value;
  const py=value=>value===null?'None':typeof value==='boolean'?(value?'True':'False'):Array.isArray(value)?`[${value.map(py).join(', ')}]`:String(value);
  function capture(steps,code,text,frame){
    const matches=code.map((row,i)=>row.trim()===text?i+1:0).filter(Boolean);
    if(matches.length!==1)throw new Error(`Python line must be unique: ${text}`);
    steps.push(clone({...frame,line:matches[0]}));
  }
  function mount(config){
    const{id,modes,codes}=config,form=document.getElementById(`${id}-form`),selector=document.getElementById(`${id}-mode`),error=document.getElementById(`${id}-error`);
    class LessonPlayer extends window.DSAAnimator {render(){super.render();config.onRender?.(this,this.steps[this.index]);const row=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');if(row&&panel){const a=row.getBoundingClientRect(),b=panel.getBoundingClientRect();if(a.top<b.top+30||a.bottom>b.bottom-8)panel.scrollTop+=a.top-b.top-40;}}}
    const player=new LessonPlayer(document.getElementById(`${id}-player`)),inputs=[...form.querySelectorAll('input,textarea')];
    function fields(){form.querySelectorAll('[data-field]').forEach(holder=>{const show=modes[selector.value].fields.includes(holder.dataset.field);holder.hidden=!show;holder.querySelectorAll('input,textarea').forEach(input=>input.disabled=!show);});document.getElementById(`${id}-full-code`).textContent=codes[selector.value].join('\n');}
    function clear(){player.load([],codes[selector.value]);error.textContent='';inputs.forEach(input=>input.removeAttribute('aria-invalid'));}
    function build(event){event?.preventDefault();clear();const values=Object.fromEntries(inputs.map(input=>[input.dataset.input,input.value]));const read=(name,parse)=>{try{return parse(values[name]);}catch(failure){failure.field=name;throw failure;}};try{player.load(config.build(selector.value,values,read),codes[selector.value]);}catch(failure){error.textContent=failure.message;const input=inputs.find(input=>input.dataset.input===failure.field)||inputs.find(input=>!input.disabled);input?.setAttribute('aria-invalid','true');}}
    form.addEventListener('submit',build);inputs.forEach(input=>input.addEventListener('input',clear));selector.addEventListener('change',()=>{fields();clear();});
    config.samples.forEach((sample,i)=>document.getElementById(`${id}-sample-${i}`).addEventListener('click',()=>{selector.value=sample.mode;for(const[name,value]of Object.entries(sample.values))document.getElementById(`${id}-${name}`).value=value;fields();build();}));
    fields();build();renderSolutions(config);setupQuiz(config);
  }
  function renderSolutions({id,solutions,practice}) {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById(`${id}-solutions`).innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById(`${id}-practice`).innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz({id,quiz}) {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read(`dsa-${id}-quiz-v1`, []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById(`${id}-quiz`);
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`${id}-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById(`${id}-quiz-summary`).textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain the invariant!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="${id}-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="${id}-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById(`${id}-quiz-saved`).textContent = store.write(`dsa-${id}-quiz-v1`, answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById(`${id}-reset-quiz`).addEventListener('click', () => {
      answers = quiz.map(() => null); store.write(`dsa-${id}-quiz-v1`, answers); render();
      document.getElementById(`${id}-quiz-saved`).textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById(`${id}-quiz-saved`).textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  window.DSALesson={numbers,validateNumbers,integer,line,clone,py,capture,mount};
})();
