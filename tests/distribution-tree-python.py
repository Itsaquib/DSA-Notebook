"""Exact displayed Python, work counters, record identities, and independent solved answers."""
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
 def __new__(cls,value,origin):
  obj=int.__new__(cls,value);obj.origin=origin;return obj
cache={}
for lesson_id,l in p['lessons'].items():
 for mode,code in l['codes'].items():
  ns={};exec(compile('\n'.join(code),lesson_id+'/'+mode,'exec'),ns);cache[lesson_id,mode]=ns
for case in p['traces']:
 lesson_id,mode,args,f=case['id'],case['mode'],case['args'],case['final'];lines=p['lessons'][lesson_id]['codes'][mode];hits=Counter();depth=peak=entered=peak_queue=0;locals_at_return={}
 def trace(frame,event,arg):
  global depth,peak,entered,peak_queue,locals_at_return
  if frame.f_code.co_filename==lesson_id+'/'+mode:
   name=frame.f_code.co_name
   if event=='line':hits[lines[frame.f_lineno-1].strip()]+=1
   if name=='visit':
    if event=='call':depth+=1;peak=max(peak,depth);entered+=frame.f_locals['node'] is not None
    if event=='return':depth-=1
   if name=='traverse' and 'queue' in frame.f_locals:peak_queue=max(peak_queue,len(frame.f_locals['queue']))
   if event=='return' and name=='quickselect':locals_at_return=dict(frame.f_locals)
  return trace
 values=args[0];tagged=[];origin=0
 for value in values:
  tagged.append(None if value is None else Tagged(value,origin))
  if value is not None:origin+=1
 saved=tagged[:];fn=cache[lesson_id,mode]['traverse' if lesson_id=='binary-trees' else lesson_id.replace('-','_')]
 sys.settrace(trace);answer=fn(tagged,*args[1:]);sys.settrace(None)
 check(tagged==saved)
 if lesson_id=='quickselect':
  check(int(answer)==sorted(values)[args[1]-1]==f['result']);nums=locals_at_return['nums'];check(list(map(int,nums))==f['values'] and [v.origin for v in nums]==f['ids'])
  comparisons=hits['if nums[scan] < pivot:']+hits['elif nums[scan] > pivot:'];swaps=sum(count for text,count in hits.items() if text.startswith('nums[') and '], nums[' in text.split(' = ')[0])
  check((comparisons,swaps,hits['pivot = nums[hi]'])==(f['comparisons'],f['swaps'],f['partitions']))
 elif lesson_id=='binary-trees':
  check(list(map(int,answer))==f['result']);check(['n'+str(v.origin) for v in answer]==f['order']);check(len(answer)==f['entered'])
  check((peak,peak_queue)==(f['peakFrames'],f['peakQueue']),(mode,values,'frontier',peak,peak_queue,f))
  if mode!='levelorder':check(entered==f['entered'])
 else:
  check(list(map(int,answer))==sorted(values)==f['result'])
  if not(lesson_id=='counting-sort' and mode=='rebuild'):check([v.origin for v in answer]==f['ids'])
  else:check(all(type(v) is int for v in answer))
  if lesson_id=='counting-sort':
   check(hits['counts[value - low] += 1']==f['tallies']);check(hits['counts[key] += counts[key - 1]']==f['prefixAdds']);check(hits['answer[counts[key]] = nums[index]']+hits['answer.append(key + low)']==f['placements'])
  elif lesson_id=='radix-sort':
   check(hits['counts = [0] * base']==f['passes']);check(hits['digit = ((value - offset) // place) % base']+hits['digit = ((nums[index] - offset) // place) % base']==f['digitReads']);check(hits['counts[digit] += 1']==f['tallies']);check(hits['counts[digit] += counts[digit - 1]']==f['prefixAdds']);check(hits['answer[counts[digit]] = nums[index]']==f['placements'])
  else:
   check(hits['buckets[index].append(value)']==f['distributed']);check(hits['if bucket[position - 1] <= key:']+hits['if bucket[scan] < bucket[best]:']==f['comparisons']);check(hits['bucket[start], bucket[best] = bucket[best], bucket[start]']==f['swaps'])

def arrays(domain,depth):
 for n in range(depth+1):yield from (list(t) for t in itertools.product(domain,repeat=n))
small=list(arrays((-1,0,1,2),4));positive=list(arrays((0,1,3,7),4));ternary=list(arrays((0,1,2),5))
def shapes(n):
 if not n:return [None]
 return [(left,right) for size in range(n) for left in shapes(size) for right in shapes(n-1-size)]
