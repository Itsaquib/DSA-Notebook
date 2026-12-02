/* Node.js + Python 3: actual algorithms, counters, stable identities and 50 solved approaches. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),box={window:{},document:{readyState:'loading',addEventListener(){}}};
const names={'selection-sort':'SelectionSortLesson','insertion-sort':'InsertionSortLesson','merge-sort':'MergeSortLesson','quick-sort':'QuickSortLesson','heap-sort':'HeapSortLesson'};
for(const id of ['lesson-kit','sort-lab',...Object.keys(names)])vm.runInNewContext(fs.readFileSync(path.join(root,id+'.js'),'utf8'),box);
const lessons=Object.fromEntries(Object.entries(names).map(([id,ns])=>[id,box.window[ns]]));let checks=0;
function check(value,message){assert.ok(value,message);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
const arrays=[];function enumerate(a,depth){arrays.push(a);if(depth)for(const v of [-1,0,1])enumerate([...a,v],depth-1);}enumerate([],6);
let seed=421;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
for(let i=0;i<100;i++)arrays.push(Array.from({length:random(17)},()=>random(199)-99));
arrays.push(Array.from({length:16},(_,i)=>i),Array.from({length:16},(_,i)=>15-i),Array(16).fill(2));
const traces=[];
for(const[id,lesson]of Object.entries(lessons)){
 equal(lesson.solutions.map(s=>s.difficulty),['Easy','Easy','Medium','Medium','Hard']);check(lesson.practice.length===10&&lesson.quiz.length===5);
 check(lesson.practice.every((p,i)=>!i||['Easy','Medium','Hard'].indexOf(p[1])>=['Easy','Medium','Hard'].indexOf(lesson.practice[i-1][1])));
 for(const invalid of ['', '1,,2','100','1.5',Array(17).fill('1').join(',')])assert.throws(()=>lesson.parseNumbers(invalid));
 equal(lesson.parseNumbers('[]'),[]);assert.throws(()=>lesson.record('constructor',[]));assert.throws(()=>lesson.record('bad',[]));
 for(const mode of Object.keys(lesson.codes)){
  for(const invalid of [[100],[1.5],Array(17).fill(0),null])assert.throws(()=>lesson.record(mode,invalid));
  for(const values of arrays){
   const original=JSON.stringify(values),steps=lesson.record(mode,values),last=steps.at(-1),expected=[...values].sort((a,b)=>a-b),code=lesson.codes[mode];
   check(JSON.stringify(values)===original);equal(last.result,expected);check(last.finished&&last.depth===0);
   equal(last.values,last.ids.map(i=>values[i]));check(new Set(last.ids).size===values.length);
   const stable=id==='insertion-sort'||id==='merge-sort'||id==='selection-sort'&&mode==='stable';
   if(stable)equal(last.ids,values.map((_,i)=>i).sort((i,j)=>values[i]-values[j]||i-j));
   if(id==='selection-sort')check(last.comparisons===values.length*(values.length-1)/2);
   if(id==='insertion-sort'){
    const inv=values.reduce((total,v,i)=>total+values.slice(i+1).filter(w=>w<v).length,0);check(last.writes===inv+Math.max(0,values.length-1));check(last.swaps===0);
   }
   if(id==='merge-sort')check(last.writes===last.bufferWrites);
   if(id==='quick-sort'&&values.every(v=>v===values[0]))check(last.comparisons===(mode==='lomuto'?values.length*(values.length-1)/2:values.length>1?2*values.length:0));
   for(let i=0;i<steps.length;i++){
    const s=steps[i];check(s.line>=1&&s.line<=code.length&&code[s.line-1].trim());equal(s.values,s.ids.map(id=>values[id]));
    equal(s.lanes.at(-1).values,values);
    for(const lane of s.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(j=>Number.isInteger(j)&&j>=0&&j<lane.values.length));
    for(const j of s.lanes[0].done||[])check(s.values[j]===expected[j]);
    for(const k of ['comparisons','writes','bufferWrites','swaps','phases','depth','peakDepth'])check(Number.isInteger(s[k])&&s[k]>=0);
    if(i){check(s.array!==steps[i-1].array&&s.ids!==steps[i-1].ids&&s.lanes[0].values!==steps[i-1].lanes[0].values);for(const k of ['comparisons','writes','bufferWrites','swaps','phases','peakDepth'])check(s[k]>=steps[i-1][k]);}
   }
   const saved=JSON.stringify(steps[1]);steps[0].array.push(123);steps[0].ids.push(123);steps[0].lanes[0].values.push(123);check(JSON.stringify(steps[1])===saved);
   const final=Object.fromEntries(['result','ids','comparisons','writes','bufferWrites','swaps','phases','peakDepth'].map(k=>[k,last[k]]));traces.push({id,mode,values,final});
  }
 }
}
const payload={traces,lessons:Object.fromEntries(Object.entries(lessons).map(([id,l])=>[id,{codes:l.codes,solutions:l.solutions}]))};
const run=spawnSync('python3',[path.join(__dirname,'sorting-five-python.py')],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:3*1024*1024});process.stdout.write(run.stdout);process.stderr.write(run.stderr);assert.equal(run.status,0);
console.log(`${traces.length} sorting traces and ${checks} JavaScript invariants passed (10 algorithm modes).`);
