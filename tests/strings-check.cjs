/* node tests/strings-check.cjs; Node.js + Python 3, no npm dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','strings.js'),'utf8'),sandbox);
const lesson=sandbox.window.StringLesson;let checks=0;function check(x){assert.ok(x);checks++;}
for(const bad of ['','1.2','1e1','51','-51','NaN'])assert.throws(()=>lesson.parseInteger(bad));
for(const bad of ['a'.repeat(25),'\uD800','\uDC00'])assert.throws(()=>lesson.parseText(bad));
assert.throws(()=>lesson.record('read','',{index:0}));
assert.throws(()=>lesson.record('read','abc',{index:3}));
assert.throws(()=>lesson.record('replace','abc',{index:0,replacement:''}));
assert.throws(()=>lesson.record('replace','abc',{index:0,replacement:'ab'}));
assert.throws(()=>lesson.record('slice','abc',{step:0}));
assert.throws(()=>lesson.record('search','abc',{pattern:'x'.repeat(13)}));
assert.equal(lesson.parseText('a😊b').length,3);assert.equal(lesson.parseInteger('',true),null);
assert.equal(lesson.displayChar(' '),'␠');assert.equal(lesson.displayChar('\u200d'),'U+200D');
let seed=37;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const texts=['','a','abba','hello','a😊b😊','e\u0301','é','👩‍💻','  a ','<&>"','\t\n','a'.repeat(24)];
for(let i=0;i<30;i++){const alphabet=['a','b','😊','é','\u0301',' '];texts.push(Array.from({length:random(13)},()=>alphabet[random(alphabet.length)]).join(''));}
const cases=[];
for(const text of texts){
 const n=Array.from(text).length;
 cases.push({name:'palindrome',text,options:{}});
 if(n)for(const index of [0,-1,n-1,-n]){
  cases.push({name:'read',text,options:{index}});
  cases.push({name:'replace',text,options:{index,replacement:'😊'}});
 }
 for(const pattern of ['', 'a','😊','aa','e\u0301','nomatch'])cases.push({name:'search',text,options:{pattern}});
 for(const [start,stop,step] of [[null,null,null],[null,null,-1],[null,-1,-1],[-1,null,-1],[50,-50,-2],[-50,50,2],[2,1,1],[0,0,1]])cases.push({name:'slice',text,options:{start,stop,step}});
 for(let i=0;i<8;i++){
  const bounds=[null,-50,-n-1,-1,0,1,n,50],steps=[null,-3,-1,1,2,3];
  cases.push({name:'slice',text,options:{start:bounds[random(bounds.length)],stop:bounds[random(bounds.length)],step:steps[random(steps.length)]}});
 }
}
const traces=cases.map(test=>{
 const steps=lesson.record(test.name,test.text,test.options),last=steps.at(-1);check(last.finished);
 for(const step of steps){
  check(step.line>=1&&step.line<=lesson.algorithms[test.name].code.length);
  check(step.array.join('')===test.text);
  for(const lane of step.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(i=>i>=0&&i<lane.values.length));
 }
 if(steps.length>1){const before=JSON.stringify(steps[1]);steps[0].array.push('mutated');steps[0].lanes[0].values.push('mutated');check(JSON.stringify(steps[1])===before);}
 return {...test,result:last.result,copied:last.copied,comparisons:last.comparisons,writes:last.writes};
});
// Broad normalization coverage, including the special difference between None and -1.
const slices=[];
for(let n=0;n<=24;n++)for(let repeat=0;repeat<30;repeat++){
 const bounds=[null,-50,-n-1,-1,0,1,n,50],steps=[null,-5,-2,-1,1,2,5];
 const start=bounds[random(bounds.length)],stop=bounds[random(bounds.length)],step=steps[random(steps.length)];
 slices.push({n,start,stop,step,indexes:Array.from(lesson.sliceIndexes(n,start,stop,step))});
}
const payload={traces,slices,algorithms:Object.fromEntries(Object.entries(lesson.algorithms).map(([k,v])=>[k,v.code.join('\n')])),solutions:lesson.solutions};
const python=spawnSync('python3',[path.join(__dirname,'strings-python.py')],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:4*1024*1024});
process.stdout.write(python.stdout);process.stderr.write(python.stderr);assert.equal(python.status,0);
console.log(`${traces.length} traces, ${slices.length} slice-normalization cases, ${checks} JavaScript invariants, and validation checks passed.`);
