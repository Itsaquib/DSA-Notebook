/* Two pointers: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def sorted_pair(values, target):",
    "    # Sorted ascending input; return two distinct zero-based indices or None.",
    "    left, right, probes = 0, len(values) - 1, 0",
    "    while left < right:",
    "        total = values[left] + values[right]",
    "        probes += 1",
    "        if total == target:",
    "            return {\"pair\": [left, right], \"probes\": probes}",
    "        if total < target:",
    "            left += 1",
    "        else:",
    "            right -= 1",
    "    return {\"pair\": None, \"probes\": probes}"
  ]
};
  function validate(a,t){F.sorted(a);P.whole(t,-198,198);}

function record(mode,values,target){validate(values,target);const r=P.recorder(codes,mode);let left=0,right=values.length-1,probes=0;
 const state=()=>({lanes:[P.lane('Sorted values',values,left<right?[left,right]:[])],variables:`left=${left}; right=${right}; target=${target}`,metrics:{'Pair probes':probes}});
 r.emit('left, right, probes = 0, len(values) - 1, 0','Start at opposite ends of sorted input.',state());while(left<right){const total=values[left]+values[right];probes++;r.emit('probes += 1',`Compare sum ${total} with target ${target}.`,state());if(total===target){const result={pair:[left,right],probes};r.emit('return {"pair": [left, right], "probes": probes}','The two distinct positions form the target.',{...state(),lanes:[...state().lanes,P.lane('Pair indices',result.pair)],finished:true,result});return r.steps;}if(total<target){left++;r.emit('left += 1','Even the largest partner is too small for the old left value.',state());}else{right--;r.emit('right -= 1','Even the smallest partner is too large for the old right value.',state());}}
 const result={pair:null,probes};r.emit('return {"pair": None, "probes": probes}','No distinct-index pair remains.',{...state(),lanes:[...state().lanes,P.lane('Pair result',[null])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Valid Palindrome",
    "difficulty": "Easy",
    "slug": "valid-palindrome",
    "problem": "For an ASCII string s, ignore non-alphanumeric characters and letter case, then decide whether the remaining characters read the same in both directions. Empty cleaned text is a palindrome.",
    "hints": [
      "The next meaningful character can come from either end.",
      "Can two indices skip punctuation without allocating a cleaned copy?"
    ],
    "brute": "Build a lowercase list of meaningful characters and compare it with its reversal. This is a simple baseline; a deque could also consume that cleaned sequence from both ends, but still needs linear copied storage.",
    "bruteCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    cleaned = [char.lower() for char in s if char.isalnum()]\n    return cleaned == cleaned[::-1]",
    "bruteCost": "O(n) time and O(n) auxiliary storage for the filtered list and its reverse, plus one boolean output. ASCII validation is another linear scan; it does not change the bound.",
    "optimal": "Move left/right indices inward, skipping punctuation on each side, then compare lowercase characters. Every index advances monotonically; this keeps the two-ended reasoning while removing the copied sequence.",
    "optimalCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True",
    "optimalCost": "O(n) time and O(1) auxiliary space for indices, with one boolean output. Under the ASCII contract, each character check/lowercase conversion has constant cost; the improvement is space, not asymptotic time.",
    "trace": [
      [
        "\"A, b a!\"",
        "Skip !; compare A with a",
        "Match"
      ],
      [
        "Middle region \", b \"",
        "Skip comma/spaces; only b remains",
        "True"
      ],
      [
        "\"race a car\"",
        "Cleaned text is raceacar",
        "An unequal pair gives False"
      ]
    ],
    "edges": "Empty strings, punctuation only, one character, mixed case, and digits. This example rejects non-ASCII text rather than silently choosing a Unicode normalization or case-expansion policy; the numeric lab instead compares exact integer values.",
    "follow": "A deque is useful when values arrive or leave at endpoints. If all text is already indexable, two pointers can avoid constructing a deque; neither approach needs the values to be sorted.",
    "fn": "valid_palindrome"
  },
  {
    "title": "Remove Duplicates from Sorted Array",
    "difficulty": "Easy",
    "slug": "remove-duplicates-from-sorted-array",
    "problem": "Given sorted nums, modify it so the first k positions contain each distinct value once in sorted order. Return k; values after k do not matter, and physical length need not change.",
    "hints": [
      "Sorted duplicates sit next to each other.",
      "Use separate positions for reading and writing."
    ],
    "brute": "Build a separate list of distinct values, then copy it into the input prefix. This uses extra storage even though the result fits in the input.",
    "bruteCode": "def remove_duplicates(nums):\n    unique = []\n    for value in nums:\n        if not unique or unique[-1] != value:\n            unique.append(value)\n    nums[:len(unique)] = unique\n    return len(unique)",
    "bruteCost": "O(n) amortized time and O(n) auxiliary space for unique and slice-assignment bookkeeping. Output is the modified input prefix plus scalar k.",
    "optimal": "Let k be the length of the completed unique prefix. Read each value and write it only when it differs from the last kept value; the write position never overtakes the read position.",
    "optimalCode": "def remove_duplicates(nums):\n    k = 0\n    for value in nums:\n        if k == 0 or nums[k - 1] != value:\n            nums[k] = value  # Compact into the original prefix.\n            k += 1\n    return k",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary space. Each value is read once and written at most once; no separate output list is allocated.",
    "trace": [
      [
        "[1,1,2,2,3]",
        "keep first 1; skip the next",
        "k=1"
      ],
      [
        "read 2, then another 2",
        "write one 2 at index 1",
        "prefix [1,2]"
      ],
      [
        "read 3",
        "write at index 2",
        "k=3; prefix [1,2,3]"
      ]
    ],
    "edges": "Empty returns 0, all equal returns 1, and all distinct keeps the whole list. Sorted order is required; the untouched suffix is not part of the answer.",
    "follow": "How does a logical length differ from shrinking the Python list with del nums[k:]? Deleting the suffix changes physical list length and may affect capacity.",
    "fn": "remove_duplicates"
  },
  {
    "slug": "two-sum-ii-input-array-is-sorted",
    "title": "Two Sum II - Input Array Is Sorted",
    "difficulty": "Medium",
    "fn": "two_sum_sorted",
    "problem": "Given ascending values, return one-based indices of two distinct positions summing to target, or None in this extended wrapper.",
    "brute": "Try each unordered pair in index order.",
    "bruteCode": "def two_sum_sorted(a,target):\n    for i in range(len(a)):\n        for j in range(i+1,len(a)):\n            if a[i]+a[j]==target:return [i+1,j+1]\n    return None",
    "bruteCost": "O(N²) time, O(1) auxiliary and constant-size output.",
    "optimal": "Sorted extremes prove which endpoint cannot participate in any remaining pair.",
    "optimalCode": "def sorted_pair(values, target):\n    # Sorted ascending input; return two distinct zero-based indices or None.\n    left, right, probes = 0, len(values) - 1, 0\n    while left < right:\n        total = values[left] + values[right]\n        probes += 1\n        if total == target:\n            return {\"pair\": [left, right], \"probes\": probes}\n        if total < target:\n            left += 1\n        else:\n            right -= 1\n    return {\"pair\": None, \"probes\": probes}\n\ndef two_sum_sorted(a,target):\n    pair=sorted_pair(a,target)[\"pair\"]\n    return None if pair is None else [i+1 for i in pair]",
    "optimalCost": "O(N) time, O(1) auxiliary. The wrapper converts the lab’s zero-based pair to one-based output.",
    "hints": [
      "The smallest and largest remaining values bound every partner.",
      "Move only the endpoint whose best possible partner still fails."
    ],
    "trace": [
      [
        "2,7,11,15 target9",
        "2+15 too large, then2+11",
        "2+7 -> [1,2]"
      ],
      [
        "3,3 target6",
        "Distinct positions hold equal values",
        "[1,2]"
      ]
    ],
    "edges": "Duplicates, negative values, empty extended input and index convention.",
    "follow": "Preserve original indices when the source is unsorted."
  },
  {
    "slug": "3sum",
    "title": "3Sum",
    "difficulty": "Medium",
    "fn": "three_sum",
    "problem": "Return each distinct sorted value triple summing to zero, without mutating the input.",
    "brute": "Enumerate triples, normalize each to a sorted tuple, and deduplicate in a set.",
    "bruteCode": "def three_sum(nums):\n    out=set()\n    for i in range(len(nums)):\n        for j in range(i+1,len(nums)):\n            for k in range(j+1,len(nums)):\n                if nums[i]+nums[j]+nums[k]==0:out.add(tuple(sorted((nums[i],nums[j],nums[k]))))\n    return [list(t) for t in sorted(out)]",
    "bruteCost": "O(N³ + R log(R+1)) time; O(R) distinct output/set plus O(1) temporary triple.",
    "optimal": "Sort a copy, fix a first value, then solve a two-pointer pair problem while skipping equal anchors and partners.",
    "optimalCode": "def three_sum(nums):\n    a=sorted(nums);out=[]\n    for i in range(len(a)-2):\n        if i and a[i]==a[i-1]:continue\n        left,right=i+1,len(a)-1\n        while left<right:\n            total=a[i]+a[left]+a[right]\n            if total<0:left+=1\n            elif total>0:right-=1\n            else:\n                out.append([a[i],a[left],a[right]])\n                x,y=a[left],a[right]\n                while left<right and a[left]==x:left+=1\n                while left<right and a[right]==y:right-=1\n    return out",
    "optimalCost": "O(N²) time after O(N log N) sort; O(N) sorted copy and O(R) output.",
    "hints": [
      "Fixing one value leaves a sorted target-pair question.",
      "Skip duplicate anchors and matched partner values, not valid different triples."
    ],
    "trace": [
      [
        "-1,0,1,2,-1,-4",
        "Sorted anchor -1 finds pairs",
        "[-1,-1,2],[-1,0,1]"
      ],
      [
        "0,0,0,0",
        "Skip equal anchor and partners",
        "Only [0,0,0]"
      ]
    ],
    "edges": "Fewer than3 values, all zeros, duplicate values and signed inputs.",
    "follow": "Generalize to k-sum while accounting for output size."
  },
  {
    "title": "Trapping Rain Water",
    "difficulty": "Hard",
    "slug": "trapping-rain-water",
    "problem": "Given nonnegative integer bar heights of unit width, return the total trapped rainwater. Water above a bar is limited by the shorter of the tallest walls on its two sides.",
    "hints": [
      "A bar’s height alone is insufficient: inspect both sides.",
      "Precompute the best left and right walls instead of rescanning."
    ],
    "brute": "At every index, scan both sides to find the highest left and right walls, including the current bar. Add min(left, right) - height.",
    "bruteCode": "def trapped_water(height):\n    total = 0\n    for i in range(len(height)):\n        left = right = height[i]\n        for j in range(i):\n            left = max(left, height[j])\n        for j in range(i + 1, len(height)):\n            right = max(right, height[j])\n        total += min(left, right) - height[i]\n    return total",
    "bruteCost": "O(n²) time and O(1) auxiliary space plus scalar output. Each bar scans up to n - 1 other bars.",
    "optimal": "Build arrays of tallest walls seen from each direction. They are a time-for-memory trade: each wall answer can then be reused in constant time.",
    "optimalCode": "def trapped_water(height):\n    if not height:\n        return 0\n    n = len(height)\n    left, right = [0] * n, [0] * n\n    left[0], right[-1] = height[0], height[-1]\n    for i in range(1, n):\n        left[i] = max(left[i - 1], height[i])  # Reuse the previous wall.\n    for i in range(n - 2, -1, -1):\n        right[i] = max(right[i + 1], height[i])\n    total = 0\n    for i in range(n):\n        total += min(left[i], right[i]) - height[i]\n    return total",
    "optimalCost": "O(n) worst-case time and O(n) auxiliary space for two wall arrays; scalar output. Three linear scans replace a scan for every bar, and both arrays coexist at peak.",
    "trace": [
      [
        "height [3,0,2,0,4]",
        "left [3,3,3,3,4], right [4,4,4,4,4]",
        "walls known"
      ],
      [
        "per-index water",
        "[0,3,1,3,0]",
        "total 7"
      ]
    ],
    "edges": "Empty, one bar, two bars, or monotone heights trap 0. Heights must be nonnegative; a low bar alone does not imply trapped water.",
    "follow": "Can two endpoints and two wall maxima reduce auxiliary storage to O(1)? Prove which side is safe to settle before implementing that later two-pointer technique.",
    "fn": "trapped_water"
  }
];
  const practice=[
  [
    "Valid Palindrome",
    "Easy",
    "valid-palindrome",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Remove Duplicates from Sorted Array",
    "Easy",
    "remove-duplicates-from-sorted-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Move Zeroes",
    "Easy",
    "move-zeroes",
    "Use read/write indices with a different invariant"
  ],
  [
    "Squares of a Sorted Array",
    "Easy",
    "squares-of-a-sorted-array",
    "Compare absolute extremes and fill output from the end"
  ],
  [
    "Two Sum II - Input Array Is Sorted",
    "Medium",
    "two-sum-ii-input-array-is-sorted",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "3Sum",
    "Medium",
    "3sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Sort Colors",
    "Medium",
    "sort-colors",
    "Maintain three regions rather than one pair-sum interval"
  ],
  [
    "Container With Most Water",
    "Medium",
    "container-with-most-water",
    "Prove why the shorter endpoint is the one to move"
  ],
  [
    "3Sum Closest",
    "Medium",
    "3sum-closest",
    "Fix an anchor and track the closest pair-sum candidate"
  ],
  [
    "Trapping Rain Water",
    "Hard",
    "trapping-rain-water",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Why discard -4 when -4+7<6?",
    "options": [
      "Every smaller partner also fails",
      "Negative values are forbidden",
      "The target must be positive"
    ],
    "correct": 0,
    "why": "Sorted order makes 7 the largest available partner."
  },
  {
    "question": "Can [3,3] make target 6?",
    "options": [
      "No, values must differ",
      "Yes, using two indices",
      "Only after deduplication"
    ],
    "correct": 1,
    "why": "Distinct positions may hold equal values."
  },
  {
    "question": "What breaks the endpoint proof?",
    "options": [
      "Duplicate values",
      "A negative target",
      "Unsorted input"
    ],
    "correct": 2,
    "why": "The ordering is what bounds all alternative partners."
  },
  {
    "question": "How much auxiliary scan memory?",
    "options": [
      "O(1)",
      "O(N)",
      "O(N²)"
    ],
    "correct": 0,
    "why": "Only endpoints, sum and probe counter are needed."
  },
  {
    "question": "When do you stop searching?",
    "options": [
      "Only after checking left==right",
      "When left>=right",
      "After one failure"
    ],
    "correct": 1,
    "why": "A pair must use two distinct positions."
  }
];
  const modes={
  "trace": {
    "label": "Sorted target pair",
    "fields": [
      "values",
      "target"
    ]
  }
};
  const samples=[
  {
    "label": "Opposite endpoints",
    "mode": "trace",
    "values": {
      "values": "-4,-1,0,2,4,7",
      "target": "6"
    }
  },
  {
    "label": "Duplicate values",
    "mode": "trace",
    "values": {
      "values": "3,3",
      "target": "6"
    }
  },
  {
    "label": "No solution",
    "mode": "trace",
    "values": {
      "values": "1,2,8",
      "target": "6"
    }
  },
  {
    "label": "Empty values",
    "mode": "trace",
    "values": {
      "values": "[]",
      "target": "6"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('target',t=>K.integer(t,-198,198))];}
  window.TwoPointersLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"sorted_pair"};
  function boot(){K.mount({id:"two-pointers",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('target',t=>K.integer(t,-198,198)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
