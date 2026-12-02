"""Exact displayed Python versus list endpoints, full-history means, reveals, and interval sums."""
import sys,json,itertools,random,re,math,io,contextlib
from collections import Counter
from fractions import Fraction
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(71)
def check(value):
    global checks
    assert value
    checks+=1
for kind in ('standard','ring'):
    code=p['codes'][kind];ns={};exec('\n'.join(code),ns)
    for case in (c for c in p['commands'] if c['kind']==kind):
        hits=Counter();peak=0
        def trace(frame,event,arg):
            global peak
            if frame.f_code.co_filename=='<string>' and event in ('line','return'):
                if event=='line':hits[(frame.f_code.co_name,code[frame.f_lineno-1].strip())]+=1
                obj=frame.f_locals.get('self',frame.f_locals.get('waiting'))
                if isinstance(obj,ns['Deque']):
                    live=getattr(obj,'count',0) if kind=='ring' else len(getattr(obj,'items',[]))
                    peak=max(peak,live)
            return trace
        sys.settrace(trace)
        queue,outputs=ns['run_deque'](case['capacity'],case['values'],case['commands']) if kind=='ring' else ns['run_deque'](case['values'],case['commands'])
        sys.settrace(None);final=case['final']
        counts={}
        for method,key in (('append','appends'),('appendleft','appendlefts'),('pop','pops'),('popleft','poplefts')):
            text='self.count += 1' if method in ('append','appendleft') else 'return value'
            if kind=='standard':text=f'self.items.{method}(value)' if method in ('append','appendleft') else f'return self.items.{method}()'
            counts[key]=hits[(method,text)]
        counts['fronts']=hits[('front','return self.data[self.head]' if kind=='ring' else 'return self.items[0]')]
        counts['backs']=hits[('back','return self.data[(self.head + self.count - 1) % self.capacity]' if kind=='ring' else 'return self.items[-1]')]
        check(all(final[key]==value for key,value in counts.items()));check(peak==final['peak'])
        check(final['writes']==(sum(hits[(method,text)] for method in ('append','appendleft','pop','popleft') for text in ('self.data[slot] = value','self.data[self.head] = value','self.data[slot] = None','self.data[self.head] = None')) if kind=='ring' else 0))
        check(final['underflows']==sum(hits[(name,f'raise IndexError("{name} {"of" if name in ("front","back") else "from"} empty deque")')] for name in ('pop','popleft','front','back')))
        check(final['overflows']==sum(hits[(name,f'raise OverflowError("{name} into full deque")')] for name in ('append','appendleft')))
        oracle=case['values'][:];expected=[];count=dict(appends=len(oracle),appendlefts=0,pops=0,poplefts=0,fronts=0,backs=0,underflows=0,overflows=0,peak=len(oracle))
        for name,*args in case['commands']:
            if name in ('append','appendleft'):
                if kind=='ring' and len(oracle)==case['capacity']:expected.append({'error':f'{name} into full deque'});count['overflows']+=1
                else:
                    if name=='append':oracle.append(args[0])
                    else:oracle.insert(0,args[0])
                    expected.append(None);count['appends' if name=='append' else 'appendlefts']+=1
            elif name=='size':expected.append(len(oracle))
            elif name=='empty':expected.append(not oracle)
            elif name=='full':expected.append(kind=='ring' and len(oracle)==case['capacity'])
            elif not oracle:expected.append({'error':f'{name} {"of" if name in ("front","back") else "from"} empty deque'});count['underflows']+=1
            elif name=='front':expected.append(oracle[0]);count['fronts']+=1
            elif name=='back':expected.append(oracle[-1]);count['backs']+=1
            elif name=='pop':expected.append(oracle.pop());count['pops']+=1
            else:expected.append(oracle.pop(0));count['poplefts']+=1
            count['peak']=max(count['peak'],len(oracle))
        check(outputs==expected==final['outputs']);check(final['values']==oracle);check(all(final[key]==value for key,value in count.items()))
        if kind=='ring':
            check(queue.data==final['data'] and queue.head==final['head'] and queue.count==final['count'])
            expected_head=(count['poplefts']-count['appendlefts'])%case['capacity'];expected_data=[None]*case['capacity']
            for i,value in enumerate(oracle):expected_data[(expected_head+i)%case['capacity']]=value
            check(expected_data==queue.data and queue.head==expected_head)
        else:check(list(queue.items)==oracle)
    if kind=='ring':
        for bad in (0,-1,1.5,True,None,'1'):
            try:ns['Deque'](bad);raise AssertionError('missing capacity guard')
            except ValueError:check(True)

