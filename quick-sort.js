(() => {
  'use strict';
  const K=window.DSALesson;
  const codes={lomuto:`def quick_sort(values):
    nums = list(values)  # Deterministic last pivot; worst case is quadratic.
    def sort(lo, hi):
        if lo >= hi:
            return
        pivot = nums[hi]
        boundary = lo
        for scan in range(lo, hi):
            if nums[scan] < pivot:
                nums[boundary], nums[scan] = nums[scan], nums[boundary]
                boundary += 1
        nums[boundary], nums[hi] = nums[hi], nums[boundary]
        sort(lo, boundary - 1)
        sort(boundary + 1, hi)
    sort(0, len(nums) - 1)
    return nums`.split('\n'),threeway:`def quick_sort(values):
    nums = list(values)  # Three-way partition skips the equal block on recursion.
    def sort(lo, hi):
        if lo >= hi:
            return
        pivot = nums[hi]
        less, scan, greater = lo, lo, hi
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
        sort(lo, less - 1)
        sort(greater + 1, hi)
    sort(0, len(nums) - 1)
    return nums`.split('\n')};
  function record(mode,values){
    const s=window.SortLab.create(mode,values,codes),a=s.nums,n=a.length,fixed=new Set();
    s.emit(codes[mode][1].trim(),'Copy the input. Each partition will exclude a correctly placed pivot or equal block.');
    function sort(lo,hi){
      s.enter();s.context=`sort inclusive [${lo},${hi}]`;s.emit('if lo >= hi:','Stop on an empty or singleton partition.',{done:[...fixed]});
      if(lo>=hi){if(lo===hi)fixed.add(lo);s.leave();return;}
      s.phases++;const pivot=a[hi];s.context=`[${lo},${hi}], pivot value=${pivot}`;
      s.emit('pivot = nums[hi]','Save the pivot value before exchanges can move its original cell.',{checking:[hi],done:[...fixed]});
      if(mode==='lomuto'){
        let boundary=lo;
        for(let scan=lo;scan<hi;scan++){
          s.comparisons++;s.context=`[${lo},${hi}], pivot=${pivot}, boundary=${boundary}, scan=${scan}`;
          s.emit('if nums[scan] < pivot:','Keep values < pivot before boundary; equals stay on the other side.',{checking:[scan],done:[...fixed]});
          if(a[scan]<pivot){s.swap(boundary,scan);s.emit('nums[boundary], nums[scan] = nums[scan], nums[boundary]','Exchange into the less-than region; even a self-swap executes two list writes.',{changing:[boundary,scan],done:[...fixed]});boundary++;}
        }
        s.swap(boundary,hi);fixed.add(boundary);s.context=`[${lo},${hi}], pivot=${pivot}, boundary=${boundary}`;s.emit('nums[boundary], nums[hi] = nums[hi], nums[boundary]','Place the pivot between the two regions; its final index is fixed.',{changing:[boundary,hi],done:[...fixed]});sort(lo,boundary-1);sort(boundary+1,hi);
      }else{
        let less=lo,scan=lo,greater=hi;
        while(scan<=greater){
          s.context=`[${lo},${hi}], pivot=${pivot}, less=${less}, scan=${scan}, greater=${greater}`;
          s.comparisons++;s.emit('if nums[scan] < pivot:','Test the next unknown value against the saved pivot.',{checking:[scan],done:[...fixed]});
          if(a[scan]<pivot){s.swap(less,scan);s.emit('nums[less], nums[scan] = nums[scan], nums[less]','Grow the less-than region.',{changing:[less,scan],done:[...fixed]});less++;scan++;}
          else{s.comparisons++;s.emit('elif nums[scan] > pivot:','If it is not smaller, test whether it is greater.',{checking:[scan],done:[...fixed]});
            if(a[scan]>pivot){s.swap(scan,greater);s.emit('nums[scan], nums[greater] = nums[greater], nums[scan]','Move a greater value right. Recheck the newly arrived value at scan.',{changing:[scan,greater],done:[...fixed]});greater--;}
            else{scan++;s.context=`[${lo},${hi}], pivot=${pivot}, less=${less}, scan=${scan}, greater=${greater}`;s.emit('scan += 1  # Equal to pivot.','This value equals the pivot; grow the equal region.',{done:[...fixed]});}
          }
        }
        for(let i=less;i<=greater;i++)fixed.add(i);
        s.context=`[${lo},${hi}], pivot=${pivot}, final equal block [${less},${greater}]`;
        s.emit('sort(lo, less - 1)','The equal block is final. Recurse only into the smaller and greater regions.',{done:[...fixed]});sort(lo,less-1);sort(greater+1,hi);
      }
      s.leave();
    }
    sort(0,n-1);s.context='All partitions complete';s.emit('return nums','Return the sorted copy. Partition exchanges do not promise stability.',{finished:true});return s.steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "majority",
    "title": "Majority Element",
    "difficulty": "Easy",
    "slug": "majority-element",
    "problem": "A nonempty integer array is guaranteed to contain a value occurring more than floor(n/2) times. Return that majority value; preserve input.",
    "brute": "Sort a copy and return the middle item: a strict majority must cover the middle sorted position.",
    "bruteCode": "def majority(values):\n    # The majority guarantee, not sorting alone, justifies the middle item.\n    if not values:\n        raise ValueError(\"nonempty majority input required\")\n    return sorted(values)[len(values) // 2]",
    "bruteCost": "O(n log n) time, O(n) auxiliary sorted copy/workspace; scalar output. Deterministic last-pivot Quicksort can make this baseline quadratic instead.",
    "optimal": "Cancel unequal votes using Boyer-Moore. A strict majority cannot be entirely canceled by all other values, so the surviving candidate is the answer.",
    "optimalCode": "def majority(values):\n    # Valid only with the stated strict-majority guarantee.\n    if not values:\n        raise ValueError(\"nonempty majority input required\")\n    candidate, balance = None, 0\n    for value in values:\n        if balance == 0:\n            candidate = value\n        balance += 1 if value == candidate else -1\n    return candidate",
    "optimalCost": "O(n) time, O(1) auxiliary state and scalar output.",
    "hints": [
      "Does a majority occupy the middle of sorted order?",
      "Pairing a majority vote with a different vote cannot eliminate all majority votes."
    ],
    "trace": [
      [
        "[2,2,1,1,1,2,2]",
        "Cancel unequal votes",
        "Candidate may change during the scan"
      ],
      [
        "Strict majority remains",
        "Four copies of 2 out of seven",
        "2"
      ]
    ],
    "edges": "Singleton, all equal, negatives. Input without a guaranteed majority needs a second validation pass.",
    "follow": "If only a plurality is promised, cancellation alone cannot identify the most frequent value."
  },
  {
    "fn": "parity_positions",
    "title": "Sort Array By Parity II",
    "difficulty": "Easy",
    "slug": "sort-array-by-parity-ii",
    "problem": "An even-length array has exactly half even and half odd integers. Return a copy where nums[i] has the same parity as i; within-group order is unrestricted.",
    "brute": "Sort by parity, then interleave the even and odd halves into a new output.",
    "bruteCode": "def parity_positions(values):\n    # Category sorting is a correct but excessive way to separate the halves.\n    ordered = sorted(values, key=lambda value: value % 2)\n    half = len(values) // 2\n    answer = [0] * len(values)\n    answer[::2], answer[1::2] = ordered[:half], ordered[half:]\n    return answer",
    "bruteCost": "O(n log n) upper-bound time, O(n) auxiliary sorted data/slices plus O(n) returned output.",
    "optimal": "Walk even-index slots until finding an odd value, then locate a misplaced even value among odd-index slots and exchange. Each pointer advances by two.",
    "optimalCode": "def parity_positions(values):\n    # Partition the two index classes instead of fully sorting values.\n    nums = list(values)\n    odd = 1\n    for even in range(0, len(nums), 2):\n        if nums[even] % 2:\n            while nums[odd] % 2:\n                odd += 2\n            nums[even], nums[odd] = nums[odd], nums[even]\n    return nums",
    "optimalCost": "O(n) time, O(n) returned copy and O(1) auxiliary pointers.",
    "hints": [
      "If an even slot is wrong, the balanced-input promise guarantees a misplaced even value elsewhere.",
      "Do both pointers need to visit every index?"
    ],
    "trace": [
      [
        "[4,2,5,7]",
        "Even index 2 contains odd 5",
        "Find even 2 at odd index 1"
      ],
      [
        "Exchange misplaced values",
        "Each index now has the right parity",
        "[4,5,2,7]"
      ]
    ],
    "edges": "Empty balanced input, already valid arrangement, negatives, zero. Odd length or unequal parity counts violate the stated contract.",
    "follow": "This is a category partition problem; stability is not required by the official problem."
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
    "fn": "smallest_range",
    "title": "Smallest Range Covering Elements from K Lists",
    "difficulty": "Hard",
    "slug": "smallest-range-covering-elements-from-k-lists",
    "problem": "Given k nonempty sorted integer lists, return the smallest closed range containing at least one value from each list. Minimize width, then lower endpoint. Reject no lists or an empty member list.",
    "brute": "Flatten (value,list-id) pairs, sort them, then slide a window until every list is represented. Shrink from the left while coverage remains complete.",
    "bruteCode": "def smallest_range(lists):\n    # Full sorted order makes covered windows consecutive.\n    if not lists or any(not row for row in lists):\n        raise ValueError(\"nonempty sorted lists required\")\n    items = sorted((value, group) for group, row in enumerate(lists) for value in row)\n    counts, covered, left = [0] * len(lists), 0, 0\n    best = (float('inf'), 0, 0)\n    for value, group in items:\n        covered += counts[group] == 0\n        counts[group] += 1\n        while covered == len(lists):\n            low, first_group = items[left]\n            best = min(best, (value - low, low, value))\n            counts[first_group] -= 1\n            covered -= counts[first_group] == 0\n            left += 1\n    return list(best[1:])",
    "bruteCost": "O(T log T) time for T total values, O(T+k) auxiliary sorted pairs/counts, two-number output.",
    "optimal": "Keep one frontier value per list in a min heap and track their maximum. Advance the list supplying the minimum: advancing any other list cannot raise the minimum or improve the current range. Stop when that list is exhausted.",
    "optimalCode": "import heapq\n\ndef smallest_range(lists):\n    # Heap holds exactly one live candidate from every list until exhaustion.\n    if not lists or any(not row for row in lists):\n        raise ValueError(\"nonempty sorted lists required\")\n    heap = [(row[0], group, 0) for group, row in enumerate(lists)]\n    heapq.heapify(heap)\n    high = max(value for value, group, index in heap)\n    best = (high - heap[0][0], heap[0][0], high)\n    while True:\n        low, group, index = heapq.heappop(heap)\n        best = min(best, (high - low, low, high))\n        index += 1\n        if index == len(lists[group]):\n            return list(best[1:])\n        value = lists[group][index]\n        high = max(high, value)\n        heapq.heappush(heap, (value, group, index))",
    "optimalCost": "O(T log(k+1)) time, O(k) auxiliary frontier heap, constant-sized output. This is a preview of multiway merge and heaps.",
    "hints": [
      "A range must retain one representative from every list.",
      "Only advancing the current minimum can improve the lower bound."
    ],
    "trace": [
      [
        "[[4,10,15,24,26],[0,9,12,20],[5,18,22,30]]",
        "Initial frontier covers [0,5]",
        "Advance the smallest frontier"
      ],
      [
        "Later frontier contains 20,22,24",
        "Width 4 beats prior candidates",
        "[20,24]"
      ]
    ],
    "edges": "One list, duplicate values, equal-width ties, negative endpoints; reject missing lists before reading row[0].",
    "follow": "If lists arrive as sorted streams, the heap frontier avoids loading the complete flattened input."
  }
];
  const practice=[
  [
    "Majority Element",
    "Easy",
    "majority-element",
    "Select a middle rank or cancel votes"
  ],
  [
    "Sort Array By Parity II",
    "Easy",
    "sort-array-by-parity-ii",
    "Partition two index classes"
  ],
  [
    "Sort Array By Parity",
    "Easy",
    "sort-array-by-parity",
    "Category boundaries replace full sorting"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "Continue only into the target-rank partition"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Partition or bucket frequency pairs"
  ],
  [
    "Sort Colors",
    "Medium",
    "sort-colors",
    "Grow less/equal/greater regions"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Choose and justify pivot assumptions"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Partition distance ranks"
  ],
  [
    "Smallest Range Covering Elements from K Lists",
    "Hard",
    "smallest-range-covering-elements-from-k-lists",
    "Sorted-window baseline versus a heap frontier"
  ],
  [
    "Median of Two Sorted Arrays",
    "Hard",
    "median-of-two-sorted-arrays",
    "Exploit sorted halves instead of reordering everything"
  ]
];
  const quiz=[
  {
    "question": "What does partitioning guarantee?",
    "options": [
      "Both sides are fully sorted",
      "Values are classified relative to a pivot",
      "All equal identities stay in order"
    ],
    "correct": 1,
    "why": "Recursion must still sort the strict subregions."
  },
  {
    "question": "After swapping a greater value with the unknown right end, scan should?",
    "options": [
      "Stay and inspect the incoming value",
      "Always advance twice",
      "Return immediately"
    ],
    "correct": 0,
    "why": "The incoming value has not yet been classified."
  },
  {
    "question": "What does three-way recursion skip?",
    "options": [
      "Every smaller value",
      "The whole array regardless of data",
      "The equal-to-pivot block"
    ],
    "correct": 2,
    "why": "That block already occupies its correct value range."
  },
  {
    "question": "What is the worst-case time of these last-pivot versions?",
    "options": [
      "Always Θ(n log n)",
      "O(n²)",
      "O(log n)"
    ],
    "correct": 1,
    "why": "Repeatedly extreme pivots produce scans of n-1,n-2,... values."
  },
  {
    "question": "Do in-place partitions make the whole recursive function O(1) auxiliary space?",
    "options": [
      "Yes, recursive frames are free",
      "Yes, if values are integers",
      "No, recursion adds up to O(n) frames here"
    ],
    "correct": 2,
    "why": "The returned copy and call stack are separate from partition-local variables."
  }
];
  const modes={
  "lomuto": {
    "label": "Lomuto · saved last pivot, strict less-than region",
    "fields": [
      "nums"
    ]
  },
  "threeway": {
    "label": "Three-way · less / equal / greater regions",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Sorted bad case",
    "mode": "lomuto",
    "values": {
      "nums": "1,2,3,4,5"
    }
  },
  {
    "label": "Equal block",
    "mode": "threeway",
    "values": {
      "nums": "2,2,2,2,2"
    }
  },
  {
    "label": "Unknown swapped in",
    "mode": "threeway",
    "values": {
      "nums": "3,1,4,2,2"
    }
  }
];
  window.QuickSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"quick-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
