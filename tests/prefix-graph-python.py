"""Exact displayed Python plus independent answers for all 50 solved approaches."""
import sys,json,random,itertools,copy,collections
payload=json.load(sys.stdin);checks=0

def check(value):
 global checks
 assert value
 checks+=1
compiled={}
for id,lesson in payload['lessons'].items():
 for mode,code in lesson['codes'].items():
  namespace={};exec(compile('\n'.join(code),id+'-'+mode,'exec'),namespace)
  compiled[id,mode]=namespace
for trace in payload['traces']:
 id,mode,args=trace['id'],trace['mode'],trace['args']; ns=compiled[id,mode]
 fn={'tries':'run_trie','segment-tree':'run_segment','fenwick-tree':'run_fenwick','graph-representations':'run_graph','bfs':'bfs'}[id]
 # The UI uses -1 only for an empty source; the Python empty graph returns before indexing it.
 observed=set()
 def tracer(frame,event,arg):
  if event=='line' and frame.f_code.co_filename==id+'-'+mode:observed.add(frame.f_lineno)
  return tracer
 sys.settrace(tracer)
 try:result=ns[fn](*copy.deepcopy(args))
 finally:sys.settrace(None)
 check(result==trace['result'])
 check(set(trace['lines'])<=observed)
# General implementations are tested beyond the browser's display caps.
for id,mode,fn in [('segment-tree','sum','run_segment'),('segment-tree','min','run_segment'),('fenwick-tree','sum','run_fenwick')]:
 nums=list(range(-20,30));commands=[]
 for i in range(len(nums)):commands.append(('set',i,50-i))
 commands += [('query' if id=='segment-tree' else 'range',0,len(nums))]
 result=compiled[id,mode][fn](nums,commands)
 check(result['outputs'][-1]==(min(result['values']) if mode=='min' else sum(result['values'])))

def components(n,edges,skip=None):
 rows=[[] for _ in range(n)]
 for i,(u,v) in enumerate(edges):
  if i!=skip:rows[u].append(v);rows[v].append(u)
 seen=set();count=0
 for start in range(n):
  if start in seen:continue
  count+=1;todo=[start];seen.add(start)
  while todo:
   for v in rows[todo.pop()]:
    if v not in seen:seen.add(v);todo.append(v)
 return count

