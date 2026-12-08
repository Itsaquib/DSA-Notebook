"""Exact displayed Python, executed highlights, independent worked answers and certificates."""
import copy,html,io,itertools,json,math,random,re,sys
from collections import Counter,deque
from builtins import id as object_id
from contextlib import redirect_stdout
from functools import lru_cache,reduce
from pathlib import Path

payload=json.load(sys.stdin);checks=0

def eq(a,b,context=''):
    global checks
    assert a==b,(context,a,b)
    checks+=1

def check(value,context=''):
    global checks
    assert value,context
    checks+=1

functions=dict(zip(['greedy','dp-grid','dp-knapsack','dp-lcs','dp-edit-distance','dp-lis','dp-interval','dp-tree','dp-bitmask','dp-digit','bit-manipulation','math-gcd','math-sieve','math-modular','math-fast-power','math-combinatorics','kmp','rabin-karp','z-algorithm'],['select_intervals','minimum_grid_path','knapsack','lcs','edit_distance','lis','matrix_chain','tree_independent_set','tsp','count_digit_sum','bit_operations','extended_gcd','sieve','modular_operations','modular_power','combinations','kmp','rabin_karp','z_search']))
compiled={}
for trace in payload['traces']:
    id,mode=trace['id'],trace['mode'];key=id,mode
    if key not in compiled:
        filename=f'<{id}:{mode}>';compiled[key]=compile('\n'.join(payload['lessons'][id]['codes'][mode]),filename,'exec'),filename
    code,filename=compiled[key];visited=set();namespace={}
    def tracer(frame,event,arg):
        if event=='line' and frame.f_code.co_filename==filename:visited.add(frame.f_lineno)
        return tracer
    sys.settrace(tracer)
    try:
        exec(code,namespace)
        fn=functions.get(id) if id!='dp-1d' else 'climb_stairs' if mode=='stairs' else 'house_robber'
        result=namespace[fn](*copy.deepcopy(trace['args']))
    finally:sys.settrace(None)
    eq(json.loads(json.dumps(result)),trace['result'],(id,mode,trace['args']))
    eq(set(trace['lines'])-visited,set(),(id,mode,'unexecuted highlight'))

# Oracle helpers use definitions, enumerated choices and independent graph searches.
def subsets(values):
    return (tuple(values[i] for i in range(len(values)) if mask>>i&1) for mask in range(1<<len(values)))

def is_subsequence(s,t):
    remaining=iter(t)
    return all(char in remaining for char in s)

def lcs_length(a,b):
    candidates={''.join(part) for part in subsets(a)}
    return max((len(part) for part in candidates if is_subsequence(part,b)),default=0)

def edit_graph(a,b,replace=True):
    import heapq
    heap=[(0,0,0)];seen=set()
    while heap:
        cost,i,j=heapq.heappop(heap)
        if (i,j) in seen:continue
        seen.add((i,j))
        if i==len(a) and j==len(b):return cost
        if i<len(a):heapq.heappush(heap,(cost+1,i+1,j))
        if j<len(b):heapq.heappush(heap,(cost+1,i,j+1))
        if i<len(a) and j<len(b) and (replace or a[i]==b[j]):heapq.heappush(heap,(cost+(a[i]!=b[j]),i+1,j+1))

def grid_paths(g):
    rows,cols=len(g),len(g[0]);values=[]
    for down_positions in itertools.combinations(range(rows+cols-2),rows-1):
        r=c=0;path=[g[0][0]]
        for step in range(rows+cols-2):
            if step in down_positions:r+=1
            else:c+=1
            path.append(g[r][c])
        values.append(path)
    return values

def coin_min(coins,amount):
    queue=deque([(0,0)]);seen={0}
    while queue:
        value,distance=queue.popleft()
        if value==amount:return distance
        for coin in coins:
            following=value+coin
            if following<=amount and following not in seen:seen.add(following);queue.append((following,distance+1))
    return -1

def candy_answer(ratings):
    @lru_cache(None)
    def need(i):
        return 1+max((need(j) for j in (i-1,i+1) if 0<=j<len(ratings) and ratings[j]<ratings[i]),default=0)
    return sum(need(i) for i in range(len(ratings)))

