"""Exact displayed Python plus independent interface, recursive grammar, and expression oracles."""
import sys,json,random,itertools,contextlib,io
from fractions import Fraction
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(82)
def check(x):
 global checks
 assert x
 checks+=1
for case in p['commands']:
 code=p['codes'][case['kind']];ns={};exec('\n'.join(code),ns);created=[]
 if case['kind']=='linked':
  original=ns['Node'].__init__
  def initialize(self,value):original(self,value);created.append(self)
  ns['Node'].__init__=initialize
 counts={'pushes':0,'pops':0,'peeks':0,'underflows':0,'peak':0}
 def trace(frame,event,arg):
  if frame.f_code.co_filename=='<string>' and event=='line':
   text=code[frame.f_lineno-1].strip();name=frame.f_code.co_name
   if name=='push' and text in ['self.items.append(value)','self.count += 1']:counts['pushes']+=1
   if name=='pop' and text in ['return self.items.pop()','return node.value']:counts['pops']+=1
   if name=='peek' and text.startswith('return '):counts['peeks']+=1
   if text.startswith('results.append({"error"'):counts['underflows']+=1
   stack=frame.f_locals.get('self',frame.f_locals.get('stack'))
   if isinstance(stack,ns['Stack']):
    depth=len(stack.items) if case['kind']=='list' and hasattr(stack,'items') else getattr(stack,'count',0)
    counts['peak']=max(counts['peak'],depth)
  return trace
 sys.settrace(trace);stack,outputs=ns['run_stack'](case['values'],case['commands']);sys.settrace(None)
 final=case['final'];check(outputs==final['outputs']);check(all(counts[key]==final[key] for key in counts))
 oracle=case['values'][:];expected=[]
 for name,*args in case['commands']:
  if name=='push':expected.append(oracle.append(args[0]))
  elif name=='size':expected.append(len(oracle))
  elif name=='empty':expected.append(not oracle)
  elif not oracle:expected.append({'error':'pop from empty stack' if name=='pop' else 'peek at empty stack'})
  else:expected.append(oracle.pop() if name=='pop' else oracle[-1])
 if case['kind']=='list':actual=stack.items[:]
 else:
  labels={node:f'N{i}' for i,node in enumerate(created)};live=set();actual=[];at=stack.top
  while at:check(at not in live);live.add(at);actual.append(at.value);at=at.next
  actual.reverse();check(labels.get(stack.top)==final['top'] and stack.count==final['count'])
  check([{'id':labels[n],'value':n.value,'next':labels.get(n.next),'alive':n in live} for n in created]==final['nodes'])
 check(actual==oracle==final['values'] and outputs==expected)
def balanced_oracle(text):
 pairs={'(':')','[':']','{':'}'}
 def sequence(index,closing=None):
  while index<len(text):
   char=text[index]
   if char in pairs:
    index,valid=sequence(index+1,pairs[char])
    if not valid:return index,False
   else:return index+1,char==closing
  return index,closing is None
 end,valid=sequence(0);return valid and end==len(text)
for name,key in [('brackets','brackets'),('rpn','rpn')]:
 code=p['codes'][name];ns={};exec('\n'.join(code),ns)
 for case in p[key]:
  counts={'pushes':0,'pops':0,'pairs':0,'operators':0,'examined':0,'peak':0}
  def trace(frame,event,arg):
   if frame.f_code.co_filename=='<string>' and event=='line':
    line=frame.f_lineno
    if name=='brackets':
     if line==5:counts['examined']+=1
     if line==6:counts['pushes']+=1
     if line==10:counts['pops']+=1
     if line==11:counts['pairs']+=1
    else:
     if line==4:counts['examined']+=1
     if line in [5,20]:counts['pushes']+=1
     if line in [9,10]:counts['pops']+=1
     if line in [12,14,16,19]:counts['operators']+=1
    counts['peak']=max(counts['peak'],len(frame.f_locals.get('stack',[])))
   return trace
  sys.settrace(trace);answer=ns['balanced'](case['text']) if name=='brackets' else ns['evaluate'](case['tokens']);sys.settrace(None)
  final=case['final'];check(all(counts[k]==final[k] for k in counts))
  if name=='brackets':check(answer==final['result']==balanced_oracle(case['text']))
  else:
   # Independent right-to-left expression-tree evaluation; no operand stack.
   pending=case['tokens'][:]
   def expression():
    token=pending.pop()
    if token not in ['+','-','*','/']:return int(token)
    right=expression();left=expression()
    if token=='+':return left+right
    if token=='-':return left-right
    if token=='*':return left*right
    return int(Fraction(left,right))
   expected=expression();check(not pending and answer==expected and str(answer)==final['result'])
