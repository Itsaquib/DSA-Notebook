/* Node.js + Python 3: actual ordered-set/priority operations and stable-boundary invariants. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),box={window:{},document:{readyState:'loading',addEventListener(){}}},names={bst:'BSTLesson',avl:'AVLLesson','red-black':'RedBlackLesson','b-trees':'BTreeLesson',heaps:'HeapLesson'};
for(const id of ['lesson-kit','ordered-kit',...Object.keys(names)])vm.runInNewContext(fs.readFileSync(path.join(root,id+'.js'),'utf8'),box);
const lessons=Object.fromEntries(Object.entries(names).map(([id,ns])=>[id,box.window[ns]]));let checks=0;
function check(v,detail){assert.ok(v,detail);checks++;}const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b));
function structure(s){
 const map=new Map(s.nodes.map(n=>[n.id,n]));check(map.size===s.nodes.length);const seen=new Set(),leaves=[];
 function walk(id,low=-Infinity,high=Infinity,root=true){
  if(id===null)return{values:[],height:0,black:1};check(!seen.has(id),'cycle/shared child');seen.add(id);const n=map.get(id);check(Boolean(n));
  if(['min','max'].includes(s.family))return{values:[],height:0,black:0};
  if(['bst','avl','red-black'].includes(s.family)){
   const key=n.keys[0];check(n.keys.length===1&&low<key&&key<high);check(n.children.length===2);
   const left=walk(n.children[0],low,key,false),right=walk(n.children[1],key,high,false),height=1+Math.max(left.height,right.height);
   if(s.family==='avl')check(n.height===height&&Math.abs(left.height-right.height)<=1,'AVL height/balance');
   if(s.family==='red-black'){check(!root||!n.red);check(left.black===right.black,'black-height mismatch');check(!n.red||n.children.every(c=>!c||!map.get(c).red),'red-red');check(!n.children[1]||!map.get(n.children[1]).red,'right-leaning red');}
   return{values:[...left.values,key,...right.values],height,black:left.black+(n.red?0:1)};
  }
  const t=s.degree;check(n.keys.every((k,i)=>!i||n.keys[i-1]<k));
  if(s.family==='btree'){
   check(n.keys.length>= (root?1:t-1)&&n.keys.length<=2*t-1,'B-tree occupancy');check(n.keys.every(k=>low<k&&k<high));check(n.leaf?n.children.length===0:n.children.length===n.keys.length+1);
   if(n.leaf){leaves.push(n);return{values:n.keys,height:1};}
   const values=[];let height;
   for(let i=0;i<n.children.length;i++){const c=walk(n.children[i],i?n.keys[i-1]:low,i<n.keys.length?n.keys[i]:high,false);if(height!==undefined)check(height===c.height,'unequal leaf depth');height=c.height;values.push(...c.values);if(i<n.keys.length)values.push(n.keys[i]);}return{values,height:height+1};
  }
  if(n.leaf){check(n.keys.length>=(root?1:t)&&n.keys.length<=2*t-1,'B+ leaf occupancy');check(n.children.length===0&&n.minimum===n.keys[0]);leaves.push(n);return{values:n.keys,height:1};}
  check(n.children.length>=(root?2:t)&&n.children.length<=2*t&&n.keys.length===n.children.length-1,'B+ internal occupancy');
  const children=n.children.map(c=>walk(c,-Infinity,Infinity,false)),values=children.flatMap(c=>c.values);check(children.every(c=>c.height===children[0].height));check(values.every((v,i)=>!i||values[i-1]<v));equal(n.keys,children.slice(1).map(c=>c.values[0]));check(n.minimum===values[0]);return{values,height:children[0].height+1};
 }
 if(['min','max'].includes(s.family)){const a=s.values;check(s.nodes.length===a.length);for(let i=1;i<a.length;i++)check(s.family==='min'?a[Math.floor((i-1)/2)]<=a[i]:a[Math.floor((i-1)/2)]>=a[i]);return;}
 if(!s.root){check(!s.nodes.length);equal(s.values,[]);return;}
 const result=walk(s.root);check(seen.size===s.nodes.length);equal(result.values,s.values);if(s.family==='bplus')leaves.forEach((n,i)=>check(n.next===(leaves[i+1]?.id??null),'leaf-chain mismatch'));
}
function oracle(values,commands,heap){let data=heap?[...values]:[...new Set(values)],states=[],outputs=[];
 for(const[op,...args]of commands){let result=null;const x=args[0],best=()=>heap==='min'?Math.min(...data):Math.max(...data),take=()=>{if(!data.length)return{error:'empty heap'};const v=best();data.splice(data.indexOf(v),1);return v;};
  if(heap){if(op==='push')data.push(x);else if(op==='pop')result=take();else if(op==='peek')result=data.length?best():{error:'empty heap'};else if(op==='replace'){if(data.length){result=take();data.push(x);}else result={error:'empty heap'};}else if(op==='pushpop'){data.push(x);result=take();}else if(op==='size')result=data.length;else data=[];}
  else if(op==='insert'){result=!data.includes(x);if(result)data.push(x);}else if(op==='delete'){result=data.includes(x);if(result)data.splice(data.indexOf(x),1);}else if(op==='contains')result=data.includes(x);else if(op==='range')result=data.filter(k=>args[0]<=k&&k<=args[1]).sort((a,b)=>a-b);else if(op==='inorder')result=[...data].sort((a,b)=>a-b);else if(op==='size')result=data.length;else data=[];
  outputs.push(result);states.push([...data].sort((a,b)=>a-b));
 }return{outputs,states,final:[...data].sort((a,b)=>a-b)};
}
const traces=[],coverage={rotations:0,flips:0,splits:0,merges:0,borrows:0};
function add(id,mode,values,commands,degree=2){
 const l=lessons[id],before=JSON.stringify([values,commands]),steps=l.record(mode,values,commands,degree),last=steps.at(-1),code=l.codes[mode],expected=oracle(values,commands,id==='heaps'?mode:false);check(before===JSON.stringify([values,commands]));equal(last.outputs,expected.outputs);
 equal(id==='heaps'?[...last.values].sort((a,b)=>a-b):last.values,expected.final);check(last.finished&&last.stable);
 for(let i=0;i<steps.length;i++){
  const s=steps[i];check(s.line>=1&&s.line<=code.length&&code[s.line-1].trim());for(const lane of s.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(j=>j>=0&&j<lane.values.length));
  const map=new Map(s.nodes.map(n=>[n.id,n]));check(map.size===s.nodes.length);for(const n of s.nodes)check(n.children.every(c=>c===null||map.has(c)));
  if(s.stable){structure(s);if(s.outputs.length)equal(id==='heaps'?[...s.values].sort((a,b)=>a-b):s.values,expected.states[s.outputs.length-1]);}
  if(i){check(s.array!==steps[i-1].array);for(const k of Object.keys(s.stats))check(s.stats[k]>=steps[i-1].stats[k]);}
 }
 if(steps.length>1){const saved=JSON.stringify(steps[1]);steps[0].array.push(999);if(steps[0].nodes.length)steps[0].nodes[0].keys.push(999);check(JSON.stringify(steps[1])===saved);}
 for(const k of Object.keys(coverage))coverage[k]+=last.stats[k]||0;
 traces.push({id,mode,values,commands,degree,final:{values:last.values,nodes:last.nodes,root:last.root,outputs:last.outputs,stats:last.stats}});
}
let seed=937;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const sequences=[];function seq(a,depth){sequences.push(a);if(depth)for(const op of ['insert','delete'])for(const v of [-1,0,1])seq([...a,[op,v]],depth-1);}seq([],3);
for(const[id,l]of Object.entries(lessons)){
 equal(l.solutions.map(s=>s.difficulty),['Easy','Easy','Medium','Medium','Hard']);check(l.practice.length===10&&l.quiz.length===5);check(l.practice.every((p,i)=>!i||['Easy','Medium','Hard'].indexOf(p[1])>=['Easy','Medium','Hard'].indexOf(l.practice[i-1][1])));
 for(const bad of ['', 'constructor','range 3 1','insert','pop 1','contains 100'])assert.throws(()=>l.parseCommands(bad));
 for(const mode of Object.keys(l.codes)){
  assert.throws(()=>l.record(mode,[100],[]));assert.throws(()=>l.record('constructor',[],[]));
  const degrees=id==='b-trees'?[2,3]:[2];for(const degree of degrees){
   if(id!=='heaps')for(const commands of sequences)add(id,mode,[],commands,degree);
   for(let run=0;run<160;run++){
    const values=Array.from({length:rand(13)},()=>rand(15)-7),commands=[];let size=values.length;
    for(let i=0;i<20;i++){
     if(id==='heaps'){let op=['push','pop','peek','replace','pushpop','size','clear'][rand(7)];if(op==='push'&&size===16)op='pop';if(op==='push')size++;if(op==='pop'&&size)size--;if(op==='clear')size=0;commands.push(['push','replace','pushpop'].includes(op)?[op,rand(15)-7]:[op]);}
     else{const op=['insert','insert','delete','delete','contains','range','inorder','size','clear'][rand(9)];commands.push(op==='range'?['range',-4,4]:['insert','delete','contains'].includes(op)?[op,rand(15)-7]:[op]);}
    }add(id,mode,values,commands,degree);
   }
   if(id!=='heaps'){const values=Array.from({length:12},(_,i)=>i+1);add(id,mode,values,values.map(x=>['delete',x]).concat([['inorder'],['insert',9],['range',0,10]]),degree);}
  }
 }
}
check(Object.values(coverage).every(v=>v>0),'missing rotation/flip/split/merge/borrow coverage');
const run=spawnSync('python3',[path.join(__dirname,'ordered-five-python.py')],{input:JSON.stringify({traces,lessons:Object.fromEntries(Object.entries(lessons).map(([id,l])=>[id,{codes:l.codes,solutions:l.solutions}]))}),encoding:'utf8',maxBuffer:4*1024*1024});process.stdout.write(run.stdout);process.stderr.write(run.stderr);assert.equal(run.status,0);console.log(`${traces.length} mutation/query traces and ${checks} JavaScript invariants passed; repair coverage ${JSON.stringify(coverage)}.`);
