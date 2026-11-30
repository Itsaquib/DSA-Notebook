"""Independent checks of the exact Python strings displayed by recursion.js."""
import sys, json, math, itertools, random
p=json.load(sys.stdin)
checks=0
def check(test):
    global checks
    assert test
    checks+=1
for case in p['traces']:
    namespace={}
    exec(p['algorithms'][case['name']], namespace)
    entered=peak=live=0
    lines=[]
    def trace(frame,event,arg):
        global entered,peak,live
        if frame.f_code.co_filename != '<string>':
            return trace
        if event=='call':
            entered+=1; live+=1; peak=max(peak,live)
        elif event=='return':
            live-=1
        elif event=='line':
            lines.append(frame.f_lineno)
        return trace
    sys.settrace(trace)
    name={'sum':'recursive_sum','factorial':'factorial','fibonacci':'fibonacci'}[case['name']]
    result=namespace[name](case['input'])
    sys.settrace(None)
    n=case['input']
    if case['name']=='factorial':
        expected=math.factorial(n); work=n
    elif case['name']=='sum':
        expected=sum(n);work=len(n)
    else:
        a,b=0,1
        for _ in range(n):a,b=b,a+b
        expected=a;work=(entered-1)//2
    check(result==expected==case['result'])
    check(case['calls']==entered and case['peak']==peak and case['work']==work)
    if case['name']=='factorial': check(lines.count(5)==work)
    else:check(lines.count(6)==work)
random.seed(7)
for problem in p['solutions']:
    functions=[]
    for key in ['bruteCode','optimalCode']:
        ns={};exec(problem[key],ns)
        functions.append(ns[next(name for name in ns if name!='__builtins__')])
    a,b=functions
    if problem['slug']=='power-of-two':
        for n in range(-5,2050):
            expected=n>0 and bin(n).count('1')==1
            check(a(n)==b(n)==expected)
    elif problem['slug']=='reverse-string':
        for n in range(50):
            chars=[random.choice('abcd') for _ in range(n)]
            x,y=chars[:],chars[:]
            check(a(x) is None and b(y) is None and x==y==chars[::-1])
    elif problem['slug']=='powx-n':
        for x in [-3.,-1.,.5,1.,2.,3.]:
            for n in range(-15,16):check(math.isclose(a(x,n),x**n) and math.isclose(b(x,n),x**n))
        check(a(0.,0)==b(0.,0)==1 and a(0.,4)==b(0.,4)==0)
    elif problem['slug']=='subsets':
        for n in range(9):
            nums=list(range(n))
            expected={tuple(v) for size in range(n+1) for v in itertools.combinations(nums,size)}
            for f in functions:
                answer=f(nums)
                check(len(answer)==2**n and {tuple(v) for v in answer}==expected)
                check(len({id(v) for v in answer})==len(answer))
    else:
        known={1:1,2:0,3:0,4:2,5:10,6:4}
        for n,count in known.items():
            x,y=a(n),b(n)
            check(len(x)==len(y)==count)
            check({tuple(board) for board in x}=={tuple(board) for board in y})
            for board in y:
                cols=[row.index('Q') for row in board]
                check(all(row.count('Q')==1 and len(row)==n for row in board))
                check(len(set(cols))==len({r-c for r,c in enumerate(cols)})==len({r+c for r,c in enumerate(cols)})==n)
print(f'{checks} independent Python result, call-count, peak-depth, line-count, and solved-problem checks passed.')
