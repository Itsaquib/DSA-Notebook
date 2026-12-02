"""Exact displayed classes/code versus independent mappings, counts, grouping and window oracles."""
import sys,json,itertools,random,io,contextlib
from pathlib import Path
from collections import Counter
from html.parser import HTMLParser
p=json.load(sys.stdin);checks=0;random.seed(97)
def check(value):
    global checks
    assert value
    checks+=1
for kind in ('chain','linear'):
    code=p['codes'][kind];ns={};exec('\n'.join(code),ns)
    for case in (t for t in p['traces'] if t['kind']==kind):
        counts=Counter();hits=Counter();peak=0;peak_slots=case['capacity']
        def trace(frame,event,arg):
            global peak,peak_slots
            if frame.f_code.co_filename!='<string>' or event not in ('line','return'):return trace
            name=frame.f_code.co_name;text=code[frame.f_lineno-1].strip()
            if event=='line':
                hits[(name,text)]+=1
                if name=='_locate':
                    if text.startswith('index = key %') or text.startswith('home = key %'):counts['hashes']+=1
                    if text in ('bucket = self.buckets[index]','entry = self.data[index]'):counts['visits']+=1
                    if text in ('if stored == key:','elif entry[0] == key:'):counts['comparisons']+=1
                    if text=='if entry is DELETED:' and frame.f_locals['entry'] is ns['DELETED']:counts['tombs']+=1
                if name=='put':
                    if text=='self.count += 1':
                        parent=frame.f_back;rebuild=False
                        while parent:
                            if parent.f_code.co_name=='rehash':rebuild=True;break
                            parent=parent.f_back
                        counts['reinsertions' if rebuild else 'inserts']+=1
                    if (kind=='chain' and text=='self.buckets[index][pos] = (key, value)') or (kind=='linear' and text=='self.data[index] = (key, value)' and frame.f_locals['found']):counts['updates']+=1
                if name=='get' and text.startswith('return self.'):counts['gets']+=1
                if name=='delete' and text=='self.count -= 1':counts['deletes']+=1
                if name=='contains' and text.startswith('return '):counts['containsChecks']+=1
                if text=='raise KeyError(key)':counts['missing']+=1
                if text=='raise OverflowError("hash table is full")':counts['fullRejects']+=1
                if text=='raise ValueError("new capacity cannot hold all live keys")':counts['resizeRejects']+=1
                if name=='rehash' and text=='self.count = 0':counts['rehashes']+=1
            obj=frame.f_locals.get('self',frame.f_locals.get('table'))
            if isinstance(obj,ns['HashTable']):peak=max(peak,getattr(obj,'count',0))
            if name=='rehash' and 'old' in frame.f_locals:
                old=frame.f_locals['old'];current=obj.buckets if kind=='chain' else obj.data
                if current is not old:peak_slots=max(peak_slots,len(old)+len(current))
            return trace
        sys.settrace(trace);table,outputs=ns['run_table'](case['capacity'],case['pairs'],case['commands']);sys.settrace(None);final=case['final']
        counts['scanVisits']=hits[('rehash','for bucket in old:' if kind=='chain' else 'for entry in old:')]-counts['rehashes']
        check(all(final[key]==counts[key] for key in ('hashes','visits','comparisons','tombs','inserts','updates','deletes','gets','containsChecks','missing','fullRejects','resizeRejects','rehashes','reinsertions','scanVisits')))
        check(final['peak']==peak and final['peakSlots']==peak_slots)
        expected=[];oracle=dict(case['pairs']);cap=case['capacity'];new=len(oracle);updates=len(case['pairs'])-new;deleted=0;peak=len(oracle)
        for name,*args in case['commands']:
            if name=='put':
                key,value=args
                if key in oracle:oracle[key]=value;updates+=1;expected.append(None)
                elif kind=='linear' and len(oracle)==cap:expected.append({'error':'OverflowError: hash table is full'})
                else:oracle[key]=value;new+=1;expected.append(None)
            elif name=='size':expected.append(len(oracle))
            elif name=='contains':expected.append(args[0] in oracle)
            elif name=='rehash':
                if kind=='linear' and args[0]<len(oracle):expected.append({'error':'ValueError: new capacity cannot hold all live keys'})
                else:cap=args[0];expected.append(None)
            elif args[0] not in oracle:expected.append({'error':f'KeyError: {args[0]}'})
            elif name=='get':expected.append(oracle[args[0]])
            else:del oracle[args[0]];deleted+=1;expected.append(None)
            peak=max(peak,len(oracle))
        check(outputs==expected==final['outputs']);check(dict(final['values'])==oracle and final['count']==len(oracle) and final['capacity']==cap)
        check(final['inserts']==new and final['updates']==updates and final['deletes']==deleted and final['peak']==peak)
        if kind=='chain':
            actual=[[list(pair) for pair in bucket] for bucket in table.buckets]
            check(actual==final['data'] and {key:value for bucket in table.buckets for key,value in bucket}==oracle)
        else:
            actual=['DELETED' if cell is ns['DELETED'] else None if cell is None else list(cell) for cell in table.data]
            check(actual==final['data'] and sum(cell is ns['DELETED'] for cell in table.data)==final['deleted'])
        check(table.count==len(oracle) and table.capacity==cap)
    for bad in (0,-1,1.5,True,None,'1'):
        try:ns['HashTable'](bad);raise AssertionError('missing capacity guard')
        except ValueError:check(True)
    table=ns['HashTable'](1);table.put(-1,0);check(table.get(-1)==0)
    for bad in (0,-1,1.5,True,None,'1'):
        before=table.get(-1)
        try:table.rehash(bad);raise AssertionError('missing rehash capacity guard')
        except ValueError:check(table.get(-1)==before and table.size()==1 and table.capacity==1)

