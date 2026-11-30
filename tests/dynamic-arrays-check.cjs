/* node tests/dynamic-arrays-check.cjs; Node + Python 3, no npm dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','dynamic-arrays.js'),'utf8'),sandbox);
const lesson=sandbox.window.DynamicArrayLesson;let checks=0;
function check(x){assert.ok(x);checks++;}
for(const bad of ['', '1,,2','100','-100','[1','1.5','NaN','1,',Array(13).fill(1).join(',')])assert.throws(()=>lesson.parseArray(bad));
for(const bad of ['', ';','clear','pop 1','append','insert 1','set 1 1 1','get 1.5',Array(21).fill('pop').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const [values,commands] of [[[],[['pop']]],[[],[['get',0]]],[[1],[['get',1]]],[[1],[['set',-1,5]]],[[1],[['remove',1]]],[[],[['insert',1,1]]],[[],[['append',100]]],[[],[['append',Infinity]]],[[],[['__proto__']]]])assert.throws(()=>lesson.record(values,commands));
assert.deepEqual(Array.from(lesson.parseArray('[]')),[]);
assert.equal(lesson.parseCommands('[]').length,0);
assert.deepEqual(JSON.parse(JSON.stringify(lesson.parseCommands('append -3\ninsert 0 1; get 1'))),[['append',-3],['insert',0,1],['get',1]]);
let seed=81;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const cases=[{values:[4,8,1,6],commands:lesson.parseCommands('append 9; insert 1 7; get 2; set 0 -3; remove 1; pop')},
 {values:[1,2,3,4,5,6,7,8],commands:Array.from({length:8},()=>['pop'])}];
for(let n=0;n<=12;n++)cases.push({values:Array.from({length:n},(_,i)=>i-6),commands:[]});
for(let run=0;run<250;run++){
 const values=Array.from({length:random(13)},()=>random(199)-99),commands=[];let size=values.length;
 for(let k=0;k<20;k++){
  const allowed=size===0?['append','insert']:size===16?['get','set','remove','pop']:['append','insert','get','set','remove','pop'];
  const name=allowed[random(allowed.length)],value=random(199)-99;
  if(name==='append'){commands.push([name,value]);size++;}
  if(name==='insert'){commands.push([name,random(size+1),value]);size++;}
  if(name==='get')commands.push([name,random(size)]);
  if(name==='set')commands.push([name,random(size),value]);
  if(name==='remove'){commands.push([name,random(size)]);size--;}
  if(name==='pop'){commands.push([name]);size--;}
 }
 cases.push({values,commands});
}
const full=lesson.record([],Array.from({length:16},(_,i)=>['append',i]));
assert.throws(()=>lesson.record([],Array.from({length:17},()=>['append',1])));
cases.push({values:[],commands:Array.from({length:16},(_,i)=>['append',i])});
const traces=cases.map(({values,commands})=>{
 const original=JSON.stringify([values,commands]),steps=lesson.record(values,commands);
 check(JSON.stringify([values,commands])===original);
 let copies=0,shifts=0,writes=0;const mutationLines=[];
 for(const step of steps){
  check(step.line>=1 && step.line<=lesson.code.length);
  check(step.capacity===step.buffer.length && step.size>=0 && step.size<=step.capacity);
  if(step.boundary){
   check(step.buffer.slice(step.size).every(x=>x===null));
   check(step.capacity>=1 && (step.capacity & (step.capacity-1))===0);
   check(step.size===0?step.capacity===1:step.capacity<4*step.size);
  }
  for(const lane of step.lanes)for(const state of ['checking','changing','done'])check((lane[state]||[]).every(i=>i>=0 && i<lane.values.length));
  if(step.copies>copies||step.shifts>shifts||step.writes>writes)mutationLines.push(step.line);
  copies=step.copies;shifts=step.shifts;writes=step.writes;
 }
 const last=steps.at(-1);
 const before=JSON.stringify(steps[1]);steps[0].buffer.push(999);steps[0].lanes[0].values.push(999);steps[0].outputs.push(999);check(JSON.stringify(steps[1])===before);
 return {values,commands,buffer:last.buffer,size:last.size,outputs:last.outputs,copies:last.copies,shifts:last.shifts,writes:last.writes,initialized:last.initialized,peak:last.peak,mutationLines};
});
const payload={traces,code:lesson.code.join('\n'),solutions:lesson.solutions};
const python=spawnSync('python3',[path.join(__dirname,'dynamic-arrays-python.py')],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:4*1024*1024});
process.stdout.write(python.stdout);process.stderr.write(python.stderr);assert.equal(python.status,0);
console.log(`${traces.length} traces, ${checks} JavaScript invariants, and parser/validation checks passed.`);
