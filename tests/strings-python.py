"""Run exact displayed Python against independent text/result oracles and counters."""
import sys,json,random,itertools,contextlib,io
from collections import Counter
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(42)
def check(test):
 global checks
 assert test
 checks+=1
for case in p['traces']:
 name=case['name'];ns={};source=p['algorithms'][name];exec(source,ns)
 comparisons=copied=writes=0
 def trace(frame,event,arg):
  global comparisons,copied,writes
  if frame.f_code.co_filename=='<string>' and event=='line':
   line=frame.f_lineno
   if name=='palindrome' and line==4:comparisons+=1
   if name=='search' and line==7:comparisons+=1
   if name=='slice' and line==5:copied+=1
   if name=='replace' and line==4:copied+=len(case['text'])
   if name=='replace' and line==5:writes+=1
  return trace
 sys.settrace(trace)
 text=case['text'];o=case['options']
 if name=='read':answer=ns['read_at'](text,o['index'])
 elif name=='slice':answer=ns['take_slice'](text,o['start'],o['stop'],o['step'])
 elif name=='replace':answer=ns['replace_at'](text,o['index'],o['replacement'])
 elif name=='palindrome':answer=ns['is_palindrome'](text)
 else:answer=ns['find_first'](text,o['pattern'])
 sys.settrace(None)
 if name=='read':expected=text[o['index']]
 elif name=='slice':expected=text[o['start']:o['stop']:o['step']]
 elif name=='replace':
  i=o['index']%len(text);expected=text[:i]+o['replacement']+text[i+1:]
 elif name=='palindrome':expected=text==text[::-1]
 else:expected=text.find(o['pattern'])
 check(answer==case['result']==expected)
 check([copied,comparisons,writes]==[case['copied'],case['comparisons'],case['writes']])
for case in p['slices']:
 expected=list(range(case['n']))[case['start']:case['stop']:case['step']]
 check(case['indexes']==expected)
fn_names={'valid-anagram':'is_anagram','longest-common-prefix':'common_prefix','string-compression':'compress','group-anagrams':'group_anagrams','minimum-window-substring':'minimum_window'}
for problem in p['solutions']:
 functions=[]
 for key in ['bruteCode','optimalCode']:
  ns={};exec(problem[key],ns);functions.append(ns[fn_names[problem['slug']]])
 if problem['slug']=='valid-anagram':
  words=['','a','ab','ba','aab','abb','a😊b','😊ab','é','e\u0301','aa','AA']
  for s in words:
   for t in words:
    for f in functions:check(f(s,t)==(Counter(s)==Counter(t)))
 elif problem['slug']=='longest-common-prefix':
  for count in range(7):
   for repeat in range(35):
    words=[''.join(random.choice('ab😊') for _ in range(random.randrange(7))) for _ in range(count)]
    expected=''
    if words:
     for column in zip(*words):
      if len(set(column))>1:break
      expected+=column[0]
    for f in functions:check(f(words)==expected)
 elif problem['slug']=='string-compression':
  cases=[[],['a'],list('aabbccc'),['a']*12,['a']*1000,list('112233')]
  cases += [list(chars) for n in range(8) for chars in itertools.product('ab',repeat=n)]
  for chars in cases:
   expected=[]
   for char,group in itertools.groupby(chars):
    count=len(list(group));expected.append(char)
    if count>1:expected.extend(str(count))
   for f in functions:
    actual=chars[:];k=f(actual);check(k==len(expected) and actual[:k]==expected and len(actual)==len(chars))
 elif problem['slug']=='group-anagrams':
  for repeat in range(100):
   words=[''.join(random.choice('abc') for _ in range(random.randrange(6))) for _ in range(random.randrange(12))]
   expected={}
   for word in words:
    signature=frozenset(Counter(word).items());expected.setdefault(signature,[]).append(word)
   normalized=sorted(sorted(group) for group in expected.values())
   for f in functions:check(sorted(sorted(group) for group in f(words))==normalized)
 else:
  pairs=[('ADOBECODEBANC','ABC'),('AAAB','AAB'),('a😊b😊','😊😊'),('éaé','éé')]
  strings=[''.join(v) for n in range(6) for v in itertools.product('ab',repeat=n)]
  targets=[''.join(v) for n in range(4) for v in itertools.product('ab',repeat=n)]
  pairs += list(itertools.product(strings,targets))
  for s,t in pairs:
   need=Counter(t);expected=''
   if t:
    candidates=[(j-i,i,s[i:j]) for i in range(len(s)) for j in range(i+1,len(s)+1) if not (need-Counter(s[i:j]))]
    if candidates:expected=min(candidates)[2]
   for f in functions:check(f(s,t)==expected)
class Code(HTMLParser):
 def __init__(self):super().__init__();self.pre=False;self.current='';self.blocks=[]
 def handle_starttag(self,t,a):
  if t=='pre':self.pre=True;self.current=''
 def handle_data(self,data):
  if self.pre:self.current+=data
 def handle_endtag(self,t):
  if t=='pre':self.pre=False;self.blocks.append(self.current)
c=Code();c.feed((Path(__file__).resolve().parent.parent/'strings.html').read_text())
for block in c.blocks:
 if block.startswith('text =') or block.startswith('def join_pieces'):
  out=io.StringIO()
  with contextlib.redirect_stdout(out):exec(block,{})
  expected='fieldnotes\n' if block.startswith('def ') else 'a😊b axb\n😊 3\nell olleh\nstr is immutable\n'
  check(out.getvalue()==expected)
print(f'{checks} independent Python trace/cost, Unicode, slice, solved-problem, and static-example checks passed.')
