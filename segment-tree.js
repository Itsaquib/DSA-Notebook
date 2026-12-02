(() => {
  'use strict';const K=window.DSALesson;
  function parseCommands(text){const raw=String(text).trim();if(raw==='[]')return[];if(!raw)throw new Error('Enter set index value; query left right, or [].');const c=raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean).map(s=>{const m=/^(set|query)\s+(-?\d+)\s+(-?\d+)$/.exec(s);if(!m)throw new Error('Use set index value or query left right with integer arguments.');return[m[1],Number(m[2]),Number(m[3])];});return c;}
  function validate(values,commands){K.validateNumbers(values,{limit:12});if(!Array.isArray(commands)||commands.length>16||commands.some(c=>!Array.isArray(c)||c.length!==3||!['set','query'].includes(c[0])||!Number.isInteger(c[1])||!Number.isInteger(c[2])||(c[0]==='set'?c[1]<0||c[1]>=values.length||c[2]<-99||c[2]>99:c[1]<0||c[1]>c[2]||c[2]>values.length))){const e=new Error('Use up to 16 commands: set index value (-99..99), or query 0 <= left <= right <= n; ranges are half-open.');e.field='commands';throw e;}}
  function record(mode,values,commands){if(!['sum','min'].includes(mode))throw new Error('Choose sum or minimum.');validate(values,commands);const nums=[...values],n=nums.length,identity=mode==='min'?Infinity:0;let size=1,combines=0,writes=0,current=null,selected=[],context='';while(size<n)size*=2;const tree=Array(2*size).fill(identity),steps=[],outputs=[];const combine=(a,b)=>{combines++;return mode==='min'?Math.min(a,b):a+b;};const clean=x=>x===Infinity?null:x;
    function view(finished){const nodes=[],edges=[];function add(p,l,r,depth){const x=50+(l+r)/2*82;nodes.push({id:'s'+p,text:tree[p]===Infinity?'∞':String(tree[p]),meta:`[${l},${r})${l>=n?' padded':''}`,x,y:40+depth*96,state:finished?'done':p===current?'changing':selected.includes(p)?'checking':''});if(p<size){edges.push({from:'s'+p,to:'s'+(2*p)},{from:'s'+p,to:'s'+(2*p+1)});const m=(l+r)/2;add(2*p,l,m,depth+1);add(2*p+1,m,r,depth+1);}}add(1,0,size,0);return{title:'Stored aggregate tree · padded leaves use the identity; slot 0 is unused',nodes,edges,width:Math.max(280,size*82+100),height:Math.log2(size)*96+90};}
    function emit(line,caption,finished=false){const result={values:nums,tree:tree.map(clean),outputs,combines,writes,size};K.capture(steps,codes[mode],line,{array:nums,tree:tree.map(clean),outputs,combines,writes,size,selected,finished,result:finished?result:undefined,caption,variables:context,view:view(finished),metrics:{'Aggregate combines':combines,'Tree-cell writes (after allocation)':writes,'Padded leaf capacity':size},lanes:[{label:'Current values · caller input is preserved',values:nums},{label:'Command answers · None is an empty minimum or a set result',values:outputs.map(K.py),emptyMessage:'No command answered yet'}]});}
    emit('self.tree = [self.identity] * (2 * self.size)','Allocate identity-filled cells. Internal aggregates become valid as construction proceeds.');
    for(let i=0;i<n;i++){current=size+i;tree[current]=nums[i];writes++;emit('self.writes += 1  # initial leaf write','Copy an input value to its leaf.');}
    for(let p=size-1;p>0;p--){current=p;tree[p]=combine(tree[2*p],tree[2*p+1]);writes++;emit('self.writes += 1  # initial internal write','Combine children bottom-up; padding contributes the identity.');}
    for(const[op,a,b]of commands){selected=[];current=null;context=`${op} ${a} ${b}`;
      if(op==='set'){nums[a]=b;let p=size+a;tree[p]=b;writes++;current=p;emit('self.writes += 1  # changed leaf write','Assign a leaf, then repair only its ancestors.');p=Math.floor(p/2);while(p){tree[p]=combine(tree[2*p],tree[2*p+1]);writes++;current=p;emit('self.writes += 1  # repaired internal write','This ancestor stores the combination of its two children.');p=Math.floor(p/2);}outputs.push(null);current=null;emit('outputs.append(None)','Point assignment complete; all aggregates are restored.');}
      else{let l=a+size,r=b+size,left=identity,right=identity;while(l<r){if(l%2){left=combine(left,tree[l]);selected.push(l);emit('a = self.combine(a, self.tree[left])','Take the uncovered left boundary block.');l++;}if(r%2){r--;right=combine(tree[r],right);selected.push(r);emit('b = self.combine(self.tree[right], b)','Take the uncovered right boundary block.');}l=Math.floor(l/2);r=Math.floor(r/2);}const answer=clean(combine(left,right));outputs.push(answer);emit('outputs.append(tree.query(a, b))','Disjoint selected blocks cover exactly the half-open requested range.');}
    }current=null;emit('"outputs": outputs, "combines": tree.combines, "writes": tree.writes, "size": tree.size}','Run complete; final aggregates match current values.',true);return steps;
  }
  const codes={
  "sum": [
    "class SegmentTree:",
    "    def __init__(self, values, minimum=False):",
    "        self.values, self.minimum = list(values), minimum",
    "        self.n, self.size, self.combines, self.writes = len(values), 1, 0, 0",
    "        self.identity = float(\"inf\") if minimum else 0",
    "        while self.size < self.n:",
    "            self.size *= 2",
    "        self.tree = [self.identity] * (2 * self.size)",
    "        for i, value in enumerate(self.values):",
    "            self.tree[self.size + i] = value",
    "            self.writes += 1  # initial leaf write",
    "        for p in range(self.size - 1, 0, -1):",
    "            self.tree[p] = self.combine(self.tree[2*p], self.tree[2*p+1])  # build",
    "            self.writes += 1  # initial internal write",
    "",
    "    def combine(self, a, b):",
    "        self.combines += 1",
    "        return min(a, b) if self.minimum else a + b",
    "",
    "    def set(self, index, value):",
    "        if not 0 <= index < self.n:",
    "            raise IndexError(\"index outside values\")",
    "        self.values[index] = value",
    "        p = self.size + index",
    "        self.tree[p] = value",
    "        self.writes += 1  # changed leaf write",
    "        p //= 2",
    "        while p:",
    "            self.tree[p] = self.combine(self.tree[2*p], self.tree[2*p+1])  # repair",
    "            self.writes += 1  # repaired internal write",
    "            p //= 2",
    "",
    "    def query(self, left, right):",
    "        if not 0 <= left <= right <= self.n:",
    "            raise IndexError(\"use 0 <= left <= right <= n\")",
    "        a, b = self.identity, self.identity",
    "        left += self.size",
    "        right += self.size",
    "        while left < right:",
    "            if left % 2:",
    "                a = self.combine(a, self.tree[left])",
    "                left += 1",
    "            if right % 2:",
    "                right -= 1",
    "                b = self.combine(self.tree[right], b)",
    "            left //= 2",
    "            right //= 2",
    "        result = self.combine(a, b)",
    "        return None if result == float(\"inf\") else result",
    "",
    "def run_segment(values, commands, minimum=False):",
    "    tree, outputs = SegmentTree(values, minimum), []",
    "    for op, a, b in commands:",
    "        if op == \"set\":",
    "            tree.set(a, b)",
    "            outputs.append(None)",
    "        else:",
    "            outputs.append(tree.query(a, b))",
    "    return {\"values\": tree.values, \"tree\": [None if x == float(\"inf\") else x for x in tree.tree],",
    "            \"outputs\": outputs, \"combines\": tree.combines, \"writes\": tree.writes, \"size\": tree.size}"
  ],
  "min": [
    "class SegmentTree:",
    "    def __init__(self, values, minimum=False):",
    "        self.values, self.minimum = list(values), minimum",
    "        self.n, self.size, self.combines, self.writes = len(values), 1, 0, 0",
    "        self.identity = float(\"inf\") if minimum else 0",
    "        while self.size < self.n:",
    "            self.size *= 2",
    "        self.tree = [self.identity] * (2 * self.size)",
    "        for i, value in enumerate(self.values):",
    "            self.tree[self.size + i] = value",
    "            self.writes += 1  # initial leaf write",
    "        for p in range(self.size - 1, 0, -1):",
    "            self.tree[p] = self.combine(self.tree[2*p], self.tree[2*p+1])  # build",
    "            self.writes += 1  # initial internal write",
    "",
    "    def combine(self, a, b):",
    "        self.combines += 1",
    "        return min(a, b) if self.minimum else a + b",
    "",
    "    def set(self, index, value):",
    "        if not 0 <= index < self.n:",
    "            raise IndexError(\"index outside values\")",
    "        self.values[index] = value",
    "        p = self.size + index",
    "        self.tree[p] = value",
    "        self.writes += 1  # changed leaf write",
    "        p //= 2",
    "        while p:",
    "            self.tree[p] = self.combine(self.tree[2*p], self.tree[2*p+1])  # repair",
    "            self.writes += 1  # repaired internal write",
    "            p //= 2",
    "",
    "    def query(self, left, right):",
    "        if not 0 <= left <= right <= self.n:",
    "            raise IndexError(\"use 0 <= left <= right <= n\")",
    "        a, b = self.identity, self.identity",
    "        left += self.size",
    "        right += self.size",
    "        while left < right:",
    "            if left % 2:",
    "                a = self.combine(a, self.tree[left])",
    "                left += 1",
    "            if right % 2:",
    "                right -= 1",
    "                b = self.combine(self.tree[right], b)",
    "            left //= 2",
    "            right //= 2",
    "        result = self.combine(a, b)",
    "        return None if result == float(\"inf\") else result",
    "",
    "def run_segment(values, commands, minimum=True):",
    "    tree, outputs = SegmentTree(values, minimum), []",
    "    for op, a, b in commands:",
    "        if op == \"set\":",
    "            tree.set(a, b)",
    "            outputs.append(None)",
    "        else:",
    "            outputs.append(tree.query(a, b))",
    "    return {\"values\": tree.values, \"tree\": [None if x == float(\"inf\") else x for x in tree.tree],",
    "            \"outputs\": outputs, \"combines\": tree.combines, \"writes\": tree.writes, \"size\": tree.size}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "fn": "immutable_sums",
    "title": "Range Sum Query - Immutable",
    "difficulty": "Easy",
    "slug": "range-sum-query-immutable",
    "problem": "Answer inclusive index queries [left,right] on an unchanged integer array; return a list of sums.",
    "brute": "Resum each requested slice.",
    "bruteCode": "def immutable_sums(nums, queries):\n    return [sum(nums[left:right+1]) for left,right in queries]",
    "bruteCost": "O(qn) worst-case time; O(n) temporary slice and O(q) answers.",
    "optimal": "Build a prefix array once; subtract prefix[left] from prefix[right+1]. Static queries need no update tree.",
    "optimalCode": "def immutable_sums(nums, queries):\n    prefix = [0]\n    for value in nums:\n        prefix.append(prefix[-1] + value)\n    return [prefix[right+1] - prefix[left] for left,right in queries]",
    "optimalCost": "O(n+q) time, O(n) prefix storage plus O(q) answers. Prefix array length n+1 includes the empty prefix.",
    "hints": [
      "Resum each requested slice.",
      "Build a prefix array once; subtract prefix[left] from prefix[right+1]. Static queries need no update tree."
    ],
    "trace": [
      [
        "[-2,0,3,-5,2,-1], query [0,2]",
        "prefix[3]-prefix[0]",
        "1"
      ],
      [
        "query [2,5]",
        "prefix[6]-prefix[2]",
        "-1"
      ]
    ],
    "edges": "Inclusive external bounds differ from the half-open main lab; negative numbers and single-element queries work.",
    "follow": "Point updates invalidate a suffix of prefix sums; a segment or Fenwick tree handles them efficiently."
  },
  {
    "fn": "pivot_index",
    "title": "Find Pivot Index",
    "difficulty": "Easy",
    "slug": "find-pivot-index",
    "problem": "Return the leftmost position whose strictly-left sum equals its strictly-right sum, or -1.",
    "brute": "Sum both slices independently for every candidate.",
    "bruteCode": "def pivot_index(nums):\n    for i in range(len(nums)):\n        if sum(nums[:i]) == sum(nums[i+1:]):\n            return i\n    return -1",
    "bruteCost": "O(n²) time and O(n) temporary slicing storage.",
    "optimal": "Keep total and running left sum; right equals total-left-current.",
    "optimalCode": "def pivot_index(nums):\n    total, left = sum(nums), 0\n    for i,value in enumerate(nums):\n        if left == total - left - value:\n            return i\n        left += value\n    return -1",
    "optimalCost": "O(n) time and O(1) auxiliary state; input preserved.",
    "hints": [
      "Sum both slices independently for every candidate.",
      "Keep total and running left sum; right equals total-left-current."
    ],
    "trace": [
      [
        "[1,7,3,6,5,6]",
        "At index 3, left=11 and right=11",
        "return 3"
      ],
      [
        "[2,1,-1]",
        "Empty left sum equals 0",
        "return 0"
      ]
    ],
    "edges": "Empty list, negatives, one value, multiple pivots; return the first.",
    "follow": "An update/query workload justifies range structures; a one-pass static task usually does not."
  },
  {
    "fn": "mutable_sums",
    "title": "Range Sum Query - Mutable",
    "difficulty": "Medium",
    "slug": "range-sum-query-mutable",
    "problem": "Process (set,index,value) and (sum,left,right) requests; sums use inclusive bounds and updates assign values. Return only query sums and preserve the input.",
    "brute": "Copy the array and scan each requested range.",
    "bruteCode": "def mutable_sums(nums, commands):\n    values, answer = list(nums), []\n    for op,a,b in commands:\n        if op == \"set\":\n            values[a] = b\n        else:\n            answer.append(sum(values[a:b+1]))\n    return answer",
    "bruteCost": "O(n+qn) worst-case time, O(n) copy plus O(q) answers; slices may add O(n) peak temporary storage.",
    "optimal": "Use a padded iterative sum tree; repair ancestors after an assignment and consume disjoint query blocks.",
    "optimalCode": "def mutable_sums(nums, commands):\n    size = 1\n    while size < len(nums):\n        size *= 2\n    tree = [0] * (2*size)\n    tree[size:size+len(nums)] = nums\n    for p in range(size-1,0,-1):\n        tree[p] = tree[2*p] + tree[2*p+1]\n    answer = []\n    for op,a,b in commands:\n        if op == \"set\":\n            p = size+a\n            tree[p] = b\n            p //= 2\n            while p:\n                tree[p] = tree[2*p] + tree[2*p+1]\n                p //= 2\n        else:\n            left,right,total = size+a,size+b+1,0\n            while left < right:\n                if left % 2:\n                    total += tree[left]\n                    left += 1\n                if right % 2:\n                    right -= 1\n                    total += tree[right]\n                left //= 2\n                right //= 2\n            answer.append(total)\n    return answer",
    "optimalCost": "O(n+q log(n+1)) time and O(n) tree storage plus query output. Nonempty valid query/update indices are required.",
    "hints": [
      "Copy the array and scan each requested range.",
      "Use a padded iterative sum tree; repair ancestors after an assignment and consume disjoint query blocks."
    ],
    "trace": [
      [
        "[1,3,5], sum 0 2",
        "Disjoint blocks cover all three leaves",
        "9"
      ],
      [
        "set 1 2; sum 0 2",
        "Repair only index 1 ancestors",
        "8"
      ]
    ],
    "edges": "One element, negatives, repeated assignments, non-power-of-two lengths; convert inclusive right to right+1.",
    "follow": "Lazy propagation is needed for efficient range updates; a point-update tree does not provide them automatically."
  },
  {
    "fn": "flight_bookings",
    "title": "Corporate Flight Bookings",
    "difficulty": "Medium",
    "slug": "corporate-flight-bookings",
    "problem": "For flights 1..n, each [first,last,seats] adds seats to every inclusive flight in its interval. Return totals per flight.",
    "brute": "Visit every covered flight for each booking.",
    "bruteCode": "def flight_bookings(bookings, n):\n    answer = [0] * n\n    for first,last,seats in bookings:\n        for i in range(first-1,last):\n            answer[i] += seats\n    return answer",
    "bruteCost": "O(n+qn) worst-case time and O(n) returned output.",
    "optimal": "All updates precede the final read, so mark two difference boundaries and take one prefix pass.",
    "optimalCode": "def flight_bookings(bookings, n):\n    diff = [0] * (n+1)\n    for first,last,seats in bookings:\n        diff[first-1] += seats\n        diff[last] -= seats\n    answer, current = [], 0\n    for i in range(n):\n        current += diff[i]\n        answer.append(current)\n    return answer",
    "optimalCost": "O(n+q) time, O(n) difference storage plus O(n) returned output. Offline updates make a tree unnecessary.",
    "hints": [
      "Visit every covered flight for each booking.",
      "All updates precede the final read, so mark two difference boundaries and take one prefix pass."
    ],
    "trace": [
      [
        "n=3; [1,2,10], [2,3,5]",
        "diff boundaries: [10,5,-10,-5]",
        "prefix [10,15,5]"
      ],
      [
        "Last boundary is n",
        "Extra diff cell is a sentinel",
        "No out-of-bounds write"
      ]
    ],
    "edges": "Bookings touching first/last flight, overlaps, no bookings, single-flight interval; input preserved.",
    "follow": "Interleaved range updates and range queries require more machinery, such as a lazy segment tree or two Fenwick trees."
  },
  {
    "fn": "smaller_after",
    "title": "Count of Smaller Numbers After Self",
    "difficulty": "Hard",
    "slug": "count-of-smaller-numbers-after-self",
    "problem": "For every position, count strictly smaller values to its right. Equal values do not count.",
    "brute": "Compare each value with every later value.",
    "bruteCode": "def smaller_after(nums):\n    return [sum(other < value for other in nums[i+1:]) for i,value in enumerate(nums)]",
    "bruteCost": "O(n²) time, O(n) temporary suffix/output storage.",
    "optimal": "Compress sorted distinct keys into ranks. Scan right to left with a segment frequency tree and query ranks strictly below the current rank.",
    "optimalCode": "def smaller_after(nums):\n    ranks = {value:i for i,value in enumerate(sorted(set(nums)))}\n    size = 1\n    while size < len(ranks):\n        size *= 2\n    tree, answer = [0] * (2*size), []\n    for value in reversed(nums):\n        rank = ranks[value]\n        left,right,total = size,size+rank,0\n        while left < right:\n            if left % 2:\n                total += tree[left]\n                left += 1\n            if right % 2:\n                right -= 1\n                total += tree[right]\n            left //= 2\n            right //= 2\n        answer.append(total)\n        p = size+rank\n        tree[p] += 1\n        p //= 2\n        while p:\n            tree[p] = tree[2*p] + tree[2*p+1]\n            p //= 2\n    return answer[::-1]",
    "optimalCost": "O(n log(n+1)) time including sorting/compression; O(n) rank/tree/answer storage. Dictionary rank lookup is expected O(1).",
    "hints": [
      "Compare each value with every later value.",
      "Compress sorted distinct keys into ranks. Scan right to left with a segment frequency tree and query ranks strictly below the current rank."
    ],
    "trace": [
      [
        "[5,2,6,1], scan 1 then 6",
        "Known suffix frequencies contain one smaller value",
        "suffix counts 0,1"
      ],
      [
        "Then 2 and 5",
        "Exclude equal ranks; query only [0,rank)",
        "answer [2,1,1,0]"
      ]
    ],
    "edges": "Empty input, all equal, negatives, repeated ranks; update after querying so the current item never counts itself.",
    "follow": "A balanced tree needs subtree populations to answer ranks; height balance alone is insufficient."
  }
];
  const practice=[
  [
    "Range Sum Query - Immutable",
    "Easy",
    "range-sum-query-immutable",
    "Explain the invariant and state the input contract"
  ],
  [
    "Find Pivot Index",
    "Easy",
    "find-pivot-index",
    "Explain the invariant and state the input contract"
  ],
  [
    "Running Sum of 1d Array",
    "Easy",
    "running-sum-of-1d-array",
    "Static prefix accumulation"
  ],
  [
    "Range Sum Query - Mutable",
    "Medium",
    "range-sum-query-mutable",
    "Explain the invariant and state the input contract"
  ],
  [
    "Corporate Flight Bookings",
    "Medium",
    "corporate-flight-bookings",
    "Explain the invariant and state the input contract"
  ],
  [
    "Range Sum Query 2D - Immutable",
    "Medium",
    "range-sum-query-2d-immutable",
    "Four prefix corners"
  ],
  [
    "Car Pooling",
    "Medium",
    "car-pooling",
    "Offline difference events"
  ],
  [
    "Range Sum of Sorted Subarray Sums",
    "Medium",
    "range-sum-of-sorted-subarray-sums",
    "Choose a model from input constraints"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Explain the invariant and state the input contract"
  ],
  [
    "Reverse Pairs",
    "Hard",
    "reverse-pairs",
    "Strict frequency threshold"
  ]
];
  const quiz=[
  {
    "question": "What does query 2 2 contain?",
    "options": [
      "Only index2",
      "Indices2 and3",
      "No values"
    ],
    "correct": 2,
    "why": "Half-open equal bounds describe an empty range."
  },
  {
    "question": "Correct minimum padding identity?",
    "options": [
      "The first input value",
      "Positive infinity",
      "Zero"
    ],
    "correct": 1,
    "why": "Infinity never lowers a real minimum."
  },
  {
    "question": "Which aggregates change after one point assignment?",
    "options": [
      "The leaf and its ancestors",
      "Every tree cell",
      "Only the root"
    ],
    "correct": 0,
    "why": "Other ranges are disjoint from that leaf."
  },
  {
    "question": "Construction time with power-of-two padding?",
    "options": [
      "O(n²)",
      "O(log n)",
      "O(n+1)"
    ],
    "correct": 2,
    "why": "The padded capacity stays below twice nonzero n, and each internal slot is built once."
  },
  {
    "question": "What property lets blocks regroup?",
    "options": [
      "Distinct input values",
      "Associativity",
      "Sorted input"
    ],
    "correct": 1,
    "why": "Sum and minimum are associative, so tree grouping preserves the aggregate."
  }
];
  const modes={
  "sum": {
    "label": "Range sum · identity 0",
    "fields": [
      "nums",
      "commands"
    ]
  },
  "min": {
    "label": "Range minimum · identity +∞",
    "fields": [
      "nums",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Sum after assignment",
    "mode": "sum",
    "values": {
      "nums": "2,1,5",
      "commands": "query 0 3; set 1 7; query 0 3"
    }
  },
  {
    "label": "Minimum and padding",
    "mode": "min",
    "values": {
      "nums": "4,2,7",
      "commands": "query 0 3; set 1 8; query 0 3; query 1 1"
    }
  },
  {
    "label": "Empty range",
    "mode": "sum",
    "values": {
      "nums": "[]",
      "commands": "query 0 0"
    }
  }
];
  const parseNumbers=text=>K.numbers(text,{limit:12});
  window.SegmentTreeLesson={codes,record,solutions,practice,quiz,modes,samples,parseNumbers,parseCommands,validate};
  function boot(){K.mount({id:"segment-tree",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
