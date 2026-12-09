/* Skip list: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def run_skip_list(commands, max_level=4):",
    "    # Unique integer keys. Explicit heights make towers reproducible, not random.",
    "    class Node:",
    "        def __init__(self, key, height):",
    "            self.key, self.next = key, [None] * height",
    "    head, answers, probes = Node(None, max_level), [], 0",
    "    for command in commands:",
    "        op, key = command[:2]",
    "        update, node = [head] * max_level, head",
    "        for level in range(max_level - 1, -1, -1):",
    "            while node.next[level] is not None:",
    "                probes += 1",
    "                if node.next[level].key >= key:",
    "                    break",
    "                node = node.next[level]  # horizontal search step",
    "            update[level] = node",
    "        node = update[0].next[0]",
    "        found = node is not None and node.key == key",
    "        if op == \"search\":",
    "            answers.append(found)",
    "        elif op == \"put\" and not found:",
    "            height = command[2]",
    "            assert 1 <= height <= max_level",
    "            fresh = Node(key, height)",
    "            for level in range(height):",
    "                fresh.next[level] = update[level].next[level]",
    "                update[level].next[level] = fresh",
    "        elif op == \"delete\" and found:",
    "            for level in range(len(node.next)):",
    "                update[level].next[level] = node.next[level]",
    "    levels = []",
    "    for level in range(max_level - 1, -1, -1):",
    "        row, node = [], head.next[level]",
    "        while node is not None:",
    "            row.append(node.key)",
    "            node = node.next[level]",
    "        levels.append(row)",
    "    return {\"levels\": levels, \"answers\": answers, \"probes\": probes}"
  ]
};
  function validate(a){if(!Array.isArray(a)||a.length>20||a.some(c=>!Array.isArray(c)||!['put','search','delete'].includes(c[0])||c.length!==(c[0]==='put'?3:2)||!Number.isInteger(c[1])||c[1]< -99||c[1]>99||c[0]==='put'&&(!Number.isInteger(c[2])||c[2]<1||c[2]>4)))throw new Error('Use put/search/delete commands with integer keys -99..99 and put heights 1..4.');}

function record(mode,commands){validate(commands);const max_level=4,head={key:null,next:Array(max_level).fill(null)},answers=[],r=P.recorder(codes,mode);let probes=0;
 function rows(){const all=[];for(let level=max_level-1;level>=0;level--){const row=[];for(let node=head.next[level];node;node=node.next[level])row.push(node.key);all.push(row);}return all;}
 const state=(current=null,level=-1)=>({lanes:rows().map((row,i)=>P.lane(`Level ${max_level-1-i} · actual forward-link chain`,row,current===null?[]:row.map((v,j)=>v===current?j:-1).filter(j=>j>=0))).concat([P.lane('Search results',answers)]),variables:`current key=${current===null?'head':current}; level=${level}`,metrics:{'Forward-key probes':probes}});
 r.emit('head, answers, probes = Node(None, max_level), [], 0','Every level starts at the same sentinel, without data keys.',state());for(const command of commands){const[op,key]=command,update=Array(max_level).fill(head);let node=head;for(let level=max_level-1;level>=0;level--){while(node.next[level]){probes++;r.emit('probes += 1',`At level ${level}, compare forward key ${node.next[level].key} with ${key}.`,state(node.next[level].key,level));if(node.next[level].key>=key)break;node=node.next[level];r.emit('node = node.next[level]  # horizontal search step','Move right while the key stays below the target.',state(node.key,level));}update[level]=node;r.emit('update[level] = node','Remember this level predecessor before descending.',state(node.key,level));}node=update[0].next[0];const found=!!node&&node.key===key;if(op==='search'){answers.push(found);r.emit('answers.append(found)',`Search ${key}: ${found?'present':'absent'}.`,state(node?.key??null,0));}else if(op==='put'&&!found){const height=command[2],fresh={key,next:Array(height).fill(null)};for(let level=0;level<height;level++){fresh.next[level]=update[level].next[level];update[level].next[level]=fresh;r.emit('update[level].next[level] = fresh',`Splice key ${key} into level ${level}; its height is explicit.`,state(key,level));}}else if(op==='delete'&&found){for(let level=0;level<node.next.length;level++){update[level].next[level]=node.next[level];r.emit('update[level].next[level] = node.next[level]',`Unlink key ${key} at level ${level}.`,state(key,level));}}}
 const result={levels:rows(),answers,probes};r.emit('return {"levels": levels, "answers": answers, "probes": probes}','Every upper chain is an ordered subsequence of level zero.',{...state(),finished:true,result});return r.steps;
}
  const solutions=[
  {
    "fn": "binary_find",
    "title": "Binary Search",
    "difficulty": "Easy",
    "slug": "binary-search",
    "problem": "In a sorted nondecreasing integer list, return any index holding target or -1. Duplicates are allowed by this extension; input remains unchanged.",
    "brute": "Scan until the first equal value is found.",
    "bruteCode": "def binary_find(nums, target):\n    # Scan until the first equal value is found.\n    for index, value in enumerate(nums):\n        if value == target:\n            return index\n    return -1",
    "bruteCost": "O(n) worst-case time, O(1) auxiliary space, scalar output.",
    "optimal": "Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.",
    "optimalCode": "def binary_find(nums, target):\n    # Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary state, integer output; sorted random-access input is a precondition, not an uncounted sorting step.",
    "hints": [
      "What can be excluded after comparing the midpoint?",
      "An inclusive interval becomes empty when lo > hi."
    ],
    "trace": [
      [
        "[1,3,5,7,9], target 7",
        "mid 2 gives 5; keep indices 3..4",
        "lo=3"
      ],
      [
        "Next mid 3",
        "Value 7 matches",
        "Return 3"
      ]
    ],
    "edges": "Empty, one value, absent target, endpoints, duplicates; any matching index is valid.",
    "follow": "For first/last occurrence, continue toward a boundary instead of returning immediately."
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
    "fn": "calendar_bookings",
    "title": "My Calendar I",
    "difficulty": "Medium",
    "slug": "my-calendar-i",
    "problem": "Process half-open bookings [start,end) with start<end. Accept only if no accepted interval overlaps; return one Boolean per request. Touching endpoints are allowed; preserve requests.",
    "brute": "Scan every accepted interval to check overlap for each new request.",
    "bruteCode": "def calendar_bookings(requests):\n    # Half-open intervals overlap exactly when both strict inequalities hold.\n    booked, answer = [], []\n    for start, end in requests:\n        okay = all(end <= left or right <= start for left, right in booked)\n        answer.append(okay)\n        if okay:\n            booked.append((start, end))\n    return answer",
    "bruteCost": "O(q²) worst-case time for q requests, O(q) accepted intervals plus O(q) output.",
    "optimal": "Keep accepted starts in sorted order. Only the immediate predecessor and successor can overlap a proposed interval; bisect reduces decision comparisons, while Python list insertion still shifts references.",
    "optimalCode": "from bisect import bisect_left\n\ndef calendar_bookings(requests):\n    # This standard-library list is not a Red-Black tree: movement remains linear per insertion.\n    booked, starts, answer = [], [], []\n    for start, end in requests:\n        index = bisect_left(starts, start)\n        okay = ((index == 0 or booked[index - 1][1] <= start)\n                and (index == len(booked) or end <= booked[index][0]))\n        answer.append(okay)\n        if okay:\n            starts.insert(index, start)\n            booked.insert(index, (start, end))\n    return answer",
    "optimalCost": "O(q log(q+1)) overlap-decision comparisons but O(q²) worst-case total movement, O(q) auxiliary accepted intervals plus O(q) output. A balanced ordered-map implementation can make each predecessor/successor update O(log q).",
    "hints": [
      "Sorted, nonoverlapping intervals leave only two possible conflicts.",
      "Binary search does not turn a Python list into a logarithmic-update tree."
    ],
    "trace": [
      [
        "[10,20), [15,25), [20,30)",
        "First accepted; second conflicts with predecessor",
        "[True,False]"
      ],
      [
        "Third starts at the previous end",
        "Half-open touching is allowed",
        "[True,False,True]"
      ]
    ],
    "edges": "Empty requests, same start, containment, disjoint inserts at either end, touching endpoints. Every request must have start<end.",
    "follow": "To implement the stronger tree bound, store intervals by start and query actual predecessor/successor nodes."
  },
  {
    "title": "Longest Consecutive Sequence",
    "difficulty": "Medium",
    "slug": "longest-consecutive-sequence",
    "problem": "Return the length of the longest run of consecutive integer values in an unsorted list, ignoring duplicates. The run need not be contiguous in the input; empty input returns 0.",
    "hints": [
      "After sorting, duplicates must not reset the run.",
      "In a set, start a forward walk only when value-1 is absent."
    ],
    "brute": "Sort a copy, skip equal neighbors, and extend or reset a running length depending on whether the next distinct value is exactly one larger.",
    "bruteCode": "def longest_consecutive(nums):\n    ordered = sorted(nums)\n    if not ordered:\n        return 0\n    best = run = 1\n    for i in range(1, len(ordered)):\n        if ordered[i] == ordered[i - 1]:\n            continue\n        run = run + 1 if ordered[i] == ordered[i - 1] + 1 else 1\n        best = max(best, run)\n    return best",
    "bruteCost": "O(n log n) worst-case time for sorting, O(n) auxiliary copied storage, and one integer output. The scan itself is linear and preserves nums.",
    "optimal": "Build a set of unique values. Only a run’s smallest value has no predecessor, so only it walks the run; other values skip the inner walk.",
    "optimalCode": "def longest_consecutive(nums):\n    unique = set(nums)\n    best = 0\n    for value in unique:\n        if value - 1 not in unique:\n            end = value\n            while end in unique:\n                end += 1\n            best = max(best, end - value)\n    return best",
    "optimalCost": "Expected O(n) total time: every unique integer belongs to one forward run, despite the nested loop. O(n) auxiliary set storage and one integer output; worst-case hash degradation can make the total O(n²), with fixed-size arithmetic assumed.",
    "trace": [
      [
        "[100,4,200,1,3,2,2]",
        "Unique values; only 1 starts the 1..4 run",
        "Walk length 4"
      ],
      [
        "Values 2,3,4",
        "Each has a predecessor, so skip walking",
        "No repeated run traversal"
      ],
      [
        "100 and 200",
        "Each starts a one-value run",
        "Best remains 4"
      ]
    ],
    "edges": "Empty, all equal, negative-to-zero runs, isolated gaps, and duplicate run starts. Iterating the original duplicate-filled input could repeat the same start walk; iterate unique values.",
    "follow": "This is not a longest contiguous subarray problem. Explain the total number of membership checks rather than claiming that every nested loop is quadratic.",
    "fn": "longest_consecutive"
  },
  {
    "slug": "design-skiplist",
    "title": "Design Skiplist",
    "difficulty": "Hard",
    "fn": "Skiplist",
    "problem": "Implement search, add and erase for an ordered integer multiset. Duplicate values count separately; erase removes one occurrence and reports success.",
    "brute": "Use a sorted list with binary-search position and linear insertion/removal movement.",
    "bruteCode": "from bisect import bisect_left,insort\nclass Skiplist:\n    def __init__(self):self.data=[]\n    def search(self,target):\n        i=bisect_left(self.data,target);return i<len(self.data) and self.data[i]==target\n    def add(self,num):insort(self.data,num)\n    def erase(self,num):\n        i=bisect_left(self.data,num)\n        if i==len(self.data) or self.data[i]!=num:return False\n        self.data.pop(i);return True",
    "bruteCost": "O(log N) search, O(N) worst-case updates from movement, O(N) storage.",
    "optimal": "Use linked towers with geometric random promotion and multiplicities on duplicate keys. Dynamic sentinel levels avoid a fixed level cap.",
    "optimalCode": "import random\nclass Skiplist:\n    class Node:\n        def __init__(self,key,height):self.key,self.count,self.next=key,1,[None]*height\n    def __init__(self):\n        self.head=self.Node(None,1)\n        self.random=random.Random(0)  # Reproducible demonstration; expected bounds use the random-promotion model.\n    def predecessors(self,key):\n        update=[self.head]*len(self.head.next);node=self.head\n        for level in range(len(update)-1,-1,-1):\n            while node.next[level] and node.next[level].key<key:node=node.next[level]\n            update[level]=node\n        return update\n    def search(self,target):\n        node=self.predecessors(target)[0].next[0]\n        return node is not None and node.key==target\n    def add(self,num):\n        update=self.predecessors(num);node=update[0].next[0]\n        if node and node.key==num:node.count+=1;return\n        height=1\n        while self.random.random()<0.5:height+=1\n        while len(self.head.next)<height:self.head.next.append(None);update.append(self.head)\n        node=self.Node(num,height)\n        for level in range(height):node.next[level]=update[level].next[level];update[level].next[level]=node\n    def erase(self,num):\n        update=self.predecessors(num);node=update[0].next[0]\n        if node is None or node.key!=num:return False\n        if node.count>1:node.count-=1;return True\n        for level in range(len(node.next)):update[level].next[level]=node.next[level]\n        while len(self.head.next)>1 and self.head.next[-1] is None:self.head.next.pop()\n        return True",
    "optimalCost": "Expected O(log U) navigation/update and O(U) pointers under independent geometric heights for U distinct keys; O(U+H) worst-case navigation in a realized height-H layout, and duplicate counts have growing integer bits.",
    "hints": [
      "The bottom chain stores one node per distinct key.",
      "Duplicate multiplicity differs from the main lab’s unique-key set policy."
    ],
    "trace": [
      [
        "add1,add1,erase1",
        "Count2 becomes1",
        "search1 remains True"
      ],
      [
        "erase1 again",
        "Unlink tower",
        "search1 becomes False"
      ]
    ],
    "edges": "Duplicates, missing erase, deleting the tallest tower and an empty multiset.",
    "follow": "Discuss deterministic balanced trees or concurrent skip-list synchronization."
  }
];
  const practice=[
  [
    "Binary Search",
    "Easy",
    "binary-search",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Search Insert Position",
    "Easy",
    "search-insert-position",
    "Compare linked seek predecessors with array insertion boundaries"
  ],
  [
    "Contains Duplicate II",
    "Easy",
    "contains-duplicate-ii",
    "A bounded temporal set has different ordering needs"
  ],
  [
    "My Calendar I",
    "Medium",
    "my-calendar-i",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest Consecutive Sequence",
    "Medium",
    "longest-consecutive-sequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "My Calendar II",
    "Medium",
    "my-calendar-ii",
    "Overlap counts require richer interval state"
  ],
  [
    "Design Skiplist",
    "Hard",
    "design-skiplist",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Contains Duplicate III",
    "Hard",
    "contains-duplicate-iii",
    "Ordered-window neighbors or buckets solve a distance condition"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Ranks require subtree/count metadata beyond ordinary towers"
  ]
];
  const quiz=[
  {
    "question": "If every tower has height1, what happens?",
    "options": [
      "Search can scan linearly",
      "Search stays guaranteed logarithmic",
      "Keys disappear"
    ],
    "correct": 0,
    "why": "There are no useful express links."
  },
  {
    "question": "Why save update[level]?",
    "options": [
      "It stores a sorted copy",
      "It identifies each rewiring predecessor",
      "It sets random heights"
    ],
    "correct": 1,
    "why": "Insertion and deletion need the predecessor at every affected level."
  },
  {
    "question": "Can an upper chain contain a key absent at level0?",
    "options": [
      "Yes",
      "Only a maximum key",
      "No"
    ],
    "correct": 2,
    "why": "Upper levels reference the same bottom-chain nodes."
  },
  {
    "question": "Does duplicate put change this lab tower?",
    "options": [
      "No",
      "It doubles the key",
      "It always raises height"
    ],
    "correct": 0,
    "why": "The lab models an ordered set with stable existing heights."
  },
  {
    "question": "What justifies expected log N navigation?",
    "options": [
      "Any manually chosen heights",
      "Independent geometric promotions",
      "A linked list alone"
    ],
    "correct": 1,
    "why": "The probability model is part of the complexity claim."
  }
];
  const modes={
  "trace": {
    "label": "Ordered towers · explicit insertion heights",
    "fields": [
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Search, insert and unlink towers",
    "mode": "trace",
    "values": {
      "commands": "[[\"put\", 5, 1], [\"put\", 2, 3], [\"put\", 8, 2], [\"put\", 6, 4], [\"search\", 5], [\"delete\", 2], [\"search\", 2]]"
    }
  },
  {
    "label": "Duplicate put does not grow tower",
    "mode": "trace",
    "values": {
      "commands": "[[\"put\", 2, 1], [\"put\", 2, 4], [\"search\", 2]]"
    }
  },
  {
    "label": "All height one",
    "mode": "trace",
    "values": {
      "commands": "[[\"put\", 1, 1], [\"put\", 2, 1], [\"put\", 3, 1], [\"search\", 4]]"
    }
  },
  {
    "label": "Empty skip list",
    "mode": "trace",
    "values": {
      "commands": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('commands',P.json)];}
  window.SkipListLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"run_skip_list"};
  function boot(){K.mount({id:"skip-list",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('commands',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
