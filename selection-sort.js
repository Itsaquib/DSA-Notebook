(() => {
  'use strict';
  const K=window.DSALesson;
  const codes={swap:`def selection_sort(values):
    nums = list(values)  # Output copy; selection itself uses constant working state.
    for start in range(len(nums) - 1):
        best = start
        for scan in range(start + 1, len(nums)):
            if nums[scan] < nums[best]:
                best = scan
        if best != start:
            nums[start], nums[best] = nums[best], nums[start]
    return nums`.split('\n'),stable:`def selection_sort(values):
    nums = list(values)  # Output copy; move the first minimum without crossing equal keys.
    for start in range(len(nums) - 1):
        best = start
        for scan in range(start + 1, len(nums)):
            if nums[scan] < nums[best]:
                best = scan
        if best != start:
            key = nums[best]
            while best > start:
                nums[best] = nums[best - 1]
                best -= 1
            nums[start] = key
    return nums`.split('\n')};
  function record(mode,values){
    const s=window.SortLab.create(mode,values,codes),a=s.nums,ids=s.ids,n=a.length;
    s.emit(codes[mode][1].trim(),'Create the output copy. A finished prefix will grow from the left.');
    for(let start=0;start<n-1;start++){
      s.phases++;let best=start;const done=Array.from({length:start},(_,i)=>i);
      s.context=`start=${start}, best=${best}`;s.emit('best = start','Start by treating the first unfinished value as a candidate minimum.',{checking:[best],done});
      for(let scan=start+1;scan<n;scan++){
        s.comparisons++;s.context=`start=${start}, best=${best}, scan=${scan}`;
        s.emit('if nums[scan] < nums[best]:',`Compare ${a[scan]} with the current minimum ${a[best]}.`,{checking:[scan,best],done});
        if(a[scan]<a[best]){best=scan;s.context=`start=${start}, best=${best}`;s.emit('best = scan','Remember the smaller value; no list value moves yet.',{checking:[best],done});}
      }
      s.emit('if best != start:',best===start?'The minimum is already at the boundary; avoid a self-swap.':'Move the chosen minimum to the boundary.',{checking:[best,start],done});
      if(best!==start){
        if(mode==='swap'){s.swap(start,best);s.emit('nums[start], nums[best] = nums[best], nums[start]','Exchange the boundary and minimum. A long exchange can reverse equal identities.',{changing:[start,best],done});}
        else{
          s.held={value:a[best],id:ids[best]};s.emit('key = nums[best]','Hold the first minimum while shifting the intervening block right.',{checking:[best],done});
          while(best>start){a[best]=a[best-1];ids[best]=ids[best-1];s.writes++;s.context=`start=${start}, best=${best}, held key=${s.held.value}`;s.emit('nums[best] = nums[best - 1]','Shift one value right without reversing its peers.',{changing:[best],done});best--;}
          a[start]=s.held.value;ids[start]=s.held.id;s.writes++;s.held=null;s.context=`start=${start}, best=${best}`;s.emit('nums[start] = key','Place the held minimum; equal identities keep their order.',{changing:[start],done});
        }
      }
    }
    s.context='Every prefix boundary is correct';s.emit('return nums','Return the sorted copy. The caller input was preserved.',{finished:true});return s.steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "minimum_difference",
    "title": "Minimum Absolute Difference",
    "difficulty": "Easy",
    "slug": "minimum-absolute-difference",
    "problem": "Given distinct integers, return every increasing pair with the smallest absolute difference, ordered lexicographically. Fewer than two values returns an empty list here; preserve input.",
    "brute": "Compare every unordered pair. Keep only pairs achieving the smallest gap, then order the answer.",
    "bruteCode": "def minimum_difference(values):\n    # All pairs are a direct answer oracle, but there are quadratically many.\n    best, answer = float('inf'), []\n    for i in range(len(values)):\n        for j in range(i + 1, len(values)):\n            pair = sorted((values[i], values[j]))\n            gap = pair[1] - pair[0]\n            if gap < best:\n                best, answer = gap, [pair]\n            elif gap == best:\n                answer.append(pair)\n    return sorted(answer)",
    "bruteCost": "O(n² + r log r) time, O(r) returned pairs; r <= n-1 for distinct inputs. Constant loop state beyond the result.",
    "optimal": "After an O(n log n) library sort, only adjacent pairs can achieve the minimum gap: any intervening distinct value makes a nonadjacent gap larger. Selection sort would establish the same order but retain quadratic time.",
    "optimalCode": "def minimum_difference(values):\n    # In sorted distinct data, a minimum-gap pair must be adjacent.\n    nums = sorted(values)\n    if len(nums) < 2:\n        return []\n    best = min(nums[i] - nums[i - 1] for i in range(1, len(nums)))\n    return [[nums[i - 1], nums[i]] for i in range(1, len(nums))\n            if nums[i] - nums[i - 1] == best]",
    "optimalCost": "O(n log n) time, O(n) auxiliary sorted copy/sorting workspace, plus O(r) returned pairs.",
    "hints": [
      "Could a nonadjacent pair beat both gaps around an intervening value?",
      "Do not replace the quadratic selection baseline with the same algorithm under another name."
    ],
    "trace": [
      [
        "[4,2,1,3]",
        "Sort to [1,2,3,4]",
        "Every adjacent gap is 1"
      ],
      [
        "Scan neighbors",
        "Keep all three ties",
        "[[1,2],[2,3],[3,4]]"
      ]
    ],
    "edges": "Distinct values are the official contract; negatives and two-item input are valid. Empty/singleton return [] in this helper.",
    "follow": "For already sorted input, the neighbor scan needs linear time."
  },
  {
    "fn": "parity_partition",
    "title": "Sort Array By Parity",
    "difficulty": "Easy",
    "slug": "sort-array-by-parity",
    "problem": "Return all even integers before all odd integers, in any order within each group. This helper preserves the caller input.",
    "brute": "Repeatedly locate the next even value and exchange it into the front, like selection by category rather than magnitude.",
    "bruteCode": "def parity_partition(values):\n    # Repeated suffix scans select one even value at a time.\n    nums = list(values)\n    write = 0\n    while write < len(nums):\n        found = next((i for i in range(write, len(nums)) if nums[i] % 2 == 0), None)\n        if found is None:\n            break\n        nums[write], nums[found] = nums[found], nums[write]\n        write += 1\n    return nums",
    "bruteCost": "O(n²) worst-case suffix scans, O(n) returned copy and O(1) additional state.",
    "optimal": "Use two boundaries: skip valid evens on the left and valid odds on the right, then exchange the two misplaced values. Each boundary only moves inward.",
    "optimalCode": "def parity_partition(values):\n    # Partition categories; full numerical sorting would do unnecessary work.\n    nums = list(values)\n    left, right = 0, len(nums) - 1\n    while left < right:\n        if nums[left] % 2 == 0:\n            left += 1\n        elif nums[right] % 2:\n            right -= 1\n        else:\n            nums[left], nums[right] = nums[right], nums[left]\n            left += 1\n            right -= 1\n    return nums",
    "optimalCost": "O(n) time, O(n) returned copy and O(1) additional state. Neither method promises stable group order.",
    "hints": [
      "The required order compares categories, not numeric magnitudes.",
      "What is already guaranteed outside the two boundaries?"
    ],
    "trace": [
      [
        "[3,1,2,4]",
        "Exchange misplaced 3 and 4",
        "[4,1,2,3]"
      ],
      [
        "Move boundaries",
        "Exchange 1 and 2",
        "[4,2,1,3]"
      ]
    ],
    "edges": "Empty, all odd, all even, negatives, and zero. Validate categories and multiset, not one specific valid ordering.",
    "follow": "A stable partition can use a returned list of evens followed by odds, also O(n) time but more copied storage."
  },
  {
    "fn": "kth_largest",
    "title": "Kth Largest Element in an Array",
    "difficulty": "Medium",
    "slug": "kth-largest-element-in-an-array",
    "problem": "Return the kth largest occurrence, counting duplicates; require 1 <= k <= len(values). Preserve input.",
    "brute": "Perform k maximum-selection passes and read the last selected value. Duplicates occupy separate positions.",
    "bruteCode": "def kth_largest(values, k):\n    # A selected descending prefix contains the largest occurrences.\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    nums = list(values)\n    for start in range(k):\n        best = start\n        for scan in range(start + 1, len(nums)):\n            if nums[scan] > nums[best]:\n                best = scan\n        nums[start], nums[best] = nums[best], nums[start]\n    return nums[k - 1]",
    "bruteCost": "O(nk) time, O(n) auxiliary copy, scalar output.",
    "optimal": "Maintain a min heap of the largest k occurrences seen so far. Once full, replace its minimum only when a larger value arrives; the root is the kth largest.",
    "optimalCode": "import heapq\n\ndef kth_largest(values, k):\n    # The heap root is the smallest member of the retained top k.\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    heap = list(values[:k])\n    heapq.heapify(heap)\n    for index in range(k, len(values)):\n        value = values[index]\n        if value > heap[0]:\n            heapq.heapreplace(heap, value)\n    return heap[0]",
    "optimalCost": "O(n log(k+1)) time and O(k) auxiliary heap; scalar output. Heap construction costs O(k), and later updates cost O(log k).",
    "hints": [
      "Do duplicates count as separate occurrences? Yes.",
      "The top-k set needs only its smallest retained member at the root."
    ],
    "trace": [
      [
        "[3,2,1,5,6,4], k=2",
        "Keep two largest occurrences",
        "Heap ends with 5 and 6"
      ],
      [
        "Read root",
        "The smaller retained value is second largest",
        "5"
      ]
    ],
    "edges": "k=1, k=n, duplicate maxima, negatives; invalid k raises ValueError.",
    "follow": "Quickselect later avoids ordering the selected side, with expected linear time under random pivot assumptions."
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
    "optimal": "Use heapq.nsmallest to retain only k decorated candidates, then return their points. Squared distance preserves ordering without square roots.",
    "optimalCode": "import heapq\n\ndef closest_points(points, k):\n    # Generator avoids a full decorated copy; selected indices are sorted by key.\n    if not 0 <= k <= len(points):\n        raise ValueError(\"k out of range\")\n    order = heapq.nsmallest(k, range(len(points)),\n                           key=lambda i: (points[i][0] ** 2 + points[i][1] ** 2, i))\n    return [list(points[i]) for i in order]",
    "optimalCost": "For k=0, O(1) time and empty output. For k>=1, O(n log(k+1) + k log(k+1)) upper-bound time, O(k) retained candidates plus O(k) returned points; the library may sort when k>=n.",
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
    "fn": "missing_positive",
    "title": "First Missing Positive",
    "difficulty": "Hard",
    "slug": "first-missing-positive",
    "problem": "Return the smallest missing positive integer. The improved solution may rearrange the input to meet the official constant-auxiliary-space requirement; copy first if preservation is required.",
    "brute": "Selection-sort a copy, then advance a wanted positive value while ignoring negatives and duplicates.",
    "bruteCode": "def missing_positive(values):\n    # Full selection order is a correct but quadratic baseline.\n    nums = list(values)\n    for start in range(len(nums)):\n        best = min(range(start, len(nums)), key=nums.__getitem__)\n        nums[start], nums[best] = nums[best], nums[start]\n    wanted = 1\n    for value in nums:\n        if value == wanted:\n            wanted += 1\n    return wanted",
    "bruteCost": "O(n²) time and O(n) auxiliary copied list; scalar output. The improved cyclic-placement version mutates its input.",
    "optimal": "Place a relevant value v in slot v-1, avoiding duplicate swaps. A final linear scan finds the first slot not holding its expected positive value.",
    "optimalCode": "def missing_positive(nums):\n    # Place a relevant value v in slot v-1, avoiding duplicate swaps.\n    n = len(nums)\n    index = 0\n    while index < n:\n        value = nums[index]\n        if 1 <= value <= n and nums[value - 1] != value:\n            nums[index], nums[value - 1] = nums[value - 1], nums[index]\n        else:\n            index += 1\n    for index, value in enumerate(nums):\n        if value != index + 1:\n            return index + 1\n    return n + 1",
    "optimalCost": "O(n) time: each successful swap fixes a value in its home slot, then scans advance. O(1) auxiliary space with input mutation; copying to preserve input adds O(n).",
    "hints": [
      "Only values 1..n can affect which of the first n positive integers is absent.",
      "Avoid swapping identical values forever."
    ],
    "trace": [
      [
        "[3,4,-1,1]",
        "Place 1,3,4 into their home indices",
        "[1,-1,3,4]"
      ],
      [
        "Scan expected values 1,2,...",
        "Slot 1 does not hold 2",
        "Return 2"
      ]
    ],
    "edges": "Empty, duplicates, zero/negatives, all 1..n present and out-of-range large values.",
    "follow": "Selection sorting orders far more than this problem needs. The answer lies in 1..n+1, so valid values can address their own home slots."
  }
];
  const practice=[
  [
    "Minimum Absolute Difference",
    "Easy",
    "minimum-absolute-difference",
    "Neighbor gaps after ordering"
  ],
  [
    "Sort Array By Parity",
    "Easy",
    "sort-array-by-parity",
    "Select categories, then replace scans with boundaries"
  ],
  [
    "Third Maximum Number",
    "Easy",
    "third-maximum-number",
    "Track distinct extreme values"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "Partial selection versus a top-k heap"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Select by squared-distance keys"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Compare quadratic and scalable sorting"
  ],
  [
    "Sort Colors",
    "Medium",
    "sort-colors",
    "A bounded category partition"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Rank frequency candidates"
  ],
  [
    "First Missing Positive",
    "Hard",
    "first-missing-positive",
    "Replace unnecessary sorting with home-slot placement"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Preserve original indices while ordering"
  ]
];
  const quiz=[
  {
    "question": "After a completed selection pass, which region is final?",
    "options": [
      "A left prefix",
      "An arbitrary middle region",
      "Only the original maximum"
    ],
    "correct": 0,
    "why": "Each pass places a minimum of the remaining suffix at its next final prefix position."
  },
  {
    "question": "How many value comparisons does a sorted n-item input need here?",
    "options": [
      "n-1",
      "n(n-1)/2",
      "Zero"
    ],
    "correct": 1,
    "why": "The suffix scans run in full regardless of existing order."
  },
  {
    "question": "Why can ordinary selection be unstable?",
    "options": [
      "It uses extra memory",
      "A minimum cannot be found",
      "A long exchange can cross equal identities"
    ],
    "correct": 2,
    "why": "Strict comparison chooses the first minimum but cannot prevent the displaced boundary value crossing a peer."
  },
  {
    "question": "Stable mode replaces a long exchange with what?",
    "options": [
      "Hold the minimum, shift the block, insert it",
      "Sort the values by identity",
      "Discard duplicate values"
    ],
    "correct": 0,
    "why": "Relative order within the shifted block stays intact."
  },
  {
    "question": "What does the writes counter exclude?",
    "options": [
      "Working-list shift assignments",
      "Two assignments of an actual exchange",
      "Output-copy initialization and recorder snapshots"
    ],
    "correct": 2,
    "why": "Counters isolate sorting movements; real initialization and teaching storage still have costs."
  }
];
  const modes={
  "swap": {
    "label": "Ordinary selection · one exchange per pass at most",
    "fields": [
      "nums"
    ]
  },
  "stable": {
    "label": "Stable selection · hold minimum and shift",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Equal identities",
    "mode": "swap",
    "values": {
      "nums": "2,2,1"
    }
  },
  {
    "label": "Stable selection",
    "mode": "stable",
    "values": {
      "nums": "2,2,1"
    }
  },
  {
    "label": "Already sorted",
    "mode": "swap",
    "values": {
      "nums": "1,2,3,4,5"
    }
  }
];
  window.SelectionSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"selection-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
