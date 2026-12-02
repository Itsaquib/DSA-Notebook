"""Execute exact displayed Python; independent answers, work, mutations and identity checks."""
import sys,json,itertools,copy,random,io,contextlib,builtins
from collections import Counter,deque
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0
def check(value,detail=None):
 global checks
 assert value,detail
 checks+=1
class Tagged(int):
 comparisons=0
 def __new__(cls,value,origin):
  obj=int.__new__(cls,value);obj.origin=origin;return obj
 def __lt__(self,other):Tagged.comparisons+=1;return int(self)<int(other)
 def __le__(self,other):Tagged.comparisons+=1;return int(self)<=int(other)
 def __gt__(self,other):Tagged.comparisons+=1;return int(self)>int(other)
 def __ge__(self,other):Tagged.comparisons+=1;return int(self)>=int(other)
cache={}
for id,l in p['lessons'].items():
 for mode,code in l['codes'].items():
  ns={};exec(compile('\n'.join(code),id+'/'+mode,'exec'),ns);cache[id,mode]=ns
for case in p['traces']:
 id,mode,values,f=case['id'],case['mode'],case['values'],case['final'];code=p['lessons'][id]['codes'][mode];hits=Counter();calls=Counter();depth=peak=0
 def trace(frame,event,arg):
  global depth,peak
  if frame.f_code.co_filename==id+'/'+mode:
   name=frame.f_code.co_name
   if event=='call':
    calls[name]+=1
    if name=='sort':depth+=1;peak=max(peak,depth)
   elif event=='return' and name=='sort':depth-=1
   elif event=='line':hits[code[frame.f_lineno-1].strip()]+=1
  return trace
 tagged=[Tagged(v,i) for i,v in enumerate(values)];saved=tagged[:];Tagged.comparisons=0
 sys.settrace(trace);answer=cache[id,mode][id.replace('-','_')](tagged);sys.settrace(None)
 check(list(map(int,answer))==sorted(values)==f['result'],(id,mode,values,'result'))
 check([v.origin for v in answer]==f['ids'],(id,mode,values,'identities'))
 check(tagged==saved and [v.origin for v in tagged]==list(range(len(values))))
 check(Tagged.comparisons==f['comparisons'],(id,mode,values,'comparisons',Tagged.comparisons,f))
 writes=swaps=buffer=0
 for text,count in hits.items():
  if text.startswith('nums[') and ' = ' in text:
   if '], nums[' in text.split(' = ')[0]:swaps+=count;writes+=2*count
   else:writes+=count
  if text.startswith('buffer[out] = '):buffer+=count
 if id=='selection-sort':phases=hits['best = start']
 elif id=='insertion-sort':phases=hits['key = nums[index]']
 elif id=='merge-sort':phases=calls['merge']
 elif id=='quick-sort':phases=hits['pivot = nums[hi]']
 else:phases=calls['sift']+hits['child = end']
 check((writes,buffer,swaps,phases,peak)==tuple(f[k] for k in ('writes','bufferWrites','swaps','phases','peakDepth')),(id,mode,values,'work',(writes,buffer,swaps,phases,peak),f))

def arrays(domain,depth):
 for n in range(depth+1):
  yield from (list(t) for t in itertools.product(domain,repeat=n))
small=list(arrays((-1,0,1,2),4));ternary=list(arrays((0,1,2),5))
def build(ns,values):
 dummy=tail=ns['ListNode']();nodes=[]
 for value in values:
  tail.next=ns['ListNode'](value);tail=tail.next;nodes.append(tail)
 return dummy.next,nodes
def unpack(head):
 values=[];nodes=[];seen=set()
 while head:
  check(builtins.id(head) not in seen,'cycle in linked output');seen.add(builtins.id(head));values.append(head.val);nodes.append(head);head=head.next
 return values,nodes
def independent_task(tasks,cooldown):
 # Exhaustive shortest-schedule BFS for small multisets; ready timers are canonical.
 counts=tuple(tasks.count(c) for c in 'ABC');start=(counts,(0,0,0));queue=deque([(start,0)]);seen={start}
 while queue:
  (counts,timers),time=queue.popleft()
  if not any(counts):return time
  available=[i for i in range(3) if counts[i] and not timers[i]]
  for pick in available or [None]:
   next_counts=list(counts);next_timers=[max(0,t-1) for t in timers]
   if pick is not None:next_counts[pick]-=1;next_timers[pick]=cooldown
   state=(tuple(next_counts),tuple(next_timers))
   if state not in seen:seen.add(state);queue.append((state,time+1))
