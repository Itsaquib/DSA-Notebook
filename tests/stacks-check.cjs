/* node tests/stacks-check.cjs; Node.js + Python 3, no npm dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','stacks.js'),'utf8'),sandbox);
const lesson=sandbox.window.StackLesson;let checks=0;function check(x){assert.ok(x);checks++;}
for(const bad of ['', '1,,2','100','[1','1.5',Array(9).fill('1').join(',')])assert.throws(()=>lesson.parseValues(bad));
for(const bad of ['', ';','top','push','peek 1','push NaN',Array(21).fill('pop').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const bad of ['a','( )','('.repeat(25)])assert.throws(()=>lesson.recordBrackets(bad));
for(const bad of [[],['+'],['1','2'],['1','0','/'],['x'],Array(21).fill('1')])assert.throws(()=>lesson.recordRPN(bad));
assert.throws(()=>lesson.recordCommands('list',[],Array.from({length:11},()=>['push',1])));
assert.throws(()=>lesson.recordCommands('linked',[],[['push',100]]));
assert.throws(()=>lesson.recordCommands('bad',[],[]));
let seed=91;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const commandCases=[];
for(const kind of ['list','linked']){
 for(let n=0;n<=8;n++)commandCases.push({kind,values:Array.from({length:n},(_,i)=>i%3),commands:[['peek'],['size'],['empty'],...Array.from({length:n+1},()=>['pop']),['empty']]});
 for(let run=0;run<150;run++){
  const values=Array.from({length:random(9)},()=>random(7)-3),commands=[];let size=values.length;
  for(let i=0;i<20;i++){const names=size===10?['pop','peek','size','empty']:['push','pop','peek','size','empty'],name=names[random(names.length)];commands.push(name==='push'?[name,random(199)-99]:[name]);if(name==='push')size++;if(name==='pop'&&size)size--;}
  commandCases.push({kind,values,commands});
 }
}
function checkSteps(steps,code){for(const step of steps){check(step.line>=1&&step.line<=code.length);for(const lane of step.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(i=>i>=0&&i<lane.values.length));}
 if(steps.length>1){const before=JSON.stringify(steps[1]);steps[0].lanes[0].values.push('mutation');check(JSON.stringify(steps[1])===before);}}
const commands=commandCases.map(test=>{
 const original=JSON.stringify(test),steps=lesson.recordCommands(test.kind,test.values,test.commands);check(JSON.stringify(test)===original);checkSteps(steps,lesson.codes[test.kind]);
 for(const step of steps)if(step.boundary&&test.kind==='linked'){
  check(step.count===step.values.length);const map=new Map(step.nodes.map(n=>[n.id,n])),ids=[];let at=step.top;
  while(at){check(!ids.includes(at));ids.push(at);at=map.get(at).next;}
  check(ids.length===step.count&&step.nodes.filter(n=>n.alive).length===step.count);
  check(JSON.stringify(ids.map(id=>map.get(id).value).reverse())===JSON.stringify(step.values));
  for(const node of step.nodes.filter(n=>!n.alive))check(node.next===null);
 }
 const index=steps.findIndex(s=>s.outputs.some(v=>v&&typeof v==='object')&&s!==steps.at(-1));
 if(index>=0){const before=JSON.stringify(steps[index+1]);steps[index].outputs.find(v=>v&&typeof v==='object').error='changed';check(JSON.stringify(steps[index+1])===before);}
 const last=steps.at(-1);return {...test,final:last};
});
const texts=['('.repeat(12)+')'.repeat(12),'('.repeat(24),')'.repeat(24),'()[]{}'.repeat(4),'([)]','{[()]}'];
function enumerate(prefix,remaining){texts.push(prefix);if(remaining)for(const c of '()[]{}')enumerate(prefix+c,remaining-1);}
enumerate('',4);
const brackets=texts.map(text=>{const steps=lesson.recordBrackets(text);checkSteps(steps,lesson.codes.brackets);const last=steps.at(-1);check(last.finished);return {text,final:last};});
const tokenCases=[['0'],['999'],['2','3','4','*','+'],['4','13','5','/','+'],[...Array(10).fill('999'),...Array(9).fill('*')]];
for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(const op of ['+','-','*','/'])if(op!=='/'||b!==0)tokenCases.push([String(a),String(b),op]);
function expression(depth){if(!depth||random(3)===0)return [String(random(199)-99)];return [...expression(depth-1),...expression(depth-1),['+','-','*','/'][random(4)]];}
for(let i=0;i<200;i++){const tokens=expression(3);try{lesson.recordRPN(tokens);tokenCases.push(tokens);}catch(e){if(!e.message.includes('division by zero'))throw e;}}
const rpn=tokenCases.map(tokens=>{const steps=lesson.recordRPN(tokens);checkSteps(steps,lesson.codes.rpn);const last=steps.at(-1);check(last.finished);return {tokens,final:last};});
const python=spawnSync('python3',[path.join(__dirname,'stacks-python.py')],{input:JSON.stringify({commands,brackets,rpn,codes:lesson.codes,solutions:lesson.solutions}),encoding:'utf8',maxBuffer:4*1024*1024});
process.stdout.write(python.stdout);process.stderr.write(python.stderr);assert.equal(python.status,0);
console.log(`${commands.length} command traces, ${brackets.length} bracket traces, ${rpn.length} postfix traces, ${checks} JavaScript invariants, and invalid-input checks passed.`);
