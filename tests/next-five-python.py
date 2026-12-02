"""Exact displayed code, line work, independent answers, mutations, stability and static examples."""
import sys,json,itertools,bisect,math,copy,io,contextlib
from collections import Counter
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0
def check(value):
    global checks
    assert value
    checks+=1
cache={}
class TaggedInt(int):
    def __new__(cls,value,origin):
        obj=int.__new__(cls,value);obj.origin=origin;return obj
for id,lesson in p['lessons'].items():
    for mode,code in lesson['codes'].items():
        ns={};exec('\n'.join(code),ns);cache[(id,mode)]=ns
for case in p['traces']:
    id,mode,args,final=case['id'],case['mode'],case['args'],case['final'];code=p['lessons'][id]['codes'][mode];ns=cache[(id,mode)];hits=Counter();pass_ends=set()
    def trace(frame,event,arg):
        if frame.f_code.co_filename=='<string>' and event=='line':
            text=code[frame.f_lineno-1].strip();hits[(frame.f_code.co_name,text)]+=1
            if frame.f_code.co_name=='bubble_sort' and text=='if nums[index] > nums[index + 1]:':pass_ends.add(frame.f_locals['end'])
        return trace
    saved=copy.deepcopy(args);sys.settrace(trace)
    if id=='sets':answer=ns['run_sets'](*args) if mode=='operations' else ns['unique_first'](*args)
    elif id in ('linear-search','binary-search'):answer=ns['search'](*args)
    elif id=='binary-search-answer':answer=ns['integer_root'](*args) if mode=='sqrt' else ns['minimum_speed'](*args)
    else:answer=ns['bubble_sort'](*args)
    sys.settrace(None);check(args==saved)
    if id=='sets' and mode=='operations':
        a,b,commands=args;a=set(a);b=set(b);out=[];changes=queries=algebra=errors=0;peak=len(a)
        for op,*values in commands:
            before=set(a);value=values[0] if values else None
            try:
                if op=='add':a.add(value);result=None
                elif op=='remove':a.remove(value);result=None
                elif op=='discard':a.discard(value);result=None
                elif op=='contains':queries+=1;result=value in a
                elif op in ('union','intersection','difference','symmetric'):
                    algebra+=1;result=sorted({'union':a|b,'intersection':a&b,'difference':a-b,'symmetric':a^b}[op])
                elif op in ('subset','superset','disjoint'):
                    algebra+=1;result={'subset':a<=b,'superset':a>=b,'disjoint':not any(v in b for v in a)}[op]
                elif op=='clear':a.clear();result=None
                elif op=='size':result=len(a)
                else:
                    algebra+=1;a={'update':a|b,'intersection_update':a&b,'difference_update':a-b,'symmetric_update':a^b}[op];result=None
                changes+=len(before-a)+len(a-before);peak=max(peak,len(a));out.append(result)
            except KeyError as failure:errors+=1;out.append({'error':'KeyError: '+str(failure)})
        check(answer==(sorted(a),out));check(final['a']==sorted(a) and final['outputs']==out)
        check(all(final[k]==v for k,v in dict(changes=changes,checks=queries,algebra=algebra,errors=errors,peak=peak).items()))
    elif id=='sets':
        expected=[]
        for value in args[0]:
            if value not in expected:expected.append(value)
        check(answer==expected==final['result']);check(final['checks']==len(args[0])==hits[('unique_first','if value not in seen:')])
    elif id=='linear-search':
        nums,target=args;indices=[i for i,v in enumerate(nums) if v==target]
        expected=indices if mode=='all' else indices[-1] if mode=='last' and indices else next((i for i,v in enumerate(nums) if v>=target),-1) if mode=='threshold' else indices[0] if indices else -1
        check(answer==expected==final['result']);check(final['comparisons']==hits[('search','if value >= target:' if mode=='threshold' else 'if value == target:')])
    elif id=='binary-search':
        nums,target=args
        if mode=='exact':check(answer==final['result'] and ((answer==-1 and target not in nums) or (0<=answer<len(nums) and nums[answer]==target)))
        else:check(answer==final['result']==(bisect.bisect_left(nums,target) if mode=='lower' else bisect.bisect_right(nums,target)))
        probes=sum(v for (name,text),v in hits.items() if name=='search' and text.startswith('mid = '));comparisons=sum(v for (name,text),v in hits.items() if name=='search' and text.startswith('if nums[mid]'))
        check(final['probes']==probes and final['comparisons']==comparisons)
    elif id=='binary-search-answer':
        if mode=='sqrt':expected=math.isqrt(args[0]);work=hits[('integer_root','if mid * mid <= n:')]
        else:
            piles,hours=args;expected=0 if not piles else next((speed for speed in range(1,max(piles)+1) if sum(len(range(0,pile,speed)) for pile in piles)<=hours),None);work=hits[('hours_needed','total += (pile + speed - 1) // speed')]
        check(answer==expected==final['result']);check(work==final['work']);check(final['probes']==sum(v for (name,text),v in hits.items() if text.startswith('mid = ')))
    else:
        check(answer==sorted(args[0])==final['result']);check(final['comparisons']==hits[('bubble_sort','if nums[index] > nums[index + 1]:')]);check(final['swaps']==hits[('bubble_sort','nums[index], nums[index + 1] = nums[index + 1], nums[index]')]);check(final['passes']==len(pass_ends))
        tagged=[TaggedInt(value,index) for index,value in enumerate(args[0])]
        check([value.origin for value in ns['bubble_sort'](tagged)]==final['ids'])

