/* Sliding window: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def unique_window(text):",
    "    # Longest substring with no repeated code point; ties keep earliest start.",
    "    last, left, best_start, best_length = {}, 0, 0, 0",
    "    for right, char in enumerate(text):",
    "        if char in last:",
    "            left = max(left, last[char] + 1)",
    "        last[char] = right",
    "        if right - left + 1 > best_length:",
    "            best_start, best_length = left, right - left + 1",
    "    return {\"start\": best_start, \"length\": best_length,",
    "            \"substring\": text[best_start:best_start + best_length]}"
  ]
};
  function validate(text){P.text(text,24);}

function record(mode,text){validate(text);const a=[...text],last=new Map(),r=P.recorder(codes,mode);let left=0,best_start=0,best_length=0;
 const state=(right=-1)=>({lanes:[P.lane('Text',a,right<0?[]:[right]),P.lane('Current unique window',a.slice(left,right+1)),P.lane('Best unique window',a.slice(best_start,best_start+best_length))],variables:`left=${left}; right=${right}; best start=${best_start}; best length=${best_length}`});
 r.emit('last, left, best_start, best_length = {}, 0, 0, 0','Start with an empty window and last-position map.',state());for(let right=0;right<a.length;right++){const char=a[right];if(last.has(char)){left=Math.max(left,last.get(char)+1);r.emit('left = max(left, last[char] + 1)','Move past a repeated character only if it is still inside.',state(right));}last.set(char,right);r.emit('last[char] = right','Remember the newest position; the active window is unique.',state(right));if(right-left+1>best_length){best_start=left;best_length=right-left+1;r.emit('best_start, best_length = left, right - left + 1','A longer valid window becomes the answer.',state(right));}}
 const result={start:best_start,length:best_length,substring:a.slice(best_start,best_start+best_length).join('')};r.emit('return {"start": best_start, "length": best_length,','Return the earliest longest unique substring.',{...state(a.length-1),lanes:[P.lane('Longest unique substring',[result.substring]),P.lane('Start / length',[best_start,best_length])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Best Time to Buy and Sell Stock",
    "difficulty": "Easy",
    "slug": "best-time-to-buy-and-sell-stock",
    "problem": "Given nonnegative daily prices, buy once and sell on a later day. Return the largest profit, or 0 if no profitable trade exists.",
    "hints": [
      "Buying must happen before selling.",
      "What is the cheapest earlier price for today’s sale?"
    ],
    "brute": "Try every buy day and every later sell day, keeping the greatest nonnegative difference.",
    "bruteCode": "def max_profit(prices):\n    best = 0\n    for buy in range(len(prices)):\n        for sell in range(buy + 1, len(prices)):\n            best = max(best, prices[sell] - prices[buy])\n    return best",
    "bruteCost": "O(n²) worst-case time, O(1) auxiliary space and scalar output. Every allowed buy/sell pair is considered.",
    "optimal": "Keep the minimum earlier price and best profit so far. Evaluate selling today before allowing today to become the minimum for future days.",
    "optimalCode": "def max_profit(prices):\n    if not prices:\n        return 0\n    cheapest = prices[0]\n    best = 0\n    for day in range(1, len(prices)):\n        best = max(best, prices[day] - cheapest)  # Sell after an earlier buy.\n        cheapest = min(cheapest, prices[day])\n    return best",
    "optimalCost": "O(n) time, O(1) auxiliary space and scalar output. Each day updates two summary values instead of rescanning earlier days.",
    "trace": [
      [
        "[7,1,5,3,6,4]",
        "cheapest starts 7",
        "best 0"
      ],
      [
        "day 1 price 1",
        "sale would lose; cheapest becomes 1",
        "best 0"
      ],
      [
        "day 4 price 6",
        "sell after earlier price 1",
        "best 5"
      ]
    ],
    "edges": "Empty, one day, equal prices, or strictly falling prices return 0. You cannot sell before buying.",
    "follow": "How does allowing multiple transactions change the contract? Do not silently solve that different problem.",
    "fn": "max_profit"
  },
  {
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return True if any integer appears more than once. Return False if every value is distinct. For [4, 1, 4], return True.",
    "hints": [
      "Comparing every pair repeats the search for values you have already visited.",
      "Remember previous values in a set: a collection that keeps one copy of each value."
    ],
    "brute": "Compare each value with every later value. Return as soon as a matching pair is found.",
    "bruteCode": "def contains_duplicate_brute(nums):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                return True\n    return False",
    "bruteCost": "Worst-case O(n²) time when all values are distinct: n(n − 1)/2 comparisons. O(1) auxiliary space. An early match can make the best case O(1).",
    "optimal": "A hash set uses a calculation to choose where values belong, allowing expected constant-time membership checks. Before storing each value, ask whether it has appeared already. This buys faster expected time by using more memory.",
    "optimalCode": "def contains_duplicate(nums):\n    seen = set()            # Start with no remembered values.\n    for value in nums:\n        if value in seen:   # Expected O(1) membership check.\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time and O(n) auxiliary space. Hash collisions, where different values compete for storage locations, can make the worst-case total O(n²); do not call this an unconditional worst-case linear bound.",
    "trace": [
      [
        "Read 4",
        "4 is new",
        "seen = {4}"
      ],
      [
        "Read 1",
        "1 is new",
        "seen = {4, 1}"
      ],
      [
        "Read 4",
        "4 is already present",
        "return True"
      ]
    ],
    "edges": "Empty and one-item lists return False. Negative values and zero work normally. The list is not changed.",
    "follow": "If extra memory is restricted, sorting first and comparing neighbors is another tradeoff. Include the sort’s time and memory costs.",
    "fn": "contains_duplicate",
    "bruteFn": "contains_duplicate_brute"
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
    "slug": "subarray-product-less-than-k",
    "title": "Subarray Product Less Than K",
    "difficulty": "Medium",
    "fn": "product_windows",
    "problem": "Count contiguous nonempty subarrays of positive integers whose product is strictly less than integer k.",
    "brute": "Multiply each interval directly, stopping once it cannot recover under positive integer extension.",
    "bruteCode": "def product_windows(nums,k):\n    count=0\n    for i in range(len(nums)):\n        product=1\n        for j in range(i,len(nums)):\n            product*=nums[j]\n            if product<k:count+=1\n    return count",
    "bruteCost": "O(N²) multiplication/comparison operations, O(1) auxiliary; integer bit costs grow.",
    "optimal": "Positive integers make shrinking monotone. Repair the product and count every valid suffix ending at right.",
    "optimalCode": "def product_windows(nums,k):\n    if k<=1:return 0\n    product,left,count=1,0,0\n    for right,value in enumerate(nums):\n        product*=value\n        while product>=k:\n            product//=nums[left];left+=1\n        count+=right-left+1\n    return count",
    "optimalCost": "O(N) endpoint operations, O(1) auxiliary, with arithmetic bit costs separate.",
    "hints": [
      "All values are positive integers; zero and negatives change the proof.",
      "After repair, every suffix inside the valid window also qualifies."
    ],
    "trace": [
      [
        "10,5,2,6 k100",
        "Valid suffix counts1,2,2,3",
        "Total8"
      ],
      [
        "k<=1",
        "All products are at least1",
        "Count0"
      ]
    ],
    "edges": "Empty input, k<=1 and many ones; positivity is required.",
    "follow": "Count signed-sum intervals with prefix frequencies instead."
  },
  {
    "title": "Minimum Window Substring",
    "difficulty": "Hard",
    "slug": "minimum-window-substring",
    "problem": "Return the shortest contiguous substring of s containing every code point of t with at least its required multiplicity. Return an empty string when none exists or t is empty; ties here keep the earliest window.",
    "hints": [
      "A target with two A values needs two A values in the window.",
      "Expand to become valid, then shrink while it stays valid."
    ],
    "brute": "For every start, extend the endpoint and count characters. When all target requirements are met, keep the best bounds; slice only the final answer.",
    "bruteCode": "from collections import Counter\n\ndef minimum_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    best = None\n    for left in range(len(s)):\n        have = Counter()\n        for right in range(left, len(s)):\n            have[s[right]] += 1\n            if all(have[char] >= count for char, count in need.items()):\n                if best is None or right - left + 1 < best[1] - best[0]:\n                    best = (left, right + 1)\n                break\n    return \"\" if best is None else s[best[0]:best[1]]",
    "bruteCost": "O(|t| + |s|²(d + 1)) expected upper-bound time for d distinct target code points. Counter storage is O(d + a), where a is the maximum distinct source code points in a tested window; output has up to O(|s|) code points.",
    "optimal": "Keep a moving window and count only required code points. Formed counts how many distinct requirements are satisfied; when all are satisfied, advance the left endpoint until one requirement becomes missing.",
    "optimalCode": "from collections import Counter\n\ndef minimum_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    have = {}\n    formed = left = 0\n    best = None\n    for right, char in enumerate(s):\n        if char in need:\n            have[char] = have.get(char, 0) + 1\n            if have[char] == need[char]:\n                formed += 1\n        while formed == len(need):\n            if best is None or right - left + 1 < best[1] - best[0]:\n                best = (left, right + 1)\n            old = s[left]\n            if old in need:\n                have[old] -= 1\n                if have[old] < need[old]:\n                    formed -= 1\n            left += 1\n    return \"\" if best is None else s[best[0]:best[1]]",
    "optimalCost": "O(|s| + |t|) expected time with expected O(1) dictionary actions; each endpoint moves forward at most |s| times. O(d) auxiliary counts/bounds excluding O(k) returned text for window length k; total extra peak is O(d + k).",
    "trace": [
      [
        "s=ADOBECODEBANC, t=ABC",
        "first valid prefix ends at index 5",
        "ADOBEC"
      ],
      [
        "expand and shrink",
        "left discards surplus and irrelevant letters",
        "requirements stay tracked"
      ],
      [
        "right reaches final C",
        "best valid window is BANC",
        "return BANC"
      ]
    ],
    "edges": "Empty target returns empty; a target longer than the source cannot fit. Repeated target characters must be counted, and s=AAAB, t=AAB returns AAB.",
    "follow": "Why is the nested shrink loop linear overall? The left endpoint never moves backward, so it advances at most |s| times across all right endpoints.",
    "fn": "minimum_window"
  }
];
  const practice=[
  [
    "Best Time to Buy and Sell Stock",
    "Easy",
    "best-time-to-buy-and-sell-stock",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximum Average Subarray I",
    "Easy",
    "maximum-average-subarray-i",
    "Fixed width needs a rolling sum"
  ],
  [
    "Longest Substring Without Repeating Characters",
    "Medium",
    "longest-substring-without-repeating-characters",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Subarray Product Less Than K",
    "Medium",
    "subarray-product-less-than-k",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find All Anagrams in a String",
    "Medium",
    "find-all-anagrams-in-a-string",
    "Maintain exact frequency differences"
  ],
  [
    "Minimum Size Subarray Sum",
    "Medium",
    "minimum-size-subarray-sum",
    "Positive values justify shrinking after reaching the threshold"
  ],
  [
    "Permutation in String",
    "Medium",
    "permutation-in-string",
    "A fixed-size frequency window tests anagram membership"
  ],
  [
    "Max Consecutive Ones III",
    "Medium",
    "max-consecutive-ones-iii",
    "Bound the count of zeros in the active window"
  ],
  [
    "Minimum Window Substring",
    "Hard",
    "minimum-window-substring",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Why max(left,last+1) in abba?",
    "options": [
      "Old a is outside the window",
      "Every a must be deleted",
      "Left should move backward"
    ],
    "correct": 0,
    "why": "At the final a, left must remain 2."
  },
  {
    "question": "When is the window measured?",
    "options": [
      "Before updating left",
      "After repairing duplicates",
      "Only at the final character"
    ],
    "correct": 1,
    "why": "The measured interval must satisfy the constraint."
  },
  {
    "question": "Do equal best lengths replace the answer?",
    "options": [
      "Always",
      "Only for ASCII",
      "No; keep earliest start"
    ],
    "correct": 2,
    "why": "Right moves forward, so strict improvement preserves the earlier tie."
  },
  {
    "question": "What does empty text return?",
    "options": [
      "An empty substring of length zero",
      "None",
      "Length one"
    ],
    "correct": 0,
    "why": "The initialized empty interval is already valid."
  },
  {
    "question": "Can this rule count arbitrary signed-sum windows?",
    "options": [
      "Yes without changes",
      "No; a new proof is needed",
      "Only if sorted"
    ],
    "correct": 1,
    "why": "Sum constraints and uniqueness have different repair logic."
  }
];
  const modes={
  "trace": {
    "label": "Longest unique substring",
    "fields": [
      "text"
    ]
  }
};
  const samples=[
  {
    "label": "Repeated value outside old window",
    "mode": "trace",
    "values": {
      "text": "abba🐍abc"
    }
  },
  {
    "label": "All equal",
    "mode": "trace",
    "values": {
      "text": "aaaa"
    }
  },
  {
    "label": "Unicode",
    "mode": "trace",
    "values": {
      "text": "🐍a🐍b"
    }
  },
  {
    "label": "Empty text",
    "mode": "trace",
    "values": {
      "text": ""
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('text',t=>{P.text(t,24);return t;})];}
  window.SlidingWindowLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"unique_window"};
  function boot(){K.mount({id:"sliding-window",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('text',t=>{P.text(t,24);return t;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
