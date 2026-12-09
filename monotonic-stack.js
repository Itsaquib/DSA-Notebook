/* Monotonic stack: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def next_greater(values):",
    "    # Return the next strictly greater index, or -1. Equal is not greater.",
    "    stack, answers, pops = [], [-1] * len(values), 0",
    "    for i, value in enumerate(values):",
    "        while stack and values[stack[-1]] < value:",
    "            previous = stack.pop()",
    "            answers[previous] = i",
    "            pops += 1",
    "        stack.append(i)",
    "    return {\"indices\": answers, \"pops\": pops}"
  ]
};
  function validate(a){K.validateNumbers(a,{limit:16,min:-99,max:99});}

function record(mode,values){validate(values);const stack=[],indices=Array(values.length).fill(-1),r=P.recorder(codes,mode);let pops=0;const state=(i=-1)=>({lanes:[P.lane('Input',values,i<0?[]:[i]),P.lane('Unresolved indices · bottom to top',stack),P.lane('Next strictly greater index · -1 absent',indices)],metrics:{'Popped indices':pops}});r.emit('stack, answers, pops = [], [-1] * len(values), 0','Every position starts unresolved.',state());for(let i=0;i<values.length;i++){const value=values[i];while(stack.length&&values[stack.at(-1)]<value){const previous=stack.pop();indices[previous]=i;pops++;r.emit('answers[previous] = i',`Index ${i} is the first greater value to the right of ${previous}.`,state(i));}stack.push(i);r.emit('stack.append(i)','Keep this index until a strictly greater value arrives.',state(i));}r.emit('return {"indices": answers, "pops": pops}','Unresolved positions have no greater value later.',{...state(),finished:true,result:{indices,pops}});return r.steps;
}
  const solutions=[
  {
    "slug": "next-greater-element-i",
    "title": "Next Greater Element I",
    "difficulty": "Easy",
    "fn": "next_values",
    "problem": "nums1 is a subset of distinct nums2 values. Return the first greater value to each queried value’s right in nums2, or -1.",
    "brute": "Find each queried position and scan its suffix until a greater value appears.",
    "bruteCode": "def next_values(nums1,nums2):\n    out=[]\n    for value in nums1:\n        start=nums2.index(value);answer=-1\n        for later in nums2[start+1:]:\n            if later>value:answer=later;break\n        out.append(answer)\n    return out",
    "bruteCost": "O(A B) time, O(B) peak suffix copy and O(A) output.",
    "optimal": "A decreasing unresolved-value stack builds a next-greater lookup once; answer every subset query from it.",
    "optimalCode": "def next_values(nums1,nums2):\n    stack=[];answer={}\n    for value in nums2:\n        while stack and stack[-1]<value:answer[stack.pop()]=value\n        stack.append(value)\n    return [answer.get(value,-1) for value in nums1]",
    "optimalCost": "Expected O(A+B) time with hashing, O(B) stack/map plus O(A) output.",
    "hints": [
      "All nums2 values are distinct, so values can be map keys for positions here.",
      "The first greater arrival resolves a stack suffix."
    ],
    "trace": [
      [
        "nums1[4,1,2],nums2[1,3,4,2]",
        "Only1 has a greater successor3",
        "[-1,3,-1]"
      ],
      [
        "Query the last value",
        "No later positions",
        "-1"
      ]
    ],
    "edges": "Distinct nums2 keys, empty extended queries and absent greater values.",
    "follow": "Return indices for arrays with duplicate values."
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
    "title": "Daily Temperatures",
    "difficulty": "Medium",
    "slug": "daily-temperatures",
    "problem": "For each day, return how many days you must wait for a strictly warmer temperature. Use 0 when no warmer future day exists. For [70, 69, 72], return [2, 1, 0].",
    "hints": [
      "Some earlier days are still waiting for an answer. Keep their indexes.",
      "A new warmer day can answer several waiting days. Once answered, remove them permanently."
    ],
    "brute": "For every day, search forward for the first warmer temperature. Many days repeat the same scan.",
    "bruteCode": "def daily_temperatures_brute(temperatures):\n    n = len(temperatures)\n    answer = [0] * n\n    for i in range(n):\n        for j in range(i + 1, n):\n            if temperatures[j] > temperatures[i]:\n                answer[i] = j - i\n                break\n    return answer",
    "bruteCost": "O(n²) worst-case time, such as nonincreasing temperatures. O(1) auxiliary space excluding the O(n) returned answer list.",
    "optimal": "Store indexes of waiting days on a stack, with their temperatures in nonincreasing order. A warmer arrival pops and answers earlier days until the top is no longer cooler. Then the current day joins the waiting stack.",
    "optimalCode": "def daily_temperatures(temperatures):\n    answer = [0] * len(temperatures)\n    waiting = []                # Indexes, not temperature values.\n    for today, value in enumerate(temperatures):\n        while waiting and temperatures[waiting[-1]] < value:\n            earlier = waiting.pop()\n            answer[earlier] = today - earlier\n        waiting.append(today)\n    return answer",
    "optimalCost": "O(n) total time, because each index is pushed once and popped at most once. O(n) auxiliary space for the stack, plus O(n) output. One day can trigger many pops.",
    "trace": [
      [
        "Day 0: 70",
        "waiting = [0]",
        "answer = [0, 0, 0]"
      ],
      [
        "Day 1: 69",
        "waiting = [0, 1]",
        "answer unchanged"
      ],
      [
        "Day 2: 72",
        "pop 1, then 0",
        "waits are 1 and 2"
      ],
      [
        "End",
        "day 2 has no warmer future day",
        "return [2, 1, 0]"
      ]
    ],
    "proof": "The inner while loop cannot pop an index that has already left the stack. Across all outer iterations, the total number of pops is at most n.",
    "usage": "print(daily_temperatures([70, 69, 72]))  # [2, 1, 0]",
    "edges": "Equal temperatures do not count as warmer, so use < in the pop condition. A one-day list returns [0]; our extension returns [] for empty input.",
    "follow": "Why store indexes? Subtracting indexes gives the wait length, and the original list still supplies the temperatures.",
    "fn": "daily_temperatures",
    "bruteFn": "daily_temperatures_brute"
  },
  {
    "title": "Online Stock Span",
    "difficulty": "Medium",
    "slug": "online-stock-span",
    "problem": "Prices arrive one day at a time. For each new price, return how many consecutive days ending today have prices at most today’s price. For 100, 80, 60, 70, 60, 75, 85, return 1, 1, 1, 2, 1, 4, 6.",
    "hints": [
      "Scanning all earlier days can repeat the same comparisons.",
      "Store each earlier price together with the span it already represents. When a new price covers it, absorb that whole block."
    ],
    "brute": "Keep every price. For each new price, walk backward until you find a larger one or run out of days.",
    "bruteCode": "class SlowStockSpanner:\n    def __init__(self):\n        self.history = []\n\n    def next(self, price):\n        self.history.append(price)\n        i = len(self.history) - 1\n        while i >= 0 and self.history[i] <= price:\n            i -= 1\n        return len(self.history) - 1 - i",
    "bruteCost": "The d-th call can take O(d) time. For m increasing prices, total work is O(m²). History needs O(m) space.",
    "optimal": "Keep a monotonic stack: a stack whose remaining prices are in decreasing order from bottom to top. Each entry is a pair (price, span). Pop prices no larger than today’s and add their stored spans, then push one combined entry.",
    "optimalCode": "class StockSpanner:\n    def __init__(self):\n        self.stack = []          # Entries are (price, span).\n\n    def next(self, price):\n        span = 1\n        while self.stack and self.stack[-1][0] <= price:\n            _, old_span = self.stack.pop()\n            span += old_span\n        self.stack.append((price, span))\n        return span",
    "optimalCost": "O(m) total time for m calls, so O(1) amortized per call. One call can still pop O(m) entries. The stack uses O(m) space in the worst case.",
    "trace": [
      [
        "100, then 80, then 60",
        "stack = [(100,1), (80,1), (60,1)]",
        "spans 1, 1, 1"
      ],
      [
        "New 70",
        "absorb (60,1)",
        "span 2"
      ],
      [
        "New 60, then 75",
        "75 absorbs (60,1) and (70,2)",
        "span 4 for 75"
      ],
      [
        "New 85",
        "absorb (75,4) and (80,1)",
        "span 6"
      ]
    ],
    "proof": "Every arriving entry is pushed once. When it is absorbed, it is popped permanently; its old days are represented by a span rather than re-scanned individually.",
    "usage": "sp = StockSpanner(); print([sp.next(p) for p in [100, 80, 60, 70]])  # [1, 1, 1, 2]",
    "edges": "Equal prices are included, so the comparison is <=. Strictly decreasing prices keep every entry; increasing prices cause repeated pops across different calls, but no entry is popped twice.",
    "follow": "Does “online” mean an internet connection? Here it means process each value as it arrives, without seeing future prices.",
    "fn": "StockSpanner",
    "bruteFn": "SlowStockSpanner"
  },
  {
    "title": "Largest Rectangle in Histogram",
    "difficulty": "Hard",
    "slug": "largest-rectangle-in-histogram",
    "problem": "Given nonnegative bar heights of width 1, return the maximum rectangular area under consecutive bars. Empty input returns 0.",
    "hints": [
      "A rectangle’s height is limited by the shortest bar in its interval.",
      "Keep unresolved bars ordered by height; a lower bar settles earlier heights."
    ],
    "brute": "For every left endpoint, extend right while maintaining the minimum height seen. Check that minimum times interval width.",
    "bruteCode": "def largest_rectangle(heights):\n    best = 0\n    for left in range(len(heights)):\n        minimum = heights[left]\n        for right in range(left, len(heights)):\n            minimum = min(minimum, heights[right])\n            best = max(best, minimum * (right - left + 1))\n    return best",
    "bruteCost": "O(n²) time, O(1) auxiliary state, and scalar output. There are n(n+1)/2 intervals, with constant work per extension.",
    "optimal": "A monotonic stack keeps indexes whose heights are strictly increasing. At a lower or equal height, pop settled bars and measure their widths using the new top as the left boundary; a final -1 sentinel flushes all remaining nonnegative heights.",
    "optimalCode": "def largest_rectangle(heights):\n    stack = []\n    best = 0\n    for right in range(len(heights) + 1):\n        current = heights[right] if right < len(heights) else -1\n        while stack and heights[stack[-1]] >= current:\n            height = heights[stack.pop()]\n            left = stack[-1] if stack else -1\n            width = right - left - 1\n            best = max(best, height * width)\n        if right < len(heights):\n            stack.append(right)\n    return best",
    "optimalCost": "O(n) worst-case total time and O(n) auxiliary indexes, with scalar output. Every index is pushed once and popped once; an individual loop iteration can still pop many indexes.",
    "trace": [
      [
        "[2,1,5,6,2,3]",
        "at right=4, height drops to 2",
        "pop height 6: width 1, area 6"
      ],
      [
        "pop height 5",
        "left boundary index 1, right boundary 4",
        "width 2, area 10"
      ],
      [
        "finish with sentinel",
        "settle remaining bars",
        "best area 10"
      ]
    ],
    "edges": "All equal, all zero, increasing, decreasing, empty, and one-bar inputs work. The >= rule removes older equal heights while allowing the newer index to inherit the earlier usable left boundary.",
    "follow": "This ordered-stack technique returns in the monotonic-stack lesson. Explain the boundary invariant and each index’s lifetime before calling the nested loops quadratic.",
    "fn": "largest_rectangle"
  }
];
  const practice=[
  [
    "Next Greater Element I",
    "Easy",
    "next-greater-element-i",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Parentheses",
    "Easy",
    "valid-parentheses",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Final Prices With a Special Discount in a Shop",
    "Easy",
    "final-prices-with-a-special-discount-in-a-shop",
    "Next smaller-or-equal changes the strictness rule"
  ],
  [
    "Daily Temperatures",
    "Medium",
    "daily-temperatures",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Online Stock Span",
    "Medium",
    "online-stock-span",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Next Greater Element II",
    "Medium",
    "next-greater-element-ii",
    "Use a bounded doubled scan for circular input"
  ],
  [
    "Remove K Digits",
    "Medium",
    "remove-k-digits",
    "A deletion budget changes candidate removal"
  ],
  [
    "Sum of Subarray Minimums",
    "Medium",
    "sum-of-subarray-minimums",
    "Tie ownership prevents duplicate interval counting"
  ],
  [
    "Largest Rectangle in Histogram",
    "Hard",
    "largest-rectangle-in-histogram",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximal Rectangle",
    "Hard",
    "maximal-rectangle",
    "Reduce each grid row to a histogram"
  ]
];
  const quiz=[
  {
    "question": "Does equal 2 answer earlier 2?",
    "options": [
      "No",
      "Yes",
      "Only at index zero"
    ],
    "correct": 0,
    "why": "The query asks for strictly greater."
  },
  {
    "question": "Why is the current larger value first?",
    "options": [
      "Because input is sorted",
      "An earlier answer would already have popped it",
      "Because stacks sort values"
    ],
    "correct": 1,
    "why": "Unresolved status certifies no earlier greater value arrived."
  },
  {
    "question": "Can one arrival pop many indices?",
    "options": [
      "No",
      "Only two",
      "Yes"
    ],
    "correct": 2,
    "why": "Its larger value can resolve a whole suffix."
  },
  {
    "question": "Why is total time linear?",
    "options": [
      "Each index is pushed and popped at most once",
      "Every loop is constant time",
      "The values are unique"
    ],
    "correct": 0,
    "why": "Charge pops to the one-time life of each index."
  },
  {
    "question": "What is returned?",
    "options": [
      "Sorted values",
      "Next-greater indices or -1",
      "Distances only"
    ],
    "correct": 1,
    "why": "Indices preserve positions for follow-up distance calculations."
  }
];
  const modes={
  "trace": {
    "label": "Next strictly greater index",
    "fields": [
      "values"
    ]
  }
};
  const samples=[
  {
    "label": "Mixed stream",
    "mode": "trace",
    "values": {
      "values": "2,1,2,4,3"
    }
  },
  {
    "label": "Equal values",
    "mode": "trace",
    "values": {
      "values": "2,2,2"
    }
  },
  {
    "label": "Signed values",
    "mode": "trace",
    "values": {
      "values": "-5,3,-1,8"
    }
  },
  {
    "label": "Empty input",
    "mode": "trace",
    "values": {
      "values": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:16,min:-99,max:99}))];}
  window.MonotonicStackLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"next_greater"};
  function boot(){K.mount({id:"monotonic-stack",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:16,min:-99,max:99})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
