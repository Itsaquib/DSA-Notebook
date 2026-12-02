(() => {
  'use strict';const K=window.DSALesson;
  const codes={optimized:`def bubble_sort(values):
    nums = list(values)  # Returned copy; the caller's input stays unchanged.
    for end in range(len(nums) - 1, 0, -1):
        swapped = False
        for index in range(end):
            if nums[index] > nums[index + 1]:
                nums[index], nums[index + 1] = nums[index + 1], nums[index]
                swapped = True
        if not swapped:
            break
    return nums`.split('\n'),plain:`def bubble_sort(values):
    nums = list(values)  # Returned copy; the caller's input stays unchanged.
    for end in range(len(nums) - 1, 0, -1):
        for index in range(end):
            if nums[index] > nums[index + 1]:
                nums[index], nums[index + 1] = nums[index + 1], nums[index]
    return nums`.split('\n')};
  function record(mode,values){if(!Object.hasOwn(codes,mode))throw new Error('Choose a bubble sort mode.');K.validateNumbers(values);const nums=[...values],ids=values.map((_,i)=>i),steps=[],code=codes[mode];let comparisons=0,swaps=0,passes=0,end=nums.length-1,swapped=false;
    function add(text,caption,{checking=[],changing=[],finished=false}={}){const done=nums.map((_,i)=>finished||i>end?i:-1).filter(i=>i>=0);steps.push({array:[...nums],line:K.line(code,text),caption,variables:`pass=${passes}, active last index=${end}${mode==='optimized'&&passes?', swapped='+swapped:''}`,values:[...nums],ids:[...ids],comparisons,swaps,passes,end,swapped,result:finished?[...nums]:undefined,finished,metrics:{'Adjacent comparisons':comparisons,'Adjacent swaps':swaps,'Passes started':passes},lanes:[{label:'Working copy · labels track original identities for equal values',values:[...nums],labels:ids.map(id=>`start #${id}`),checking:[...checking],changing:[...changing],done,emptyMessage:'[] · already sorted'},{label:'Original input · unchanged',values:[...values],emptyMessage:'[]'}]});}
    add("    nums = list(values)  # Returned copy; the caller's input stays unchanged.",'Create the output copy; identity labels are recording metadata, not extra Python algorithm arrays.');
    for(end=nums.length-1;end>0;end--){passes++;swapped=false;add(mode==='optimized'?'        swapped = False':'    for end in range(len(nums) - 1, 0, -1):',`Pass ${passes}: move a largest active value to index ${end}.`);for(let i=0;i<end;i++){comparisons++;add('            if nums[index] > nums[index + 1]:',`Compare indices ${i} and ${i+1}: ${nums[i]} and ${nums[i+1]}.`,{checking:[i,i+1]});if(nums[i]>nums[i+1]){[nums[i],nums[i+1]]=[nums[i+1],nums[i]];[ids[i],ids[i+1]]=[ids[i+1],ids[i]];swaps++;add('                nums[index], nums[index + 1] = nums[index + 1], nums[index]','Swap strictly out-of-order neighbors; equal values never cross.',{changing:[i,i+1]});swapped=true;}}
      if(mode==='optimized'){add('        if not swapped:',swapped?'A swap occurred; the next shorter pass may still be needed.':'No swaps: every adjacent pair is ordered, so stop.');if(!swapped){add('            break','Early exit proves the entire copy sorted.');break;}}
    }add('    return nums','Return the stable sorted copy.',{finished:true});return steps;
  }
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
    "fn": "move_zeroes",
    "title": "Move Zeroes",
    "difficulty": "Easy",
    "slug": "move-zeroes",
    "problem": "Mutate nums so all zeros move to the end while nonzero values retain relative order. Return None.",
    "brute": "Build the nonzero list, append enough zeros, then write the result back into the same list.",
    "bruteCode": "def move_zeroes(nums):\n    # Build the nonzero list, append enough zeros, then write the result back into the same list.\n    nonzero = [value for value in nums if value != 0]\n    nums[:] = nonzero + [0] * (len(nums) - len(nonzero))",
    "bruteCost": "O(n) time and O(n) auxiliary copied references; mutates the caller list and returns None.",
    "optimal": "Compact nonzero values into a write prefix, then fill the rest with zeros. This improves space rather than asymptotic time.",
    "optimalCode": "def move_zeroes(nums):\n    # Compact nonzero values into a write prefix, then fill the rest with zeros.\n    write = 0\n    for value in nums:\n        if value != 0:\n            nums[write] = value\n            write += 1\n    for index in range(write, len(nums)):\n        nums[index] = 0",
    "optimalCost": "O(n) time and O(1) auxiliary state; stable nonzero order, in-place mutation and None return.",
    "hints": [
      "Which values need to keep their relative order?",
      "The write position never overtakes the position being read."
    ],
    "trace": [
      [
        "[0,1,0,3,12]",
        "Compact [1,3,12] at the front",
        "Write=3"
      ],
      [
        "Fill remaining slots",
        "Put zeros at indices 3 and 4",
        "[1,3,12,0,0]"
      ]
    ],
    "edges": "Empty, all zero, no zero, negative values and duplicate nonzero values.",
    "follow": "Repeatedly bubbling zeros right is correct but can take quadratic work; compaction avoids repeated crossings."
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
    "fn": "wiggle_sort",
    "title": "Wiggle Sort",
    "difficulty": "Medium",
    "slug": "wiggle-sort",
    "problem": "Mutate nums to satisfy nums[0]<=nums[1]>=nums[2]<=nums[3]..., returning None. Many valid arrangements may exist.",
    "brute": "Sort a copied list, write it back, then exchange pairs at indices (1,2),(3,4),... to make peaks.",
    "bruteCode": "def wiggle_sort(nums):\n    # Sort a copied list, write it back, then exchange pairs at indices (1,2),(3,4),.\n    nums[:] = sorted(nums)\n    for i in range(1, len(nums) - 1, 2):\n        nums[i], nums[i + 1] = nums[i + 1], nums[i]",
    "bruteCost": "O(n log n) time, O(n) auxiliary sorting storage, in-place caller result and None return.",
    "optimal": "Scan neighbors once and swap only when the current alternating inequality is violated. The alternating direction ensures fixing this pair preserves the preceding pair.",
    "optimalCode": "def wiggle_sort(nums):\n    # Scan neighbors once and swap only when the current alternating inequality is violated.\n    for i in range(1, len(nums)):\n        wrong_peak = i % 2 == 1 and nums[i] < nums[i - 1]\n        wrong_valley = i % 2 == 0 and nums[i] > nums[i - 1]\n        if wrong_peak or wrong_valley:\n            nums[i], nums[i - 1] = nums[i - 1], nums[i]",
    "optimalCost": "O(n) time and O(1) auxiliary space, in-place mutation and None return. This produces an alternating arrangement, not a globally sorted list.",
    "hints": [
      "Does every neighboring pair need the same inequality?",
      "Can one local swap fix the current pair without breaking the last one?"
    ],
    "trace": [
      [
        "[3,5,2,1,6,4]",
        "At odd index 3, 1 is too small for a peak",
        "Swap 1 and 2"
      ],
      [
        "[3,5,1,2,6,4]",
        "At even index 4, 6 is too large for a valley",
        "Swap 6 and 2"
      ],
      [
        "Final [3,5,1,6,2,4]",
        "Every alternating inequality holds",
        "One valid answer"
      ]
    ],
    "edges": "Empty, singleton, duplicates and all equal values; the inequalities are non-strict.",
    "follow": "Wiggle Sort II requires strict inequalities and is a different contract."
  },
  {
    "fn": "reverse_pairs",
    "title": "Reverse Pairs",
    "difficulty": "Hard",
    "slug": "reverse-pairs",
    "problem": "Count pairs i<j with nums[i]>2*nums[j], preserving input. These are not the ordinary inversions counted by Bubble sort swaps.",
    "brute": "Test every pair of positions with the doubled-value inequality.",
    "bruteCode": "def reverse_pairs(nums):\n    # Test every pair of positions with the doubled-value inequality.\n    return sum(nums[i] > 2 * nums[j] for i in range(len(nums)) for j in range(i + 1, len(nums)))",
    "bruteCost": "O(n²) time, O(1) auxiliary generator state, integer output.",
    "optimal": "Sort halves recursively, count cross pairs with a monotone right pointer, then merge the halves. Counting uses the doubled threshold before ordinary merge comparisons.",
    "optimalCode": "def reverse_pairs(nums):\n    # Sort halves recursively, count cross pairs with a monotone right pointer, then merge the halves.\n    def visit(values):\n        if len(values) < 2:\n            return values[:], 0\n        middle = len(values) // 2\n        left, count_left = visit(values[:middle])\n        right, count_right = visit(values[middle:])\n        count = count_left + count_right\n        j = 0\n        for value in left:\n            while j < len(right) and value > 2 * right[j]:\n                j += 1\n            count += j\n        merged = []\n        i = j = 0\n        while i < len(left) and j < len(right):\n            if left[i] <= right[j]:\n                merged.append(left[i]); i += 1\n            else:\n                merged.append(right[j]); j += 1\n        merged.extend(left[i:]); merged.extend(right[j:])\n        return merged, count\n    return visit(list(nums))[1]",
    "optimalCost": "O(n log(n+1)) time, O(n) peak copied/merged arrays plus O(log(n+1)) recursion, integer output. Large-integer doubling/comparisons add bit costs.",
    "hints": [
      "Once left/right halves are sorted, can the right threshold pointer ever move backward?",
      "Use nums[i]>2*nums[j], not the ordinary inversion condition."
    ],
    "trace": [
      [
        "[1,3,2,3,1]",
        "Qualifying pairs are each earlier 3 with the final 1",
        "2"
      ],
      [
        "[-5,-5]",
        "-5 > 2*(-5) is true",
        "1, despite equal values"
      ]
    ],
    "edges": "Empty, negatives, duplicates, zeros and values near fixed-width multiplication limits.",
    "follow": "Merge sort later develops this divide-and-count structure; Bubble sort swap counts alone cannot answer this threshold problem."
  }
];
  const practice=[["Height Checker", "Easy", "height-checker", "Expected positions versus swap count"], ["Move Zeroes", "Easy", "move-zeroes", "Stable nonzero compaction"], ["Sort Array By Parity", "Easy", "sort-array-by-parity", "Partition two categories"], ["Squares of a Sorted Array", "Easy", "squares-of-a-sorted-array", "Compare endpoints before filling output"], ["Sort Colors", "Medium", "sort-colors", "Classify a shrinking unknown region"], ["Wiggle Sort", "Medium", "wiggle-sort", "Fix alternating neighboring inequalities"], ["Sort an Array", "Medium", "sort-an-array", "Choose a scalable general sorting method"], ["Next Permutation", "Medium", "next-permutation", "Rearrange the smallest possible suffix"], ["Reverse Pairs", "Hard", "reverse-pairs", "Count the doubled-value threshold"], ["Count of Smaller Numbers After Self", "Hard", "count-of-smaller-numbers-after-self", "Stretch: merge or indexed counting"]];
  const quiz=[{"question": "What does one completed left-to-right pass guarantee?", "options": ["The whole list is sorted", "A largest active value is at the active right edge", "The smallest value is always first"], "correct": 1, "why": "Neighbor comparisons carry a largest encountered value rightward."}, {"question": "Which swap test preserves stability?", "options": ["left > right", "left >= right", "Always swap"], "correct": 0, "why": "Equal values must not cross to retain their original relative order."}, {"question": "When is early exit justified?", "options": ["After any one comparison without a swap", "After the first swap", "After an entire pass without swaps"], "correct": 2, "why": "All adjacent pairs in that pass must be ordered."}, {"question": "Space of this copy-returning function is?", "options": ["O(1) total including output", "O(n) output plus O(1) loop state", "O(n²) algorithm storage"], "correct": 1, "why": "The returned copy is real output storage; recorder snapshots are separate."}, {"question": "Adjacent swap count equals what?", "options": ["Number of misplaced positions", "The doubled-threshold reverse-pair count", "Initial ordinary inversion count"], "correct": 2, "why": "Each strict adjacent exchange removes one pair whose order was inverted."}];
  const modes={"optimized": {"label": "Bubble sort \u00b7 stop after a no-swap pass", "fields": ["nums"]}, "plain": {"label": "Bubble sort \u00b7 every fixed pass", "fields": ["nums"]}};
  const samples=[{"label": "Already sorted", "mode": "optimized", "values": {"nums": "1,2,3,4,5"}}, {"label": "Reverse order", "mode": "optimized", "values": {"nums": "5,4,3,2,1"}}, {"label": "Duplicate identities", "mode": "optimized", "values": {"nums": "3,2,1,2"}}];
  Object.values(codes).forEach(code=>{code[0]+="  # Strict adjacent swaps preserve equal-value order.";});
  window.BubbleSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"bubble-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read('nums',K.numbers));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
