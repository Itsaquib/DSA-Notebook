/* Node + Python only. PYTHON overrides the interpreter; --export writes JSON to stdout. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),box={window:{},document:{readyState:'loading',addEventListener(){}}};
for(const id of ['lesson-kit','structure-view','graph-kit','dijkstra','bellman-ford'])vm.runInNewContext(fs.readFileSync(path.join(root,id+'.js'),'utf8'),box);
const lesson=box.window.BellmanFordLesson,traces=[];let checks=0,seed=77127;
const check=(v,m)=>{assert.ok(v,m);checks++;},eq=(a,b,m)=>{assert.equal(JSON.stringify(a),JSON.stringify(b),m);checks++;};
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
function oracle(n,edges,source){
 const d=Array.from({length:n},(_,u)=>Array.from({length:n},(_,v)=>u===v?0:Infinity));
 for(const[u,v,w]of edges)d[u][v]=Math.min(d[u][v],w);
 for(let k=0;k<n;k++)for(let u=0;u<n;u++)for(let v=0;v<n;v++)if(d[u][k]!==Infinity&&d[k][v]!==Infinity)d[u][v]=Math.min(d[u][v],d[u][k]+d[k][v]);
 return Array.from({length:n},(_,v)=>Array.from({length:n},(_,k)=>k).some(k=>d[source][k]!==Infinity&&d[k][k]<0&&d[k][v]!==Infinity)?'unbounded':d[source][v]===Infinity?null:d[source][v]);
}
function add(mode,n,edges,source,target=null){
 const args=[n,edges,source,target],original=JSON.stringify(args),steps=lesson.record(mode,...args),last=steps.at(-1),r=last.result,g=lesson.prepare(n,edges),expected=oracle(n,edges,source);
 eq(args,JSON.parse(original),'Caller input preserved');eq(r.distance,expected,'Independent all-pairs oracle');check(last.finished,'Finished frame');
 eq(r.status,expected.map(d=>d===null?'unreachable':d==='unbounded'?'unbounded':'finite'));eq(r.affected,expected.map(d=>d==='unbounded'));
 eq(r.scans,r.passes*g.edges.length);eq(r.detection_scans,g.edges.length);eq(r.relaxations,r.improvements.reduce((a,b)=>a+b,0));eq(r.copied,mode==='layered'?2*n*r.passes:0);check(r.passes<=Math.max(n-1,0));
 if(r.passes<Math.max(n-1,0))eq(r.improvements.at(-1),0,'A full unchanged pass justifies early exit');
 eq(r.path_status,target===null?'disabled':r.status[target]);
 for(let v=0;v<n;v++){
  if(r.status[v]!=='finite'){eq(r.parent[v],null);continue;}
  let at=v,cost=0,hops=0;const seen=new Set();
  while(at!==source){check(!seen.has(at),'Finite parent chain has no cycle');seen.add(at);const p=r.parent[at];check(Number.isInteger(p));const edge=g.edges.find(e=>e[0]===p&&e[1]===at);check(edge,'Parent follows an actual directed edge');cost+=edge[2];at=p;check(++hops<n);}
  eq(cost,r.distance[v],'Shortest parent path cost');
 }
 if(r.path_status==='finite'){check(r.path[0]===source&&r.path.at(-1)===target);check(new Set(r.path).size===r.path.length);}else eq(r.path,null);
 let priorAffected=Array(n).fill(false),oldWork=0,oldDetect=0,oldProp=0;
 const layer=Array(n).fill(Infinity);if(source!==null)layer[source]=0;let bounded=layer;
 for(let i=0;i<steps.length;i++){
  const s=steps[i];check(s.line>0&&s.line<=lesson.codes[mode].length);check(s.view.nodes.length===n);check(s.view.edges.length===g.edges.length);
  check(s.scans>=oldWork&&s.detection_scans>=oldDetect&&s.propagation_scans>=oldProp);oldWork=s.scans;oldDetect=s.detection_scans;oldProp=s.propagation_scans;
  check(s.affected.every((yes,v)=>!priorAffected[v]||yes),'Affected flags never retract');priorAffected=s.affected;
  check(new Set(s.queue).size===s.queue.length&&s.head<=s.queue.length,'Mark before enqueue');
  for(const lane of s.lanes)for(const key of ['checking','changing','done'])check((lane[key]||[]).every(v=>Number.isInteger(v)&&v>=0&&v<lane.values.length));
  if(mode==='layered'&&lesson.codes[mode][s.line-1].trim()==='dist, parent = next_dist, next_parent'){
   const next=[...bounded];for(const[u,v,w]of g.edges)if(bounded[u]!==Infinity)next[v]=Math.min(next[v],bounded[u]+w);bounded=next;eq(s.dist,bounded,'Frozen boundary is exactly at-most-i-edge DP');
  }
 }
 if(steps.length>1&&n){check(steps[0].view.nodes!==steps[1].view.nodes);const saved=steps[0].view.nodes[0].meta;steps.at(-1).view.nodes[0].meta='test mutation';eq(steps[0].view.nodes[0].meta,saved);}
 traces.push({mode,args,result:r,lines:[...new Set(steps.map(s=>s.line))]});
}
eq(lesson.solutions.map(s=>s.difficulty),['Easy','Easy','Medium','Medium','Hard']);eq(lesson.quiz.length,5);eq(lesson.practice.length,10);
for(const bad of ['', 'null','[0,1]']){if(!bad)assert.throws(()=>lesson.parseEdges(bad));else assert.throws(()=>lesson.validate(2,lesson.parseEdges(bad)));checks++;}
for(const bad of [[[0,1,-21]],[[0,1,21]],[[0,1,1.5]],[[0,2,1]],[[0,1]],[[0,1,'-1']],Array(17).fill([0,1,0])]){assert.throws(()=>lesson.validate(2,bad));checks++;}
lesson.validate(2,[[0,1,-1]]);assert.throws(()=>box.window.DijkstraLesson.validate(2,[[0,1,-1]]));checks++;
for(const mode of Object.keys(lesson.modes)){
 for(let run=0;run<220;run++){const n=rand(9),edges=n?Array.from({length:rand(17)},()=>[rand(n),rand(n),rand(13)-6]):[];add(mode,n,edges,n?rand(n):null,n&&rand(2)?rand(n):null);}
 for(let mask=0;mask<256;mask++){let m=mask;const edges=[];for(const[u,v]of [[0,0],[0,1],[1,0],[1,1]]){const w=m%4;m=Math.floor(m/4);if(w)edges.push([u,v,[-3,0,3][w-1]]);}add(mode,2,edges,0,1);}
 for(const[n,edges,s,t]of [[0,[],null,null],[1,[],0,0],[1,[[0,0,-1]],0,0],[3,[[0,1,0],[1,0,0],[1,2,-2]],0,2],[6,[[0,1,2],[1,2,-4],[2,1,1],[2,3,2],[0,4,7]],0,4],[6,[[0,1,2],[1,2,-4],[2,1,1],[2,3,2],[0,4,7]],0,3],[4,[[3,2,-1],[2,1,2],[1,0,-1]],3,0],[4,[[0,1,8],[0,1,-2],[1,2,3]],0,2]])add(mode,n,edges,s,t);
}
const sample=lesson.samples[0].values,answer=lesson.record('in-place',6,JSON.parse(sample.edges),0,4).at(-1).result;eq(answer.distance,[0,4,1,3,4,null]);eq(answer.path,[0,1,2,3,4]);eq(answer.passes,2);
const payload={traces,codes:lesson.codes,solutions:lesson.solutions,summary:{traces:traces.length,jsChecks:checks}};
if(process.argv.includes('--export'))process.stdout.write(JSON.stringify(payload));
else{
 const python=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
 const run=spawnSync(python,[path.join(__dirname,'bellman-ford-python.py')],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:8*1024*1024});
 if(run.error)throw run.error;
 process.stdout.write(run.stdout||'');process.stderr.write(run.stderr||'');assert.equal(run.status,0);
 console.log(`${traces.length} Bellman-Ford traces and ${checks} JavaScript invariants passed.`);
}
