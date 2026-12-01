/* node tests/linked-lists-check.cjs; only Node.js and Python 3 required. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','linked-lists.js'),'utf8'),sandbox);
const lesson=sandbox.window.LinkedListLesson;let checks=0;function check(x){assert.ok(x);checks++;}
for(const bad of ['', '1,,2','100','[1','1.5',Array(9).fill(1).join(',')])assert.throws(()=>lesson.parseValues(bad));
for(const bad of ['', ';','pop','walk 1','append','insert 1','find NaN',Array(17).fill('walk').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const [kind,values,commands] of [['bad',[],[]],['singly',[],[['remove',0]]],['singly',[],[['backward']]],['circular',[1],[['remove',-1]]],['doubly',[1],[['insert',2,1]]],['singly',[],[['append',100]]],['singly',[],Array.from({length:11},()=>['append',1])]])assert.throws(()=>lesson.record(kind,values,commands));
assert.deepEqual(Array.from(lesson.parseValues('[]')),[]);
let seed=13;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const cases=[];
for(const kind of ['singly','doubly','circular']){
 for(let n=0;n<=8;n++)cases.push({kind,values:Array.from({length:n},(_,i)=>i%3),commands:[['reverse'],['walk'],['reverse'],['walk']]});
 for(let repeat=0;repeat<120;repeat++){
  const values=Array.from({length:random(9)},()=>random(7)-3),commands=[];let size=values.length;
  for(let i=0;i<16;i++){
   let choices=['walk','find','reverse'];if(size<10)choices.push('append','prepend','insert');if(size)choices.push('remove');if(kind==='doubly')choices.push('backward');
   const name=choices[random(choices.length)],value=random(199)-99;
   if(name==='append'||name==='prepend'){commands.push([name,value]);size++;}
   else if(name==='insert'){commands.push([name,random(size+1),value]);size++;}
   else if(name==='remove'){commands.push([name,random(size)]);size--;}
   else if(name==='find')commands.push([name,value]);else commands.push([name]);
  }
  cases.push({kind,values,commands});
 }
}
cases.push({kind:'circular',values:[5],commands:lesson.parseCommands('walk; prepend 2; append 9; reverse; walk; remove 0; remove 1; remove 0; walk')});
cases.push({kind:'doubly',values:[4,8,1],commands:lesson.parseCommands('insert 1 7; backward; remove 3; reverse; walk; backward')});
const traces=cases.map(test=>{
 const original=JSON.stringify(test),steps=lesson.record(test.kind,test.values,test.commands);check(JSON.stringify(test)===original);
 let links=0,advances=0;const linkLines=[],advanceLines=[];
 for(const step of steps){
  check(step.line>=1&&step.line<=lesson.codes[test.kind].length);
  const map=new Map(step.nodes.map(n=>[n.id,n]));
  for(const node of step.nodes){check(node.next===null||map.has(node.next));if(test.kind==='doubly')check(node.prev===null||map.has(node.prev));}
  if(step.links>links)linkLines.push(step.line);if(step.advances>advances)advanceLines.push(step.line);links=step.links;advances=step.advances;
  if(step.boundary){
   const ids=[];let at=step.head;
   for(let i=0;i<step.size;i++){check(at!==null&&!ids.includes(at));ids.push(at);at=map.get(at).next;}
   check(at===(test.kind==='circular'&&step.size?step.head:null));
   check(step.tail===(ids.at(-1)||null));check(ids.length===step.nodes.filter(n=>n.alive).length);
   if(test.kind==='doubly')for(let i=0;i<ids.length;i++)check(map.get(ids[i]).prev===(ids[i-1]||null));
   for(const node of step.nodes.filter(n=>!n.alive)){check(node.next===null);if(test.kind==='doubly')check(node.prev===null);}
  }
 }
 const last=steps.at(-1);
 // Deep snapshots, including completed traversal arrays, must not alias adjacent steps.
 const example=steps.findIndex(s=>s.nodes.length&&s!==last);
 if(example>=0){const before=JSON.stringify(steps[example+1]);steps[example].nodes[0].next='mutated';check(JSON.stringify(steps[example+1])===before);}
 const output=steps.findIndex(s=>s.outputs.some(Array.isArray)&&s!==last);
 if(output>=0){const before=JSON.stringify(steps[output+1]);steps[output].outputs.find(Array.isArray).push(999);check(JSON.stringify(steps[output+1])===before);}
 return {...test,head:last.head,tail:last.tail,size:last.size,nodes:last.nodes,outputs:last.outputs,links:last.links,advances:last.advances,allocated:last.allocated,linkLines,advanceLines};
});
const result=spawnSync('python3',[path.join(__dirname,'linked-lists-python.py')],{input:JSON.stringify({traces,codes:lesson.codes,solutions:lesson.solutions}),encoding:'utf8',maxBuffer:4*1024*1024});
process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${traces.length} node/link traces, ${checks} JavaScript invariants, and parser/state rejection checks passed.`);
