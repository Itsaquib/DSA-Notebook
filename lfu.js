/* LFU cache: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "from collections import OrderedDict",
    "",
    "def run_lfu(capacity, commands):",
    "    # Lowest frequency evicted; least recently used breaks frequency ties.",
    "    items, buckets, minimum, answers = {}, {}, 0, []",
    "    def touch(key):",
    "        nonlocal minimum",
    "        value, frequency = items[key]",
    "        del buckets[frequency][key]",
    "        if not buckets[frequency]:",
    "            del buckets[frequency]",
    "            if minimum == frequency:",
    "                minimum += 1",
    "        frequency += 1",
    "        items[key] = (value, frequency)",
    "        buckets.setdefault(frequency, OrderedDict())[key] = None",
    "    for command in commands:",
    "        op, key = command[:2]",
    "        if op == \"get\":",
    "            if key not in items:",
    "                answers.append(-1)",
    "            else:",
    "                answers.append(items[key][0])",
    "                touch(key)",
    "        elif capacity:",
    "            if key in items:",
    "                items[key] = (command[2], items[key][1])",
    "                touch(key)",
    "            else:",
    "                if len(items) == capacity:",
    "                    victim, _ = buckets[minimum].popitem(last=False)",
    "                    del items[victim]",
    "                    if not buckets[minimum]:",
    "                        del buckets[minimum]",
    "                items[key] = (command[2], 1)",
    "                buckets.setdefault(1, OrderedDict())[key] = None",
    "                minimum = 1",
    "    groups = [[frequency, list(buckets[frequency])] for frequency in sorted(buckets)]",
    "    return {\"answers\": answers, \"items\": [[key, *items[key]] for key in sorted(items)],",
    "            \"buckets\": groups, \"minimum\": minimum if items else 0}"
  ]
};
  function validate(c,a){P.whole(c,0,6);F.field('commands',()=>F.cacheCommands(a));}

function record(mode,capacity,commands){validate(capacity,commands);const items=new Map(),buckets=new Map(),answers=[],r=P.recorder(codes,mode);let minimum=0;
 const bucket=f=>{if(!buckets.has(f))buckets.set(f,new F.Chain());return buckets.get(f);};
 const state=()=>({lanes:[P.lane('Live entries · key,value,frequency',[...items].sort((a,b)=>a[0]-b[0]).map(([k,v])=>[k,v.value,v.frequency])),...([...buckets].sort((a,b)=>a[0]-b[0]).map(([f,b])=>P.lane(`Frequency ${f} · oldest to newest`,b.keys()))),P.lane('get results',answers)],variables:`minimum frequency=${items.size?minimum:0}; capacity=${capacity}`});
 function touch(key){const node=items.get(key),f=node.frequency,b=buckets.get(f);b.erase(key);if(!b.size){buckets.delete(f);if(minimum===f)minimum++;}node.frequency++;bucket(node.frequency).append(key,null);r.emit('items[key] = (value, frequency)','A use raises frequency and makes the key newest in its new bucket.',state());}
 r.emit('items, buckets, minimum, answers = {}, {}, 0, []','Keep a key map, a recency chain per live frequency and the minimum.',state());for(const[op,key,value]of commands){if(op==='get'){if(!items.has(key)){answers.push(-1);r.emit('answers.append(-1)',`get(${key}) misses; missing keys gain no frequency.`,state());}else{answers.push(items.get(key).value);r.emit('answers.append(items[key][0])',`get(${key}) succeeds.`,state());touch(key);}}else if(capacity){if(items.has(key)){items.get(key).value=value;touch(key);}else{if(items.size===capacity){const b=buckets.get(minimum),victim=b.oldest();b.erase(victim);items.delete(victim);if(!b.size)buckets.delete(minimum);r.emit('del items[victim]',`Evict key ${victim} from the oldest end of the least-frequency bucket.`,state());}items.set(key,{value,frequency:1});bucket(1).append(key,null);minimum=1;r.emit('minimum = 1',`Insert key ${key} at frequency one.`,state());}}}
 const result={answers,items:[...items].sort((a,b)=>a[0]-b[0]).map(([k,v])=>[k,v.value,v.frequency]),buckets:[...buckets].sort((a,b)=>a[0]-b[0]).map(([f,b])=>[f,b.keys()]),minimum:items.size?minimum:0};r.emit('return {"answers": answers, "items": [[key, *items[key]] for key in sorted(items)],','Return frequency metadata and each bucket in recency order.',{...state(),finished:true,result});return r.steps;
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
    "fn": "frequency_sort",
    "title": "Sort Array by Increasing Frequency",
    "difficulty": "Easy",
    "slug": "sort-array-by-increasing-frequency",
    "problem": "Return values sorted by increasing frequency, breaking ties by decreasing numeric value. Preserve input.",
    "brute": "Use a comparison sort whose key repeatedly counts each value in the original array.",
    "bruteCode": "def frequency_sort(values):\n    # Sorting caches each key, but n full frequency scans are still quadratic.\n    return sorted(values, key=lambda value: (values.count(value), -value))",
    "bruteCost": "O(n² + n log(n+1)) time, O(n) auxiliary sorting/key storage plus O(n) returned values.",
    "optimal": "Count once, order only distinct keys by (frequency,-value), then repeat each key its counted number of times.",
    "optimalCode": "from collections import Counter\n\ndef frequency_sort(values):\n    # Sorting u distinct categories avoids recomputing the same frequency.\n    counts = Counter(values)\n    answer = []\n    for value in sorted(counts, key=lambda value: (counts[value], -value)):\n        answer.extend([value] * counts[value])\n    return answer",
    "optimalCost": "Expected O(n + u log(u+1)) time, O(u) counts/sorting plus O(n) returned output and temporary output-sized repeated lists. Hash-operation assumptions apply.",
    "hints": [
      "Is the key the value or its frequency?",
      "When frequencies tie, larger values come first."
    ],
    "trace": [
      [
        "[1,1,2,2,2,3]",
        "Counts 3:1, 1:2, 2:3",
        "Order distinct keys 3,1,2"
      ],
      [
        "Repeat by counts",
        "Emit frequency categories",
        "[3,1,1,2,2,2]"
      ]
    ],
    "edges": "Empty, all equal, negative keys, equal-frequency ties; output contains all original occurrences.",
    "follow": "Frequency buckets can avoid sorting count magnitudes, but tie values within a bucket still need numeric ordering."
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
    "fn": "top_frequent",
    "title": "Top K Frequent Elements",
    "difficulty": "Medium",
    "slug": "top-k-frequent-elements",
    "problem": "Return k distinct values with greatest frequency, for 1<=k<=number of distinct values. This helper breaks frequency ties by first appearance and returns descending frequency order; preserve input.",
    "brute": "Build frequencies, then sort all distinct values by descending count. Python stable sorting preserves the dictionary first-appearance order on ties.",
    "bruteCode": "from collections import Counter\n\ndef top_frequent(values, k):\n    # Sort all u candidates even though only k need to survive.\n    counts = Counter(values)\n    if not 1 <= k <= len(counts):\n        raise ValueError(\"k out of range\")\n    return sorted(counts, key=lambda value: -counts[value])[:k]",
    "bruteCost": "Expected O(n + u log u) time, O(u) auxiliary counts/sorting plus O(k) output, assuming expected hash operations.",
    "optimal": "A frequency is in 1..n, so place values into frequency buckets in first-appearance order, then read buckets from high count to low count.",
    "optimalCode": "from collections import Counter\n\ndef top_frequent(values, k):\n    # Frequency buckets are a bounded counting structure, not hash collision buckets.\n    counts = Counter(values)\n    if not 1 <= k <= len(counts):\n        raise ValueError(\"k out of range\")\n    buckets = [[] for _ in range(len(values) + 1)]\n    for value, count in counts.items():\n        buckets[count].append(value)\n    answer = []\n    for count in range(len(values), 0, -1):\n        for value in buckets[count]:\n            answer.append(value)\n            if len(answer) == k:\n                return answer",
    "optimalCost": "Expected O(n+u) time, O(n+u) auxiliary buckets/counts plus O(k) output. Quickselect over frequency pairs is another expected-linear option with appropriate randomized pivots.",
    "hints": [
      "The frequency domain is bounded by the original length.",
      "What tie policy makes every valid result deterministic for teaching?"
    ],
    "trace": [
      [
        "[1,1,1,2,2,3], k=2",
        "Counts 1:3, 2:2, 3:1",
        "Visit buckets 3 then 2"
      ],
      [
        "Take only two candidates",
        "No need to order every value by comparison",
        "[1,2]"
      ]
    ],
    "edges": "k=1/u, all counts tied, negative values, invalid k. Tie order is the helper contract, stronger than the official any-order output.",
    "follow": "A size-k heap uses O(u+k) auxiliary storage when an O(n) bucket array is undesirable."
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
    "Sort Array by Increasing Frequency",
    "Easy",
    "sort-array-by-increasing-frequency",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Exact key membership is simpler than cache replacement"
  ],
  [
    "Isomorphic Strings",
    "Easy",
    "isomorphic-strings",
    "Preserve map consistency in both directions"
  ],
  [
    "LRU Cache",
    "Medium",
    "lru-cache",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Sort Characters By Frequency",
    "Medium",
    "sort-characters-by-frequency",
    "Static frequency ranking differs from live eviction"
  ],
  [
    "Design Circular Deque",
    "Medium",
    "design-circular-deque",
    "Efficient endpoints underlie ordered buckets"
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
    "Maintain adjacent count buckets under increments and decrements"
  ]
];
  const quiz=[
  {
    "question": "Which key leaves first?",
    "options": [
      "Lowest frequency, then oldest use",
      "Globally newest",
      "Largest key"
    ],
    "correct": 0,
    "why": "LFU has an explicit recency tie-break."
  },
  {
    "question": "Does updating a value count as use?",
    "options": [
      "No",
      "Yes",
      "Only if value changes"
    ],
    "correct": 1,
    "why": "The cache contract increments an existing key’s frequency on put."
  },
  {
    "question": "Why can minimum increase by one after a touch?",
    "options": [
      "All frequencies are contiguous",
      "A global scan was done",
      "The touched key enters that next bucket"
    ],
    "correct": 2,
    "why": "If the old minimum bucket empties, the moved key proves f+1 exists."
  },
  {
    "question": "Why delete empty buckets?",
    "options": [
      "Keep metadata proportional to capacity",
      "To reset every frequency",
      "To sort keys"
    ],
    "correct": 0,
    "why": "Otherwise a long command history could retain obsolete buckets."
  },
  {
    "question": "Does a miss increase a frequency?",
    "options": [
      "Always",
      "No",
      "Only at full capacity"
    ],
    "correct": 1,
    "why": "No stored key was used."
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
  window.LFULesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"run_lfu"};
  function boot(){K.mount({id:"lfu",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('capacity',t=>K.integer(t,0,6)),read('commands',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
