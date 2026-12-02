(() => {
  'use strict';
  const K=window.DSALesson;
  const codes={shift:`def insertion_sort(values):
    nums = list(values)  # Output copy; insert into the already sorted prefix.
    for index in range(1, len(nums)):
        key = nums[index]
        position = index
        while position > 0:
            if nums[position - 1] <= key:
                break
            nums[position] = nums[position - 1]
            position -= 1
        nums[position] = key
    return nums`.split('\n'),binary:`def insertion_sort(values):
    nums = list(values)  # Output copy; upper bound keeps equal keys stable.
    for index in range(1, len(nums)):
        key = nums[index]
        lo, hi = 0, index
        while lo < hi:
            mid = (lo + hi) // 2
            if key < nums[mid]:
                hi = mid
            else:
                lo = mid + 1
        position = index
        while position > lo:
            nums[position] = nums[position - 1]
            position -= 1
        nums[lo] = key
    return nums`.split('\n')};
  function record(mode,values){
    const s=window.SortLab.create(mode,values,codes),a=s.nums,ids=s.ids;
    s.emit(codes[mode][1].trim(),'Create a copy; a one-value prefix is already sorted.');
    for(let index=1;index<a.length;index++){
      s.phases++;s.held={value:a[index],id:ids[index]};s.context=`index=${index}, key=${s.held.value}`;
      s.emit('key = nums[index]','Hold the next key before shifting over its old position.',{checking:[index]});let position=index;
      if(mode==='shift'){
        while(position>0){s.comparisons++;s.context=`index=${index}, position=${position}, key=${s.held.value}`;
          s.emit('if nums[position - 1] <= key:','Check whether the predecessor can stay before the key.',{checking:[position-1]});
          if(a[position-1]<=s.held.value){s.emit('break','A predecessor is <= the key; equal values do not cross.');break;}
          a[position]=a[position-1];ids[position]=ids[position-1];s.writes++;s.emit('nums[position] = nums[position - 1]','Shift a strictly larger predecessor one position right.',{changing:[position]});position--;
        }
        a[position]=s.held.value;ids[position]=s.held.id;s.writes++;s.context=`index=${index}, position=${position}, key=${s.held.value}`;s.held=null;
        s.emit('nums[position] = key','Insert the held key. The prefix is sorted but may move on later insertions.',{changing:[position]});
      }else{
        let lo=0,hi=index;
        while(lo<hi){const mid=Math.floor((lo+hi)/2);s.comparisons++;s.context=`index=${index}, half-open [${lo},${hi}), mid=${mid}`;
          s.emit('if key < nums[mid]:','Find the first prefix value strictly greater than the key.',{checking:[mid]});
          if(s.held.value<a[mid]){hi=mid;s.context=`index=${index}, half-open [${lo},${hi}), mid=${mid}`;s.emit('hi = mid','The insertion boundary is at or left of mid.');}
          else{lo=mid+1;s.context=`index=${index}, half-open [${lo},${hi}), mid=${mid}`;s.emit('lo = mid + 1','Insert after equal keys to preserve stability.');}
        }
        while(position>lo){a[position]=a[position-1];ids[position]=ids[position-1];s.writes++;s.context=`index=${index}, position=${position}, insertion boundary=${lo}`;s.emit('nums[position] = nums[position - 1]','Binary search reduces comparisons, but shifting still costs movement.',{changing:[position]});position--;}
        a[lo]=s.held.value;ids[lo]=s.held.id;s.writes++;s.context=`index=${index}, lo=${lo}, key=${s.held.value}`;s.held=null;s.emit('nums[lo] = key','Place the key at its upper-bound insertion position.',{changing:[lo]});
      }
    }
    s.context='All insertions complete';s.emit('return nums','Return the stable sorted copy.',{finished:true});return s.steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "merge_arrays",
    "title": "Merge Sorted Array",
    "difficulty": "Easy",
    "slug": "merge-sorted-array",
    "problem": "nums1 has m sorted live values followed by n spare slots; nums2 has n sorted values. Mutate nums1 into the merged array and return None. The arrays are distinct.",
    "brute": "Copy nums2 into the spare slots, then insertion-sort the entire destination.",
    "bruteCode": "def merge_arrays(nums1, m, nums2, n):\n    # Fill spare slots, then restore sorted order by stable insertion.\n    for j in range(n):\n        nums1[m + j] = nums2[j]\n    for i in range(1, m + n):\n        key, j = nums1[i], i\n        while j > 0 and nums1[j - 1] > key:\n            nums1[j] = nums1[j - 1]\n            j -= 1\n        nums1[j] = key",
    "bruteCost": "O((m+n)²) worst-case time, O(1) auxiliary state; mutates the provided output buffer.",
    "optimal": "Merge backward from the two last live values. The spare tail gives a safe write position that cannot overwrite unread nums1 values.",
    "optimalCode": "def merge_arrays(nums1, m, nums2, n):\n    # Largest remaining value goes into the last free destination slot.\n    left, right, out = m - 1, n - 1, m + n - 1\n    while right >= 0:\n        if left >= 0 and nums1[left] > nums2[right]:\n            nums1[out] = nums1[left]\n            left -= 1\n        else:\n            nums1[out] = nums2[right]\n            right -= 1\n        out -= 1",
    "optimalCost": "O(m+n) time, O(1) auxiliary state, no new returned list.",
    "hints": [
      "Which end has unused destination slots?",
      "Once nums2 is exhausted, remaining nums1 values are already in place."
    ],
    "trace": [
      [
        "[1,2,3,0,0,0], [2,5,6]",
        "Place 6 then 5 from the right",
        "Tail becomes [...,5,6]"
      ],
      [
        "Continue backward",
        "Place 3,2,2; retain 1",
        "[1,2,2,3,5,6]"
      ]
    ],
    "edges": "m or n zero, duplicate values, negative live values, spare zeros that are not input data.",
    "follow": "Why does a forward merge need temporary storage when destination aliases the first source?"
  },
  {
    "fn": "duplicate_zeros",
    "title": "Duplicate Zeros",
    "difficulty": "Easy",
    "slug": "duplicate-zeros",
    "problem": "Duplicate each original zero in a fixed-length integer array, shifting later values right and discarding overflow. Mutate the array and return None.",
    "brute": "On each original zero, insert a zero and pop the last slot. Skip the newly inserted zero so it is not duplicated again.",
    "bruteCode": "def duplicate_zeros(nums):\n    # Inserting into a Python list shifts a suffix on every zero.\n    index = 0\n    while index < len(nums):\n        if nums[index] == 0:\n            nums.insert(index, 0)\n            nums.pop()\n            index += 1\n        index += 1",
    "bruteCost": "O(n²) worst-case time from repeated shifts, O(1) auxiliary references beyond the caller list; a transient extra list slot is used.",
    "optimal": "Imagine the expanded array length, then write backward only where a virtual destination is inside the fixed capacity. Backward writes preserve unread source values.",
    "optimalCode": "def duplicate_zeros(nums):\n    # Virtual output positions can lie beyond capacity; ignore those writes.\n    extra = nums.count(0)\n    out = len(nums) + extra - 1\n    for index in range(len(nums) - 1, -1, -1):\n        value = nums[index]\n        if out < len(nums):\n            nums[out] = value\n        out -= 1\n        if value == 0:\n            if out < len(nums):\n                nums[out] = 0\n            out -= 1",
    "optimalCost": "O(n) time, O(1) auxiliary state, fixed-capacity mutation and None return.",
    "hints": [
      "Why would a forward write destroy unread data?",
      "Count virtual positions even when they fall beyond the real destination."
    ],
    "trace": [
      [
        "[1,0,2,3,0,4,5,0]",
        "Virtual expanded length is 11",
        "Start writing at virtual index 10"
      ],
      [
        "Skip overflow, write backward",
        "Retain the first eight expanded values",
        "[1,0,0,2,3,0,0,4]"
      ]
    ],
    "edges": "Empty, no zero, all zeros, and a zero whose duplicate alone crosses the last slot.",
    "follow": "Generalize to duplicating a chosen marker d times without allocating the expanded array."
  },
  {
    "fn": "insertion_list",
    "title": "Insertion Sort List",
    "difficulty": "Medium",
    "slug": "insertion-sort-list",
    "problem": "Sort a finite acyclic singly linked list in ascending order and return its head. The baseline creates new nodes; the improved version relinks the original nodes stably.",
    "brute": "Collect values, insertion-sort them, then allocate a new linked list. This is easy to trace but does not reuse the existing nodes.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef insertion_list(head):\n    # Value-copy baseline separates ordering from linked-list manipulation.\n    values = []\n    while head:\n        values.append(head.val)\n        head = head.next\n    for i in range(1, len(values)):\n        key, j = values[i], i\n        while j > 0 and values[j - 1] > key:\n            values[j] = values[j - 1]\n            j -= 1\n        values[j] = key\n    dummy = tail = ListNode()\n    for value in values:\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(n²) worst-case time, O(n) auxiliary value list plus O(n) newly returned nodes.",
    "optimal": "Detach the next original node, scan a sorted prefix for the last value <= it, and splice after that predecessor. Save the old next pointer before changing links.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef insertion_list(head):\n    # Reuse original nodes; inserting after equals preserves identity order.\n    dummy = ListNode()\n    while head:\n        following = head.next\n        before = dummy\n        while before.next and before.next.val <= head.val:\n            before = before.next\n        head.next = before.next\n        before.next = head\n        head = following\n    return dummy.next",
    "optimalCost": "O(n²) worst-case time, O(1) auxiliary node/pointer state beyond reused output nodes. Saves space rather than improving worst-case time.",
    "hints": [
      "Save the unsorted remainder before rewiring the current node.",
      "Choose the insertion point after existing equal values."
    ],
    "trace": [
      [
        "4→2→1→3",
        "Insert 4, then insert 2 before 4",
        "2→4"
      ],
      [
        "Insert 1 then 3",
        "Splice 3 between 2 and 4",
        "1→2→3→4"
      ]
    ],
    "edges": "Empty, one node, all equal, and head insertion; do not create a cycle or lose the unsorted remainder.",
    "follow": "A linked-list merge sort gives O(n log n) worst-case time; binary-searching a linked prefix does not provide random access."
  },
  {
    "fn": "merge_intervals",
    "title": "Merge Intervals",
    "difficulty": "Medium",
    "slug": "merge-intervals",
    "problem": "Given closed intervals [start,end] with start<=end, return sorted merged intervals covering their union. Touching endpoints overlap. Preserve the caller intervals.",
    "brute": "Insertion-sort copied intervals by their start, then sweep to extend the latest merged endpoint.",
    "bruteCode": "def merge_intervals(intervals):\n    # Sorting the starts makes overlapping groups contiguous.\n    ordered = [list(pair) for pair in intervals]\n    for i in range(1, len(ordered)):\n        key, j = ordered[i], i\n        while j > 0 and ordered[j - 1][0] > key[0]:\n            ordered[j] = ordered[j - 1]\n            j -= 1\n        ordered[j] = key\n    answer = []\n    for start, end in ordered:\n        if answer and start <= answer[-1][1]:\n            answer[-1][1] = max(answer[-1][1], end)\n        else:\n            answer.append([start, end])\n    return answer",
    "bruteCost": "O(n²) worst-case time, O(n) auxiliary copied pairs and O(n) returned intervals.",
    "optimal": "Use an O(n log n) sort before the same linear sweep. Only the last merged interval can overlap the next interval because starts are nondecreasing.",
    "optimalCode": "def merge_intervals(intervals):\n    # New output pairs avoid aliasing or mutating input intervals.\n    answer = []\n    for start, end in sorted(intervals):\n        if answer and start <= answer[-1][1]:\n            answer[-1][1] = max(answer[-1][1], end)\n        else:\n            answer.append([start, end])\n    return answer",
    "optimalCost": "O(n log n) time, O(n) auxiliary sorting references/workspace and O(n) returned pairs.",
    "hints": [
      "Once starts are sorted, can an earlier completed group overlap the next interval?",
      "Closed intervals [1,2] and [2,3] share a point."
    ],
    "trace": [
      [
        "[[1,3],[2,6],[8,10]]",
        "Start 2 <= current end 3",
        "Extend to [1,6]"
      ],
      [
        "Next start is 8 > 6",
        "Begin a new group",
        "[[1,6],[8,10]]"
      ]
    ],
    "edges": "Empty, nested intervals, repeated endpoints, zero-length closed intervals, unsorted input.",
    "follow": "For half-open intervals, decide whether touching boundaries should merge before changing <=."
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
    "Merge Sorted Array",
    "Easy",
    "merge-sorted-array",
    "Use spare tail slots to avoid shifts"
  ],
  [
    "Duplicate Zeros",
    "Easy",
    "duplicate-zeros",
    "Virtual expansion with backward writes"
  ],
  [
    "Move Zeroes",
    "Easy",
    "move-zeroes",
    "Stable compaction improves movement"
  ],
  [
    "Insertion Sort List",
    "Medium",
    "insertion-sort-list",
    "Find a predecessor and splice a node"
  ],
  [
    "Merge Intervals",
    "Medium",
    "merge-intervals",
    "Ordered starts make overlap groups contiguous"
  ],
  [
    "Sort List",
    "Medium",
    "sort-list",
    "Replace quadratic insertion with merging"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Build sorted runs"
  ],
  [
    "Insert Interval",
    "Medium",
    "insert-interval",
    "Exploit preexisting interval order"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "A sorted suffix with rank counts"
  ],
  [
    "Reverse Pairs",
    "Hard",
    "reverse-pairs",
    "Count cross-half threshold relations"
  ]
];
  const quiz=[
  {
    "question": "Before inserting index i, what is guaranteed?",
    "options": [
      "The suffix is final",
      "The prefix before i is sorted",
      "Every prior item is at its final index"
    ],
    "correct": 1,
    "why": "Later insertions can shift this prefix, so sorted is weaker than final."
  },
  {
    "question": "What must happen before shifting over the key slot?",
    "options": [
      "Save the key",
      "Discard duplicates",
      "Finish the entire array"
    ],
    "correct": 0,
    "why": "A saved local key survives the temporary duplicate values created by physical shifts."
  },
  {
    "question": "Which binary insertion position preserves stability?",
    "options": [
      "Before all equals",
      "Any equal position",
      "After existing equals"
    ],
    "correct": 2,
    "why": "The upper bound is the first strictly greater prefix value."
  },
  {
    "question": "Why can binary insertion still be quadratic?",
    "options": [
      "Binary search is linear",
      "Shifts can move a linear number of values per insertion",
      "It recursively sorts both sides"
    ],
    "correct": 1,
    "why": "Array movement remains even when locating the destination needs fewer comparisons."
  },
  {
    "question": "How many strict predecessor shifts occur in linear insertion?",
    "options": [
      "Exactly the original strict inversion count",
      "Always n(n-1)/2",
      "Always zero for duplicates"
    ],
    "correct": 0,
    "why": "Each shift removes one out-of-order earlier/later pair; equal pairs do not count."
  }
];
  const modes={
  "shift": {
    "label": "Linear placement · scan predecessors backward",
    "fields": [
      "nums"
    ]
  },
  "binary": {
    "label": "Binary placement · stable upper bound",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Nearly sorted",
    "mode": "shift",
    "values": {
      "nums": "1,2,4,3,5"
    }
  },
  {
    "label": "Binary placement",
    "mode": "binary",
    "values": {
      "nums": "1,2,3,4,5"
    }
  },
  {
    "label": "Equal identities",
    "mode": "shift",
    "values": {
      "nums": "2,2,1"
    }
  }
];
  window.InsertionSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"insertion-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
