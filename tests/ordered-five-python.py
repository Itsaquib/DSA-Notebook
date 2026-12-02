"""Exact displayed structures/counters and independent answers for all fifty solved approaches."""
import sys,json,copy,itertools,random,builtins,math,io,contextlib
from pathlib import Path
from collections import Counter
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0
def check(v,detail=None):
 global checks
 assert v,detail
 checks+=1
cache={}
for lesson,l in p['lessons'].items():
 for mode,code in l['codes'].items():
  ns={};exec('\n'.join(code),ns);cache[lesson,mode]=ns
def canonical_native(node,family):
 if node is None:return None
 if family in ('bst','avl','red-black'):
  return [node.key,node.height if family=='avl' else None,node.red if family=='red-black' else None,canonical_native(node.left,family),canonical_native(node.right,family)]
 return [node.keys,node.leaf,node.minimum if family=='bplus' else None,node.next.keys[0] if family=='bplus' and node.next else None,[canonical_native(c,family) for c in node.children]]
def canonical_js(final,family):
 nodes={n['id']:n for n in final['nodes']}
 def visit(id):
  if id is None:return None
  n=nodes[id]
  if family in ('bst','avl','red-black'):return[n['keys'][0],n['height'] if family=='avl' else None,n['red'] if family=='red-black' else None,visit(n['children'][0]),visit(n['children'][1])]
  return[n['keys'],n['leaf'],n['minimum'] if family=='bplus' else None,nodes[n['next']]['keys'][0] if family=='bplus' and n['next'] else None,[visit(c) for c in n['children']]]
 return visit(final['root'])
for case in p['traces']:
 lesson,mode,values,commands,degree,f=case['id'],case['mode'],case['values'],case['commands'],case['degree'],case['final'];ns=cache[lesson,mode];saved=copy.deepcopy((values,commands))
 if lesson=='heaps':
  heap,outputs=ns['run_heap'](values,commands);check(heap.data==f['values'] and outputs==f['outputs']);check((heap.comparisons,heap.swaps)==(f['stats']['comparisons'],f['stats']['swaps']))
 else:
  tree,outputs=ns['run_tree'](values,commands,degree) if lesson=='b-trees' else ns['run_tree'](values,commands)
  family=mode if lesson=='b-trees' else lesson;check(tree.values()==f['values'] and outputs==f['outputs']);check(canonical_native(tree.root,family)==canonical_js(f,family),(lesson,mode,values,commands,'shape'))
  for key,count in f['stats'].items():check(getattr(tree,key,0)==count,(lesson,mode,key,getattr(tree,key,0),count))
 check((values,commands)==saved)

# General Python implementations also handle fanout/depth beyond the display limits.
for mode in ('btree','bplus'):
 ns=cache['b-trees',mode]
 for t in (2,3,5):
  for seed in range(12):
   rng=random.Random(seed);keys=list(range(60));rng.shuffle(keys);tree=ns['Tree'](t);expected=set()
   def inspect(node,root=True):
    if node is None:return([],0)
    check(node.keys==sorted(set(node.keys)))
    if mode=='btree':
     check((1 if root else t-1)<=len(node.keys)<=2*t-1)
     if node.leaf:check(not node.children);return(node.keys[:],1)
     check(len(node.children)==len(node.keys)+1);parts=[inspect(c,False) for c in node.children];check(len({h for v,h in parts})==1);out=[]
     for i,(v,h) in enumerate(parts):out+=v;out+=node.keys[i:i+1]
     check(out==sorted(set(out)));return(out,parts[0][1]+1)
    if node.leaf:check((1 if root else t)<=len(node.keys)<=2*t-1);check(node.minimum==node.keys[0]);return(node.keys[:],1)
    check((2 if root else t)<=len(node.children)<=2*t);parts=[inspect(c,False) for c in node.children];check(len({h for v,h in parts})==1);check(node.keys==[v[0] for v,h in parts[1:]]);out=[x for v,h in parts for x in v];check(node.minimum==out[0] and out==sorted(set(out)));return(out,parts[0][1]+1)
   for key in keys:tree.add(key);expected.add(key);check(inspect(tree.root)[0]==sorted(expected))
   rng.shuffle(keys)
   for key in keys:tree.remove(key);expected.remove(key);check(inspect(tree.root)[0]==sorted(expected));check(tree.values()==sorted(expected))

def arrays(domain,depth):
 for n in range(depth+1):yield from (list(t) for t in itertools.product(domain,repeat=n))
small=list(arrays((-1,0,1,2),4));ternary=list(arrays((0,1,2),5))
def bst_build(ns,values):
 root=None
 for value in values:
  if root is None:root=ns['TreeNode'](value);continue
  node=root
  while value!=node.val:
   side='left' if value<node.val else 'right'
   if getattr(node,side) is None:setattr(node,side,ns['TreeNode'](value));break
   node=getattr(node,side)
 return root
def nodes_of(root):
 out=[];pending=[root];seen=set()
 while pending:
  node=pending.pop()
  if node is None:continue
  check(builtins.id(node) not in seen,'cycle/shared node');seen.add(builtins.id(node));out.append(node);pending.extend((node.right,node.left))
 return out
