/* Deque endpoint operations, bounded storage, and two-ended comparison. */
(() => {
  'use strict';
  const standardCode = `from collections import deque

class Deque:
    def __init__(self):
        self.items = deque()  # Unbounded: no maxlen eviction policy.

    def append(self, value):
        self.items.append(value)

    def appendleft(self, value):
        self.items.appendleft(value)

    def pop(self):
        if not self.items:
            raise IndexError("pop from empty deque")
        return self.items.pop()

    def popleft(self):
        if not self.items:
            raise IndexError("popleft from empty deque")
        return self.items.popleft()

    def front(self):
        if not self.items:
            raise IndexError("front of empty deque")
        return self.items[0]

    def back(self):
        if not self.items:
            raise IndexError("back of empty deque")
        return self.items[-1]

    def size(self):
        return len(self.items)

    def empty(self):
        return not self.items

    def full(self):
        return False  # This wrapper sets no fixed capacity.

def run_deque(values, commands):
    waiting = Deque()
    for value in values:
        waiting.append(value)
    results = []
    for name, *args in commands:
        try:
            results.append(getattr(waiting, name)(*args))
        except IndexError as error:
            results.append({"error": str(error)})
    return waiting, results`;
  const ringCode = `class Deque:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 1:
            raise ValueError("capacity must be a positive integer")
        self.capacity = capacity
        self.data = [None] * capacity
        self.head = 0
        self.count = 0

    def append(self, value):
        if self.full():
            raise OverflowError("append into full deque")
        slot = (self.head + self.count) % self.capacity
        self.data[slot] = value
        self.count += 1

    def appendleft(self, value):
        if self.full():
            raise OverflowError("appendleft into full deque")
        self.head = (self.head - 1) % self.capacity
        self.data[self.head] = value
        self.count += 1

    def pop(self):
        if self.empty():
            raise IndexError("pop from empty deque")
        slot = (self.head + self.count - 1) % self.capacity
        value = self.data[slot]
        self.data[slot] = None
        self.count -= 1
        return value

    def popleft(self):
        if self.empty():
            raise IndexError("popleft from empty deque")
        value = self.data[self.head]
        self.data[self.head] = None
        self.head = (self.head + 1) % self.capacity
        self.count -= 1
        return value

    def front(self):
        if self.empty():
            raise IndexError("front of empty deque")
        return self.data[self.head]

    def back(self):
        if self.empty():
            raise IndexError("back of empty deque")
        return self.data[(self.head + self.count - 1) % self.capacity]

    def size(self):
        return self.count

    def empty(self):
        return self.count == 0

    def full(self):
        return self.count == self.capacity

def run_deque(capacity, values, commands):
    waiting = Deque(capacity)
    for value in values:  # Contract: starting values fit capacity.
        waiting.append(value)
    results = []
    for name, *args in commands:
        try:
            results.append(getattr(waiting, name)(*args))
        except (IndexError, OverflowError) as error:
            results.append({"error": str(error)})
    return waiting, results`;
  const palindromeCode = `from collections import deque

def is_palindrome(values):
    waiting = deque(values)
    while len(waiting) > 1:
        left = waiting.popleft()
        right = waiting.pop()
        if left != right:
            return False
    return True`;
  const codes = {standard: standardCode.split('\n'), ring: ringCode.split('\n'), palindrome: palindromeCode.split('\n')};
  const arities = {append:1, appendleft:1, pop:0, popleft:0, front:0, back:0, size:0, empty:0, full:0};
  class DequeFault extends Error {}
  const py = value => value === null ? 'None' : typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value);
  function validateValues(values, limit) {
    if (!Array.isArray(values) || values.length > limit || values.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error(`Use up to ${limit} integers from -99 to 99.`);
  }
  function parseNumbers(text, limit = 8) {
    const raw = String(text).trim(); if (raw === '[]') return [];
    const body = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1,-1).trim() : raw;
    if (!body || !/^-?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body)) throw new Error('Enter integers separated by commas/spaces, or [] for empty.');
    const values = body.split(/[\s,]+/).map(Number); validateValues(values, limit); return values;
  }
  function parseCapacity(text) {
    const raw = String(text).trim();
    if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 8) throw new Error('Capacity must be a whole number from 1 to 8.');
    return Number(raw);
  }
  function validateCommands(commands) {
    if (!Array.isArray(commands) || commands.length > 20) throw new Error('Use up to 20 commands.');
    commands.forEach((command, i) => {
      if (!Array.isArray(command) || !Object.hasOwn(arities, command[0]) || command.length !== arities[command[0]] + 1 || command.slice(1).some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error(`Command ${i+1}: invalid operation or value outside -99..99.`);
    });
  }
  function parseCommands(text) {
    const raw = String(text).trim(); if (raw === '[]') return [];
    const rows = raw.split(/[;\n]/).map(row => row.trim()).filter(Boolean);
    if (!rows.length || rows.length > 20) throw new Error('Use 1 to 20 commands, or [] for no commands.');
    const commands = rows.map((row, i) => {
      const [name,...args] = row.split(/\s+/);
      if (!Object.hasOwn(arities,name) || args.length !== arities[name] || args.some(v => !/^-?\d+$/.test(v))) throw new Error(`Command ${i+1}: use append v, appendleft v, pop, popleft, front, back, size, empty, or full.`);
      return [name,...args.map(Number)];
    }); validateCommands(commands); return commands;
  }
  // An abstract endpoint store. Its integer keys do not model CPython's physical blocks.
  function endpointStore() {
    const entries = new Map(); let first = 0, last = 0;
    return {get size(){return last-first;}, append(v){entries.set(last++,v);}, appendleft(v){entries.set(--first,v);}, pop(){const v=entries.get(--last);entries.delete(last);return v;}, popleft(){const v=entries.get(first);entries.delete(first++);return v;}, front(){return entries.get(first);}, back(){return entries.get(last-1);}, values(){return Array.from({length:last-first},(_,i)=>entries.get(first+i));}};
  }
  const orderLane = (values, done = []) => ({label:'Deque order · LEFT / FRONT to RIGHT / BACK',values:[...values],labels:values.map((_,i)=>values.length===1?'LEFT / RIGHT':i===0?'LEFT':i===values.length-1?'RIGHT':`offset ${i}`),done:[...done],emptyMessage:'Empty deque · no endpoint value'});
  function recordCommands(kind, values, commands, capacity = 4) {
    if (!['standard','ring'].includes(kind)) throw new Error('Choose standard or ring storage.');
    validateValues(values,8); validateCommands(commands);
    if (kind === 'ring') {
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 8) throw new Error('Capacity must be an integer from 1 to 8.');
      if (values.length > capacity) throw new Error('Starting values must fit within the selected capacity.');
    } else {
      let size = values.length;
      commands.forEach(([name],i) => {if (name === 'append' || name === 'appendleft') size++; else if ((name === 'pop' || name === 'popleft') && size) size--; if(size>10)throw new Error(`Command ${i+1}: the unbounded playground supports at most 10 live values.`);});
    }
    const code = codes[kind], store = endpointStore(), data = kind === 'ring' ? Array(capacity).fill(null) : [], steps = [], outputs = [];
    let head = 0, count = 0, appends = 0, appendlefts = 0, pops = 0, poplefts = 0, fronts = 0, backs = 0, underflows = 0, overflows = 0, writes = 0, peak = 0;
    let operation = 'Create empty deque', latest = 'No command result yet.';
    const size = () => kind === 'ring' ? count : store.size;
    const logical = () => kind === 'ring' ? Array.from({length:count},(_,i)=>data[(head+i)%capacity]) : store.values();
    function line(text, method) {
      const start = method ? code.findIndex(s=>s.startsWith(`    def ${method}(`)) : 0;
      let end = method ? code.findIndex((s,i)=>i>start&&(s.startsWith('    def ')||s.startsWith('def '))) : code.length;
      if (end < 0) end = code.length;
      const index = code.findIndex((s,i)=>i>=start&&i<end&&s===text);
      if(index<0)throw new Error(`Missing Python line: ${text}`); return index+1;
    }
    function add(text, caption, {method,checking=[],changing=[],done=[],boundary=false,finished=false}={}) {
      const now=logical(),next=kind==='ring'?(head+count)%capacity:null;
      const lanes = kind === 'ring' ? [{label:'Fixed ring slots · · means unused; NEXT is insertion on the right',values:[...data],labels:data.map((_,i)=>`${i}${i===head?' · HEAD':''}${i===next?' · NEXT':''}`),checking:[...checking],changing:[...changing],done:[...done]},orderLane(now,finished?now.map((_,i)=>i):[])] : [{...orderLane(now,done),checking:[...checking],changing:[...changing]}];
      lanes.push({label:'Completed command results · None means a successful insertion',values:outputs.map(v=>v&&typeof v==='object'?v.error:py(v)),labels:outputs.map((_,i)=>`command ${i+1}`),emptyMessage:'No command result yet'});
      steps.push({array:[...now],line:line(text,method),caption,variables:`${operation} · size=${size()}${kind==='ring'?`/${capacity}, head=${head}, next=${next}${count===capacity?' (full)':''}`:' · unbounded wrapper'} · ${latest}`,lanes,kind,values:[...now],data:[...data],head:kind==='ring'?head:null,rear:next,capacity:kind==='ring'?capacity:null,count:size(),outputs:outputs.map(v=>v&&typeof v==='object'?{...v}:v),appends,appendlefts,pops,poplefts,fronts,backs,underflows,overflows,writes,peak,boundary,finished,
        metrics:{'Append right / left':`${appends} / ${appendlefts}`,'Pop right / left':`${pops} / ${poplefts}`,'Front / back reads':`${fronts} / ${backs}`,'Underflows caught':underflows,'Overflows caught':overflows,'Slots written / cleared':kind==='ring'?writes:'not modeled','Peak live values':peak}});
    }
    function insert(name, value) {
      let slot;
      if (kind === 'ring') {
        add('        if self.full():',count===capacity?'Every slot is live; reject before changing anything.':'A slot is available.',{method:name});
        if(count===capacity){const message=`${name} into full deque`;add(`            raise OverflowError("${message}")`,'Raise OverflowError; slots, head, and size stay unchanged.',{method:name});throw new DequeFault(message);}
        if(name==='appendleft') { const old=head; head=(head-1+capacity)%capacity; slot=head; data[slot]=value; count++; addInsert(`Move head backward: (${old} − 1) modulo ${capacity} = ${head}; write ${value} and increase size.`); }
        else { slot=(head+count)%capacity; add('        slot = (self.head + self.count) % self.capacity',`Right insertion slot = (${head} + ${count}) % ${capacity} = ${slot}.`,{method:name,checking:[slot]}); data[slot]=value; count++; addInsert(`Write ${value} into right insertion slot ${slot}, then increase size.`); }
      } else {
        store[name](value); if(name==='append')appends++;else appendlefts++; peak=Math.max(peak,size());
        add(`        self.items.${name}(value)`,`Insert ${value} at the ${name==='append'?'right':'left'} end. CPython's physical blocks are not drawn.`,{method:name,changing:[name==='append'?size()-1:0]});
      }
      function addInsert(caption){if(name==='append')appends++;else appendlefts++;writes++;peak=Math.max(peak,count);add('        self.count += 1',caption,{method:name,changing:[slot]});}
      return null;
    }
    function access(name) {
      const empty=size()===0,isLeft=name==='front'||name==='popleft';
      const slot=kind==='ring'?(isLeft?head:(head+count-1+capacity)%capacity):(isLeft?0:size()-1);
      add(kind==='ring'?'        if self.empty():':'        if not self.items:',empty?'There is no endpoint value.':'Read the selected endpoint.',{method:name,checking:empty?[]:[slot]});
      if(empty){const message=`${name} ${name==='front'||name==='back'?'of':'from'} empty deque`;add(`            raise IndexError("${message}")`,'Raise IndexError without changing state.',{method:name});throw new DequeFault(message);}
      if(name==='front'||name==='back'){
        const value=kind==='ring'?data[slot]:store[name](); if(name==='front')fronts++;else backs++;
        add(kind==='ring'?(name==='front'?'        return self.data[self.head]':'        return self.data[(self.head + self.count - 1) % self.capacity]'):(name==='front'?'        return self.items[0]':'        return self.items[-1]'),`Read ${value} without removal.`,{method:name,done:[slot]});return value;
      }
      let value;
      if(kind==='ring'){
        if(name==='pop')add('        slot = (self.head + self.count - 1) % self.capacity',`The current rightmost live slot is ${slot}.`,{method:name,checking:[slot]});
        value=data[slot];add(name==='pop'?'        value = self.data[slot]':'        value = self.data[self.head]',`Save ${value} from slot ${slot}.`,{method:name,checking:[slot]});
        data[slot]=null; if(name==='popleft')head=(head+1)%capacity;count--;writes++;if(name==='pop')pops++;else poplefts++;
        add('        self.count -= 1',`Clear slot ${slot}, ${name==='popleft'?`advance head to ${head}, `:''}and decrease size.`,{method:name,changing:[slot]});
        add('        return value',`Return removed ${value}.`,{method:name});
      }else{value=store[name]();if(name==='pop')pops++;else poplefts++;add(`        return self.items.${name}()`,`Remove and return ${value} from the ${name==='pop'?'right':'left'} end.`,{method:name});}
      return value;
    }
    add(kind==='ring'?'        self.count = 0':'        self.items = deque()  # Unbounded: no maxlen eviction policy.',kind==='ring'?`Allocate ${capacity} unused slots; head and count start at zero.`:'Create an empty collections.deque wrapper.',{method:'__init__',boundary:true});
    values.forEach((value,i)=>{operation=`Starting value ${i+1}: append ${value}`;insert('append',value);add('        waiting.append(value)','Initial appends enter at the right and count toward work.',{boundary:true});});
    commands.forEach(([name,...args],i)=>{
      operation=`Command ${i+1}: ${name}${args.length?' '+args[0]:''}`;let result;
      try{
        if(name==='append'||name==='appendleft')result=insert(name,args[0]);
        else if(['pop','popleft','front','back'].includes(name))result=access(name);
        else{result=name==='size'?size():name==='empty'?size()===0:kind==='ring'&&count===capacity;add(name==='size'?(kind==='ring'?'        return self.count':'        return len(self.items)'):name==='empty'?(kind==='ring'?'        return self.count == 0':'        return not self.items'):(kind==='ring'?'        return self.count == self.capacity':'        return False  # This wrapper sets no fixed capacity.'),`Return ${py(result)} without changing the deque.`,{method:name});}
      }catch(failure){if(!(failure instanceof DequeFault))throw failure;if(name==='append'||name==='appendleft')overflows++;else underflows++;result={error:failure.message};add(kind==='ring'?'        except (IndexError, OverflowError) as error:':'        except IndexError as error:','The demonstration driver records the error and continues.');}
      outputs.push(result);latest=result&&typeof result==='object'?result.error:`${name} returned ${py(result)}`;
      add(result&&typeof result==='object'?'            results.append({"error": str(error)})':'            results.append(getattr(waiting, name)(*args))',`Command complete: ${latest}.`,{boundary:true});
    });
    operation='All commands complete';add('    return waiting, results','Return the deque and completed command results.',{boundary:true,finished:true});return steps;
  }
  function recordPalindrome(values) {
    validateValues(values,16);const store=endpointStore(),steps=[];values.forEach(v=>store.append(v));
    let leftPops=0,rightPops=0,comparisons=0,pair=[];
    function add(line,caption,{result,checking=[]}={}){
      const now=store.values();steps.push({array:[...values],line,caption,variables:`left removals=${leftPops}, right removals=${rightPops}, comparisons=${comparisons}${pair.length?' · removed pair: '+pair.join(' and '):''}${result===undefined?'':' · result='+py(result)}`,values:[...now],pair:[...pair],leftPops,rightPops,comparisons,peak:values.length,result,finished:result!==undefined,
        metrics:{'Left removals':leftPops,'Right removals':rightPops,'Pair comparisons':comparisons,'Peak live values':values.length},lanes:[{...orderLane(now),checking:[...checking]},{label:'Original numeric sequence · unchanged input',values:[...values],emptyMessage:'[] · empty input'},{label:'Most recently removed pair · compare left with right',values:[...pair],labels:['left removed','right removed'],emptyMessage:'No pair removed yet'}]});
    }
    add(4,'Create a deque copy; the input sequence remains unchanged.');
    while(store.size>1){add(5,'At least two values remain; compare the two ends.',{checking:[0,store.size-1]});pair=[store.popleft()];leftPops++;add(6,`Remove left value ${pair[0]}.`);pair.push(store.pop());rightPops++;add(7,`Remove right value ${pair[1]}.`);comparisons++;add(8,`${pair[0]} ${pair[0]===pair[1]?'equals':'does not equal'} ${pair[1]}.`);if(pair[0]!==pair[1]){add(9,'One unequal pair proves this is not a palindrome.',{result:false});return steps;}}
    add(5,store.size?'Only the middle value remains; no partner is needed.':'No unpaired values remain.');add(10,'All compared pairs match. Return True.',{result:true});return steps;
  }

  const solutions = [
  {
    "title": "Valid Palindrome",
    "difficulty": "Easy",
    "slug": "valid-palindrome",
    "problem": "For an ASCII string s, ignore non-alphanumeric characters and letter case, then decide whether the remaining characters read the same in both directions. Empty cleaned text is a palindrome.",
    "hints": [
      "The next meaningful character can come from either end.",
      "Can two indices skip punctuation without allocating a cleaned copy?"
    ],
    "brute": "Build a lowercase list of meaningful characters and compare it with its reversal. This is a simple baseline; a deque could also consume that cleaned sequence from both ends, but still needs linear copied storage.",
    "bruteCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    cleaned = [char.lower() for char in s if char.isalnum()]\n    return cleaned == cleaned[::-1]",
    "bruteCost": "O(n) time and O(n) auxiliary storage for the filtered list and its reverse, plus one boolean output. ASCII validation is another linear scan; it does not change the bound.",
    "optimal": "Move left/right indices inward, skipping punctuation on each side, then compare lowercase characters. Every index advances monotonically; this keeps the two-ended reasoning while removing the copied sequence.",
    "optimalCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True",
    "optimalCost": "O(n) time and O(1) auxiliary space for indices, with one boolean output. Under the ASCII contract, each character check/lowercase conversion has constant cost; the improvement is space, not asymptotic time.",
    "trace": [
      [
        "\"A, b a!\"",
        "Skip !; compare A with a",
        "Match"
      ],
      [
        "Middle region \", b \"",
        "Skip comma/spaces; only b remains",
        "True"
      ],
      [
        "\"race a car\"",
        "Cleaned text is raceacar",
        "An unequal pair gives False"
      ]
    ],
    "edges": "Empty strings, punctuation only, one character, mixed case, and digits. This example rejects non-ASCII text rather than silently choosing a Unicode normalization or case-expansion policy; the numeric lab instead compares exact integer values.",
    "follow": "A deque is useful when values arrive or leave at endpoints. If all text is already indexable, two pointers can avoid constructing a deque; neither approach needs the values to be sorted."
  },
  {
    "title": "Moving Average from Data Stream",
    "difficulty": "Easy",
    "slug": "moving-average-from-data-stream",
    "problem": "Implement MovingAverage(size) and next(value), returning the mean of the newest size numeric samples seen so far. The positive integer window is a count of samples; before it fills, divide by the number received.",
    "hints": [
      "Which oldest value leaves the sum when a new sample arrives at a full window?",
      "Keep both a deque and a running total instead of recomputing the sum."
    ],
    "brute": "Store the entire history, slice its most recent window, and sum that slice on every call. This gives correct means but keeps old samples forever and repeats additions.",
    "bruteCode": "class MovingAverage:\n    def __init__(self, size):\n        if type(size) is not int or size < 1:\n            raise ValueError(\"size must be a positive integer\")\n        self.size = size\n        self.history = []\n\n    def next(self, value):\n        self.history.append(value)\n        recent = self.history[-self.size:]\n        return sum(recent) / len(recent)",
    "bruteCost": "After N samples with window C, each call sums/copies O(min(C,N)) values plus amortized O(1) list append; an individual append may resize in O(N). O(N) retained history and O(min(C,N)) temporary slice, with one numeric output per call.",
    "optimal": "If the deque already has C samples, subtract and remove its leftmost value. Append the new sample at the right, add it to the total, and divide by the current deque length. Eviction is explicit so its value can leave the sum.",
    "optimalCode": "from collections import deque\n\nclass MovingAverage:\n    def __init__(self, size):\n        if type(size) is not int or size < 1:\n            raise ValueError(\"size must be a positive integer\")\n        self.size = size\n        self.window = deque()\n        self.total = 0\n\n    def next(self, value):\n        if len(self.window) == self.size:\n            self.total -= self.window.popleft()\n        self.window.append(value)\n        self.total += value\n        return self.total / len(self.window)",
    "optimalCost": "O(1) work per next call in the usual deque endpoint/fixed-size-arithmetic model; O(min(C,N)) retained samples plus a total. This deque grows as samples arrive, rather than preallocating C ring slots; returned float means may round.",
    "trace": [
      [
        "C=3; next(1)",
        "Window [1], total 1",
        "1.0"
      ],
      [
        "next(10); next(3)",
        "Window [1,10,3], total 14",
        "14/3"
      ],
      [
        "next(5)",
        "Remove 1 before appending 5; total 18",
        "6.0"
      ]
    ],
    "edges": "Window one, zero, negative samples, duplicates, and fewer samples than the window. Constructor size must be positive; division uses the actual live count, never an empty denominator.",
    "follow": "deque(maxlen=C) would silently evict on append, hiding the old value needed to repair the total. Inspect/subtract it first or use the explicit popleft approach shown here; distinguish a sample-count window from elapsed-time expiration."
  },
  {
    "title": "Design Circular Deque",
    "difficulty": "Medium",
    "slug": "design-circular-deque",
    "problem": "Implement MyCircularDeque(k) with insertFront/insertLast/deleteFront/deleteLast returning success booleans, getFront/getRear returning -1 when empty, and isEmpty/isFull. Capacity is positive and official stored values are nonnegative.",
    "hints": [
      "A count makes all k allocated slots usable.",
      "Front insertion moves head backward before writing; rear deletion leaves head unchanged."
    ],
    "brute": "Use a bounded list: insert(0,value) and pop(0) handle the front while append/pop handle the rear. The answers are correct, but front updates shift references.",
    "bruteCode": "class MyCircularDeque:\n    def __init__(self, k):\n        if type(k) is not int or k < 1:\n            raise ValueError(\"capacity must be a positive integer\")\n        self.capacity = k\n        self.items = []\n\n    def insertFront(self, value):\n        if self.isFull():\n            return False\n        self.items.insert(0, value)\n        return True\n\n    def insertLast(self, value):\n        if self.isFull():\n            return False\n        self.items.append(value)\n        return True\n\n    def deleteFront(self):\n        if self.isEmpty():\n            return False\n        self.items.pop(0)\n        return True\n\n    def deleteLast(self):\n        if self.isEmpty():\n            return False\n        self.items.pop()\n        return True\n\n    def getFront(self):\n        return -1 if self.isEmpty() else self.items[0]\n\n    def getRear(self):\n        return -1 if self.isEmpty() else self.items[-1]\n\n    def isEmpty(self):\n        return not self.items\n\n    def isFull(self):\n        return len(self.items) == self.capacity",
    "bruteCost": "O(s) front insertion/removal for s live values; rear updates are O(1) amortized with possible resizing, and queries are O(1). Retained list storage is O(s), bounded by capacity C; no fixed C-slot array is preallocated.",
    "optimal": "Store head/count in a fixed C-slot array. Insert front at (head-1)%C; insert rear at (head+count)%C. Delete front advances head; delete rear clears (head+count-1)%C without advancing head.",
    "optimalCode": "class MyCircularDeque:\n    def __init__(self, k):\n        if type(k) is not int or k < 1:\n            raise ValueError(\"capacity must be a positive integer\")\n        self.capacity = k\n        self.data = [None] * k\n        self.head = 0\n        self.count = 0\n\n    def insertFront(self, value):\n        if self.isFull():\n            return False\n        self.head = (self.head - 1) % self.capacity\n        self.data[self.head] = value\n        self.count += 1\n        return True\n\n    def insertLast(self, value):\n        if self.isFull():\n            return False\n        slot = (self.head + self.count) % self.capacity\n        self.data[slot] = value\n        self.count += 1\n        return True\n\n    def deleteFront(self):\n        if self.isEmpty():\n            return False\n        self.data[self.head] = None\n        self.head = (self.head + 1) % self.capacity\n        self.count -= 1\n        return True\n\n    def deleteLast(self):\n        if self.isEmpty():\n            return False\n        slot = (self.head + self.count - 1) % self.capacity\n        self.data[slot] = None\n        self.count -= 1\n        return True\n\n    def getFront(self):\n        return -1 if self.isEmpty() else self.data[self.head]\n\n    def getRear(self):\n        if self.isEmpty():\n            return -1\n        return self.data[(self.head + self.count - 1) % self.capacity]\n\n    def isEmpty(self):\n        return self.count == 0\n\n    def isFull(self):\n        return self.count == self.capacity",
    "optimalCost": "O(C) construction time and allocated storage. Each later operation is O(1) worst-case with fixed-size indices/values, O(1) extra working space, and scalar output; no shifting or resizing. Clear removed references.",
    "trace": [
      [
        "C=3; insertLast 1,2",
        "Physical [1,2,·], head=0",
        "FIFO [1,2]"
      ],
      [
        "insertFront 0",
        "head wraps backward to 2; physical [1,2,0]",
        "[0,1,2], full"
      ],
      [
        "insertLast 9; deleteLast",
        "Reject 9; clear slot 1 containing 2",
        "[0,1]"
      ]
    ],
    "edges": "Capacity one, zero data, full insertion at either end, empty removal at either end, alternating ends, and reuse after empty. Python (-1)%C is nonnegative for positive C; the JavaScript trace normalizes its remainder explicitly.",
    "follow": "This official API returns booleans/-1; the lab raises explicit exceptions and permits negative values. Python deque(maxlen=C) uses an eviction policy on endpoint appends, not this rejection policy."
  },
  {
    "title": "Reveal Cards In Increasing Order",
    "difficulty": "Medium",
    "slug": "reveal-cards-in-increasing-order",
    "problem": "Arrange distinct integer cards so repeatedly revealing the top card, then moving the next top card to the bottom, reveals values in increasing order. Return an initial top-to-bottom arrangement without modifying deck.",
    "hints": [
      "Can you undo moving the top card to the bottom?",
      "Reconstruct the deck from the largest revealed card back to the smallest."
    ],
    "brute": "Try each permutation, simulate reveals with a deque, and compare the visible sequence with the sorted target. This complete search quickly becomes impractical, but gives an independent small-case baseline.",
    "bruteCode": "from collections import deque\nfrom itertools import permutations\n\ndef reveal_order(deck):\n    target = sorted(deck)\n    for candidate in permutations(deck):\n        waiting = deque(candidate)\n        visible = []\n        while waiting:\n            visible.append(waiting.popleft())\n            if waiting:\n                waiting.append(waiting.popleft())\n        if visible == target:\n            return list(candidate)",
    "bruteCost": "O(n! · n + n log n) worst-case time: up to n! candidates, O(n) simulation each, plus sorting. O(n) working storage, with O(n) returned arrangement; permutations are generated rather than all retained.",
    "optimal": "Process sorted values from largest to smallest. Undo the last rotation by moving the current bottom card to the top, then undo the reveal by placing the next card on top. These are deque endpoint operations, not arbitrary-index insertion.",
    "optimalCode": "from collections import deque\n\ndef reveal_order(deck):\n    waiting = deque()\n    for card in sorted(deck, reverse=True):\n        if waiting:\n            waiting.appendleft(waiting.pop())  # Undo top-to-bottom rotation.\n        waiting.appendleft(card)  # Undo revealing this card.\n    return list(waiting)",
    "optimalCost": "O(n log n) time dominated by sorting; O(n) total deque work. O(n) auxiliary sorted/deque storage and O(n) output list, with linear peak live storage; no mutation of deck.",
    "trace": [
      [
        "Cards 2,3,5,7; start with 7",
        "Undo reveal of largest",
        "[7]"
      ],
      [
        "Process 5, then 3",
        "Undo rotation, then prepend next card",
        "[5,7] → [3,7,5]"
      ],
      [
        "Process 2",
        "Move 5 to top, then prepend 2",
        "[2,5,3,7]"
      ],
      [
        "Forward verification",
        "Reveal 2,3,5,7",
        "Increasing order"
      ]
    ],
    "edges": "Empty input returns []; one card needs no rotation. The original problem guarantees distinct cards; a rotation is performed only when a card remains after a reveal.",
    "follow": "A forward construction can queue output positions instead of reversing operations. Explain which operation each reverse step undoes; arbitrary rotate(k) is not automatically constant time."
  },
  {
    "title": "Shortest Subarray with Sum at Least K",
    "difficulty": "Hard",
    "slug": "shortest-subarray-with-sum-at-least-k",
    "problem": "Given integer nums (which may contain negatives) and positive integer k, return the shortest nonempty contiguous subarray length with sum at least k, or -1 if none exists. Empty nums returns -1.",
    "hints": [
      "Let prefix[j] be the sum before index j; a subarray sum is prefix[end] - prefix[start].",
      "For future ends, a later start with a no-larger prefix dominates an earlier start.",
      "Remove valid starts from the front and dominated starts from the back."
    ],
    "brute": "For every start, extend the end while accumulating the sum. The first qualifying end is shortest for that start, so stop that inner scan once it qualifies; negatives mean an ordinary positive-only sliding window is unsafe.",
    "bruteCode": "def shortest_subarray(nums, k):\n    if type(k) is not int or k <= 0:\n        raise ValueError(\"k must be a positive integer\")\n    best = len(nums) + 1\n    for start in range(len(nums)):\n        total = 0\n        for end in range(start, len(nums)):\n            total += nums[end]\n            if total >= k:\n                best = min(best, end - start + 1)\n                break\n    return -1 if best > len(nums) else best",
    "bruteCost": "O(n²) worst-case time and O(1) auxiliary space, with one integer output. The sum updates without creating slices; early exits improve some inputs but not the bound.",
    "optimal": "Build prefix sums and keep candidate start indices with strictly increasing prefix values. If the front gives a qualifying sum, record its length and discard it: later ends would only make that same start longer. If the new prefix is no larger than a rear prefix, discard that older rear start: the newer start gives at least as much sum with a shorter future interval.",
    "optimalCode": "from collections import deque\n\ndef shortest_subarray(nums, k):\n    if type(k) is not int or k <= 0:\n        raise ValueError(\"k must be a positive integer\")\n    prefix = [0]\n    for value in nums:\n        prefix.append(prefix[-1] + value)\n    waiting = deque()  # Candidate indices; their prefix values strictly increase.\n    best = len(nums) + 1\n    for end, total in enumerate(prefix):\n        while waiting and total - prefix[waiting[0]] >= k:\n            best = min(best, end - waiting.popleft())\n        while waiting and total <= prefix[waiting[-1]]:\n            waiting.pop()\n        waiting.append(end)\n    return -1 if best > len(nums) else best",
    "optimalCost": "O(n) total time: each of n+1 prefix indices enters once and leaves at most once, from one end. A single iteration may remove many candidates; the per-iteration cost is not guaranteed constant. O(n) prefix/deque auxiliary space and one integer output under fixed-size-arithmetic assumptions.",
    "trace": [
      [
        "nums=[2,-1,2], k=3",
        "Prefix sums [0,2,1,3]; begin with start 0",
        "No qualifying interval"
      ],
      [
        "Prefix index 2 has value 1",
        "Discard rear index 1 with prefix 2; later/lower is better",
        "Candidates [0,2]"
      ],
      [
        "Prefix index 3 has value 3",
        "3 - prefix[0] = 3; record length 3, remove start 0",
        "Answer 3"
      ]
    ],
    "edges": "Empty input, a one-element answer, all negative values, equal prefix sums, and many rear/front removals in one iteration. Store indices rather than just sums so lengths and dominance by later starts are available.",
    "follow": "This is an ordered-candidate deque pattern, not an invariant of a general deque. The dedicated monotonic-queue lesson expands it; this example explains why both endpoint removals can serve different proofs."
  }
];
  const practice = [["Valid Palindrome", "Easy", "valid-palindrome", "Compare meaningful values at two ends"], ["Moving Average from Data Stream", "Easy", "moving-average-from-data-stream", "Evict and repair a running total"], ["Implement Stack using Queues", "Easy", "implement-stack-using-queues", "Trade insertion work for removal work"], ["Design Circular Deque", "Medium", "design-circular-deque", "Four bounded endpoint updates"], ["Reveal Cards In Increasing Order", "Medium", "reveal-cards-in-increasing-order", "Undo reveal and rotation"], ["Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit", "Medium", "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit", "Stretch: maintain two candidate deques"], ["Jump Game VI", "Medium", "jump-game-vi", "Stretch: best live predecessor"], ["Sliding Window Maximum", "Hard", "sliding-window-maximum", "Expire and dominate candidates"], ["Shortest Subarray with Sum at Least K", "Hard", "shortest-subarray-with-sum-at-least-k", "Front qualification, rear dominance"], ["Constrained Subsequence Sum", "Hard", "constrained-subsequence-sum", "Stretch: windowed dynamic programming"]];
  const quiz = [{"question": "Start with [2,4]. What does appendleft(0) leave, from left to right?", "options": ["[2,4,0]", "[0,2,4]", "[4,2,0]"], "correct": 1, "why": "appendleft inserts at the left/front. append inserts at the right/back; neither operation sorts values."}, {"question": "For deque([1,2,3]), which operation removes 1?", "options": ["popleft()", "pop()", "back()"], "correct": 0, "why": "popleft removes the left/front value. pop removes the right/back value, while the lab helper back only reads."}, {"question": "In a capacity-4 ring with head 0, where does a permitted appendleft write?", "options": ["Index -1 without wrapping", "Index 0 after shifting every value", "Index 3 after moving head backward modulo 4"], "correct": 2, "why": "(0 - 1) % 4 is 3 in Python. The JavaScript trace normalizes the remainder to the same nonnegative index; no live value shifts."}, {"question": "What does deque([1,2], maxlen=2).appendleft(0) leave?", "options": ["[0,1,2]", "[0,1], silently discarding 2", "It raises the lab ring OverflowError"], "correct": 1, "why": "Python bounded deque endpoint appends discard from the opposite end when full. The custom ring chooses rejection instead, so its contract is different."}, {"question": "Must a general deque keep its values sorted?", "options": ["No; ordered candidates require an additional algorithm invariant", "Yes; appendleft always inserts the smallest value", "Only if it contains zero"], "correct": 0, "why": "Deque means double-ended queue, an interface for endpoint operations. Monotonic candidates are a separate pattern that decides which entries to discard and why."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('deque-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('deque-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-deque-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('deque-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`deque-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('deque-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain both ends!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="deque-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="deque-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('deque-quiz-saved').textContent = store.write('dsa-deque-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('deque-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-deque-quiz-v1', answers); render();
      document.getElementById('deque-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('deque-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form=document.getElementById('deque-form'),mode=document.getElementById('deque-mode'),capacity=document.getElementById('deque-capacity'),values=document.getElementById('deque-values'),commands=document.getElementById('deque-commands'),numbers=document.getElementById('deque-numbers'),error=document.getElementById('deque-error');
    class DequePlayer extends window.DSAAnimator {
      render(){super.render();const active=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');if(active&&panel){const row=active.getBoundingClientRect(),box=panel.getBoundingClientRect();if(row.top<box.top+30||row.bottom>box.bottom-8)panel.scrollTop+=row.top-box.top-40;}}
    }
    const player=new DequePlayer(document.getElementById('deque-player')),inputs=[capacity,values,commands,numbers];
    function fields(){[['deque-capacity-field',mode.value==='ring'],['deque-value-field',mode.value!=='palindrome'],['deque-command-field',mode.value!=='palindrome'],['deque-number-field',mode.value==='palindrome']].forEach(([id,show])=>{const holder=document.getElementById(id);holder.hidden=!show;holder.querySelectorAll('input,textarea').forEach(input=>input.disabled=!show);});document.getElementById('deque-full-code').textContent=codes[mode.value].join('\n');}
    function clear(){player.load([],codes[mode.value]);error.textContent='';inputs.forEach(input=>input.removeAttribute('aria-invalid'));}
    function build(event){event?.preventDefault();clear();let source=values;try{let steps;if(mode.value==='palindrome'){source=numbers;steps=recordPalindrome(parseNumbers(numbers.value,16));}else{let cap=4;if(mode.value==='ring'){source=capacity;cap=parseCapacity(capacity.value);}source=values;const initial=parseNumbers(values.value);if(mode.value==='ring'&&initial.length>cap)throw new Error('Starting values must fit within the selected capacity.');source=commands;steps=recordCommands(mode.value,initial,parseCommands(commands.value),cap);}player.load(steps,codes[mode.value]);}catch(failure){source.setAttribute('aria-invalid','true');error.textContent=failure.message;}}
    form.addEventListener('submit',build);inputs.forEach(input=>input.addEventListener('input',clear));mode.addEventListener('change',()=>{fields();clear();});
    document.getElementById('deque-both-example').addEventListener('click',()=>{mode.value='ring';capacity.value='3';values.value='1,2';commands.value='appendleft 0; full; append 9; pop; popleft; append 3; appendleft -1; front; back; full';fields();build();});
    document.getElementById('deque-empty-example').addEventListener('click',()=>{mode.value='ring';capacity.value='1';values.value='[]';commands.value='pop; popleft; front; back; appendleft 0; full; append 7; front; pop; append -1; back; popleft; empty';fields();build();});
    document.getElementById('deque-palindrome-example').addEventListener('click',()=>{mode.value='palindrome';numbers.value='1,2,3,2,1';fields();build();});
    fields();build();renderSolutions();setupQuiz();
  }
  window.DequeLesson={codes,parseNumbers,parseCapacity,parseCommands,validateCommands,recordCommands,recordPalindrome,solutions,practice,quiz};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
