(() => {
  'use strict';const K=window.DSALesson;
  function parseCommands(text){const raw=String(text).trim();if(raw==='[]')return[];if(!raw)throw new Error('Enter add/set/range/prefix commands, or [].');return raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean).map(s=>{const parts=s.split(/\s+/),op=parts.shift();if(!['add','set','range','prefix'].includes(op)||parts.length!==(op==='prefix'?1:2)||parts.some(x=>! /^-?\d+$/.test(x)))throw new Error('Use add index delta; set index value; prefix right; range left right.');return[op,...parts.map(Number)];});}
  function validate(values,commands){K.validateNumbers(values,{limit:12});const n=values.length;if(!Array.isArray(commands)||commands.length>16||commands.some(c=>!Array.isArray(c)||!['add','set','range','prefix'].includes(c[0])||c.length!==(c[0]==='prefix'?2:3)||c.slice(1).some(x=>!Number.isInteger(x))||(c[0]==='prefix'?c[1]<0||c[1]>n:c[0]==='range'?c[1]<0||c[1]>c[2]||c[2]>n:c[1]<0||c[1]>=n||c[2]<-99||c[2]>99))){const e=new Error('Use up to 16 commands; indices are 0..n-1, bounds 0..n, left <= right, and updates -99..99.');e.field='commands';throw e;}}
  function record(mode,values,commands){if(mode!=='sum')throw new Error('Choose Fenwick sums.');validate(values,commands);const nums=[...values],n=nums.length,bit=[0,...values],steps=[],outputs=[];let reads=0,writes=n,current=null,context='linear construction',checking=false;
    function view(finished){const nodes=[],edges=[];for(let i=1;i<=n;i++){const low=i&-i,parent=i+low;nodes.push({id:'b'+i,text:String(bit[i]),meta:`[${i-low},${i}) · lowbit ${low}`,x:55+(i-1)*104,y:45+(3-Math.log2(low))*96,state:finished?'done':i===current?(checking?'checking':'changing'):''});if(parent<=n)edges.push({from:'b'+i,to:'b'+parent,directed:true,dashed:true});}return{title:'One-based bit cells · dashed arrows are update jumps i + lowbit(i)',nodes,edges,width:Math.max(280,n*104+10),height:n?390:110};}
    function emit(line,caption,finished=false){const result={values:nums,bit,outputs,reads,writes};K.capture(steps,codes[mode],line,{array:nums,bit,outputs,reads,writes,finished,result:finished?result:undefined,caption,variables:context,view:view(finished),metrics:{'Prefix block reads':reads,'Bit-cell writes (copy plus additions)':writes},lanes:[{label:'Current zero-based values · input copy',values:nums},{label:'bit[1..n] · each cell stores [i-lowbit(i), i)',values:bit.slice(1),labels:bit.slice(1).map((_,i)=>'bit['+(i+1)+']'),changing:current&&!checking?[current-1]:[],checking:current&&checking?[current-1]:[]},{label:'Command answers · half-open sums; updates return None',values:outputs.map(K.py),emptyMessage:'No command answered yet'}]});}
    emit('self.reads, self.writes = 0, len(values)','Copy values once into one-based cells; slot zero is an unused sentinel.');for(let i=1;i<=n;i++){const parent=i+(i&-i);if(parent<=n){bit[parent]+=bit[i];writes++;current=parent;context=`build: bit[${parent}] receives completed block bit[${i}]`;emit('self.writes += 1  # build addition','Linear build forwards each completed block at most once.');}}
    function add(index,delta){nums[index]+=delta;let i=index+1;checking=false;while(i<=n){bit[i]+=delta;writes++;current=i;emit('self.writes += 1  # update addition','Add the delta to each containing block, jumping upward by lowbit.');i+=i&-i;}}
    function prefix(right){let total=0;checking=true;while(right){total+=bit[right];reads++;current=right;emit('self.reads += 1',`Read this disjoint block; running prefix total is ${total}.`);right-=right&-right;}return total;}
    for(const[op,a,b]of commands){context=`${op} ${a}${b===undefined?'':' '+b}`;let result=null;if(op==='add')add(a,b);else if(op==='set')add(a,b-nums[a]);else if(op==='prefix')result=prefix(a);else result=prefix(b)-prefix(a);outputs.push(result);current=null;emit('outputs.append(result)','Save the query result or completed update acknowledgement.');}
    current=null;emit('"reads": tree.reads, "writes": tree.writes}','Run complete. All lowbit block sums match current values.',true);return steps;
  }
  const codes={
  "sum": [
    "class Fenwick:",
    "    def __init__(self, values):",
    "        self.values, self.n = list(values), len(values)",
    "        self.bit = [0] + list(values)  # slot zero is unused",
    "        self.reads, self.writes = 0, len(values)",
    "        for i in range(1, self.n + 1):",
    "            parent = i + (i & -i)",
    "            if parent <= self.n:",
    "                self.bit[parent] += self.bit[i]  # linear build",
    "                self.writes += 1  # build addition",
    "",
    "    def add(self, index, delta):",
    "        if not 0 <= index < self.n:",
    "            raise IndexError(\"index outside values\")",
    "        self.values[index] += delta",
    "        i = index + 1",
    "        while i <= self.n:",
    "            self.bit[i] += delta  # update block",
    "            self.writes += 1  # update addition",
    "            i += i & -i",
    "",
    "    def set(self, index, value):",
    "        if not 0 <= index < self.n:",
    "            raise IndexError(\"index outside values\")",
    "        self.add(index, value - self.values[index])",
    "",
    "    def prefix(self, right):",
    "        if not 0 <= right <= self.n:",
    "            raise IndexError(\"prefix bound outside 0..n\")",
    "        total = 0",
    "        while right:",
    "            total += self.bit[right]",
    "            self.reads += 1",
    "            right -= right & -right",
    "        return total",
    "",
    "    def range(self, left, right):",
    "        if not 0 <= left <= right <= self.n:",
    "            raise IndexError(\"use 0 <= left <= right <= n\")",
    "        return self.prefix(right) - self.prefix(left)",
    "",
    "def run_fenwick(values, commands):",
    "    tree, outputs = Fenwick(values), []",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"add\":",
    "            tree.add(*args)",
    "            result = None",
    "        elif op == \"set\":",
    "            tree.set(*args)",
    "            result = None",
    "        elif op == \"prefix\":",
    "            result = tree.prefix(*args)",
    "        else:",
    "            result = tree.range(*args)",
    "        outputs.append(result)",
    "    return {\"values\": tree.values, \"bit\": tree.bit, \"outputs\": outputs,",
    "            \"reads\": tree.reads, \"writes\": tree.writes}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "title": "Running Sum of 1d Array",
    "difficulty": "Easy",
    "slug": "running-sum-of-1d-array",
    "problem": "For each position, return the sum of all values from the start through that position. For [1, 2, 3, 4], return [1, 3, 6, 10].",
    "hints": [
      "The sum for index 2 shares most of its work with the sum for index 1.",
      "Keep one running total. Add the next number instead of starting over."
    ],
    "brute": "For every ending position, add all values from the start again. Repeated work makes this quadratic.",
    "bruteCode": "def running_sum(nums):\n    answer = []\n    for end in range(len(nums)):\n        total = 0\n        for i in range(end + 1):\n            total += nums[i]\n        answer.append(total)\n    return answer",
    "bruteCost": "O(n²) time: 1 + 2 + … + n additions. O(1) auxiliary space, plus O(n) returned output.",
    "optimal": "A prefix is the part from the beginning through a position. Carry its total forward; each number is added once. This is a prefix sum.",
    "optimalCode": "def running_sum(nums):\n    answer = []\n    total = 0\n    for value in nums:\n        total += value       # Reuse the previous prefix total.\n        answer.append(total)\n    return answer",
    "optimalCost": "O(n) time: visit each value once. O(1) auxiliary space and O(n) output. The input stays unchanged.",
    "trace": [
      [
        "Read 1",
        "total = 1",
        "[1]"
      ],
      [
        "Read 2",
        "total = 3",
        "[1, 3]"
      ],
      [
        "Read 3",
        "total = 6",
        "[1, 3, 6]"
      ],
      [
        "Read 4",
        "total = 10",
        "[1, 3, 6, 10]"
      ]
    ],
    "edges": "Empty input returns []. Negative numbers work too; the running total does not have to grow.",
    "follow": "Could you overwrite nums to avoid a separate output list? Yes, if changing the input is allowed.",
    "fn": "running_sum"
  },
  {
    "fn": "highest_altitude",
    "title": "Find the Highest Altitude",
    "difficulty": "Easy",
    "slug": "find-the-highest-altitude",
    "problem": "Start at altitude zero and apply each signed gain. Return the maximum altitude including the starting point.",
    "brute": "Recompute every prefix sum independently.",
    "bruteCode": "def highest_altitude(gain):\n    return max([0] + [sum(gain[:i+1]) for i in range(len(gain))])",
    "bruteCost": "O(n²) time and O(n) temporary/output-list storage.",
    "optimal": "Accumulate each gain once and keep the greatest total seen, starting at zero.",
    "optimalCode": "def highest_altitude(gain):\n    current = best = 0\n    for delta in gain:\n        current += delta\n        best = max(best, current)\n    return best",
    "optimalCost": "O(n) time and O(1) extra state. Static prefix extrema need no Fenwick tree.",
    "hints": [
      "Recompute every prefix sum independently.",
      "Accumulate each gain once and keep the greatest total seen, starting at zero."
    ],
    "trace": [
      [
        "[-5,1,5,0,-7]",
        "Altitudes 0,-5,-4,1,1,-6",
        "maximum 1"
      ],
      [
        "All negative gains",
        "Starting point still counts",
        "maximum 0"
      ]
    ],
    "edges": "Empty input returns 0, negative gains, repeated highest altitude; do not omit the start.",
    "follow": "Point changes to gains affect all later altitudes; prefix maximum under arbitrary changes needs a different aggregate strategy."
  },
  {
    "fn": "fenwick_sums",
    "title": "Range Sum Query - Mutable",
    "difficulty": "Medium",
    "slug": "range-sum-query-mutable",
    "problem": "Process point assignments (set,index,value) and inclusive queries (sum,left,right), returning only sums and preserving input.",
    "brute": "Copy the values, assign directly, and scan each requested range.",
    "bruteCode": "def fenwick_sums(nums, commands):\n    values, answer = list(nums), []\n    for op,a,b in commands:\n        if op == \"set\":\n            values[a] = b\n        else:\n            answer.append(sum(values[a:b+1]))\n    return answer",
    "bruteCost": "O(n+qn) worst-case time; O(n) copy/slice storage plus output.",
    "optimal": "Use one-based sum blocks. Convert assignments to deltas and inclusive ranges to prefix(right+1)-prefix(left).",
    "optimalCode": "def fenwick_sums(nums, commands):\n    values, n = list(nums), len(nums)\n    bit = [0] + list(nums)\n    for i in range(1,n+1):\n        p = i + (i & -i)\n        if p <= n:\n            bit[p] += bit[i]\n    def prefix(end):\n        total = 0\n        while end:\n            total += bit[end]\n            end -= end & -end\n        return total\n    answer = []\n    for op,a,b in commands:\n        if op == \"set\":\n            delta, values[a] = b-values[a], b\n            i = a+1\n            while i <= n:\n                bit[i] += delta\n                i += i & -i\n        else:\n            answer.append(prefix(b+1)-prefix(a))\n    return answer",
    "optimalCost": "O(n+q log(n+1)) time with linear build. O(n) values/bit storage plus answers; keeping old values makes set-to-delta O(1).",
    "hints": [
      "Copy the values, assign directly, and scan each requested range.",
      "Use one-based sum blocks. Convert assignments to deltas and inclusive ranges to prefix(right+1)-prefix(left)."
    ],
    "trace": [
      [
        "[1,3,5], sum 0 2",
        "prefix(3)-prefix(0)",
        "9"
      ],
      [
        "set 1 2",
        "delta=-1 changes bit[2]",
        "new total 8"
      ]
    ],
    "edges": "One element, negative values, repeated assignment, right=n-1; bit[0] is never updated.",
    "follow": "Generic minimum cannot be subtracted into an arbitrary range; use a segment tree for unrestricted min assignments."
  },
  {
    "fn": "count_teams",
    "title": "Count Number of Teams",
    "difficulty": "Medium",
    "slug": "count-number-of-teams",
    "problem": "Given distinct soldier ratings, count increasing or decreasing triples of positions i<j<k.",
    "brute": "Try every triple and test both monotone directions.",
    "bruteCode": "def count_teams(rating):\n    n = len(rating)\n    return sum((rating[i] < rating[j] < rating[k]) or (rating[i] > rating[j] > rating[k])\n               for i in range(n) for j in range(i+1,n) for k in range(j+1,n))",
    "bruteCost": "O(n³) time and O(1) state excluding generator machinery.",
    "optimal": "Count strictly smaller/greater values on each side of every middle position with two Fenwick sweeps; multiply independent side choices.",
    "optimalCode": "def count_teams(rating):\n    keys = sorted(set(rating))\n    rank = {value:i for i,value in enumerate(keys)}\n\n    bit = [0] * (len(keys)+1)\n    def add(rank):\n        i = rank+1\n        while i < len(bit):\n            bit[i] += 1\n            i += i & -i\n    def prefix(end):\n        total = 0\n        while end:\n            total += bit[end]\n            end -= end & -end\n        return total\n\n    left_small, left_large = [], []\n    for i,value in enumerate(rating):\n        r = rank[value]\n        smaller = prefix(r)\n        left_small.append(smaller)\n        left_large.append(i-smaller)\n        add(r)\n    bit = [0] * (len(keys)+1)\n    answer, seen = 0, 0\n    for j in range(len(rating)-1,-1,-1):\n        r = rank[rating[j]]\n        smaller = prefix(r)\n        larger = seen-smaller\n        answer += left_small[j]*larger + left_large[j]*smaller\n        add(r)\n        seen += 1\n    return answer",
    "optimalCost": "O(n log(n+1)) time including compression, O(n) ranks/counts/bit storage. Distinct ratings let seen-smaller mean strictly greater.",
    "hints": [
      "Try every triple and test both monotone directions.",
      "Count strictly smaller/greater values on each side of every middle position with two Fenwick sweeps; multiply independent side choices."
    ],
    "trace": [
      [
        "[2,5,3,4,1], middle 3",
        "Left smaller=1, larger=1; right smaller=1, larger=1",
        "2 triples through this middle"
      ],
      [
        "Sum over all middles",
        "Each triple has exactly one middle",
        "3 teams total"
      ]
    ],
    "edges": "Fewer than three items gives 0; sorted and reverse-sorted sequences. Distinct ratings are required by this implementation.",
    "follow": "For duplicate ratings, subtract equal frequencies too; rank boundaries must stay strict."
  },
  {
    "fn": "reverse_pairs",
    "title": "Reverse Pairs",
    "difficulty": "Hard",
    "slug": "reverse-pairs",
    "problem": "Count pairs i<j satisfying nums[i] > 2*nums[j], including negative values.",
    "brute": "Enumerate every ordered pair of positions.",
    "bruteCode": "def reverse_pairs(nums):\n    return sum(nums[i] > 2*nums[j] for i in range(len(nums)) for j in range(i+1,len(nums)))",
    "bruteCost": "O(n²) time, O(1) auxiliary state.",
    "optimal": "While scanning left to right, count earlier values strictly above twice the current value using compressed Fenwick frequencies and an upper-bound cutoff.",
    "optimalCode": "from bisect import bisect_right\n\ndef reverse_pairs(nums):\n    keys = sorted(set(nums))\n    rank = {value:i for i,value in enumerate(keys)}\n\n    bit = [0] * (len(keys)+1)\n    def add(rank):\n        i = rank+1\n        while i < len(bit):\n            bit[i] += 1\n            i += i & -i\n    def prefix(end):\n        total = 0\n        while end:\n            total += bit[end]\n            end -= end & -end\n        return total\n\n    answer = 0\n    for seen,value in enumerate(nums):\n        cutoff = bisect_right(keys, 2*value)\n        answer += seen-prefix(cutoff)\n        add(rank[value])\n    return answer",
    "optimalCost": "O(n log(n+1)) time including sorting and binary searches, O(n) rank/bit storage. Python integers avoid fixed-width doubling overflow.",
    "hints": [
      "Enumerate every ordered pair of positions.",
      "While scanning left to right, count earlier values strictly above twice the current value using compressed Fenwick frequencies and an upper-bound cutoff."
    ],
    "trace": [
      [
        "[1,3,2,3,1], last value 1",
        "Earlier values >2 are the two 3s",
        "2 pairs"
      ],
      [
        "[-5,-5]",
        "-5 > -10 is true",
        "1 pair"
      ]
    ],
    "edges": "Empty input, duplicates, negative values, exact equality to twice a value is excluded.",
    "follow": "Use a wide enough integer type for 2*x outside Python; ordinary inversion counting uses a different threshold."
  }
];
  const practice=[
  [
    "Running Sum of 1d Array",
    "Easy",
    "running-sum-of-1d-array",
    "Explain the invariant and state the input contract"
  ],
  [
    "Find the Highest Altitude",
    "Easy",
    "find-the-highest-altitude",
    "Explain the invariant and state the input contract"
  ],
  [
    "Range Sum Query - Immutable",
    "Easy",
    "range-sum-query-immutable",
    "Static queries need only prefixes"
  ],
  [
    "Range Sum Query - Mutable",
    "Medium",
    "range-sum-query-mutable",
    "Explain the invariant and state the input contract"
  ],
  [
    "Count Number of Teams",
    "Medium",
    "count-number-of-teams",
    "Explain the invariant and state the input contract"
  ],
  [
    "Queries on a Permutation With Key",
    "Medium",
    "queries-on-a-permutation-with-key",
    "Frequency ranks over move-to-front slots"
  ],
  [
    "Reverse Pairs",
    "Hard",
    "reverse-pairs",
    "Explain the invariant and state the input contract"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Query lower ranks before insertion"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Prefix-value interval frequencies"
  ],
  [
    "Create Sorted Array through Instructions",
    "Hard",
    "create-sorted-array-through-instructions",
    "Count smaller and greater multiplicities"
  ]
];
  const quiz=[
  {
    "question": "What is lowbit(6), binary110?",
    "options": [
      "6",
      "4",
      "2"
    ],
    "correct": 2,
    "why": "The least significant set bit is binary10."
  },
  {
    "question": "Which cells answer prefix(7)?",
    "options": [
      "1,2,4",
      "7,6,4",
      "7,3,1"
    ],
    "correct": 1,
    "why": "Subtract lowbit repeatedly:7→6→4→0."
  },
  {
    "question": "External index0 update starts where?",
    "options": [
      "bit[1]",
      "bit[0]",
      "bit[n]"
    ],
    "correct": 0,
    "why": "One-based storage prevents the nonadvancing lowbit(0) loop."
  },
  {
    "question": "Set old value3 to8 means add what?",
    "options": [
      "8",
      "-3",
      "5"
    ],
    "correct": 2,
    "why": "Assignment becomes delta=new-old."
  },
  {
    "question": "Why can a sum range subtract two prefixes?",
    "options": [
      "Values must be sorted",
      "Addition has an inverse",
      "Every aggregate supports subtraction"
    ],
    "correct": 1,
    "why": "Prefix cancellation works for sums, not arbitrary aggregates like minimum."
  }
];
  const modes={
  "sum": {
    "label": "Fenwick sums · linear construction",
    "fields": [
      "nums",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Lowbit jumps",
    "mode": "sum",
    "values": {
      "nums": "2,1,5,3,4,6",
      "commands": "prefix 6; add 4 2; range 2 5"
    }
  },
  {
    "label": "Assignment needs delta",
    "mode": "sum",
    "values": {
      "nums": "3,-2,4",
      "commands": "set 0 8; prefix 3; add 1 -3; range 0 2"
    }
  },
  {
    "label": "Empty prefix",
    "mode": "sum",
    "values": {
      "nums": "[]",
      "commands": "prefix 0; range 0 0"
    }
  }
];
  const parseNumbers=text=>K.numbers(text,{limit:12});
  window.FenwickLesson={codes,record,solutions,practice,quiz,modes,samples,parseNumbers,parseCommands,validate};
  function boot(){K.mount({id:"fenwick-tree",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
