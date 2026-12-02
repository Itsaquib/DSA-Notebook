/* node tests/deque-check.cjs; Node.js and Python 3, no production dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const box={window:{},document:{readyState:'loading',addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','deque.js'),'utf8'),box);
const lesson=box.window.DequeLesson,plain=x=>JSON.parse(JSON.stringify(x));let checks=0;
function check(x){assert.ok(x);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
for(const bad of ['', '0','9','-1','1.5','Infinity'])assert.throws(()=>lesson.parseCapacity(bad));
for(const bad of ['', '1,,2','100','[1','1.5',Array(9).fill('1').join(',')])assert.throws(()=>lesson.parseNumbers(bad));
for(const bad of ['', ';','push 1','append','front 1','appendleft 100','pop 0','append NaN',Array(21).fill('full').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const cap of [0,9,-1,1.5,true,NaN])assert.throws(()=>lesson.recordCommands('ring',[],[],cap));
assert.throws(()=>lesson.recordCommands('ring',[1,2],[],1));assert.throws(()=>lesson.recordCommands('bad',[],[]));assert.throws(()=>lesson.recordCommands('standard',[],[['constructor']]));
assert.throws(()=>lesson.recordCommands('standard',[],Array.from({length:11},()=>['append',1])));assert.throws(()=>lesson.recordPalindrome(Array(17).fill(0)));assert.throws(()=>lesson.recordPalindrome([false]));
equal(lesson.parseNumbers('[-1, 0, 1]'),[-1,0,1]);equal(lesson.parseNumbers('[]'),[]);equal(lesson.parseCommands('[]'),[]);
function inspect(steps,code,kind){
 for(let i=0;i<steps.length;i++){
  const s=steps[i];check(s.line>0&&s.line<=code.length&&code[s.line-1].trim().length>0);
  for(const lane of s.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(j=>j>=0&&j<lane.values.length));
  if(kind!=='palindrome'){
   check(s.count===s.appends+s.appendlefts-s.pops-s.poplefts&&s.count===s.values.length);check(s.peak>=s.count);
   if(kind==='ring'){
    const mod=n=>((n%s.capacity)+s.capacity)%s.capacity;
    check(s.data.length===s.capacity&&s.head>=0&&s.head<s.capacity&&s.count>=0&&s.count<=s.capacity);
    check(s.head===mod(s.poplefts-s.appendlefts)&&s.rear===mod(s.appends-s.pops));
    check(s.writes===s.appends+s.appendlefts+s.pops+s.poplefts&&s.peak<=s.capacity);
    const live=new Set(Array.from({length:s.count},(_,j)=>(s.head+j)%s.capacity));
    check(s.data.every((v,j)=>live.has(j)?Number.isInteger(v):v===null));
    equal(s.values,Array.from({length:s.count},(_,j)=>s.data[(s.head+j)%s.capacity]));
   }else{check(s.data.length===0&&s.head===null&&s.rear===null&&s.capacity===null&&s.writes===0&&s.count<=10);}
   if(i)for(const key of ['appends','appendlefts','pops','poplefts','fronts','backs','underflows','overflows','writes','peak'])check(s[key]>=steps[i-1][key]);
  }else{check(s.leftPops>=s.rightPops&&s.leftPops-s.rightPops<=1);check(s.values.length===s.peak-s.leftPops-s.rightPops);check(s.comparisons<=s.rightPops);}
  if(i)check(s.values!==steps[i-1].values&&s.lanes[0].values!==steps[i-1].lanes[0].values);
 }
 const saved=JSON.stringify(steps[1]);steps[0].values.push('changed');steps[0].lanes[0].values.push('changed');if(steps[0].data)steps[0].data[0]='changed';if(steps[0].pair)steps[0].pair.push('changed');check(JSON.stringify(steps[1])===saved);
 if(kind!=='palindrome'){
  const at=steps.findIndex((s,i)=>i<steps.length-1&&s.outputs.some(v=>v&&typeof v==='object'));
  if(at>=0){const after=JSON.stringify(steps[at+1]);steps[at].outputs.find(v=>v&&typeof v==='object').error='changed';check(JSON.stringify(steps[at+1])===after);}
 }
}
let seed=71;function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function enumerate(prefix,depth,choices,callback){callback(prefix);if(depth)for(const choice of choices)enumerate([...prefix,choice],depth-1,choices,callback);}
const commandCases=[],choices=[['append',0],['appendleft',-1],['pop'],['popleft']];
for(const [kind,capacity] of [['standard',4],['ring',1],['ring',2],['ring',3]])enumerate([],4,choices,commands=>commandCases.push({kind,capacity,values:[],commands}));
for(let capacity=1;capacity<=8;capacity++){
 commandCases.push({kind:'ring',capacity,values:Array.from({length:capacity},(_,i)=>i),commands:[['append',9],['appendleft',0],['front'],['back'],['full'],['pop'],['popleft'],['appendleft',-1],['size'],['empty']]});
 for(let run=0;run<20;run++)addRandom('ring',capacity);
}
for(let run=0;run<120;run++)addRandom('standard',4);
function addRandom(kind,capacity){
 const values=Array.from({length:random((kind==='ring'?capacity:8)+1)},()=>random(7)-3),commands=[];let size=values.length;
 for(let i=0;i<20;i++){
  const names=kind==='standard'&&size===10?['pop','popleft','front','back','size','empty','full']:['append','appendleft','pop','popleft','front','back','size','empty','full'];const name=names[random(names.length)];
  commands.push(name==='append'||name==='appendleft'?[name,random(199)-99]:[name]);
  if(name==='append'||name==='appendleft'){if(kind==='standard'||size<capacity)size++;}else if((name==='pop'||name==='popleft')&&size)size--;
 }commandCases.push({kind,capacity,values,commands});
}
const commands=commandCases.map(test=>{const before=JSON.stringify(test),steps=lesson.recordCommands(test.kind,test.values,test.commands,test.capacity),final=plain(steps.at(-1));check(JSON.stringify(test)===before);check(final.finished);inspect(steps,lesson.codes[test.kind],test.kind);return {...test,final};});
const palindromes=[];enumerate([],7,[-1,0,1],values=>palindromes.push(values));
palindromes.push(Array(16).fill(0),[1,2,3,2,1],[1,2,2,1],[1,2,3]);
for(let run=0;run<120;run++)palindromes.push(Array.from({length:random(17)},()=>random(5)-2));
const palindrome=palindromes.map(values=>{const before=JSON.stringify(values),steps=lesson.recordPalindrome(values),final=plain(steps.at(-1));check(JSON.stringify(values)===before);check(final.finished);equal(final.result,JSON.stringify(values)===JSON.stringify([...values].reverse()));inspect(steps,lesson.codes.palindrome,'palindrome');return {values,final};});
const result=spawnSync('python3',[path.join(__dirname,'deque-python.py')],{input:JSON.stringify({codes:lesson.codes,solutions:lesson.solutions,commands,palindrome}),encoding:'utf8',maxBuffer:4*1024*1024});
process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${commands.length} endpoint traces, ${palindrome.length} palindrome traces, ${checks} JavaScript invariants, and invalid-input checks passed.`);
