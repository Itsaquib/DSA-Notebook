"""Run exact displayed Python, independent worked answers, identities and native-size cases."""
import copy,html,io,itertools,json,math,random,re,sys
from collections import Counter,deque
from contextlib import redirect_stdout
from pathlib import Path
from builtins import id as identity

payload=json.load(sys.stdin);checks=0
def check(value,context=''):
    global checks
    assert value,context
    checks+=1
def eq(a,b,context=''):
    global checks
    assert a==b,(context,a,b)
    checks+=1

compiled={}
for trace in payload['traces']:
    topic=trace['id'];lesson=payload['lessons'][topic]
    if topic not in compiled:
        filename=f'<{topic}:trace>'
        compiled[topic]=(compile('\n'.join(lesson['codes']['trace']),filename,'exec'),filename)
    code,filename=compiled[topic];visited=set();namespace={}
    def tracer(frame,event,arg):
        if event=='line' and frame.f_code.co_filename==filename:visited.add(frame.f_lineno)
        return tracer
    sys.settrace(tracer)
    try:
        exec(code,namespace)
        result=namespace[lesson['fn']](*copy.deepcopy(trace['args']))
    finally:sys.settrace(None)
    eq(json.loads(json.dumps(result)),trace['result'],(topic,trace['args']))
    eq(set(trace['lines'])-visited,set(),(topic,'unexecuted highlight'))

fixtures={}
def case(slug,args,want):fixtures.setdefault(slug,[]).append((args,want))
def pair_exists(a,target):return any(a[i]+a[j]==target for i in range(len(a)) for j in range(i+1,len(a)))
def unique_length(s):return max((j-i for i in range(len(s)) for j in range(i,len(s)+1) if len(set(s[i:j]))==j-i),default=0)
def longest_pal(s):return max((s[i:j] for i in range(len(s)+1) for j in range(i,len(s)+1) if s[i:j]==s[i:j][::-1]),key=len,default='')
def islands_oracle(grid):
    land={(r,c) for r,row in enumerate(grid) for c,v in enumerate(row) if v=='1'};components=0
    while land:
        components+=1;part={land.pop()}
        while True:
            adjacent={p for p in land if any(abs(p[0]-q[0])+abs(p[1]-q[1])==1 for q in part)}
            if not adjacent:break
            land-=adjacent;part|=adjacent
    return components
def cache_oracle(capacity,commands,lfu):
    items={};answers=[]
    for stamp,command in enumerate(commands):
        op,key=command[:2]
        if op=='get':
            if key not in items:answers.append(-1)
            else:
                value,freq,time=items[key];answers.append(value);items[key]=[value,freq+1,stamp]
        elif capacity:
            if key in items:items[key]=[command[2],items[key][1]+1,stamp]
            else:
                if len(items)==capacity:del items[min(items,key=lambda k:(items[k][1] if lfu else 0,items[k][2]))]
                items[key]=[command[2],1,stamp]
    if not lfu:return dict(answers=answers,oldest_to_newest=[[k,items[k][0]] for k in sorted(items,key=lambda k:items[k][2])])
    freq=sorted({v[1] for v in items.values()})
    return dict(answers=answers,items=[[k,*items[k][:2]] for k in sorted(items)],buckets=[[f,sorted((k for k in items if items[k][1]==f),key=lambda k:items[k][2])] for f in freq],minimum=freq[0] if freq else 0)

