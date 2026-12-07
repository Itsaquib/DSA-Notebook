"""Exact lesson Python, line tracing, independent answers and all 100 worked approaches."""
import copy, html, io, itertools, json, math, random, re, sys
from collections import deque
from contextlib import redirect_stdout
from pathlib import Path
from types import SimpleNamespace

payload=json.load(sys.stdin)
checks=0

def eq(a,b,context=''):
    global checks
    assert a==b, (context,a,b)
    checks+=1

def plain(value):
    return json.loads(json.dumps(value))

functions={'floyd-warshall':'floyd_warshall','zero-one-bfs':'zero_one_bfs','a-star':'a_star','union-find':'union_find','kruskal':'kruskal','prim':'prim','scc':'kosaraju','bridges':'bridges_and_points','divide-conquer':'maximum_subarray'}
compiled={}
for trace in payload['traces']:
    id,mode=trace['id'],trace['mode']
    key=id,mode
    if key not in compiled:
        text='\n'.join(payload['lessons'][id]['codes'][mode])
        filename=f'<{id}:{mode}>'
        compiled[key]=compile(text,filename,'exec'),filename
    code,filename=compiled[key]
    visited=set()
    def tracer(frame,event,arg):
        if event=='line' and frame.f_code.co_filename==filename:
            visited.add(frame.f_lineno)
        return tracer
    namespace={}
    sys.settrace(tracer)
    try:
        exec(code,namespace)
        name=mode if id=='backtracking' else functions[id]
        got=namespace[name](*copy.deepcopy(trace['args']))
    finally:
        sys.settrace(None)
    eq(plain(got),trace['result'],(id,mode,trace['args']))
    eq(set(trace['lines'])-visited,set(),(id,mode,'highlighted line did not execute'))

# Independent definitions used by the worked-problem fixtures.
def reach(n,edges,source):
    adj=[[] for _ in range(n)]
    for u,v,*_ in edges:adj[u].append(v)
    seen={source};todo=[source]
    while todo:
        for v in adj[todo.pop()]:
            if v not in seen:seen.add(v);todo.append(v)
    return seen

def distances(n,edges,source,undirected=False):
    d=[math.inf]*n;d[source]=0
    # Frozen relaxation makes a definition independent of the heap/deque examples.
    arcs=list(edges)+([(v,u,w) for u,v,w in edges] if undirected else [])
    for _ in range(n-1):
        old=d.copy()
        for u,v,w in arcs:d[v]=min(d[v],old[u]+w)
    return d

def component_sets(n,edges):
    arcs=[(u,v) for u,v,*_ in edges]+[(v,u) for u,v,*_ in edges]
    groups=[];seen=set()
    for u in range(n):
        if u not in seen:
            group=reach(n,arcs,u);seen|=group;groups.append(group)
    return groups

def spanning_trees(n,edges):
    best=math.inf;trees=[]
    for ids in itertools.combinations(range(len(edges)),max(0,n-1)):
        arcs=[edges[i] for i in ids]
        if len(component_sets(n,arcs))<=1:
            cost=sum(e[2] for e in arcs)
            if cost<best:best=cost;trees=[set(ids)]
            elif cost==best:trees.append(set(ids))
    return best,trees

def grid_cost(grid,arrow=False):
    rows,cols=len(grid),len(grid[0]);edges=[]
    for r in range(rows):
        for c in range(cols):
            for k,(dr,dc) in enumerate(((0,1),(0,-1),(1,0),(-1,0)),1):
                nr,nc=r+dr,c+dc
                if 0<=nr<rows and 0<=nc<cols:
                    w=int(grid[r][c]!=k) if arrow else grid[nr][nc]
                    edges.append((r*cols+c,nr*cols+nc,w))
    return distances(rows*cols,edges,0)[-1]

