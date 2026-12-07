"""Execute displayed models and all solved approaches against independent graph answers."""
import json,sys,copy,random,itertools,collections,pathlib,re,html,io,contextlib
payload=json.load(sys.stdin);checks=0

def check(value):
 global checks
 assert value
 checks+=1
names={'dfs':'dfs','cycle-detection':'find_cycle','topological-sort':'topological','bipartite':'bipartite','dijkstra':'dijkstra'}
compiled={}
for id,lesson in payload['lessons'].items():
 for mode,code in lesson['codes'].items():
  ns={};exec(compile('\n'.join(code),id+'-'+mode,'exec'),ns);compiled[id,mode]=ns
for t in payload['traces']:
 id,mode=t['id'],t['mode'];observed=set()
 def tracer(frame,event,arg):
  if event=='line' and frame.f_code.co_filename==id+'-'+mode:observed.add(frame.f_lineno)
  return tracer
 sys.settrace(tracer)
 try:result=compiled[id,mode][names[id]](*copy.deepcopy(t['args']))
 finally:sys.settrace(None)
 check(result==t['result']);check(set(t['lines'])<=observed)
# Deep graphs exceed display limits without consuming Python recursive frames.
chain=[[i,i+1] for i in range(1499)]
for id,mode,args in [('dfs','frames-directed',[1500,chain,None]),('cycle-detection','directed',[1500,chain]),('topological-sort','dfs',[1500,chain]),('topological-sort','kahn',[1500,chain]),('bipartite','bfs',[1500,chain]),('dijkstra','heap-directed',[1500,[e+[1] for e in chain],0,1499])]:
 result=compiled[id,mode][names[id]](*args)
 check(result.get('preorder',result.get('order',result.get('colors',result.get('parent')))) is not None)
 if id=='dijkstra':check(result['distance'][-1]==1499 and len(result['path'])==1500)
 if id=='cycle-detection':check(result['cycle'] is None)

def reach(n,edges,directed=False):
 a=[[i==j for j in range(n)] for i in range(n)]
 for u,v in edges:
  a[u][v]=True
  if not directed:a[v][u]=True
 for k in range(n):
  for i in range(n):
   for j in range(n):a[i][j]|=a[i][k] and a[k][j]
 return a

def assignments(n,edges):
 return any(all(bits[u]!=bits[v] for u,v in edges) for bits in itertools.product([0,1],repeat=n))
def topo_valid(order,n,pairs):
 if len(order)!=n or set(order)!=set(range(n)):return False
 position={u:i for i,u in enumerate(order)}
 return all(position[u]<position[v] for u,v in pairs)
def grouped_valid(order,n,m,group,before):
 if not topo_valid(order,n,[(pre,item) for item in range(n) for pre in before[item]]):return False
 position={u:i for i,u in enumerate(order)}
 for g in range(m):
  locations=[position[i] for i in range(n) if group[i]==g]
  if locations and max(locations)-min(locations)+1!=len(locations):return False
 return True