def robber(nums):return max((sum(x for i,x in enumerate(nums) if mask>>i&1) for mask in range(1<<len(nums)) if not mask&(mask<<1)),default=0)
def prime(n):return n>=2 and all(n%d for d in range(2,math.isqrt(n)+1))
def all_matches(s,p):return [i for i in range(len(s)-len(p)+1) if s[i:i+len(p)]==p]
fixtures={}
def case(slug,args,want):fixtures.setdefault(slug,[]).append((args,want))
rng=random.Random(991727)
for run in range(18):
    n=rng.randrange(0,8);values=[rng.randrange(-5,9) for _ in range(n)];positive=[rng.randrange(1,9) for _ in range(n)]
    ratings=[rng.randrange(5) for _ in range(n)]
    case('candy',[ratings],candy_answer(ratings));case('house-robber',[values],robber(values))
    prices=[rng.randrange(10) for _ in range(n)];single=max([0]+[prices[j]-prices[i] for i in range(n) for j in range(i+1,n)])
    two=max([single]+[prices[b]-prices[a]+prices[d]-prices[c] for a,b,c,d in itertools.combinations(range(n),4)])
    case('best-time-to-buy-and-sell-stock',[prices],single);case('best-time-to-buy-and-sell-stock-iii',[prices],two)
    jumps=[rng.randrange(4) for _ in range(n)];reachable={0} if n else set()
    for i in range(n):
        if i in reachable:reachable.update(range(i+1,min(n,i+jumps[i]+1)))
    case('jump-game',[jumps],bool(n) and n-1 in reachable)
    intervals=[(start:=rng.randrange(-3,5),start+rng.randrange(1,5)) for _ in range(rng.randrange(7))]
    best=max((len(part) for part in subsets(intervals) if all(a[1]<=b[0] for a,b in zip(sorted(part),sorted(part)[1:]))),default=0)
    case('non-overlapping-intervals',[intervals],len(intervals)-best)
    cost=[rng.randrange(10) for _ in range(n)]
    paths=[part for part in subsets(range(n)) if (part and part[0]<=1 and n-part[-1]<=2 and all(b-a<=2 for a,b in zip(part,part[1:]))) or not part and n<=1]
    case('min-cost-climbing-stairs',[cost],min(sum(cost[i] for i in p) for p in paths))
    coins=rng.sample(range(1,7),rng.randrange(4));amount=rng.randrange(11)
    case('coin-change',[coins,amount],coin_min(coins,amount))
    ways=sum(sum(copies*coin for copies,coin in zip(counts,coins))==amount for counts in itertools.product(*(range(amount//coin+1) for coin in coins)))
    case('coin-change-ii',[amount,coins],ways)
    total=sum(positive);case('partition-equal-subset-sum',[positive],total%2==0 and any(sum(part)==total//2 for part in subsets(positive)))
    stones=positive.copy()
    while len(stones)>1:
        stones.sort();a,b=stones.pop(),stones.pop()
        if a!=b:stones.append(a-b)
    case('last-stone-weight',[positive],stones[0] if stones else 0)
    row,col=rng.randrange(1,4),rng.randrange(1,4);g=[[rng.randrange(7) for _ in range(col)] for _ in range(row)]
    case('minimum-path-sum',[g],min(map(sum,grid_paths(g))))
    dungeon=[[rng.randrange(-6,7) for _ in range(col)] for _ in range(row)]
    health=min(max(1,1-min([0]+list(itertools.accumulate(path)))) for path in grid_paths(dungeon))
    case('dungeon-game',[dungeon],health);case('unique-paths',[row,col],math.comb(row+col-2,row-1))
    group=[rng.randrange(1,4) for _ in range(rng.randrange(6))];profit=[rng.randrange(5) for _ in group];members=rng.randrange(7);target=rng.randrange(6)
    wanted=sum(sum(g for i,g in enumerate(group) if mask>>i&1)<=members and sum(p for i,p in enumerate(profit) if mask>>i&1)>=target for mask in range(1<<len(group)))
    case('profitable-schemes',[members,target,group,profit],wanted)
    word=lambda:''.join(rng.choice('ab🐍') for _ in range(rng.randrange(6)))
    first,second=word(),word();common=lcs_length(first,second)
    case('is-subsequence',[first,second],is_subsequence(first,second));case('longest-common-subsequence',[first,second],common)
    case('shortest-common-supersequence',[first,second],len(first)+len(second)-common)
    case('edit-distance',[first,second],edit_graph(first,second));case('delete-operation-for-two-strings',[first,second],edit_graph(first,second,False))
    case('distinct-subsequences',[first,second],sum(''.join(first[i] for i in ids)==second for ids in itertools.combinations(range(len(first)),len(second))))
    case('valid-palindrome-ii',[first],first==first[::-1] or any(first[:i]+first[i+1:]==(first[:i]+first[i+1:])[::-1] for i in range(len(first))))
    arrays=[[rng.randrange(3) for _ in range(rng.randrange(6))] for _ in range(2)]
    valid=[part for part in subsets(arrays[0]) if is_subsequence(part,arrays[1])]
    case('uncrossed-lines',arrays,max(map(len,valid),default=0))
    increasing=[part for part in subsets(values) if all(a<b for a,b in zip(part,part[1:]))];length=max(map(len,increasing),default=0)
    case('longest-increasing-subsequence',[values],length)
    case('number-of-longest-increasing-subsequence',[values],sum(len(p)==length for p in increasing) if length else 0)
    runs=[values[i:j] for i in range(n) for j in range(i+1,n+1) if all(values[k-1]<values[k] for k in range(i+1,j))]
    case('longest-continuous-increasing-subsequence',[values],max(map(len,runs),default=0))
    asc=[positive[i:j] for i in range(n) for j in range(i+1,n+1) if all(positive[k-1]<positive[k] for k in range(i+1,j))]
    case('maximum-ascending-subarray-sum',[positive],max(map(sum,asc),default=0))
    words=[word() for _ in range(rng.randrange(5))];prefix=''
    for chars in zip(*words) if words else []:
        if len(set(chars))!=1:break
        prefix+=chars[0]
    case('longest-common-prefix',[words],prefix)
    envelopes=[(rng.randrange(1,6),rng.randrange(1,6)) for _ in range(rng.randrange(5))]
    best=max((len(order) for size in range(len(envelopes)+1) for order in itertools.permutations(envelopes,size) if all(a[0]<b[0] and a[1]<b[1] for a,b in zip(order,order[1:]))),default=0)
    case('russian-doll-envelopes',[envelopes],best)
    k=rng.randrange(1,7);case('subarray-sums-divisible-by-k',[values,k],sum(sum(values[i:j])%k==0 for i in range(n) for j in range(i+1,n+1)))
    case('sum-of-subsequence-widths',[values],sum(max(part)-min(part) for part in subsets(values) if part)%1000000007)
    first_array=[rng.randrange(8) for _ in range(rng.randrange(6))];second_array=[rng.randrange(8) for _ in first_array]
    case('minimum-xor-sum-of-two-arrays',[first_array,second_array],min((sum(a^b for a,b in zip(first_array,p)) for p in itertools.permutations(second_array)),default=0))
    if positive:
        case('find-greatest-common-divisor-of-array',[positive],math.gcd(min(positive),max(positive)))
        case('number-of-different-subsequences-gcds',[positive],len({reduce(math.gcd,part) for part in subsets(positive) if part}))
    unique=rng.randrange(-8,9);others=rng.sample([x for x in range(-8,9) if x!=unique],rng.randrange(5));twice=[unique]+others*2;thrice=[unique]+others*3;rng.shuffle(twice);rng.shuffle(thrice)
    case('single-number',[twice],unique);case('single-number-ii',[thrice],unique)
    number=rng.randrange(500);digital=number
    while digital>=10:digital=sum(map(int,str(digital)))
    case('add-digits',[number],digital);case('count-integers-with-even-digit-sum',[number],sum(sum(map(int,str(i)))%2==0 for i in range(1,number+1)))
    case('numbers-with-repeated-digits',[number],sum(len(set(str(i)))<len(str(i)) for i in range(1,number+1)))
    case('number-of-1-bits',[number],bin(number).count('1'));case('counting-bits',[number],list(map(lambda x:bin(x).count('1'),range(number+1))))
    right=number+15;case('prime-number-of-set-bits-in-binary-representation',[number,right],sum(prime(bin(x).count('1')) for x in range(number,right+1)))
    case('count-primes',[number],sum(prime(x) for x in range(number)));primes=[x for x in range(number,right+1) if prime(x)]
    closest=min(zip(primes,primes[1:]),key=lambda p:(p[1]-p[0],p[0]),default=(-1,-1));case('closest-prime-numbers-in-range',[number,right],list(closest))
    left=number%50;right=left+rng.randrange(30);value=left
    for x in range(left+1,right+1):value&=x
    case('bitwise-and-of-numbers-range',[left,right],value)
    digits=[rng.randrange(3),rng.randrange(5)];base=rng.randrange(1,20);case('super-pow',[base,digits],pow(base,int(''.join(map(str,digits))),1337))
    m=rng.randrange(1,12);a,b=rng.randrange(1,10),rng.randrange(1,10);magical=sorted({i*a for i in range(1,m+1)}|{i*b for i in range(1,m+1)})[m-1]
    case('nth-magical-number',[m,a,b],magical%1000000007)
    pattern=word();text=word()+word();case('find-the-index-of-the-first-occurrence-in-a-string',[text,pattern],text.find(pattern))
    case('repeated-substring-pattern',[text],any(len(text)%p==0 and text[:p]*(len(text)//p)==text for p in range(1,len(text))))
    part=pattern or 'a';out=text
    while part in out:
        pos=out.index(part);out=out[:pos]+out[pos+len(part):]
    case('remove-all-occurrences-of-a-substring',[text,part],out)
    shortest=next(text[len(text)-extra:][::-1]+text for extra in range(len(text)+1) if (text[len(text)-extra:][::-1]+text)==(text[len(text)-extra:][::-1]+text)[::-1])
    case('shortest-palindrome',[text],shortest)
    best=max((length for length in range(len(text)+1) if any(len(all_matches(text,text[i:i+length]))>1 for i in range(len(text)-length+1))),default=0)
    case('longest-duplicate-substring',[text],best)
    aa=word() or 'a';bb=word() or 'b';k=rng.randrange(6)
    case('find-beautiful-indices-in-the-given-array-i',[text,aa,bb,k],[i for i in all_matches(text,aa) if any(abs(i-j)<=k for j in all_matches(text,bb))])
    relation=[rng.randrange(-1,2) for _ in range(rng.randrange(4))]
    expected=sum(all((values[i+j+1]>values[i+j])-(values[i+j+1]<values[i+j])==r for j,r in enumerate(relation)) for i in range(max(0,n-len(relation))))
    case('number-of-subarrays-that-match-a-pattern-i',[values,relation],expected)
    case('sum-of-scores-of-built-strings',[text],sum(next((j for j in range(len(text)-i) if text[j]!=text[i+j]),len(text)-i) for i in range(len(text))))
# Smaller exhaustive domains keep exponential baselines meaningful and quick.
for n in range(13):case('climbing-stairs',[n],sum(math.comb(n-t,t) for t in range(n//2+1)))
for n in range(7):
    case('pascals-triangle',[n],[[math.comb(r,c) for c in range(r+1)] for r in range(n)])
    case('pascals-triangle-ii',[n],[math.comb(n,c) for c in range(n+1)])
    case('unique-binary-search-trees',[n],math.comb(2*n,n)//(n+1))
    case('beautiful-arrangement',[n],sum(all(x%i==0 or i%x==0 for i,x in enumerate(p,1)) for p in itertools.permutations(range(1,n+1))))
for n in range(4):case('count-numbers-with-unique-digits',[n],sum(len(set(str(x)))==len(str(x)) for x in range(10**n)))
for n in range(16):case('count-good-numbers',[n],pow(5,(n+1)//2,1000000007)*pow(4,n//2,1000000007)%1000000007)
for n in range(1,6):
    perms=list(itertools.permutations(range(1,n+1)))
    for k in {1,len(perms),(len(perms)+1)//2}:case('permutation-sequence',[n,k],''.join(map(str,perms[k-1])))
for n in range(1,100):case('three-divisors',[n],sum(n%d==0 for d in range(1,n+1))==3)
for n in [-8,0,1,2,3,4,8,16,64,256,1024]:
    for slug,base in [('power-of-two',2),('power-of-four',4)]:
        value=1
        while value<n:value*=base
        case(slug,[n],n==value)
for x in (-3,-1,0,2,3):
    for n in range(-5,6):
        if x or n>=0:case('powx-n',[x,n],x**n)
for n in range(1,20):
    @lru_cache(None)
    def win(value):return any(value%d==0 and not win(value-d) for d in range(1,value))
    case('divisor-game',[n],win(n))
for a,b in [('ABCABC','ABC'),('ABABAB','ABAB'),('LEET','CODE'),('a','a')]:
    answer=max((a[:k] for k in range(1,min(len(a),len(b))+1) if len(a)%k==len(b)%k==0 and a[:k]*(len(a)//k)==a and a[:k]*(len(b)//k)==b),key=len,default='')
    case('greatest-common-divisor-of-strings',[a,b],answer)
for a,b in [('abcd','cdabcdab'),('a','aa'),('abc','def'),('',''),('','x')]:
    wanted=0 if not b else -1
    if a and b:wanted=next((i for i in range(1,(len(b)+len(a)-1)//len(a)+2) if b in a*i),-1)
    case('repeated-string-match',[a,b],wanted)
for s in ['AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT','AAAAAAAAAAAAA','ACGT','ACGTACGTACGTACGT']:
    counts=Counter(s[i:i+10] for i in range(len(s)-9));case('repeated-dna-sequences',[s],sorted(word for word,count in counts.items() if count>1))
for n in range(0,6):
    edges=((1,),(0,2),(0,1,3,4),(2,4),(0,))
    wanted=1 if n==0 else sum(all(p[i+1] in edges[p[i]] for i in range(n-1)) for p in itertools.product(range(5),repeat=n))
    case('count-vowels-permutation',[n],wanted)
for maximum in range(1,7):
    for target in (0,1,maximum+1,maximum*(maximum+1)//2+1):
        @lru_cache(None)
        def game(remaining,left):return any(x>=left or not game(tuple(y for y in remaining if y!=x),left-x) for x in remaining)
        wanted=True if target<=0 else False if sum(range(1,maximum+1))<target else game(tuple(range(1,maximum+1)),target)
        case('can-i-win',[maximum,target],wanted)
for graph in [[],[[]],[[1,2,3],[0],[0],[0]],[[1],[0,2],[1]],[[1],[0],[]]]:
    n=len(graph);queue=deque((u,frozenset([u]),0) for u in range(n));seen={(u,frozenset([u])) for u in range(n)};wanted=0 if not n else -1
    while queue:
        u,visited,d=queue.popleft()
        if len(visited)==n:wanted=d;break
        for v in graph[u]:
            state=v,visited|{v}
            if state not in seen:seen.add(state);queue.append((*state,d+1))
    case('shortest-path-visiting-all-nodes',[graph],wanted)
for _ in range(14):
    greed=[rng.randrange(1,5) for _ in range(rng.randrange(5))];sizes=[rng.randrange(1,5) for _ in range(rng.randrange(5))];wanted=0
    for length in range(min(len(greed),len(sizes))+1):
        if any(all(cookie>=need for cookie,need in zip(cookies,children)) for children in itertools.combinations(greed,length) for cookies in itertools.permutations(sizes,length)):wanted=length
    case('assign-cookies',[greed,sizes],wanted)
    length=rng.randrange(8);bed=[0]*length
    for i in range(length):
        if (not i or not bed[i-1]) and rng.randrange(3)==0:bed[i]=1
    n=rng.randrange(5);wanted=False
    for mask in range(1<<length):
        added=[int(mask>>i&1) for i in range(length)]
        if any(a and b for a,b in zip(added,bed)):continue
        final=[a+b for a,b in zip(added,bed)]
        if sum(added)>=n and not any(a and b for a,b in zip(final,final[1:])):wanted=True;break
    case('can-place-flowers',[bed,n],wanted)
for x,y,target in [(3,5,4),(2,6,5),(0,0,0),(0,5,5),(0,5,3),(1,2,4)]:
    reachable={(0,0)};queue=deque([(0,0)])
    while queue:
        a,b=queue.popleft();ab=min(a,y-b);ba=min(b,x-a)
        for state in [(x,b),(a,y),(0,b),(a,0),(a-ab,b+ab),(a+ba,b-ba)]:
            if state not in reachable:reachable.add(state);queue.append(state)
    case('water-and-jug-problem',[x,y,target],any(a+b==target for a,b in reachable))
for nums in [[],[6],[6,2,4],[4,11],[3,7,2,5]]:
    @lru_cache(None)
    def tree_choices(left,right):
        if left==right:return [(nums[left],0)]
        return [(max(a,b),ca+cb+a*b) for k in range(left,right) for a,ca in tree_choices(left,k) for b,cb in tree_choices(k+1,right)]
    case('minimum-cost-tree-from-leaf-values',[nums],min((c for _,c in tree_choices(0,len(nums)-1)),default=0) if nums else 0)
    @lru_cache(None)
    def difference(left,right):
        if left>right:return 0
        return max(nums[left]-difference(left+1,right),nums[right]-difference(left,right-1))
    case('predict-the-winner',[nums],difference(0,len(nums)-1)>=0)
    best=0
    for order in itertools.permutations(range(len(nums))):
        remaining=list(range(len(nums)));score=0
        for i in order:
            at=remaining.index(i);a=nums[remaining[at-1]] if at else 1;b=nums[remaining[at+1]] if at+1<len(remaining) else 1
            score+=a*nums[i]*b;remaining.pop(at)
        best=max(best,score)
    case('burst-balloons',[nums],best)

# Tree/list fixtures preserve object identity and validate returned structures.
class Node:
    def __init__(self,val,left=None,right=None,next=None):self.val,self.left,self.right,self.next=val,left,right,next

def tree(shape):return None if shape is None else Node(shape[0],tree(shape[1]),tree(shape[2]))
def tree_nodes(root):
    if root is None:return []
    return [root]+tree_nodes(root.left)+tree_nodes(root.right)

def tree_answers(root):
    nodes=tree_nodes(root);adj={n:[] for n in nodes}
    for u in nodes:
        for v in (u.left,u.right):
            if v is not None:adj[u].append(v);adj[v].append(u)
    diameter=0;path_sum=float('-inf')
    for source in nodes:
        queue=[(source,None,0,0)]
        for u,parent,d,total in queue:
            total+=u.val;diameter=max(diameter,d);path_sum=max(path_sum,total)
            queue.extend((v,u,d+1,total) for v in adj[u] if v is not parent)
    depth=0;queue=[(root,1)] if root else []
    for u,d in queue:
        depth=max(depth,d);queue.extend((v,d+1) for v in (u.left,u.right) if v is not None)
    best=0
    for part in subsets(nodes):
        chosen=set(part)
        if all(not any(v in chosen for v in adj[u]) for u in part):best=max(best,sum(u.val for u in part))
    zig=0
    for node in nodes:
        for left in (True,False):
            u=node;d=0
            while True:
                u=u.left if left else u.right;left=not left
                if u is None:break
                d+=1
            zig=max(zig,d)
    return {'maximum-depth-of-binary-tree':depth,'diameter-of-binary-tree':diameter,'house-robber-iii':best,'longest-zigzag-path-in-a-binary-tree':zig,'binary-tree-maximum-path-sum':path_sum}
shapes=[None,(1,None,None),(3,(2,None,(3,None,None)),(3,None,(1,None,None))),(-10,(9,None,None),(20,(15,None,None),(7,None,None))),(1,(2,None,(3,(4,None,None),None)),None)]
def linked(values):
    nodes=[Node(x) for x in values]
    for a,b in zip(nodes,nodes[1:]):a.next=b
    return (nodes[0] if nodes else None),nodes

def list_values(head):
    values=[];seen=set()
    while head is not None:
        check(object_id(head) not in seen,'cycle in returned list');seen.add(object_id(head));values.append(head.val);head=head.next
    return values,seen

approaches=0
for id,lesson in payload['lessons'].items():
    for s in lesson['solutions']:
        slug=s['slug']
        for kind in ('bruteCode','optimalCode'):
            ns={};exec(compile(s[kind],f'<{id}:{slug}:{kind}>','exec'),ns);fn=ns[s['fn']]
            if slug in ['maximum-depth-of-binary-tree','diameter-of-binary-tree','house-robber-iii','longest-zigzag-path-in-a-binary-tree','binary-tree-maximum-path-sum']:
                for shape in shapes:
                    if shape is None and slug=='binary-tree-maximum-path-sum':continue
                    root=tree(shape);want=tree_answers(root)[slug];eq(fn(root),want,(id,slug,kind))
            elif slug=='merge-two-sorted-lists':
                for a,b in [([],[]),([1,2,4],[1,3,4]),([],[-2,0]),([-3,-3],[-3])]:
                    left,ln=linked(a);right,rn=linked(b);answer=fn(left,right);values,seen=list_values(answer);eq(values,sorted(a+b),(id,slug,kind))
                    if kind=='optimalCode':eq(seen,{object_id(n) for n in ln+rn})
            elif slug=='insert-greatest-common-divisors-in-linked-list':
                for values in [[],[7],[18,6,10,3],[5,5,5],[1,7]]:
                    head,nodes=linked(values);out=fn(head);wanted=[]
                    for i,value in enumerate(values):
                        wanted.append(value)
                        if i+1<len(values):wanted.append(math.gcd(value,values[i+1]))
                    got,seen=list_values(out);eq(got,wanted,(id,slug,kind));check({object_id(n) for n in nodes}<=seen);check(out is head)
            else:
                check(slug in fixtures,('missing fixtures',slug))
                for args,want in fixtures[slug]:
                    value=fn(*copy.deepcopy(args))
                    if slug=='shortest-common-supersequence':check(is_subsequence(args[0],value) and is_subsequence(args[1],value));value=len(value)
                    elif slug=='longest-duplicate-substring':check(not value or len(all_matches(args[0],value))>1);value=len(value)
                    elif slug=='repeated-dna-sequences':value=sorted(value)
                    if slug=='powx-n':check(math.isclose(value,want,rel_tol=1e-12,abs_tol=1e-12),(id,slug,kind,args,value,want))
                    else:eq(value,want,(id,slug,kind,args))
            approaches+=1
# First-mode copy/paste examples execute exactly as shipped in the HTML.
for id,lesson in payload['lessons'].items():
    page=(Path(__file__).resolve().parent.parent/(id+'.html')).read_text()
    usage=html.unescape(re.search(r'PYTHON / FIRST-MODE USAGE</div><pre><code>(.*?)</code>',page,re.S)[1]);ns={}
    exec('\n'.join(next(iter(lesson['codes'].values()))),ns)
    with redirect_stdout(io.StringIO()):exec(usage,ns)
    check(True,(id,'usage'))
# General listings remain usable beyond the UI display caps.
native={}
for topic,lesson in payload['lessons'].items():
    native[topic]={};exec('\n'.join(next(iter(lesson['codes'].values()))),native[topic])
eq(native['greedy']['select_intervals']([(i,i+1) for i in range(30)])['count'],30)
eq(native['dp-1d']['climb_stairs'](80)['ways'],sum(math.comb(80-t,t) for t in range(41)))
ns={};exec('\n'.join(payload['lessons']['dp-1d']['codes']['robber']),ns)
eq(ns['house_robber']([1]*128)['profit'],64)
eq(native['dp-grid']['minimum_grid_path']([[1]*12 for _ in range(10)])['cost'],21)
for unlimited in (False,True):eq(native['dp-knapsack']['knapsack'](list(range(1,10)),list(range(1,10)),30,unlimited)['value'],30)
eq(native['dp-lcs']['lcs']('a'*40+'b','a'*35)['length'],35)
eq(native['dp-edit-distance']['edit_distance']('a'*45,'b'*45)['distance'],45)
eq(native['dp-lis']['lis'](list(range(1000)),True)['length'],1000)
eq(native['dp-interval']['matrix_chain']([2]*11)['cost'],72)
eq(native['dp-tree']['tree_independent_set']([-1]+list(range(1499)),[1]*1500)['value'],750)
eq(native['dp-bitmask']['tsp']([[int(i!=j) for j in range(6)] for i in range(6)])['cost'],6)
eq(native['dp-digit']['count_digit_sum'](9999,1)['count'],4)
eq(native['bit-manipulation']['bit_operations'](65535,15,16)['count'],16)
a,b=10**50+3,123456789
answer=native['math-gcd']['extended_gcd'](a,b)
eq(answer['gcd'],math.gcd(a,b));eq(a*answer['x']+b*answer['y'],answer['gcd'])
eq(len(native['math-sieve']['sieve'](1000)['primes']),168)
a,b,m=-10**60,10**50+7,1009
answer=native['math-modular']['modular_operations'](a,b,m)
eq(answer['product'],a*b%m);eq(answer['inverse_a'],pow(a,-1,m) if math.gcd(a,m)==1 else None)
eq(native['math-fast-power']['modular_power'](7,10**20,1000000007)['value'],pow(7,10**20,1000000007))
eq(native['math-combinatorics']['combinations'](100,50)['value'],math.comb(100,50))
text='🐍ab'*100+'a';pattern='🐍a'
for topic,fn in [('kmp','kmp'),('rabin-karp','rabin_karp'),('z-algorithm','z_search')]:
    eq(native[topic][fn](text,pattern)['matches'],all_matches(text,pattern))
eq(approaches,200)
print(f'{checks} Python checks passed: exact models/lines, independent answers, all {approaches} approaches and usage examples.')