def side_answer(obstacles):
    n=len(obstacles);edges=[]
    for p in range(n):
        for lane in range(3):
            if obstacles[p]==lane+1:continue
            if p+1<n and obstacles[p+1]!=lane+1:edges.append((p*3+lane,(p+1)*3+lane,0))
            for other in range(3):
                if other!=lane and obstacles[p]!=other+1:edges.append((p*3+lane,p*3+other,1))
    return min(distances(n*3,edges,1)[-3:])

def binary_answer(grid):
    n=len(grid)
    if not n or grid[0][0] or grid[-1][-1]:return -1
    q=deque([(0,0,1)]);seen={(0,0)}
    while q:
        r,c,d=q.popleft()
        if r==c==n-1:return d
        for dr in (-1,0,1):
            for dc in (-1,0,1):
                nr,nc=r+dr,c+dc
                if (dr or dc) and 0<=nr<n and 0<=nc<n and not grid[nr][nc] and (nr,nc) not in seen:
                    seen.add((nr,nc));q.append((nr,nc,d+1))
    return -1

def effort_answer(grid):
    rows,cols=len(grid),len(grid[0]);edges=[]
    for r in range(rows):
        for c in range(cols):
            for dr,dc in ((0,1),(1,0)):
                nr,nc=r+dr,c+dc
                if nr<rows and nc<cols:edges.append((r*cols+c,nr*cols+nc,abs(grid[r][c]-grid[nr][nc])))
    for threshold in sorted({0}|{e[2] for e in edges}):
        allowed=[e for e in edges if e[2]<=threshold]
        if len(component_sets(rows*cols,allowed)[0])==rows*cols or rows*cols-1 in next(g for g in component_sets(rows*cols,allowed) if 0 in g):return threshold

def cycle_exists(n,edges):
    return any(u in reach(n,edges,v) for u,v in edges)

def longest_answer(edges):
    best=-1
    for root in range(len(edges)):
        path=[];u=root
        while u!=-1 and u not in path:path.append(u);u=edges[u]
        if u!=-1:best=max(best,len(path)-path.index(u))
    return best

def normalize(slug,value):
    if slug in ('subsets','permutations'):return sorted(map(tuple,value))
    if slug=='n-queens':return sorted(map(tuple,value))
    if slug=='critical-connections-in-a-network':return sorted(tuple(sorted(e)) for e in value)
    if slug=='find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree':return [sorted(g) for g in value]
    if slug=='binary-watch':return sorted(value)
    return value

