(() => {
  'use strict';const K=window.DSALesson;
  const setup=`    if not 1 <= k <= len(values):
        raise ValueError("k must be in 1..n")
    nums = list(values)
    target, lo, hi = k - 1, 0, len(nums) - 1
    while lo <= hi:
        pivot = nums[hi]`;
  const codes={threeway:(`def quickselect(values, k):
${setup}
        less = scan = lo
        greater = hi
        while scan <= greater:
            if nums[scan] < pivot:
                nums[less], nums[scan] = nums[scan], nums[less]
                less += 1
                scan += 1
            elif nums[scan] > pivot:
                nums[scan], nums[greater] = nums[greater], nums[scan]
                greater -= 1
            else:
                scan += 1  # Equal to pivot.
        if target < less:
            hi = less - 1
        elif target > greater:
            lo = greater + 1
        else:
            return nums[target]`).split('\n'),lomuto:(`def quickselect(values, k):
${setup}
        boundary = lo
        for scan in range(lo, hi):
            if nums[scan] < pivot:
                nums[boundary], nums[scan] = nums[scan], nums[boundary]
                boundary += 1
        nums[boundary], nums[hi] = nums[hi], nums[boundary]
        if target == boundary:
            return nums[boundary]
        if target < boundary:
            hi = boundary - 1
        else:
            lo = boundary + 1`).split('\n')};
  function record(mode,values,k){
    if(!Object.hasOwn(codes,mode))throw new Error('Choose a selection partition.');K.validateNumbers(values);
    if(!values.length){const error=new Error('Selection needs at least one value. There is no kth element of [].');error.field='nums';throw error;}
    if(!Number.isInteger(k)||k<1||k>values.length){const error=new Error('Choose k in 1..n; duplicates occupy separate ranks.');error.field='k';throw error;}
    const nums=[...values],ids=values.map((_,i)=>i),steps=[],target=k-1;let lo=0,hi=nums.length-1,pivot=null,comparisons=0,swaps=0,partitions=0,context='';
    function exchange(i,j){[nums[i],nums[j]]=[nums[j],nums[i]];[ids[i],ids[j]]=[ids[j],ids[i]];swaps++;}
    function emit(text,caption,{checking=[],changing=[],finished=false,selected=[]}={}){
      K.capture(steps,codes[mode],text,{array:nums,values:nums,ids,k,target,lo,hi,pivot,comparisons,swaps,writes:2*swaps,partitions,finished,result:finished?nums[target]:undefined,caption,variables:`k=${k}, target index=${target}, active inclusive [${lo},${hi}], saved pivot=${pivot===null?'none':pivot}; ${context}`,
        metrics:{'Value comparisons':comparisons,'Executed exchanges':swaps,'Working-list writes':2*swaps,'Partitions tested':partitions},lanes:[
          {label:'Working partition · only the requested rank is selected; the whole list need not be sorted',values:nums,labels:ids.map((id,i)=>`index ${i} · start #${id}`),checking,changing,done:selected},
          {label:`Selected kth smallest · duplicates count as occurrences (k=${k})`,values:finished?[nums[target]]:[],emptyMessage:'No rank selected yet',done:finished?[0]:[]},
          {label:'Caller input · unchanged',values} ]});
    }
    emit('nums = list(values)','Copy input. Only the side containing target will survive each partition.');
    while(lo<=hi){pivot=nums[hi];partitions++;context='partition starts';emit('pivot = nums[hi]','Save the deterministic last pivot; worst-case work remains quadratic.',{checking:[hi]});
      if(mode==='lomuto'){
        let boundary=lo;
        for(let scan=lo;scan<hi;scan++){comparisons++;context=`boundary=${boundary}, scan=${scan}`;emit('if nums[scan] < pivot:','Classify the next value relative to the pivot.',{checking:[scan]});if(nums[scan]<pivot){exchange(boundary,scan);emit('nums[boundary], nums[scan] = nums[scan], nums[boundary]','Grow the strict less-than region; executed self-swaps count too.',{changing:[boundary,scan]});boundary++;}}
        exchange(boundary,hi);context=`boundary=${boundary}`;emit('nums[boundary], nums[hi] = nums[hi], nums[boundary]','Place one pivot at its final rank boundary.',{changing:[boundary,hi]});
        if(target===boundary){emit('return nums[boundary]','The pivot rank equals target. Return its value without sorting the other ranks.',{finished:true,selected:[target]});return steps;}
        if(target<boundary){hi=boundary-1;emit('hi = boundary - 1','Keep only the smaller side containing target.');}else{lo=boundary+1;emit('lo = boundary + 1','Keep only the greater-or-equal side containing target.');}
      }else{
        let less=lo,scan=lo,greater=hi;
        while(scan<=greater){comparisons++;context=`less=${less}, scan=${scan}, greater=${greater}`;emit('if nums[scan] < pivot:','Test the next unknown value.',{checking:[scan]});
          if(nums[scan]<pivot){exchange(less,scan);emit('nums[less], nums[scan] = nums[scan], nums[less]','Grow the less-than region.',{changing:[less,scan]});less++;scan++;}
          else{comparisons++;emit('elif nums[scan] > pivot:','If not smaller, test whether the value is greater.',{checking:[scan]});if(nums[scan]>pivot){exchange(scan,greater);emit('nums[scan], nums[greater] = nums[greater], nums[scan]','Move a greater value right; keep scan to inspect its unknown replacement.',{changing:[scan,greater]});greater--;}
            else{scan++;context=`less=${less}, scan=${scan}, greater=${greater}`;emit('scan += 1  # Equal to pivot.','The value belongs to the equal block.');}}
        }
        context=`final equal block [${less},${greater}]`;
        if(target<less){hi=less-1;emit('hi = less - 1','Target lies strictly left of the equal block.');}
        else if(target>greater){lo=greater+1;emit('lo = greater + 1','Target lies strictly right of the equal block.');}
        else{emit('return nums[target]','Target is inside the equal block. Its value is selected; other regions need no sorting.',{finished:true,selected:Array.from({length:greater-less+1},(_,i)=>less+i)});return steps;}
      }
    }
    throw new Error('Selection invariant failed.');
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "kth_stream",
    "title": "Kth Largest Element in a Stream",
    "difficulty": "Easy",
    "slug": "kth-largest-element-in-a-stream",
    "problem": "For k>=1, initial values and subsequent arrivals, return the kth largest occurrence after each arrival. This helper returns None until k values exist and preserves both input lists.",
    "brute": "Append each arrival to a saved history, sort the entire history, then read its kth largest value.",
    "bruteCode": "def kth_stream(k, initial, arrivals):\n    # Keeping full history repeats complete ordering on every arrival.\n    if k < 1:\n        raise ValueError(\"k must be positive\")\n    history, answer = list(initial), []\n    for value in arrivals:\n        history.append(value)\n        answer.append(sorted(history)[-k] if len(history) >= k else None)\n    return answer",
    "bruteCost": "O(q N log(N+1)) upper-bound time for q arrivals and final history size N, O(N) auxiliary history/sorting plus O(q) output.",
    "optimal": "Maintain a min heap of at most k largest occurrences. Its root is the kth largest once the heap has k members; smaller arrivals do not change the retained top k.",
    "optimalCode": "import heapq\n\ndef kth_stream(k, initial, arrivals):\n    # Dynamic ranking needs a maintained structure, unlike one-shot Quickselect.\n    if k < 1:\n        raise ValueError(\"k must be positive\")\n    heap, answer = [], []\n    for value in initial:\n        if len(heap) < k:\n            heapq.heappush(heap, value)\n        elif value > heap[0]:\n            heapq.heapreplace(heap, value)\n    for value in arrivals:\n        if len(heap) < k:\n            heapq.heappush(heap, value)\n        elif value > heap[0]:\n            heapq.heapreplace(heap, value)\n        answer.append(heap[0] if len(heap) == k else None)\n    return answer",
    "optimalCost": "O((n+q) log(k+1)) time for n initial values, O(min(k,n+q)) auxiliary heap plus O(q) output.",
    "hints": [
      "A one-shot partition does not maintain ranks after future insertions.",
      "The kth largest is the minimum of the retained top k."
    ],
    "trace": [
      [
        "k=3, initial=[4,5,8,2]",
        "Retain [4,5,8]",
        "Arrival 3 leaves kth=4"
      ],
      [
        "Arrivals [5,10,9,4]",
        "Replace retained minima as needed",
        "Full answer [4,5,5,8,8] including first arrival 3"
      ]
    ],
    "edges": "Duplicates count, negative values, k=1, fewer than k accumulated values, empty arrivals.",
    "follow": "Quickselect can initialize a large static top-k partition, but a heap is useful for ongoing updates."
  },
  {
    "fn": "max_subsequence",
    "title": "Find Subsequence of Length K With the Largest Sum",
    "difficulty": "Easy",
    "slug": "find-subsequence-of-length-k-with-the-largest-sum",
    "problem": "Return a length-k subsequence with maximum sum, preserving input order. Require 0<=k<=n; ties select the lexicographically earliest original index tuple in this helper.",
    "brute": "Enumerate all k-index combinations, compare their sums, and retain the earliest index tuple on ties.",
    "bruteCode": "from itertools import combinations\n\ndef max_subsequence(values, k):\n    # Combinations preserve input index order for every candidate subsequence.\n    chosen = max(combinations(range(len(values)), k),\n                 key=lambda ids: (sum(values[i] for i in ids), tuple(-i for i in ids)))\n    return [values[i] for i in chosen]",
    "bruteCost": "O(C(n,k)(k+1)) time, O(k) live candidate/auxiliary tuple storage plus O(k) output; exponential candidate count is possible.",
    "optimal": "Select the k largest (value,-index) keys using a bounded heap, then sort only the selected indices to restore subsequence order. Selected-value ranking and required output order are different contracts.",
    "optimalCode": "import heapq\n\ndef max_subsequence(values, k):\n    # Earlier indices win equal-value selection ties, then index order restores a subsequence.\n    chosen = heapq.nlargest(k, range(len(values)), key=lambda i: (values[i], -i))\n    return [values[i] for i in sorted(chosen)]",
    "optimalCost": "For k>=1, O(n log(k+1)+k log(k+1)) time upper bound, O(k) auxiliary indices plus O(k) output. k=0 returns [] in O(1) time.",
    "hints": [
      "Selecting largest values does not permit reordering their original positions.",
      "Carry indices through selection; restore order only after choosing the survivors."
    ],
    "trace": [
      [
        "[-1,-2,3,4], k=3",
        "Select indices 3,2,0 by value priority",
        "Their values sum to 6"
      ],
      [
        "Restore index order [0,2,3]",
        "Output remains a subsequence",
        "[-1,3,4]"
      ]
    ],
    "edges": "k=0/n, all negative, duplicate boundary values, ties with different possible index tuples.",
    "follow": "Partition-based selection can choose the value threshold, but equal-threshold indices still need a clear tie policy."
  },
  {
    "fn": "quick_kth",
    "title": "Kth Largest Element in an Array",
    "difficulty": "Medium",
    "slug": "kth-largest-element-in-an-array",
    "problem": "Return the kth largest occurrence, counting duplicates, without changing input; require 1<=k<=n.",
    "brute": "Sort the entire input copy, then read position n-k.",
    "bruteCode": "def quick_kth(values, k):\n    # Full ordering does more work than selecting one rank needs.\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    return sorted(values)[-k]",
    "bruteCost": "O(n log n) time, O(n) auxiliary sorting copy/workspace and scalar output.",
    "optimal": "Randomly choose a pivot and three-way partition. Continue only in the region containing rank n-k; if that rank lies inside the equal block, return the pivot.",
    "optimalCode": "from random import randrange\n\ndef quick_kth(values, k):\n    # Random pivots support expected linear work; worst case remains quadratic.\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    nums = list(values)\n    target, lo, hi = len(nums) - k, 0, len(nums) - 1\n    while lo <= hi:\n        pivot = nums[randrange(lo, hi + 1)]\n        less = scan = lo\n        greater = hi\n        while scan <= greater:\n            if nums[scan] < pivot:\n                nums[less], nums[scan] = nums[scan], nums[less]\n                less += 1\n                scan += 1\n            elif nums[scan] > pivot:\n                nums[scan], nums[greater] = nums[greater], nums[scan]\n                greater -= 1\n            else:\n                scan += 1\n        if target < less:\n            hi = less - 1\n        elif target > greater:\n            lo = greater + 1\n        else:\n            return pivot",
    "optimalCost": "Expected O(n) time over uniform independent pivot choices; O(n²) worst case. O(n) auxiliary copy and O(1) iterative partition state, scalar output.",
    "hints": [
      "Only one partition can contain the requested rank.",
      "A whole equal block can answer many ranks at once."
    ],
    "trace": [
      [
        "[3,2,1,5,6,4], k=2",
        "Ascending target index is 4",
        "Partition around any chosen pivot"
      ],
      [
        "Discard regions excluding target",
        "Final target value is independent of pivot choices",
        "5"
      ]
    ],
    "edges": "k=1/n, all equal, duplicates, negatives, invalid k. Randomness changes traces but not the result.",
    "follow": "For a worst-case guarantee, selection by medians needs a more involved pivot strategy."
  },
  {
    "fn": "closest_points",
    "title": "K Closest Points to Origin",
    "difficulty": "Medium",
    "slug": "k-closest-points-to-origin",
    "problem": "Return k points closest to (0,0), preserving the input. Here ties use original input order and results are ordered by squared distance then original position; require 0 <= k <= n.",
    "brute": "Repeatedly select the closest remaining point using (squared distance, original index) as the key.",
    "bruteCode": "def closest_points(points, k):\n    # Decorate with original indices to give distance ties a clear contract.\n    if not 0 <= k <= len(points):\n        raise ValueError(\"k out of range\")\n    order = list(range(len(points)))\n    key = lambda i: (points[i][0] ** 2 + points[i][1] ** 2, i)\n    for start in range(k):\n        best = min(range(start, len(order)), key=lambda j: key(order[j]))\n        order[start], order[best] = order[best], order[start]\n    return [list(points[i]) for i in order[:k]]",
    "bruteCost": "O(n + nk) time including the index copy, O(n) auxiliary indices and O(k) returned points. Even k=0 initializes the index list.",
    "optimal": "Use randomized three-way Quickselect on decorated point indices, keeping only the side containing rank k-1. Then order the selected k by the helper’s deterministic distance/index key.",
    "optimalCode": "from random import randrange\n\ndef closest_points(points, k):\n    # Partition indices so point records and input ordering remain untouched.\n    if not 0 <= k <= len(points):\n        raise ValueError(\"k out of range\")\n    if k == 0:\n        return []\n    order = list(range(len(points)))\n    key = lambda i: (points[i][0] ** 2 + points[i][1] ** 2, i)\n    lo, hi = 0, len(order) - 1\n    while lo <= hi:\n        pivot = key(order[randrange(lo, hi + 1)])\n        less = scan = lo\n        greater = hi\n        while scan <= greater:\n            if key(order[scan]) < pivot:\n                order[less], order[scan] = order[scan], order[less]\n                less += 1\n                scan += 1\n            elif key(order[scan]) > pivot:\n                order[scan], order[greater] = order[greater], order[scan]\n                greater -= 1\n            else:\n                scan += 1\n        if k - 1 < less:\n            hi = less - 1\n        elif k - 1 > greater:\n            lo = greater + 1\n        else:\n            break\n    return [list(points[i]) for i in sorted(order[:k], key=key)]",
    "optimalCost": "Expected O(n + k log(k+1)) time under uniform randomized pivots, O(n² + k log(k+1)) worst case, O(n) auxiliary indices/sorting plus O(k) returned points. k=0 exits in constant time.",
    "hints": [
      "Compare squared distances, not coordinates separately.",
      "Only k candidates must survive; the rest need no full ordering."
    ],
    "trace": [
      [
        "[[1,3],[-2,2]], k=1",
        "Squared distances 10 and 8",
        "Select index 1"
      ],
      [
        "Return a point copy",
        "Input stays intact",
        "[[-2,2]]"
      ]
    ],
    "edges": "k=0/n, origin, duplicate coordinates, equal distances, negative coordinates.",
    "follow": "If the caller accepts any tie order, a partition-based selection can avoid sorting the retained k values."
  },
  {
    "fn": "median_two",
    "title": "Median of Two Sorted Arrays",
    "difficulty": "Hard",
    "slug": "median-of-two-sorted-arrays",
    "problem": "Return the median of two sorted integer lists with at least one combined value. Reject two empty lists; preserve both inputs.",
    "brute": "Merge into one ordered list, then read its middle value(s).",
    "bruteCode": "def median_two(a, b):\n    # Merge into one ordered list, then read its middle value(s).\n    if not a and not b:\n        raise ValueError(\"combined input must be nonempty\")\n    merged = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            merged.append(a[i]); i += 1\n        else:\n            merged.append(b[j]); j += 1\n    merged.extend(a[i:]); merged.extend(b[j:])\n    mid = len(merged) // 2\n    return merged[mid] if len(merged) % 2 else (merged[mid - 1] + merged[mid]) / 2",
    "bruteCost": "O(m+n) time and O(m+n) auxiliary merged storage; scalar median output.",
    "optimal": "Binary-search a partition of the shorter array. Together the left partitions hold half the combined values; valid cross-boundary inequalities identify the median.",
    "optimalCode": "def median_two(a, b):\n    # Binary-search a partition of the shorter array.\n    if not a and not b:\n        raise ValueError(\"combined input must be nonempty\")\n    if len(a) > len(b):\n        a, b = b, a\n    m, n = len(a), len(b)\n    left_size = (m + n + 1) // 2\n    lo, hi = 0, m\n    while lo <= hi:\n        i = (lo + hi) // 2\n        j = left_size - i\n        a_left = a[i - 1] if i else float(\"-inf\")\n        a_right = a[i] if i < m else float(\"inf\")\n        b_left = b[j - 1] if j else float(\"-inf\")\n        b_right = b[j] if j < n else float(\"inf\")\n        if a_left <= b_right and b_left <= a_right:\n            if (m + n) % 2:\n                return max(a_left, b_left)\n            return (max(a_left, b_left) + min(a_right, b_right)) / 2\n        if a_left > b_right:\n            hi = i - 1\n        else:\n            lo = i + 1\n    raise ValueError(\"sorted inputs are required\")",
    "optimalCost": "O(log(min(m,n)+1)) time and O(1) auxiliary state, scalar output. Sortedness is a caller precondition; checking it would add O(m+n) work.",
    "hints": [
      "How many values belong on the combined left side?",
      "Which cross-boundary violation tells you the partition is too far right?"
    ],
    "trace": [
      [
        "a=[1,3], b=[2]",
        "Search the shorter [2]; choose left [2] and [1]",
        "Left max 2"
      ],
      [
        "Combined length odd",
        "All left values <= all right values",
        "Median 2"
      ]
    ],
    "edges": "One empty array, unequal lengths, duplicates, negative values, odd/even totals and empty-combined rejection.",
    "follow": "Infinity sentinels represent missing boundaries, not actual input values; the comparisons must be non-strict for duplicates."
  }
];
  const practice=[
  [
    "Kth Largest Element in a Stream",
    "Easy",
    "kth-largest-element-in-a-stream",
    "Static rank selection differs from maintained updates"
  ],
  [
    "Find Subsequence of Length K With the Largest Sum",
    "Easy",
    "find-subsequence-of-length-k-with-the-largest-sum",
    "Select by value, restore index order"
  ],
  [
    "Third Maximum Number",
    "Easy",
    "third-maximum-number",
    "Distinct ranks versus occurrence ranks"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "Keep only one partition"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Distance threshold with original point records"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Rank frequency pairs"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "One rank does less than complete ordering"
  ],
  [
    "Wiggle Sort II",
    "Medium",
    "wiggle-sort-ii",
    "A median separates strict alternating groups"
  ],
  [
    "Median of Two Sorted Arrays",
    "Hard",
    "median-of-two-sorted-arrays",
    "Exploit existing order instead of discarding it"
  ],
  [
    "Find Median from Data Stream",
    "Hard",
    "find-median-from-data-stream",
    "Two heaps maintain a changing median"
  ]
];
  const quiz=[
  {
    "question": "Which zero-based index is the kth smallest rank?",
    "options": [
      "k",
      "k-1",
      "n-k-1"
    ],
    "correct": 1,
    "why": "Ranks start at one while list indices start at zero."
  },
  {
    "question": "After a completed partition, Quickselect processes which side?",
    "options": [
      "Both sides always",
      "Neither side ever",
      "Only the side containing target"
    ],
    "correct": 2,
    "why": "A rank request does not require sorting unrelated regions."
  },
  {
    "question": "How are equal values counted?",
    "options": [
      "As separate occurrences",
      "As one distinct rank only",
      "They are removed"
    ],
    "correct": 0,
    "why": "Order-statistic ranks count array positions, including duplicates."
  },
  {
    "question": "What guarantees expected O(n) behavior in the standard analysis?",
    "options": [
      "The last pivot on every input",
      "A suitable randomized-pivot model",
      "Having no recursive function"
    ],
    "correct": 1,
    "why": "Iteration controls stack storage but does not prevent adverse pivot choices."
  },
  {
    "question": "Must the final working array be fully sorted?",
    "options": [
      "Yes",
      "Only if k=1",
      "No"
    ],
    "correct": 2,
    "why": "Only the selected value/rank is required; unrelated internal order may remain arbitrary."
  }
];
  const modes={
  "threeway": {
    "label": "Three-way selection · skip equal block",
    "fields": [
      "nums",
      "k"
    ]
  },
  "lomuto": {
    "label": "Lomuto selection · fix one pivot",
    "fields": [
      "nums",
      "k"
    ]
  }
};
  const samples=[
  {
    "label": "Third smallest",
    "mode": "threeway",
    "values": {
      "nums": "7,2,5,3,5,1",
      "k": "3"
    }
  },
  {
    "label": "Equal block",
    "mode": "threeway",
    "values": {
      "nums": "2,2,2,2,2",
      "k": "3"
    }
  },
  {
    "label": "Last-pivot bad case",
    "mode": "lomuto",
    "values": {
      "nums": "1,2,3,4,5",
      "k": "1"
    }
  }
];
  window.QuickselectLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"quickselect",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers),read("k",text=>K.integer(text,1,16)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
