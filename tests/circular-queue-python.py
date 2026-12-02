"""Execute exact displayed Python; independent FIFO, line counts, and minimum-flip oracles."""
import sys, json, itertools, contextlib, io
from pathlib import Path
from collections import deque, Counter
from html.parser import HTMLParser
p = json.load(sys.stdin)
checks = 0
def check(value):
    global checks
    assert value
    checks += 1

for mode in ('commands', 'latest'):
    code = p['codes'][mode]
    ns = {}
    exec('\n'.join(code), ns)
    for case in p[mode]:
        hits = Counter()
        def trace(frame, event, arg):
            if event == 'line' and frame.f_code.co_filename == '<string>':
                hits[(frame.f_code.co_name, code[frame.f_lineno - 1].strip())] += 1
            return trace
        sys.settrace(trace)
        if mode == 'commands':
            queue, outputs = ns['run_queue'](case['capacity'], case['values'], case['commands'])
        else:
            result = ns['keep_latest'](case['values'], case['capacity'])
        sys.settrace(None)
        final = case['final']
        counts = dict(enqueues=hits[('enqueue', 'self.count += 1')], dequeues=hits[('dequeue', 'self.count -= 1')], fronts=hits[('front', 'return self.data[self.head]')], backs=hits[('back', 'return self.data[(self.head + self.count - 1) % self.capacity]')])
        check(all(final[key] == value for key, value in counts.items()))
        check(final['writes'] == hits[('enqueue', 'self.data[rear] = value')] + hits[('dequeue', 'self.data[self.head] = None  # Release the removed reference.')])
        check(final['overflows'] == hits[('enqueue', 'raise OverflowError("enqueue into full queue")')])
        check(final['underflows'] == sum(hits[(name, f'raise IndexError("{name} {"from" if name == "dequeue" else "of"} empty queue")')] for name in ('dequeue','front','back')))
        oracle, expected = [], []
        cap = case['capacity']
        enqueues = dequeues = fronts = backs = underflows = overflows = peak = 0
        if mode == 'commands':
            oracle = case['values'][:]
            enqueues = peak = len(oracle)
            for name, *args in case['commands']:
                if name == 'enqueue':
                    if len(oracle) == cap:
                        expected.append({'error':'enqueue into full queue'}); overflows += 1
                    else:
                        expected.append(oracle.append(args[0])); enqueues += 1
                elif name == 'size': expected.append(len(oracle))
                elif name == 'empty': expected.append(not oracle)
                elif name == 'full': expected.append(len(oracle) == cap)
                elif not oracle:
                    expected.append({'error':f'{name} {"from" if name == "dequeue" else "of"} empty queue'}); underflows += 1
                elif name == 'dequeue': expected.append(oracle.pop(0)); dequeues += 1
                elif name == 'front': expected.append(oracle[0]); fronts += 1
                else: expected.append(oracle[-1]); backs += 1
                peak = max(peak, len(oracle))
            check(outputs == expected == final['outputs'])
            check(queue.head == final['head'] and queue.count == final['count'] and queue.data == final['data'])
            check(queue.size() == len(oracle) and queue.empty() == (not oracle) and queue.full() == (len(oracle) == cap))
        else:
            oracle = case['values'][-cap:]
            removed = case['values'][:max(0,len(case['values'])-cap)]
            check(result == (oracle, removed) and list(result) == final['result'])
            enqueues = len(case['values']); dequeues = max(0,enqueues-cap); peak = min(cap,enqueues)
            check(final['processed'] == enqueues and final['evicted'] == removed)
        check(final['values'] == oracle)
        check(all(final[key] == value for key,value in dict(enqueues=enqueues,dequeues=dequeues,fronts=fronts,backs=backs,underflows=underflows,overflows=overflows,peak=peak).items()))
        check(final['head'] == dequeues % cap and final['rear'] == enqueues % cap)
        expected_data = [None] * cap
        for i,value in enumerate(oracle): expected_data[(dequeues+i)%cap] = value
        check(expected_data == final['data'])
    for bad in (0,-1,1.5,True,'1',None):
        try: ns['CircularQueue'](bad); raise AssertionError('missing capacity error')
        except ValueError: check(True)

# Independent turn-by-turn cyclic scan, rather than the displayed waiting list/formula.
def ticket_oracle(tickets, target):
    work = list(tickets); elapsed = 0
    while work[target]:
        for i in range(len(work)):
            if work[i]:
                work[i] -= 1; elapsed += 1
                if i == target and work[i] == 0: return elapsed

def lunch_oracle(students, sandwiches):
    work = list(students)
    for sandwich in sandwiches:
        if sandwich not in work: return len(work)
        for _ in range(work.index(sandwich)): work.append(work.pop(0))
        work.pop(0)
    return len(work)

