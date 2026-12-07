"""Exact displayed Python, independent signed-route answers, and solved-problem oracles."""
import collections, contextlib, copy, heapq, html, io, itertools, json, pathlib, random, re, sys
data=json.load(sys.stdin); checks=0
def check(value):
    global checks
    assert value
    checks+=1
compiled={}
for mode,code in data['codes'].items():
    namespace={};exec(compile('\n'.join(code),'bellman-'+mode,'exec'),namespace);compiled[mode]=namespace
for trace in data['traces']:
    mode=trace['mode'];observed=set()
    def tracer(frame,event,arg):
        if event=='line' and frame.f_code.co_filename=='bellman-'+mode:observed.add(frame.f_lineno)
        return tracer
    sys.settrace(tracer)
    try:result=compiled[mode]['bellman_ford'](*copy.deepcopy(trace['args']))
    finally:sys.settrace(None)
    check(result==trace['result']);check(set(trace['lines'])<=observed)
# General Python is not constrained by the eight-vertex display cap.
for mode,namespace in compiled.items():
    result=namespace['bellman_ford'](30,[(i,i+1,-1) for i in range(29)],0,29)
    check(result['distance'][-1]==-29 and result['path']==list(range(30)))
    for args in [(1,[(0,0,-1)],0,0),(4,[(1,2,-3),(2,1,1)],0,2)]:
        result=namespace['bellman_ford'](*args)
        check(result['path_status']==('unbounded' if args[0]==1 else 'unreachable'))
    for args in [(2,[(0,2,1)],0),(2,[(0,1,1.5)],0),(2,[],None),(0,[],0),(2,[],0,2),(-1,[],None)]:
        try:namespace['bellman_ford'](*args)
        except (ValueError,TypeError):checks+=1
        else:raise AssertionError('Invalid general contract accepted')
functions=[]
for solution in data['solutions']:
    pair=[]
    for code in [solution['bruteCode'],solution['optimalCode']]:
        namespace={};exec(code,namespace);pair.append(namespace)
    functions.append(pair)
rng=random.Random(77127)
for n in range(1,9):
    for sample in range(18):
        edges=[(u,v) for u in range(n) for v in range(u,n) if rng.randrange(4)==0]
        source,destination=rng.randrange(n),rng.randrange(n)
        reach=[[i==j for j in range(n)] for i in range(n)]
        for u,v in edges:reach[u][v]=reach[v][u]=True
        for k in range(n):
            for u in range(n):
                for v in range(n):reach[u][v]|=reach[u][k] and reach[k][v]
        for name,namespace in zip(['path_exists_brute','path_exists'],functions[0]):check(namespace[name](n,edges,source,destination)==reach[source][destination])
for n in range(2,12):
    for sample in range(15):
        costs=[rng.randrange(12) for _ in range(n)]
        best=[0,0]+[None]*(n-1)
        for i in range(2,n+1):best[i]=min(best[i-1]+costs[i-1],best[i-2]+costs[i-2])
        for name,namespace in zip(['stair_cost_brute','stair_cost'],functions[1]):check(namespace[name](costs)==best[n])
# Independent expanded-state heap for bounded flights, not repeated edge passes.
for n in range(2,6):
    for sample in range(35):
        flights=[(u,v,rng.randrange(1,15)) for u in range(n) for v in range(n) if u!=v and rng.randrange(4)==0]
        src,dst=rng.sample(range(n),2);k=rng.randrange(n)
        heap=[(0,src,0)];seen=set();expected=-1
        while heap:
            cost,u,hops=heapq.heappop(heap)
            if (u,hops) in seen:continue
            seen.add((u,hops))
            if u==dst:expected=cost;break
            if hops<k+1:
                for a,b,price in flights:
                    if a==u:heapq.heappush(heap,(cost+price,b,hops+1))
        for name,namespace in zip(['cheapest_flight_brute','cheapest_flight'],functions[2]):check(namespace[name](n,flights,src,dst,k)==expected)
# Floyd-Warshall independently checks the nonnegative network-delay problem.
for n in range(1,7):
    for sample in range(30):
        times=[(u+1,v+1,rng.randrange(8)) for u in range(n) for v in range(n) if u!=v and rng.randrange(4)==0]
        dist=[[0 if u==v else float('inf') for v in range(n)] for u in range(n)]
        for u,v,w in times:dist[u-1][v-1]=min(dist[u-1][v-1],w)
        for k in range(n):
            for u in range(n):
                for v in range(n):dist[u][v]=min(dist[u][v],dist[u][k]+dist[k][v])
        source=rng.randrange(n)+1;expected=max(dist[source-1]);expected=-1 if expected==float('inf') else expected
        for name,namespace in zip(['network_delay_brute','network_delay'],functions[3]):check(namespace[name](times,n,source)==expected)
# Heap search over (vertex,time) checks time-expanded DP on tiny bounded graphs.
for n in range(2,5):
    for sample in range(45):
        roads=[(u,v,rng.randrange(1,5)) for u in range(n) for v in range(u+1,n) if rng.randrange(3)==0]
        if roads and sample%3==0:roads.append((roads[0][0],roads[0][1],rng.randrange(1,5)))
        fees=[rng.randrange(1,10) for _ in range(n)];budget=rng.randrange(1,8)
        heap=[(fees[0],0,0)];seen=set();expected=-1
        while heap:
            cost,u,time=heapq.heappop(heap)
            if (u,time) in seen:continue
            seen.add((u,time))
            if u==n-1:expected=cost;break
            for a,b,duration in roads:
                if a==u or b==u:
                    v=b if a==u else a
                    if time+duration<=budget:heapq.heappush(heap,(cost+fees[v],v,time+duration))
        for name,namespace in zip(['timed_cost_brute','timed_cost'],functions[4]):check(namespace[name](budget,roads,fees)==expected)
page=(pathlib.Path(__file__).parent.parent/'bellman-ford.html').read_text(encoding='utf-8')
examples=re.findall(r'<pre><code>(.*?)</code></pre>',page,re.S)
for example in examples:
    namespace=dict(compiled['in-place'])
    with contextlib.redirect_stdout(io.StringIO()):exec(html.unescape(example),namespace)
    check(namespace['answer']['distance']==[0,4,1,3,4,None])
print(f'{checks} exact-Python result, code-line, solved-problem, contract, and usage checks passed.')
print(f"{data['summary']['traces']} traces and {data['summary']['jsChecks']} JavaScript invariants passed.")