def cases(fn):
 rng=random.Random(245)
 if fn=='common_prefix':
  for _ in range(80):
   words=[''.join(rng.choice('ab') for _ in range(rng.randrange(6))) for _ in range(rng.randrange(7))]
   result=''
   if words:
    for length in range(len(min(words,key=len))+1):
     if all(w.startswith(words[0][:length]) for w in words):result=words[0][:length]
   yield [words],result
 elif fn=='prefix_word':
  for sentence,word in [('i love eating burger','burg'),('hello world','x'),('a aa aaa','aa'),('hello','hello')]:
   yield [sentence,word],next((i for i,w in enumerate(sentence.split(),1) if w[:len(word)]==word),-1)
 elif fn=='trie_queries':
  for _ in range(50):
   commands=[(rng.choice(['insert','search','prefix']),rng.choice(['','a','ab','abc','b'])) for _ in range(20)];words=set();out=[]
   for op,w in commands:
    if op=='insert':words.add(w);out.append(None)
    elif op=='search':out.append(w in words)
    else:out.append(w=='' or any(x.startswith(w) for x in words))
   yield [commands],out
 elif fn=='replace_words':
  for _ in range(50):
   roots=rng.sample(['a','ab','b','ba','abc'],rng.randrange(6));words=[rng.choice(['a','aba','baa','abc','c']) for _ in range(6)]
   yield [roots,' '.join(words)],' '.join(next((w[:i] for i in range(1,len(w)+1) if w[:i] in roots),w) for w in words)
 elif fn=='find_words':
  # Enumerate all simple cell paths independently, not dictionary-prefix pruning.
  for _ in range(35):
   board=[[rng.choice('ab') for _ in range(3)] for _ in range(2)];texts=set()
   def extend(r,c,used,text):
    text+=board[r][c];texts.add(text)
    if len(text)==4:return
    for x,y in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:
     if 0<=x<2 and 0<=y<3 and (x,y) not in used:extend(x,y,used|{(x,y)},text)
   for r in range(2):
    for c in range(3):extend(r,c,{(r,c)},'')
   words=['a','b','ab','ba','aaa','aba','bbbb','abaa']
   yield [board,words],sorted(set(words)&texts)
  yield [[],['a']],[]
 elif fn=='immutable_sums':
  for _ in range(50):
   nums=[rng.randrange(-9,10) for _ in range(8)];queries=[sorted(rng.sample(range(8),2)) for _ in range(6)]
   yield [nums,queries],[sum(v for i,v in enumerate(nums) if l<=i<=r) for l,r in queries]
 elif fn=='pivot_index':
  for _ in range(80):
   nums=[rng.randrange(-3,4) for _ in range(rng.randrange(10))]
   yield [nums],next((i for i in range(len(nums)) if sum(v for j,v in enumerate(nums) if j<i)==sum(v for j,v in enumerate(nums) if j>i)),-1)
 elif fn in ['mutable_sums','fenwick_sums']:
  for _ in range(80):
   nums=[rng.randrange(-9,10) for _ in range(8)];a=nums[:];commands=[];out=[]
   for __ in range(20):
    if rng.randrange(2):
     i,v=rng.randrange(8),rng.randrange(-9,10);commands.append(('set',i,v));a[i]=v
    else:
     l,r=sorted(rng.sample(range(8),2));commands.append(('sum',l,r));out.append(sum(v for i,v in enumerate(a) if l<=i<=r))
   yield [nums,commands],out
 elif fn=='flight_bookings':
  for _ in range(60):
   n=rng.randrange(1,9);bookings=[]
   for __ in range(8):
    a,b=sorted([rng.randrange(1,n+1),rng.randrange(1,n+1)]);bookings.append([a,b,rng.randrange(1,10)])
   yield [bookings,n],[sum(seats for a,b,seats in bookings if a<=i<=b) for i in range(1,n+1)]
 elif fn=='smaller_after':
  for _ in range(100):
   nums=[rng.randrange(-5,6) for _ in range(rng.randrange(15))]
   yield [nums],[sum(v<nums[i] for v in nums[i+1:]) for i in range(len(nums))]
 elif fn in ['running_sum','highest_altitude']:
  for _ in range(70):
   nums=[rng.randrange(-5,6) for _ in range(rng.randrange(15))];prefix=list(itertools.accumulate(nums))
   yield [nums],prefix if fn=='running_sum' else max([0]+prefix)
 elif fn=='count_teams':
  for _ in range(80):
   nums=rng.sample(range(20),rng.randrange(10))
   yield [nums],sum(a<b<c or a>b>c for a,b,c in itertools.combinations(nums,3))
 elif fn=='reverse_pairs':
  for _ in range(100):
   nums=[rng.randrange(-20,21) for _ in range(rng.randrange(15))]
   yield [nums],sum(a>2*b for a,b in itertools.combinations(nums,2))
 elif fn=='star_center':
  for n in range(3,9):
   for center in range(n):
    edges=[[center,i] if i%2 else [i,center] for i in range(n) if i!=center];rng.shuffle(edges)
    yield [edges],center
 elif fn=='valid_path':
  for _ in range(70):
   n=rng.randrange(1,9);edges=[[rng.randrange(n),rng.randrange(n)] for _ in range(12)];s,t=rng.randrange(n),rng.randrange(n)
   distance=[[i==j for j in range(n)] for i in range(n)]
   for a,b in edges:distance[a][b]=distance[b][a]=True
   for k in range(n):
    for i in range(n):
     for j in range(n):distance[i][j]|=distance[i][k] and distance[k][j]
   yield [n,edges,s,t],distance[s][t]
 elif fn=='provinces':
  for _ in range(60):
   n=rng.randrange(9);edges=[(u,v) for u in range(n) for v in range(u+1,n) if rng.randrange(3)==0];matrix=[[int(i==j or (min(i,j),max(i,j)) in edges) for j in range(n)] for i in range(n)]
   yield [matrix],components(n,edges)
 elif fn=='all_rooms':
  for _ in range(70):
   n=rng.randrange(1,9);rooms=[[v for v in range(n) if rng.randrange(4)==0] for _ in range(n)];distance=[[i==j or j in rooms[i] for j in range(n)] for i in range(n)]
   for k in range(n):
    for i in range(n):
     for j in range(n):distance[i][j]|=distance[i][k] and distance[k][j]
   yield [rooms],all(distance[0])
 elif fn=='bridges':
  for _ in range(70):
   n=rng.randrange(1,9);edges=[(u,v) for u in range(n) for v in range(u+1,n) if rng.randrange(3)==0];base=components(n,edges)
   yield [n,edges],sorted([list(e) for i,e in enumerate(edges) if components(n,edges,i)>base])
 elif fn in ['flood_fill','oranges','binary_path']:
  for _ in range(65):
   rows,cols=rng.randrange(1,4),rng.randrange(1,4)
   grid=[[rng.randrange(3 if fn=='oranges' else 2) for _ in range(cols)] for _ in range(rows)]
   if fn=='flood_fill':
    sr,sc,color=rng.randrange(rows),rng.randrange(cols),rng.randrange(3);old=grid[sr][sc];component={(sr,sc)}
    for __ in range(rows*cols):component|={(r,c) for r in range(rows) for c in range(cols) if grid[r][c]==old and any((r+dr,c+dc) in component for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)])}
    out=[[color if (r,c) in component else grid[r][c] for c in range(cols)] for r in range(rows)];yield [grid,sr,sc,color],out
   elif fn=='oranges':
    rotten={(r,c) for r in range(rows) for c in range(cols) if grid[r][c]==2};fresh={(r,c) for r in range(rows) for c in range(cols) if grid[r][c]==1};time=0
    while fresh:
     new={x for x in fresh if any((x[0]+dr,x[1]+dc) in rotten for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)])}
     if not new:time=-1;break
     fresh-=new;rotten|=new;time+=1
    yield [grid],time
   else:
    cells=[(r,c) for r in range(rows) for c in range(cols) if grid[r][c]==0];index={p:i for i,p in enumerate(cells)};size=len(cells);dist=[[0 if i==j else 1 if max(abs(a[0]-b[0]),abs(a[1]-b[1]))==1 else 999 for j,b in enumerate(cells)] for i,a in enumerate(cells)]
    for k in range(size):
     for i in range(size):
      for j in range(size):dist[i][j]=min(dist[i][j],dist[i][k]+dist[k][j])
    answer=dist[index[0,0]][index[rows-1,cols-1]]+1 if (0,0) in index and (rows-1,cols-1) in index else 1000
    yield [grid],answer if answer<1000 else -1
 elif fn=='min_depth':
  # These cases use a separate node model accepted by either displayed class.
  class Node:
   def __init__(self):self.left=self.right=None
  for _ in range(60):
   nodes=[Node() for _ in range(rng.randrange(16))]
   for i in range(1,len(nodes)):
    while True:
     parent=rng.choice(nodes[:i]);side=rng.choice(['left','right'])
     if getattr(parent,side) is None:setattr(parent,side,nodes[i]);break
   if not nodes:yield [None],0;continue
   stack=[(nodes[0],1)];depths=[]
   while stack:
    node,d=stack.pop()
    if node.left is None and node.right is None:depths.append(d)
    for child in [node.left,node.right]:
     if child:stack.append((child,d+1))
   yield [nodes[0]],min(depths)
 elif fn=='ladder_length':
  universe=[''.join(p) for p in itertools.product('ab',repeat=3)]
  for _ in range(60):
   begin,end=rng.choice(universe),rng.choice(universe);words=rng.sample(universe,rng.randrange(9));d={begin:1}
   for __ in range(9):
    for a in list(d):
     for b in words:
      if sum(x!=y for x,y in zip(a,b))==1:d[b]=min(d.get(b,999),d[a]+1)
   yield [begin,end,words],1 if begin==end else d.get(end,0) if end in words else 0
 else:raise AssertionError('missing independent cases: '+fn)