fixtures={}
def case(slug,args,expected):fixtures.setdefault(slug,[]).append((args,expected))
rng=random.Random(98731)
for _ in range(22):
    n=rng.randrange(1,6)
    pairs=[(u,v) for u in range(n) for v in range(u+1,n) if rng.randrange(2)]
    s,t=rng.randrange(n),rng.randrange(n)
    case('find-if-path-exists-in-graph',[n,pairs,s,t],t in reach(n,pairs+[(v,u) for u,v in pairs],s))
    matrix=[[int(u==v or (min(u,v),max(u,v)) in pairs) for v in range(n)] for u in range(n)]
    case('number-of-provinces',[matrix],len(component_sets(n,pairs)))
    weighted=[(u,v,rng.randrange(1,7)) for u,v in pairs]
    threshold=rng.randrange(8)
    counts=[sum(v!=u and d<=threshold for v,d in enumerate(distances(n,weighted,u,True))) for u in range(n)]
    case('find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',[n,weighted,threshold],min(range(n),key=lambda u:(counts[u],-u)))
    queries=[(u,v) for u in range(n) for v in range(n) if u!=v]
    case('course-schedule-iv',[n,pairs,queries],[v in reach(n,pairs,u) for u,v in queries])
    cyclic=[(u,v) for u in range(n) for v in range(n) if rng.randrange(5)==0]
    case('course-schedule',[n,cyclic],not cycle_exists(n,cyclic))
    graph=[[v for u,v in cyclic if u==x] for x in range(n)]
    safe=set()
    while True:
        updated=safe|{u for u in range(n) if set(graph[u])<=safe}
        if updated==safe:break
        safe=updated
    case('find-eventual-safe-states',[graph],sorted(safe))
    functional=[rng.randrange(-1,n) for _ in range(n)]
    case('longest-cycle-in-a-graph',[functional],longest_answer(functional))
    values=[rng.randrange(-8,9) for _ in range(rng.randrange(1,9))]
    case('maximum-subarray',[values],max(sum(values[i:j]) for i in range(len(values)) for j in range(i+1,len(values)+1)))
    case('sort-an-array',[values],sorted(values))
    lower,upper=sorted((rng.randrange(-9,10),rng.randrange(-9,10)))
    case('count-of-range-sum',[values,lower,upper],sum(lower<=sum(values[i:j])<=upper for i in range(len(values)) for j in range(i+1,len(values)+1)))
    chips=[rng.randrange(1,10) for _ in range(rng.randrange(1,8))]
    case('minimum-cost-to-move-chips-to-the-same-position',[chips],min(sum((p-target)%2 for p in chips) for target in chips))
    x,y=rng.randrange(5),rng.randrange(5);points=[[rng.randrange(5),rng.randrange(5)] for _ in range(rng.randrange(7))]
    valid=[(abs(a-x)+abs(b-y),i) for i,(a,b) in enumerate(points) if a==x or b==y]
    case('find-nearest-point-that-has-the-same-x-or-y-coordinate',[x,y,points],min(valid)[1] if valid else -1)
    r,c=rng.randrange(1,4),rng.randrange(1,4)
    obstacles=[[rng.randrange(2) for _ in range(c)] for _ in range(r)];obstacles[0][0]=obstacles[-1][-1]=0
    case('minimum-obstacle-removal-to-reach-corner',[obstacles],grid_cost(obstacles))
    arrows=[[rng.randrange(1,5) for _ in range(c)] for _ in range(r)]
    case('minimum-cost-to-make-at-least-one-valid-path-in-a-grid',[arrows],grid_cost(arrows,True))
    heights=[[rng.randrange(6) for _ in range(c)] for _ in range(r)]
    case('path-with-minimum-effort',[heights],effort_answer(heights))
    square=[[rng.randrange(2) for _ in range(3)] for _ in range(3)]
    case('shortest-path-in-binary-matrix',[square],binary_answer(square))
    road=[0]+[rng.randrange(4) for _ in range(rng.randrange(8))]+[0]
    case('minimum-sideway-jumps',[road],side_answer(road))
    majority=rng.randrange(5);a=[majority]*5+[rng.randrange(5) for _ in range(4)];rng.shuffle(a)
    case('majority-element',[a],majority)
for trust,n,expected in [([],1,1),([(1,3),(2,3)],3,3),([(1,2),(2,1)],2,-1),([],3,-1)]:case('find-the-town-judge',[n,trust],expected)
for edges,center in [([(1,2),(2,3)],2),([(5,1),(5,2),(3,5),(4,5)],5)]:case('find-center-of-star-graph',[edges],center)
for n in range(1,5):
    for _ in range(10):
        points=[[rng.randrange(-3,4),rng.randrange(-3,4)] for _ in range(n)]
        e=[(u,v,abs(points[u][0]-points[v][0])+abs(points[u][1]-points[v][1])) for u in range(n) for v in range(u+1,n)]
        case('min-cost-to-connect-all-points',[points],spanning_trees(n,e)[0])
        roads=[(u,v,rng.randrange(1,7)) for u in range(n) for v in range(u+1,n) if rng.randrange(2)]
        best,_trees=spanning_trees(n,roads)
        case('connecting-cities-with-minimum-cost',[n,[(u+1,v+1,w) for u,v,w in roads]],-1 if best==math.inf else best)
        complete=[(u,v,rng.randrange(1,5)) for u in range(n) for v in range(u+1,n)]
        _cost,trees=spanning_trees(n,complete)
        common=set.intersection(*trees);some=set.union(*trees)
        case('find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree',[n,complete],[sorted(common),sorted(some-common)])
        graph=[(u,v) for u in range(n) for v in range(u,n) if rng.randrange(3)==0]
        if n>1 and rng.randrange(2):graph+=[(0,1),(0,1)]
        count=len(component_sets(n,graph))
        critical=[list(e) for i,e in enumerate(graph) if len(component_sets(n,graph[:i]+graph[i+1:]))>count]
        case('critical-connections-in-a-network',[n,graph],critical)
