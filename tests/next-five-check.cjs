/* Node.js + Python 3. Runs five lesson engines and all 50 displayed problem approaches. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),box={window:{},document:{readyState:'loading',addEventListener(){}}};
for(const file of ['lesson-kit','sets','linear-search','binary-search','binary-search-answer','bubble-sort'])vm.runInNewContext(fs.readFileSync(path.join(root,file+'.js'),'utf8'),box);
const lessons={'sets':box.window.SetLesson,'linear-search':box.window.LinearSearchLesson,'binary-search':box.window.BinarySearchLesson,'binary-search-answer':box.window.BinaryAnswerLesson,'bubble-sort':box.window.BubbleSortLesson},K=box.window.DSALesson,plain=v=>JSON.parse(JSON.stringify(v));let checks=0;
function check(v){assert.ok(v);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
function enumerate(prefix,depth,choices,callback){callback(prefix);if(depth)for(const value of choices)enumerate([...prefix,value],depth-1,choices,callback);}
for(const invalid of ['', '1,,2','100','NaN','1.5',Array(17).fill('1').join(',')])assert.throws(()=>K.numbers(invalid));
for(const invalid of ['', '1.5','100','NaN'])assert.throws(()=>K.integer(invalid));equal(K.numbers('[]'),[]);
assert.throws(()=>lessons['binary-search'].record('lower',[2,1],1));assert.throws(()=>lessons['binary-search'].record('bad',[],0));assert.throws(()=>lessons['binary-search-answer'].record('speed',[0],3,0));assert.throws(()=>lessons['binary-search-answer'].record('sqrt',[],1,-1));
assert.throws(()=>lessons['sets'].parseCommands('remove'));assert.throws(()=>lessons['sets'].parseCommands('union 1'));assert.throws(()=>lessons['sets'].parseCommands('add 100'));assert.throws(()=>lessons['sets'].parseCommands('constructor'));
function inspect(steps,code){
 for(let i=0;i<steps.length;i++){
  const s=steps[i];check(s.line>=1&&s.line<=code.length&&code[s.line-1].trim());
  for(const lane of s.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(j=>j>=0&&j<lane.values.length));
  if(i)check(s.array!==steps[i-1].array&&s.lanes[0].values!==steps[i-1].lanes[0].values);
 }
 check(steps.at(-1).finished);
 if(steps.length>1){const saved=JSON.stringify(steps[1]);steps[0].array.push('mutation');steps[0].lanes[0].values.push('mutation');check(JSON.stringify(steps[1])===saved);}
}
const traces=[];
function add(id,mode,args,steps){const final=plain(steps.at(-1));inspect(steps,lessons[id].codes[mode]);traces.push({id,mode,args,final});}
let seed=153;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
for(let run=0;run<160;run++){
 const a=Array.from({length:random(9)},()=>random(9)-4),b=Array.from({length:random(9)},()=>random(9)-4),commands=[];
 for(let i=0;i<20;i++){const name=['add','remove','discard','contains','union','intersection','difference','symmetric','subset','superset','disjoint','update','intersection_update','difference_update','symmetric_update','clear','size'][random(17)];commands.push(['add','remove','discard','contains'].includes(name)?[name,random(9)-4]:[name]);}
 const before=JSON.stringify([a,b,commands]),steps=lessons.sets.recordOperations(a,b,commands);check(before===JSON.stringify([a,b,commands]));for(const s of steps){check(new Set(s.a).size===s.a.length&&s.a.every((v,i)=>!i||v>s.a[i-1]));equal(s.b,[...new Set(b)].sort((a,b)=>a-b));}add('sets','operations',[a,b,commands],steps);
}
const small=[];enumerate([],5,[-1,0,1],v=>small.push(v));
for(const nums of small){
 add('sets','unique',[nums],lessons.sets.recordUnique(nums));
 for(const mode of ['first','last','all','threshold'])for(let target=-2;target<=2;target++)add('linear-search',mode,[nums,target],lessons['linear-search'].record(mode,nums,target));
}
const sorted=[];function ordered(prefix,depth,start){sorted.push(prefix);if(depth)for(let i=start;i<5;i++)ordered([...prefix,i-2],depth-1,i);}ordered([],5,0);
for(const nums of sorted)for(const mode of ['exact','lower','upper'])for(let target=-3;target<=3;target++){
 const steps=lessons['binary-search'].record(mode,nums,target);for(const s of steps){check(s.lo>=0&&s.lo<=nums.length);check(s.hi>=-1&&s.hi<=nums.length);check(s.comparisons<=2*s.probes);if(mode!=='exact')check(s.comparisons<=s.probes);}
 add('binary-search',mode,[nums,target],steps);
}
for(let n=0;n<=1000;n++){
 const steps=lessons['binary-search-answer'].record('sqrt',[],1,n);check(steps.at(-1).work===steps.at(-1).probes);check(steps.at(-1).result**2<=n&&(steps.at(-1).result+1)**2>n);add('binary-search-answer','sqrt',[n],steps);
}
const piles=[];enumerate([],3,[1,2,3,4],v=>piles.push(v));
for(const values of piles)for(let hours=1;hours<=8;hours++){
 const steps=lessons['binary-search-answer'].record('speed',values,hours,0),last=steps.at(-1);check(last.work===last.probes*values.length);for(const[candidate,ok]of last.history)check(ok===(values.reduce((s,v)=>s+Math.ceil(v/candidate),0)<=hours));add('binary-search-answer','speed',[values,hours],steps);
}
const bubble=[];enumerate([],6,[-1,0,1],v=>bubble.push(v));
for(const values of bubble)for(const mode of ['optimized','plain']){
 const before=JSON.stringify(values),steps=lessons['bubble-sort'].record(mode,values),last=steps.at(-1);check(before===JSON.stringify(values));equal(last.result,[...values].sort((a,b)=>a-b));
 const inversions=values.reduce((sum,v,i)=>sum+values.slice(i+1).filter(w=>v>w).length,0);check(last.swaps===inversions);
 equal(last.ids,values.map((_,i)=>i).sort((i,j)=>values[i]-values[j]||i-j));
 if(mode==='plain')check(last.comparisons===values.length*(values.length-1)/2);
 for(const s of steps){check(new Set(s.ids).size===values.length);equal(s.values,s.ids.map(i=>values[i]));check(s.swaps<=s.comparisons);}
 add('bubble-sort',mode,[values],steps);
}
const payload={traces,lessons:Object.fromEntries(Object.entries(lessons).map(([id,lesson])=>[id,{codes:lesson.codes,solutions:lesson.solutions}]))};
const run=spawnSync('python3',[path.join(__dirname,'next-five-python.py')],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:6*1024*1024});process.stdout.write(run.stdout);process.stderr.write(run.stderr);assert.equal(run.status,0);
const counts=Object.fromEntries(Object.keys(lessons).map(id=>[id,traces.filter(t=>t.id===id).length]));console.log(`${traces.length} recorded traces and ${checks} JavaScript invariants passed: ${JSON.stringify(counts)}.`);