# Shortest paths on all bit states: flips are reversible, so search from the all-ones goal.
def flip_distances(n, k):
    goal = (1 << n) - 1; distances = {goal:0}; pending = deque([goal])
    masks = [((1 << k)-1) << start for start in range(n-k+1)]
    while pending:
        state = pending.popleft()
        for mask in masks:
            after = state ^ mask
            if after not in distances:
                distances[after] = distances[state]+1; pending.append(after)
    return distances
flip_cases = []
for n in range(1,8):
    for k in range(1,n+1):
        distances = flip_distances(n,k)
        for bits in itertools.product((0,1),repeat=n):
            state = sum(bit << i for i,bit in enumerate(bits))
            flip_cases.append((list(bits), k, distances.get(state,-1)))

for solution in p['solutions']:
    for approach in ('bruteCode','optimalCode'):
        ns = {}; exec(solution[approach],ns)
        slug = solution['slug']
        if slug == 'time-needed-to-buy-tickets':
            for n in range(1,5):
                for counts in itertools.product((1,2,3),repeat=n):
                    for target in range(n):
                        values = list(counts); saved = values[:]
                        check(ns['time_needed'](values,target) == ticket_oracle(values,target)); check(values == saved)
        elif slug == 'number-of-students-unable-to-eat-lunch':
            for n in range(6):
                for students in itertools.product((0,1),repeat=n):
                    for sandwiches in itertools.product((0,1),repeat=n):
                        left,right = list(students),list(sandwiches); saved = (left[:],right[:])
                        check(ns['unable_to_eat'](left,right) == lunch_oracle(left,right)); check((left,right) == saved)
        elif slug == 'design-circular-queue':
            for case in p['commands']:
                queue = ns['MyCircularQueue'](case['capacity']); oracle = [abs(v) for v in case['values']]
                for value in oracle: check(queue.enQueue(value) is True)
                for name,*args in case['commands']:
                    if name == 'enqueue':
                        allowed = len(oracle) < case['capacity']; check(queue.enQueue(abs(args[0])) is allowed)
                        if allowed: oracle.append(abs(args[0]))
                    elif name == 'dequeue':
                        allowed = bool(oracle); check(queue.deQueue() is allowed)
                        if allowed: oracle.pop(0)
                    elif name == 'front': check(queue.Front() == (oracle[0] if oracle else -1))
                    elif name == 'back': check(queue.Rear() == (oracle[-1] if oracle else -1))
                    check(queue.isEmpty() is (not oracle) and queue.isFull() is (len(oracle) == case['capacity']))
                if hasattr(queue,'data'):
                    check([queue.data[(queue.head+i)%queue.capacity] for i in range(queue.count)] == oracle)
            for bad in (0,-1,1.5,True,'1',None):
                try: ns['MyCircularQueue'](bad); raise AssertionError('missing capacity guard')
                except ValueError: check(True)
        elif slug == 'find-the-winner-of-the-circular-game':
            for n in range(1,36):
                for k in range(1,31):
                    people = deque(range(1,n+1))
                    while len(people)>1: people.rotate(-(k-1)); people.popleft()
                    check(ns['winner'](n,k) == people[0])
        elif slug == 'minimum-number-of-k-consecutive-bit-flips':
            for nums,k,expected in flip_cases:
                saved = nums[:]; check(ns['min_k_flips'](nums,k) == expected); check(nums == saved)
        else: raise AssertionError(slug)

class Examples(HTMLParser):
    def __init__(self): super().__init__(); self.inside=False; self.current=''; self.blocks=[]
    def handle_starttag(self,tag,attrs):
        if tag=='pre': self.inside=True; self.current=''
    def handle_endtag(self,tag):
        if tag=='pre': self.inside=False; self.blocks.append(self.current)
    def handle_data(self,data):
        if self.inside: self.current+=data
examples = Examples(); examples.feed((Path(__file__).resolve().parents[1]/'circular-queue.html').read_text())
samples = [s for s in examples.blocks if s.startswith('# Paste the selected')]
check(len(samples) == 2)
for example,mode in zip(samples,('commands','latest')):
    ns = {}; exec('\n'.join(p['codes'][mode]), ns); output = io.StringIO()
    with contextlib.redirect_stdout(output): exec(example, ns)
    expected = "[{'error': 'enqueue into full queue'}, 1, None, 2, 4, True]\n[4, 2, 3] 1 3\n" if mode=='commands' else '[30, 40, 50]\n[10, 20]\n'
    check(output.getvalue() == expected)
print(f'{checks} independent Python FIFO/physical-state, line-count, application, solved-problem, and static-example checks passed.')
