/* Node.js + Python 3: exact dict semantics, independent order/presence oracles and snapshots. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');const box={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','maps.js'),'utf8'),box);const lesson=box.window.MapLesson,plain=x=>JSON.parse(JSON.stringify(x));let checks=0;
function check(value){assert.ok(value);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
for(const bad of ['', 'pear','pear:','pear:100','pear:none','1:0','abcdefghijklmn:0','a:1,',Array(9).fill('a:0').join(',')])assert.throws(()=>lesson.parsePairs(bad));
for(const bad of ['', ';','push a','set a','set a 100','get','get a false','size a',Array(21).fill('size').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const bad of ['', 'a,,b','123','abcdefghijklmn',Array(21).fill('a').join(' ')])assert.throws(()=>lesson.parseTokens(bad));
for(const bad of ['false','1.5','100','undefined'])assert.throws(()=>lesson.parseValue(bad));
assert.throws(()=>lesson.recordCommands([['a',false]],[]));assert.throws(()=>lesson.recordCommands([], [['constructor']]));assert.throws(()=>lesson.recordCommands([],Array.from({length:11},(_,i)=>['set','k'+i,0])));assert.throws(()=>lesson.recordFrequency(Array.from({length:11},(_,i)=>'k'+i)));
equal(lesson.parsePairs('[]'),[]);equal(lesson.parsePairs('__proto__:None, constructor:0, None:-1'),[['__proto__',null],['constructor',0],['None',-1]]);equal(lesson.parseCommands('get a; get a None; pop a 0; setdefault a'),[['get','a'],['get','a',null],['pop','a',0],['setdefault','a']]);equal(lesson.parseTokens('a A,__proto__'),['a','A','__proto__']);
function inspect(steps,code,frequency){
 for(let i=0;i<steps.length;i++){
  const s=steps[i];check(s.line>0&&s.line<=code.length&&code[s.line-1].trim().length>0);check(new Set(s.entries.map(p=>p[0])).size===s.entries.length&&s.entries.length<=10);check(s.peak>=s.entries.length&&s.peak<=10);
  equal(s.lanes[0].values,s.entries.map(([,v])=>v===null?'None':v));check(s.entries.every(([key,value])=>typeof key==='string'&&(value===null||Number.isInteger(value))));
  for(const lane of s.lanes)for(const state of ['checking','changing','done'])check((lane[state]||[]).every(j=>j>=0&&j<lane.values.length));
  const counters=frequency?['processed','lookups','hits','defaults','inserts','updates','peak']:['inserts','updates','writes','removals','reads','gets','memberships','defaultReturns','setdefaults','pops','popitems','materialized','snapshots','clears','errors','peak'];
  if(frequency){check(s.lookups===s.hits+s.defaults&&s.inserts+s.updates===s.processed&&s.inserts===s.entries.length);check(s.entries.every(([,v])=>v>0));check(s.entries.reduce((sum,[,v])=>sum+v,0)===s.processed);}
  else{check(s.inserts-s.removals===s.entries.length&&s.writes===s.inserts+s.updates&&s.outputs.length===s.outputKinds.length);}
  if(i){check(s.entries!==steps[i-1].entries&&s.lanes[0].values!==steps[i-1].lanes[0].values);for(const key of counters)check(s[key]>=steps[i-1][key]);}
 }
 const saved=JSON.stringify(steps[1]);steps[0].entries.push(['changed',0]);steps[0].lanes[0].values.push('changed');check(JSON.stringify(steps[1])===saved);
 if(!frequency){
  const at=steps.findIndex((s,i)=>i<steps.length-1&&s.outputs.some(v=>Array.isArray(v)&&v.length));
  if(at>=0){const saved=JSON.stringify(steps[at+1]),array=steps[at].outputs.find(v=>Array.isArray(v)&&v.length);if(Array.isArray(array[0]))array[0][0]='changed';else array[0]='changed';check(JSON.stringify(steps[at+1])===saved);}
  const error=steps.findIndex((s,i)=>i<steps.length-1&&s.outputs.some(v=>v&&typeof v==='object'&&!Array.isArray(v)));
  if(error>=0){const saved=JSON.stringify(steps[error+1]);steps[error].outputs.find(v=>v&&typeof v==='object'&&!Array.isArray(v)).error='changed';check(JSON.stringify(steps[error+1])===saved);}
 }
}
let seed=121;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
function enumerate(prefix,depth,choices,callback){callback(prefix);if(depth)for(const item of choices)enumerate([...prefix,item],depth-1,choices,callback);}
const cases=[],alphabet=[['set','a',0],['set','a',null],['set','b',-1],['get','a'],['pop','a'],['setdefault','a',2],['delete','b'],['items']];
for(const pairs of [[],[['a',null]],[['b',0]]])enumerate([],3,alphabet,commands=>cases.push({pairs,commands}));
cases.push({pairs:[['pear',1],['apple',2]],commands:[['set','pear',3],['keys'],['delete','pear'],['set','pear',4],['keys'],['popitem'],['items'],['values']]});
cases.push({pairs:[['a',1],['a',null],['b',0]],commands:[['get','a',7],['setdefault','a',9],['contains','a'],['get','lost'],['pop','lost',null],['setdefault','lost'],['read','lost'],['clear'],['clear'],['popitem']]});
cases.push({pairs:[['__proto__',null],['constructor',0],['None',-1]],commands:[['read','__proto__'],['get','constructor',9],['keys'],['popitem'],['items'],['setdefault','__proto__',1],['read','__proto__']]});
cases.push({pairs:Array.from({length:8},(_,i)=>['k'+i,i]),commands:[['set','k8',null],['setdefault','k9',0],['items'],['popitem'],['clear'],['size']]});
const names=['a','A','b','None','constructor','__proto__'],values=[-1,0,1,null];
for(let run=0;run<180;run++){
 const pairs=Array.from({length:random(9)},()=>[names[random(names.length)],values[random(values.length)]]),commands=[];
 for(let i=0;i<20;i++){const op=['set','read','get','contains','delete','pop','setdefault','popitem','keys','values','items','size','clear'][random(13)],key=names[random(names.length)],value=values[random(4)];commands.push(op==='set'?[op,key,value]:['get','pop','setdefault'].includes(op)?(random(2)?[op,key,value]:[op,key]):['read','contains','delete'].includes(op)?[op,key]:[op]);}
 cases.push({pairs,commands});
}
const operations=cases.map(test=>{const before=JSON.stringify(test),steps=lesson.recordCommands(test.pairs,test.commands),final=plain(steps.at(-1));check(before===JSON.stringify(test));check(final.finished);inspect(steps,lesson.codes.operations,false);return {...test,final};});
const tokenCases=[];enumerate([],6,['a','A','__proto__'],tokens=>tokenCases.push(tokens));
tokenCases.push(Array(20).fill('constructor'),['pear','apple','apple','pear','plum','apple'],[]);
for(let run=0;run<120;run++)tokenCases.push(Array.from({length:random(21)},()=>names[random(names.length)]));
const frequency=tokenCases.map(tokens=>{const before=JSON.stringify(tokens),steps=lesson.recordFrequency(tokens),final=plain(steps.at(-1));check(before===JSON.stringify(tokens));check(final.finished);inspect(steps,lesson.codes.frequency,true);return {tokens,final};});
const result=spawnSync('python3',[path.join(__dirname,'maps-python.py')],{input:JSON.stringify({operations,frequency,codes:lesson.codes,solutions:lesson.solutions}),encoding:'utf8',maxBuffer:4*1024*1024});process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${operations.length} dictionary operation traces, ${frequency.length} frequency traces, ${checks} JavaScript invariants, and invalid-input checks passed.`);
