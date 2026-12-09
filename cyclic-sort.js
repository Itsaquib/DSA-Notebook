/* Cyclic sort: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def place_permutation(values):",
    "    # A permutation of 1..n, with no duplicates. Copy to preserve caller input.",
    "    data, i, swaps = list(values), 0, 0",
    "    while i < len(data):",
    "        home = data[i] - 1",
    "        if home == i:",
    "            i += 1",
    "        else:",
    "            data[i], data[home] = data[home], data[i]",
    "            swaps += 1",
    "    return {\"values\": data, \"swaps\": swaps}"
  ]
};
  function validate(a){K.validateNumbers(a,{limit:16,min:1,max:16});if(new Set(a).size!==a.length||a.some(v=>v>a.length))throw new Error("Use each integer 1..n exactly once; [] is empty.");}

function record(mode,values){validate(values);const data=values.slice(),r=P.recorder(codes,mode);let i=0,swaps=0;const state=(changes=[])=>({lanes:[P.lane('Permutation · value v belongs at index v-1',data,i<data.length?[i]:[],changes,data.map((v,j)=>v===j+1?j:-1).filter(j=>j>=0))],variables:`scan index=${i}`,metrics:{'Swaps':swaps}});r.emit('data, i, swaps = list(values), 0, 0','Copy the input; no caller slots are changed.',state());while(i<data.length){const home=data[i]-1;r.emit('home = data[i] - 1',`Value ${data[i]} has home index ${home}.`,state());if(home===i){i++;r.emit('i += 1','This position is settled; scan the next one.',state());}else{[data[i],data[home]]=[data[home],data[i]];swaps++;r.emit('data[i], data[home] = data[home], data[i]','Place one value at home; recheck the replacement at i.',state([i,home]));}}r.emit('return {"values": data, "swaps": swaps}','Every value is at its unique home.',{...state(),finished:true,result:{values:data,swaps}});return r.steps;
}
  const solutions=[
  {
    "title": "Missing Number",
    "difficulty": "Easy",
    "slug": "missing-number",
    "problem": "You have n distinct integers drawn from 0 through n, with exactly one missing. Find that missing value. For [3, 0, 1], n is 3 and the answer is 2.",
    "hints": [
      "The values are distinct and the allowed range is known. Both details are useful.",
      "Compare the sum you expect with the sum you actually have."
    ],
    "brute": "Try every candidate from 0 to n. The expression candidate in nums scans the list until it finds the value or reaches the end.",
    "bruteCode": "def missing_number_brute(nums):\n    for candidate in range(len(nums) + 1):\n        if candidate not in nums:\n            return candidate",
    "bruteCost": "O(n²) worst-case time from up to n + 1 membership scans. O(1) auxiliary space.",
    "optimal": "The sum 0 + 1 + … + n is n(n + 1)/2. Subtract the actual sum; every present value cancels, leaving the missing one. This works because the range and uniqueness are guaranteed.",
    "optimalCode": "def missing_number(nums):\n    n = len(nums)\n    expected = n * (n + 1) // 2  # Exact integer division.\n    actual = sum(nums)          # This still scans all n items.\n    return expected - actual",
    "optimalCost": "O(n) time for sum(nums), even though the formula takes only a few operations. O(1) auxiliary space under the usual arithmetic model. No input changes or extra list are needed.",
    "trace": [
      [
        "Input [3, 0, 1]",
        "n = 3",
        "allowed values 0…3"
      ],
      [
        "Expected total",
        "3 × 4 // 2",
        "6"
      ],
      [
        "Actual total",
        "3 + 0 + 1",
        "4"
      ],
      [
        "Subtract",
        "6 − 4",
        "return 2"
      ]
    ],
    "edges": "Missing 0 and missing n both work. Our extension returns 0 for []. Duplicates or out-of-range values break the problem’s assumptions.",
    "follow": "What if a language has fixed-width integer overflow? Use a wider type or an XOR approach, which we will cover in bit manipulation.",
    "fn": "missing_number",
    "bruteFn": "missing_number_brute"
  },
  {
    "slug": "find-all-numbers-disappeared-in-an-array",
    "title": "Find All Numbers Disappeared in an Array",
    "difficulty": "Easy",
    "fn": "disappeared",
    "problem": "For n values in1..n, return every value from1..n missing from the input. Values may repeat; preserve caller input.",
    "brute": "Test every expected value by a full membership scan.",
    "bruteCode": "def disappeared(nums):\n    return [value for value in range(1,len(nums)+1) if value not in nums]",
    "bruteCost": "O(N²) time, O(N) returned output and O(1) local state.",
    "optimal": "Place values at home in a copy, guarding equal-home duplicates to avoid endless swaps.",
    "optimalCode": "def disappeared(nums):\n    a=list(nums);i=0\n    while i<len(a):\n        home=a[i]-1\n        if a[home]!=a[i]:a[i],a[home]=a[home],a[i]\n        else:i+=1\n    return [i+1 for i,value in enumerate(a) if value!=i+1]",
    "optimalCost": "O(N) time, O(N) preserving copy plus O(N) output; in-place variant removes the copy.",
    "hints": [
      "Missing homes remain mismatched after all possible placements.",
      "Equal values at home must stop swapping."
    ],
    "trace": [
      [
        "4,3,2,7,8,2,3,1",
        "Homes5 and6 lack matching values",
        "[5,6]"
      ],
      [
        "1,1",
        "Duplicate1 prevents endless swapping",
        "[2]"
      ]
    ],
    "edges": "Empty extended input and repeated values within1..n.",
    "follow": "Return duplicates as well as missing values."
  },
  {
    "slug": "find-all-duplicates-in-an-array",
    "title": "Find All Duplicates in an Array",
    "difficulty": "Medium",
    "fn": "duplicates",
    "problem": "Each value lies in1..n and appears once or twice. Return duplicated values in sorted order in this wrapper; preserve input.",
    "brute": "Count each value by a full scan.",
    "bruteCode": "def duplicates(nums):\n    return [value for value in range(1,len(nums)+1) if nums.count(value)==2]",
    "bruteCost": "O(N²) time, O(R) output and constant local state.",
    "optimal": "Use a copied sign-mark array. A negative home means this value was already seen, then sort the duplicate output.",
    "optimalCode": "def duplicates(nums):\n    a=list(nums);out=[]\n    for item in a:\n        value=abs(item);home=value-1\n        if a[home]<0:out.append(value)\n        else:a[home]=-a[home]\n    return sorted(out)",
    "optimalCost": "O(N + R log(R+1)) time for ordered output; O(N) preserving copy and O(R) result. Without the output sort, placement work is linear.",
    "hints": [
      "The bounded positive domain makes each home index valid.",
      "Sign marks are state, so use abs when reading a modified slot."
    ],
    "trace": [
      [
        "4,3,2,7,8,2,3,1",
        "Second2 and3 see marked homes",
        "[2,3]"
      ],
      [
        "1,1,2",
        "Second1 repeats a marked home",
        "[1]"
      ]
    ],
    "edges": "Values must be positive and appear at most twice under this contract.",
    "follow": "What changes if multiplicities can exceed two?"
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
    "title": "First Missing Positive",
    "difficulty": "Hard",
    "slug": "first-missing-positive",
    "problem": "Find the smallest positive integer absent from the list, using O(n) time and O(1) auxiliary space. For [3, 4, -1, 1], the answer is 2. Positive means greater than zero.",
    "hints": [
      "For n elements, the answer must be somewhere from 1 to n + 1.",
      "Use the list as its own set of labeled homes: value 1 belongs at index 0, value 2 at index 1, and so on."
    ],
    "brute": "Try 1, then 2, then 3, scanning the list for each candidate. At most n values can be present before a candidate is missing.",
    "bruteCode": "def first_missing_positive_brute(nums):\n    candidate = 1\n    while any(value == candidate for value in nums):\n        # any returns True if at least one value matches.\n        candidate += 1\n    return candidate",
    "bruteCost": "O(n²) worst-case time: up to n + 1 scans, each O(n). O(1) auxiliary space: any reads the values one at a time.",
    "optimal": "Place each useful value x in its home at index x − 1 by swapping. A swap exchanges two values. Ignore values outside 1…n, and stop if the home already holds the same value, which prevents duplicate values from looping forever.",
    "optimalCode": "def first_missing_positive(nums):\n    n = len(nums)\n    for i in range(n):\n        while 1 <= nums[i] <= n:\n            home = nums[i] - 1\n            if nums[home] == nums[i]:\n                break      # Already home, or a duplicate.\n            nums[i], nums[home] = nums[home], nums[i]\n    for i in range(n):\n        if nums[i] != i + 1:\n            return i + 1   # This home's value is missing.\n    return n + 1",
    "optimalCost": "O(n) time despite the nested loop: every successful swap fills a previously incorrect home, so there are at most n successful swaps in total. The final scan is O(n). O(1) auxiliary space; the original list is changed.",
    "trace": [
      [
        "Start",
        "n = 4",
        "[3, 4, -1, 1]"
      ],
      [
        "i = 0: send 3 home",
        "swap indexes 0 and 2",
        "[-1, 4, 3, 1]"
      ],
      [
        "i = 1: send 4 home",
        "swap indexes 1 and 3",
        "[-1, 1, 3, 4]"
      ],
      [
        "i = 1: send 1 home",
        "swap indexes 1 and 0",
        "[1, -1, 3, 4]"
      ],
      [
        "Scan homes",
        "index 1 should hold 2",
        "return 2"
      ]
    ],
    "edges": "Empty input returns 1. Duplicates need the equality guard. If all values 1…n are present, return n + 1; zeros and negative values can be ignored.",
    "follow": "What if changing the input is forbidden? A hash set, a structure for unique values, gives O(n) expected time but needs O(n) extra space.",
    "fn": "first_missing_positive",
    "bruteFn": "first_missing_positive_brute"
  }
];
  const practice=[
  [
    "Missing Number",
    "Easy",
    "missing-number",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find All Numbers Disappeared in an Array",
    "Easy",
    "find-all-numbers-disappeared-in-an-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Set Mismatch",
    "Easy",
    "set-mismatch",
    "Find one missing and one duplicated home"
  ],
  [
    "Check if Every Row and Column Contains All Numbers",
    "Easy",
    "check-if-every-row-and-column-contains-all-numbers",
    "Validate a permutation domain before using index tricks"
  ],
  [
    "Find All Duplicates in an Array",
    "Medium",
    "find-all-duplicates-in-an-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Sort Colors",
    "Medium",
    "sort-colors",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Smallest Missing Non-negative Integer After Operations",
    "Medium",
    "smallest-missing-non-negative-integer-after-operations",
    "Contrast residue buckets with direct integer homes"
  ],
  [
    "Find the Duplicate Number",
    "Medium",
    "find-the-duplicate-number",
    "Compare placement with a nonmutating functional-graph method"
  ],
  [
    "First Missing Positive",
    "Hard",
    "first-missing-positive",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Couples Holding Hands",
    "Hard",
    "couples-holding-hands",
    "Use partner identity and a position map for local swaps"
  ]
];
  const quiz=[
  {
    "question": "After swapping at i, should i advance?",
    "options": [
      "No, recheck its replacement",
      "Always",
      "Only on even values"
    ],
    "correct": 0,
    "why": "The new value at i may still be misplaced."
  },
  {
    "question": "What is home for value 3?",
    "options": [
      "Index 3",
      "Index 2",
      "Index 4"
    ],
    "correct": 1,
    "why": "Zero-based indices shift the value by one."
  },
  {
    "question": "Why reject [1,1]?",
    "options": [
      "It is already sorted",
      "Its values are negative",
      "It violates the permutation contract"
    ],
    "correct": 2,
    "why": "Duplicate variants need a separate equal-home guard."
  },
  {
    "question": "How many swaps are sufficient?",
    "options": [
      "At most N-1 for nonempty permutations",
      "Always N²",
      "Exactly N"
    ],
    "correct": 0,
    "why": "Each swap settles at least one previously wrong home."
  },
  {
    "question": "Does this wrapper mutate input?",
    "options": [
      "Yes",
      "No, it copies values",
      "Only if sorted"
    ],
    "correct": 1,
    "why": "The algorithm operates on list(values)."
  }
];
  const modes={
  "trace": {
    "label": "Place a permutation by home index",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "A displaced cycle",
    "mode": "trace",
    "values": {
      "values": "3,1,5,4,2"
    }
  },
  {
    "label": "Already placed",
    "mode": "trace",
    "values": {
      "values": "1,2,3"
    }
  },
  {
    "label": "Empty permutation",
    "mode": "trace",
    "values": {
      "values": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:1,max:16}))];}
  window.CyclicSortLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"place_permutation"};
  function boot(){K.mount({id:"cyclic-sort",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:1,max:16})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
