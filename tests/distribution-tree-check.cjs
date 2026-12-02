/* Node.js/Python 3: distribution sorts, selection and linked-tree traversal. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),box={window:{},document:{readyState:'loading',addEventListener(){}}};
const names={'counting-sort':'CountingSortLesson','radix-sort':'RadixSortLesson','bucket-sort':'BucketSortLesson','quickselect':'QuickselectLesson','binary-trees':'BinaryTreeLesson'};
for(const id of ['lesson-kit',...Object.keys(names)])vm.runInNewContext(fs.readFileSync(path.join(root,id+'.js'),'utf8'),box);
const lessons=Object.fromEntries(Object.entries(names).map(([id,ns])=>[id,box.window[ns]]));let checks=0;
function check(v,detail){assert.ok(v,detail);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
const arrays=[];function enumerate(a,left){arrays.push(a);if(left)for(const v of [-1,0,1])enumerate([...a,v],left-1);}enumerate([],5);
let seed=941;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const traces=[];
function add(id,mode,args,steps){
 const code=lessons[id].codes[mode],final=steps.at(-1);check(final.finished);let prev=null;
 for(const s of steps){check(s.line>=1&&s.line<=code.length&&code[s.line-1].trim());for(const lane of s.lanes)for(const k of ['checking','changing','done'])check((lane[k]||[]).every(i=>Number.isInteger(i)&&i>=0&&i<lane.values.length));if(prev)check(s.array!==prev.array&&s.lanes[0].values!==prev.lanes[0].values);prev=s;}
 const saved=JSON.stringify(steps[1]);steps[0].array.push(999);steps[0].lanes[0].values.push(999);check(JSON.stringify(steps[1])===saved);
 const keys=['result','ids','counts','low','tallies','prefixAdds','placements','values','outIds','offset','span','base','place','passes','digitReads','bucketCount','distributed','comparisons','concatenated','sortedBuckets','swaps','writes','k','target','lo','hi','partitions','nodes','order','entered','peakFrames','peakQueue'];
 traces.push({id,mode,args,final:Object.fromEntries(keys.filter(k=>final[k]!==undefined).map(k=>[k,final[k]]))});
}
for(const[id,l]of Object.entries(lessons)){
 equal(l.solutions.map(s=>s.difficulty),['Easy','Easy','Medium','Medium','Hard']);check(l.practice.length===10&&l.quiz.length===5);check(l.practice.every((v,i)=>!i||['Easy','Medium','Hard'].indexOf(v[1])>=['Easy','Medium','Hard'].indexOf(l.practice[i-1][1])));
 for(const mode of Object.keys(l.codes))assert.throws(()=>l.record(mode,id==='binary-trees'?[100]:[100],3));assert.throws(()=>l.record('constructor',[]));
}
for(const id of ['counting-sort','radix-sort','bucket-sort','quickselect']){
 const l=lessons[id];for(const bad of ['', '1,,2','1.5','100',Array(17).fill('1').join(',')])assert.throws(()=>l.parseNumbers(bad));equal(l.parseNumbers('[]'),[]);
 const cases=[...arrays];for(let i=0;i<60;i++)cases.push(Array.from({length:rand(17)},()=>id==='counting-sort'?rand(32)-16:rand(199)-99));
 for(const values of cases)for(const mode of Object.keys(l.codes)){
  const args=id==='quickselect'?Array.from({length:values.length},(_,i)=>i+1):id==='bucket-sort'?[1,2,4,8]:[undefined];
  if(id==='quickselect'&&!values.length){assert.throws(()=>l.record(mode,values,1));continue;}
  for(const extra of args){const before=JSON.stringify(values),steps=l.record(mode,values,extra),last=steps.at(-1),expected=[...values].sort((a,b)=>a-b);check(JSON.stringify(values)===before);
   if(id==='quickselect'){
    check(last.result===expected[extra-1]);equal(last.values,last.ids.map(i=>values[i]));equal([...last.values].sort((a,b)=>a-b),expected);check(last.writes===2*last.swaps);check(last.lo<=last.target&&last.target<=last.hi);
   }else{
    equal(last.result,expected);
    if(id==='counting-sort'&&mode==='rebuild')check(last.ids.every(v=>v===null));
    else if(!(id==='bucket-sort'&&mode==='selection'))equal(last.ids,values.map((_,i)=>i).sort((i,j)=>values[i]-values[j]||i-j));
    else equal(last.result,last.ids.map(i=>values[i]));
   }
   if(id==='counting-sort'){check(last.tallies===values.length&&last.placements===values.length);check(last.prefixAdds===(mode==='stable'&&values.length?Math.max(...values)-Math.min(...values):0));}
   if(id==='radix-sort'){check(last.tallies===values.length*last.passes&&last.placements===last.tallies&&last.digitReads===2*last.tallies);check(last.prefixAdds===(last.base-1)*last.passes);}
   if(id==='bucket-sort')check(last.distributed===values.length&&last.concatenated===values.length&&last.sortedBuckets===(values.length?extra:0));
   for(const s of steps){
    if(id==='counting-sort'||id==='bucket-sort')equal(s.lanes[0].values,values);else equal(s.lanes.at(-1).values,values);
    if(id==='quickselect')for(const i of s.lanes[0].done||[])check(s.values[i]===expected[i]);
    if(id==='radix-sort'&&codeLine(l,mode,s)==='nums = answer'){
     const mod=s.place*s.base;equal(s.ids,values.map((_,i)=>i).sort((i,j)=>(values[i]-s.offset)%mod-(values[j]-s.offset)%mod||i-j));
    }
   }
   add(id,mode,[values,...(extra===undefined?[]:[extra])],steps);
  }
 }
}
function codeLine(l,mode,s){return l.codes[mode][s.line-1].trim();}
assert.throws(()=>lessons['counting-sort'].record('stable',[-99,99]));
for(const k of [0,2,1.5])assert.throws(()=>lessons.quickselect.record('threeway',[1],k));
for(const b of [0,9,1.5])assert.throws(()=>lessons['bucket-sort'].record('insertion',[1],b));
const tree=lessons['binary-trees'];for(const bad of ['', 'null,1','1,null,null,2','1,,2','1,NaN','[1,true]','[100]',Array(16).fill('1').join(',')])assert.throws(()=>tree.parseLevel(bad));
function shapes(n){if(!n)return[null];const out=[];for(let left=0;left<n;left++)for(const a of shapes(left))for(const b of shapes(n-1-left))out.push({left:a,right:b});return out;}
function tokens(shape,mask){if(!shape)return[];let i=0;const q=[shape],out=[];while(q.length){const node=q.shift();if(!node){out.push(null);continue;}out.push((mask>>i++&1)?2:-1);q.push(node.left,node.right);}while(out.at(-1)===null)out.pop();return out;}
function oracle(level,mode){
 if(!level.length||level[0]===null)return[];let i=1;const root={value:level[0],left:null,right:null},q=[root];
 for(let head=0;head<q.length&&i<level.length;head++)for(const side of ['left','right']){if(i>=level.length)break;const v=level[i++];if(v!==null){q[head][side]={value:v,left:null,right:null};q.push(q[head][side]);}}
 if(mode==='levelorder')return q.map(n=>n.value);
 const out=[],stack=[[root,false]];while(stack.length){const[n,emit]=stack.pop();if(!n)continue;if(emit){out.push(n.value);continue;}const events=mode==='preorder'?[[n,true],[n.left,false],[n.right,false]]:mode==='inorder'?[[n.left,false],[n,true],[n.right,false]]:[[n.left,false],[n.right,false],[n,true]];stack.push(...events.reverse());}return out;
}
const treeCases=[[],[null],[null,null],[1,null,2,3],[1,2,3,null,4]];
for(let n=1;n<=5;n++)for(const shape of shapes(n))for(const mask of [0,(1<<n)-1,Math.floor((1<<n)/3)])treeCases.push(tokens(shape,mask));
treeCases.push([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);let chain=[0];for(let i=1;i<15;i++)chain.push(null,i);treeCases.push(chain);
for(const level of treeCases)for(const mode of Object.keys(tree.codes)){
 const saved=JSON.stringify(level),steps=tree.record(mode,level),last=steps.at(-1),n=level.filter(v=>v!==null).length;check(saved===JSON.stringify(level));equal(last.result,oracle(level,mode));check(last.entered===n&&last.order.length===n&&new Set(last.order).size===n);
 for(const s of steps){equal(s.nodes,last.nodes);check(s.nodes.every(node=>['left','right'].every(side=>node[side]===null||s.nodes.some(n=>n.id===node[side]))));}
 add('binary-trees',mode,[level],steps);
}
const payload={traces,lessons:Object.fromEntries(Object.entries(lessons).map(([id,l])=>[id,{codes:l.codes,solutions:l.solutions}]))};
const run=spawnSync('python3',[path.join(__dirname,'distribution-tree-python.py')],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:3*1024*1024});process.stdout.write(run.stdout);process.stderr.write(run.stderr);assert.equal(run.status,0);console.log(`${traces.length} traces and ${checks} JavaScript invariants passed across twelve modes.`);
