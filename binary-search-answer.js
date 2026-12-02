(() => {
  'use strict';const K=window.DSALesson;
  const codes={sqrt:`def integer_root(n):
    if n < 0:
        raise ValueError("n must be nonnegative")
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi + 1) // 2  # Upper midpoint prevents stalling.
        if mid * mid <= n:
            lo = mid
        else:
            hi = mid - 1
    return lo`.split('\n'),speed:`def hours_needed(piles, speed):
    total = 0
    for pile in piles:
        total += (pile + speed - 1) // speed
    return total

def minimum_speed(piles, hours):
    if hours < 1:
        raise ValueError("hours must be positive")
    if not piles:
        return 0
    if hours < len(piles):
        return None  # Even infinite speed needs one hour per nonempty pile.
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        needed = hours_needed(piles, mid)
        if needed <= hours:
            hi = mid
        else:
            lo = mid + 1
    return lo`.split('\n')};
  function record(mode,piles,hours,n){if(!['sqrt','speed'].includes(mode))throw new Error('Choose an answer-search mode.');if(mode==='sqrt'){if(!Number.isInteger(n)||n<0||n>10000)throw new Error('n must be an integer 0..10000.');}else{K.validateNumbers(piles,{limit:8,min:1,max:99});if(!Number.isInteger(hours)||hours<1||hours>1000)throw new Error('Hours must be an integer 1..1000.');}
    const code=codes[mode],steps=[],history=[];let lo=mode==='sqrt'?0:1,hi=mode==='sqrt'?n:(piles.length?Math.max(...piles):0),probes=0,work=0,result=null,costs=[],candidate=null;
    function add(text,caption,finished=false){steps.push({array:[...history.map(h=>h[0])],line:K.line(code,text),caption,variables:`${lo===null?'No candidate search':`lo=${lo}, hi=${hi}`}${candidate===null?'':`, candidate=${candidate}`}${mode==='sqrt'?`, n=${n}`:`, hours=${hours}`} · ${mode==='sqrt'?'last feasible root':'first feasible positive speed'}`,lo,hi,probes,work,history:K.clone(history),costs:[...costs],result,finished,metrics:{'Candidate probes':probes,'Predicate work units':work,'Candidate interval width':lo===null?0:Math.max(0,hi-lo+1)},lanes:[{label:'Candidate bounds · not an array of every possible answer',values:lo===null?[]:[`lo ${lo}`,`hi ${hi}`],checking:!finished&&text.includes('mid =')&&lo!==null?[0,1]:[],changing:!finished&&text.trim().startsWith('lo =')?[0]:!finished&&text.trim().startsWith('hi =')?[1]:[],done:finished&&lo!==null?[0,1]:[],emptyMessage:'No candidate search needed'},{label:'Tested candidates · history of monotone decisions',values:history.map(([v,ok])=>`${v}\n${ok?'feasible':'infeasible'}`),checking:!finished&&(text.includes('if mid *')||text.includes('if needed'))&&history.length?[history.length-1]:[],done:history.map((_,i)=>i),emptyMessage:'No candidate tested yet'},mode==='speed'?{label:'Original piles · ceil(pile / candidate speed) is the predicate work',values:[...piles],labels:piles.map((_,i)=>costs[i]===undefined?`pile ${i}`:`hours ${costs[i]}`),checking:text.includes('total +=')?[costs.length-1]:[],done:finished?piles.map((_,i)=>i):[],emptyMessage:'[] · no work'}:{label:'Returned integer root',values:finished?[result]:[],emptyMessage:'No return yet'}]});}
    if(mode==='speed'&&!piles.length){lo=hi=null;result=0;add('        return 0','No piles need no speed; return 0.',true);return steps;}if(mode==='speed'&&hours<piles.length){lo=hi=null;result=null;add('        return None  # Even infinite speed needs one hour per nonempty pile.','Return None: fewer hours than piles makes every positive speed infeasible.',true);return steps;}
    add(mode==='sqrt'?'    lo, hi = 0, n':'    lo, hi = 1, max(piles)','Initialize a domain with a feasible boundary.');
    while(lo<hi){const mid=mode==='sqrt'?Math.floor((lo+hi+1)/2):lo+Math.floor((hi-lo)/2);probes++;candidate=mid;if(mode==='speed')costs=[];add(mode==='sqrt'?'        mid = (lo + hi + 1) // 2  # Upper midpoint prevents stalling.':'        mid = lo + (hi - lo) // 2',`Test candidate ${mid}.`);let ok;
      if(mode==='sqrt'){work++;ok=mid*mid<=n;history.push([mid,ok]);add('        if mid * mid <= n:',`${mid}² ${ok?'≤': '>'} ${n}.`);if(ok){lo=mid;add('            lo = mid','This root is feasible; keep it and search higher.');}else{hi=mid-1;add('            hi = mid - 1','This root is too large; discard it and all larger roots.');}}
      else{let total=0;costs=[];for(const pile of piles){const amount=Math.floor((pile+mid-1)/mid);costs.push(amount);total+=amount;work++;add('        total += (pile + speed - 1) // speed',`Pile ${pile} needs ${amount} hours at speed ${mid}; running total ${total}.`);}ok=total<=hours;history.push([mid,ok]);add('        if needed <= hours:',`${total} required hours ${ok?'fits':'exceeds'} ${hours}.`);if(ok){hi=mid;add('            hi = mid','Feasible: keep this speed, search lower.');}else{lo=mid+1;add('            lo = mid + 1','Infeasible: only faster speeds can help.');}}
    }result=lo;add('    return lo',`Return boundary ${result}; check it and its adjacent candidate.`,true);return steps;
  }
  const solutions=[
  {
    "fn": "integer_root",
    "title": "Sqrt(x)",
    "difficulty": "Easy",
    "slug": "sqrtx",
    "problem": "Return floor(sqrt(n)) for nonnegative integer n without using floating-point square roots.",
    "brute": "Try roots in increasing order while the next root square still fits.",
    "bruteCode": "def integer_root(n):\n    # Try roots in increasing order while the next root square still fits.\n    if n < 0:\n        raise ValueError(\"n must be nonnegative\")\n    root = 0\n    while (root + 1) * (root + 1) <= n:\n        root += 1\n    return root",
    "bruteCost": "O(sqrt(n)+1) time, O(1) auxiliary state, integer output in the fixed-size-arithmetic model.",
    "optimal": "Search the last root satisfying root²<=n, using an upper midpoint when retaining feasible midpoint as lo.",
    "optimalCode": "def integer_root(n):\n    # Search the last root satisfying root²<=n, using an upper midpoint when retaining feasible midpoint as lo.\n    if n < 0:\n        raise ValueError(\"n must be nonnegative\")\n    lo, hi = 0, n\n    while lo < hi:\n        mid = (lo + hi + 1) // 2\n        if mid * mid <= n:\n            lo = mid\n        else:\n            hi = mid - 1\n    return lo",
    "optimalCost": "O(log(n+1)+1) time, O(1) auxiliary state and integer output. Fixed-width languages may need division or wider multiplication to avoid overflow.",
    "hints": [
      "Feasible roots form a prefix; do you want its first or last member?",
      "Keeping mid as lo requires an upper midpoint to make progress."
    ],
    "trace": [
      [
        "n=8",
        "Root 2 fits; root 3 does not",
        "Return 2"
      ],
      [
        "n=0",
        "Domain contains only root 0",
        "Return 0"
      ]
    ],
    "edges": "Zero, one, exact squares and just-below/above-square values.",
    "follow": "Python integers avoid fixed-width overflow but large-integer multiplication has its own bit cost."
  },
  {
    "fn": "perfect_square",
    "title": "Valid Perfect Square",
    "difficulty": "Easy",
    "slug": "valid-perfect-square",
    "problem": "Return whether a nonnegative integer is an exact square, without floating-point roots; zero is accepted as an extension.",
    "brute": "Increase an integer root until its square reaches or passes the target.",
    "bruteCode": "def perfect_square(n):\n    # Increase an integer root until its square reaches or passes the target.\n    if n < 0:\n        raise ValueError(\"n must be nonnegative\")\n    root = 0\n    while root * root < n:\n        root += 1\n    return root * root == n",
    "bruteCost": "O(sqrt(n)+1) time and O(1) auxiliary state, boolean output.",
    "optimal": "Use binary search on root values, returning True only on exact square equality.",
    "optimalCode": "def perfect_square(n):\n    # Use binary search on root values, returning True only on exact square equality.\n    if n < 0:\n        raise ValueError(\"n must be nonnegative\")\n    lo, hi = 0, n\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        square = mid * mid\n        if square == n:\n            return True\n        if square < n:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return False",
    "optimalCost": "O(log(n+1)+1) time, O(1) auxiliary state and boolean output with fixed-size arithmetic.",
    "hints": [
      "The domain is possible roots, not positions in an input list.",
      "Floor root and exact-square membership return different types."
    ],
    "trace": [
      [
        "16",
        "Candidate 4 squares to 16",
        "True"
      ],
      [
        "14",
        "No candidate square equals 14",
        "False"
      ]
    ],
    "edges": "Zero/one, exact squares and negative rejection.",
    "follow": "Avoid using an imprecise floating-point equality test for very large integers."
  },
  {
    "fn": "minimum_speed",
    "title": "Koko Eating Bananas",
    "difficulty": "Medium",
    "slug": "koko-eating-bananas",
    "problem": "Positive integer piles require whole hours per pile at integer speed. Return the minimum positive speed fitting positive hours; [] returns 0 and fewer hours than piles returns None.",
    "brute": "Test every speed from 1 through the largest pile, recomputing the hours needed.",
    "bruteCode": "def minimum_speed(piles, hours):\n    # Test every speed from 1 through the largest pile, recomputing the hours needed.\n    if hours < 1 or any(pile < 1 for pile in piles):\n        raise ValueError(\"positive piles and hours required\")\n    if not piles:\n        return 0\n    for speed in range(1, max(piles) + 1):\n        if sum((pile + speed - 1) // speed for pile in piles) <= hours:\n            return speed\n    return None",
    "bruteCost": "O(nV) worst-case time for V=max pile, O(1) auxiliary state, scalar/None output.",
    "optimal": "Hours needed never increases with speed, so feasibility is a false-prefix/true-suffix predicate. Keep the first feasible speed within [1,V].",
    "optimalCode": "def minimum_speed(piles, hours):\n    # Hours needed never increases with speed, so feasibility is a false-prefix/true-suffix predicate.\n    if hours < 1 or any(pile < 1 for pile in piles):\n        raise ValueError(\"positive piles and hours required\")\n    if not piles:\n        return 0\n    if hours < len(piles):\n        return None\n    lo, hi = 1, max(piles)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        needed = sum((pile + mid - 1) // mid for pile in piles)\n        if needed <= hours:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo",
    "optimalCost": "O(n(1+log(V))) time including validation/bounds and O(n) predicate per probe; O(1) auxiliary state, scalar/None output.",
    "hints": [
      "Does a larger speed ever require more hours?",
      "The maximum pile is feasible whenever at least one hour per pile is available."
    ],
    "trace": [
      [
        "[3,6,7,11], hours=8",
        "Speed 4 uses 1+2+2+3=8 hours",
        "Feasible"
      ],
      [
        "Speed 3",
        "Uses 1+2+3+4=10 hours",
        "Minimum is 4"
      ]
    ],
    "edges": "Empty, one pile, exactly one hour per pile, large hour budget and infeasible hours.",
    "follow": "Use integer ceiling division; rounding each pile independently matters."
  },
  {
    "fn": "ship_capacity",
    "title": "Capacity To Ship Packages Within D Days",
    "difficulty": "Medium",
    "slug": "capacity-to-ship-packages-within-d-days",
    "problem": "Preserve positive package order and return the minimum daily capacity to ship within positive days. Empty weights returns 0.",
    "brute": "Try capacities from the heaviest package to the total weight, greedily filling each day in order.",
    "bruteCode": "def ship_capacity(weights, days):\n    # Try capacities from the heaviest package to the total weight, greedily filling each day in order.\n    if days < 1 or any(weight < 1 for weight in weights):\n        raise ValueError(\"positive days and weights required\")\n    if not weights:\n        return 0\n    for capacity in range(max(weights), sum(weights) + 1):\n        used, load = 1, 0\n        for weight in weights:\n            if load + weight > capacity:\n                used += 1\n                load = 0\n            load += weight\n        if used <= days:\n            return capacity",
    "bruteCost": "O(nR) time with R=sum(weights)-max(weights)+1, O(1) auxiliary state, integer output.",
    "optimal": "Binary-search capacity; the greedy day count is nonincreasing as capacity grows, and the total weight is always a feasible upper bound.",
    "optimalCode": "def ship_capacity(weights, days):\n    # Binary-search capacity; the greedy day count is nonincreasing as capacity grows, and the total weight is always a feasible upper bound.\n    if days < 1 or any(weight < 1 for weight in weights):\n        raise ValueError(\"positive days and weights required\")\n    if not weights:\n        return 0\n    lo, hi = max(weights), sum(weights)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        used, load = 1, 0\n        for weight in weights:\n            if load + weight > mid:\n                used += 1\n                load = 0\n            load += weight\n        if used <= days:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo",
    "optimalCost": "O(n(1+log R)) time and O(1) auxiliary state, scalar output. Loading more into the current day cannot improve by cutting earlier when only the capacity bound matters.",
    "hints": [
      "What is the smallest possible capacity regardless of days?",
      "Order is fixed, so a greedy left-to-right packing checks a candidate."
    ],
    "trace": [
      [
        "[1,2,3,1,1], days=4",
        "Capacity 3 packs [1,2],[3],[1,1]",
        "3 days"
      ],
      [
        "Capacity 2",
        "Cannot hold package 3",
        "Minimum 3"
      ]
    ],
    "edges": "One day, more days than packages, one package and empty input.",
    "follow": "If package order could change, this greedy predicate would solve a different scheduling problem."
  },
  {
    "fn": "split_largest",
    "title": "Split Array Largest Sum",
    "difficulty": "Hard",
    "slug": "split-array-largest-sum",
    "problem": "Split a nonempty list of nonnegative integers into exactly k nonempty contiguous groups, 1<=k<=n, minimizing the largest group sum. Preserve input.",
    "brute": "Enumerate every choice of k-1 cut positions and evaluate the largest group sum.",
    "bruteCode": "from itertools import combinations\n\ndef split_largest(nums, k):\n    # Enumerate every choice of k-1 cut positions and evaluate the largest group sum.\n    if not nums or not 1 <= k <= len(nums) or any(value < 0 for value in nums):\n        raise ValueError(\"nonempty nonnegative nums and valid k required\")\n    best = sum(nums)\n    for cuts in combinations(range(1, len(nums)), k - 1):\n        edges = (0,) + cuts + (len(nums),)\n        worst = max(sum(nums[edges[i]:edges[i + 1]]) for i in range(k))\n        best = min(best, worst)\n    return best",
    "bruteCost": "O(n·choose(n-1,k-1)) time; O(n+k) temporary combinations/slices, scalar output.",
    "optimal": "Search a candidate largest sum. Greedily start a new group only when the next value would exceed it; at most k groups is enough because nonnegative groups can be split further without increasing their sums.",
    "optimalCode": "def split_largest(nums, k):\n    # Search a candidate largest sum.\n    if not nums or not 1 <= k <= len(nums) or any(value < 0 for value in nums):\n        raise ValueError(\"nonempty nonnegative nums and valid k required\")\n    lo, hi = max(nums), sum(nums)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        groups, total = 1, 0\n        for value in nums:\n            if total + value > mid:\n                groups += 1\n                total = 0\n            total += value\n        if groups <= k:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo",
    "optimalCost": "O(n(1+log R)) time, R=sum(nums)-max(nums)+1, and O(1) auxiliary space. Scalar output; nonnegative values are essential to this greedy feasibility argument.",
    "hints": [
      "Can a fixed cap be checked greedily in one pass?",
      "Why can an at-most-k feasible partition be refined to exactly k groups?"
    ],
    "trace": [
      [
        "[7,2,5,10,8], k=2",
        "Cap 18 permits [7,2,5] and [10,8]",
        "Feasible"
      ],
      [
        "Cap 17",
        "Needs three groups",
        "Minimum 18"
      ]
    ],
    "edges": "k=1, k=n, all zeros, one value, and invalid negatives/k rejection.",
    "follow": "With negative numbers the greedy monotonic partition test is not justified; do not silently reuse this proof."
  }
];
  const practice=[["Sqrt(x)", "Easy", "sqrtx", "Last feasible integer root"], ["Valid Perfect Square", "Easy", "valid-perfect-square", "An exact square is not just a floor root"], ["Arranging Coins", "Easy", "arranging-coins", "Feasible complete-row count"], ["Koko Eating Bananas", "Medium", "koko-eating-bananas", "First feasible whole-hour speed"], ["Capacity To Ship Packages Within D Days", "Medium", "capacity-to-ship-packages-within-d-days", "Greedy ordered packing predicate"], ["Minimum Number of Days to Make m Bouquets", "Medium", "minimum-number-of-days-to-make-m-bouquets", "Count adjacent ready groups"], ["Find the Smallest Divisor Given a Threshold", "Medium", "find-the-smallest-divisor-given-a-threshold", "Monotone ceiling-sum predicate"], ["Minimum Time to Complete Trips", "Medium", "minimum-time-to-complete-trips", "Monotone total-completion predicate"], ["Split Array Largest Sum", "Hard", "split-array-largest-sum", "Greedy nonnegative partition feasibility"], ["Kth Smallest Number in Multiplication Table", "Hard", "kth-smallest-number-in-multiplication-table", "Stretch: count values below a candidate"]];
  const quiz=[{"question": "What is essential before answer search?", "options": ["An input array to index", "A monotone feasibility predicate", "A random answer estimate"], "correct": 1, "why": "A proof of a single decision boundary justifies discarding ranges."}, {"question": "One speed probe examines p piles. Total cost is?", "options": ["O(p log V), plus setup", "Always O(log V)", "Always O(1)"], "correct": 0, "why": "Each candidate invokes a full predicate, so include its cost."}, {"question": "Minimum speed midpoint is feasible. What update retains it?", "options": ["lo=mid+1", "hi=mid-1", "hi=mid"], "correct": 2, "why": "The midpoint itself may be the smallest feasible speed."}, {"question": "Last-true root keeps lo=mid. Which midpoint prevents stalling?", "options": ["Lower midpoint", "Upper midpoint", "Always zero"], "correct": 1, "why": "An upper midpoint moves above lo in a nonempty width-one interval."}, {"question": "Hours smaller than nonempty pile count means?", "options": ["Speed 1 always works", "Sort piles and ignore the budget", "No speed can finish under this whole-hour-per-pile model"], "correct": 2, "why": "Each positive pile consumes at least one hour, regardless of speed."}];
  const modes={"speed": {"label": "First feasible eating speed", "fields": ["piles", "hours"]}, "sqrt": {"label": "Last feasible integer root", "fields": ["n"]}};
  const samples=[{"label": "Root boundary", "mode": "sqrt", "values": {"n": "26"}}, {"label": "Infeasible hours", "mode": "speed", "values": {"piles": "3,6,7", "hours": "2"}}, {"label": "No work", "mode": "speed", "values": {"piles": "[]", "hours": "1"}}];
  Object.values(codes).forEach(code=>{code[0]+="  # Search a monotone integer feasibility boundary.";});
  window.BinaryAnswerLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"binary-search-answer",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){if(mode==='sqrt')return record(mode,[],1,read('n',s=>K.integer(s,0,10000)));const piles=read('piles',s=>K.numbers(s,{limit:8,min:1,max:99})),hours=read('hours',s=>K.integer(s,1,1000));return record(mode,piles,hours,0);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
