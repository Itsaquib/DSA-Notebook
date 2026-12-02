(() => {
  'use strict';
  const K=window.DSALesson;
  const siftPython=`    def sift(root, size):
        while 2 * root + 1 < size:
            child = 2 * root + 1
            if child + 1 < size:
                if nums[child] < nums[child + 1]:
                    child += 1
            if nums[root] >= nums[child]:
                break
            nums[root], nums[child] = nums[child], nums[root]
            root = child`;
  const extraction=`    for end in range(len(nums) - 1, 0, -1):
        nums[0], nums[end] = nums[end], nums[0]
        sift(0, end)
    return nums`;
  const codes={bottomup:(`def heap_sort(values):
    nums = list(values)  # Output copy; iterative heap operations use constant working state.
${siftPython}
    for root in range(len(nums) // 2 - 1, -1, -1):
        sift(root, len(nums))
${extraction}`).split('\n'),insertion:(`def heap_sort(values):
    nums = list(values)  # Build a max heap by repeatedly inserting the next item.
${siftPython}
    for end in range(1, len(nums)):
        child = end
        while child > 0:
            parent = (child - 1) // 2
            if nums[parent] >= nums[child]:
                break  # Upward path is valid.
            nums[parent], nums[child] = nums[child], nums[parent]
            child = parent
${extraction}`).split('\n')};
  function record(mode,values){
    const s=window.SortLab.create(mode,values,codes),a=s.nums,n=a.length;let size=n;
    const done=()=>Array.from({length:n-size},(_,i)=>size+i);
    s.emit(codes[mode][1].trim(),'Copy input. Active heap uses indices below size; the finished suffix grows on the right.');
    function sift(root,limit){s.phases++;s.context=`sift root=${root}, active size=${limit}`;
      s.emit('while 2 * root + 1 < size:','A parent is at least as large as its children when this sift finishes.',{done:done()});
      while(2*root+1<limit){let child=2*root+1;s.context=`root=${root}, left child=${child}, active size=${limit}`;
        if(child+1<limit){s.comparisons++;s.emit('if nums[child] < nums[child + 1]:','Choose the larger existing child; ties keep the left child.',{checking:[child,child+1],done:done()});if(a[child]<a[child+1])child++;}
        s.comparisons++;s.context=`root=${root}, chosen child=${child}, active size=${limit}`;
        s.emit('if nums[root] >= nums[child]:','If the parent dominates the larger child, this path is repaired.',{checking:[root,child],done:done()});
        if(a[root]>=a[child]){s.emit('break','The heap property already holds on this path.',{done:done()});break;}
        s.swap(root,child);s.emit('nums[root], nums[child] = nums[child], nums[root]','Exchange down the path; only the displaced value may still violate the heap.',{changing:[root,child],done:done()});root=child;
      }
    }
    if(mode==='bottomup'){for(let root=Math.floor(n/2)-1;root>=0;root--)sift(root,n);}
    else{for(let end=1;end<n;end++){s.phases++;let child=end;s.context=`insert index=${end}, built prefix size=${end+1}`;
      s.emit('child = end','Add the next value to the heap prefix, then repair upward.');
      while(child>0){const parent=Math.floor((child-1)/2);s.comparisons++;s.emit('if nums[parent] >= nums[child]:','Compare the new path value with its parent.',{checking:[parent,child]});if(a[parent]>=a[child]){s.emit('break  # Upward path is valid.','This parent is already large enough.');break;}s.swap(parent,child);s.emit('nums[parent], nums[child] = nums[child], nums[parent]','Move the larger path value upward.',{changing:[parent,child]});child=parent;}
    }}
    for(let end=n-1;end>0;end--){s.swap(0,end);size=end;s.context=`extracted final index=${end}, active size=${size}`;
      s.emit('nums[0], nums[end] = nums[end], nums[0]','The max root belongs at the active range end. Exclude it before sifting.',{changing:[0,end],done:done()});sift(0,end);}
    size=0;s.context='All extractions complete';s.emit('return nums','Return the sorted copy; heap order was a partial order, not a sorted prefix.',{finished:true});return s.steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "last_stone",
    "title": "Last Stone Weight",
    "difficulty": "Easy",
    "slug": "last-stone-weight",
    "problem": "Repeatedly smash the two heaviest positive integer stones. Equal weights both disappear; otherwise insert their positive difference. Return the last weight, or zero if none remain. Preserve input.",
    "brute": "Sort a copied list before each smash so the two largest values are at its end.",
    "bruteCode": "def last_stone(stones):\n    # Repeated full ordering is more than extracting two maxima needs.\n    nums = list(stones)\n    while len(nums) > 1:\n        nums.sort()\n        heavy, light = nums.pop(), nums.pop()\n        if heavy != light:\n            nums.append(heavy - light)\n    return nums[0] if nums else 0",
    "bruteCost": "O(n² log(n+1)) upper-bound time across at most n-1 rounds, O(n) auxiliary copy/sorting workspace.",
    "optimal": "Use negated weights in Python heapq so the smallest stored number represents the heaviest stone. Pop twice and push one difference when needed.",
    "optimalCode": "import heapq\n\ndef last_stone(stones):\n    # Negation adapts a min heap into a max-priority structure.\n    heap = [-value for value in stones]\n    heapq.heapify(heap)\n    while len(heap) > 1:\n        heavy, light = -heapq.heappop(heap), -heapq.heappop(heap)\n        if heavy != light:\n            heapq.heappush(heap, -(heavy - light))\n    return -heap[0] if heap else 0",
    "optimalCost": "O(n log(n+1)) time, O(n) auxiliary heap, scalar output.",
    "hints": [
      "The operation needs maxima, not complete order after every smash.",
      "Negate both input and output consistently."
    ],
    "trace": [
      [
        "[2,7,4,1,8,1]",
        "Smash 8 and 7; insert 1",
        "Remaining largest values 4 and 2"
      ],
      [
        "Continue smashing",
        "Eventually one weight remains",
        "1"
      ]
    ],
    "edges": "Empty helper returns 0; one stone, equal pairs, repeated weights. Stones must be positive.",
    "follow": "A bounded small weight domain can support a frequency-based approach instead."
  },
  {
    "fn": "relative_ranks",
    "title": "Relative Ranks",
    "difficulty": "Easy",
    "slug": "relative-ranks",
    "problem": "Given distinct athlete scores, return rank labels in original athlete order: Gold Medal, Silver Medal, Bronze Medal, then decimal ranks. Preserve input.",
    "brute": "For each athlete, count all strictly larger scores to determine rank.",
    "bruteCode": "def relative_ranks(scores):\n    # Pairwise rank counting is a direct quadratic baseline.\n    medals = [\"Gold Medal\", \"Silver Medal\", \"Bronze Medal\"]\n    answer = []\n    for score in scores:\n        rank = 1 + sum(other > score for other in scores)\n        answer.append(medals[rank - 1] if rank <= 3 else str(rank))\n    return answer",
    "bruteCost": "O(n²) time, O(1) auxiliary state beyond O(n) returned labels.",
    "optimal": "Heapify (negated score, original index) pairs and remove maxima in rank order. Write each label back to its original index.",
    "optimalCode": "import heapq\n\ndef relative_ranks(scores):\n    # Carry indices through reordered extraction to restore original positions.\n    heap = [(-score, index) for index, score in enumerate(scores)]\n    heapq.heapify(heap)\n    medals = [\"Gold Medal\", \"Silver Medal\", \"Bronze Medal\"]\n    answer = [None] * len(scores)\n    for rank in range(1, len(scores) + 1):\n        negative, index = heapq.heappop(heap)\n        answer[index] = medals[rank - 1] if rank <= 3 else str(rank)\n    return answer",
    "optimalCost": "O(n log(n+1)) time, O(n) auxiliary heap plus O(n) returned labels. A general sort is equally asymptotic.",
    "hints": [
      "Rank order differs from the required output order.",
      "Keep each score attached to its original athlete index."
    ],
    "trace": [
      [
        "[10,3,8,9,4]",
        "Extract indices 0,3,2,4,1",
        "Ranks 1..5"
      ],
      [
        "Write labels at original indices",
        "Do not return extraction order",
        "[Gold Medal,5,Bronze Medal,Silver Medal,4]"
      ]
    ],
    "edges": "Empty helper, fewer than three athletes, distinct-score promise; tied scores need a separate ranking policy.",
    "follow": "If only medal winners are needed, stop after three heap extractions."
  },
  {
    "fn": "matrix_kth",
    "title": "Kth Smallest Element in a Sorted Matrix",
    "difficulty": "Medium",
    "slug": "kth-smallest-element-in-a-sorted-matrix",
    "problem": "Rows and columns of a nonempty rectangular matrix are nondecreasing. Return the kth smallest occurrence, counting duplicates; require 1<=k<=number of cells. Preserve input.",
    "brute": "Flatten every cell, sort all values, and return rank k-1.",
    "bruteCode": "def matrix_kth(matrix, k):\n    # A rectangular input with valid rank is the problem precondition.\n    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):\n        raise ValueError(\"nonempty rectangular matrix required\")\n    values = [value for row in matrix for value in row]\n    if not 1 <= k <= len(values):\n        raise ValueError(\"k out of range\")\n    return sorted(values)[k - 1]",
    "bruteCost": "O(N log N) time for N cells, O(N) auxiliary flattening/sorting; scalar output.",
    "optimal": "Treat each row as a sorted stream. Heapify the first cell of every row, remove the smallest frontier, and replace it with the next cell from that row.",
    "optimalCode": "import heapq\n\ndef matrix_kth(matrix, k):\n    # This row-frontier algorithm needs sorted rows; sorted columns are extra information.\n    if not matrix or not matrix[0] or any(len(row) != len(matrix[0]) for row in matrix):\n        raise ValueError(\"nonempty rectangular matrix required\")\n    if not 1 <= k <= len(matrix) * len(matrix[0]):\n        raise ValueError(\"k out of range\")\n    heap = [(row[0], r, 0) for r, row in enumerate(matrix)]\n    heapq.heapify(heap)\n    for rank in range(k):\n        value, r, c = heapq.heappop(heap)\n        if c + 1 < len(matrix[r]):\n            heapq.heappush(heap, (matrix[r][c + 1], r, c + 1))\n    return value",
    "optimalCost": "O(r + k log(r+1)) time for r rows, O(r) auxiliary frontier heap, scalar output.",
    "hints": [
      "Each row head is its smallest unseen value.",
      "Count occurrences, not distinct values."
    ],
    "trace": [
      [
        "[[1,5,9],[10,11,13],[12,13,15]], k=8",
        "Extract sorted occurrences",
        "1,5,9,10,11,12,13,13"
      ],
      [
        "Read the eighth extraction",
        "Duplicate 13 occupies two ranks",
        "13"
      ]
    ],
    "edges": "One row/column, repeated values, k=1/N, invalid k or ragged/empty matrix.",
    "follow": "Binary search on the answer can use sorted columns to count <=mid in O(r+c) per predicate."
  },
  {
    "fn": "least_interval",
    "title": "Task Scheduler",
    "difficulty": "Medium",
    "slug": "task-scheduler",
    "problem": "Each task takes one time slot; equal task names need at least cooldown slots between executions. Tasks may be reordered and idle slots are allowed. Return minimum schedule length for cooldown>=0.",
    "brute": "Simulate each time slot. Among ready tasks choose one with the largest remaining count; otherwise idle until another slot.",
    "bruteCode": "from collections import Counter\n\ndef least_interval(tasks, cooldown):\n    # Scan all task types at every simulated slot.\n    if cooldown < 0:\n        raise ValueError(\"cooldown must be nonnegative\")\n    counts, ready = Counter(tasks), {}\n    time, remaining = 0, len(tasks)\n    while remaining:\n        task = max((task for task in counts\n                    if counts[task] and ready.get(task, 0) <= time),\n                   key=lambda task: counts[task], default=None)\n        if task is not None:\n            counts[task] -= 1\n            remaining -= 1\n            ready[task] = time + cooldown + 1\n        time += 1\n    return time",
    "bruteCost": "O(Tu) time for T returned slots and u distinct types, O(u) auxiliary counts/ready times. T can exceed input length due to idle slots.",
    "optimal": "The most frequent tasks create f-1 separating frames of width cooldown+1, followed by c equally frequent task tails. The answer is max(total tasks, (f-1)*(cooldown+1)+c); this counts slots without constructing them.",
    "optimalCode": "from collections import Counter\n\ndef least_interval(tasks, cooldown):\n    # Frame lower bound is attainable by filling gaps with the other task types.\n    if cooldown < 0:\n        raise ValueError(\"cooldown must be nonnegative\")\n    counts = Counter(tasks)\n    if not counts:\n        return 0\n    frequency = max(counts.values())\n    tied = sum(count == frequency for count in counts.values())\n    return max(len(tasks), (frequency - 1) * (cooldown + 1) + tied)",
    "optimalCost": "Expected O(n+u) time and O(u) auxiliary counts, scalar output. A max heap plus a cooldown queue is useful when the actual schedule is required.",
    "hints": [
      "The most frequent types force gaps even if all other tasks are rearranged.",
      "Count how many types tie for the largest frequency."
    ],
    "trace": [
      [
        "A A A B B B, cooldown=2",
        "f=3, tied=2; frame bound (3-1)*3+2",
        "8 slots"
      ],
      [
        "One possible schedule",
        "A B idle A B idle A B",
        "8"
      ]
    ],
    "edges": "Empty, zero cooldown, one repeated type, many tied types. This helper uses string task names; negative cooldown raises ValueError.",
    "follow": "A formula gives the length only. Build a heap/queue schedule and verify ready times when an actual arrangement is requested."
  },
  {
    "fn": "merge_k_lists",
    "title": "Merge k Sorted Lists",
    "difficulty": "Hard",
    "slug": "merge-k-sorted-lists",
    "problem": "Merge k sorted, finite, pairwise disjoint, acyclic linked lists. Return a sorted head; the baseline allocates new nodes while the improved version reuses input nodes.",
    "brute": "Collect every value, sort them all, then allocate a new linked list.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_k_lists(lists):\n    # Full sorting ignores the sorted-stream structure of each list.\n    values = []\n    for head in lists:\n        while head:\n            values.append(head.val)\n            head = head.next\n    dummy = tail = ListNode()\n    for value in sorted(values):\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(k + N log(N+1)) time for k input lists and N nodes, including inspection of empty heads. O(N) auxiliary values/sorting plus O(N) new output nodes.",
    "optimal": "Keep one frontier node per nonempty list in a min heap. A serial tie-breaker avoids comparing node objects; after extracting a node, offer its successor and append the extracted node to the output.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\nimport heapq\nfrom itertools import count\n\ndef merge_k_lists(lists):\n    # Heap entries remain comparable even when many node values are equal.\n    serial = count()\n    heap = [(head.val, next(serial), head) for head in lists if head]\n    heapq.heapify(heap)\n    dummy = tail = ListNode()\n    while heap:\n        value, tie, node = heapq.heappop(heap)\n        following = node.next\n        tail.next = node\n        tail = node\n        if following:\n            heapq.heappush(heap, (following.val, next(serial), following))\n    tail.next = None\n    return dummy.next",
    "optimalCost": "O(k + N log(k+1)) time including inspecting k input heads; O(k) auxiliary heap, output reuses N original nodes. No global stability promise across lists is needed.",
    "hints": [
      "Each current head is the smallest unseen node from its own list.",
      "Equal values must not force Python to compare ListNode objects."
    ],
    "trace": [
      [
        "1→4→5, 1→3→4, 2→6",
        "Heap frontier starts with 1,1,2",
        "Always extract the smallest head"
      ],
      [
        "Push only its successor",
        "At most k frontier nodes stay live",
        "1→1→2→3→4→4→5→6"
      ]
    ],
    "edges": "k=0, empty member lists, all equal, unequal lengths; reject conceptual shared-node inputs rather than creating cycles.",
    "follow": "Divide-and-conquer pairwise merging offers the same O(N log(k+1)) leading time without a heap."
  }
];
  const practice=[
  [
    "Last Stone Weight",
    "Easy",
    "last-stone-weight",
    "Repeated extreme extraction"
  ],
  [
    "Relative Ranks",
    "Easy",
    "relative-ranks",
    "Carry original indices through extraction"
  ],
  [
    "Kth Largest Element in a Stream",
    "Easy",
    "kth-largest-element-in-a-stream",
    "Retain a size-k min heap"
  ],
  [
    "Kth Largest Element in an Array",
    "Medium",
    "kth-largest-element-in-an-array",
    "The heap root is the kth retained extreme"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Rank by count rather than numeric value"
  ],
  [
    "Kth Smallest Element in a Sorted Matrix",
    "Medium",
    "kth-smallest-element-in-a-sorted-matrix",
    "Merge row frontiers"
  ],
  [
    "Task Scheduler",
    "Medium",
    "task-scheduler",
    "Ready-priority heap with cooldown state"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Retain bounded distance candidates"
  ],
  [
    "Merge k Sorted Lists",
    "Hard",
    "merge-k-sorted-lists",
    "One frontier node per stream"
  ],
  [
    "Find Median from Data Stream",
    "Hard",
    "find-median-from-data-stream",
    "Balance two priority heaps"
  ]
];
  const quiz=[
  {
    "question": "Which order does a max heap guarantee?",
    "options": [
      "Every parent >= each child",
      "The entire array is ascending",
      "Left siblings are always smaller"
    ],
    "correct": 0,
    "why": "The heap property is a partial order, not global sorting."
  },
  {
    "question": "Where does bottom-up construction begin?",
    "options": [
      "At the root only",
      "At every leaf",
      "At the last parent n//2-1"
    ],
    "correct": 2,
    "why": "Leaves already form heaps; parent repairs need valid child heaps."
  },
  {
    "question": "After moving the root to end, sift should use what size?",
    "options": [
      "The original array length",
      "The reduced active size excluding end",
      "Twice the old size"
    ],
    "correct": 1,
    "why": "The extracted maximum is final and must not re-enter the heap."
  },
  {
    "question": "Why is bottom-up construction O(n)?",
    "options": [
      "Every node costs log n",
      "Most nodes are near leaves and have small repair height",
      "There are no value comparisons"
    ],
    "correct": 1,
    "why": "Summing the amount of repair by node height yields a linear total."
  },
  {
    "question": "Storage beyond the returned copy in this iterative implementation is?",
    "options": [
      "O(1) local state",
      "O(n) tree nodes",
      "O(n²) scratch slots"
    ],
    "correct": 0,
    "why": "Array index arithmetic represents the tree without allocating node objects or recursive frames."
  }
];
  const modes={
  "bottomup": {
    "label": "Bottom-up build · repair parents from right to left",
    "fields": [
      "nums"
    ]
  },
  "insertion": {
    "label": "Insertion build · repair each new value upward",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "One-child parent",
    "mode": "bottomup",
    "values": {
      "nums": "4,10,3,5,1,3"
    }
  },
  {
    "label": "Upward build",
    "mode": "insertion",
    "values": {
      "nums": "1,2,3,4,5"
    }
  },
  {
    "label": "Equal identities",
    "mode": "bottomup",
    "values": {
      "nums": "2,2,1"
    }
  }
];
  window.HeapSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"heap-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