for id,l in p['lessons'].items():
 for solution in l['solutions']:
  for approach in ('bruteCode','optimalCode'):
   ns={};exec(solution[approach],ns);fn=ns[solution['fn']];name=solution['fn']
   if name=='minimum_difference':
    for n in range(7):
     for t in itertools.combinations((-5,-2,0,1,3,7),n):
      for a in (list(t),list(reversed(t))):
       saved=a[:];pairs=[sorted(pair) for pair in itertools.combinations(a,2)];gap=min((b-a for a,b in pairs),default=None);expected=sorted(pair for pair in pairs if pair[1]-pair[0]==gap);check(fn(a)==expected);check(a==saved)
   elif name in ('parity_partition','parity_positions'):
    for a in small:
     if name=='parity_positions' and (len(a)%2 or sum(v%2==0 for v in a)*2!=len(a)):continue
     saved=a[:];out=fn(a);check(Counter(out)==Counter(a) and a==saved)
     if name=='parity_positions':check(all(v%2==i%2 for i,v in enumerate(out)))
     else:check(all(not(out[i]%2) or all(v%2 for v in out[i:]) for i in range(len(out))))
   elif name in ('kth_largest','quick_kth'):
    random.seed(56)
    for a in small:
     for k in range(1,len(a)+1):saved=a[:];check(fn(a,k)==sorted(a)[-k] and a==saved)
    for a,k in (([],1),([1],0),([1],2)):
     try:fn(a,k);raise AssertionError('invalid k accepted')
     except ValueError:check(True)
   elif name=='closest_points':
    points=[[-2,0],[1,1],[0,0],[1,-1],[-1,1],[3,4]]
    for n in range(7):
     for k in range(n+1):
      a=points[:n];saved=copy.deepcopy(a);order=sorted(range(n),key=lambda i:(sum(v*v for v in a[i]),i));check(fn(a,k)==[a[i] for i in order[:k]] and a==saved)
    for a in ([[0,0],[0,0],[1,1]],[[1,1],[-1,1],[1,-1],[-1,-1]]):
     for k in range(len(a)+1):
      saved=copy.deepcopy(a);order=sorted(range(len(a)),key=lambda i:(sum(v*v for v in a[i]),i));check(fn(a,k)==[a[i] for i in order[:k]] and a==saved)
   elif name=='missing_positive':
    for original in small:
     a=original[:];expected=next(v for v in range(1,len(a)+2) if v not in original);check(fn(a)==expected and sorted(a)==sorted(original))
   elif name=='merge_arrays':
    ordered=[list(a) for n in range(5) for a in itertools.combinations_with_replacement((-1,0,2),n)]
    for a in ordered:
     for b in ordered:
      target=a+[0]*len(b);saved=b[:];check(fn(target,len(a),b,len(b)) is None);check(target==sorted(a+b) and b==saved)
   elif name=='duplicate_zeros':
    for original in ternary:
     a=original[:];expected=[v for x in original for v in ([0,0] if x==0 else [x])][:len(a)];check(fn(a) is None and a==expected)
   elif name in ('insertion_list','merge_lists','merge_k_lists'):
    ordered=[list(a) for n in range(4) for a in itertools.combinations_with_replacement((-1,0,2),n)]
    cases=([a] for a in small) if name=='insertion_list' else itertools.product(ordered,repeat=2) if name=='merge_lists' else ([],[[]],[[1,4,5],[1,3,4],[2,6]],[[0],[0],[0]],[[-2,-1],[],[0,5]],[[1,1],[1,1]])
    for runs in cases:
     heads=[];all_nodes=[]
     for run in runs:
      head,nodes=build(ns,run);heads.append(head);all_nodes+=nodes
     out=fn(heads[0]) if name=='insertion_list' else fn(*heads) if name=='merge_lists' else fn(heads)
     values,nodes=unpack(out);check(values==sorted(v for run in runs for v in run))
     if approach=='optimalCode':
      check({builtins.id(n) for n in nodes}=={builtins.id(n) for n in all_nodes})
      if name!='merge_k_lists':check(nodes==sorted(all_nodes,key=lambda n:n.val))
     else:
      check(not({builtins.id(n) for n in nodes}&{builtins.id(n) for n in all_nodes}))
      for head,run in zip(heads,runs):check(unpack(head)[0]==list(run))
   elif name=='merge_intervals':
    intervals=[[a,b] for a in range(4) for b in range(a,4)]
    for n in range(4):
     for source in itertools.product(intervals,repeat=n):
      a=copy.deepcopy(list(source));saved=copy.deepcopy(a);out=fn(a)
      # Independent union on doubled coordinates retains gaps and shared endpoints.
      points={x for lo,hi in a for x in range(2*lo,2*hi+1)};groups=[]
      for x in sorted(points):
       if groups and x==groups[-1][-1]+1:groups[-1].append(x)
       else:groups.append([x])
      expected=[[g[0]//2,g[-1]//2] for g in groups];check(out==expected and a==saved)
   elif name=='count_smaller':
    for a in small:
     saved=a[:];check(fn(a)==[sum(w<v for w in a[i+1:]) for i,v in enumerate(a)] and a==saved)
   elif name=='sorted_squares':
    for original in small:
     a=sorted(original);saved=a[:];check(fn(a)==sorted(v*v for v in a) and a==saved)
   elif name=='sort_array':
    for a in small:
     saved=a[:];check(fn(a)==sorted(a) and a==saved)
   elif name=='interval_intersections':
    runs=[[],[[0,2]],[[0,2],[5,10]],[[1,5],[8,12]],[[0,0],[2,2],[4,4]],[[2,3],[6,9]],[[0,10]]]
    for a in runs:
     for b in runs:
      saved=copy.deepcopy((a,b));expected=sorted([max(x[0],y[0]),min(x[1],y[1])] for x in a for y in b if max(x[0],y[0])<=min(x[1],y[1]));check(fn(a,b)==expected and (a,b)==saved)
   elif name=='range_sum_count':
    for a in small:
     for lo in range(-2,3):
      for hi in range(lo,3):
       saved=a[:];expected=sum(lo<=sum(a[i:j])<=hi for i in range(len(a)) for j in range(i+1,len(a)+1));check(fn(a,lo,hi)==expected and a==saved)
   elif name=='majority':
    for a in small:
     winners=[v for v in set(a) if a.count(v)>len(a)//2]
     if winners:saved=a[:];check(fn(a)==winners[0] and a==saved)
   elif name=='top_frequent':
    for a in ternary:
     counts=Counter(a);order=sorted(counts,key=lambda v:(-a.count(v),a.index(v)))
     for k in range(1,len(counts)+1):saved=a[:];check(fn(a,k)==order[:k] and a==saved)
   elif name=='smallest_range':
    runs=[list(t) for n in (1,2) for t in itertools.combinations_with_replacement((-2,0,3),n)]
    for k in (1,2,3):
     for source in itertools.product(runs,repeat=k):
      a=copy.deepcopy(list(source));saved=copy.deepcopy(a);best=min((max(t)-min(t),min(t),max(t)) for t in itertools.product(*a));check(fn(a)==list(best[1:]) and a==saved)
    for bad in ([],[[]],[[1],[]]):
     try:fn(bad);raise AssertionError('invalid list set accepted')
     except ValueError:check(True)
   elif name=='last_stone':
    for a in arrays((1,2,3),5):
     saved=a[:];counts=Counter(a)
     while sum(counts.values())>1:
      heavy=max(v for v,c in counts.items() if c);counts[heavy]-=1;light=max(v for v,c in counts.items() if c);counts[light]-=1
      if heavy!=light:counts[heavy-light]+=1
     expected=next((v for v,c in counts.items() if c),0);check(fn(a)==expected and a==saved)
   elif name=='relative_ranks':
    for n in range(7):
     for t in itertools.permutations(range(6),n):
      a=list(t);saved=a[:];ranks={v:i+1 for i,v in enumerate(sorted(a,reverse=True))};labels=['Gold Medal','Silver Medal','Bronze Medal'];check(fn(a)==[labels[ranks[v]-1] if ranks[v]<=3 else str(ranks[v]) for v in a] and a==saved)
   elif name=='matrix_kth':
    for a in ([[1,5,9],[10,11,13],[12,13,15]],[[1,3],[2,4]],[[-4,0,5],[-2,2,6]]):
     saved=copy.deepcopy(a);ordered=sorted(v for row in a for v in row)
     for k in range(1,len(ordered)+1):check(fn(a,k)==ordered[k-1] and a==saved)
    for rows in range(1,4):
     for cols in range(1,4):
      for t in itertools.combinations_with_replacement((-1,0,2),rows*cols):
       a=[list(t[i*cols:(i+1)*cols]) for i in range(rows)];saved=copy.deepcopy(a)
       for k in range(1,len(t)+1):check(fn(a,k)==t[k-1] and a==saved)
    for a,k in (([],1),([[]],1),([[1],[2,3]],1),([[1]],0),([[1]],2)):
     try:fn(a,k);raise AssertionError('invalid matrix/rank accepted')
     except ValueError:check(True)
   elif name=='least_interval':
    for counts in itertools.product(range(4),repeat=3):
     if sum(counts)>7:continue
     tasks=[c for c,n in zip('ABC',counts) for _ in range(n)]
     for cooldown in range(4):saved=tasks[:];check(fn(tasks,cooldown)==independent_task(tasks,cooldown) and tasks==saved,(tasks,cooldown))
   else:raise AssertionError('No independent oracle for '+name)

class Examples(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.parts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='code' and not dict(attrs).get('id'):self.active=True;self.parts.append('')
 def handle_endtag(self,tag):
  if tag=='code':self.active=False
 def handle_data(self,text):
  if self.active:self.parts[-1]+=text
root=Path(__file__).resolve().parent.parent
for id,l in p['lessons'].items():
 parser=Examples();parser.feed((root/(id+'.html')).read_text());first=next(iter(l['codes']))
 for example in parser.parts:
  if 'print(' not in example:continue
  ns={};exec('\n'.join(l['codes'][first]),ns);out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(example,ns)
  check(out.getvalue().splitlines()==['[1, 2, 2, 3]','[3, 2, 1, 2]'])
print(f'{checks} independent Python trace/result/work/identity, all 50 solved approaches, and static-example checks passed.')