def words_oracle(words):
    groups=[]
    for word in words:
        for group in groups:
            if all(word.count(c)==group[0].count(c) for c in 'abcdefghijklmnopqrstuvwxyz'):
                group.append(word);break
        else:groups.append([word])
    return sorted(sorted(group) for group in groups)
def run_oracle(nums):
    if not nums:return 0
    best=run=0
    for value in range(min(nums),max(nums)+2):
        run=run+1 if value in nums else 0;best=max(best,run)
    return best
def window_oracle(s,t):
    if not t:return ''
    required=[(c,t.count(c)) for c in dict.fromkeys(t)]
    for length in range(1,len(s)+1):
        for start in range(len(s)-length+1):
            value=s[start:start+length]
            if all(value.count(c)>=n for c,n in required):return value
    return ''
window_cases=[(''.join(s),''.join(t)) for n in range(7) for s in itertools.product('ab',repeat=n) for m in range(5) for t in itertools.product('ab',repeat=m)]
window_cases += [(s,t) for s in ('éa🙂é','e\u0301é🙂','ABBA','aaab') for t in ('é🙂','🙂','e\u0301','AA','AAB','')]
window_cases += [('ADOBECODEBANC','ABC'),('AAAB','AAB'),('abxba','ab')]
window_cases=[(s,t,window_oracle(s,t)) for s,t in window_cases]
for solution in p['solutions']:
    for approach in ('bruteCode','optimalCode'):
        ns={};exec(solution[approach],ns);slug=solution['slug']
        if slug=='design-hashmap':
            for repeat in range(35):
                obj=ns['MyHashMap']();oracle={}
                operations=[('put',i*128,i%7) for i in range(70)]+[(random.choice(('put','get','remove')),random.randrange(100)*128,random.randrange(100)) for _ in range(120)]
                for name,key,value in operations:
                    if name=='put':
                        cap=len(obj.buckets) if hasattr(obj,'buckets') else None;was_present=key in oracle
                        check(obj.put(key,value) is None);oracle[key]=value
                        if cap is not None and was_present:check(len(obj.buckets)==cap)
                    elif name=='remove':check(obj.remove(key) is None);oracle.pop(key,None)
                    else:check(obj.get(key)==oracle.get(key,-1))
                    if hasattr(obj,'buckets'):
                        pairs=[pair for bucket in obj.buckets for pair in bucket];check(len(pairs)==len(oracle)==obj.count and dict(pairs)==oracle)
                        check(4*obj.count<=3*len(obj.buckets));check(all(key%len(obj.buckets)==i for i,bucket in enumerate(obj.buckets) for key,value in bucket))
                    else:check(len(obj.items)==len(oracle) and dict(obj.items)==oracle)
                for key,value in oracle.items():check(obj.get(key)==value)
        elif slug=='contains-duplicate':
            for n in range(7):
                for values in itertools.product((-1,0,1),repeat=n):
                    nums=list(values);saved=nums[:];expected=any(nums[i]==nums[j] for i in range(n) for j in range(i+1,n));check(ns['contains_duplicate'](nums)==expected);check(nums==saved)
        elif slug=='group-anagrams':
            vocab=('','a','b','ab','ba','aab','aba','baa','bb')
            for n in range(4):
                for values in itertools.product(vocab,repeat=n):
                    words=list(values);saved=words[:];check(sorted(sorted(group) for group in ns['group_anagrams'](words))==words_oracle(words));check(words==saved)
            for invalid in (['A'],['é']):
                try:ns['group_anagrams'](invalid);raise AssertionError('missing alphabet guard')
                except ValueError:check(True)
        elif slug=='longest-consecutive-sequence':
            cases=[list(v) for n in range(7) for v in itertools.product((-1,0,2),repeat=n)]
            cases += [[random.randrange(-20,21) for _ in range(random.randrange(31))] for _ in range(500)]
            for nums in cases:
                saved=nums[:];check(ns['longest_consecutive'](nums)==run_oracle(nums));check(nums==saved)
            check(ns['longest_consecutive']([-1000000,0,1000000])==1)
        elif slug=='minimum-window-substring':
            for s,t,expected in window_cases:check(ns['min_window'](s,t)==expected)
        else:raise AssertionError(slug)

class Examples(HTMLParser):
    def __init__(self):super().__init__();self.inside=False;self.current='';self.blocks=[]
    def handle_starttag(self,tag,attrs):
        if tag=='pre':self.inside=True;self.current=''
    def handle_endtag(self,tag):
        if tag=='pre':self.inside=False;self.blocks.append(self.current)
    def handle_data(self,data):
        if self.inside:self.current+=data
examples=Examples();examples.feed((Path(__file__).resolve().parents[1]/'hash-tables.html').read_text())
usage=[s for s in examples.blocks if s.startswith('# Paste either')];check(len(usage)==1)
for kind in ('chain','linear'):
    ns={};exec('\n'.join(p['codes'][kind]),ns);output=io.StringIO()
    with contextlib.redirect_stdout(output):exec(usage[0],ns)
    check(output.getvalue()=='[None, 30, None, None, False, None, 0]\n60 40 3\n')
native=[s for s in examples.blocks if s.startswith('prices = {}')];check(len(native)==1);output=io.StringIO()
with contextlib.redirect_stdout(output):exec(native[0],{})
check(output.getvalue()=='1 -1\nFalse\nmissing key\n')
print(f'{checks} independent Python mapping/slot, executed-work, growth, solved-problem, and static-example checks passed.')
