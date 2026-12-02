/* Node.js + Python 3: independent mappings, physical search paths, and exact displayed code. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const box={window:{},document:{readyState:'loading',addEventListener(){}}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','hash-tables.js'),'utf8'),box);
const lesson=box.window.HashTableLesson,plain=x=>JSON.parse(JSON.stringify(x));let checks=0;
function check(x){assert.ok(x);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
for(const bad of ['', '0','2','13','-1','1.5','Infinity'])assert.throws(()=>lesson.parseCapacity(bad));
for(const bad of ['', '1','1:2,','1:2,,3:4','100:2','1:100','1.5:2',Array(9).fill('1:2').join(',')])assert.throws(()=>lesson.parsePairs(bad));
for(const bad of ['', ';','push 1','put 1','get','size 1','put 1 100','rehash 0','get NaN',Array(21).fill('size').join(';')])assert.throws(()=>lesson.parseCommands(bad));
for(const cap of [0,2,13,1.5,true,NaN])assert.throws(()=>lesson.recordCommands('linear',cap,[],[]));
assert.throws(()=>lesson.recordCommands('bad',5,[],[]));assert.throws(()=>lesson.recordCommands('linear',3,[[0,0],[1,1],[2,2],[3,3]],[]));assert.throws(()=>lesson.recordCommands('chain',3,[],[['constructor']]));assert.throws(()=>lesson.recordCommands('chain',3,[],Array.from({length:11},(_,i)=>['put',i,0])));
equal(lesson.parsePairs('[]'),[]);equal(lesson.parsePairs('-1: 0, 1:-1'),[[-1,0],[1,-1]]);equal(lesson.parseCommands('[]'),[]);
const mod=(key,capacity)=>((key%capacity)+capacity)%capacity;
function inspect(steps,code,kind){
 const start=code.findIndex(s=>s.startsWith('    def _locate(')),end=code.findIndex(s=>s.startsWith('    def put('));let lastHash=0,visitBase=0;
 for(let i=0;i<steps.length;i++){
  const s=steps[i];check(s.line>=1&&s.line<=code.length&&code[s.line-1].trim().length>0);check(s.capacity>=3&&s.capacity<=12&&s.data.length===s.capacity);
  for(const lane of s.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(j=>j>=0&&j<lane.values.length));
  const pairs=[];
  if(kind==='chain'){
   s.data.forEach((bucket,index)=>{for(const pair of bucket){check(mod(pair[0],s.capacity)===index);pairs.push(pair);}});check(s.deleted===0);
  }else{
   s.data.forEach((cell,index)=>{
    if(!Array.isArray(cell))return;pairs.push(cell);let at=mod(cell[0],s.capacity),distance=0;
    while(at!==index&&distance++<s.capacity){check(s.data[at]!==null);at=(at+1)%s.capacity;}
    check(at===index&&distance<s.capacity);
   });check(s.count<=s.capacity&&s.deleted===s.data.filter(c=>c==='DELETED').length);
   if(s.hashes!==lastHash){visitBase=s.visits;lastHash=s.hashes;}
   if(s.line-1>start&&s.line-1<end)check(s.visits-visitBase<=s.capacity);
  }
  check(pairs.length===s.count&&new Set(pairs.map(p=>p[0])).size===s.count);equal(pairs,s.values);check(s.peak>=s.count&&s.peak<=10);check(s.peakSlots>=s.capacity+(s.oldData?s.oldCapacity:0));
  if(s.boundary){check(!s.rebuilding&&s.oldData===null&&s.count===s.inserts-s.deletes);}
  if(s.rebuilding){check(s.oldData!==null&&s.oldData.length===s.oldCapacity);if(i&&steps[i-1].rebuilding)equal(s.oldData,steps[i-1].oldData);}
  if(i){for(const key of ['hashes','visits','comparisons','tombs','inserts','updates','deletes','gets','containsChecks','missing','fullRejects','resizeRejects','rehashes','reinsertions','scanVisits','peak','peakSlots'])check(s[key]>=steps[i-1][key]);check(s.data!==steps[i-1].data&&s.values!==steps[i-1].values&&s.outputs!==steps[i-1].outputs);}
 }
 const saved=JSON.stringify(steps[1]);steps[0].data[0]='changed';steps[0].lanes[0].values.push('changed');steps[0].values.push(['changed']);check(JSON.stringify(steps[1])===saved);
 const old=steps.findIndex((s,i)=>i<steps.length-1&&s.oldData&&steps[i+1].oldData);
 if(old>=0){const after=JSON.stringify(steps[old+1]);steps[old].oldData[0]='changed';check(JSON.stringify(steps[old+1])===after);}
 const error=steps.findIndex((s,i)=>i<steps.length-1&&s.outputs.some(v=>v&&typeof v==='object'));
 if(error>=0){const after=JSON.stringify(steps[error+1]);steps[error].outputs.find(v=>v&&typeof v==='object').error='changed';check(JSON.stringify(steps[error+1])===after);}
}
let seed=97;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const cases=[],alphabet=[['put',0,0],['put',3,-1],['delete',0],['get',3],['contains',0]];
function enumerate(prefix,depth,callback){callback(prefix);if(depth)for(const item of alphabet)enumerate([...prefix,item],depth-1,callback);}
for(const kind of ['chain','linear'])for(const capacity of [3,5])enumerate([],3,commands=>cases.push({kind,capacity,pairs:[],commands}));
for(const kind of ['chain','linear']){
 for(let capacity=3;capacity<=8;capacity++)cases.push({kind,capacity,pairs:Array.from({length:capacity},(_,i)=>[i*capacity-1,i]),commands:[['put',capacity*capacity-1,90],['put',-1,0],['delete',capacity-1],['get',2*capacity-1],['put',2*capacity-1,-1],['get',99],['contains',99],['rehash',3],['rehash',12],['get',-1],['size']]});
 cases.push({kind,capacity:3,pairs:[[0,0],[3,30],[6,60]],commands:[['delete',0],['delete',3],['delete',6],['get',9],['contains',9],['put',9,-1],['get',9],['put',9,0],['size'],['rehash',3],['get',9]]});
 cases.push({kind,capacity:3,pairs:[[0,0],[3,30],[6,60]],commands:[['delete',0],['put',6,-1],['size'],['get',6],['put',9,90],['rehash',3],['size']]});
 cases.push({kind,capacity:5,pairs:[[1,1],[1,0],[-1,-1]],commands:[['get',1],['get',-1],['rehash',8],['rehash',5],['delete',1],['delete',1],['size']]});
 for(let run=0;run<180;run++){
  let capacity=random(10)+3,cap=capacity;const pairs=Array.from({length:random(Math.min(cap,8)+1)},()=>[random(25)-12,random(199)-99]),map=new Map(pairs),commands=[];
  for(let i=0;i<20;i++){
   const name=['put','get','delete','contains','size','rehash'][random(6)];let key=random(25)-12;
   if(name==='put'){
    if(map.size===10&&!map.has(key))key=map.keys().next().value;
    const value=random(199)-99;commands.push([name,key,value]);if(kind==='chain'||map.has(key)||map.size<cap)map.set(key,value);
   }else if(name==='rehash'){const next=random(10)+3;commands.push([name,next]);if(kind==='chain'||next>=map.size)cap=next;}
   else if(name==='size')commands.push([name]);else{commands.push([name,key]);if(name==='delete')map.delete(key);}
  }cases.push({kind,capacity,pairs,commands});
 }
}
const traces=cases.map(test=>{const before=JSON.stringify(test),steps=lesson.recordCommands(test.kind,test.capacity,test.pairs,test.commands),final=plain(steps.at(-1));check(before===JSON.stringify(test));check(final.finished);inspect(steps,lesson.codes[test.kind],test.kind);return {...test,final};});
const result=spawnSync('python3',[path.join(__dirname,'hash-tables-python.py')],{input:JSON.stringify({traces,codes:lesson.codes,solutions:lesson.solutions}),encoding:'utf8',maxBuffer:4*1024*1024});process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${traces.length} collision/update/delete/rehash traces, ${checks} JavaScript invariants, and invalid-input checks passed.`);