def cases(fn):
 rng=random.Random(842)
 if fn=='valid_path':
  for _ in range(45):
   n=rng.randrange(1,9);edges=[[rng.randrange(n),rng.randrange(n)] for _ in range(12)];source,target=rng.randrange(n),rng.randrange(n)
   yield [n,edges,source,target],reach(n,edges)[source][target]
 elif fn=='star_center':
  for n in range(3,9):
   for center in range(n):
    edges=[[center,i] if i%2 else [i,center] for i in range(n) if i!=center];rng.shuffle(edges);yield [edges],center
 elif fn in ['dfs_fill','islands']:
  for _ in range(50):
   rows,cols=rng.randrange(1,4),rng.randrange(1,4);grid=[[rng.randrange(2) for _ in range(cols)] for _ in range(rows)]
   cells=[(r,c) for r in range(rows) for c in range(cols)];ids={p:i for i,p in enumerate(cells)};edges=[]
   for r,c in cells:
    for a,b in [(r+1,c),(r,c+1)]:
     if a<rows and b<cols and grid[r][c]==grid[a][b]:edges.append([ids[r,c],ids[a,b]])
   connected=reach(len(cells),edges)
   if fn=='dfs_fill':
    sr,sc,color=rng.randrange(rows),rng.randrange(cols),rng.randrange(3);component=connected[ids[sr,sc]]
    yield [grid,sr,sc,color],[[color if component[ids[r,c]] else grid[r][c] for c in range(cols)] for r in range(rows)]
   else:
    groups={tuple(i for i,x in enumerate(connected[ids[r,c]]) if x) for r,c in cells if grid[r][c]==1}
    yield [[[str(x) for x in row] for row in grid]],len(groups)
  if fn=='islands':yield [[]],0
 elif fn=='itinerary':
  for _ in range(45):
   tickets=[[rng.choice(['JFK','A','B']),rng.choice(['JFK','A','B'])] for _ in range(rng.randrange(7))];routes=[]
   for order in itertools.permutations(range(len(tickets))):
    current='JFK';route=[current]
    for i in order:
     if tickets[i][0]!=current:break
     current=tickets[i][1];route.append(current)
    else:routes.append(route)
   yield [tickets],min(routes) if routes else None
 elif fn=='happy':
  for n in list(range(1,180))+[10**30+1]:
   x=n
   while x not in [1,4]:
    total=0
    while x:x,d=divmod(x,10);total+=d*d
    x=total
   yield [n],x==1
 elif fn in ['can_finish','course_order']:
  for _ in range(55):
   n=rng.randrange(7);prerequisites=[[u,v] for u in range(n) for v in range(n) if rng.randrange(6)==0];pairs=[(v,u) for u,v in prerequisites]
   possible=any(topo_valid(list(order),n,pairs) for order in itertools.permutations(range(n)))
   yield [n,prerequisites],possible
 elif fn=='redundant':
  for _ in range(55):
   n=rng.randrange(3,9);edges=[[i,rng.randrange(1,i)] for i in range(2,n+1)];used={tuple(sorted(e)) for e in edges};choices=[list(p) for p in itertools.combinations(range(1,n+1),2) if p not in used];edges.append(rng.choice(choices));rng.shuffle(edges);answer=None
   for skip,edge in enumerate(edges):
    other=[[u-1,v-1] for i,(u,v) in enumerate(edges) if i!=skip]
    if all(reach(n,other)[0]):answer=edge
   yield [edges],answer
 elif fn=='longest_cycle':
  for _ in range(75):
   n=rng.randrange(12);edges=[rng.randrange(-1,n) for _ in range(n)];links=[(u,v) for u,v in enumerate(edges) if v!=-1];r=reach(n,links,True);answer=-1
   for u in range(n):
    component=[v for v in range(n) if r[u][v] and r[v][u]]
    if len(component)>1 or edges[u]==u:answer=max(answer,len(component))
   yield [edges],answer
 elif fn=='alien_sorted':
  for _ in range(60):
   alphabet=list('abcdefghijklmnopqrstuvwxyz');rng.shuffle(alphabet);order=''.join(alphabet);words=[''.join(rng.choice('abc') for _ in range(rng.randrange(5))) for _ in range(rng.randrange(7))];translation=str.maketrans({c:chr(65+i) for i,c in enumerate(order)})
   translated=[w.translate(translation) for w in words];yield [words,order],translated==sorted(translated)
 elif fn=='judge':
  for _ in range(60):
   n=rng.randrange(1,8);edges=[[u,v] for u in range(1,n+1) for v in range(1,n+1) if u!=v and rng.randrange(3)==0];links=set(map(tuple,edges));answer=next((v for v in range(1,n+1) if all((u,v) in links for u in range(1,n+1) if u!=v) and not any(u==v for u,w in links)),-1)
   yield [n,edges+edges[:1]],answer
 elif fn=='safe_states':
  for _ in range(60):
   n=rng.randrange(8);graph=[[v for v in range(n) if rng.randrange(5)==0] for u in range(n)];r=reach(n,[(u,v) for u,row in enumerate(graph) for v in row],True)
   cyclic={u for u in range(n) if u in graph[u] or any(v!=u and r[u][v] and r[v][u] for v in range(n))}
   yield [graph],[u for u in range(n) if not any(r[u][v] for v in cyclic)]
 elif fn=='grouped_order':
  for _ in range(35):
   n=rng.randrange(7);m=rng.randrange(1,4);group=[rng.randrange(-1,m) for _ in range(n)];before=[[v for v in range(n) if rng.randrange(8)==0] for u in range(n)]
   possible=any(grouped_valid(list(order),n,m,group,before) for order in itertools.permutations(range(n)))
   yield [n,m,group,before],possible
 elif fn in ['is_bipartite','possible_bipartition','maximum_groups']:
  for _ in range(32 if fn=='maximum_groups' else 55):
   n=rng.randrange(5 if fn=='maximum_groups' else 8);edges=[(u,v) for u in range(n) for v in range(u,n) if rng.randrange(5)==0]
   if fn=='is_bipartite':
    graph=[[] for _ in range(n)]
    for u,v in edges:graph[u].append(v);graph[v].append(u)
    yield [graph],assignments(n,edges)
   elif fn=='possible_bipartition':yield [n,[[u+1,v+1] for u,v in edges]],assignments(n,edges)
   else:
    best=-1 if n else 0
    for labels in itertools.product(range(n),repeat=n):
     if all(abs(labels[u]-labels[v])==1 for u,v in edges):
      groups=set(labels)
      if not groups or max(groups)-min(groups)+1==len(groups):best=max(best,len(groups))
    yield [n,[[u+1,v+1] for u,v in edges]],best
 elif fn=='nearest_point':
  for _ in range(60):
   x,y=rng.randrange(-3,4),rng.randrange(-3,4);points=[[rng.randrange(-3,4),rng.randrange(-3,4)] for _ in range(rng.randrange(12))];eligible=[i for i,(a,b) in enumerate(points) if a==x or b==y]
   yield [x,y,points],min(eligible,key=lambda i:(abs(points[i][0]-x)+abs(points[i][1]-y),i)) if eligible else -1
 elif fn=='move_chips':
  for _ in range(60):
   positions=[rng.randrange(1,10) for _ in range(rng.randrange(12))];answer=min((sum(abs(p-target)%2 for p in positions) for target in range(1,11)),default=0)
   yield [positions],answer
 elif fn=='network_delay':
  for _ in range(60):
   n=rng.randrange(1,8);times=[[rng.randrange(1,n+1),rng.randrange(1,n+1),rng.randrange(8)] for _ in range(12)];k=rng.randrange(1,n+1);dist=[[0 if u==v else float('inf') for v in range(n)] for u in range(n)]
   for u,v,w in times:dist[u-1][v-1]=min(dist[u-1][v-1],w)
   for middle in range(n):
    for u in range(n):
     for v in range(n):dist[u][v]=min(dist[u][v],dist[u][middle]+dist[middle][v])
   answer=max(dist[k-1]);yield [times,n,k],-1 if answer==float('inf') else answer
 elif fn=='minimum_effort':
  for _ in range(40):
   rows,cols=rng.randrange(1,4),rng.randrange(1,4);grid=[[rng.randrange(8) for _ in range(cols)] for _ in range(rows)];pairs=[]
   for r in range(rows):
    for c in range(cols):
     for a,b in [(r+1,c),(r,c+1)]:
      if a<rows and b<cols:pairs.append((r*cols+c,a*cols+b,abs(grid[r][c]-grid[a][b])))
   answer=next(t for t in sorted({0}|{w for u,v,w in pairs}) if reach(rows*cols,[(u,v) for u,v,w in pairs if w<=t])[0][-1]);yield [grid],answer
 elif fn=='arrow_cost':
  for _ in range(50):
   rows,cols=rng.randrange(1,4),rng.randrange(1,4);grid=[[rng.randrange(1,5) for _ in range(cols)] for _ in range(rows)];n=rows*cols;dist=[[0 if u==v else 999 for v in range(n)] for u in range(n)]
   for r in range(rows):
    for c in range(cols):
     for direction,(dr,dc) in enumerate([(0,1),(0,-1),(1,0),(-1,0)],1):
      a,b=r+dr,c+dc
      if 0<=a<rows and 0<=b<cols:dist[r*cols+c][a*cols+b]=int(grid[r][c]!=direction)
   for k in range(n):
    for u in range(n):
     for v in range(n):dist[u][v]=min(dist[u][v],dist[u][k]+dist[k][v])
   yield [grid],dist[0][-1]
 else:raise AssertionError('missing independent cases: '+fn)
