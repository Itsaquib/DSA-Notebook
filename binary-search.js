(() => {
  'use strict';const K=window.DSALesson;
  const codes={exact:`def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`.split('\n'),lower:`def search(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`.split('\n'),upper:`def search(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return lo`.split('\n')};
  function validateSorted(nums){K.validateNumbers(nums);if(nums.some((v,i)=>i&&v<nums[i-1]))throw new Error('Binary search needs nondecreasing input; it will not silently sort or change your indices.');return nums;}
  function record(mode,nums,target){if(!Object.hasOwn(codes,mode))throw new Error('Choose a binary search mode.');validateSorted(nums);if(!Number.isInteger(target)||Math.abs(target)>99)throw new Error('Target must be an integer -99..99.');const code=codes[mode],steps=[];let lo=0,hi=mode==='exact'?nums.length-1:nums.length,probes=0,comparisons=0,result=-1;
    function add(text,caption,mid=null,finished=false){const done=nums.map((_,i)=>i<lo||(mode==='exact'?i>hi:i>=hi)?i:-1).filter(i=>i>=0);steps.push({array:[...nums],line:K.line(code,text),caption,variables:`${mode==='exact'?'inclusive [lo,hi]':'half-open [lo,hi)'}: lo=${lo}, hi=${hi}, target=${target}`,lo,hi,mid,probes,comparisons,result,finished,metrics:{'Midpoint probes':probes,'Value comparisons':comparisons,'Candidate positions':Math.max(0,mode==='exact'?hi-lo+1:hi-lo)},lanes:[{label:'Sorted input · green = completed search work; the caption distinguishes a match from ruled-out positions',values:[...nums],labels:nums.map((_,i)=>`index ${i}${i===lo?' · lo':''}${i===(mode==='exact'?hi:hi-1)?' · last':''}`),checking:mid===null||finished?[]:[mid],done:finished&&mid!==null?[...new Set([...done,mid])]:done,emptyMessage:'[] · no array positions'},{label:mode==='exact'?'Returned match index · -1 means absent':'Returned boundary · n is a valid insertion position, not an element index',values:finished?[result]:[],emptyMessage:'No return yet'}]});}
    add(mode==='exact'?'    lo, hi = 0, len(nums) - 1':'    lo, hi = 0, len(nums)','Initialize the correct interval convention.');
    while(mode==='exact'?lo<=hi:lo<hi){const mid=lo+Math.floor((hi-lo)/2);probes++;add('        mid = lo + (hi - lo) // 2',`Probe midpoint ${mid}.`,mid);
      if(mode==='exact'){comparisons++;add('        if nums[mid] == target:',`Does ${nums[mid]} equal ${target}?`,mid);if(nums[mid]===target){result=mid;add('            return mid',`Found target at index ${mid}; duplicates need not return the first one.`,mid,true);return steps;}comparisons++;add('        if nums[mid] < target:',`Compare ${nums[mid]} with ${target} to select a half.`,mid);if(nums[mid]<target){lo=mid+1;add('            lo = mid + 1','Discard midpoint and everything left of it.');}else{hi=mid-1;add('            hi = mid - 1','Discard midpoint and everything right of it.');}}
      else{comparisons++;const right=mode==='lower'?nums[mid]<target:nums[mid]<=target;add(mode==='lower'?'        if nums[mid] < target:':'        if nums[mid] <= target:',right?'Boundary lies strictly after midpoint.':'Midpoint may be the boundary; retain it.',mid);if(right){lo=mid+1;add('            lo = mid + 1','Move the left boundary past midpoint.');}else{hi=mid;add('            hi = mid','Keep midpoint as the right boundary.');}}
    }result=mode==='exact'?-1:lo;add(mode==='exact'?'    return -1':'    return lo',`Return ${result}${result===nums.length&&mode!=='exact'?' (end insertion position)':''}.`,null,true);return steps;
  }
  const solutions=[
  {
    "fn": "binary_find",
    "title": "Binary Search",
    "difficulty": "Easy",
    "slug": "binary-search",
    "problem": "In a sorted nondecreasing integer list, return any index holding target or -1. Duplicates are allowed by this extension; input remains unchanged.",
    "brute": "Scan until the first equal value is found.",
    "bruteCode": "def binary_find(nums, target):\n    # Scan until the first equal value is found.\n    for index, value in enumerate(nums):\n        if value == target:\n            return index\n    return -1",
    "bruteCost": "O(n) worst-case time, O(1) auxiliary space, scalar output.",
    "optimal": "Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.",
    "optimalCode": "def binary_find(nums, target):\n    # Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary state, integer output; sorted random-access input is a precondition, not an uncounted sorting step.",
    "hints": [
      "What can be excluded after comparing the midpoint?",
      "An inclusive interval becomes empty when lo > hi."
    ],
    "trace": [
      [
        "[1,3,5,7,9], target 7",
        "mid 2 gives 5; keep indices 3..4",
        "lo=3"
      ],
      [
        "Next mid 3",
        "Value 7 matches",
        "Return 3"
      ]
    ],
    "edges": "Empty, one value, absent target, endpoints, duplicates; any matching index is valid.",
    "follow": "For first/last occurrence, continue toward a boundary instead of returning immediately."
  },
  {
    "fn": "search_insert",
    "title": "Search Insert Position",
    "difficulty": "Easy",
    "slug": "search-insert-position",
    "problem": "Return the first index whose value is >= target, or n if none exists. Input is sorted nondecreasing; duplicates extend the official contract.",
    "brute": "Scan left to right and return the first qualifying position.",
    "bruteCode": "def search_insert(nums, target):\n    # Scan left to right and return the first qualifying position.\n    for index, value in enumerate(nums):\n        if value >= target:\n            return index\n    return len(nums)",
    "bruteCost": "O(n) time and O(1) auxiliary space; scalar output may equal n.",
    "optimal": "Use a half-open interval and retain midpoint when it might be the first >= target.",
    "optimalCode": "def search_insert(nums, target):\n    # Use a half-open interval and retain midpoint when it might be the first >= target.\n    lo, hi = 0, len(nums)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary space, integer output. No list insertion is performed by this function.",
    "hints": [
      "Is the answer a value or an insertion boundary?",
      "Keep midpoint when its value is already large enough."
    ],
    "trace": [
      [
        "[1,2,2,5], target 2",
        "Retain qualifying midpoints",
        "Boundary 1"
      ],
      [
        "Target 6",
        "All values are too small",
        "Return n=4"
      ]
    ],
    "edges": "Empty returns 0, target before/after all values, and repeated equal values.",
    "follow": "Actually inserting into a contiguous list afterward can shift O(n) references; finding the position is only the search cost."
  },
  {
    "fn": "range_of",
    "title": "Find First and Last Position of Element in Sorted Array",
    "difficulty": "Medium",
    "slug": "find-first-and-last-position-of-element-in-sorted-array",
    "problem": "Return [first,last] target indices in sorted nondecreasing nums, or [-1,-1] if absent.",
    "brute": "Scan every position and retain the first/last matching index.",
    "bruteCode": "def range_of(nums, target):\n    # Scan every position and retain the first/last matching index.\n    first = last = -1\n    for index, value in enumerate(nums):\n        if value == target:\n            if first == -1:\n                first = index\n            last = index\n    return [first, last]",
    "bruteCost": "O(n) time, O(1) auxiliary space and constant-size output.",
    "optimal": "Find lower and upper boundaries separately; verify the lower boundary before converting upper to the last element index.",
    "optimalCode": "def range_of(nums, target):\n    # Find lower and upper boundaries separately; verify the lower boundary before converting upper to the last element index.\n    def boundary(strict):\n        lo, hi = 0, len(nums)\n        while lo < hi:\n            mid = lo + (hi - lo) // 2\n            if nums[mid] < target or (strict and nums[mid] == target):\n                lo = mid + 1\n            else:\n                hi = mid\n        return lo\n    first = boundary(False)\n    if first == len(nums) or nums[first] != target:\n        return [-1, -1]\n    return [first, boundary(True) - 1]",
    "optimalCost": "O(log(n+1)) total time for two searches, O(1) auxiliary working state, two-index output.",
    "hints": [
      "Which boundary is first >= target, and which is first > target?",
      "Absent values still have insertion positions, so verify equality."
    ],
    "trace": [
      [
        "[1,2,2,2,4], target 2",
        "Lower=1; upper=4",
        "[1,3]"
      ],
      [
        "Target 3",
        "Lower points at value 4",
        "[-1,-1]"
      ]
    ],
    "edges": "Empty, all equal, one match, target absent between values, and an upper boundary at n.",
    "follow": "The number of matches is upper-lower, not last-first."
  },
  {
    "fn": "rotated_find",
    "title": "Search in Rotated Sorted Array",
    "difficulty": "Medium",
    "slug": "search-in-rotated-sorted-array",
    "problem": "Search an ascending list of distinct integers rotated at an unknown pivot; return target index or -1, preserving input.",
    "brute": "Use an ordinary linear scan, ignoring the rotation.",
    "bruteCode": "def rotated_find(nums, target):\n    # Use an ordinary linear scan, ignoring the rotation.\n    for index, value in enumerate(nums):\n        if value == target:\n            return index\n    return -1",
    "bruteCost": "O(n) time, O(1) auxiliary state, scalar output.",
    "optimal": "At least one side of midpoint is sorted. Check whether target lies inside that sorted side before choosing the retained half.",
    "optimalCode": "def rotated_find(nums, target):\n    # At least one side of midpoint is sorted.\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[lo] <= nums[mid]:\n            if nums[lo] <= target < nums[mid]:\n                hi = mid - 1\n            else:\n                lo = mid + 1\n        else:\n            if nums[mid] < target <= nums[hi]:\n                lo = mid + 1\n            else:\n                hi = mid - 1\n    return -1",
    "optimalCost": "O(log(n+1)) time and O(1) auxiliary state under the distinct-key rotated-sorted precondition.",
    "hints": [
      "Which half can be proved sorted on this iteration?",
      "A sorted half is useful only if the target lies within its endpoint values."
    ],
    "trace": [
      [
        "[4,5,6,7,0,1,2], target 0",
        "Left half is sorted but excludes 0",
        "Keep right half"
      ],
      [
        "Right interval [0,1,2]",
        "Narrow by ordinary comparisons",
        "Return 4"
      ]
    ],
    "edges": "No rotation, pivot at an endpoint, one value and absent target. Duplicates require additional reasoning and can degrade to linear time.",
    "follow": "Ordinary binary search cannot be applied blindly to the entire rotated sequence."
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
  const practice=[["Binary Search", "Easy", "binary-search", "Maintain an inclusive candidate interval"], ["Search Insert Position", "Easy", "search-insert-position", "First qualifying insertion boundary"], ["First Bad Version", "Easy", "first-bad-version", "First true in a monotone sequence"], ["Guess Number Higher or Lower", "Easy", "guess-number-higher-or-lower", "Use the comparison oracle"], ["Find First and Last Position of Element in Sorted Array", "Medium", "find-first-and-last-position-of-element-in-sorted-array", "Two distinct boundaries"], ["Search in Rotated Sorted Array", "Medium", "search-in-rotated-sorted-array", "Find the provably sorted half"], ["Find Minimum in Rotated Sorted Array", "Medium", "find-minimum-in-rotated-sorted-array", "Retain a possible minimum"], ["Find Peak Element", "Medium", "find-peak-element", "Compare midpoint with a neighbor"], ["Median of Two Sorted Arrays", "Hard", "median-of-two-sorted-arrays", "Search a valid partition"], ["Find Minimum in Rotated Sorted Array II", "Hard", "find-minimum-in-rotated-sorted-array-ii", "Duplicates can weaken elimination"]];
  const quiz=[{"question": "What does the lab do with unsorted input?", "options": ["Silently sorts it", "Rejects it and preserves original indices", "Uses a random midpoint until it works"], "correct": 1, "why": "The search-only bound assumes sorted input; preprocessing is explicit."}, {"question": "Lower bound returns what?", "options": ["First index with value >= target", "Last equal index", "Always a matching index"], "correct": 0, "why": "It is a boundary, so the target can be absent."}, {"question": "Which upper-bound result is valid?", "options": ["Only indices less than n", "-1 for every absent target", "n, after the final element"], "correct": 2, "why": "n is a valid insertion boundary, but not an element to dereference."}, {"question": "Half-open lower bound sees nums[mid]==target. What next?", "options": ["lo=mid+1", "hi=mid", "Return any midpoint"], "correct": 1, "why": "Retain midpoint as a possible first qualifying position."}, {"question": "What does an exact match guarantee with duplicates?", "options": ["The first duplicate", "The last duplicate", "A valid matching index, not necessarily first"], "correct": 2, "why": "Boundary searches are needed for first/last occurrence guarantees."}];
  const modes={"exact": {"label": "Any exact match \u00b7 inclusive interval", "fields": ["nums", "target"]}, "lower": {"label": "Lower bound \u00b7 first >= target", "fields": ["nums", "target"]}, "upper": {"label": "Upper bound \u00b7 first > target", "fields": ["nums", "target"]}};
  const samples=[{"label": "Duplicate boundaries", "mode": "lower", "values": {"nums": "1,2,2,2,5", "target": "2"}}, {"label": "End boundary", "mode": "upper", "values": {"nums": "1,2,2,5", "target": "9"}}, {"label": "Empty exact search", "mode": "exact", "values": {"nums": "[]", "target": "0"}}];
  Object.values(codes).forEach(code=>{code[0]+="  # Sorted nondecreasing random-access input is a precondition.";});
  window.BinarySearchLesson={codes,parseNumbers:K.numbers,record,validateSorted,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"binary-search",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const nums=read('nums',s=>validateSorted(K.numbers(s))),target=read('target',K.integer);return record(mode,nums,target);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