def snap(nodes):return[(builtins.id(n),n.val,builtins.id(n.left),builtins.id(n.right)) for n in nodes]
def inorder(root):
 answer=[];pending=[];node=root
 while node is not None or pending:
  while node is not None:pending.append(node);node=node.left
  node=pending.pop();answer.append(node.val);node=node.right
 return answer
def balanced(root):
 if root is None:return 0
 left,right=balanced(root.left),balanced(root.right)
 return -1 if left<0 or right<0 or abs(left-right)>1 else max(left,right)+1
orders=[list(t) for n in range(6) for t in itertools.permutations(range(n))]
for lesson,l in p['lessons'].items():
 for s in l['solutions']:
  for approach in ('bruteCode','optimalCode'):
   ns={};exec(s[approach],ns);fn=ns[s['fn']];name=s['fn']
   if name in ('search_bst','range_sum_bst','kth_bst','delete_bst','recover_bst','rebalance_bst'):
    for values in orders:
     root=bst_build(ns,values);nodes=nodes_of(root);before=snap(nodes);ordered=sorted(values)
     if name=='search_bst':
      for target in range(-1,len(values)+1):result=fn(root,target);check(result is next((n for n in nodes if n.val==target),None))
      check(snap(nodes)==before)
     elif name=='range_sum_bst':
      for low in range(-1,5):
       for high in range(low,6):check(fn(root,low,high)==sum(v for v in values if low<=v<=high))
      check(snap(nodes)==before)
     elif name=='kth_bst':
      for k in range(1,len(values)+1):check(fn(root,k)==ordered[k-1])
      for k in (0,len(values)+1):
       try:fn(root,k);raise AssertionError('invalid rank accepted')
       except ValueError:check(True)
      check(snap(nodes)==before)
     elif name=='delete_bst':
      for key in range(-1,len(values)+1):
       original=bst_build(ns,values);old_nodes=nodes_of(original);saved=snap(old_nodes);out=fn(original,key);check(inorder(out)==[v for v in ordered if v!=key]);new_nodes=nodes_of(out)
       if approach=='bruteCode':check(snap(old_nodes)==saved);check(not({builtins.id(n) for n in old_nodes}&{builtins.id(n) for n in new_nodes}))
       else:check({builtins.id(n) for n in new_nodes}<={builtins.id(n) for n in old_nodes})
     elif name=='recover_bst':
      if len(nodes)<2:check(fn(root) is None and snap(nodes)==before)
      for a,b in itertools.combinations(range(len(nodes)),2):
       original=bst_build(ns,values);items=nodes_of(original);links=[(n,n.left,n.right) for n in items];items[a].val,items[b].val=items[b].val,items[a].val;check(fn(original) is None);check(inorder(original)==ordered);check(all((n.left,n.right)==(left,right) for n,left,right in links))
     else:
      out=fn(root);check(inorder(out)==ordered and balanced(out)>=0);check(snap(nodes)==before);check(not({builtins.id(n) for n in nodes}&{builtins.id(n) for n in nodes_of(out)}))
   elif name=='is_balanced':
    for values in orders:
     root=bst_build(ns,values);nodes=nodes_of(root);saved=snap(nodes);check(fn(root)==(balanced(root)>=0) and snap(nodes)==saved)
   elif name=='sorted_array_bst':
    for n in range(21):a=list(range(-n,n,2));saved=a[:];out=fn(a);check(inorder(out)==a and balanced(out)>=0 and a==saved)
   elif name=='list_to_bst':
    for n in range(7):
     for t in itertools.combinations_with_replacement((-2,0,3),n):
      dummy=tail=ns['ListNode']();items=[]
      for value in t:tail.next=ns['ListNode'](value);tail=tail.next;items.append(tail)
      saved=[n.next for n in items];out=fn(dummy.next);check(inorder(out)==list(t) and balanced(out)>=0);check([n.next for n in items]==saved)
   elif name=='rank_smaller':
    for a in small:saved=a[:];check(fn(a)==[sum(w<v for w in a[i+1:]) for i,v in enumerate(a)] and a==saved)
   elif name=='contains_duplicate':
    for a in small:saved=a[:];check(fn(a)==(len(set(a))<len(a)) and a==saved)
   elif name=='nearby_duplicate':
    for a in small:
     for k in range(-1,6):saved=a[:];expected=any(a[i]==a[j] and j-i<=k for i in range(len(a)) for j in range(i+1,len(a)));check(fn(a,k)==expected and a==saved)
   elif name=='pattern_132':
    for a in arrays((-1,0,1,2),5):saved=a[:];check(fn(a)==any(x<z<y for x,y,z in itertools.combinations(a,3)) and a==saved)
   elif name=='calendar_bookings':
    intervals=[(a,b) for a in range(4) for b in range(a+1,5)]
    for n in range(4):
     for source in itertools.product(intervals,repeat=n):
      a=[list(t) for t in source];saved=copy.deepcopy(a);accepted=[];expected=[]
      for start,end in a:
       okay=not any(max(start,l)<min(end,r) for l,r in accepted);expected.append(okay)
       if okay:accepted.append((start,end))
      check(fn(a)==expected and a==saved)
   elif name=='range_sum_count':
    for a in small:
     for low in range(-2,3):
      for high in range(low,3):saved=a[:];expected=sum(low<=sum(a[i:j])<=high for i in range(len(a)) for j in range(i+1,len(a)+1));check(fn(a,low,high)==expected and a==saved)
   elif name in ('binary_find','search_insert'):
    for n in range(6):
     for t in itertools.combinations_with_replacement((-2,0,3),n):
      a=list(t)
      for target in range(-3,5):
       result=fn(a,target);expected=next((i for i,v in enumerate(a) if v>=target),n)
       check(result==expected if name=='search_insert' else (result==-1 and target not in a)or(0<=result<n and a[result]==target));check(a==list(t))
   elif name=='search_matrix':
    for a in ([],[[]],[[-2]],[[1,3,5],[7,9,11]],[[-5,-4],[-1,0],[2,3]]):
     for target in range(-6,13):saved=copy.deepcopy(a);check(fn(a,target)==any(target in row for row in a) and a==saved)
   elif name=='merge_intervals':
    for n in range(4):
     for source in itertools.product(((0,0),(0,2),(1,3),(4,5)),repeat=n):
      a=[list(t) for t in source];saved=copy.deepcopy(a);points={x for low,high in a for x in range(2*low,2*high+1)};groups=[]
      for x in sorted(points):
       if groups and groups[-1][-1]+1==x:groups[-1].append(x)
       else:groups.append([x])
      check(fn(a)==[[g[0]//2,g[-1]//2] for g in groups] and a==saved)
   elif name=='smallest_range':
    runs=[list(t) for n in (1,2) for t in itertools.combinations_with_replacement((-2,0,3),n)]
    for k in (1,2,3):
     for source in itertools.product(runs,repeat=k):
      a=copy.deepcopy(list(source));saved=copy.deepcopy(a);best=min((max(t)-min(t),min(t),max(t)) for t in itertools.product(*a));check(fn(a)==list(best[1:]) and a==saved)
   elif name=='kth_stream':
    for initial in arrays((-1,1),2):
     for arrivals in arrays((-1,0,2),3):
      for k in range(1,5):saved=copy.deepcopy((initial,arrivals));expected=[sorted(initial+arrivals[:i+1])[-k] if len(initial)+i+1>=k else None for i in range(len(arrivals))];check(fn(k,initial,arrivals)==expected and (initial,arrivals)==saved)
   elif name=='take_gifts':
    for a in arrays((0,1,4,16),4):
     for k in range(5):
      pool=a[:]
      for _ in range(k):
       if pool:pool[pool.index(max(pool))]=math.isqrt(max(pool))
      saved=a[:];check(fn(a,k)==sum(pool) and a==saved)
   elif name=='top_frequent':
    for a in ternary:
     expected=sorted(set(a),key=lambda v:(-a.count(v),a.index(v)))
     for k in range(1,len(expected)+1):saved=a[:];check(fn(a,k)==expected[:k] and a==saved)
   elif name=='smallest_pairs':
    ordered=[list(t) for n in range(4) for t in itertools.combinations_with_replacement((-1,0,2),n)]
    for a in ordered:
     for b in ordered:
      pairs=sorted((x+y,i,j) for i,x in enumerate(a) for j,y in enumerate(b))
      for k in range(6):saved=copy.deepcopy((a,b));check(fn(a,b,k)==[[a[i],b[j]] for total,i,j in pairs[:k]] and (a,b)==saved)
   elif name=='stream_medians':
    for a in small:
     expected=[]
     for i in range(1,len(a)+1):ordered=sorted(a[:i]);m=i//2;expected.append(ordered[m] if i%2 else (ordered[m-1]+ordered[m])/2)
     saved=a[:];check(fn(a)==expected and a==saved)
   else:raise AssertionError('No independent oracle: '+name)

class Examples(HTMLParser):
 def __init__(self):super().__init__();self.active=False;self.parts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='code' and not dict(attrs).get('id'):self.active=True;self.parts.append('')
 def handle_endtag(self,tag):
  if tag=='code':self.active=False
 def handle_data(self,text):
  if self.active:self.parts[-1]+=text
root=Path(__file__).resolve().parent.parent
for lesson,l in p['lessons'].items():
 parser=Examples();parser.feed((root/(lesson+'.html')).read_text());first=next(iter(l['codes']))
 for example in parser.parts:
  if 'print(' not in example:continue
  ns={};exec('\n'.join(l['codes'][first]),ns);out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(example,ns)
  expected=["['report', 'mail']"] if 'jobs, serial' in example else ['[3, 6, 5]','[1, None, 1, 0, 2]'] if lesson=='heaps' else ['[6, 8, 10]','[True, True, [6, 8]]']
  check(out.getvalue().splitlines()==expected,(lesson,out.getvalue().splitlines(),expected))
print(f'{checks} independent Python structure/work, general-degree stress, solved-approach, and static-example checks passed.')