class PlainNode:
 def __init__(self,value):self.val=value;self.next=None;self.neighbors=[]

def pointer_cases(fn,algorithm):
 rng=random.Random(413)
 if fn=='has_cycle':
  for n in range(15):
   for tail in [-1]+list(range(n)):
    nodes=[PlainNode(0) for _ in range(n)]
    for i in range(n-1):nodes[i].next=nodes[i+1]
    if n:nodes[-1].next=None if tail==-1 else nodes[tail]
    before=[node.next for node in nodes]
    check(algorithm(nodes[0] if n else None)==(n>0 and tail!=-1));check(all(node.next is saved for node,saved in zip(nodes,before)))
 else:
  check(algorithm(None) is None)
  for _ in range(45):
   n=rng.randrange(1,9);nodes=[PlainNode(rng.randrange(3)) for _ in range(n)]
   for u in range(n):nodes[u].neighbors=[nodes[rng.randrange(n)] for _ in range(rng.randrange(5))]
   before=[list(node.neighbors) for node in nodes];copied=algorithm(nodes[0]);mapping={nodes[0]:copied};pending=[nodes[0]];clones=set()
   while pending:
    original=pending.pop();clone=mapping[original]
    check(clone not in nodes and clone.val==original.val and len(clone.neighbors)==len(original.neighbors));clones.add(clone)
    for old,new in zip(original.neighbors,clone.neighbors):
     if old in mapping:check(mapping[old] is new)
     else:mapping[old]=new;pending.append(old)
   check(len(clones)==len(mapping));check(all(node.neighbors==saved for node,saved in zip(nodes,before)))