for _ in range(25):
    n=4;edges=[(u,v,rng.randrange(6)) for u in range(n) for v in range(n) if u!=v and rng.randrange(3)==0][:7]
    best=math.inf
    for mask in range(1<<len(edges)):
        arcs=[e for i,e in enumerate(edges) if mask>>i&1]
        if 3 in reach(n,arcs,0) and 3 in reach(n,arcs,1):best=min(best,sum(e[2] for e in arcs))
    case('minimum-weighted-subgraph-with-the-required-paths',[n,edges,0,1,3],-1 if best==math.inf else best)
for n in range(1,5):
    for _ in range(8):
        edges=[(rng.randrange(1,4),rng.randrange(1,n+1),rng.randrange(1,n+1)) for _ in range(rng.randrange(8))]
        best=math.inf
        for mask in range(1<<len(edges)):
            kept=[e for i,e in enumerate(edges) if mask>>i&1]
            if all(len(component_sets(n,[(u-1,v-1) for t,u,v in kept if t in (user,3)]))==1 for user in (1,2)):best=min(best,len(kept))
        case('remove-max-number-of-edges-to-keep-graph-fully-traversable',[n,edges],-1 if best==math.inf else len(edges)-best)
for e in [[(1,2),(1,3),(2,3)],[(1,2),(2,3),(3,4),(1,4),(1,5)]]:
    n=len(e)
    redundant=next(list(e[i]) for i in range(len(e)-1,-1,-1) if len(component_sets(n,[(u-1,v-1) for j,(u,v) in enumerate(e) if j!=i]))==1)
    case('redundant-connection',[e],redundant)
for begin,end,words,result in [('hit','cog',['hot','dot','dog','lot','log','cog'],5),('hit','cog',['hot','dot'],0),('a','c',['a','b','c'],2)]:case('word-ladder',[begin,end,words],result)
for n in range(0,7):
    nums=list(range(n))
    case('subsets',[nums],[list(p) for k in range(n+1) for p in itertools.combinations(nums,k)])
    if n<=5:case('permutations',[nums],[list(p) for p in itertools.permutations(nums)])
    case('sum-of-all-subset-xor-totals',[nums],sum(__import__('functools').reduce(lambda x,y:x^y,p,0) for k in range(n+1) for p in itertools.combinations(nums,k)))
for count in range(11):case('binary-watch',[count],[f'{h}:{m:02d}' for h in range(12) for m in range(60) if (bin(h)+bin(m)).count('1')==count])
for n in range(1,6):
    boards=[]
    for cols in itertools.permutations(range(n)):
        if len({r-c for r,c in enumerate(cols)})==n and len({r+c for r,c in enumerate(cols)})==n:boards.append(['.'*c+'Q'+'.'*(n-c-1) for c in cols])
    case('n-queens',[n],boards)
# Tree examples are constructed afresh per approach, preserving identity/empty-child semantics.
def tree(shape):
    return None if shape is None else SimpleNamespace(val=shape[0],left=tree(shape[1]),right=tree(shape[2]))
