/* Mock interviews: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def rehearse_pair(values, target, minutes):",
    "    # Rehearsal allocation is guidance, not an automatic interview score.",
    "    weights = [(\"clarify\", 2), (\"baseline\", 2), (\"improve\", 3), (\"implement\", 6), (\"verify\", 3), (\"summarize\", 2)]",
    "    phases = [[name, minutes * weight // 18] for name, weight in weights]",
    "    phases[3][1] += minutes - sum(duration for _, duration in phases)",
    "    baseline, comparisons = None, 0",
    "    for i in range(len(values)):",
    "        for j in range(i + 1, len(values)):",
    "            comparisons += 1",
    "            if baseline is None and values[i] + values[j] == target:",
    "                baseline = [i, j]",
    "    seen, answer, probes = {}, None, 0",
    "    for i, value in enumerate(values):",
    "        probes += 1",
    "        if target - value in seen:",
    "            answer = [seen[target - value], i]",
    "            break",
    "        seen[value] = i",
    "    return {\"pair\": answer, \"baseline\": baseline, \"comparisons\": comparisons,",
    "            \"probes\": probes, \"phases\": phases}"
  ]
};
  function validate(a,t,m){K.validateNumbers(a,{limit:16,min:-99,max:99});P.whole(t,-198,198);P.whole(m,18,90);}

function record(mode,values,target,minutes){validate(values,target,minutes);const r=P.recorder(codes,mode),weights=[['clarify',2],['baseline',2],['improve',3],['implement',6],['verify',3],['summarize',2]],phases=weights.map(([name,w])=>[name,Math.floor(minutes*w/18)]);phases[3][1]+=minutes-phases.reduce((s,p)=>s+p[1],0);let baseline=null,comparisons=0,answer=null,probes=0;const seen=new Map();
 const state=(i=-1,j=-1)=>({lanes:[P.lane('Problem values',values,[i,j].filter(x=>x>=0)),P.lane('Rehearsal phases · allocated minutes',phases.map(p=>p[1]),[],[],[],phases.map(p=>p[0])),P.lane('Seen value,index pairs',[...seen])],variables:`target=${target}; budget=${minutes} minutes`,metrics:{'Baseline pair comparisons':comparisons,'Improved probes':probes}});
 r.emit('phases[3][1] += minutes - sum(duration for _, duration in phases)','Allocate the full time budget; use these phases as rehearsal prompts.',state());for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){comparisons++;if(baseline===null&&values[i]+values[j]===target)baseline=[i,j];r.emit('comparisons += 1','Baseline: try each distinct pair; explain its quadratic work.',state(i,j));}for(let i=0;i<values.length;i++){const value=values[i];probes++;if(seen.has(target-value)){answer=[seen.get(target-value),i];r.emit('answer = [seen[target - value], i]','The complement was stored earlier, so indices are distinct.',state(i,answer[0]));break;}seen.set(value,i);r.emit('seen[value] = i','State the invariant: seen stores only earlier positions.',state(i));}const result={pair:answer,baseline,comparisons,probes,phases};r.emit('return {"pair": answer, "baseline": baseline, "comparisons": comparisons,','Verify the answer, state assumptions and costs, then ask for human feedback.',{...state(),lanes:[...state().lanes,P.lane('Improved pair',[answer]),P.lane('Baseline pair',[baseline])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Two Sum",
    "difficulty": "Easy",
    "slug": "two-sum",
    "problem": "Given integer nums and target, return any two distinct original indexes whose values sum to target. Our standalone version returns None if no pair exists, extending the official one-solution guarantee.",
    "hints": [
      "Write the second index strictly after the first.",
      "For current value x, the only needed partner is target - x."
    ],
    "brute": "Check each unordered pair of positions once. This is a useful correctness baseline and a small-input test oracle.",
    "bruteCode": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return None",
    "bruteCost": "O(n²) worst-case time and O(1) auxiliary space. It checks at most n(n - 1)/2 pairs; output has at most two indexes.",
    "optimal": "Remember earlier values in a dictionary, which maps keys to values. Check before storing the current value so one position cannot serve as both indexes.",
    "optimalCode": "def two_sum(nums, target):\n    seen = {}\n    for j, value in enumerate(nums):\n        needed = target - value\n        if needed in seen:\n            return [seen[needed], j]\n        seen[value] = j  # Check first: do not reuse this index.\n    return None",
    "optimalCost": "O(n) expected time with expected O(1) dictionary actions, O(n) auxiliary space, and O(1) output. Hash collisions can degrade the worst case to O(n²); this is not a deterministic constant-time lookup guarantee.",
    "trace": [
      [
        "[3,3], target 6",
        "j=0 needs 3; nothing seen",
        "store 3 → 0"
      ],
      [
        "j=1",
        "needs 3; found at index 0",
        "return [0,1]"
      ]
    ],
    "edges": "Empty or singleton inputs return None. Equal values at different positions may form a pair; negative values are valid.",
    "follow": "If input is sorted, can two moving endpoints save memory? If you sort unsorted input, preserve original indexes and count sorting costs.",
    "fn": "two_sum"
  },
  {
    "title": "Valid Parentheses",
    "difficulty": "Easy",
    "slug": "valid-parentheses",
    "problem": "Decide whether a string of (), [], and {} brackets closes each opening with the right type and nesting order. \"([])\" is valid, while \"([)]\" is not. A string is a sequence of characters.",
    "hints": [
      "The most recently opened bracket must close first.",
      "Put opening brackets on a stack. Each closing bracket must match the top."
    ],
    "brute": "Repeatedly remove adjacent matching pairs until the string stops changing. A valid nested string eventually disappears, but each pass may copy almost the whole remaining string.",
    "bruteCode": "def valid_brackets_brute(s):\n    while True:\n        shortened = s.replace(\"()\", \"\").replace(\"[]\", \"\").replace(\"{}\", \"\")\n        if shortened == s:\n            return s == \"\"\n        s = shortened",
    "bruteCost": "O(n²) worst-case time for n characters: deeply nested brackets can need many linear scans. O(n) peak auxiliary space for temporary strings.",
    "optimal": "Use a stack for unmatched openings. A closing bracket removes exactly one opening if it matches; otherwise return False. No character is pushed or popped more than once.",
    "optimalCode": "def valid_brackets(s):\n    stack = []\n    opening = {\"(\", \"[\", \"{\"}      # A set of allowed openings.\n    matching = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}  # Closing → opening.\n    for char in s:\n        if char in opening:\n            stack.append(char)\n        elif char in matching:\n            if not stack or stack.pop() != matching[char]:\n                return False\n        else:\n            return False         # This problem accepts brackets only.\n    return not stack",
    "optimalCost": "O(n) total time and O(n) auxiliary space for unmatched openings. The set and map have fixed size. End-of-list stack operations have O(1) amortized cost.",
    "trace": [
      [
        "Read (",
        "push (",
        "stack = [(]"
      ],
      [
        "Read [",
        "push [",
        "stack = [(, []"
      ],
      [
        "Read ]",
        "top [ matches; pop it",
        "stack = [(]"
      ],
      [
        "Read )",
        "top ( matches; pop it",
        "empty stack: return True"
      ]
    ],
    "proof": "Charge each character for its own push or match check. Every opening can be removed once, so all stack removals together are at most n.",
    "usage": "print(valid_brackets(\"([])\"))  # True",
    "edges": "A closing bracket with no opening fails immediately. Leftover openings fail at the end. Our extension treats the empty string as valid.",
    "follow": "Why is a counter insufficient for multiple bracket types? It can count openings without remembering their types or nesting order.",
    "fn": "valid_brackets",
    "bruteFn": "valid_brackets_brute"
  },
  {
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "slug": "longest-substring-without-repeating-characters",
    "problem": "Return the length of the longest contiguous substring with no repeated character. A substring cannot skip positions.",
    "hints": [
      "Start with every left endpoint and extend until a repeat.",
      "Keep a left boundary that never moves backward."
    ],
    "brute": "Start a fresh set at each position, extending right until a character repeats. A set stores unique values.",
    "bruteCode": "def longest_unique(s):\n    best = 0\n    for left in range(len(s)):\n        seen = set()\n        for right in range(left, len(s)):\n            if s[right] in seen:\n                break\n            seen.add(s[right])\n            best = max(best, right - left + 1)\n    return best",
    "bruteCost": "O(n²) expected time and O(min(n, A)) auxiliary space for A distinct possible characters, with expected O(1) set actions. The returned length is scalar.",
    "optimal": "Use a sliding window: a contiguous interval whose boundaries move forward. Track each character’s latest index; move left beyond its old occurrence, but never backward.",
    "optimalCode": "def longest_unique(s):\n    last = {}\n    left = best = 0\n    for right, char in enumerate(s):\n        if char in last:\n            left = max(left, last[char] + 1)  # Never move left backward.\n        last[char] = right\n        best = max(best, right - left + 1)\n    return best",
    "optimalCost": "O(n) expected time with expected O(1) dictionary actions; O(min(n, A)) auxiliary space and scalar output. Without hashing assumptions, worst-case time can degrade.",
    "trace": [
      [
        "abba: a then b",
        "window ab",
        "best 2"
      ],
      [
        "second b at index 2",
        "left jumps to 2",
        "window b"
      ],
      [
        "a at index 3",
        "old a was before left; do not move left backward",
        "window ba, answer 2"
      ]
    ],
    "edges": "Empty returns 0; repeated identical characters return 1. Python iterates Unicode code points, which need not be complete visible grapheme clusters.",
    "follow": "Return the actual substring while tracking its best boundaries, and count the O(k) returned-string copy for length k.",
    "fn": "longest_unique"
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
    "Two Sum",
    "Easy",
    "two-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Parentheses",
    "Easy",
    "valid-parentheses",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Missing Number",
    "Easy",
    "missing-number",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Best Time to Buy and Sell Stock",
    "Easy",
    "best-time-to-buy-and-sell-stock",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Longest Substring Without Repeating Characters",
    "Medium",
    "longest-substring-without-repeating-characters",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Merge Intervals",
    "Medium",
    "merge-intervals",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Daily Temperatures",
    "Medium",
    "daily-temperatures",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Coin Change",
    "Medium",
    "coin-change",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ],
  [
    "Trapping Rain Water",
    "Hard",
    "trapping-rain-water",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Largest Rectangle in Histogram",
    "Hard",
    "largest-rectangle-in-histogram",
    "Mixed retrieval: state the contract, baseline, invariant and boundary test before coding"
  ]
];
  const quiz=[
  {
    "question": "Can [3] solve target6 with distinct indices?",
    "options": [
      "No",
      "Yes",
      "Only with hashing"
    ],
    "correct": 0,
    "why": "One position cannot be reused."
  },
  {
    "question": "Why query seen before inserting?",
    "options": [
      "To sort values",
      "Only earlier distinct positions may match",
      "To forbid duplicates"
    ],
    "correct": 1,
    "why": "It permits [3,3] but prevents one3 from using itself."
  },
  {
    "question": "Does this page score communication?",
    "options": [
      "Yes automatically",
      "Only on mobile",
      "No; use a human rubric"
    ],
    "correct": 2,
    "why": "A trace cannot measure the quality of spoken reasoning."
  },
  {
    "question": "Why keep a baseline?",
    "options": [
      "It gives a correct fallback and comparison",
      "It must be submitted first",
      "It makes hashing worst-case linear"
    ],
    "correct": 0,
    "why": "Optimization should improve understood repeated work."
  },
  {
    "question": "What should be reserved at the end?",
    "options": [
      "Only more code",
      "Verification and complexity summary",
      "A new unrelated problem"
    ],
    "correct": 1,
    "why": "Boundary tests and the cost claim are part of the response."
  }
];
  const modes={
  "trace": {
    "label": "Rehearse clarify → baseline → improve → verify",
    "fields": [
      "values",
      "target",
      "minutes"
    ]
  }
};
  const samples=[
  {
    "label": "Do not reuse one index",
    "mode": "trace",
    "values": {
      "values": "3,2,4",
      "target": "6",
      "minutes": "45"
    }
  },
  {
    "label": "Duplicates form a pair",
    "mode": "trace",
    "values": {
      "values": "3,3",
      "target": "6",
      "minutes": "45"
    }
  },
  {
    "label": "No solution",
    "mode": "trace",
    "values": {
      "values": "1,2,3",
      "target": "9",
      "minutes": "45"
    }
  },
  {
    "label": "Empty input",
    "mode": "trace",
    "values": {
      "values": "[]",
      "target": "6",
      "minutes": "45"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('target',t=>K.integer(t,-198,198)),read('minutes',t=>K.integer(t,18,90))];}
  window.MockInterviewsLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"rehearse_pair"};
  function boot(){K.mount({id:"mock-interviews",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})),read('target',t=>K.integer(t,-198,198)),read('minutes',t=>K.integer(t,18,90)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
