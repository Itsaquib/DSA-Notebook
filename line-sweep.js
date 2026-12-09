/* Line sweep: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def peak_meetings(intervals):",
    "    # Half-open [start,end); start=end has zero duration and is ignored.",
    "    events = []",
    "    for start, end in intervals:",
    "        if start < end:",
    "            events.extend(((start, 1), (end, -1)))",
    "    events.sort()  # -1 departures before +1 arrivals at equal time.",
    "    active, peak, timeline = 0, 0, []",
    "    for time, delta in events:",
    "        active += delta",
    "        peak = max(peak, active)",
    "        timeline.append([time, delta, active])",
    "    return {\"peak\": peak, \"timeline\": timeline}"
  ]
};
  function validate(a){F.intervals(a);}

function record(mode,intervals){validate(intervals);const events=[],timeline=[],r=P.recorder(codes,mode);let active=0,peak=0;const state=(i=-1)=>({lanes:[P.lane('Events · time,delta · departures before arrivals',events,i<0?[]:[i]),P.lane('active / peak',[active,peak]),P.lane('Processed timeline · time,delta,active',timeline)]});r.emit('events = []','Zero-duration half-open meetings create no events.',state());for(const[start,end]of intervals)if(start<end){events.push([start,1],[end,-1]);r.emit('events.extend(((start, 1), (end, -1)))','Create one arrival and one departure.',state());}events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);r.emit('events.sort()  # -1 departures before +1 arrivals at equal time.','Sort by time, releasing rooms before reusing them.',state());for(let i=0;i<events.length;i++){const[time,delta]=events[i];active+=delta;peak=Math.max(peak,active);timeline.push([time,delta,active]);r.emit('timeline.append([time, delta, active])','Update active rooms and preserve the largest demand.',state(i));}r.emit('return {"peak": peak, "timeline": timeline}','The peak simultaneous demand is the number of rooms required.',{...state(),finished:true,result:{peak,timeline}});return r.steps;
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
    "fn": "calendar_bookings",
    "title": "My Calendar I",
    "difficulty": "Medium",
    "slug": "my-calendar-i",
    "problem": "Process half-open bookings [start,end) with start<end. Accept only if no accepted interval overlaps; return one Boolean per request. Touching endpoints are allowed; preserve requests.",
    "brute": "Scan every accepted interval to check overlap for each new request.",
    "bruteCode": "def calendar_bookings(requests):\n    # Half-open intervals overlap exactly when both strict inequalities hold.\n    booked, answer = [], []\n    for start, end in requests:\n        okay = all(end <= left or right <= start for left, right in booked)\n        answer.append(okay)\n        if okay:\n            booked.append((start, end))\n    return answer",
    "bruteCost": "O(q²) worst-case time for q requests, O(q) accepted intervals plus O(q) output.",
    "optimal": "Keep accepted starts in sorted order. Only the immediate predecessor and successor can overlap a proposed interval; bisect reduces decision comparisons, while Python list insertion still shifts references.",
    "optimalCode": "from bisect import bisect_left\n\ndef calendar_bookings(requests):\n    # This standard-library list is not a Red-Black tree: movement remains linear per insertion.\n    booked, starts, answer = [], [], []\n    for start, end in requests:\n        index = bisect_left(starts, start)\n        okay = ((index == 0 or booked[index - 1][1] <= start)\n                and (index == len(booked) or end <= booked[index][0]))\n        answer.append(okay)\n        if okay:\n            starts.insert(index, start)\n            booked.insert(index, (start, end))\n    return answer",
    "optimalCost": "O(q log(q+1)) overlap-decision comparisons but O(q²) worst-case total movement, O(q) auxiliary accepted intervals plus O(q) output. A balanced ordered-map implementation can make each predecessor/successor update O(log q).",
    "hints": [
      "Sorted, nonoverlapping intervals leave only two possible conflicts.",
      "Binary search does not turn a Python list into a logarithmic-update tree."
    ],
    "trace": [
      [
        "[10,20), [15,25), [20,30)",
        "First accepted; second conflicts with predecessor",
        "[True,False]"
      ],
      [
        "Third starts at the previous end",
        "Half-open touching is allowed",
        "[True,False,True]"
      ]
    ],
    "edges": "Empty requests, same start, containment, disjoint inserts at either end, touching endpoints. Every request must have start<end.",
    "follow": "To implement the stronger tree bound, store intervals by start and query actual predecessor/successor nodes."
  },
  {
    "fn": "flight_bookings",
    "title": "Corporate Flight Bookings",
    "difficulty": "Medium",
    "slug": "corporate-flight-bookings",
    "problem": "For flights 1..n, each [first,last,seats] adds seats to every inclusive flight in its interval. Return totals per flight.",
    "brute": "Visit every covered flight for each booking.",
    "bruteCode": "def flight_bookings(bookings, n):\n    answer = [0] * n\n    for first,last,seats in bookings:\n        for i in range(first-1,last):\n            answer[i] += seats\n    return answer",
    "bruteCost": "O(n+qn) worst-case time and O(n) returned output.",
    "optimal": "All updates precede the final read, so mark two difference boundaries and take one prefix pass.",
    "optimalCode": "def flight_bookings(bookings, n):\n    diff = [0] * (n+1)\n    for first,last,seats in bookings:\n        diff[first-1] += seats\n        diff[last] -= seats\n    answer, current = [], 0\n    for i in range(n):\n        current += diff[i]\n        answer.append(current)\n    return answer",
    "optimalCost": "O(n+q) time, O(n) difference storage plus O(n) returned output. Offline updates make a tree unnecessary.",
    "hints": [
      "Visit every covered flight for each booking.",
      "All updates precede the final read, so mark two difference boundaries and take one prefix pass."
    ],
    "trace": [
      [
        "n=3; [1,2,10], [2,3,5]",
        "diff boundaries: [10,5,-10,-5]",
        "prefix [10,15,5]"
      ],
      [
        "Last boundary is n",
        "Extra diff cell is a sentinel",
        "No out-of-bounds write"
      ]
    ],
    "edges": "Bookings touching first/last flight, overlaps, no bookings, single-flight interval; input preserved.",
    "follow": "Interleaved range updates and range queries require more machinery, such as a lazy segment tree or two Fenwick trees."
  },
  {
    "slug": "the-skyline-problem",
    "title": "The Skyline Problem",
    "difficulty": "Hard",
    "fn": "skyline",
    "problem": "For buildings [left,right,height] with left<right and height>0, return key points where maximum active height changes. Buildings are half-open in x.",
    "brute": "At every distinct endpoint, scan every building for the active maximum.",
    "bruteCode": "def skyline(buildings):\n    points=sorted({x for left,right,height in buildings for x in (left,right)});out=[];last=0\n    for x in points:\n        height=max((h for left,right,h in buildings if left<=x<right),default=0)\n        if height!=last:out.append([x,height]);last=height\n    return out",
    "bruteCost": "O(N²) time after coordinate sorting, O(N) coordinates/output.",
    "optimal": "Sweep all change coordinates, pushing started buildings into a maximum-height heap and lazily removing expired roots.",
    "optimalCode": "from heapq import heappush,heappop\ndef skyline(buildings):\n    ordered=sorted(buildings);points=sorted({x for left,right,height in ordered for x in (left,right)})\n    heap=[];i=0;last=0;out=[]\n    for x in points:\n        while i<len(ordered) and ordered[i][0]<=x:\n            left,right,height=ordered[i];heappush(heap,(-height,right));i+=1\n        while heap and heap[0][1]<=x:heappop(heap)\n        height=-heap[0][0] if heap else 0\n        if height!=last:out.append([x,height]);last=height\n    return out",
    "optimalCost": "O(N log(N+1)) time, O(N) live/stale heap entries and O(N) output.",
    "hints": [
      "A coordinate with several events needs one resulting height.",
      "Expired nonroot entries can wait until they reach the root."
    ],
    "trace": [
      [
        "[0,2,3],[2,4,3]",
        "Same height across touching endpoint",
        "[0,3],[4,0]"
      ],
      [
        "Nested shorter building",
        "Outer maximum hides it",
        "No redundant key point"
      ]
    ],
    "edges": "Equal starts/ends, duplicate buildings and an empty skyline.",
    "follow": "Track area under the skyline while processing key-point gaps."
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
    "A sorted-neighbor check decides whether any conflict exists"
  ],
  [
    "My Calendar I",
    "Medium",
    "my-calendar-i",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Corporate Flight Bookings",
    "Medium",
    "corporate-flight-bookings",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Meeting Rooms II",
    "Medium",
    "meeting-rooms-ii",
    "Process departures before arrivals at ties"
  ],
  [
    "Car Pooling",
    "Medium",
    "car-pooling",
    "Use passenger-weighted deltas"
  ],
  [
    "The Skyline Problem",
    "Hard",
    "the-skyline-problem",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "My Calendar III",
    "Hard",
    "my-calendar-iii",
    "Dynamic bookings add online update requirements"
  ],
  [
    "Employee Free Time",
    "Hard",
    "employee-free-time",
    "Find gaps in the union of sorted busy sources"
  ]
];
  const quiz=[
  {
    "question": "At time5, process which event first?",
    "options": [
      "Departure",
      "Arrival",
      "Both count twice"
    ],
    "correct": 0,
    "why": "Half-open meetings allow immediate room reuse."
  },
  {
    "question": "What does [6,6) contribute?",
    "options": [
      "One room",
      "No events",
      "Two rooms"
    ],
    "correct": 1,
    "why": "It contains no time points under half-open semantics."
  },
  {
    "question": "Does peak overlap equal merged interval count?",
    "options": [
      "Always",
      "Only for negative times",
      "No"
    ],
    "correct": 2,
    "why": "Union blocks and simultaneous demand are different objectives."
  },
  {
    "question": "What is active after all valid events?",
    "options": [
      "Zero",
      "The peak",
      "N"
    ],
    "correct": 0,
    "why": "Every positive-duration arrival has a matching departure."
  },
  {
    "question": "What dominates the running time?",
    "options": [
      "Updating one counter",
      "Sorting events",
      "Copying the scalar peak"
    ],
    "correct": 1,
    "why": "The event scan itself is linear."
  }
];
  const modes={
  "trace": {
    "label": "Half-open meeting room demand",
    "fields": [
      "intervals"
    ]
  }
};
  const samples=[
  {
    "label": "Room reuse at a tied endpoint",
    "mode": "trace",
    "values": {
      "intervals": "[[0, 5], [2, 6], [5, 8], [6, 6]]"
    }
  },
  {
    "label": "All simultaneous",
    "mode": "trace",
    "values": {
      "intervals": "[[1, 3], [1, 3], [1, 3]]"
    }
  },
  {
    "label": "Only point intervals",
    "mode": "trace",
    "values": {
      "intervals": "[[2, 2]]"
    }
  },
  {
    "label": "No meetings",
    "mode": "trace",
    "values": {
      "intervals": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('intervals',P.json)];}
  window.LineSweepLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"peak_meetings"};
  function boot(){K.mount({id:"line-sweep",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('intervals',P.json));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