code=p['codes']['palindrome'];ns={};exec('\n'.join(code),ns)
for case in p['palindrome']:
    hits=Counter()
    def trace(frame,event,arg):
        if frame.f_code.co_filename=='<string>' and frame.f_code.co_name=='is_palindrome' and event=='line':hits[frame.f_lineno]+=1
        return trace
    saved=case['values'][:];sys.settrace(trace);answer=ns['is_palindrome'](case['values']);sys.settrace(None);final=case['final']
    check(answer==final['result']==(saved==saved[::-1]));check(case['values']==saved)
    check(hits[6]==final['leftPops'] and hits[7]==final['rightPops'] and hits[8]==final['comparisons'])
    pairs=0
    for i in range(len(saved)//2):
        pairs+=1
        if saved[i]!=saved[-1-i]:break
    check(final['comparisons']==pairs and final['values']==saved[pairs:len(saved)-pairs] and final['peak']==len(saved))

def interval_oracle(nums,k):
    lengths=[end-start for start in range(len(nums)) for end in range(start+1,len(nums)+1) if sum(nums[start:end])>=k]
    return min(lengths,default=-1)
interval_cases=[]
for n in range(7):
    for values in itertools.product((-2,0,3),repeat=n):
        for k in range(1,8):interval_cases.append((list(values),k,interval_oracle(values,k)))
for _ in range(400):
    values=[random.randrange(-5,7) for _ in range(random.randrange(13))];k=random.randrange(1,21)
    interval_cases.append((values,k,interval_oracle(values,k)))
interval_cases.append(([84,-37,32,40,95],167,3))

for solution in p['solutions']:
    for approach in ('bruteCode','optimalCode'):
        ns={};exec(solution[approach],ns);slug=solution['slug']
        if slug=='valid-palindrome':
            for n in range(6):
                for chars in itertools.product('aAb0 !',repeat=n):
                    text=''.join(chars);cleaned=re.sub('[^a-z0-9]','',text.lower())
                    check(ns['valid_palindrome'](text)==(cleaned==cleaned[::-1]))
            for text in ('A man, a plan, a canal: Panama','race a car','0P','\t\n!','12321'):check(ns['valid_palindrome'](text)==(re.sub('[^a-z0-9]','',text.lower())==re.sub('[^a-z0-9]','',text.lower())[::-1]))
            for text in ('é','ß','🙂'):
                try:ns['valid_palindrome'](text);raise AssertionError('missing ASCII guard')
                except ValueError:check(True)
        elif slug=='moving-average-from-data-stream':
            for capacity in range(1,9):
                for n in range(6):
                    for sequence in itertools.product((-2,0,3),repeat=n):
                        obj=ns['MovingAverage'](capacity);history=[]
                        for value in sequence:
                            history.append(value);recent=history[-capacity:];expected=Fraction(sum(recent),len(recent))
                            check(math.isclose(obj.next(value),float(expected),rel_tol=1e-12,abs_tol=1e-12))
                            if hasattr(obj,'window'):check(list(obj.window)==recent and obj.total==sum(recent))
                            else:check(obj.history==history)
            for bad in (0,-1,1.5,True,None,'1'):
                try:ns['MovingAverage'](bad);raise AssertionError('missing window guard')
                except ValueError:check(True)
        elif slug=='design-circular-deque':
            for case in (c for c in p['commands'] if c['kind']=='ring'):
                obj=ns['MyCircularDeque'](case['capacity']);oracle=[abs(v) for v in case['values']]
                for value in oracle:check(obj.insertLast(value) is True)
                for name,*args in case['commands']:
                    if name in ('append','appendleft'):
                        allowed=len(oracle)<case['capacity'];method=obj.insertLast if name=='append' else obj.insertFront;check(method(abs(args[0])) is allowed)
                        if allowed:
                            if name=='append':oracle.append(abs(args[0]))
                            else:oracle.insert(0,abs(args[0]))
                    elif name in ('pop','popleft'):
                        allowed=bool(oracle);check((obj.deleteLast() if name=='pop' else obj.deleteFront()) is allowed)
                        if allowed:oracle.pop(-1 if name=='pop' else 0)
                    check(obj.getFront()==(oracle[0] if oracle else -1) and obj.getRear()==(oracle[-1] if oracle else -1))
                    check(obj.isEmpty() is (not oracle) and obj.isFull() is (len(oracle)==case['capacity']))
                    if hasattr(obj,'data'):
                        live={(obj.head+i)%obj.capacity for i in range(obj.count)}
                        check([obj.data[(obj.head+i)%obj.capacity] for i in range(obj.count)]==oracle and all(v is None for i,v in enumerate(obj.data) if i not in live))
            for bad in (0,-1,1.5,True,None,'1'):
                try:ns['MyCircularDeque'](bad);raise AssertionError('missing capacity guard')
                except ValueError:check(True)
        elif slug=='reveal-cards-in-increasing-order':
            decks=[list(order) for n in range(6) for order in itertools.permutations([-3,0,2,7,9][:n])]
            if approach=='optimalCode':decks += [random.sample(range(-100,100),n) for n in range(6,31)]
            for deck in decks:
                saved=deck[:];answer=ns['reveal_order'](deck);waiting=answer[:];visible=[]
                while waiting:
                    visible.append(waiting.pop(0))
                    if waiting:waiting.append(waiting.pop(0))
                check(visible==sorted(deck) and sorted(answer)==sorted(deck));check(deck==saved)
        elif slug=='shortest-subarray-with-sum-at-least-k':
            for nums,k,expected in interval_cases:
                saved=nums[:];check(ns['shortest_subarray'](nums,k)==expected);check(nums==saved)
            for bad in (0,-1,1.5,True,None,'1'):
                try:ns['shortest_subarray']([1],bad);raise AssertionError('missing positive-k guard')
                except ValueError:check(True)
        else:raise AssertionError(slug)

class Examples(HTMLParser):
    def __init__(self):super().__init__();self.inside=False;self.current='';self.blocks=[]
    def handle_starttag(self,tag,attrs):
        if tag=='pre':self.inside=True;self.current=''
    def handle_endtag(self,tag):
        if tag=='pre':self.inside=False;self.blocks.append(self.current)
    def handle_data(self,data):
        if self.inside:self.current+=data
examples=Examples();examples.feed((Path(__file__).resolve().parents[1]/'deque.html').read_text())
samples=[s for s in examples.blocks if s.startswith('# Paste the ')];check(len(samples)==2)
for text,kind in zip(samples,('standard','ring')):
    ns={};exec('\n'.join(p['codes'][kind]),ns);output=io.StringIO()
    with contextlib.redirect_stdout(output):exec(text,ns)
    expected='[None, None, 0, 9, 0, 9, 2, False]\n[2, 4]\n' if kind=='standard' else "[None, {'error': 'append into full deque'}, 2, 0]\n[1, None, 0] 2 2\n"
    check(output.getvalue()==expected)
native=[s for s in examples.blocks if s.startswith('from collections import deque')];check(len(native)==1);output=io.StringIO()
with contextlib.redirect_stdout(output):exec(native[0],{})
check(output.getvalue()=='[0, 1]\n[8, 7, 1, 2]\n')
print(f'{checks} independent Python endpoint/slot, executed-line, palindrome, solved-problem, and static-example checks passed.')
