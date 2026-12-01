"""Execute exact displayed classes/functions; validate links, identities and independent oracles."""
import sys,json,random,copy,io,contextlib
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(72)
def check(x):
 global checks
 assert x
 checks+=1
for case in p['traces']:
 code=p['codes'][case['kind']];ns={};exec('\n'.join(code),ns)
 created=[];original_init=ns['Node'].__init__
 def tracked_init(self,value):
  original_init(self,value);created.append(self)
 ns['Node'].__init__=tracked_init
 link_lines=[];advance_lines=[]
 def trace(frame,event,arg):
  if frame.f_code.co_filename=='<string>' and event=='line':
   text=code[frame.f_lineno-1].strip()
   if ('.next =' in text or '.prev =' in text) and not text.startswith(('self.next =','self.prev =')):link_lines.append(frame.f_lineno)
   if text in ['before = before.next','current = current.next','current = current.prev','following = current.next  # Save before rewriting.']:advance_lines.append(frame.f_lineno)
  return trace
 sys.settrace(trace);linked,outputs=ns['run_linked'](case['values'],case['commands']);sys.settrace(None)
 labels={node:f'N{i}' for i,node in enumerate(created)}
 def ident(node):return labels.get(node)
 check(ident(linked.head)==case['head'] and ident(linked.tail)==case['tail'] and linked.size==case['size'])
 check(outputs==case['outputs'])
 live=set();at=linked.head
 for _ in range(linked.size):check(at is not None and at not in live);live.add(at);at=at.next
 check(at is (linked.head if linked.size and case['kind']=='circular' else None))
 serialized=[]
 for node in created:
  row={'id':labels[node],'value':node.value,'next':ident(node.next),'alive':node in live}
  if case['kind']=='doubly':row['prev']=ident(node.prev)
  serialized.append(row)
 check(serialized==case['nodes'])
 check(len(created)==case['allocated'] and len(link_lines)==case['links'] and len(advance_lines)==case['advances'])
 check(link_lines==case['linkLines'] and advance_lines==case['advanceLines'])
 oracle=case['values'][:];answers=[]
 for name,*args in case['commands']:
  if name=='append':answers.append(oracle.append(args[0]))
  elif name=='prepend':oracle.insert(0,args[0]);answers.append(None)
  elif name=='insert':answers.append(oracle.insert(*args))
  elif name=='remove':answers.append(oracle.pop(args[0]))
  elif name=='find':answers.append(oracle.index(args[0]) if args[0] in oracle else -1)
  elif name=='walk':answers.append(oracle[:])
  elif name=='backward':answers.append(oracle[::-1])
  else:oracle.reverse();answers.append(None)
 check(linked.walk()==oracle and outputs==answers)
# Standalone problem code provides its own complete ListNode class.
def build(cls,values):
 nodes=[cls(v) for v in values]
 for a,b in zip(nodes,nodes[1:]):a.next=b
 return (nodes[0] if nodes else None),nodes
def collect(head):
 nodes=[];seen=set()
 while head is not None:
  check(head not in seen);seen.add(head);nodes.append(head);head=head.next
 return nodes
fn_names={'reverse-linked-list':'reverse_list','merge-two-sorted-lists':'merge_lists','remove-nth-node-from-end-of-list':'remove_nth','linked-list-cycle-ii':'cycle_entry','reverse-nodes-in-k-group':'reverse_k_group'}
for solution in p['solutions']:
 for approach in ['bruteCode','optimalCode']:
  ns={};exec(solution[approach],ns);fn=ns[fn_names[solution['slug']]];Node=ns['ListNode']
  if solution['slug']=='reverse-linked-list':
   for n in range(16):
    values=[random.randrange(3) for _ in range(n)];head,nodes=build(Node,values);old=[v.next for v in nodes];result=collect(fn(head))
    check([v.val for v in result]==values[::-1])
    if approach=='optimalCode':check(result==nodes[::-1])
    else:check(not set(result)&set(nodes) and [v.next for v in nodes]==old)
  elif solution['slug']=='merge-two-sorted-lists':
   for repeat in range(100):
    av=sorted(random.randrange(5) for _ in range(random.randrange(10)));bv=sorted(random.randrange(5) for _ in range(random.randrange(10)))
    a,an=build(Node,av);b,bn=build(Node,bv);old=[n.next for n in an+bn];result=collect(fn(a,b))
    check([v.val for v in result]==sorted(av+bv))
    if approach=='optimalCode':check(set(result)==set(an+bn))
    else:check([n.next for n in an+bn]==old and not set(result)&set(an+bn))
  elif solution['slug']=='remove-nth-node-from-end-of-list':
   for size in range(12):
    for n in range(-1,size+3):
     head,nodes=build(Node,list(range(size)));old=[v.next for v in nodes]
     if not 1<=n<=size:
      try:fn(head,n);raise AssertionError('missing ValueError')
      except ValueError:check([v.next for v in nodes]==old)
     else:result=collect(fn(head,n));check(result==nodes[:size-n]+nodes[size-n+1:])
  elif solution['slug']=='linked-list-cycle-ii':
   for n in range(12):
    for entry in range(-1,n):
     head,nodes=build(Node,[1]*n)
     if entry>=0:nodes[-1].next=nodes[entry]
     old=[v.next for v in nodes];answer=fn(head)
     check(answer is (nodes[entry] if entry>=0 else None));check([v.next for v in nodes]==old)
  else:
   for n in range(13):
    for k in range(-1,16):
     head,nodes=build(Node,[i%3 for i in range(n)]);old=[v.next for v in nodes]
     if k<1:
      try:fn(head,k);raise AssertionError('missing ValueError')
      except ValueError:check([v.next for v in nodes]==old)
     else:
      expected=[]
      for begin in range(0,n,k):
       block=nodes[begin:begin+k];expected+=block[::-1] if len(block)==k else block
      result=collect(fn(head,k));check(result==expected and [v.val for v in nodes]==[i%3 for i in range(n)])
# The usage block must work under all three selected complete classes.
class Code(HTMLParser):
 def __init__(self):super().__init__();self.pre=False;self.current='';self.blocks=[]
 def handle_starttag(self,t,a):
  if t=='pre':self.pre=True;self.current=''
 def handle_data(self,data):
  if self.pre:self.current+=data
 def handle_endtag(self,t):
  if t=='pre':self.pre=False;self.blocks.append(self.current)
c=Code();c.feed((Path(__file__).resolve().parent.parent/'linked-lists.html').read_text())
for block in c.blocks:
 if block.startswith('# Paste the selected complete'):
  for code in p['codes'].values():
   ns={};exec('\n'.join(code),ns);out=io.StringIO()
   with contextlib.redirect_stdout(out):exec(block,ns)
   check(out.getvalue()=='[1, 7, 4]\n[None, 8, 2, None, [1, 7, 4]]\n')
print(f'{checks} independent Python class/cost/identity, solved-problem, and usage checks passed.')
