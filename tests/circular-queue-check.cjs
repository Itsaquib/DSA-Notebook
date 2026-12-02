/* node tests/circular-queue-check.cjs; only Node.js and Python 3 required. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','circular-queue.js'),'utf8'),sandbox);
const lesson=sandbox.window.CircularQueueLesson;let checks=0;
function check(value){assert.ok(value);checks++;}
const plain=value=>JSON.parse(JSON.stringify(value));
const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
for(const bad of ['', '0','9','-1','1.5','Infinity'])assert.throws(()=>lesson.parseCapacity(bad));
for(const bad of ['', '1,,2','100','[1','1.5','1,',Array(9).fill('1').join(',')])assert.throws(()=>lesson.parseNumbers(bad));
for(const bad of ['', ';','push 1','enqueue','front 1','enqueue 100','enqueue NaN',Array(21).fill('full').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const cap of [0,9,-1,1.5,true,NaN])assert.throws(()=>lesson.recordCommands(cap,[],[]));
assert.throws(()=>lesson.recordCommands(1,[1,2],[]));assert.throws(()=>lesson.recordCommands(3,[],[['constructor']]));
assert.throws(()=>lesson.recordCommands(3,[],[['enqueue',false]]));assert.throws(()=>lesson.recordLatest(3,Array(21).fill(1)));
equal(lesson.parseNumbers('[]'),[]);equal(lesson.parseCommands('[]'),[]);equal(lesson.parseNumbers('[-1, 0, 1]'),[-1,0,1]);
function inspect(steps,code){
 for(let i=0;i<steps.length;i++){
  const s=steps[i],live=new Set(Array.from({length:s.count},(_,j)=>(s.head+j)%s.capacity));
  check(s.line>=1&&s.line<=code.length&&code[s.line-1].trim().length>0);
  check(s.head>=0&&s.head<s.capacity&&s.count>=0&&s.count<=s.capacity);
  check(s.rear===(s.head+s.count)%s.capacity&&s.data.length===s.capacity);
  equal(s.values,Array.from({length:s.count},(_,j)=>s.data[(s.head+j)%s.capacity]));
  check(s.data.every((v,j)=>live.has(j)?Number.isInteger(v):v===null));
  check(s.writes===s.enqueues+s.dequeues&&s.count===s.enqueues-s.dequeues);
  check(s.head===s.dequeues%s.capacity&&s.rear===s.enqueues%s.capacity);
  check(s.headWraps===Math.floor(s.dequeues/s.capacity)&&s.rearWraps===Math.floor(s.enqueues/s.capacity));
  check(s.peak>=s.count&&s.peak<=s.capacity);
  for(const lane of s.lanes)for(const state of ['checking','changing','done'])check((lane[state]||[]).every(j=>j>=0&&j<lane.values.length));
  if(i){check(s.data!==steps[i-1].data&&s.values!==steps[i-1].values&&s.outputs!==steps[i-1].outputs);for(const key of ['enqueues','dequeues','fronts','backs','writes','headWraps','rearWraps','overflows','underflows','peak'])check(s[key]>=steps[i-1][key]);}
 }
 const saved=JSON.stringify(steps[1]);steps[0].data[0]='changed';steps[0].lanes[0].values.push('changed');steps[0].values.push('changed');
 check(JSON.stringify(steps[1])===saved);
 const at=steps.findIndex((s,i)=>i<steps.length-1&&s.outputs.some(v=>v&&typeof v==='object'));
 if(at>=0){const after=JSON.stringify(steps[at+1]);steps[at].outputs.find(v=>v&&typeof v==='object').error='changed';check(JSON.stringify(steps[at+1])===after);}
}
let seed=43;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const commandCases=[],alphabet=[['enqueue',0],['enqueue',-1],['dequeue'],['front']];
function enumerate(prefix,depth,callback,choices){callback(prefix);if(depth)for(const choice of choices)enumerate([...prefix,choice],depth-1,callback,choices);}
for(let capacity=1;capacity<=3;capacity++)enumerate([],4,commands=>commandCases.push({capacity,values:[],commands}),alphabet);
for(let capacity=1;capacity<=8;capacity++){
 commandCases.push({capacity,values:Array.from({length:capacity},(_,i)=>i),commands:[['full'],['enqueue',9],['front'],['back'],...Array.from({length:capacity+1},()=>['dequeue']),['empty'],['back'],['enqueue',0],['front'],['size']]});
 // Keep each case within the lab's 20-command limit even at capacity 8.
 for(let run=0;run<40;run++){
  const values=Array.from({length:random(capacity+1)},()=>random(7)-3),commands=[];
  for(let i=0;i<20;i++){const name=['enqueue','dequeue','front','back','size','empty','full'][random(7)];commands.push(name==='enqueue'?[name,random(199)-99]:[name]);}
  commandCases.push({capacity,values,commands});
 }
}
const commands=commandCases.map(test=>{
 const unchanged=JSON.stringify(test),steps=lesson.recordCommands(test.capacity,test.values,test.commands),final=plain(steps.at(-1));
 check(JSON.stringify(test)===unchanged);check(final.finished);inspect(steps,lesson.codes.commands);
 return {...test,final};
});
const latestCases=[];
for(let capacity=1;capacity<=5;capacity++)enumerate([],4,values=>latestCases.push({capacity,values}),[-1,0,1]);
for(let capacity=1;capacity<=8;capacity++){
 latestCases.push({capacity,values:[]},{capacity,values:Array.from({length:20},(_,i)=>i%3)});
 for(let run=0;run<15;run++)latestCases.push({capacity,values:Array.from({length:random(21)},()=>random(199)-99)});
}
const latest=latestCases.map(test=>{
 const unchanged=JSON.stringify(test),steps=lesson.recordLatest(test.capacity,test.values),final=plain(steps.at(-1));
 check(JSON.stringify(test)===unchanged);check(final.finished);inspect(steps,lesson.codes.latest);
 equal(final.result,[test.values.slice(-test.capacity),test.values.slice(0,Math.max(0,test.values.length-test.capacity))]);
 return {...test,final};
});
const result=spawnSync('python3',[path.join(__dirname,'circular-queue-python.py')],{input:JSON.stringify({codes:lesson.codes,commands,latest,solutions:lesson.solutions}),encoding:'utf8',maxBuffer:4*1024*1024});
process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${commands.length} bounded FIFO traces, ${latest.length} recent-sample traces, ${checks} JavaScript invariants, and invalid-input checks passed.`);
