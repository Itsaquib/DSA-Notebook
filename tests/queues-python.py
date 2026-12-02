"""Run exact displayed Python against independent FIFO, window, schedule, and problem oracles."""
import sys,json,random,itertools,contextlib,io,copy
from collections import Counter
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(35)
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
 counts={'enqueues':0,'dequeues':0,'fronts':0,'shifts':0,'underflows':0,'peak':0}
 def trace(frame,event,arg):
  if frame.f_code.co_filename=='<string>' and event=='line':
   text=code[frame.f_lineno-1].strip();name=frame.f_code.co_name
   if name=='enqueue' and text in ['self.items.append(value)','self.count += 1']:counts['enqueues']+=1
   if name=='dequeue' and text in ['return value','return self.items.popleft()','return node.value']:counts['dequeues']+=1
   if name=='front' and text.startswith('return '):counts['fronts']+=1
   if text.startswith('self.items[i - 1] ='):counts['shifts']+=1
   if text.startswith('results.append({"error"'):counts['underflows']+=1
   queue=frame.f_locals.get('self',frame.f_locals.get('queue'))
   if isinstance(queue,ns['Queue']):
    size=getattr(queue,'count',0) if case['kind']=='linked' else len(queue.items) if hasattr(queue,'items') else 0
    counts['peak']=max(counts['peak'],size)
  return trace
 sys.settrace(trace);queue,outputs=ns['run_queue'](case['values'],case['commands']);sys.settrace(None);final=case['final']
 check(outputs==final['outputs']);check(all(counts[k]==final[k] for k in counts))
 oracle=case['values'][:];expected=[];shifts=0
 for name,*args in case['commands']:
  if name=='enqueue':expected.append(oracle.append(args[0]))
  elif name=='size':expected.append(len(oracle))
  elif name=='empty':expected.append(not oracle)
  elif not oracle:expected.append({'error':'dequeue from empty queue' if name=='dequeue' else 'front of empty queue'})
  elif name=='dequeue':shifts+=len(oracle)-1;expected.append(oracle.pop(0))
  else:expected.append(oracle[0])
 if case['kind']=='linked':
  labels={node:f'N{i}' for i,node in enumerate(created)};live=set();actual=[];at=queue.head
  while at:check(at not in live);live.add(at);actual.append(at.value);at=at.next
  check(labels.get(queue.head)==final['head'] and labels.get(queue.tail)==final['tail'] and queue.count==final['count'])
  check([{'id':labels[n],'value':n.value,'next':labels.get(n.next),'alive':n in live} for n in created]==final['nodes'])
 else:actual=list(queue.items)
 check(actual==oracle==final['values'] and outputs==expected);check(final['shifts']==(shifts if case['kind']=='list' else 0))
for name in ['recent','round']:
 code=p['codes'][name];ns={};exec('\n'.join(code),ns)
 for case in p[name]:
  counts={'enqueues':0,'dequeues':0,'peak':0};counts['examined' if name=='recent' else 'time']=0
  def trace(frame,event,arg):
   if frame.f_code.co_filename=='<string>' and frame.f_code.co_name in ['recent_counts','finish_times'] and event=='line':
    line=frame.f_lineno
    if name=='recent':
     if line==7:counts['enqueues']+=1;counts['examined']+=1
     if line==9:counts['dequeues']+=1
    else:
     if line==5:counts['enqueues']+=sum(v>0 for v in case['work'])
     if line==9:counts['dequeues']+=1
     if line==11:counts['time']+=1
     if line==13:counts['enqueues']+=1
    counts['peak']=max(counts['peak'],len(frame.f_locals.get('queue',[])))
   return trace
  sys.settrace(trace);answer=ns['recent_counts'](case['times'],case['window']) if name=='recent' else ns['finish_times'](case['work']);sys.settrace(None)
  check(answer==case['final']['result']);check(all(counts[k]==case['final'][k] for k in counts))
  if name=='recent':
   expected=[sum(time-case['window']<=old<=time for old in case['times']) for time in case['times']]
  else:
   # Independent repeated cyclic scan, with no queue representation.
   remaining=case['work'][:];expected=[0]*len(remaining);time=0
   while any(remaining):
    for job,amount in enumerate(remaining):
     if amount:
      remaining[job]-=1;time+=1
      if remaining[job]==0:expected[job]=time
   check(case['final']['remaining']==remaining and case['final']['time']==sum(case['work']))
  check(answer==expected)