rng=random.Random(7391)
for run in range(20):
    a=[rng.randrange(-5,6) for _ in range(rng.randrange(9))];n=len(a);positive=[abs(v)+1 for v in a];target=rng.randrange(-8,9)
    s=''.join(rng.choice('abc') for _ in range(rng.randrange(8)))
    case('contains-duplicate',[a],len(set(a))<n)
    case('valid-palindrome',[s],s==s[::-1])
    case('valid-palindrome-ii',[s],any((t:=s[:i]+s[i+1:])==t[::-1] for i in range(len(s))) or s==s[::-1])
    case('longest-palindromic-substring',[s],longest_pal(s))
    case('palindromic-substrings',[s],sum(s[i:j]==s[i:j][::-1] for i in range(len(s)) for j in range(i+1,len(s)+1)))
    shortest=next(s[len(s)-k:][::-1]+s for k in range(len(s)+1) if (s[len(s)-k:][::-1]+s)==(s[len(s)-k:][::-1]+s)[::-1])
    case('shortest-palindrome',[s],shortest)
    case('3sum',[a],[list(t) for t in sorted({tuple(sorted((a[i],a[j],a[k]))) for i in range(n) for j in range(i+1,n) for k in range(j+1,n) if a[i]+a[j]+a[k]==0})])
    case('best-time-to-buy-and-sell-stock',[a],max([0]+[a[j]-a[i] for i in range(n) for j in range(i+1,n)]))
    case('longest-substring-without-repeating-characters',[s],unique_length(s))
    product_limit=rng.randrange(0,20)
    case('subarray-product-less-than-k',[positive,product_limit],sum(math.prod(positive[i:j])<product_limit for i in range(n) for j in range(i+1,n+1)))
    pattern=''.join(rng.choice('abc') for _ in range(rng.randrange(4)))
    need=Counter(pattern);windows=[s[i:j] for i in range(len(s)+1) for j in range(i,len(s)+1) if all(Counter(s[i:j])[c]>=v for c,v in need.items())]
    case('minimum-window-substring',[s,pattern],min(windows,key=len,default='') if pattern else '')
    case('product-of-array-except-self',[a],[math.prod(a[:i]+a[i+1:]) for i in range(n)])
    case('subarray-sum-equals-k',[a,target],sum(sum(a[i:j])==target for i in range(n) for j in range(i+1,n+1)))
    case('find-pivot-index',[a],next((i for i in range(n) if sum(a[:i])==sum(a[i+1:])), -1))
    low,high=sorted((rng.randrange(-8,9),rng.randrange(-8,9)))
    case('count-of-range-sum',[a,low,high],sum(low<=sum(a[i:j])<=high for i in range(n) for j in range(i+1,n+1)))
    case('first-missing-positive',[a],next(v for v in range(1,n+2) if v not in a))
    colors=[rng.randrange(3) for _ in range(n)];case('sort-colors',[colors],sorted(colors))
    heights=[abs(v) for v in a]
    case('largest-rectangle-in-histogram',[heights],max([0]+[(j-i)*min(heights[i:j]) for i in range(n) for j in range(i+1,n+1)]))
    case('trapping-rain-water',[heights],sum(max(0,min(max(heights[:i+1]),max(heights[i:]))-v) for i,v in enumerate(heights)))
    case('daily-temperatures',[heights],[next((j-i for j in range(i+1,n) if heights[j]>v),0) for i,v in enumerate(heights)])
    limit=rng.randrange(8)
    case('longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit',[a,limit],max([0]+[j-i for i in range(n) for j in range(i+1,n+1) if max(a[i:j])-min(a[i:j])<=limit]))
    case('find-median-from-data-stream',[a],[(lambda p:(p[(len(p)-1)//2]+p[len(p)//2])/2)(sorted(a[:i])) for i in range(1,n+1)])
    case('sort-array-by-increasing-frequency',[a],sorted(a,key=lambda v:(a.count(v),-v)))
    case('intersection-of-two-arrays',[a,a[::-2]],sorted(set(a)&set(a[::-2])))
    case('longest-consecutive-sequence',[a],max((sum(1 for _ in itertools.takewhile(lambda x:x in set(a),itertools.count(v))) for v in set(a)),default=0))
    independent=max((sum(a[i] for i in range(n) if mask>>i&1) for mask in range(1<<n) if not mask&(mask<<1)),default=0)
    case('house-robber',[a],independent)
    sorted_a=sorted(a);position=next((i for i,v in enumerate(sorted_a) if v>=target),n)
    case('search-insert-position',[sorted_a,target],position)
    matches=[i for i,v in enumerate(sorted_a) if v==target]
    case('find-first-and-last-position-of-element-in-sorted-array',[sorted_a,target],[matches[0],matches[-1]] if matches else [-1,-1])
    unique=sorted(set(a));shift=rng.randrange(len(unique)+1);rotated=unique[shift:]+unique[:shift]
    case('binary-search',[unique,target],unique.index(target) if target in unique else -1)
    case('search-in-rotated-sorted-array',[rotated,target],rotated.index(target) if target in rotated else -1)
    other=sorted([rng.randrange(-5,6) for _ in range(rng.randrange(1,6))]);combined=sorted(sorted_a+other)
    case('median-of-two-sorted-arrays',[sorted_a,other],(combined[(len(combined)-1)//2]+combined[len(combined)//2])/2)
    case('minimum-absolute-difference',[unique],sorted([x,y] for i,x in enumerate(unique) for y in unique[i+1:] if y-x==min((b-v for j,v in enumerate(unique) for b in unique[j+1:]),default=0)))
    case('relative-ranks',[unique],[('Gold Medal','Silver Medal','Bronze Medal')[i] if i<3 else str(i+1) for i in [sorted(unique,reverse=True).index(v) for v in unique]])
    if n:
        width=rng.randrange(1,n+1)
        case('sliding-window-maximum',[a,width],[max(a[i:i+width]) for i in range(n-width+1)])
        case('maximum-average-subarray-i',[a,width],max(sum(a[i:i+width]) for i in range(n-width+1))/width)
        case('kth-largest-element-in-an-array',[a,width],sorted(a,reverse=True)[width-1])
        case('top-k-frequent-elements',[a,rng.randrange(1,len(set(a))+1)],None)  # Certificate below handles tied ranks.
        queries=[sorted((rng.randrange(n),rng.randrange(n))) for _ in range(5)]
        case('range-sum-query-immutable',[a,queries],[sum(a[l:r+1]) for l,r in queries])
        commands=[];model=list(a);wanted=[]
        for step in range(8):
            if rng.randrange(2):i=rng.randrange(n);v=rng.randrange(-8,9);commands.append(['set',i,v]);model[i]=v
            else:l,r=sorted((rng.randrange(n),rng.randrange(n)));commands.append(['sum',l,r]);wanted.append(sum(model[l:r+1]))
        case('range-sum-query-mutable',[a,commands],wanted)
    capacity=rng.randrange(5);commands=[(['get',rng.randrange(5)] if rng.randrange(3)==0 else ['put',rng.randrange(5),rng.randrange(-3,8)]) for _ in range(15)]
    for slug,lfu in [('lru-cache',False),('lfu-cache',True)]:case(slug,[capacity,commands],cache_oracle(capacity,commands,lfu))
    case('two-sum',[a,target],None)  # Any valid distinct-index pair is accepted.
    case('two-sum-ii-input-array-is-sorted',[sorted_a,target],None)
    ordered=sorted(set(rng.randrange(-8,9) for _ in range(8)));runs=[]
    for value in ordered:
        if runs and value==runs[-1][-1]+1:runs[-1].append(value)
        else:runs.append([value])
    case('summary-ranges',[ordered],[str(row[0]) if len(row)==1 else f'{row[0]}->{row[-1]}' for row in runs])
    nonnegative=[rng.randrange(5) for _ in range(8)];order=sorted(set(nonnegative));rng.shuffle(order);rank={v:i for i,v in enumerate(order[:2])}
    case('relative-sort-array',[nonnegative,order[:2]],sorted(nonnegative,key=lambda v:(rank.get(v,len(rank)),v if v not in rank else 0)))
    words=[''.join(rng.choice('abc') for _ in range(rng.randrange(5))) for _ in range(8)]
    groups={}
    for word in words:groups.setdefault(''.join(sorted(word)),[]).append(word)
    case('group-anagrams',[words],sorted(sorted(g) for g in groups.values()))
    case('longest-duplicate-substring',[s],max([0]+[len(s[i:j]) for i in range(len(s)) for j in range(i+1,len(s)+1) if sum(s[k:k+j-i]==s[i:j] for k in range(len(s)-j+i+1))>=2]))

for n in range(1,12):
    for missing in range(n+1):case('missing-number',[[v for v in range(n+1) if v!=missing]],missing)
    values=[rng.randrange(1,n+1) for _ in range(n)]
    case('find-all-numbers-disappeared-in-an-array',[values],[v for v in range(1,n+1) if v not in values])
    values=[v for v in range(1,n+1) for _ in range(rng.randrange(1,3))]
    # Ensure the value domain is valid for the actual resulting list length too.
    case('find-all-duplicates-in-an-array',[values],[v for v in range(1,n+1) if values.count(v)==2])
    duplicate=rng.randrange(1,n+1);values=list(range(1,n+1))+[duplicate];rng.shuffle(values)
    case('find-the-duplicate-number',[values],duplicate)
for s in ['A man, a plan, a canal: Panama','race a car','', '0P','.,']:case('valid-palindrome',[s],(t:=''.join(c.lower() for c in s if c.isalnum()))==t[::-1])
for n in range(1,50):
    seen=set();current=n
    while current!=1 and current not in seen:seen.add(current);current=sum(int(c)**2 for c in str(current))
    case('happy-number',[n],current==1)
for edges in [[],[-1],[0],[1,2,0],[1,2,-1,4,3],[2,-1,3,1]]:
    lengths=[]
    for start in range(len(edges)):
        seen={};node=start
        while node!=-1 and node not in seen:seen[node]=len(seen);node=edges[node]
        if node!=-1:lengths.append(len(seen)-seen[node])
    case('longest-cycle-in-a-graph',[edges],max(lengths,default=-1))
for first,second,k in [([1,7,11],[2,4,6],3),([],[],0),([1,1,2],[1,2],8),([-3,0],[1,2],9)]:
    pairs=sorted((a+b,i,j,a,b) for i,a in enumerate(first) for j,b in enumerate(second))[:k]
    case('find-k-pairs-with-smallest-sums',[first,second,k],[[a,b] for _,i,j,a,b in pairs])
for matrix,k in [([[1,5,9],[10,11,13],[12,13,15]],8),([[0]],1),([[-5,-2],[-3,4]],2)]:case('kth-smallest-element-in-a-sorted-matrix',[matrix,k],sorted(v for row in matrix for v in row)[k-1])
for k,initial,arrivals in [(3,[4,5,8,2],[3,5,10,9,4]),(2,[],[1,2,-1]),(1,[],[4,3,8])]:
    history=list(initial);wanted=[]
    for value in arrivals:history.append(value);wanted.append(sorted(history,reverse=True)[k-1] if len(history)>=k else None)
    case('kth-largest-element-in-a-stream',[k,initial,arrivals],wanted)
for runs in [[[4,10,15,24,26],[0,9,12,20],[5,18,22,30]],[[1],[2]],[[1,2],[1,2]],[[1]]]:
    possibilities=[(max(row)-min(row),min(row),max(row)) for row in itertools.product(*runs)]
    best=min(possibilities);case('smallest-range-covering-elements-from-k-lists',[runs],[best[1],best[2]])
for values in [[],[2,7,4,1,8,1],[3],[1,1,1], [10,4,4]]:
    a=list(values)
    while len(a)>1:
        a.sort();y=a.pop();x=a.pop()
        if x!=y:a.append(y-x)
    case('last-stone-weight',[values],a[0] if a else 0)
for values in [[],[17,13,11,2,3,5,7],[1],[-3,0,4,8]]:case('reveal-cards-in-increasing-order',[values],None)
for s in ['','()[]{}','([)]','((()))','[','{[]}']:case('valid-parentheses',[s],None)
for s in ['AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT','AAAAA','AAAAAAAAAAAAAA','ACGTACGTACGTACGT']:
    counts=Counter(s[i:i+10] for i in range(max(0,len(s)-9)));case('repeated-dna-sequences',[s],sorted(w for w,c in counts.items() if c>1))
for schedule in [[],[[]],[[[1,2],[5,6]],[[1,3]],[[4,10]]],[[[1,3]],[[3,5]]],[[[1,2],[7,8]],[[3,4]]]]:
    busy=[pair for person in schedule for pair in person];points=sorted({v for pair in busy for v in pair});free=[]
    for a,b in zip(points,points[1:]):
        if not any(l<b and h>a for l,h in busy):
            if free and free[-1][1]==a:free[-1][1]=b
            else:free.append([a,b])
    case('employee-free-time',[schedule],free)
for buildings in [[],[[0,2,3],[2,4,3]],[[2,9,10],[3,7,15],[5,12,12],[15,20,10],[19,24,8]],[[1,6,4],[2,3,2],[1,6,4]]]:
    out=[];last=0
    for x in sorted({x for l,r,h in buildings for x in (l,r)}):
        height=max((h for l,r,h in buildings if l<=x<r),default=0)
        if height!=last:out.append([x,height]);last=height
    case('the-skyline-problem',[buildings],out)
for rows,new in [([], [2,2]),([[1,3],[6,9]],[2,5]),([[1,2],[3,5],[6,7],[8,10],[12,16]],[4,8])]:case('insert-interval',[rows,new],None)
for pairs in [[],[[1,3],[2,6],[8,10],[10,12]],[[2,2],[1,9],[1,9]]]:case('merge-intervals',[pairs],None)
for requests in [[],[[10,20],[15,25],[20,30]],[[1,3],[3,4],[0,10]]]:
    booked=[];wanted=[]
    for l,r in requests:
        ok=not any(l<b and a<r for a,b in booked);wanted.append(ok)
        if ok:booked.append((l,r))
    case('my-calendar-i',[requests],wanted)
for bookings,n in [([],0),([[1,2,10],[2,3,20],[2,5,25]],5),([[1,1,7]],1)]:case('corporate-flight-bookings',[bookings,n],[sum(seats for l,r,seats in bookings if l<=i<=r) for i in range(1,n+1)])
for n,prereqs in [(0,[]),(2,[[1,0]]),(2,[[1,0],[0,1]]),(3,[[1,0],[2,1]])]:
    # Existence of a prerequisite-respecting permutation is independent of graph traversal.
    possible=any(all(order.index(a)>order.index(b) for a,b in prereqs) for order in itertools.permutations(range(n)))
    case('course-schedule',[n,prereqs],possible)
for grid in [[],[[]],[list('110'),list('010'),list('001')],[list('000')],[list('111'),list('111')]]:case('number-of-islands',[grid],islands_oracle(grid))
for begin,end,words in [('hit','cog',['hot','dot','dog','lot','log','cog']),('hit','cog',['hot']),('a','a',[])]:
    words=set(words)|{begin};dist={begin:1};queue=[begin]
    for word in queue:
        for other in words:
            if other not in dist and len(other)==len(word) and sum(a!=b for a,b in zip(word,other))==1:dist[other]=dist[word]+1;queue.append(other)
    case('word-ladder',[begin,end,list(words-{begin})],dist.get(end,0))

class Node:
    def __init__(self,value,next=None):self.val,self.next=value,next
def linked(values):
    nodes=[Node(v) for v in values]
    for a,b in zip(nodes,nodes[1:]):a.next=b
    return (nodes[0] if nodes else None),nodes
def read_list(head):
    nodes=[];seen=set()
    while head is not None:
        check(identity(head) not in seen,'output list cycle');seen.add(identity(head));nodes.append(head);head=head.next
    return [n.val for n in nodes],seen

def union_certificate(out,intervals):
    # Check the represented closed set at every endpoint and midpoint, plus disjoint ordering.
    check(all(a<=b for a,b in out))
    check(all(out[i-1][1]<out[i][0] for i in range(1,len(out))))
    points=sorted({v for pair in intervals+out for v in pair})
    probes=points+[(a+b)/2 for a,b in zip(points,points[1:])]
    for x in probes:eq(any(a<=x<=b for a,b in out),any(a<=x<=b for a,b in intervals))

approaches=0
for topic,lesson in payload['lessons'].items():
    for s in lesson['solutions']:
        slug=s['slug']
        for kind in ('bruteCode','optimalCode'):
            context=(topic,slug,kind);ns={};exec(compile(s[kind],'<'+':'.join(context)+'>','exec'),ns)
            fn=ns[s.get('bruteFn',s['fn']) if kind=='bruteCode' else s['fn']]
            if slug in ['reverse-linked-list','merge-two-sorted-lists','reverse-linked-list-ii','remove-nth-node-from-end-of-list','reverse-nodes-in-k-group','merge-k-sorted-lists']:
                for values in [[],[3],[1,2,3,4,5],[2,2,2,1]]:
                    head,nodes=linked(values);original={identity(n) for n in nodes}
                    if slug=='reverse-linked-list':answer=fn(head);wanted=values[::-1]
                    elif slug=='reverse-linked-list-ii':
                        if not values:continue
                        left,right=1,max(1,len(values)-1);answer=fn(head,left,right);wanted=values[:left-1]+values[left-1:right][::-1]+values[right:]
                    elif slug=='remove-nth-node-from-end-of-list':
                        if not values:continue
                        n=min(2,len(values));answer=fn(head,n);wanted=values[:len(values)-n]+values[len(values)-n+1:];original.remove(identity(nodes[len(values)-n]))
                    elif slug=='reverse-nodes-in-k-group':
                        k=2;answer=fn(head,k);wanted=sum((values[i:i+k][::-1] if i+k<=len(values) else values[i:] for i in range(0,len(values),k)),[])
                    elif slug=='merge-two-sorted-lists':
                        left,ln=linked(sorted(values));right,rn=linked([-2,2,6]);answer=fn(left,right);wanted=sorted(values+[-2,2,6]);original={identity(n) for n in ln+rn}
                    else:
                        runs=[sorted(values),[],[-2,2,6]];built=[linked(a) for a in runs];answer=fn([h for h,n in built]);wanted=sorted(sum(runs,[]));original={identity(node) for h,ns0 in built for node in ns0}
                    got,seen=read_list(answer);eq(got,wanted,context)
                    if kind=='optimalCode':eq(seen,original,context)
            elif slug in ['linked-list-cycle','linked-list-cycle-ii']:
                for size,entry in [(0,-1),(1,-1),(1,0),(5,1),(5,0),(4,-1)]:
                    head,nodes=linked(list(range(size)))
                    if entry>=0:nodes[-1].next=nodes[entry]
                    answer=fn(head)
                    if slug=='linked-list-cycle':eq(answer,entry>=0,context)
                    else:check(answer is (None if entry<0 else nodes[entry]),context)
            elif slug=='design-hashmap':
                cache=fn();model={}
                for step in range(100):
                    key=step%19
                    if step%3==0:cache.put(key,step);model[key]=step
                    elif step%3==1:cache.remove(key);model.pop(key,None)
                    else:eq(cache.get(key),model.get(key,-1),context)
                for key in range(20):eq(cache.get(key),model.get(key,-1),context)
            elif slug=='min-stack':
                stack=fn();model=[]
                for value in [3,-2,5,-2,0]:stack.push(value);model.append(value);eq(stack.get_min(),min(model),context);eq(stack.top(),model[-1],context)
                while model:stack.pop();model.pop();eq(stack.get_min(),min(model),context) if model else None
            elif slug=='online-stock-span':
                obj=fn();history=[]
                for value in [100,80,60,70,60,75,85,85]:
                    history.append(value);span=1
                    for older in history[-2::-1]:
                        if older>value:break
                        span+=1
                    eq(obj.next(value),span,context)
            elif slug=='moving-average-from-data-stream':
                obj=fn(3);history=[]
                for v in [1,10,3,5,-2]:history.append(v);eq(obj.next(v),sum(history[-3:])/min(3,len(history)),context)
            elif slug=='design-skiplist':
                obj=fn();model=[];random_source=random.Random(112)
                for step in range(250):
                    key=random_source.randrange(-12,13);op=random_source.randrange(3)
                    if op==0:obj.add(key);model.append(key)
                    elif op==1:
                        wanted=key in model;eq(obj.erase(key),wanted,context)
                        if wanted:model.remove(key)
                    else:eq(obj.search(key),key in model,context)
                for key in list(model):check(obj.erase(key),context)
                for key in range(-12,13):eq(obj.search(key),False,context)
            elif slug=='next-greater-element-i':
                for first,second in [([4,1,2],[1,3,4,2]),([],[]),([1,3],[1,2,3])]:
                    wanted=[next((v for v in second[second.index(x)+1:] if v>x),-1) for x in first];eq(fn(first,second),wanted,context)
            elif slug=='remove-duplicates-from-sorted-array':
                for a in [[],[1],[1,1,2,2,2,3]]:
                    copy_a=list(a);k=fn(copy_a);eq(copy_a[:k],sorted(set(a)),context);eq(k,len(set(a)),context)
            else:
                check(slug in fixtures,('missing independent fixtures',slug))
                for args,want in fixtures[slug]:
                    copied=copy.deepcopy(args);answer=fn(*copied)
                    if slug in ['two-sum','two-sum-ii-input-array-is-sorted']:
                        if answer is None:eq(pair_exists(*args),False,context)
                        else:
                            pair=[i-(slug=='two-sum-ii-input-array-is-sorted') for i in answer];check(len(pair)==2 and pair[0]!=pair[1] and all(0<=i<len(args[0]) for i in pair),context);eq(sum(args[0][i] for i in pair),args[1],context)
                    elif slug=='sort-colors':eq(copied[0],want,context) if answer is None else eq(answer,want,context)
                    elif slug=='top-k-frequent-elements':
                        values,k=args;counts=Counter(values);check(len(answer)==k and len(set(answer))==k and set(answer)<=set(counts),context);threshold=sorted(counts.values(),reverse=True)[k-1];check(all(counts[v]>=threshold for v in answer),context);check(all(v in answer for v in counts if counts[v]>threshold),context)
                    elif slug=='intersection-of-two-arrays':eq(sorted(answer),want,context);eq(len(answer),len(set(answer)),context)
                    elif slug=='group-anagrams':eq(sorted(sorted(g) for g in answer),want,context)
                    elif slug=='repeated-dna-sequences':eq(sorted(answer),want,context)
                    elif slug=='longest-duplicate-substring':eq(len(answer),want,context);check(not answer or sum(args[0][i:i+len(answer)]==answer for i in range(len(args[0])-len(answer)+1))>=2,context)
                    elif slug=='merge-intervals':union_certificate(answer,args[0])
                    elif slug=='insert-interval':union_certificate(answer,args[0]+[args[1]])
                    elif slug=='reveal-cards-in-increasing-order':
                        cards=deque(answer);revealed=[]
                        while cards:
                            revealed.append(cards.popleft())
                            if cards:cards.append(cards.popleft())
                        eq(revealed,sorted(args[0]),context)
                    elif slug=='valid-parentheses':
                        reduced=args[0]
                        while any(pair in reduced for pair in ['()','[]','{}']):
                            for pair in ['()','[]','{}']:reduced=reduced.replace(pair,'')
                        eq(answer,reduced=='',context)
                    elif slug=='maximum-average-subarray-i':check(math.isclose(answer,want,rel_tol=1e-12,abs_tol=1e-12),context)
                    else:eq(answer,want,context)
            approaches+=1
eq(approaches,240,'two complete approaches for each of120 entries')

# Execute usage examples as copied from HTML, not reconstructed equivalents.
native={}
for topic,lesson in payload['lessons'].items():
    ns={};exec('\n'.join(lesson['codes']['trace']),ns);native[topic]=ns
    page=(Path(__file__).resolve().parent.parent/(topic+'.html')).read_text()
    usage=html.unescape(re.search(r'PYTHON / FIRST-MODE USAGE</div><pre><code>(.*?)</code>',page,re.S)[1])
    with redirect_stdout(io.StringIO()):exec(usage,ns)
    check(True,(topic,'exact HTML usage'))

# General implementations are tested beyond display limits without recording history.
n=5000;r=native['manacher']['palindrome_radii']('a'*n)
eq(r['length'],n);eq(r['odd'],[min(i+1,n-i) for i in range(n)]);eq(r['even'],[min(i,n-i) for i in range(n)]);check(r['comparisons']<=4*n)
eq(native['two-pointers']['sorted_pair'](list(range(2000)),3997)['pair'],[1998,1999])
eq(native['sliding-window']['unique_window']('🐍ab'*2000)['length'],3)
eq(native['fast-slow']['cycle_entry'](list(range(1,3000))+[1000])['entry'],1000)
eq(native['prefix-sum']['range_sums'](list(range(300)),[[0,300],[10,200]])['answers'],[sum(range(300)),sum(range(10,200))])
eq(native['merge-intervals']['merge_closed']([[i,i+2] for i in range(100)])['merged'],[[0,101]])
eq(native['cyclic-sort']['place_permutation'](list(range(200,0,-1)))['values'],list(range(1,201)))
eq(native['list-reversal']['reverse_links'](list(range(2000)),0,2000)['order'],list(range(1999,-1,-1)))
eq(native['monotonic-stack']['next_greater'](list(range(400)))['indices'],list(range(1,400))+[-1])
eq(native['monotonic-queue']['window_maxima'](list(range(400)),80)['maxima'],list(range(79,400)))
eq(native['top-k']['frequent_k']([i for i in range(100) for _ in range(i+1)],20)['values'],list(range(99,79,-1)))
eq(native['two-heaps']['running_medians'](list(range(300)))['medians'],[i/2 for i in range(300)])
runs=[list(range(s,1000,20)) for s in range(20)];eq(native['k-way-merge']['merge_runs'](runs)['values'],list(range(1000)))
eq(native['line-sweep']['peak_meetings']([[0,5]]*100)['peak'],100)
commands=[['put',i,i] for i in range(100)]+[['get',i] for i in range(100)]
for topic,fn,lfu in [('lru','run_lru',False),('lfu','run_lfu',True)]:eq(native[topic][fn](50,commands),cache_oracle(50,commands,lfu))
commands=[['put',i,1+i%9] for i in range(100)]+[['delete',i] for i in range(0,100,2)]+[['search',i] for i in range(100)]
r=native['skip-list']['run_skip_list'](commands,12);eq(r['levels'][-1],list(range(1,100,2)));eq(r['answers'],[bool(i%2) for i in range(100)])
words=['🐍'+str(i)*15 for i in range(40)];r=native['bloom-filter']['run_bloom'](101,7,[['add',w] for w in words]+[['check',w] for w in words]);eq(r['answers'],[True]*40)
eq(native['sparse-table']['static_minimum'](list(range(128,0,-1)),[[10,100],[0,128]])['answers'],[29,1])
r=native['mock-interviews']['rehearse_pair'](list(range(100)),197,120);eq(sum(r['phases'][i][1] for i in range(6)),120);eq(r['pair'],[98,99])
eq(native['thinking-aloud']['explain_search'](list(range(1000)),777)['index'],777)
source=payload['lessons']['cheat-sheet']['codes']['trace'];ns=native['cheat-sheet'];features=['sorted','pair','contiguous','unique','sum','signed','lookup','graph','unweighted','weighted','nonnegative','dependencies','maximum','top-k','stream','median','overlap','optimize','enumerate','connectivity','incremental','text','match','palindrome'];eq(len(ns['suggest_patterns'](features)['candidates']),15)
for topic in ['study-plan-8','study-plan-12']:
    r=native[topic]['build_study_plan'](24,0);eq(r['completed_prefix'],99);eq(r['remaining'],[])
    r=native[topic]['build_study_plan'](1,0);check(r['remaining']);check(all(w['minutes']<=60 for w in r['weeks']))
print(f'{checks} Python checks passed; {approaches} solved approaches, exact displayed traces/highlights, HTML usage and native-size cases.')
