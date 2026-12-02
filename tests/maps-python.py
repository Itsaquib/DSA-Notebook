"""Run exact displayed Python against independent association lists and problem oracles."""
import sys,json,itertools,random,contextlib,io
from pathlib import Path
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(121)
def check(value):
    global checks
    assert value
    checks+=1
normalize=lambda value:json.loads(json.dumps(value))
ns={};code=p['codes']['operations'];exec('\n'.join(code),ns)
for case in p['operations']:
    counts=dict(inserts=0,updates=0,writes=0,removals=0,reads=0,gets=0,memberships=0,defaultReturns=0,setdefaults=0,pops=0,popitems=0,materialized=0,snapshots=0,clears=0,errors=0,peak=0)
    def trace(frame,event,arg):
        if frame.f_code.co_filename!='<string>' or frame.f_code.co_name!='run_map' or event not in ('line','return'):return trace
        mapping=frame.f_locals.get('mapping',{})
        counts['peak']=max(counts['peak'],len(mapping))
        if event=='line':
            text=code[frame.f_lineno-1].strip();args=frame.f_locals.get('args',[]);key=args[0] if args else None;present=key in mapping
            if text.startswith('mapping[key] = value') or text=='mapping[args[0]] = args[1]':
                current=frame.f_locals['key'] if text.startswith('mapping[key]') else key;counts['updates' if current in mapping else 'inserts']+=1;counts['writes']+=1
            elif text=='result = mapping[args[0]]':counts['reads']+=int(present)
            elif text.startswith('result = mapping.get('):counts['gets']+=1;counts['defaultReturns']+=int(not present)
            elif text.startswith('result = args[0] in mapping'):counts['memberships']+=1
            elif text=='del mapping[args[0]]':counts['removals']+=int(present)
            elif text.startswith('result = mapping.pop('):
                if present:counts['pops']+=1;counts['removals']+=1
                elif len(args)==2:counts['defaultReturns']+=1
            elif text.startswith('result = mapping.setdefault('):
                counts['setdefaults']+=1
                if not present:counts['inserts']+=1;counts['writes']+=1
            elif text.startswith('result = mapping.popitem('):
                if mapping:counts['popitems']+=1;counts['removals']+=1
            elif text.startswith('result = list(getattr('):counts['snapshots']+=1;counts['materialized']+=len(mapping)
            elif text=='mapping.clear()':counts['clears']+=1;counts['removals']+=len(mapping)
            elif text.startswith('results.append({"error"'):counts['errors']+=1
        return trace
    sys.settrace(trace);mapping,outputs=ns['run_map'](case['pairs'],case['commands']);sys.settrace(None);final=case['final']
    check(normalize(outputs)==final['outputs']);check([list(pair) for pair in mapping.items()]==final['entries']);check(all(final[key]==value for key,value in counts.items()))
    # Independent ordered association list: no dict/Map operations for the oracle state.
    pairs=[];expected=[]
    def locate(key):return next((i for i,pair in enumerate(pairs) if pair[0]==key),-1)
    def assign(key,value):
        index=locate(key)
        if index<0:pairs.append([key,value])
        else:pairs[index][1]=value
    for key,value in case['pairs']:assign(key,value)
    for op,*args in case['commands']:
        index=locate(args[0]) if args else -1
        try:
            if op=='set':assign(*args);result=None
            elif op=='read':
                if index<0:raise KeyError(args[0])
                result=pairs[index][1]
            elif op=='get':result=pairs[index][1] if index>=0 else args[1] if len(args)==2 else None
            elif op=='contains':result=index>=0
            elif op=='delete':
                if index<0:raise KeyError(args[0])
                pairs.pop(index);result=None
            elif op=='pop':
                if index>=0:result=pairs.pop(index)[1]
                elif len(args)==2:result=args[1]
                else:raise KeyError(args[0])
            elif op=='setdefault':
                if index<0:assign(args[0],args[1] if len(args)==2 else None);index=len(pairs)-1
                result=pairs[index][1]
            elif op=='popitem':
                if not pairs:raise KeyError('popitem(): dictionary is empty')
                result=tuple(pairs.pop())
            elif op=='keys':result=[key for key,value in pairs]
            elif op=='values':result=[value for key,value in pairs]
            elif op=='items':result=[tuple(pair) for pair in pairs]
            elif op=='size':result=len(pairs)
            elif op=='clear':pairs.clear();result=None
            expected.append(result)
        except KeyError as error:expected.append({'error':'KeyError: '+str(error)})
    check(expected==outputs and pairs==final['entries'])

code=p['codes']['frequency'];ns={};exec('\n'.join(code),ns)
for case in p['frequency']:
    counts=dict(processed=0,lookups=0,hits=0,defaults=0,inserts=0,updates=0,peak=0)
    def trace(frame,event,arg):
        if frame.f_code.co_filename=='<string>' and frame.f_code.co_name=='count_tokens' and event in ('line','return'):
            mapping=frame.f_locals.get('counts',{});counts['peak']=max(counts['peak'],len(mapping))
            if event=='line' and frame.f_lineno==4:counts['lookups']+=1;counts['hits' if frame.f_locals['token'] in mapping else 'defaults']+=1
            if event=='line' and frame.f_lineno==5:counts['processed']+=1;counts['updates' if frame.f_locals['token'] in mapping else 'inserts']+=1
        return trace
    saved=case['tokens'][:];sys.settrace(trace);answer=ns['count_tokens'](case['tokens']);sys.settrace(None);final=case['final']
    check([list(pair) for pair in answer.items()]==final['result']==final['entries']);check(case['tokens']==saved);check(all(final[key]==value for key,value in counts.items()))
    first=[]
    for token in saved:
        if token not in first:first.append(token)
    check([[token,saved.count(token)] for token in first]==final['result'])