tree_cases=[(None,0,0),((1,None,None),1,1),((1,(2,(3,None,None),None),(4,None,None)),2,3),((1,None,(2,None,(3,None,None))),3,3)]
approaches=0
for id,lesson in payload['lessons'].items():
    for solution in lesson['solutions']:
        slug=solution['slug']
        for kind in ('bruteCode','optimalCode'):
            ns={};exec(compile(solution[kind],f'<{id}:{slug}:{kind}>','exec'),ns)
            name=solution.get('fn') or {'subsets':'subsets','n-queens':'solve_n_queens'}[slug]
            fn=ns[name]
            if slug in ('minimum-depth-of-binary-tree','maximum-depth-of-binary-tree'):
                for shape,mind,maxd in tree_cases:eq(fn(tree(shape)),mind if slug.startswith('minimum') else maxd,(id,slug,kind))
            else:
                assert slug in fixtures,slug
                for args,want in fixtures[slug]:eq(normalize(slug,fn(*copy.deepcopy(args))),normalize(slug,want),(id,slug,kind,args))
            approaches+=1
# Copy/paste usage examples run with the first-mode listing exactly as shipped.
for id,lesson in payload['lessons'].items():
    page=(Path(__file__).resolve().parent.parent/(id+'.html')).read_text()
    usage=html.unescape(re.search(r'PYTHON / FIRST-MODE USAGE</div><pre><code>(.*?)</code>',page,re.S)[1])
    ns={};exec('\n'.join(next(iter(lesson['codes'].values()))),ns)
    with redirect_stdout(io.StringIO()):exec(usage,ns)
    eq(True,True,(id,'usage'))
# General displayed Python remains useful beyond the bounded teaching inputs.
namespace_for = {}
for id,lesson in payload['lessons'].items():
    namespace_for[id] = {}
    exec('\n'.join(next(iter(lesson['codes'].values()))), namespace_for[id])
n=1500
answer=namespace_for['scc']['kosaraju'](n,[(u,u+1) for u in range(n-1)])
eq(answer['groups'],[[u] for u in range(n)],'iterative SCC long chain')
eq(answer['condensation'],[[u,u+1] for u in range(n-1)])
n=3000
answer=namespace_for['zero-one-bfs']['zero_one_bfs'](n,[(u,u+1,u%2) for u in range(n-1)],0,n-1)
eq(answer['distance'][-1],(n-1)//2)
eq(answer['path'],list(range(n)))
answer=namespace_for['union-find']['union_find'](2000,[('union',0,u) for u in range(1,2000)]+[('find',1999)])
eq(answer['components'],1)
eq(answer['size'][0],2000)
for id in ('kruskal','prim'):
    edges=[(u,u+1,u%7-3) for u in range(1499)]
    answer=namespace_for[id][id](1500,edges)
    eq((answer['cost'],len(answer['edges']),answer['connected']),(sum(w for u,v,w in edges),1499,True))
answer=namespace_for['bridges']['bridges_and_points'](200,[(u,u+1) for u in range(199)])
eq(answer['bridge_ids'],list(range(199)))
eq(answer['points'],list(range(1,199)))
answer=namespace_for['divide-conquer']['maximum_subarray']([-1]*1001)
eq((answer['sum'],answer['start'],answer['end'],answer['calls']),(-1,0,1,2001))
eq(len(namespace_for['backtracking']['subsets'](list(range(9)))),512)
ns={};exec('\n'.join(payload['lessons']['backtracking']['codes']['permutations']),ns)
eq(len(ns['permutations'](list(range(6)))),720)
answer=namespace_for['floyd-warshall']['floyd_warshall'](12,[(u,u+1,-1) for u in range(11)],0,11)
eq((answer['distance'][0][-1],answer['path']),(-11,list(range(12))))
answer=namespace_for['a-star']['a_star'](['.'*8]*8,[7,0],[7,7])
eq(answer['cost'],7)
eq(approaches,100)
print(f'{checks} Python checks passed: exact results/lines, independent worked answers, all {approaches} approaches and usage examples.')
