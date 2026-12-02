(() => {
  'use strict';const K=window.DSALesson;
  function python(base){return `def radix_sort(values):
    nums = list(values)  # Each pass moves original values, retaining equal-key records.
    offset = min(nums, default=0)
    span = max(nums, default=offset) - offset
    base, place = ${base}, 1
    while span // place > 0:
        counts = [0] * base
        for value in nums:
            digit = ((value - offset) // place) % base
            counts[digit] += 1
        for digit in range(1, base):
            counts[digit] += counts[digit - 1]
        answer = [None] * len(nums)
        for index in range(len(nums) - 1, -1, -1):
            digit = ((nums[index] - offset) // place) % base
            counts[digit] -= 1
            answer[counts[digit]] = nums[index]
        nums = answer
        place *= base
    return nums`.split('\n');}
  const codes={decimal:python(10),binary:python(2)};
  function record(mode,values){
    if(!Object.hasOwn(codes,mode))throw new Error('Choose a radix mode.');K.validateNumbers(values);
    const steps=[];let nums=[...values],ids=values.map((_,i)=>i),counts=[],answer=[],outIds=[],passes=0,digitReads=0,tallies=0,prefixAdds=0,placements=0;
    const offset=values.length?Math.min(...values):0,span=values.length?Math.max(...values)-offset:0,base=mode==='decimal'?10:2;let place=1,context='';
    function emit(text,caption,{checking=[],countChecking=[],countChanging=[],changing=[],finished=false}={}){
      K.capture(steps,codes[mode],text,{array:nums,values:nums,ids,counts,answer,outIds,offset,span,base,place,passes,digitReads,tallies,prefixAdds,placements,finished,result:finished?nums:undefined,caption,variables:`offset=${offset}, base=${base}, place=${place}; ${context}`,
        metrics:{'Digit passes':passes,'Digit extractions':digitReads,'Frequency increments':tallies,'Prefix additions':prefixAdds,'Output placements':placements},lanes:[
          {label:'Current record order · stable low-digit passes build on one another',values:nums,labels:ids.map(id=>`start #${id}`),checking,done:finished?nums.map((_,i)=>i):[]},
          {label:'Current digit table · frequencies become cumulative ends, then free positions',values:counts,labels:counts.map((_,i)=>`digit ${i}`),checking:countChecking,changing:countChanging,emptyMessage:'No digit pass needed yet'},
          {label:'Pass output · original record identities move with each value',values:answer,labels:outIds.map(id=>id===null?'free':`start #${id}`),changing,emptyMessage:'No pass output allocated'},
          {label:'Caller input · unchanged',values} ]});
    }
    emit('offset = min(nums, default=0)','Translate keys by a common minimum so negative integers have nonnegative digit keys.');
    while(Math.floor(span/place)>0){passes++;counts=Array(base).fill(0);answer=[];outIds=[];context=`pass=${passes}`;emit('counts = [0] * base','Reset the digit table for this place, keeping prior lower-digit order.');
      for(let i=0;i<nums.length;i++){const digit=Math.floor((nums[i]-offset)/place)%base;digitReads++;counts[digit]++;tallies++;context=`input index=${i}, digit=${digit}`;emit('counts[digit] += 1','Count this translated key’s current digit.',{checking:[i],countChanging:[digit]});}
      for(let digit=1;digit<base;digit++){counts[digit]+=counts[digit-1];prefixAdds++;context=`digit=${digit}`;emit('counts[digit] += counts[digit - 1]','Turn digit frequencies into cumulative group ends.',{countChecking:[digit-1],countChanging:[digit]});}
      answer=Array(nums.length).fill(null);outIds=Array(nums.length).fill(null);emit('answer = [None] * len(nums)','Allocate the stable output of this pass.');
      for(let index=nums.length-1;index>=0;index--){const digit=Math.floor((nums[index]-offset)/place)%base;digitReads++;counts[digit]--;context=`input index=${index}, digit=${digit}, destination=${counts[digit]}`;emit('counts[digit] -= 1','Reserve a digit-group position from the right.',{checking:[index],countChanging:[digit]});const out=counts[digit];answer[out]=nums[index];outIds[out]=ids[index];placements++;emit('answer[counts[digit]] = nums[index]','Stable placement retains the order established by earlier digit passes.',{checking:[index],countChecking:[digit],changing:[out]});}
      nums=[...answer];ids=[...outIds];context=`completed place=${place}`;emit('nums = answer','Use this pass output as the next pass input. Snapshots copy it only for teaching.');place*=base;
    }
    context=passes?'All necessary places processed':'Empty or all-equal input needs zero digit passes';emit('return nums','Return stable numeric order using translated keys, while keeping original values.',{finished:true});return steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "sort_bits",
    "title": "Sort Integers by The Number of 1 Bits",
    "difficulty": "Easy",
    "slug": "sort-integers-by-the-number-of-1-bits",
    "problem": "For integers in 0..10000, return order by increasing set-bit count, breaking ties by increasing numeric value. Preserve input.",
    "brute": "Selection-sort a copy using the pair (number of 1 bits, numeric value) as its key.",
    "bruteCode": "def sort_bits(values):\n    # Recomputing the composite key inside repeated scans is deliberately simple.\n    nums = list(values)\n    key = lambda value: (bin(value).count(\"1\"), value)\n    for start in range(len(nums)):\n        best = min(range(start, len(nums)), key=lambda i: key(nums[i]))\n        nums[start], nums[best] = nums[best], nums[start]\n    return nums",
    "bruteCost": "O(n²) time under the stated 14-bit domain, O(n) returned copy and constant-sized key work.",
    "optimal": "Group values by bounded bit count, sort each group numerically for the tie rule, then concatenate bit-count groups in order. Grouping a primary key does not remove a secondary-key ordering requirement.",
    "optimalCode": "def sort_bits(values):\n    # Fixed-domain bit counts form fifteen ordered categories, 0 through 14.\n    buckets = [[] for _ in range(15)]\n    for value in values:\n        buckets[value.bit_count()].append(value)\n    answer = []\n    for bucket in buckets:\n        bucket.sort()\n        answer.extend(bucket)\n    return answer",
    "optimalCost": "O(n log(n+1)) worst-case time plus fixed category overhead, O(n) auxiliary bucket/sort storage plus O(n) output. Numeric sorting inside tied groups remains necessary.",
    "hints": [
      "What is the secondary key after bit count?",
      "A stable bit-count-only pass would preserve input order, not necessarily numeric order."
    ],
    "trace": [
      [
        "[0,1,2,3,4,5,6,7,8]",
        "Bit counts group 0; 1,2,4,8; 3,5,6; 7",
        "Sort each group numerically"
      ],
      [
        "Concatenate groups",
        "Primary count first, numeric tie second",
        "[0,1,2,4,8,3,5,6,7]"
      ]
    ],
    "edges": "Zero, repeated values, power-of-two ties, domain endpoints. Negative inputs are outside the official contract.",
    "follow": "Stable radix sorting can combine multiple key fields only if passes respect the required key priority."
  },
  {
    "fn": "minimum_digit_sum",
    "title": "Minimum Sum of Four Digit Number After Splitting Digits",
    "difficulty": "Easy",
    "slug": "minimum-sum-of-four-digit-number-after-splitting-digits",
    "problem": "Given a four-digit integer 1000..9999, rearrange its digits into two numbers with the smallest sum. Leading zeros are allowed.",
    "brute": "Enumerate all twenty-four digit permutations, form two two-digit numbers, and retain the smallest sum.",
    "bruteCode": "from itertools import permutations\n\ndef minimum_digit_sum(number):\n    # Two-digit forms also represent a one-digit number when the first digit is zero.\n    digits = [int(char) for char in str(number)]\n    return min(10 * a + b + 10 * c + d for a, b, c, d in permutations(digits))",
    "bruteCost": "O(1) time and space for exactly four digits: twenty-four permutations, scalar output.",
    "optimal": "Place the two smallest digits in the tens positions and the two largest in the ones positions. A digit moved from ones to tens adds nine times its value, so smaller digits must carry the larger place weights.",
    "optimalCode": "def minimum_digit_sum(number):\n    # Sorting four digits takes constant work under this fixed-size contract.\n    a, b, c, d = sorted(int(char) for char in str(number))\n    return 10 * (a + b) + c + d",
    "optimalCost": "O(1) time and space for four digits, scalar output; this saves constant enumeration work rather than changing an asymptotic class.",
    "hints": [
      "Which digit positions carry weight ten?",
      "Leading zeros are permitted, so the smallest digits can occupy tens places."
    ],
    "trace": [
      [
        "2932",
        "Sorted digits [2,2,3,9]",
        "Put 2 and 2 in tens positions"
      ],
      [
        "Form 23 and 29",
        "Tens contribution 40, ones 12",
        "52"
      ]
    ],
    "edges": "Repeated digits, multiple zeros, all digits equal, exactly four input digits.",
    "follow": "For longer digit collections, distribute small digits toward larger place weights while keeping the two lengths balanced."
  },
  {
    "fn": "trimmed_indices",
    "title": "Query Kth Smallest Trimmed Number",
    "difficulty": "Medium",
    "slug": "query-kth-smallest-trimmed-number",
    "problem": "nums is a nonempty list of equal-length decimal strings. Each query [k,trim] asks for the original index of the kth smallest suffix of length trim, breaking ties by smaller original index. Preserve both inputs.",
    "brute": "For each query, slice all suffixes and sort indices by (suffix,index). Equal-length decimal strings compare in numeric order even with leading zeros.",
    "bruteCode": "def trimmed_indices(nums, queries):\n    # Each independent query repeats suffix creation and comparison sorting.\n    return [sorted(range(len(nums)), key=lambda i: (nums[i][-trim:], i))[k - 1]\n            for k, trim in queries]",
    "bruteCost": "O(q n L log(n+1)) worst-case time for q queries, width L; O(nL) temporary suffix/sort storage plus O(q) output.",
    "optimal": "Start with indices in original order and perform stable decimal digit passes from right to left. After trim passes, indices are ordered by that trimmed suffix, and stability preserves the original-index tie rule; answer all queries at the matching pass.",
    "optimalCode": "from collections import defaultdict\n\ndef trimmed_indices(nums, queries):\n    # Incremental LSD passes share work across different requested trim lengths.\n    if not queries:\n        return []\n    waiting = defaultdict(list)\n    for index, (k, trim) in enumerate(queries):\n        waiting[trim].append((index, k))\n    order = list(range(len(nums)))\n    answer = [0] * len(queries)\n    for trim in range(1, max(waiting) + 1):\n        buckets = [[] for _ in range(10)]\n        for index in order:\n            buckets[int(nums[index][-trim])].append(index)\n        order = [index for bucket in buckets for index in bucket]\n        for index, k in waiting.get(trim, []):\n            answer[index] = order[k - 1]\n    return answer",
    "optimalCost": "O(D(n+10)+q) time for maximum requested trim D<=L, O(n+q+10) auxiliary index/query buckets plus O(q) output. Character digit access is constant-sized.",
    "hints": [
      "Increasing trim by one reveals one new more-significant digit.",
      "Why must a new digit pass preserve the previous suffix order?"
    ],
    "trace": [
      [
        "[\"102\",\"473\",\"251\",\"814\"], query [1,1]",
        "Last digits are 2,3,1,4",
        "Index 2 is smallest"
      ],
      [
        "Query [2,3]",
        "Full strings order 102,251,473,814",
        "Index 2 is second"
      ]
    ],
    "edges": "Leading zeros, identical strings, repeated queries, trim=1/L, k=1/n. Nonempty equal-width decimal input and valid queries are required.",
    "follow": "Store an order table per trim only if query latency needs justify O(nL) extra retained indices."
  },
  {
    "fn": "radix_array",
    "title": "Sort an Array",
    "difficulty": "Medium",
    "slug": "sort-an-array",
    "problem": "Return nondecreasing integer values without changing input. The improved code uses stable decimal LSD passes on keys translated by the minimum value.",
    "brute": "Selection-sort a copied list, repeatedly scanning the remaining suffix for its minimum.",
    "bruteCode": "def radix_array(values):\n    # Comparison-sort baseline does not depend on a bounded numeric range.\n    nums = list(values)\n    for start in range(len(nums) - 1):\n        best = min(range(start, len(nums)), key=nums.__getitem__)\n        nums[start], nums[best] = nums[best], nums[start]\n    return nums",
    "bruteCost": "O(n²) time, O(n) returned copy and O(1) additional state.",
    "optimal": "Translate by the minimum so all keys are nonnegative, then stably count decimal digits from low to high place. Move original values rather than reconstructed keys, preserving equal-record identities.",
    "optimalCode": "def radix_array(values):\n    nums = list(values)  # Each pass moves original values, retaining equal-key records.\n    offset = min(nums, default=0)\n    span = max(nums, default=offset) - offset\n    base, place = 10, 1\n    while span // place > 0:\n        counts = [0] * base\n        for value in nums:\n            digit = ((value - offset) // place) % base\n            counts[digit] += 1\n        for digit in range(1, base):\n            counts[digit] += counts[digit - 1]\n        answer = [None] * len(nums)\n        for index in range(len(nums) - 1, -1, -1):\n            digit = ((nums[index] - offset) // place) % base\n            counts[digit] -= 1\n            answer[counts[digit]] = nums[index]\n        nums = answer\n        place *= base\n    return nums",
    "optimalCost": "O(n + d(n+10)) time for d digits of max-min, O(n+10) auxiliary pass storage plus O(n) returned output. With unbounded Python integers, arithmetic and digit count also depend on bit length.",
    "hints": [
      "A common translation preserves numeric order, including negatives.",
      "Every pass must be stable for lower digit ordering to survive."
    ],
    "trace": [
      [
        "[-5,12,-1,12]",
        "Translate keys by -5 → [0,17,4,17]",
        "Stable units pass first"
      ],
      [
        "Tens pass",
        "Order keys [0,4,17,17]",
        "Original values [-5,-1,12,12]"
      ]
    ],
    "edges": "Empty, all equal (zero digit passes), negatives, repeated values, different magnitudes. Very large integer keys need more passes and nonconstant arithmetic.",
    "follow": "The comparison-sorting lower bound does not prohibit digit methods that inspect key representations."
  },
  {
    "fn": "count_smaller",
    "title": "Count of Smaller Numbers After Self",
    "difficulty": "Hard",
    "slug": "count-of-smaller-numbers-after-self",
    "problem": "Return one count per index: the number of strictly smaller values to its right. Preserve input.",
    "brute": "Scan from right to left, binary-search a sorted suffix for the first equal-or-larger value, then insert. Searching is logarithmic, but list insertion shifts a suffix.",
    "bruteCode": "from bisect import bisect_left\n\ndef count_smaller(values):\n    # Sorted-list insertion is still linear movement per element.\n    ordered, answer = [], [0] * len(values)\n    for i in range(len(values) - 1, -1, -1):\n        position = bisect_left(ordered, values[i])\n        answer[i] = position\n        ordered.insert(position, values[i])\n    return answer",
    "bruteCost": "O(n²) worst-case time, O(n) auxiliary sorted suffix plus O(n) returned counts.",
    "optimal": "Merge indexed values. When a left item is emitted, count right-run items already emitted; ties take the left item first so equals never count as smaller.",
    "optimalCode": "def count_smaller(values):\n    # Each crossing right item contributes to the original left index.\n    answer = [0] * len(values)\n    def sort(items):\n        if len(items) <= 1:\n            return items\n        mid = len(items) // 2\n        left, right = sort(items[:mid]), sort(items[mid:])\n        merged, i, j = [], 0, 0\n        while i < len(left) and j < len(right):\n            if left[i][1] <= right[j][1]:\n                answer[left[i][0]] += j\n                merged.append(left[i])\n                i += 1\n            else:\n                merged.append(right[j])\n                j += 1\n        for index, value in left[i:]:\n            answer[index] += j\n            merged.append((index, value))\n        return merged + right[j:]\n    sort(list(enumerate(values)))\n    return answer",
    "optimalCost": "O(n log n) time, O(n) peak auxiliary indexed runs/slices plus O(log n) recursion and O(n) returned counts. Total allocation volume across levels is O(n log n).",
    "hints": [
      "A logarithmic insertion position does not imply logarithmic insertion cost.",
      "Use original indices to deliver counts after values change order."
    ],
    "trace": [
      [
        "[5,2,6,1]",
        "For 5, later smaller values are 2 and 1",
        "count[0]=2"
      ],
      [
        "Remaining original positions",
        "2 sees 1; 6 sees 1; 1 sees none",
        "[2,1,1,0]"
      ]
    ],
    "edges": "Equal values do not count, negatives, empty, increasing/decreasing input.",
    "follow": "A compressed-value Fenwick tree supports another O(n log n) counting approach later in the syllabus."
  }
];
  const practice=[
  [
    "Sort Integers by The Number of 1 Bits",
    "Easy",
    "sort-integers-by-the-number-of-1-bits",
    "Primary and secondary key order"
  ],
  [
    "Minimum Sum of Four Digit Number After Splitting Digits",
    "Easy",
    "minimum-sum-of-four-digit-number-after-splitting-digits",
    "Digits carry unequal place weights"
  ],
  [
    "Relative Sort Array",
    "Easy",
    "relative-sort-array",
    "Grouping before emission"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Stable signed integer digit passes"
  ],
  [
    "Query Kth Smallest Trimmed Number",
    "Medium",
    "query-kth-smallest-trimmed-number",
    "Reuse growing suffix orders"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Select derived numeric keys"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "Digit order versus one-rank selection"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Representation can bound a category domain"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Stable ordering with original indices"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Ordered prefix differences across index halves"
  ]
];
  const quiz=[
  {
    "question": "Which digit order does LSD radix use?",
    "options": [
      "Least significant to most significant",
      "Random digits",
      "Most significant only"
    ],
    "correct": 0,
    "why": "Each stable new pass extends the ordered lower-digit suffix."
  },
  {
    "question": "Why must the digit pass be stable?",
    "options": [
      "To avoid allocating any output",
      "To preserve lower-digit order inside equal current digits",
      "To force equal records to swap"
    ],
    "correct": 1,
    "why": "Higher-place grouping relies on the order built by lower-place passes."
  },
  {
    "question": "How does this implementation handle negatives?",
    "options": [
      "Ignore their signs",
      "Sort absolute values only",
      "Subtract one common minimum from all keys"
    ],
    "correct": 2,
    "why": "A common translation preserves numeric order and yields nonnegative digit keys."
  },
  {
    "question": "What is the time model with d passes and B digit categories?",
    "options": [
      "Always O(n)",
      "O(n+d(n+B))",
      "Always O(n log n) comparisons"
    ],
    "correct": 1,
    "why": "Digit tables and number of processed places are real work."
  },
  {
    "question": "How many passes occur when every value is equal?",
    "options": [
      "n",
      "One per item",
      "Zero"
    ],
    "correct": 2,
    "why": "All translated keys are zero, so the copied input is already in order."
  }
];
  const modes={
  "decimal": {
    "label": "Decimal LSD · base 10",
    "fields": [
      "nums"
    ]
  },
  "binary": {
    "label": "Binary LSD · base 2",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Negative keys",
    "mode": "decimal",
    "values": {
      "nums": "-5,12,-1,12"
    }
  },
  {
    "label": "Binary places",
    "mode": "binary",
    "values": {
      "nums": "9,1,7,1,4"
    }
  },
  {
    "label": "Equal keys, no passes",
    "mode": "decimal",
    "values": {
      "nums": "7,7,7"
    }
  }
];
  window.RadixSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"radix-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
