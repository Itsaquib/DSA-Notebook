"""Execute the exact displayed Python, compare independent oracles, and count work lines."""
import sys,json,random,math,itertools,io,contextlib
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0
random.seed(12)
def check(x):
 global checks
 assert x
 checks+=1
def pair_exists(nums,target):
 return any(sum(pair)==target for pair in itertools.combinations(nums,2))
def valid_pair(result,nums,target):
 if result is None:return not pair_exists(nums,target)
 return len(result)==2 and all(isinstance(i,int) and 0<=i<len(nums) for i in result) and result[0]!=result[1] and sum(nums[i] for i in result)==target
for case in p['traces']:
 ns={};exec(p['algorithms'][case['name']],ns)
 work=0
 def trace(frame,event,arg):
  global work
  if frame.f_code.co_filename=='<string>' and event=='line':
   lines={'pairs':{4},'seen':{5},'best':{6,7}}[case['name']]
   if frame.f_lineno in lines:work+=1
  return trace
 name={'pairs':'two_sum_brute','seen':'two_sum_seen','best':'max_subarray'}[case['name']]
 nums=case['nums'][:]
 sys.settrace(trace)
 answer=ns[name](nums) if case['name']=='best' else ns[name](nums,case['target'])
 sys.settrace(None)
 check(work==case['work'])
 check(nums==case['nums'])
 if case['name']=='best':
  expected=max((sum(nums[i:j]) for i in range(len(nums)) for j in range(i+1,len(nums)+1)),default=None)
  check(answer==case['result']==expected)
 else:
  check(valid_pair(answer,nums,case['target']))
  check(valid_pair(case['result'],nums,case['target']))
  check(answer==case['result'])  # Same deterministic algorithm and order.
for problem in p['solutions']:
 fs=[]
 for key in ['bruteCode','optimalCode']:
  ns={};exec(problem[key],ns);fs.append(ns[next(k for k in ns if k!='__builtins__')])
 if problem['slug']=='two-sum':
  for n in range(13):
   for repeat in range(20):
    nums=[random.randrange(-6,7) for _ in range(n)];target=random.randrange(-12,13)
    for f in fs:check(valid_pair(f(nums,target),nums,target))
 elif problem['slug']=='best-time-to-buy-and-sell-stock':
  for n in range(12):
   for repeat in range(20):
    nums=[random.randrange(15) for _ in range(n)]
    expected=max([0]+[nums[j]-nums[i] for i,j in itertools.combinations(range(n),2)])
    for f in fs:check(f(nums)==expected)
 elif problem['slug']=='longest-substring-without-repeating-characters':
  for n in range(8):
   for chars in itertools.product('ab ',repeat=n):
    s=''.join(chars)
    expected=max([0]+[j-i for i in range(n) for j in range(i+1,n+1) if len(set(s[i:j]))==j-i])
    for f in fs:check(f(s)==expected)
  for s in ['abba','é😊é','abcabcbb','pwwkew']:
   expected=max([0]+[j-i for i in range(len(s)) for j in range(i+1,len(s)+1) if len(set(s[i:j]))==j-i])
   for f in fs:check(f(s)==expected)
 elif problem['slug']=='product-of-array-except-self':
  for n in range(9):
   for repeat in range(40):
    nums=[random.randrange(-3,4) for _ in range(n)]
    expected=[math.prod(v for j,v in enumerate(nums) if j!=i) for i in range(n)]
    for f in fs:check(f(nums)==expected)
 else:
  for n in range(9):
   for repeat in range(40):
    nums=[random.randrange(6) for _ in range(n)]
    # Independent level-by-level filling, not another maxima-array implementation.
    expected=sum(any(x>=level for x in nums[:i]) and any(x>=level for x in nums[i+1:]) for i,v in enumerate(nums) for level in range(v+1,max(nums,default=0)+1))
    for f in fs:check(f(nums)==expected)
# Execute the static HTML Python example too, rather than assuming it matches the export.
class Code(HTMLParser):
 def __init__(self):super().__init__();self.code=False;self.blocks=[];self.current=''
 def handle_starttag(self,t,a):
  if t=='pre':self.code=True;self.current=''
 def handle_data(self,data):
  if self.code:self.current+=data
 def handle_endtag(self,t):
  if t=='pre':self.code=False;self.blocks.append(self.current)
c=Code();c.feed((Path(__file__).resolve().parent.parent/'problem-solving.html').read_text())
for block in c.blocks:
 if block.startswith('def '):
  out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(block,{})
  check(out.getvalue()=='[0, 1]\nNone\n')
print(f'{checks} independent Python answer, counted-line, edge-case, and displayed-example checks passed.')
