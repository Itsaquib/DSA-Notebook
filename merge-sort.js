(() => {
  'use strict';
  const K=window.DSALesson;
  const mergePython=`    def merge(lo, mid, hi):
        left, right = lo, mid
        for out in range(lo, hi):
            if left < mid and right < hi:
                if nums[left] <= nums[right]:
                    buffer[out] = nums[left]
                    left += 1
                else:
                    buffer[out] = nums[right]
                    right += 1
            elif left < mid:
                buffer[out] = nums[left]  # Remaining left run.
                left += 1
            else:
                buffer[out] = nums[right]  # Remaining right run.
                right += 1
        for out in range(lo, hi):
            nums[out] = buffer[out]`;
  const codes={topdown:(`def merge_sort(values):
    nums = list(values)  # Returned copy; the scratch buffer is separate auxiliary storage.
    buffer = [None] * len(nums)
${mergePython}
    def sort(lo, hi):
        if hi - lo <= 1:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        merge(lo, mid, hi)
    sort(0, len(nums))
    return nums`).split('\n'),bottomup:(`def merge_sort(values):
    nums = list(values)  # Returned copy; reuse one scratch buffer across all passes.
    buffer = [None] * len(nums)
${mergePython}
    width = 1
    while width < len(nums):
        for lo in range(0, len(nums), 2 * width):
            mid = min(lo + width, len(nums))
            hi = min(lo + 2 * width, len(nums))
            merge(lo, mid, hi)
        width *= 2
    return nums`).split('\n')};
  function record(mode,values){
    const s=window.SortLab.create(mode,values,codes),a=s.nums,ids=s.ids,n=a.length;
    s.buffer=Array(n).fill(null);s.bufferIds=Array(n).fill(null);
    s.emit('buffer = [None] * len(nums)','Allocate one scratch buffer. Initialization and the output copy are separate from write counters.');
    function merge(lo,mid,hi){
      s.phases++;let left=lo,right=mid;s.context=`merge [${lo},${mid}) + [${mid},${hi})`;
      s.emit('left, right = lo, mid','Both named runs are already sorted; merge their smallest remaining values.');
      for(let out=lo;out<hi;out++){
        let from,text;
        if(left<mid&&right<hi){s.comparisons++;s.emit('if nums[left] <= nums[right]:',`Compare run fronts ${a[left]} and ${a[right]}; ties choose the left run.`,{checking:[left,right]});
          if(a[left]<=a[right]){from=left++;text='buffer[out] = nums[left]';}else{from=right++;text='buffer[out] = nums[right]';}
        }else if(left<mid){from=left++;text='buffer[out] = nums[left]  # Remaining left run.';}
        else{from=right++;text='buffer[out] = nums[right]  # Remaining right run.';}
        s.buffer[out]=a[from];s.bufferIds[out]=ids[from];s.bufferWrites++;s.emit(text,'Write one selected value into scratch; the working range is unchanged until copy-back.',{checking:[from],bufferChanging:[out]});
      }
      for(let out=lo;out<hi;out++){a[out]=s.buffer[out];ids[out]=s.bufferIds[out];s.writes++;s.emit('nums[out] = buffer[out]','Copy the merged range back. This run is sorted, but later merges may move it.',{changing:[out],bufferChecking:[out]});}
    }
    if(mode==='topdown'){
      function sort(lo,hi){s.enter();s.context=`sort [${lo},${hi})`;s.emit('if hi - lo <= 1:','A zero/one-value range is already sorted.');
        if(hi-lo>1){const mid=Math.floor((lo+hi)/2);s.emit('mid = (lo + hi) // 2','Split into two strictly smaller half-open ranges.');sort(lo,mid);sort(mid,hi);merge(lo,mid,hi);}s.leave();}
      sort(0,n);
    }else{for(let width=1;width<n;width*=2){s.context=`run width=${width}`;s.emit('while width < len(nums):','Merge neighboring runs; double their width after this pass.');for(let lo=0;lo<n;lo+=2*width)merge(lo,Math.min(lo+width,n),Math.min(lo+2*width,n));}}
    s.context='All runs merged';s.emit('return nums','Return the stable sorted copy; scratch storage was auxiliary.',{finished:true});return s.steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "merge_lists",
    "title": "Merge Two Sorted Lists",
    "difficulty": "Easy",
    "slug": "merge-two-sorted-lists",
    "problem": "Merge two sorted, finite, disjoint, acyclic singly linked lists. Return the merged head. Baseline copies values/nodes; improved code relinks existing nodes and takes left input first on equal keys.",
    "brute": "Collect both value sequences, sort them, and allocate a new linked list.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_lists(left, right):\n    # Correct baseline discards the already-sorted structural advantage.\n    values = []\n    for head in (left, right):\n        while head:\n            values.append(head.val)\n            head = head.next\n    dummy = tail = ListNode()\n    for value in sorted(values):\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(N log N) time for N=m+n, O(N) auxiliary values/sorting plus O(N) returned nodes.",
    "optimal": "Append the smaller current head, then advance just that input. Once one input ends, attach the other remainder without copying.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_lists(left, right):\n    # Dummy avoids a special case for the first selected node.\n    dummy = tail = ListNode()\n    while left and right:\n        if left.val <= right.val:\n            tail.next, left = left, left.next\n        else:\n            tail.next, right = right, right.next\n        tail = tail.next\n    tail.next = left if left else right\n    return dummy.next",
    "optimalCost": "O(m+n) worst-case time, O(1) auxiliary pointer/node state, output reuses the m+n original nodes.",
    "hints": [
      "Each head is the smallest value remaining in its own run.",
      "After one run ends, its rival is already sorted."
    ],
    "trace": [
      [
        "1→2→4 and 1→3→4",
        "Take left 1 before right 1",
        "1→1"
      ],
      [
        "Compare the two current heads repeatedly",
        "Attach the final remainder",
        "1→1→2→3→4→4"
      ]
    ],
    "edges": "Either/both empty, duplicates, unequal lengths; shared tails would violate the disjoint-input precondition.",
    "follow": "Stability across two lists needs a defined original order, here all left-run items precede right-run items on ties."
  },
  {
    "fn": "sorted_squares",
    "title": "Squares of a Sorted Array",
    "difficulty": "Easy",
    "slug": "squares-of-a-sorted-array",
    "problem": "Given nondecreasing integers, return their squares in nondecreasing order without changing input.",
    "brute": "Square each value, then perform a general sort because negative numbers can reverse their magnitude order.",
    "bruteCode": "def sorted_squares(values):\n    # General sorting is correct but overlooks the two monotone ends.\n    return sorted(value * value for value in values)",
    "bruteCost": "O(n log n) worst-case time, O(n) result and up to O(n) auxiliary sorting workspace.",
    "optimal": "The largest remaining square is at one of the two ends. Fill the output backward and move the chosen endpoint inward.",
    "optimalCode": "def sorted_squares(values):\n    # Largest absolute endpoint belongs at the last unfilled output position.\n    answer = [0] * len(values)\n    left, right = 0, len(values) - 1\n    for out in range(len(values) - 1, -1, -1):\n        if abs(values[left]) > abs(values[right]):\n            answer[out] = values[left] ** 2\n            left += 1\n        else:\n            answer[out] = values[right] ** 2\n            right -= 1\n    return answer",
    "optimalCost": "O(n) time, O(n) returned output and O(1) auxiliary pointers under fixed-size arithmetic.",
    "hints": [
      "Squaring preserves nonnegative order but reverses the negative side.",
      "A backward merge can choose the largest remaining magnitude."
    ],
    "trace": [
      [
        "[-4,-1,0,3,10]",
        "Choose 10², then (-4)²",
        "Output tail [16,100]"
      ],
      [
        "Continue from endpoints",
        "9,1,0 fill backward",
        "[0,1,9,16,100]"
      ]
    ],
    "edges": "Empty, all negative, all nonnegative, zeros, equal absolute values.",
    "follow": "Alternatively split at zero, reverse the squared negative run, then perform a forward merge."
  },
  {
    "fn": "sort_array",
    "title": "Sort an Array",
    "difficulty": "Medium",
    "slug": "sort-an-array",
    "problem": "Return a nondecreasing integer list without changing input. Avoid relying on a built-in sorting routine; the improved implementation guarantees O(n log n) worst-case time.",
    "brute": "Selection-sort a copy, scanning the entire remaining suffix for its next minimum.",
    "bruteCode": "def sort_array(values):\n    # A simple quadratic comparison-sort baseline.\n    nums = list(values)\n    for start in range(len(nums) - 1):\n        best = start\n        for i in range(start + 1, len(nums)):\n            if nums[i] < nums[best]:\n                best = i\n        nums[start], nums[best] = nums[best], nums[start]\n    return nums",
    "bruteCost": "O(n²) time, O(n) returned copy and O(1) additional state.",
    "optimal": "Bottom-up merge sorted width-one runs, then width-two runs, and keep doubling. Reuse one scratch array and choose the left item on ties.",
    "optimalCode": "def sort_array(values):\n    # Iterative merge sort avoids recursive call frames.\n    nums = list(values)\n    scratch = [0] * len(nums)\n    width = 1\n    while width < len(nums):\n        for lo in range(0, len(nums), 2 * width):\n            mid, hi = min(lo + width, len(nums)), min(lo + 2 * width, len(nums))\n            i, j = lo, mid\n            for out in range(lo, hi):\n                if i < mid and (j >= hi or nums[i] <= nums[j]):\n                    scratch[out] = nums[i]\n                    i += 1\n                else:\n                    scratch[out] = nums[j]\n                    j += 1\n            for out in range(lo, hi):\n                nums[out] = scratch[out]\n        width *= 2\n    return nums",
    "optimalCost": "O(n log n) worst-case time for n>=2, O(n) auxiliary scratch plus O(n) returned copy; O(1) recursion storage.",
    "hints": [
      "A singleton run is already sorted.",
      "After one pass, how large is each guaranteed sorted run?"
    ],
    "trace": [
      [
        "[5,2,3,1]",
        "Merge singletons",
        "[2,5] and [1,3]"
      ],
      [
        "Merge width-two runs",
        "Choose fronts 1,2,3,5",
        "[1,2,3,5]"
      ]
    ],
    "edges": "Empty, singleton, odd number of runs, all equal, sorted/reversed data.",
    "follow": "An already-ordered adjacent-run check can skip a merge, but this written version intentionally always merges."
  },
  {
    "fn": "interval_intersections",
    "title": "Interval List Intersections",
    "difficulty": "Medium",
    "slug": "interval-list-intersections",
    "problem": "Each input contains sorted, pairwise disjoint closed intervals. Return all intersections in sorted order, preserving both inputs.",
    "brute": "Compare each interval in the first list with every interval in the second, retaining nonempty overlaps.",
    "bruteCode": "def interval_intersections(first, second):\n    # All cross pairs provide a direct baseline.\n    answer = []\n    for a, b in first:\n        for c, d in second:\n            lo, hi = max(a, c), min(b, d)\n            if lo <= hi:\n                answer.append([lo, hi])\n    return sorted(answer)",
    "bruteCost": "O(mn + r log r) time, O(r) returned intersections plus sorting workspace. Here r=O(m+n) under disjointness.",
    "optimal": "Compare the current intervals, output their overlap if present, and advance the one ending first. It cannot intersect any later interval from the other input.",
    "optimalCode": "def interval_intersections(first, second):\n    # Sorted ends let us discard exactly one exhausted candidate at a time.\n    answer, i, j = [], 0, 0\n    while i < len(first) and j < len(second):\n        lo = max(first[i][0], second[j][0])\n        hi = min(first[i][1], second[j][1])\n        if lo <= hi:\n            answer.append([lo, hi])\n        if first[i][1] <= second[j][1]:\n            i += 1\n        else:\n            j += 1\n    return answer",
    "optimalCost": "O(m+n) time, O(1) auxiliary pointer state plus O(r) returned intersections.",
    "hints": [
      "An interval that ends first has no useful part after its end.",
      "A single shared endpoint is a nonempty closed intersection."
    ],
    "trace": [
      [
        "[[0,2],[5,10]], [[1,5],[8,12]]",
        "Compare first pair; advance end 2",
        "[1,2]"
      ],
      [
        "Continue advancing smaller ends",
        "Endpoint 5 and overlap [8,10] remain",
        "[[1,2],[5,5],[8,10]]"
      ]
    ],
    "edges": "Empty list, shared endpoints, equal ends; unsorted or internally overlapping lists violate the input promise.",
    "follow": "If intervals are unsorted, first sort and merge each list; account for that preprocessing separately."
  },
  {
    "fn": "range_sum_count",
    "title": "Count of Range Sum",
    "difficulty": "Hard",
    "slug": "count-of-range-sum",
    "problem": "Count contiguous nonempty subarrays whose sum lies in inclusive [lower,upper], with lower<=upper. Preserve input; negatives are allowed.",
    "brute": "Start at every index and extend a running sum to every possible end.",
    "bruteCode": "def range_sum_count(values, lower, upper):\n    # Enumerate every nonempty interval with an incremental sum.\n    count = 0\n    for start in range(len(values)):\n        total = 0\n        for end in range(start, len(values)):\n            total += values[end]\n            count += lower <= total <= upper\n    return count",
    "bruteCost": "O(n²) time, O(1) auxiliary state and scalar output.",
    "optimal": "A subarray sum is prefix[j]-prefix[i] for i<j. Divide prefix indices, recursively sort each half, then use two monotone right pointers to count each left prefix whose cross-half difference is in range before merging.",
    "optimalCode": "def range_sum_count(values, lower, upper):\n    # Original prefix-index halves preserve i<j for every counted cross pair.\n    prefix = [0]\n    for value in values:\n        prefix.append(prefix[-1] + value)\n    def count_sort(lo, hi):\n        if hi - lo <= 1:\n            return 0\n        mid = (lo + hi) // 2\n        count = count_sort(lo, mid) + count_sort(mid, hi)\n        first = past = mid\n        for i in range(lo, mid):\n            while first < hi and prefix[first] - prefix[i] < lower:\n                first += 1\n            while past < hi and prefix[past] - prefix[i] <= upper:\n                past += 1\n            count += past - first\n        merged, i, j = [], lo, mid\n        while i < mid and j < hi:\n            if prefix[i] <= prefix[j]:\n                merged.append(prefix[i])\n                i += 1\n            else:\n                merged.append(prefix[j])\n                j += 1\n        merged.extend(prefix[i:mid])\n        merged.extend(prefix[j:hi])\n        prefix[lo:hi] = merged\n        return count\n    return count_sort(0, len(prefix))",
    "optimalCost": "O(n log n) time, O(n) peak prefix/merge storage plus O(log n) recursion. Integer arithmetic is treated as fixed-size; Python integers avoid overflow.",
    "hints": [
      "Subtract two prefixes, but retain the original earlier/later index relationship.",
      "Two bounds need < lower and <= upper, respectively."
    ],
    "trace": [
      [
        "[-2,5,-1], bounds [-2,2]",
        "Prefixes [0,-2,3,2]",
        "Count valid prefix differences"
      ],
      [
        "Valid subarrays",
        "[-2], [-1], and [-2,5,-1]",
        "3"
      ]
    ],
    "edges": "Empty gives zero; all zeros can produce n(n+1)/2 answers. Equal bounds, negatives, repeated prefixes, large sums.",
    "follow": "Why is sorting all prefixes first and forgetting their original index sides incorrect?"
  }
];
  const practice=[
  [
    "Merge Two Sorted Lists",
    "Easy",
    "merge-two-sorted-lists",
    "Combine two frontiers"
  ],
  [
    "Squares of a Sorted Array",
    "Easy",
    "squares-of-a-sorted-array",
    "Merge endpoint magnitudes backward"
  ],
  [
    "Merge Sorted Array",
    "Easy",
    "merge-sorted-array",
    "Reverse the merge direction safely"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Double sorted run widths"
  ],
  [
    "Sort List",
    "Medium",
    "sort-list",
    "Split links, then merge stably"
  ],
  [
    "Interval List Intersections",
    "Medium",
    "interval-list-intersections",
    "Advance the earlier ending interval"
  ],
  [
    "Merge Intervals",
    "Medium",
    "merge-intervals",
    "Sweep after ordering starts"
  ],
  [
    "Merge k Sorted Lists",
    "Hard",
    "merge-k-sorted-lists",
    "Combine multiple sorted streams"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Count prefix differences across index halves"
  ],
  [
    "Reverse Pairs",
    "Hard",
    "reverse-pairs",
    "Two monotone runs support threshold counting"
  ]
];
  const quiz=[
  {
    "question": "What must be true before merging two runs?",
    "options": [
      "They have equal lengths",
      "Each run is already sorted",
      "All values are distinct"
    ],
    "correct": 1,
    "why": "The smallest remaining value must be one of the two fronts."
  },
  {
    "question": "Which tie rule preserves stability?",
    "options": [
      "Take the right front",
      "Swap equal fronts",
      "Take the left front"
    ],
    "correct": 2,
    "why": "The left run came earlier in the original order."
  },
  {
    "question": "Where does this array merge first write selected values?",
    "options": [
      "The scratch buffer",
      "The unread input front",
      "A remote service"
    ],
    "correct": 0,
    "why": "Scratch prevents output writes from overwriting unread values."
  },
  {
    "question": "Why is the always-merge sorted-input case still Θ(n log n)?",
    "options": [
      "Every comparison swaps",
      "It splits into n levels",
      "Every level still copies linear total data"
    ],
    "correct": 2,
    "why": "This implementation has no already-ordered merge-skipping optimization."
  },
  {
    "question": "What changes in bottom-up mode?",
    "options": [
      "Stability is lost",
      "Run widths double without recursive sort frames",
      "Scratch becomes constant-size"
    ],
    "correct": 1,
    "why": "The merge operation is unchanged; its scheduling becomes iterative."
  }
];
  const modes={
  "topdown": {
    "label": "Top-down merge · recursive halves",
    "fields": [
      "nums"
    ]
  },
  "bottomup": {
    "label": "Bottom-up merge · double run widths",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Odd-length runs",
    "mode": "topdown",
    "values": {
      "nums": "5,2,4,1,3"
    }
  },
  {
    "label": "Bottom-up widths",
    "mode": "bottomup",
    "values": {
      "nums": "5,2,4,1,3"
    }
  },
  {
    "label": "Equal fronts",
    "mode": "topdown",
    "values": {
      "nums": "2,1,2,1"
    }
  }
];
  window.MergeSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"merge-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
