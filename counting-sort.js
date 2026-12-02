(() => {
  'use strict';const K=window.DSALesson;
  const tally=`    low, high = min(nums), max(nums)
    counts = [0] * (high - low + 1)
    for value in nums:
        counts[value - low] += 1`;
  const codes={stable:(`def counting_sort(values):
    nums = list(values)  # Preserve original values and any attached record identities.
    if not nums:
        return []
${tally}
    for key in range(1, len(counts)):
        counts[key] += counts[key - 1]
    answer = [None] * len(nums)
    for index in range(len(nums) - 1, -1, -1):
        key = nums[index] - low
        counts[key] -= 1
        answer[counts[key]] = nums[index]
    return answer`).split('\n'),rebuild:(`def counting_sort(values):
    nums = list(values)  # Key reconstruction does not retain attached records.
    if not nums:
        return []
${tally}
    answer = []
    for key, count in enumerate(counts):
        for _ in range(count):
            answer.append(key + low)
    return answer`).split('\n')};
  function validate(values){K.validateNumbers(values);if(values.length&&Math.max(...values)-Math.min(...values)+1>32)throw new Error('This lab shows at most 32 key slots. Use a narrower value range; the general Python algorithm has no such display cap.');}
  function record(mode,values){
    if(!Object.hasOwn(codes,mode))throw new Error('Choose a counting mode.');validate(values);
    const steps=[],nums=[...values],answer=[],ids=[],counts=[];let low=values.length?Math.min(...values):0,tallies=0,prefixAdds=0,placements=0,phase='frequency counts',context='';
    function emit(text,caption,{checking=[],changing=[],countChecking=[],countChanging=[],finished=false}={}){
      K.capture(steps,codes[mode],text,{array:answer,result:finished?answer:undefined,ids,counts,low,tallies,prefixAdds,placements,finished,caption,variables:`offset=${low}; range=${counts.length}; ${context}`,
        metrics:{'Frequency increments':tallies,'Prefix additions':prefixAdds,'Output placements':placements,'Allocated key slots':counts.length},lanes:[
          {label:'Input records · unchanged',values:nums,labels:nums.map((_,i)=>`start #${i}`),checking},
          {label:`Key table · ${phase}`,values:counts,labels:counts.map((_,i)=>`key ${i+low}`),checking:countChecking,changing:countChanging,emptyMessage:'No key table for empty input'},
          {label:mode==='stable'?'Output records · start # proves equal-key stability':'Rebuilt keys · attached record identities are not retained',values:answer,labels:ids.map(id=>id===null?'new key':`start #${id}`),changing,done:finished?answer.map((_,i)=>i):[],emptyMessage:'[] · no output values yet'}]});
    }
    emit(codes[mode][1].trim(),'Copy references to the input records; the returned result is separate.');
    if(!nums.length){emit('return []','Return an empty list without allocating a key range.',{finished:true});return steps;}
    counts.push(...Array(Math.max(...nums)-low+1).fill(0));emit('counts = [0] * (high - low + 1)','Allocate one slot for every key between minimum and maximum, including absent keys.');
    for(let i=0;i<nums.length;i++){const key=nums[i]-low;counts[key]++;tallies++;context=`input index=${i}, key slot=${key}`;emit('counts[value - low] += 1','Translate the value by the minimum offset and increment its frequency.',{checking:[i],countChanging:[key]});}
    if(mode==='stable'){
      phase='prefix conversion in progress · current slot is named below';
      for(let key=1;key<counts.length;key++){counts[key]+=counts[key-1];prefixAdds++;context=`prefix slot=${key}`;emit('counts[key] += counts[key - 1]','Cumulative counts locate the end of each key group.',{countChecking:[key-1],countChanging:[key]});}
      phase='cumulative exclusive ends';answer.push(...Array(nums.length).fill(null));ids.push(...Array(nums.length).fill(null));emit('answer = [None] * len(nums)','Allocate the output record positions.');phase='next free end positions (decrement before writing)';
      for(let index=nums.length-1;index>=0;index--){const key=nums[index]-low;counts[key]--;context=`input index=${index}, slot=${key}, destination=${counts[key]}`;emit('counts[key] -= 1','Reserve the next free position from the right of this key group.',{checking:[index],countChanging:[key]});const out=counts[key];answer[out]=nums[index];ids[out]=index;placements++;emit('answer[counts[key]] = nums[index]','Scan right to left so later equal records take later output positions.',{checking:[index],countChecking:[key],changing:[out]});}
    }else{for(let key=0;key<counts.length;key++)for(let i=0;i<counts[key];i++){answer.push(key+low);ids.push(null);placements++;context=`rebuild key=${key+low}`;emit('answer.append(key + low)','Emit a numeric key from its frequency; original records are not moved into output.',{countChecking:[key],changing:[answer.length-1]});}}
    context='All key groups complete';emit('return answer','Return the nondecreasing output. Only stable mode retains original record identities.',{finished:true});return steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "height_checker",
    "title": "Height Checker",
    "difficulty": "Easy",
    "slug": "height-checker",
    "problem": "For heights in 1..100, count positions differing from nondecreasing order. Do not modify heights.",
    "brute": "Bubble-sort a copy, then compare each original position with its sorted value.",
    "bruteCode": "def height_checker(heights):\n    # Bubble-sort a copy, then compare each original position with its sorted value.\n    if any(not 1 <= value <= 100 for value in heights):\n        raise ValueError(\"heights must be in 1..100\")\n    ordered = list(heights)\n    for end in range(len(ordered) - 1, 0, -1):\n        for i in range(end):\n            if ordered[i] > ordered[i + 1]:\n                ordered[i], ordered[i + 1] = ordered[i + 1], ordered[i]\n    return sum(a != b for a, b in zip(heights, ordered))",
    "bruteCost": "O(n²) time, O(n) auxiliary copied heights, scalar output.",
    "optimal": "Count the bounded height values, then generate expected heights in increasing order while comparing positions.",
    "optimalCode": "def height_checker(heights):\n    # Count the bounded height values, then generate expected heights in increasing order while comparing positions.\n    if any(not 1 <= value <= 100 for value in heights):\n        raise ValueError(\"heights must be in 1..100\")\n    counts = [0] * 101\n    for value in heights:\n        counts[value] += 1\n    index = answer = 0\n    for value in range(1, 101):\n        for _ in range(counts[value]):\n            answer += heights[index] != value\n            index += 1\n    return answer",
    "optimalCost": "O(n+R) time and O(R) auxiliary counts for R=100, one integer output. This uses a bounded domain, previewing Counting sort.",
    "hints": [
      "Do we need a general comparison sort for a small fixed domain?",
      "Count mismatching positions, not swaps."
    ],
    "trace": [
      [
        "[1,1,4,2,1,3]",
        "Expected [1,1,1,2,3,4]",
        "Three mismatching positions"
      ],
      [
        "Already sorted",
        "Every position agrees",
        "0"
      ]
    ],
    "edges": "Duplicates, empty input, all equal, domain endpoints and invalid-height rejection.",
    "follow": "The number of misplaced positions does not equal the minimum number of adjacent swaps."
  },
  {
    "fn": "relative_sort",
    "title": "Relative Sort Array",
    "difficulty": "Easy",
    "slug": "relative-sort-array",
    "problem": "arr2 contains distinct values that occur in arr1. Return arr1 values ordered by arr2 priority, with remaining values in ascending order. Values are in 0..1000; preserve inputs.",
    "brute": "Repeatedly scan arr1 to emit each arr2 key, then sort values not listed in arr2.",
    "bruteCode": "def relative_sort(arr1, arr2):\n    # Repeated membership/priority scans are a simple baseline.\n    answer = []\n    for key in arr2:\n        answer.extend(value for value in arr1 if value == key)\n    answer.extend(sorted(value for value in arr1 if value not in arr2))\n    return answer",
    "bruteCost": "O(nm + n log n) worst-case time for lengths n,m; O(n) auxiliary sorting workspace and O(n) output.",
    "optimal": "Count the bounded key domain, consume counts in arr2 priority order, then emit leftover counts in numeric order. Priority order is an output contract, separate from key magnitude.",
    "optimalCode": "def relative_sort(arr1, arr2):\n    # Range slots trade memory for avoiding repeated scans and comparison sorting.\n    counts = [0] * 1001\n    for value in arr1:\n        counts[value] += 1\n    answer = []\n    for value in arr2:\n        answer.extend([value] * counts[value])\n        counts[value] = 0\n    for value, count in enumerate(counts):\n        answer.extend([value] * count)\n    return answer",
    "optimalCost": "O(n+m+R) time and O(R) auxiliary counts plus O(n) output for R=1001; temporary repeated-value lists have at most O(n) peak output-sized storage.",
    "hints": [
      "Count once, then decide which key order to emit.",
      "Consume a priority key so it is not emitted again as a leftover."
    ],
    "trace": [
      [
        "arr1=[2,3,1,3,2,4,6,7,9,2,19], arr2=[2,1,4,3,9,6]",
        "Emit priority groups",
        "[2,2,2,1,4,3,3,9,6]"
      ],
      [
        "Remaining frequencies",
        "Emit unused keys ascending",
        "Append [7,19]"
      ]
    ],
    "edges": "Empty helper inputs, repeated arr1 keys, no priority keys, all keys prioritized; arr2 is distinct and the numeric domain is a precondition.",
    "follow": "For arbitrary large keys use a frequency dictionary, but sorting leftover keys still costs comparison work."
  },
  {
    "fn": "sort_colors",
    "title": "Sort Colors",
    "difficulty": "Medium",
    "slug": "sort-colors",
    "problem": "Mutate a list containing only 0,1,2 into sorted order, returning None; reject invalid values before mutation.",
    "brute": "Bubble-sort the three-valued list using adjacent comparisons.",
    "bruteCode": "def sort_colors(nums):\n    # Bubble-sort the three-valued list using adjacent comparisons.\n    if any(value not in (0, 1, 2) for value in nums):\n        raise ValueError(\"colors must be 0,1,2\")\n    for end in range(len(nums) - 1, 0, -1):\n        for i in range(end):\n            if nums[i] > nums[i + 1]:\n                nums[i], nums[i + 1] = nums[i + 1], nums[i]",
    "bruteCost": "O(n²) time, O(1) auxiliary state, in-place mutation and None return.",
    "optimal": "Maintain a zero prefix, one middle region, unknown region, and two suffix. A swapped-in right value stays unclassified, so inspect it before advancing mid.",
    "optimalCode": "def sort_colors(nums):\n    # Maintain a zero prefix, one middle region, unknown region, and two suffix.\n    if any(value not in (0, 1, 2) for value in nums):\n        raise ValueError(\"colors must be 0,1,2\")\n    low = mid = 0\n    high = len(nums) - 1\n    while mid <= high:\n        if nums[mid] == 0:\n            nums[low], nums[mid] = nums[mid], nums[low]\n            low += 1\n            mid += 1\n        elif nums[mid] == 1:\n            mid += 1\n        else:\n            nums[mid], nums[high] = nums[high], nums[mid]\n            high -= 1",
    "optimalCost": "O(n) time including validation, O(1) auxiliary state, in-place mutation and None return. Unlike stable Bubble sort, this partition is not generally stable for tagged records.",
    "hints": [
      "How can the fixed three-value domain replace comparison sorting?",
      "Do not skip the unknown value swapped in from high."
    ],
    "trace": [
      [
        "[2,0,2,1,1,0]",
        "Move 2s right, 0s left, keep 1s in middle",
        "[0,0,1,1,2,2]"
      ],
      [
        "Unknown region shrinks",
        "Every iteration classifies at least one position",
        "Terminates"
      ]
    ],
    "edges": "Empty, one color, all same, and malformed-color rejection without mutation.",
    "follow": "If records of equal color must retain order, choose a stable strategy rather than assuming all in-place methods are stable."
  },
  {
    "fn": "h_index",
    "title": "H-Index",
    "difficulty": "Medium",
    "slug": "h-index",
    "problem": "For nonnegative citation counts, return the largest h such that at least h papers have at least h citations. Preserve input.",
    "brute": "Try every candidate h from 0 through the number of papers, counting qualifying papers each time.",
    "bruteCode": "def h_index(citations):\n    # There cannot be an h-index larger than the number of papers.\n    answer = 0\n    for h in range(len(citations) + 1):\n        if sum(value >= h for value in citations) >= h:\n            answer = h\n    return answer",
    "bruteCost": "O(n²) time, O(1) auxiliary state and scalar output.",
    "optimal": "Cap every citation value at n, count those n+1 categories, then accumulate from high to low. When papers accumulated >= the current threshold, that threshold is the largest feasible h.",
    "optimalCode": "def h_index(citations):\n    # All citation values >=n are equivalent for this question.\n    n = len(citations)\n    counts = [0] * (n + 1)\n    for value in citations:\n        counts[min(value, n)] += 1\n    papers = 0\n    for h in range(n, -1, -1):\n        papers += counts[h]\n        if papers >= h:\n            return h",
    "optimalCost": "O(n) time and O(n) auxiliary category counts, scalar output. Large citation magnitudes do not enlarge the allocated range.",
    "hints": [
      "The answer domain is bounded by n even when citations are huge.",
      "Read categories backward so accumulated papers have at least the current citation count."
    ],
    "trace": [
      [
        "[3,0,6,1,5], n=5",
        "Cap into categories 0..5",
        "Counts at 5 include two papers"
      ],
      [
        "Accumulate downward to h=3",
        "Three papers have at least three citations",
        "3"
      ]
    ],
    "edges": "Empty returns 0; all zero; huge citations; duplicate counts. Negative citation counts violate the stated contract.",
    "follow": "If counts are already sorted, binary search can avoid the auxiliary histogram."
  },
  {
    "fn": "missing_positive",
    "title": "First Missing Positive",
    "difficulty": "Hard",
    "slug": "first-missing-positive",
    "problem": "Return the smallest missing positive integer from an arbitrary integer list. The presence-table baseline preserves input; the improved version may rearrange it to meet the official linear-time, constant-auxiliary-space target.",
    "brute": "The answer is in 1..n+1. Mark only presence for values in 1..n, then find the first missing slot; huge and nonpositive keys need no storage.",
    "bruteCode": "def missing_positive(values):\n    # Bound by possible answers, not the input magnitude range.\n    present = [False] * (len(values) + 1)\n    for value in values:\n        if 1 <= value <= len(values):\n            present[value] = True\n    for value in range(1, len(values) + 1):\n        if not present[value]:\n            return value\n    return len(values) + 1",
    "bruteCost": "O(n) time and O(n) auxiliary presence references, scalar output; input is preserved.",
    "optimal": "Store the presence information in the input itself: place each relevant value v at index v-1. Swap only if its home does not already hold v, so duplicates cannot cause an infinite loop; every successful swap permanently fixes a home slot.",
    "optimalCode": "def missing_positive(nums):\n    # Place a relevant value v in slot v-1, avoiding duplicate swaps.\n    n = len(nums)\n    index = 0\n    while index < n:\n        value = nums[index]\n        if 1 <= value <= n and nums[value - 1] != value:\n            nums[index], nums[value - 1] = nums[value - 1], nums[index]\n        else:\n            index += 1\n    for index, value in enumerate(nums):\n        if value != index + 1:\n            return index + 1\n    return n + 1",
    "optimalCost": "O(n) time: each successful swap fixes a value in its home slot, then scans advance. O(1) auxiliary space with input mutation; copying to preserve input adds O(n).",
    "hints": [
      "Can n slots contain every value from 1 through n+1?",
      "This needs presence, not occurrence counts."
    ],
    "trace": [
      [
        "[3,4,-1,1]",
        "Mark 1,3,4 in bounded slots 1..4",
        "Slot 2 remains false"
      ],
      [
        "Scan smallest positive slots",
        "Return the first gap",
        "2"
      ]
    ],
    "edges": "Empty gives 1; duplicates; zero/negatives; huge magnitudes. Only the improved version may rearrange input, preserving its multiset.",
    "follow": "The improvement saves auxiliary space, not asymptotic time. Copying before in-place placement restores input preservation but costs O(n) storage."
  }
];
  const practice=[
  [
    "Height Checker",
    "Easy",
    "height-checker",
    "Bounded heights generate expected positions"
  ],
  [
    "Relative Sort Array",
    "Easy",
    "relative-sort-array",
    "Consume frequencies in priority order"
  ],
  [
    "Find All Numbers Disappeared in an Array",
    "Easy",
    "find-all-numbers-disappeared-in-an-array",
    "Presence over 1..n"
  ],
  [
    "Sort Array by Increasing Frequency",
    "Easy",
    "sort-array-by-increasing-frequency",
    "Frequency key and numeric tie order"
  ],
  [
    "Sort Colors",
    "Medium",
    "sort-colors",
    "Three bounded categories"
  ],
  [
    "H-Index",
    "Medium",
    "h-index",
    "Cap irrelevant large magnitudes"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Frequency buckets select candidates"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Compare range cost with comparison sorting"
  ],
  [
    "First Missing Positive",
    "Hard",
    "first-missing-positive",
    "Answer-domain presence versus in-place placement"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Rank counts need original index relations"
  ]
];
  const quiz=[
  {
    "question": "What determines the table length for keys from -3 to 4?",
    "options": [
      "Input length only",
      "Range 4-(-3)+1 = 8",
      "Maximum key 4"
    ],
    "correct": 1,
    "why": "Every integer between the extremes has a slot, including missing keys."
  },
  {
    "question": "A cumulative count represents what before placement?",
    "options": [
      "An exclusive group end",
      "A native hash address",
      "The original input index"
    ],
    "correct": 0,
    "why": "Prefix sums locate the end of all records up through that key."
  },
  {
    "question": "Stable decrementing-end placement scans in which direction?",
    "options": [
      "Any direction",
      "Always forward",
      "Right to left"
    ],
    "correct": 2,
    "why": "Later equal records reserve later free positions first."
  },
  {
    "question": "Does emitting key values from frequencies retain arbitrary payload records?",
    "options": [
      "Yes, automatically",
      "No, the records themselves must be moved",
      "Only for negative keys"
    ],
    "correct": 1,
    "why": "Numeric reconstruction does not know which original payload belongs to each occurrence."
  },
  {
    "question": "When can counting sort be a poor choice?",
    "options": [
      "When keys repeat",
      "Whenever n is small",
      "When R is huge compared with n"
    ],
    "correct": 2,
    "why": "The range table costs O(R) initialization and storage even for a tiny input."
  }
];
  const modes={
  "stable": {
    "label": "Stable record placement · cumulative ends",
    "fields": [
      "nums"
    ]
  },
  "rebuild": {
    "label": "Rebuild numeric keys · frequencies only",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Negative offset",
    "mode": "stable",
    "values": {
      "nums": "2,-1,2,0"
    }
  },
  {
    "label": "Rebuild bare keys",
    "mode": "rebuild",
    "values": {
      "nums": "2,-1,2,0"
    }
  },
  {
    "label": "Sparse range cost",
    "mode": "stable",
    "values": {
      "nums": "0,15,0"
    }
  }
];
  window.CountingSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples,validate};
  function boot(){K.mount({id:"counting-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
