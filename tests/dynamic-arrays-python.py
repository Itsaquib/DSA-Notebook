"""Exact displayed class and solutions versus independent Python list/answer oracles."""
import sys,json,random,itertools,copy,contextlib,io
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);ns={};exec(p['code'],ns);code=p['code'].splitlines();checks=0
random.seed(29)
def check(x):
 global checks
 assert x
 checks+=1
mutation_fragments=['grown[i] = self.buffer[i]','self.buffer[j] = self.buffer[j - 1]','self.buffer[j] = self.buffer[j + 1]','self.buffer[index] = value','self.buffer[self.size] = value','self.buffer[self.size - 1] = None']
mutation_set={i+1 for i,line in enumerate(code) if any(line.strip().startswith(s) for s in mutation_fragments)}
for case in p['traces']:
 copies=shifts=writes=initialized=0;peak=1;lines=[]
 def trace(frame,event,arg):
  global copies,shifts,writes,initialized,peak
  if frame.f_code.co_filename=='<string>' and event=='line':
   line=code[frame.f_lineno-1].strip()
   if frame.f_lineno in mutation_set:
    lines.append(frame.f_lineno)
    if line.startswith('grown[i]'):copies+=1
    elif line.startswith('self.buffer[j]'):shifts+=1
    else:writes+=1
   if line.startswith('self.buffer = [None]'):initialized+=1
   if line.startswith('grown = [None]'):
    cap=frame.f_locals['capacity'];initialized+=cap
    peak=max(peak,len(frame.f_locals['self'].buffer)+cap)
  return trace
 sys.settrace(trace)
 buffer,size,outputs=ns['run_dynamic'](case['values'],case['commands'])
 sys.settrace(None)
 check([buffer,size,outputs]==[case['buffer'],case['size'],case['outputs']])
 check([copies,shifts,writes,initialized,peak]==[case[k] for k in ['copies','shifts','writes','initialized','peak']])
 check(lines==case['mutationLines'])
 oracle=case['values'][:];answers=[]
 for name,*args in case['commands']:
  if name=='append':answers.append(oracle.append(args[0]))
  elif name=='insert':answers.append(oracle.insert(*args))
  elif name=='get':answers.append(oracle[args[0]])
  elif name=='set':oracle[args[0]]=args[1];answers.append(None)
  elif name=='remove':answers.append(oracle.pop(args[0]))
  elif name=='pop':answers.append(oracle.pop())
 check(buffer[:size]==oracle and outputs==answers)
# Invalid class operations must preserve the model and raise IndexError.
a=ns['DynamicArray']()
for method,args in [('get',(0,)),('set',(0,1)),('remove',(0,)),('pop',()),('insert',(1,1))]:
 try:getattr(a,method)(*args);raise AssertionError('missing IndexError')
 except IndexError:check(a.buffer==[None] and a.size==0)
for problem in p['solutions']:
 fs=[]
 for key in ['bruteCode','optimalCode']:
  scope={};exec(problem[key],scope);fs.append(scope[next(k for k in scope if k!='__builtins__')])
 if problem['slug']=='concatenation-of-array':
  for n in range(18):
   values=[random.randrange(-4,5) for _ in range(n)]
   for f in fs:
    original=values[:];check(f(values)==values*2 and values==original)
 elif problem['slug']=='remove-duplicates-from-sorted-array':
  for n in range(15):
   for repeat in range(15):
    values=sorted(random.randrange(-3,4) for _ in range(n));expected=sorted(set(values))
    for f in fs:
     array=values[:];k=f(array);check(k==len(expected) and array[:k]==expected and len(array)==len(values))
 elif problem['slug']=='rotate-array':
  for n in range(15):
   for k in range(30):
    values=list(range(n));cut=k%n if n else 0;expected=values[-cut:]+values[:-cut] if cut else values[:]
    for f in fs:
     array=values[:];check(f(array,k) is None and array==expected)
 elif problem['slug']=='spiral-matrix':
  for rows in range(8):
   for cols in range(8):
    matrix=[[r*cols+c for c in range(cols)] for r in range(rows)]
    # Independent peel-by-rotation oracle.
    rest=copy.deepcopy(matrix);answer=[]
    while rest and rest[0]:
     answer.extend(rest.pop(0));rest=[list(v) for v in zip(*rest)][::-1] if rest else []
    for f in fs:
     original=copy.deepcopy(matrix);check(f(matrix)==answer and matrix==original)
 else:
  for n in range(7):
   for values in itertools.product([-1,0,1,2,3],repeat=n):
    expected=next(v for v in range(1,n+2) if v not in values)
    for f in fs:check(f(list(values))==expected)
# Execute the HTML usage with the exact exported class.
class Code(HTMLParser):
 def __init__(self):super().__init__();self.pre=False;self.current='';self.blocks=[]
 def handle_starttag(self,t,a):
  if t=='pre':self.pre=True;self.current=''
 def handle_data(self,data):
  if self.pre:self.current+=data
 def handle_endtag(self,t):
  if t=='pre':self.pre=False;self.blocks.append(self.current)
c=Code();c.feed((Path(__file__).resolve().parent.parent/'dynamic-arrays.html').read_text())
for block in c.blocks:
 if block.startswith('# Use the complete DynamicArray'):
  stream=io.StringIO()
  with contextlib.redirect_stdout(stream):exec(block,ns)
  check(stream.getvalue()=='[-3, 8, 1, 6]\n[None, None, 8, None, 7, 9]\n')
print(f'{checks} independent Python class, cost/line, invalid-operation, solved-problem, and usage checks passed.')
