(() => {
  'use strict';const K=window.DSALesson;
  const codes={first:`def search(nums, target):
    for index, value in enumerate(nums):
        if value == target:
            return index
    return -1`.split('\n'),last:`def search(nums, target):
    answer = -1
    for index, value in enumerate(nums):
        if value == target:
            answer = index
    return answer`.split('\n'),all:`def search(nums, target):
    answer = []
    for index, value in enumerate(nums):
        if value == target:
            answer.append(index)
    return answer`.split('\n'),threshold:`def search(nums, target):
    for index, value in enumerate(nums):
        if value >= target:
            return index
    return -1`.split('\n')};
  function record(mode,nums,target){if(!Object.hasOwn(codes,mode))throw new Error('Choose a search mode.');K.validateNumbers(nums);if(!Number.isInteger(target)||Math.abs(target)>99)throw new Error('Target must be an integer -99..99.');const code=codes[mode],steps=[];let comparisons=0,answer=mode==='all'?[]:-1,visited=[];
    function add(text,caption,checking=[],finished=false){steps.push({array:[...nums],line:K.line(code,text),caption,variables:`target=${target}, comparisons=${comparisons}`,comparisons,result:K.clone(answer),visited:[...visited],finished,metrics:{'Value comparisons':comparisons,'Positions inspected':comparisons},lanes:[{label:'Input · green means search work finished at that position, not necessarily a match',values:[...nums],checking:[...checking],done:[...visited],emptyMessage:'[] · no positions to inspect'},{label:'Answer index / indices · -1 means absent',values:mode==='all'?[...answer]:finished?[answer]:[],emptyMessage:'No returned answer yet'}]});}
    if(mode==='last'||mode==='all')add(mode==='all'?'    answer = []':'    answer = -1','Initialize the result.');
    for(let i=0;i<nums.length;i++){comparisons++;const match=mode==='threshold'?nums[i]>=target:nums[i]===target;add(mode==='threshold'?'        if value >= target:':'        if value == target:',`Inspect index ${i}: ${nums[i]} ${mode==='threshold'?'>=':'=='} ${target} is ${match}.`,[i]);visited.push(i);if(match){if(mode==='all'){answer.push(i);add('            answer.append(index)',`Record matching index ${i}.`,[i]);}else if(mode==='last'){answer=i;add('            answer = index',`Latest match is now ${i}; continue.`,[i]);}else{answer=i;add('            return index',`Return first qualifying index ${i}.`,[],true);return steps;}}}
    add(mode==='all'||mode==='last'?'    return answer':'    return -1',`Search complete. Return ${K.py(answer)}.`,[],true);return steps;
  }
  const solutions=[
  {
    "fn": "even_digits",
    "title": "Find Numbers with Even Number of Digits",
    "difficulty": "Easy",
    "slug": "find-numbers-with-even-number-of-digits",
    "problem": "Count nonnegative integers with an even number of decimal digits; zero has one digit. Preserve input.",
    "brute": "Convert each value to decimal text and inspect its length.",
    "bruteCode": "def even_digits(nums):\n    # Convert each value to decimal text and inspect its length.\n    if any(value < 0 for value in nums):\n        raise ValueError(\"values must be nonnegative\")\n    return sum(len(str(value)) % 2 == 0 for value in nums)",
    "bruteCost": "O(nD) time, O(D) temporary text for maximum digit length D, scalar output.",
    "optimal": "Count digits by repeated integer division, avoiding a decimal string allocation; this is a space improvement, not an asymptotic time improvement.",
    "optimalCode": "def even_digits(nums):\n    # Count digits by repeated integer division, avoiding a decimal string allocation; this is a space improvement, not an asymptotic time improvement.\n    if any(value < 0 for value in nums):\n        raise ValueError(\"values must be nonnegative\")\n    answer = 0\n    for value in nums:\n        digits = 1\n        while value >= 10:\n            value //= 10\n            digits += 1\n        answer += digits % 2 == 0\n    return answer",
    "optimalCost": "O(nD) division steps and O(1) working integer slots in the fixed-size-arithmetic model; arbitrary-size division adds bit costs.",
    "hints": [
      "What predicate qualifies a value?",
      "Zero must not accidentally be treated as having zero digits."
    ],
    "trace": [
      [
        "[0,12,345,1000]",
        "Digit lengths 1,2,3,4",
        "2 qualify"
      ],
      [
        "No values",
        "No qualifying positions",
        "0"
      ]
    ],
    "edges": "Zero, powers of ten, empty input and negative-input rejection.",
    "follow": "A lookup table for a guaranteed bounded domain can replace repeated digit counting."
  },
  {
    "fn": "richest",
    "title": "Richest Customer Wealth",
    "difficulty": "Easy",
    "slug": "richest-customer-wealth",
    "problem": "Return the largest row sum of nonnegative account balances; allow empty input with result 0 and empty rows with wealth 0.",
    "brute": "Compute and retain every customer total, then find the maximum.",
    "bruteCode": "def richest(accounts):\n    # Compute and retain every customer total, then find the maximum.\n    if any(value < 0 for row in accounts for value in row):\n        raise ValueError(\"balances must be nonnegative\")\n    totals = [sum(row) for row in accounts]\n    return max(totals, default=0)",
    "bruteCost": "O(R+V) time for R rows and V balances, O(R) auxiliary totals, one integer output.",
    "optimal": "Keep only the best total while scanning rows; individual totals need not survive.",
    "optimalCode": "def richest(accounts):\n    # Keep only the best total while scanning rows; individual totals need not survive.\n    if any(value < 0 for row in accounts for value in row):\n        raise ValueError(\"balances must be nonnegative\")\n    best = 0\n    for row in accounts:\n        total = sum(row)\n        best = max(best, total)\n    return best",
    "optimalCost": "O(R+V) time and O(1) auxiliary working state; output is one integer. Validation is included.",
    "hints": [
      "Do all row totals need to be stored?",
      "After each row, best is the maximum among rows already examined."
    ],
    "trace": [
      [
        "[[1,2],[4],[0,6]]",
        "Totals 3,4,6",
        "Best becomes 3→4→6"
      ],
      [
        "Empty accounts",
        "Initial best is 0",
        "0"
      ]
    ],
    "edges": "Empty rows, all zero balances, ties, and empty input.",
    "follow": "To return the customer index too, define the tie policy and store the corresponding index."
  },
  {
    "fn": "gas_start",
    "title": "Gas Station",
    "difficulty": "Medium",
    "slug": "gas-station",
    "problem": "For equal-length nonnegative gas/cost lists on a circular route, return any feasible starting index, or -1. Empty input returns -1.",
    "brute": "Try every starting station and simulate a complete lap, stopping a candidate when fuel becomes negative.",
    "bruteCode": "def gas_start(gas, cost):\n    # Try every starting station and simulate a complete lap, stopping a candidate when fuel becomes negative.\n    if len(gas) != len(cost) or any(v < 0 for v in gas + cost):\n        raise ValueError(\"equal-length nonnegative lists required\")\n    n = len(gas)\n    for start in range(n):\n        tank = 0\n        for step in range(n):\n            index = (start + step) % n\n            tank += gas[index] - cost[index]\n            if tank < 0:\n                break\n        else:\n            return start\n    return -1",
    "bruteCost": "O(n²) time; validation concatenation uses O(n) temporary storage, then O(1) simulation state.",
    "optimal": "Track total surplus and one candidate tank. If the tank first fails at station i, every candidate from the current start through i fails, so restart at i+1.",
    "optimalCode": "def gas_start(gas, cost):\n    # Track total surplus and one candidate tank.\n    if len(gas) != len(cost) or any(v < 0 for v in gas) or any(v < 0 for v in cost):\n        raise ValueError(\"equal-length nonnegative lists required\")\n    if not gas:\n        return -1\n    total = tank = start = 0\n    for i in range(len(gas)):\n        delta = gas[i] - cost[i]\n        total += delta\n        tank += delta\n        if tank < 0:\n            start = i + 1\n            tank = 0\n    return start if total >= 0 else -1",
    "optimalCost": "O(n) time and O(1) auxiliary state, integer output. Candidate elimination is a greedy proof beyond basic equality search.",
    "hints": [
      "What does a failed partial lap tell you about starts inside it?",
      "Global total must be nonnegative for any start to work."
    ],
    "trace": [
      [
        "gas=[1,2,3,4,5], cost=[3,4,5,1,2]",
        "Failures discard starts 0,1,2",
        "Candidate 3"
      ],
      [
        "Final total=0",
        "A complete feasible lap exists",
        "Return 3"
      ]
    ],
    "edges": "Empty, one station, all zero, impossible total, and multiple feasible starts.",
    "follow": "Returning the first feasible index would require a different tie contract; this function accepts any valid start."
  },
  {
    "fn": "triplet",
    "title": "Increasing Triplet Subsequence",
    "difficulty": "Medium",
    "slug": "increasing-triplet-subsequence",
    "problem": "Return whether indices i<j<k have strictly increasing integer values; the values need not be adjacent.",
    "brute": "Enumerate every ordered triple of indices and test its values.",
    "bruteCode": "def triplet(nums):\n    # Enumerate every ordered triple of indices and test its values.\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            for k in range(j + 1, len(nums)):\n                if nums[i] < nums[j] < nums[k]:\n                    return True\n    return False",
    "bruteCost": "O(n³) worst-case time, O(1) auxiliary space, boolean output.",
    "optimal": "Maintain the smallest single value and the smallest possible second value of an increasing pair. A later value greater than both completes a triplet.",
    "optimalCode": "def triplet(nums):\n    # Maintain the smallest single value and the smallest possible second value of an increasing pair.\n    first = second = float(\"inf\")\n    for value in nums:\n        if value <= first:\n            first = value\n        elif value <= second:\n            second = value\n        else:\n            return True\n    return False",
    "optimalCost": "O(n) time and O(1) auxiliary state, boolean output; thresholds summarize earlier evidence rather than storing all pairs.",
    "hints": [
      "Can you retain the easiest pair for a future value to extend?",
      "Use <= when replacing thresholds so equal values do not qualify as strictly increasing."
    ],
    "trace": [
      [
        "[2,1,5,0,4,6]",
        "Thresholds become first=0, second=4",
        "6 completes a triplet"
      ],
      [
        "[2,2,2]",
        "Equality only replaces thresholds",
        "False"
      ]
    ],
    "edges": "Fewer than three values, duplicates, descending order, negatives and late answers.",
    "follow": "Threshold values may come from different moments; the invariant guarantees an earlier supporting pair exists."
  },
  {
    "fn": "missing_positive",
    "title": "First Missing Positive",
    "difficulty": "Hard",
    "slug": "first-missing-positive",
    "problem": "Return the smallest missing positive integer. The improved solution may rearrange the input to meet the official constant-auxiliary-space requirement; copy first if preservation is required.",
    "brute": "Test candidates 1,2,... using list membership until the first absent candidate.",
    "bruteCode": "def missing_positive(nums):\n    # Test candidates 1,2,.\n    candidate = 1\n    while candidate in nums:\n        candidate += 1\n    return candidate",
    "bruteCost": "O(n²) worst-case time and O(1) auxiliary state, scalar output; answer is at most n+1.",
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
    "follow": "This placement pattern is developed in Cyclic sort; distinguish the final linear scan from the prerequisite rearrangement."
  }
];
  const practice=[["Find Numbers with Even Number of Digits", "Easy", "find-numbers-with-even-number-of-digits", "Scan a digit-count predicate"], ["Richest Customer Wealth", "Easy", "richest-customer-wealth", "Maintain a rolling best total"], ["Find Pivot Index", "Easy", "find-pivot-index", "Compare left and right totals"], ["Unique Number of Occurrences", "Easy", "unique-number-of-occurrences", "Compare occurrence counts"], ["Gas Station", "Medium", "gas-station", "Discard a failed candidate interval"], ["Increasing Triplet Subsequence", "Medium", "increasing-triplet-subsequence", "Retain the easiest pair to extend"], ["Product of Array Except Self", "Medium", "product-of-array-except-self", "Prefix and suffix accumulation"], ["Maximum Subarray", "Medium", "maximum-subarray", "Best ending-here invariant"], ["First Missing Positive", "Hard", "first-missing-positive", "Placement followed by a linear scan"], ["Trapping Rain Water", "Hard", "trapping-rain-water", "Stretch: left/right boundary information"]];
  const quiz=[{"question": "Which input order is required?", "options": ["Ascending only", "No sorted order is required", "Descending only"], "correct": 1, "why": "Linear search can inspect unsorted data in its existing order."}, {"question": "First match is at index 0. Is that a valid answer?", "options": ["Yes", "No; zero means missing", "Only for sorted input"], "correct": 0, "why": "Index zero is a real position; use an explicit absence contract."}, {"question": "Which mode must keep scanning after a match?", "options": ["First match", "First >= threshold", "All matches"], "correct": 2, "why": "Later matches must also be returned."}, {"question": "Absent target in n values needs how many equality checks here?", "options": ["Always one", "n", "log n"], "correct": 1, "why": "Every unexamined position could still contain the target."}, {"question": "Threshold search returns which answer?", "options": ["The smallest qualifying value", "A sorted copy", "The first qualifying position"], "correct": 2, "why": "The predicate defines qualification; scanning order defines first."}];
  const modes={"first": {"label": "First exact match", "fields": ["nums", "target"]}, "last": {"label": "Last exact match", "fields": ["nums", "target"]}, "all": {"label": "All exact-match indices", "fields": ["nums", "target"]}, "threshold": {"label": "First value >= threshold", "fields": ["nums", "target"]}};
  const samples=[{"label": "All duplicate matches", "mode": "all", "values": {"nums": "4,1,4,9,4", "target": "4"}}, {"label": "Empty input", "mode": "first", "values": {"nums": "[]", "target": "0"}}, {"label": "Predicate is not sorting", "mode": "threshold", "values": {"nums": "1,8,4", "target": "3"}}];
  Object.values(codes).forEach(code=>{code[0]+="  # Sequential inspection; preserve the caller input.";});
  window.LinearSearchLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"linear-search",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const nums=read('nums',K.numbers),target=read('target',K.integer);return record(mode,nums,target);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
