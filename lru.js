/* LRU cache: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def run_lru(capacity, commands):",
    "    # put counts as a use; get miss=-1; integer values may themselves be -1.",
    "    class Node:",
    "        def __init__(self, key=None, value=None):",
    "            self.key, self.value = key, value",
    "            self.prev = self.next = self",
    "    root, items, answers = Node(), {}, []",
    "    def remove(node):",
    "        node.prev.next, node.next.prev = node.next, node.prev",
    "    def newest(node):",
    "        node.prev, node.next = root.prev, root",
    "        root.prev.next = node",
    "        root.prev = node",
    "    for command in commands:",
    "        op, key = command[:2]",
    "        if op == \"get\":",
    "            if key not in items:",
    "                answers.append(-1)",
    "            else:",
    "                node = items[key]",
    "                remove(node)",
    "                newest(node)",
    "                answers.append(node.value)",
    "        elif capacity:",
    "            if key in items:",
    "                node = items[key]",
    "                node.value = command[2]",
    "                remove(node)",
    "            else:",
    "                if len(items) == capacity:",
    "                    victim = root.next",
    "                    remove(victim)",
    "                    del items[victim.key]",
    "                node = Node(key, command[2])",
    "                items[key] = node",
    "            newest(node)  # put/update counts as a use",
    "    order, node = [], root.next",
    "    while node is not root:",
    "        order.append([node.key, node.value])",
    "        node = node.next",
    "    return {\"answers\": answers, \"oldest_to_newest\": order}"
  ]
};
  function validate(c,a){P.whole(c,0,6);F.field('commands',()=>F.cacheCommands(a));}

function record(mode,capacity,commands){validate(capacity,commands);const cache=new F.Chain(),answers=[],r=P.recorder(codes,mode);const state=()=>{const keys=cache.keys();return{lanes:[P.lane('Cache · least to most recent',keys.map(k=>[k,cache.nodes.get(k).value])),P.lane('get results · -1 means miss',answers)],view:{title:'Actual bidirectional recency links · sentinels omitted',width:Math.max(340,keys.length*110+80),height:190,nodes:keys.map((k,i)=>({id:'k'+k,text:String(k),meta:'value '+cache.nodes.get(k).value,x:65+110*i,y:90,state:''})),edges:keys.slice(1).flatMap((k,i)=>[{from:'k'+keys[i],to:'k'+k,directed:true,bend:10},{from:'k'+k,to:'k'+keys[i],directed:true,bend:10}])},variables:`capacity=${capacity}; live=${cache.size}`};};r.emit('root, items, answers = Node(), {}, []','Start with an empty circular sentinel chain and key map.',state());for(const command of commands){const[op,key,value]=command;if(op==='get'){if(!cache.nodes.has(key)){answers.push(-1);r.emit('answers.append(-1)',`get(${key}) misses and does not change recency.`,state());}else{const node=cache.nodes.get(key);cache.append(key,node.value);answers.push(node.value);r.emit('answers.append(node.value)',`get(${key}) returns ${node.value} and moves its node to newest.`,state());}}else if(capacity){if(cache.nodes.has(key)){cache.append(key,value);r.emit('node.value = command[2]',`Update key ${key}; a put also counts as a use.`,state());}else{if(cache.size===capacity){const victim=cache.oldest();cache.erase(victim);r.emit('del items[victim.key]',`Evict least recently used key ${victim}.`,state());}cache.append(key,value);r.emit('newest(node)  # put/update counts as a use',`Attach new key ${key} at the newest end.`,state());}}}
 const result={answers,oldest_to_newest:cache.keys().map(k=>[k,cache.nodes.get(k).value])};r.emit('return {"answers": answers, "oldest_to_newest": order}','Return results and the final least-to-most-recent chain.',{...state(),finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Design HashMap",
    "difficulty": "Easy",
    "slug": "design-hashmap",
    "problem": "Implement MyHashMap with put(key,value), get(key), and remove(key). Keys/values are nonnegative integers; get returns -1 when absent, and removing an absent key does nothing. Do not use Python dict as the implementation.",
    "hints": [
      "A bucket narrows the search, but full-key equality decides whether to update.",
      "Grow the bucket array when the number of unique keys becomes too large relative to capacity."
    ],
    "brute": "Keep a list of key/value pairs and scan it for every operation. Update an equal key rather than inserting a second copy; this implements the contract without hashing.",
    "bruteCode": "class MyHashMap:\n    def __init__(self):\n        self.items = []\n\n    def put(self, key, value):\n        for i, (stored, old_value) in enumerate(self.items):\n            if stored == key:\n                self.items[i] = (key, value)\n                return\n        self.items.append((key, value))\n\n    def get(self, key):\n        for stored, value in self.items:\n            if stored == key:\n                return value\n        return -1\n\n    def remove(self, key):\n        for i, (stored, value) in enumerate(self.items):\n            if stored == key:\n                del self.items[i]\n                return",
    "bruteCost": "O(n) worst-case search per operation for n live keys; removal can also shift later pair references. O(n) retained storage and scalar/None returns; append has its usual amortized cost but cannot remove the linear search.",
    "optimal": "Use list buckets and grow from capacity 8 by doubling before a new insertion would exceed load 3/4. Equal-key updates return before growth. Rebuilding distributes known-unique pairs directly, without repeating duplicate searches.",
    "optimalCode": "class MyHashMap:\n    def __init__(self):\n        self.buckets = [[] for _ in range(8)]\n        self.count = 0\n\n    def _rehash(self, capacity):\n        old = self.buckets\n        self.buckets = [[] for _ in range(capacity)]\n        for bucket in old:\n            for pair in bucket:  # Pairs are already unique.\n                self.buckets[pair[0] % capacity].append(pair)\n\n    def put(self, key, value):\n        bucket = self.buckets[key % len(self.buckets)]\n        for i, (stored, old_value) in enumerate(bucket):\n            if stored == key:\n                bucket[i] = (key, value)\n                return\n        if 4 * (self.count + 1) > 3 * len(self.buckets):\n            self._rehash(2 * len(self.buckets))\n        self.buckets[key % len(self.buckets)].append((key, value))\n        self.count += 1\n\n    def get(self, key):\n        for stored, value in self.buckets[key % len(self.buckets)]:\n            if stored == key:\n                return value\n        return -1\n\n    def remove(self, key):\n        bucket = self.buckets[key % len(self.buckets)]\n        for i, (stored, value) in enumerate(bucket):\n            if stored == key:\n                del bucket[i]\n                self.count -= 1\n                return",
    "optimalCost": "With well-distributed keys, get/remove have expected O(1) cost and put has expected amortized O(1) cost over growth; any operation can take O(n) in the worst case. A growth rebuild costs O(C+n) using direct redistribution. Retained storage is O(C+n); this version does not shrink after deletion, so C may reflect past peak size, and growth temporarily retains old+new bucket arrays.",
    "trace": [
      [
        "put(1,10); put(9,90)",
        "Capacity 8: both keys start in bucket 1",
        "Keep both full keys"
      ],
      [
        "put(1,0); get(1)",
        "Equal-key update does not increase count",
        "Returns 0"
      ],
      [
        "Seventh distinct insertion",
        "Would exceed 6/8; double to 16 and rehash",
        "New homes can differ"
      ],
      [
        "remove(9); get(9)",
        "Only the matching full key leaves",
        "Returns -1"
      ]
    ],
    "edges": "Missing key, zero value, repeated updates, colliding keys, missing removal, growth boundaries, and reuse after deletion. The official -1 sentinel is safe for nonnegative values; the lab permits negatives and raises KeyError instead.",
    "follow": "The simple modulo hash is not a guarantee against adversarial keys. Doubling controls load but cannot by itself guarantee good distribution; the expected bounds require that distribution assumption.",
    "fn": "MyHashMap"
  },
  {
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return True if any integer appears more than once. Return False if every value is distinct. For [4, 1, 4], return True.",
    "hints": [
      "Comparing every pair repeats the search for values you have already visited.",
      "Remember previous values in a set: a collection that keeps one copy of each value."
    ],
    "brute": "Compare each value with every later value. Return as soon as a matching pair is found.",
    "bruteCode": "def contains_duplicate_brute(nums):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                return True\n    return False",
    "bruteCost": "Worst-case O(n²) time when all values are distinct: n(n − 1)/2 comparisons. O(1) auxiliary space. An early match can make the best case O(1).",
    "optimal": "A hash set uses a calculation to choose where values belong, allowing expected constant-time membership checks. Before storing each value, ask whether it has appeared already. This buys faster expected time by using more memory.",
    "optimalCode": "def contains_duplicate(nums):\n    seen = set()            # Start with no remembered values.\n    for value in nums:\n        if value in seen:   # Expected O(1) membership check.\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time and O(n) auxiliary space. Hash collisions, where different values compete for storage locations, can make the worst-case total O(n²); do not call this an unconditional worst-case linear bound.",
    "trace": [
      [
        "Read 4",
        "4 is new",
        "seen = {4}"
      ],
      [
        "Read 1",
        "1 is new",
        "seen = {4, 1}"
      ],
      [
        "Read 4",
        "4 is already present",
        "return True"
      ]
    ],
    "edges": "Empty and one-item lists return False. Negative values and zero work normally. The list is not changed.",
    "follow": "If extra memory is restricted, sorting first and comparing neighbors is another tradeoff. Include the sort’s time and memory costs.",
    "fn": "contains_duplicate",
    "bruteFn": "contains_duplicate_brute"
  },
  {
    "slug": "lru-cache",
    "title": "LRU Cache",
    "difficulty": "Medium",
    "fn": "run_lru",
    "problem": "Implement get/put for count capacity, evicting the least recently used key. The complete batch wrapper returns get results and final least-to-most-recent entries.",
    "brute": "Keep a dictionary plus a recency list; arbitrary-key removal scans the list.",
    "bruteCode": "def run_lru(capacity,commands):\n    items={};order=[];answers=[]\n    for command in commands:\n        op,key=command[:2]\n        if op==\"get\":\n            if key not in items:answers.append(-1);continue\n            answers.append(items[key]);order.remove(key);order.append(key)\n        elif capacity:\n            if key in items:order.remove(key)\n            elif len(items)==capacity:del items[order.pop(0)]\n            items[key]=command[2];order.append(key)\n    return {\"answers\":answers,\"oldest_to_newest\":[[key,items[key]] for key in order]}",
    "bruteCost": "O(QC) worst-case list movement/search work, O(C) live state and O(Q+C) returned data.",
    "optimal": "Map keys to actual doubly linked nodes and touch by local unlink/append operations.",
    "optimalCode": "def run_lru(capacity, commands):\n    # put counts as a use; get miss=-1; integer values may themselves be -1.\n    class Node:\n        def __init__(self, key=None, value=None):\n            self.key, self.value = key, value\n            self.prev = self.next = self\n    root, items, answers = Node(), {}, []\n    def remove(node):\n        node.prev.next, node.next.prev = node.next, node.prev\n    def newest(node):\n        node.prev, node.next = root.prev, root\n        root.prev.next = node\n        root.prev = node\n    for command in commands:\n        op, key = command[:2]\n        if op == \"get\":\n            if key not in items:\n                answers.append(-1)\n            else:\n                node = items[key]\n                remove(node)\n                newest(node)\n                answers.append(node.value)\n        elif capacity:\n            if key in items:\n                node = items[key]\n                node.value = command[2]\n                remove(node)\n            else:\n                if len(items) == capacity:\n                    victim = root.next\n                    remove(victim)\n                    del items[victim.key]\n                node = Node(key, command[2])\n                items[key] = node\n            newest(node)  # put/update counts as a use\n    order, node = [], root.next\n    while node is not root:\n        order.append([node.key, node.value])\n        node = node.next\n    return {\"answers\": answers, \"oldest_to_newest\": order}",
    "optimalCost": "Expected O(1) per cache operation, O(C) live state; final ordered serialization adds O(C) work.",
    "hints": [
      "A successful get is also a recency update.",
      "A doubly linked list removes a known node without searching."
    ],
    "trace": [
      [
        "put1,put2,get1",
        "Order2,1",
        "Key2 is oldest"
      ],
      [
        "put3 at capacity2",
        "Evict2 from map and list",
        "Order1,3"
      ]
    ],
    "edges": "Capacity0, update existing, miss and stored -1 values.",
    "follow": "Add expiration or byte-weighted capacity with explicit new costs."
  },
  {
    "title": "Min Stack",
    "difficulty": "Medium",
    "slug": "min-stack",
    "problem": "Design push, pop, top, and get_min. Our complete standalone class uses snake_case, pop returns the removed value, and empty pop/top/get_min raises IndexError; a platform may name get_min as getMin.",
    "hints": [
      "Calling min on every query scans the stack.",
      "Save the minimum of the whole prefix alongside each pushed value."
    ],
    "brute": "Store values normally and scan all of them when the current minimum is requested. This is correct but makes frequent get_min calls expensive.",
    "bruteCode": "class MinStack:\n    def __init__(self):\n        self.values = []\n    def push(self, value):\n        self.values.append(value)\n    def pop(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values.pop()\n    def top(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values[-1]\n    def get_min(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return min(self.values)",
    "bruteCost": "get_min is O(n) time for n live values; top is O(1), and Python-list push/pop are O(1) amortized. Storage is O(n) values; each query returns a scalar.",
    "optimal": "Save (value, minimum-so-far) at each depth. Popping exposes the previous depth’s saved minimum, including when two equal minima were pushed.",
    "optimalCode": "class MinStack:\n    def __init__(self):\n        self.values = []\n    def push(self, value):\n        minimum = value if not self.values else min(value, self.values[-1][1])\n        self.values.append((value, minimum))\n    def pop(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values.pop()[0]\n    def top(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values[-1][0]\n    def get_min(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values[-1][1]",
    "optimalCost": "top/get_min are O(1) worst-case; push/pop are O(1) amortized with a Python-list representation, with possible O(n) individual resize cost. Storage is O(n) pairs, including O(n) minimum metadata; query output is scalar.",
    "trace": [
      [
        "push 3, push 1, push 1",
        "store (3,3),(1,1),(1,1)",
        "minimum 1"
      ],
      [
        "pop once",
        "remove one (1,1)",
        "minimum still 1"
      ],
      [
        "pop again",
        "expose (3,3)",
        "minimum returns to 3"
      ]
    ],
    "edges": "Duplicate minima must survive one duplicate being popped. Negative values and zero work; all three empty read/removal operations raise IndexError.",
    "follow": "A second stack storing only new minima can also work, but equal minima need counts or repeated entries so one pop does not discard a minimum that is still present.",
    "fn": "MinStack"
  },
  {
    "slug": "lfu-cache",
    "title": "LFU Cache",
    "difficulty": "Hard",
    "fn": "run_lfu",
    "problem": "Implement get/put with least-frequency eviction and least-recent-use ties. This complete batch driver returns answers and final metadata.",
    "brute": "Store value, frequency and last-use timestamp per key; scan all keys for every eviction.",
    "bruteCode": "def run_lfu(capacity,commands):\n    items={};answers=[];clock=0\n    for command in commands:\n        clock+=1;op,key=command[:2]\n        if op==\"get\":\n            if key not in items:answers.append(-1)\n            else:answers.append(items[key][0]);items[key][1]+=1;items[key][2]=clock\n        elif capacity:\n            if key in items:items[key]=[command[2],items[key][1]+1,clock]\n            else:\n                if len(items)==capacity:del items[min(items,key=lambda k:(items[k][1],items[k][2]))]\n                items[key]=[command[2],1,clock]\n    frequencies=sorted({v[1] for v in items.values()})\n    buckets=[[f,sorted((k for k in items if items[k][1]==f),key=lambda k:items[k][2])] for f in frequencies]\n    return {\"answers\":answers,\"items\":[[k,*items[k][:2]] for k in sorted(items)],\"buckets\":buckets,\"minimum\":frequencies[0] if frequencies else 0}",
    "bruteCost": "O(QC) scan work plus O(C²+C log C) final diagnostic upper bound, O(C) live state and O(Q+C) output.",
    "optimal": "Keep ordered frequency buckets and repair the minimum locally; delete empty buckets.",
    "optimalCode": "from collections import OrderedDict\n\ndef run_lfu(capacity, commands):\n    # Lowest frequency evicted; least recently used breaks frequency ties.\n    items, buckets, minimum, answers = {}, {}, 0, []\n    def touch(key):\n        nonlocal minimum\n        value, frequency = items[key]\n        del buckets[frequency][key]\n        if not buckets[frequency]:\n            del buckets[frequency]\n            if minimum == frequency:\n                minimum += 1\n        frequency += 1\n        items[key] = (value, frequency)\n        buckets.setdefault(frequency, OrderedDict())[key] = None\n    for command in commands:\n        op, key = command[:2]\n        if op == \"get\":\n            if key not in items:\n                answers.append(-1)\n            else:\n                answers.append(items[key][0])\n                touch(key)\n        elif capacity:\n            if key in items:\n                items[key] = (command[2], items[key][1])\n                touch(key)\n            else:\n                if len(items) == capacity:\n                    victim, _ = buckets[minimum].popitem(last=False)\n                    del items[victim]\n                    if not buckets[minimum]:\n                        del buckets[minimum]\n                items[key] = (command[2], 1)\n                buckets.setdefault(1, OrderedDict())[key] = None\n                minimum = 1\n    groups = [[frequency, list(buckets[frequency])] for frequency in sorted(buckets)]\n    return {\"answers\": answers, \"items\": [[key, *items[key]] for key in sorted(items)],\n            \"buckets\": groups, \"minimum\": minimum if items else 0}",
    "optimalCost": "Expected O(1) per core operation, O(C) live state; deterministic final diagnostic sorting costs O(C log(C+1)).",
    "hints": [
      "Use count and recency are separate ordering dimensions.",
      "Touches move only from f to f+1, so minimum repair is local."
    ],
    "trace": [
      [
        "put1,put2,get1",
        "f1:[2],f2:[1]",
        "Evict2 on the next new key"
      ],
      [
        "Update existing key",
        "Raise its frequency",
        "Do not evict a different key"
      ]
    ],
    "edges": "Frequency ties, zero capacity, misses and updates.",
    "follow": "Introduce aging and explain how the original constant-time policy changes."
  }
];
  const practice=[
  [
    "Design HashMap",
    "Easy",
    "design-hashmap",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Intersection of Two Arrays",
    "Easy",
    "intersection-of-two-arrays",
    "Exact membership is a prerequisite to cache bookkeeping"
  ],
  [
    "LRU Cache",
    "Medium",
    "lru-cache",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Min Stack",
    "Medium",
    "min-stack",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Design Browser History",
    "Medium",
    "design-browser-history",
    "History navigation has different invalidation rules"
  ],
  [
    "Design Circular Deque",
    "Medium",
    "design-circular-deque",
    "Compare endpoint APIs with arbitrary known-node removal"
  ],
  [
    "Time Based Key-Value Store",
    "Medium",
    "time-based-key-value-store",
    "Time-version lookup differs from recency eviction"
  ],
  [
    "LFU Cache",
    "Hard",
    "lfu-cache",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "All O`one Data Structure",
    "Hard",
    "all-oone-data-structure",
    "Bucket counts with local neighbor changes"
  ]
];
  const quiz=[
  {
    "question": "After put1,put2,get1, who is oldest?",
    "options": [
      "Key2",
      "Key1",
      "Both equally old"
    ],
    "correct": 0,
    "why": "A successful get moves key1 to newest."
  },
  {
    "question": "Why use a doubly linked chain?",
    "options": [
      "To sort keys",
      "Remove a known arbitrary node in O(1)",
      "To avoid a map"
    ],
    "correct": 1,
    "why": "Both neighbors are directly accessible."
  },
  {
    "question": "What does a missing get change?",
    "options": [
      "It inserts the key",
      "It evicts the oldest",
      "Nothing in recency order"
    ],
    "correct": 2,
    "why": "A miss is not a stored-key use."
  },
  {
    "question": "What must eviction remove?",
    "options": [
      "Both node and map entry",
      "Only the linked node",
      "Only the key"
    ],
    "correct": 0,
    "why": "The structures must describe the same live entries."
  },
  {
    "question": "What happens at capacity zero?",
    "options": [
      "Keep the last key anyway",
      "Puts retain no entries",
      "Raise on every get"
    ],
    "correct": 1,
    "why": "The empty-capacity policy is explicit."
  }
];
  const modes={
  "trace": {
    "label": "Cache get / put / eviction",
    "fields": [
      "capacity",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Hits and eviction",
    "mode": "trace",
    "values": {
      "capacity": "2",
      "commands": "[[\"put\", 1, 10], [\"put\", 2, 20], [\"get\", 1], [\"put\", 3, 30], [\"get\", 2], [\"get\", 3], [\"put\", 4, 40], [\"get\", 1]]"
    }
  },
  {
    "label": "Update counts as use",
    "mode": "trace",
    "values": {
      "capacity": "2",
      "commands": "[[\"put\", 1, 2], [\"put\", 2, 4], [\"put\", 1, 9], [\"put\", 3, 7], [\"get\", 1], [\"get\", 2]]"
    }
  },
  {
    "label": "Zero capacity",
    "mode": "trace",
    "values": {
      "capacity": "0",
      "commands": "[[\"put\", 1, 10], [\"put\", 2, 20], [\"get\", 1], [\"put\", 3, 30], [\"get\", 2], [\"get\", 3], [\"put\", 4, 40], [\"get\", 1]]"
    }
  },
  {
    "label": "Stored negative-one value",
    "mode": "trace",
    "values": {
      "capacity": "2",
      "commands": "[[\"put\", 1, -1], [\"get\", 1], [\"get\", 2]]"
    }
  },
  {
    "label": "No commands",
    "mode": "trace",
    "values": {
      "capacity": "2",
      "commands": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('capacity',t=>K.integer(t,0,6)),read('commands',P.json)];}
  window.LRULesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"run_lru"};
  function boot(){K.mount({id:"lru",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('capacity',t=>K.integer(t,0,6)),read('commands',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