for id,lesson in payload['lessons'].items():
 for solution in lesson['solutions']:
  fn=solution['fn']
  for field in ['bruteCode','optimalCode']:
   ns={};exec(solution[field],ns);algorithm=ns[fn]
   if fn in ['has_cycle','clone_graph']:pointer_cases(fn,algorithm);continue
   for args,expected in cases(fn):
    copied=copy.deepcopy(args);before=copy.deepcopy(copied);actual=algorithm(*copied)
    if fn=='course_order':check((topo_valid(actual,args[0],[(pre,course) for course,pre in args[1]]) if expected else actual==[]))
    elif fn=='grouped_order':check(grouped_valid(actual,*args) if expected else actual==[])
    else:
     assert actual==expected,(id,fn,field,args,actual,expected)
     checks+=1
    check(copied==before)
# Execute complete static usage against the named first mode, then check exact output.
for id,lesson in payload['lessons'].items():
 text=(pathlib.Path(__file__).resolve().parent.parent/(id+'.html')).read_text();example=html.unescape(re.search(r'USAGE WITH THE NAMED MODE</div><pre><code>(.*?)</code>',text,re.S).group(1));mode=next(iter(lesson['codes']));ns=dict(compiled[id,mode]);stream=io.StringIO()
 with contextlib.redirect_stdout(stream):exec(example,ns)
 expected={'dfs':'[0, 1, 3, 2]\n[2, 3, 1, 0]\n','cycle-detection':'[0, 1, 2, 0]\n','topological-sort':'[0, 1, 4, 2, 3]\n','bipartite':'True\n[[0, 2], [1, 3]]\n','dijkstra':'[0, 3, 2, 5]\n[0, 2, 1, 3]\n'}[id]
 check(stream.getvalue()==expected)
print(f'{checks} independent Python model, executed-line, deep-graph, solved-approach and usage checks passed.')