def tree_case(ns,shape,mask):
 serial=0
 def build(shape):
  nonlocal serial
  if shape is None:return None
  value=2 if mask>>serial&1 else -3;serial+=1
  return ns['TreeNode'](value,build(shape[0]),build(shape[1]))
 return build(shape)
def inventory(root):
 nodes=[];pending=[(root,None,0)];parent={};depths={}
 while pending:
  node,par,depth=pending.pop()
  if node is None:continue
  nodes.append(node);parent[node]=par;depths[node]=depth;pending.extend(((node.right,node,depth+1),(node.left,node,depth+1)))
 return nodes,parent,depths
def snapshot(nodes):return [(builtins.id(n),n.val,builtins.id(n.left) if n.left else None,builtins.id(n.right) if n.right else None) for n in nodes]
for lesson_id,l in p['lessons'].items():
 for solution in l['solutions']:
  for approach in ('bruteCode','optimalCode'):
   ns={};exec(solution[approach],ns);fn=ns[solution['fn']];name=solution['fn']
   if name=='height_checker':
    for a in arrays((1,2,4,100),4):saved=a[:];check(fn(a)==sum(x!=y for x,y in zip(a,sorted(a))) and a==saved)
   elif name=='relative_sort':
    for a in ternary:
     for n in range(len(set(a))+1):
      for priority in itertools.permutations(sorted(set(a)),n):
       b=list(priority);saved=copy.deepcopy((a,b));key={v:i for i,v in enumerate(b)};expected=sorted(a,key=lambda v:(0,key[v]) if v in key else (1,v));check(fn(a,b)==expected and (a,b)==saved)
   elif name=='sort_colors':
    for original in ternary:
     a=original[:];result=fn(a);check(result is None and a==sorted(original))
   elif name=='h_index':
    for a in positive:saved=a[:];expected=max(h for h in range(len(a)+1) if sum(v>=h for v in a)>=h);check(fn(a)==expected and a==saved)
   elif name=='missing_positive':
    for original in small:
     a=original[:];expected=next(v for v in range(1,len(a)+2) if v not in a);check(fn(a)==expected and (a==original if approach=='bruteCode' else sorted(a)==sorted(original)))
   elif name=='sort_bits':
    for a in list(arrays((0,1,3,4,7,8),3))+[[10000,8191,0,1024,9999]]:saved=a[:];expected=sorted(a,key=lambda v:(sum((v>>i)&1 for i in range(14)),v));check(fn(a)==expected and a==saved)
   elif name=='minimum_digit_sum':
    for number in list(range(1000,10000,11))+[1000,1001,9000,9999]:
     digits=str(number);expected=min(int(''.join(t[:2]))+int(''.join(t[2:])) for t in itertools.permutations(digits));check(fn(number)==expected)
   elif name=='trimmed_indices':
    for n in range(1,4):
     for t in itertools.product(('00','01','02','10','11'),repeat=n):
      a=list(t);queries=[[k,trim] for trim in (1,2) for k in range(1,n+1)];saved=copy.deepcopy((a,queries));expected=[sorted(range(n),key=lambda i:(int(a[i][-trim:]),i))[k-1] for k,trim in queries];check(fn(a,queries)==expected and (a,queries)==saved)
    check(fn(['123'],[])==[])
   elif name=='radix_array':
    for a in small+[[-99,99,0,-99],[10,1,100,-100]]:saved=a[:];check(fn(a)==sorted(a) and a==saved)
   elif name=='count_smaller':
    for a in small:saved=a[:];check(fn(a)==[sum(w<v for w in a[i+1:]) for i,v in enumerate(a)] and a==saved)
   elif name=='contains_duplicate':
    for a in small:saved=a[:];check(fn(a)==(len(set(a))<len(a)) and a==saved)
   elif name=='frequency_sort':
    for a in small:saved=a[:];counts=Counter(a);expected=[v for v in sorted(counts,key=lambda v:(counts[v],-v)) for _ in range(counts[v])];check(fn(a)==expected and a==saved)
   elif name=='top_frequent':
    for a in ternary:
     order=sorted(set(a),key=lambda v:(-a.count(v),a.index(v)))
     for k in range(1,len(order)+1):saved=a[:];check(fn(a,k)==order[:k] and a==saved)
   elif name=='top_words':
    for a in arrays(('a','bb','c'),5):
     order=sorted(set(a),key=lambda word:(-sum(word==v for v in a),word))
     for k in range(1,len(order)+1):saved=a[:];check(fn(a,k)==order[:k] and a==saved)
   elif name=='nearby_almost':
    for a in arrays((-2,-1,0,2),4):
     for k in range(5):
      for t in range(-1,4):saved=a[:];expected=any(j-i<=k and abs(a[j]-a[i])<=t for i in range(len(a)) for j in range(i+1,len(a)));check(fn(a,k,t)==expected and a==saved)
   elif name=='kth_stream':
    for initial in arrays((-1,1),2):
     for arrivals in arrays((-1,0,2),3):
      for k in range(1,5):
       saved=copy.deepcopy((initial,arrivals));expected=[sorted(initial+arrivals[:i+1])[-k] if len(initial)+i+1>=k else None for i in range(len(arrivals))];check(fn(k,initial,arrivals)==expected and (initial,arrivals)==saved)
   elif name=='max_subsequence':
    for a in small:
     for k in range(len(a)+1):
      ids=max(itertools.combinations(range(len(a)),k),key=lambda t:sum(a[i] for i in t));saved=a[:];check(fn(a,k)==[a[i] for i in ids] and a==saved)
   elif name=='quick_kth':
    random.seed(83)
    for a in small:
     for k in range(1,len(a)+1):saved=a[:];check(fn(a,k)==sorted(a)[-k] and a==saved)
   elif name=='closest_points':
    random.seed(93)
    for n in range(5):
     for t in itertools.product(((-1,-1),(0,0),(1,-1)),repeat=n):
      a=[list(v) for v in t];order=sorted(range(n),key=lambda i:(sum(x*x for x in a[i]),i))
      for k in range(n+1):saved=copy.deepcopy(a);check(fn(a,k)==[a[i] for i in order[:k]] and a==saved)
   elif name=='median_two':
    ordered=[list(t) for n in range(5) for t in itertools.combinations_with_replacement((-2,0,3),n)]
    for a in ordered:
     for b in ordered:
      if not a and not b:continue
      saved=copy.deepcopy((a,b));merged=sorted(a+b);mid=len(merged)//2;expected=merged[mid] if len(merged)%2 else (merged[mid-1]+merged[mid])/2;check(fn(a,b)==expected and (a,b)==saved)
   elif name in ('tree_inorder','tree_depth','tree_levels','valid_bst','max_tree_path'):
    for n in range(6):
     for shape in shapes(n):
      for mask in (0,(1<<n)-1,(1<<n)//3):
       root=tree_case(ns,shape,mask);nodes,parent,depths=inventory(root);saved=snapshot(nodes)
       if name=='tree_inorder':
        expected=[];events=[(root,False)]
        while events:
         node,emit=events.pop()
         if node is None:continue
         if emit:expected.append(node.val)
         else:events.extend(((node.right,False),(node,True),(node.left,False)))
       elif name=='tree_depth':expected=max(depths.values(),default=-1)+1
       elif name=='tree_levels':
        expected=[]
        for node in sorted(nodes,key=lambda v:depths[v]):
         if len(expected)<=depths[node]:expected.append([])
         expected[depths[node]].append(node.val)
       elif name=='valid_bst':
        expected=True
        for node in nodes:
         child=node
         while parent[child] is not None:
          par=parent[child];expected &= node.val<par.val if par.left is child else node.val>par.val;child=par
       else:
        expected=None
        for a in nodes:
         ancestors=[];at=a
         while at is not None:ancestors.append(at);at=parent[at]
         for b in nodes:
          trail=[];at=b
          while at not in ancestors:trail.append(at);at=parent[at]
          total=sum(node.val for node in trail+ancestors[:ancestors.index(at)+1]);expected=total if expected is None else max(expected,total)
       check(fn(root)==expected,(name,n,mask));check(snapshot(nodes)==saved,'tree links changed')
   else:raise AssertionError('Missing oracle: '+name)

class Examples(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.parts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='code' and not dict(attrs).get('id'):self.active=True;self.parts.append('')
 def handle_endtag(self,tag):
  if tag=='code':self.active=False
 def handle_data(self,text):
  if self.active:self.parts[-1]+=text
root=Path(__file__).resolve().parent.parent
for lesson_id,l in p['lessons'].items():
 parser=Examples();parser.feed((root/(lesson_id+'.html')).read_text());first=next(iter(l['codes']))
 expected=['3','[7, 2, 5, 3, 5, 1]'] if lesson_id=='quickselect' else ['[1, 2, 4, 3]','[1, 2, 3, None, 4]'] if lesson_id=='binary-trees' else ['[1, 2, 2, 3]','[3, 2, 1, 2]']
 for example in parser.parts:
  if 'print(' not in example:continue
  ns={};exec('\n'.join(l['codes'][first]),ns);out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(example,ns)
  check(out.getvalue().splitlines()==expected)
print(f'{checks} independent Python result/work/identity and all 50 solved-approach checks passed; static examples execute.')