for problem in p['solutions']:
 for approach in ['bruteCode','optimalCode']:
  ns={};exec(problem[approach],ns);slug=problem['slug']
  if slug=='number-of-recent-calls':
   for repeat in range(40):
    obj=ns['RecentCounter']();history=[];time=0
    for _ in range(35):
     time+=random.randrange(1,5001);history.append(time);check(obj.ping(time)==sum(time-3000<=old<=time for old in history))
    before=list(obj.times)
    for invalid in [-1,time,time-1,time+0.5]:
     try:obj.ping(invalid);raise AssertionError('missing ValueError')
     except ValueError:check(list(obj.times)==before and obj.last==time)
   obj=ns['RecentCounter']();check([obj.ping(t) for t in [1,100,3001,3002]]==[1,2,3,3])
   for bad in [None,1.5,'1',True]:
    obj=ns['RecentCounter']()
    try:obj.ping(bad);raise AssertionError('missing ValueError')
    except ValueError:check(obj.last is None and not obj.times)
  elif slug=='implement-queue-using-stacks':
   for repeat in range(50):
    obj=ns['MyQueue']();oracle=[]
    for _ in range(60):
     op=random.choice(['enqueue','dequeue','front','empty'])
     if op=='enqueue':v=random.randrange(-3,4);check(obj.enqueue(v) is None);oracle.append(v)
     elif op=='empty':check(obj.empty()==(not oracle))
     elif not oracle:
      try:getattr(obj,op)();raise AssertionError('missing IndexError')
      except IndexError:check(True)
     else:check(getattr(obj,op)()==(oracle.pop(0) if op=='dequeue' else oracle[0]))
  elif slug=='rotting-oranges':
   grids=[[],[[]],[[2,1,1],[1,1,0],[0,1,1]]]
   grids += [[list(v[:3]),list(v[3:])] for v in itertools.product(range(3),repeat=6)]
   for grid in grids:
    before=copy.deepcopy(grid);rows=len(grid);cols=len(grid[0]) if rows else 0;infinity=rows*cols+1
    # Independent repeated distance relaxation from initial rotten cells.
    distance=[[0 if cell==2 else infinity for cell in row] for row in grid]
    for _ in range(rows*cols):
     next_distance=copy.deepcopy(distance)
     for r in range(rows):
      for c in range(cols):
       if grid[r][c]==0:continue
       for nr,nc in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:
        if 0<=nr<rows and 0<=nc<cols and grid[nr][nc]!=0:next_distance[r][c]=min(next_distance[r][c],distance[nr][nc]+1)
     distance=next_distance
    needed=[distance[r][c] for r in range(rows) for c in range(cols) if grid[r][c]==1]
    expected=-1 if any(v==infinity for v in needed) else max(needed,default=0)
    check(ns['rotting_minutes'](grid)==expected and grid==before)
  elif slug=='dota2-senate':
   for n in range(1,9):
    for chars in itertools.product('RD',repeat=n):
     text=''.join(chars);waiting=list(text);alive=Counter(text);bans={'R':0,'D':0}
     while alive['R'] and alive['D']:
      party=waiting.pop(0)
      if bans[party]:bans[party]-=1;alive[party]-=1
      else:bans['D' if party=='R' else 'R']+=1;waiting.append(party)
     check(ns['senate_winner'](text)==('Radiant' if alive['R'] else 'Dire'))
   for bad in ['', 'RX']:
    try:ns['senate_winner'](bad);raise AssertionError('missing ValueError')
    except ValueError:check(True)
  else:
   for n in range(1,6):
    for values in itertools.product([-1,0,1],repeat=n):
     for k in range(1,n+1):check(ns['window_maximum'](list(values),k)==[max(values[i:i+k]) for i in range(n-k+1)])
   for values,k in [([],1),([1],0),([1],2)]:
    try:ns['window_maximum'](values,k);raise AssertionError('missing ValueError')
    except ValueError:check(True)
class Code(HTMLParser):
 def __init__(self):super().__init__();self.pre=False;self.current='';self.blocks=[]
 def handle_starttag(self,t,a):
  if t=='pre':self.pre=True;self.current=''
 def handle_data(self,data):
  if self.pre:self.current+=data
 def handle_endtag(self,t):
  if t=='pre':self.pre=False;self.blocks.append(self.current)
c=Code();c.feed((Path(__file__).resolve().parent.parent/'queues.html').read_text())
for block in c.blocks:
 if block.startswith('# Paste any selected'):
  for kind in ['list','deque','linked']:
   ns={};exec('\n'.join(p['codes'][kind]),ns);out=io.StringIO()
   with contextlib.redirect_stdout(out):exec(block,ns)
   check(out.getvalue()=='[None, 2, 2, None, 3, 4, 4, False]\n9 2\n')
 if block.startswith('from collections import deque'):
  out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(block,{})
  check(out.getvalue()=='[4, 0, 8]\n')
print(f'{checks} independent Python FIFO/node, application/counter, solved-problem, and static-example checks passed.')
