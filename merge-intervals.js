/* Merge intervals: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def merge_closed(intervals):",
    "    # Closed integer pairs start <= end; touching closed intervals overlap.",
    "    ordered = sorted((start, end) for start, end in intervals)",
    "    merged = []",
    "    for start, end in ordered:",
    "        if not merged or start > merged[-1][1]:",
    "            merged.append([start, end])",
    "        else:",
    "            merged[-1][1] = max(merged[-1][1], end)",
    "    return {\"merged\": merged}"
  ]
};
  function validate(a){F.intervals(a);}

function record(mode,intervals){validate(intervals);const ordered=intervals.map(p=>p.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),merged=[],r=P.recorder(codes,mode);const state=i=>({lanes:[P.lane('Sorted closed intervals',ordered,i<0?[]:[i]),P.lane('Merged union',merged)]});r.emit('merged = []','Sort by start so each next interval meets only the last union block.',state(-1));for(let i=0;i<ordered.length;i++){const[start,end]=ordered[i];if(!merged.length||start>merged.at(-1)[1]){merged.push([start,end]);r.emit('merged.append([start, end])','A gap starts a separate block.',state(i));}else{merged.at(-1)[1]=Math.max(merged.at(-1)[1],end);r.emit('merged[-1][1] = max(merged[-1][1], end)','Closed endpoints touch or overlap; extend the existing block.',state(i));}}r.emit('return {"merged": merged}','The sorted disjoint blocks represent the same closed union.',{...state(-1),finished:true,result:{merged}});return r.steps;
}
  const solutions=[
  {
    "slug": "summary-ranges",
    "title": "Summary Ranges",
    "difficulty": "Easy",
    "fn": "summary_ranges",
    "problem": "Summarize ascending distinct integers as minimal strings a or a->b for consecutive runs.",
    "brute": "Start at each unvisited position and scan the consecutive run. This direct correct baseline already has linear total scan work.",
    "bruteCode": "def summary_ranges(nums):\n    out=[];i=0\n    while i<len(nums):\n        j=i\n        while j+1<len(nums) and nums[j+1]==nums[j]+1:j+=1\n        out.append(str(nums[i]) if i==j else str(nums[i])+\"->\"+str(nums[j]))\n        i=j+1\n    return out",
    "bruteCost": "O(N) arithmetic steps plus output characters, O(1) auxiliary excluding output.",
    "optimal": "An explicit run-start invariant emits the finished run at a gap or at the final position. This is an equivalent linear formulation, not a false asymptotic improvement.",
    "optimalCode": "def summary_ranges(nums):\n    out=[];start=0\n    for i in range(len(nums)):\n        if i+1==len(nums) or nums[i+1]!=nums[i]+1:\n            out.append(str(nums[start]) if start==i else f\"{nums[start]}->{nums[i]}\")\n            start=i+1\n    return out",
    "optimalCost": "O(N) arithmetic work plus returned text length, O(1) local state.",
    "hints": [
      "The input is already distinct and ascending.",
      "A gap finishes the current maximal consecutive run."
    ],
    "trace": [
      [
        "0,1,2,4,5,7",
        "Gaps after2 and5",
        "0->2,4->5,7"
      ],
      [
        "Empty",
        "No runs begin",
        "[]"
      ]
    ],
    "edges": "Negative integers, singleton runs and empty input.",
    "follow": "How does a closed interval union differ from consecutive integer runs?"
  },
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
    "slug": "insert-interval",
    "title": "Insert Interval",
    "difficulty": "Medium",
    "fn": "insert_interval",
    "problem": "Insert one closed interval into an ascending disjoint closed-interval list and return a merged union, preserving inputs.",
    "brute": "Append a copy and sort, then perform a full union merge.",
    "bruteCode": "def merge_closed(intervals):\n    # Closed integer pairs start <= end; touching closed intervals overlap.\n    ordered = sorted((start, end) for start, end in intervals)\n    merged = []\n    for start, end in ordered:\n        if not merged or start > merged[-1][1]:\n            merged.append([start, end])\n        else:\n            merged[-1][1] = max(merged[-1][1], end)\n    return {\"merged\": merged}\n\ndef insert_interval(intervals,new):\n    return merge_closed(intervals+[list(new)])[\"merged\"]",
    "bruteCost": "O(N log(N+1)) time and O(N) copied work/output.",
    "optimal": "Use the already sorted disjoint contract: emit earlier intervals, merge overlap, then emit the remaining suffix.",
    "optimalCode": "def insert_interval(intervals,new):\n    out=[];i=0;start,end=new\n    while i<len(intervals) and intervals[i][1]<start:\n        out.append(list(intervals[i]));i+=1\n    while i<len(intervals) and intervals[i][0]<=end:\n        start=min(start,intervals[i][0]);end=max(end,intervals[i][1]);i+=1\n    out.append([start,end])\n    out.extend(list(pair) for pair in intervals[i:])\n    return out",
    "optimalCost": "O(N) time and O(N) returned copied output; O(1) scalar merge state aside from suffix slice.",
    "hints": [
      "Earlier intervals end strictly before the new start.",
      "All consecutive overlaps form one block with an expanding end."
    ],
    "trace": [
      [
        "[1,3],[6,9] plus[2,5]",
        "Merge first overlap",
        "[1,5],[6,9]"
      ],
      [
        "Empty plus[2,2]",
        "One point interval",
        "[2,2]"
      ]
    ],
    "edges": "Touching closed endpoints, nested insertion and a new interval spanning everything.",
    "follow": "Return half-open union semantics with a separately stated touch policy."
  },
  {
    "slug": "employee-free-time",
    "title": "Employee Free Time",
    "difficulty": "Hard",
    "fn": "free_time",
    "problem": "Given each employee’s sorted disjoint positive-duration working intervals, return finite positive gaps when everyone is free. Ignore unbounded time before/after all work.",
    "brute": "Collect all endpoints; test each adjacent coordinate stretch against every busy interval.",
    "bruteCode": "def free_time(schedule):\n    work=[pair for person in schedule for pair in person]\n    points=sorted({v for pair in work for v in pair});out=[]\n    for a,b in zip(points,points[1:]):\n        if not any(start<b and end>a for start,end in work):\n            if out and out[-1][1]==a:out[-1][1]=b\n            else:out.append([a,b])\n    return out",
    "bruteCost": "O(M² + M log M) time for M total intervals; O(M) coordinates/output.",
    "optimal": "Merge K sorted busy sources with a heap, tracking the farthest busy end. A gap before the next start is common free time.",
    "optimalCode": "from heapq import heappush,heappop\ndef free_time(schedule):\n    heap=[];out=[];end=None\n    for source,person in enumerate(schedule):\n        if person:heappush(heap,(*person[0],source,0))\n    while heap:\n        start,finish,source,index=heappop(heap)\n        if end is not None and start>end:out.append([end,start])\n        end=finish if end is None else max(end,finish)\n        if index+1<len(schedule[source]):heappush(heap,(*schedule[source][index+1],source,index+1))\n    return out",
    "optimalCost": "O(K + M log(K+1)) seeding/consumption upper bound with O(K) frontier and O(R) output; repeated seeding pushes add O(K log(K+1)) when K live sources, absorbed by M log(K+1).",
    "hints": [
      "Everyone is free exactly outside the union of all busy intervals.",
      "Already sorted sources allow a K-way merge instead of flattening and sorting."
    ],
    "trace": [
      [
        "[[1,2],[5,6]],[[1,3]],[[4,10]]",
        "Busy union[1,3],[4,10]",
        "Free[3,4]"
      ],
      [
        "No work",
        "No bounded endpoints",
        "[]"
      ]
    ],
    "edges": "Empty employees, touching work intervals, nested work and no bounded free gap.",
    "follow": "Use the same frontier to compute weighted active demand."
  }
];
  const practice=[
  [
    "Summary Ranges",
    "Easy",
    "summary-ranges",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Minimum Absolute Difference",
    "Easy",
    "minimum-absolute-difference",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Meeting Rooms",
    "Easy",
    "meeting-rooms",
    "Check sorted neighbors under the official half-open scheduling convention"
  ],
  [
    "Merge Intervals",
    "Medium",
    "merge-intervals",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Insert Interval",
    "Medium",
    "insert-interval",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Meeting Rooms II",
    "Medium",
    "meeting-rooms-ii",
    "Count demand rather than union blocks"
  ],
  [
    "Interval List Intersections",
    "Medium",
    "interval-list-intersections",
    "Advance the interval that ends first"
  ],
  [
    "Remove Covered Intervals",
    "Medium",
    "remove-covered-intervals",
    "Choose a tie order that preserves containing ranges"
  ],
  [
    "Non-overlapping Intervals",
    "Medium",
    "non-overlapping-intervals",
    "Compare earliest-finish selection with union merging"
  ],
  [
    "Employee Free Time",
    "Hard",
    "employee-free-time",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Do [8,10] and [10,12] merge here?",
    "options": [
      "Yes",
      "No",
      "Only if same length"
    ],
    "correct": 0,
    "why": "Closed intervals share the point 10."
  },
  {
    "question": "What happens to [1,8] after [2,3]?",
    "options": [
      "It shrinks to [1,3]",
      "It stays [1,8]",
      "It splits"
    ],
    "correct": 1,
    "why": "Use max for the merged end."
  },
  {
    "question": "Why sort starts?",
    "options": [
      "To sort output by length",
      "To remove all duplicates first",
      "Only the last block can overlap next"
    ],
    "correct": 2,
    "why": "Older blocks end before the newest open block begins."
  },
  {
    "question": "Is [2,2] valid here?",
    "options": [
      "Yes, a closed point interval",
      "No",
      "Only if negative"
    ],
    "correct": 0,
    "why": "The lab permits start==end."
  },
  {
    "question": "What dominates arbitrary-input cost?",
    "options": [
      "O(N²) merging",
      "O(N log N) sorting",
      "O(1) scan"
    ],
    "correct": 1,
    "why": "Each interval is scanned once after sorting."
  }
];
  const modes={
  "trace": {
    "label": "Sorted closed-interval union",
    "fields": [
      "intervals"
    ]
  }
};
  const samples=[
  {
    "label": "Touching closed endpoints",
    "mode": "trace",
    "values": {
      "intervals": "[[1, 3], [2, 6], [8, 10], [10, 12]]"
    }
  },
  {
    "label": "Nested and duplicate",
    "mode": "trace",
    "values": {
      "intervals": "[[1, 8], [2, 3], [1, 8], [8, 8]]"
    }
  },
  {
    "label": "Empty union",
    "mode": "trace",
    "values": {
      "intervals": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('intervals',P.json)];}
  window.MergeIntervalsLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"merge_closed"};
  function boot(){K.mount({id:"merge-intervals",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('intervals',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
