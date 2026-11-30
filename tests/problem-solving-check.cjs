/* No npm dependencies: node tests/problem-solving-check.cjs; Python 3 on PATH. */
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),sandbox={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(path.join(root,'problem-solving.js'),'utf8'),sandbox);
const lesson=sandbox.window.ProblemSolvingLesson;
let checks=0;
function check(x){assert.ok(x);checks++;}
for(const bad of ['', '1,,2','[1','1.2','100','-100','[ ]x','1,','NaN','1e2',Array(13).fill('1').join(',')])assert.throws(()=>lesson.parseArray(bad));
for(const bad of ['', '199','-199','1.5','NaN','1e2'])assert.throws(()=>lesson.parseTarget(bad));
assert.deepEqual(Array.from(lesson.parseArray('[]')),[]);
assert.deepEqual(Array.from(lesson.parseArray('[3, -2  5]')),[3,-2,5]);
assert.equal(lesson.parseTarget('-198'),-198);
let seed=51;
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const cases=[];
const inputs=[[],[3],[3,3],[-5,-2],[0,0,0],[2,7,11,15],[-2,3,-1,4],[-99,99]];
for(let n=0;n<=12;n++)for(let run=0;run<12;run++)inputs.push(Array.from({length:n},()=>random(19)-9));
for(const nums of inputs)for(const name of ['pairs','seen','best'])cases.push([name,nums,random(41)-20]);
const traces=cases.map(([name,nums,target])=>{
 const original=JSON.stringify(nums),steps=lesson.algorithms[name].record(nums,target);
 check(JSON.stringify(nums)===original);
 const last=steps.at(-1);check(last.resultSet);
 for(const step of steps){
  check(step.line>=1 && step.line<=lesson.algorithms[name].code.length);
  check(JSON.stringify(step.array)===original);
  for(const state of ['checking','changing','done'])check(step[state].every(i=>i>=0 && i<nums.length));
 }
 if(steps.length>1){const before=JSON.stringify(steps[1]);steps[0].array.push(999);check(JSON.stringify(steps[1])===before);}
 return {name,nums,target,result:last.result,work:last.work};
});
const payload={traces,solutions:lesson.solutions,algorithms:Object.fromEntries(Object.entries(lesson.algorithms).map(([name,a])=>[name,a.code.join('\n')]))};
const result=spawnSync('python3',[path.join(__dirname,'problem-solving-python.py')],{input:JSON.stringify(payload),encoding:'utf8'});
process.stdout.write(result.stdout);process.stderr.write(result.stderr);assert.equal(result.status,0);
console.log(`${traces.length} traces, ${checks} JavaScript invariants, and parser rejection cases passed.`);