for id,lesson in payload['lessons'].items():
 for solution in lesson['solutions']:
  for field in ['bruteCode','optimalCode']:
   ns={};exec(solution[field],ns)
   for args,expected in cases(solution['fn']):
    copied=copy.deepcopy(args);before=copy.deepcopy(copied);actual=ns[solution['fn']](*copied)
    assert actual==expected,(id,solution['fn'],field,args,actual,expected)
    checks+=1
    if solution['fn']!='min_depth':check(copied==before)
# A long valid network must not depend on Python recursion depth.
bridge_solution=next(s for s in payload['lessons']['graph-representations']['solutions'] if s['fn']=='bridges')
ns={};exec(bridge_solution['optimalCode'],ns)
chain=[[i,i+1] for i in range(2499)]
check(ns['bridges'](2500,chain)==chain)
# Execute the static usage snippets embedded in each HTML file.
import pathlib,re,html,contextlib,io
for id in payload['lessons']:
 text=(pathlib.Path(__file__).resolve().parent.parent/(id+'.html')).read_text()
 example=html.unescape(re.search(r'USAGE WITH THE NAMED MODE</div><pre><code>(.*?)</code>',text,re.S).group(1))
 ns=dict(compiled[id,next(iter(payload['lessons'][id]['codes']))]);output=io.StringIO()
 with contextlib.redirect_stdout(output):exec(example,ns)
 expected={'tries':"['cart']\n[True, True, True]\n",'segment-tree':'[8, None, 12]\n','fenwick-tree':'[8, None, 10]\n','graph-representations':'[[0, 2], True, [0]]\n','bfs':'[0, 1, 1, 2]\n[0, 1, 3]\n'}[id]
 check(output.getvalue()==expected)
print(f'{checks} independent Python model, executed-line, solved-approach, and static-example checks passed.')