for problem in p['solutions']:
 for approach in ['bruteCode','optimalCode']:
  ns={};exec(problem[approach],ns);slug=problem['slug']
  if slug=='valid-parentheses':
   for case in p['brackets']:check(ns['valid_parentheses'](case['text'])==balanced_oracle(case['text']))
  elif slug=='baseball-game':
   fn=ns['baseball_score']
   for repeat in range(200):
    scores=[];ops=[]
    for _ in range(25):
     choices=['number']+(['C','D'] if scores else [])+(['+'] if len(scores)>=2 else [])
     token=random.choice(choices)
     if token=='number':value=random.randrange(-10,11);ops.append(str(value));scores.append(value)
     elif token=='C':scores.pop();ops.append(token)
     elif token=='D':scores.append(scores[-1]*2);ops.append(token)
     else:scores.append(scores[-1]+scores[-2]);ops.append(token)
    check(fn(ops)==sum(scores))
   for ops in [['C'],['D'],['+'],['1','+']]:
    try:fn(ops);raise AssertionError('missing ValueError')
    except ValueError:check(True)
  elif slug=='evaluate-reverse-polish-notation':
   fn=ns['evaluate_rpn']
   for case in p['rpn']:check(str(fn(case['tokens']))==case['final']['result'])
   for tokens in [[],['+'],['1','2']]:
    try:fn(tokens);raise AssertionError('missing ValueError')
    except ValueError:check(True)
   try:fn(['1','0','/']);raise AssertionError('missing ZeroDivisionError')
   except ZeroDivisionError:check(True)
  elif slug=='min-stack':
   for repeat in range(60):
    obj=ns['MinStack']();oracle=[]
    for _ in range(80):
     name=random.choice(['push','pop','top','get_min'])
     if name=='push':value=random.randrange(-3,4);check(obj.push(value) is None);oracle.append(value)
     elif not oracle:
      try:getattr(obj,name)();raise AssertionError('missing IndexError')
      except IndexError:check(True)
     else:check(getattr(obj,name)()==(oracle.pop() if name=='pop' else oracle[-1] if name=='top' else min(oracle)))
   duplicate=ns['MinStack']()
   for v in [3,1,1]:duplicate.push(v)
   duplicate.pop();check(duplicate.get_min()==1);duplicate.pop();check(duplicate.get_min()==3)
  else:
   fn=ns['largest_rectangle']
   for length in range(7):
    for heights in itertools.product(range(4),repeat=length):
     # Independent height-level scan for the widest consecutive qualifying bars.
     expected=0
     for level in range(1,max(heights,default=0)+1):
      width=0
      for height in heights:
       width=width+1 if height>=level else 0;expected=max(expected,width*level)
     check(fn(list(heights))==expected)
class Code(HTMLParser):
 def __init__(self):super().__init__();self.pre=False;self.current='';self.blocks=[]
 def handle_starttag(self,t,a):
  if t=='pre':self.pre=True;self.current=''
 def handle_data(self,data):
  if self.pre:self.current+=data
 def handle_endtag(self,t):
  if t=='pre':self.pre=False;self.blocks.append(self.current)
c=Code();c.feed((Path(__file__).resolve().parent.parent/'stacks.html').read_text())
for block in c.blocks:
 if block.startswith('# Paste either selected'):
  for kind in ['list','linked']:
   ns={};exec('\n'.join(p['codes'][kind]),ns);out=io.StringIO()
   with contextlib.redirect_stdout(out):exec(block,ns)
   check(out.getvalue()=="[None, None, 9, 9, 4, {'error': 'pop from empty stack'}, True]\n0\n")
 if block.startswith('def undo_latest'):
  out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(block,{})
  check(out.getvalue()=="type B\n['type A']\n")
print(f'{checks} independent Python interface/node, application/counter, solved-problem, and static-example checks passed.')
