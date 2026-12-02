/* node tests/queues-check.cjs; Node.js + Python 3, no production dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','queues.js'),'utf8'),sandbox);
const lesson=sandbox.window.QueueLesson;let checks=0;function check(x){assert.ok(x);checks++;}
for(const bad of ['', '1,,2','100','[1','1.5',Array(9).fill('1').join(',')])assert.throws(()=>lesson.parseNumbers(bad));
for(const bad of ['', ';','push 1','enqueue','front 1','enqueue NaN',Array(21).fill('dequeue').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const bad of ['', '-1','10001','1.5'])assert.throws(()=>lesson.parseWindow(bad));
for(const bad of [[1,1],[2,1],[-1],[100001]])assert.throws(()=>lesson.recordRecent(bad,3000));
for(const bad of [[-1],[10],Array(7).fill(1),[9,9,9,9]])assert.throws(()=>lesson.recordRound(bad));
assert.throws(()=>lesson.recordCommands('bad',[],[]));assert.throws(()=>lesson.recordCommands('list',[],Array.from({length:11},()=>['enqueue',1])));assert.throws(()=>lesson.recordCommands('deque',[],[['enqueue',100]]));
let seed=19;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function checkSteps(steps,code){for(const step of steps){check(step.line>=1&&step.line<=code.length);for(const lane of step.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(i=>i>=0&&i<lane.values.length));}if(steps.length>1){const before=JSON.stringify(steps[1]);steps[0].lanes[0].values.push('mutation');check(JSON.stringify(steps[1])===before);}}
const commandCases=[];
for(const kind of ['list','deque','linked']){
 for(let n=0;n<=8;n++)commandCases.push({kind,values:Array.from({length:n},(_,i)=>i%3),commands:[['front'],['size'],['empty'],...Array.from({length:n+1},()=>['dequeue']),['empty'],['enqueue',0],['front'],['dequeue']]});
 for(let run=0;run<100;run++){
  const values=Array.from({length:random(9)},()=>random(7)-3),commands=[];let size=values.length;
  for(let i=0;i<20;i++){const names=size===10?['dequeue','front','size','empty']:['enqueue','dequeue','front','size','empty'],name=names[random(names.length)];commands.push(name==='enqueue'?[name,random(199)-99]:[name]);if(name==='enqueue')size++;if(name==='dequeue'&&size)size--;}
  commandCases.push({kind,values,commands});
 }
}
const commands=commandCases.map(test=>{const before=JSON.stringify(test),steps=lesson.recordCommands(test.kind,test.values,test.commands);check(JSON.stringify(test)===before);checkSteps(steps,lesson.codes[test.kind]);
 for(const step of steps)if(step.boundary&&test.kind==='linked'){
  const map=new Map(step.nodes.map(n=>[n.id,n])),ids=[];let at=step.head;while(at){check(!ids.includes(at));ids.push(at);at=map.get(at).next;}
  check(step.count===ids.length&&ids.length===step.values.length);check(step.tail===(ids.at(-1)||null));check(ids.length===step.nodes.filter(n=>n.alive).length);check(JSON.stringify(ids.map(id=>map.get(id).value))===JSON.stringify(step.values));for(const n of step.nodes.filter(n=>!n.alive))check(n.next===null);
 }
 const errorIndex=steps.findIndex(s=>s.outputs.some(v=>v&&typeof v==='object')&&s!==steps.at(-1));if(errorIndex>=0){const saved=JSON.stringify(steps[errorIndex+1]);steps[errorIndex].outputs.find(v=>v&&typeof v==='object').error='changed';check(JSON.stringify(steps[errorIndex+1])===saved);}
 return {...test,final:steps.at(-1)};
});
const recentCases=[{times:[],window:0},{times:[0,3000,3001,6001],window:3000},{times:[1,100,3001,3002],window:3000},{times:[1,2,100000],window:0}];
for(let run=0;run<160;run++){let t=random(10);const times=Array.from({length:random(17)},()=>{t+=random(5000)+1;return t;});recentCases.push({times,window:random(10001)});}
const recent=recentCases.map(test=>{const steps=lesson.recordRecent(test.times,test.window);checkSteps(steps,lesson.codes.recent);check(steps.at(-1).finished);return {...test,final:steps.at(-1)};});
const workCases=[];function enumerate(prefix,depth){workCases.push(prefix);if(depth)for(let v=0;v<4;v++)enumerate([...prefix,v],depth-1);}enumerate([],4);
for(let run=0;run<100;run++){const work=Array.from({length:random(7)},()=>random(10));if(work.reduce((a,b)=>a+b,0)<=30)workCases.push(work);}
const round=workCases.map(work=>{const before=JSON.stringify(work),steps=lesson.recordRound(work);check(JSON.stringify(work)===before);checkSteps(steps,lesson.codes.round);check(steps.at(-1).finished);return {work,final:steps.at(-1)};});
const result=spawnSync('python3',[path.join(__dirname,'queues-python.py')],{input:JSON.stringify({commands,recent,round,codes:lesson.codes,solutions:lesson.solutions}),encoding:'utf8',maxBuffer:4*1024*1024});process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${commands.length} FIFO command traces, ${recent.length} recent-window traces, ${round.length} service-turn traces, ${checks} JavaScript invariants, and invalid-input checks passed.`);