def arrays(values,depth):
    for n in range(depth+1):yield from (list(v) for v in itertools.product(values,repeat=n))
def subarrays_minimax(nums,k):
    n=len(nums);dp=[[float('inf')]*(n+1) for _ in range(k+1)];dp[0][0]=0
    for parts in range(1,k+1):
        for end in range(parts,n+1):dp[parts][end]=min(max(dp[parts-1][start],sum(nums[start:end])) for start in range(parts-1,end))
    return dp[k][n]
for id,lesson in p['lessons'].items():
    for solution in lesson['solutions']:
        for approach in ('bruteCode','optimalCode'):
            ns={};exec(solution[approach],ns);fn=ns[solution['fn']];name=solution['fn']
            if name=='intersection':
                for a in arrays((-1,0,1),3):
                    for b in arrays((-1,0,1),3):
                        saved=(a[:],b[:]);result=fn(a,b);check(len(result)==len(set(result)) and sorted(result)==sorted(v for v in set(a) if v in b));check((a,b)==saved)
            elif name=='happy':
                def step(value):
                    total=0
                    while value:value,digit=divmod(value,10);total+=digit*digit
                    return total
                for n in range(1,501):
                    slow=step(n);fast=step(step(n))
                    while slow!=fast:slow=step(slow);fast=step(step(fast))
                    check(fn(n)==(slow==1))
            elif name=='longest_unique':
                for chars in arrays(('a','b','🙂'),5):
                    text=''.join(chars);expected=max((j-i for i in range(len(text)+1) for j in range(i,len(text)+1) if len(set(text[i:j]))==j-i),default=0);check(fn(text)==expected)
            elif name=='valid_sudoku':
                boards=[[['.']*9 for _ in range(9)],[[str((r*3+r//3+c)%9+1) for c in range(9)] for r in range(9)]]
                for index in range(81):
                    board=[['.']*9 for _ in range(9)];r,c=divmod(index,9);board[r][c]='1';board[(r+1)%9][(c+1)%9]='1';boards.append(board)
                for board in boards:
                    filled=[(r,c,board[r][c]) for r in range(9) for c in range(9) if board[r][c]!='.'];bad=any(v==w and (r==s or c==t or (r//3,c//3)==(s//3,t//3)) for i,(r,c,v) in enumerate(filled) for s,t,w in filled[i+1:]);saved=copy.deepcopy(board);check(fn(board)==(not bad));check(board==saved)
                bad=[['.']*9 for _ in range(9)];bad[0][0]=''
                try:fn(bad);raise AssertionError('missing symbol error')
                except ValueError:check(True)
            elif name=='queens':
                for n,total in enumerate((1,1,0,0,2,10,4)):
                    result=fn(n);check(len(result)==total and len({tuple(board) for board in result})==total)
                    for board in result:
                        check(len(board)==n and all(len(row)==n and row.count('Q')==1 and set(row)<=set('.Q') for row in board));cols=[row.index('Q') for row in board];check(len(set(cols))==n and len({r-c for r,c in enumerate(cols)})==n and len({r+c for r,c in enumerate(cols)})==n)
            elif name=='even_digits':
                values=[0,1,9,10,11,99,100,999,1000,9999,10000];check(fn(values)==sum((bisect.bisect_right([10,100,1000,10000,100000],v)+1)%2==0 for v in values));check(fn([])==0)
            elif name=='richest':
                for accounts in ([],[[]],[[1,2],[4],[0,6]],[[0],[0]],[[9,1,2],[4,5]]):check(fn(accounts)==max((sum(row) for row in accounts),default=0))
            elif name=='gas_start':
                for n in range(4):
                    for gas in itertools.product(range(3),repeat=n):
                        for cost in itertools.product(range(3),repeat=n):
                            valid=[s for s in range(n) if all(sum(gas[(s+j)%n]-cost[(s+j)%n] for j in range(t+1))>=0 for t in range(n))];answer=fn(list(gas),list(cost));check((answer==-1 and not valid) or answer in valid)
            elif name=='triplet':
                for nums in arrays((-1,0,1,2),5):check(fn(nums)==any(a<b<c for a,b,c in itertools.combinations(nums,3)))
            elif name=='missing_positive':
                for original in arrays((-1,0,1,2,4),5):
                    nums=original[:];expected=next(v for v in range(1,len(nums)+2) if v not in set(nums));check(fn(nums)==expected);check(sorted(nums)==sorted(original))
            elif name in ('binary_find','search_insert','range_of'):
                for n in range(6):
                    for values in itertools.combinations_with_replacement((-2,0,1,3),n):
                        nums=list(values)
                        for target in range(-3,5):
                            result=fn(nums,target);left,right=bisect.bisect_left(nums,target),bisect.bisect_right(nums,target)
                            if name=='binary_find':check((result==-1 and left==right) or (0<=result<n and nums[result]==target))
                            else:check(result==(left if name=='search_insert' else [left,right-1] if left<right else [-1,-1]))
            elif name=='rotated_find':
                for n in range(6):
                    for values in itertools.combinations((-3,-1,0,2,4),n):
                        for pivot in range(max(1,n)):
                            nums=list(values[pivot:]+values[:pivot])
                            for target in range(-4,6):check(fn(nums,target)==(nums.index(target) if target in nums else -1))
            elif name=='median_two':
                values=[list(a) for n in range(5) for a in itertools.combinations_with_replacement((-2,0,3),n)]
                for a in values:
                    for b in values:
                        if not a and not b:continue
                        merged=sorted(a+b);m=len(merged);expected=merged[m//2] if m%2 else (merged[m//2-1]+merged[m//2])/2;check(fn(a,b)==expected)
                try:fn([],[]);raise AssertionError('missing empty-combined guard')
                except ValueError:check(True)
            elif name in ('integer_root','perfect_square'):
                for n in range(1001):check(fn(n)==(math.isqrt(n) if name=='integer_root' else math.isqrt(n)**2==n))
            elif name=='minimum_speed':
                for piles in arrays((1,2,4),3):
                    for hours in range(1,8):expected=0 if not piles else next((s for s in range(1,max(piles)+1) if sum(len(range(0,v,s)) for v in piles)<=hours),None);check(fn(piles,hours)==expected)
            elif name=='ship_capacity':
                for weights in arrays((1,2,3),4):
                    for days in range(1,6):
                        def feasible(capacity):
                            # Independent DP reachability over day/cut positions.
                            reachable={0}
                            for _ in range(days):reachable |= {end for start in list(reachable) for end in range(start+1,len(weights)+1) if sum(weights[start:end])<=capacity}
                            return len(weights) in reachable
                        expected=0 if not weights else next(c for c in range(max(weights),sum(weights)+1) if feasible(c));check(fn(weights,days)==expected)
            elif name=='split_largest':
                for nums in arrays((0,1,3),5):
                    for k in range(1,len(nums)+1):check(fn(nums,k)==subarrays_minimax(nums,k))
                for nums,k in (([],1),([1],0),([-1,2],1)):
                    try:fn(nums,k);raise AssertionError('missing split guard')
                    except ValueError:check(True)
            elif name=='height_checker':
                for nums in arrays((1,2,100),5):saved=nums[:];check(fn(nums)==sum(a!=b for a,b in zip(nums,sorted(nums))));check(nums==saved)
            elif name=='move_zeroes':
                for original in arrays((-1,0,1),6):
                    nums=original[:];check(fn(nums) is None);check(nums==[v for v in original if v!=0]+[0]*original.count(0))
            elif name=='sort_colors':
                for original in arrays((0,1,2),6):nums=original[:];check(fn(nums) is None);check(nums==sorted(original))
                nums=[2,3,0];saved=nums[:]
                try:fn(nums);raise AssertionError('missing color guard')
                except ValueError:check(nums==saved)
            elif name=='wiggle_sort':
                for original in arrays((-1,0,1),6):nums=original[:];check(fn(nums) is None);check(sorted(nums)==sorted(original) and all((nums[i]>=nums[i-1] if i%2 else nums[i]<=nums[i-1]) for i in range(1,len(nums))))
            elif name=='reverse_pairs':
                for nums in arrays((-2,-1,0,1,2),5):saved=nums[:];check(fn(nums)==sum(a>2*b for i,a in enumerate(nums) for b in nums[i+1:]));check(nums==saved)
            else:raise AssertionError(name)

class Examples(HTMLParser):
    def __init__(self):super().__init__();self.inside=False;self.current='';self.blocks=[]
    def handle_starttag(self,tag,attrs):
        if tag=='pre':self.inside=True;self.current=''
    def handle_endtag(self,tag):
        if tag=='pre':self.inside=False;self.blocks.append(self.current)
    def handle_data(self,data):
        if self.inside:self.current+=data
root=Path(__file__).resolve().parents[1]
expected={'sets':"[1, 2, 3]\n[[1, 2, 3], False, {'error': 'KeyError: 9'}, None, 3]\n",'linear-search':'0\n-1\n','binary-search':'1\n-1\n','binary-search-answer':'4 True\nTrue\n','bubble-sort':'[1, 2, 2, 3]\n[3, 2, 1, 2]\n'}
mode={'sets':'operations','linear-search':'first','binary-search':'exact','binary-search-answer':'speed','bubble-sort':'optimized'}
for id in p['lessons']:
    parser=Examples();parser.feed((root/f'{id}.html').read_text());blocks=[text for text in parser.blocks if text.startswith('# Paste')];check(len(blocks)==1);ns={};exec('\n'.join(p['lessons'][id]['codes'][mode[id]]),ns);output=io.StringIO()
    with contextlib.redirect_stdout(output):exec(blocks[0],ns)
    check(output.getvalue()==expected[id])
    if id=='sets':
        extra=next(text for text in parser.blocks if text.startswith('values = set()'));output=io.StringIO()
        with contextlib.redirect_stdout(output):exec(extra,{})
        check(output.getvalue()=='True 1\nTrue 2 True\ndict set\npair\n')
    if id=='binary-search':
        extra=next(text for text in parser.blocks if text.startswith('from bisect'));output=io.StringIO()
        with contextlib.redirect_stdout(output):exec(extra,{})
        check(output.getvalue()=='1 3 2\n')
print(f'{checks} independent Python trace/result/work, all 50 solved approaches, and static-example checks passed.')