def pattern(text):return tuple(text.index(char) for char in text)
def subarray_oracle(nums,k):return sum(sum(nums[start:end])==k for start in range(len(nums)) for end in range(start+1,len(nums)+1))
def frequency_oracle(text):
    chars=[]
    for char in text:
        if char not in chars:chars.append(char)
    answer=''
    while chars:
        best=max(range(len(chars)),key=lambda i:text.count(chars[i]));char=chars.pop(best);answer+=char*text.count(char)
    return answer
def concat_oracle(text,words):
    if not words:return []
    total=sum(map(len,words));valid={''.join(order) for order in itertools.permutations(words)}
    return [start for start in range(len(text)-total+1) if text[start:start+total] in valid]
texts=[''.join(value) for n in range(8) for value in itertools.product('ab',repeat=n)]
word_lists=[list(words) for vocab in (('a','b'),('aa','ab','ba','bb')) for n in range(1,4) for words in itertools.product(vocab,repeat=n)]
concat_cases=[(text,words,concat_oracle(text,words)) for text in texts for words in word_lists]
for text,words in [('barfoothefoobarman',['foo','bar']),('barfoofoobarthefoobarman',['bar','foo','the']),('wordgoodgoodgoodbestword',['word','good','best','good']),('aaaaaa',['aa','aa']),('é🙂abé🙂',['é🙂','ab']),('é🙂é🙂',['é','🙂']),('',[]),('abc',[])]:concat_cases.append((text,words,concat_oracle(text,words)))

for solution in p['solutions']:
    for approach in ('bruteCode','optimalCode'):
        ns={};exec(solution[approach],ns);slug=solution['slug']
        if slug=='two-sum':
            for n in range(5):
                for values in itertools.product((-2,-1,0,1,2),repeat=n):
                    nums=list(values);saved=nums[:]
                    for target in range(-4,5):
                        answer=ns['two_sum'](nums,target);valid=[(i,j) for i in range(n) for j in range(i+1,n) if nums[i]+nums[j]==target]
                        if answer is None:check(not valid)
                        else:check(len(answer)==2 and answer[0]!=answer[1] and all(0<=i<n for i in answer) and nums[answer[0]]+nums[answer[1]]==target)
                        check(nums==saved)
        elif slug=='isomorphic-strings':
            strings=[''.join(v) for n in range(5) for v in itertools.product('a0🙂',repeat=n)]
            for left in strings:
                for right in strings:check(ns['isomorphic'](left,right)==(pattern(left)==pattern(right)))
            for left,right in [('egg','add'),('ab','aa'),('paper','title'),('e\u0301','é')]:check(ns['isomorphic'](left,right)==(pattern(left)==pattern(right)))
        elif slug=='subarray-sum-equals-k':
            for n in range(7):
                for values in itertools.product((-1,0,1),repeat=n):
                    nums=list(values);saved=nums[:]
                    for target in range(-3,4):check(ns['subarray_sum'](nums,target)==subarray_oracle(nums,target));check(nums==saved)
        elif slug=='sort-characters-by-frequency':
            for n in range(7):
                for chars in itertools.product('ab🙂',repeat=n):
                    text=''.join(chars);check(ns['frequency_sort'](text)==frequency_oracle(text))
            for text in ('tree','cccaaa','é🙂éa','e\u0301é🙂'):check(ns['frequency_sort'](text)==frequency_oracle(text))
        elif slug=='substring-with-concatenation-of-all-words':
            for text,words,expected in concat_cases:
                saved=words[:];answer=ns['concatenation_starts'](text,words);check(sorted(answer)==expected and len(answer)==len(set(answer)));check(words==saved)
            for words in ([''],['a','bb'],['','']):
                try:ns['concatenation_starts']('abc',words);raise AssertionError('missing word-length guard')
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
examples=Examples();examples.feed((Path(__file__).resolve().parents[1]/'maps.html').read_text())
prefixes=['# Paste the selected run_map','stock = {"tea": 0','mapping = {1:','original = {"team":']
expected=["[7, None, 0, None, None, ['apple', 'plum', 'pear'], 2, [('plum', 0), ('pear', 1)]]\n{'plum': 0, 'pear': 1}\n","['tea', 'coffee', 'water']\n['tea', 'coffee']\n['tea', 'coffee', 'water']\n['coffee', 'water', 'tea']\n","1 same association\ncoordinates\nlist key is unhashable\n","['Ada', 'Lin']\n{'water': 4}\n"]
for prefix,output_expected in zip(prefixes,expected):
    blocks=[code for code in examples.blocks if code.startswith(prefix)];check(len(blocks)==1);ns={};exec('\n'.join(p['codes']['operations']),ns);output=io.StringIO()
    with contextlib.redirect_stdout(output):exec(blocks[0],ns)
    check(output.getvalue()==output_expected)
print(f'{checks} independent Python API/order/default, executed-work, frequency, solved-problem, and static-example checks passed.')
