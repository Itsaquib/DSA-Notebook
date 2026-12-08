/* Bit manipulation: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "flags": [
    "def bit_operations(value, position, width=8):",
    "    # Unsigned fixed-width teaching word; Python integers themselves are unbounded.",
    "    if width < 1 or not 0 <= value < (1 << width) or not 0 <= position < width:",
    "        raise ValueError(\"Use an unsigned word and an existing bit position\")",
    "    mask = 1 << position",
    "    test = bool(value & mask)",
    "    set_value = value | mask",
    "    clear_value = value & ~mask",
    "    toggle_value = value ^ mask",
    "    remaining, count = value, 0",
    "    while remaining:",
    "        remaining &= remaining - 1",
    "        count += 1",
    "    return {\"test\": test, \"set\": set_value, \"clear\": clear_value, \"toggle\": toggle_value, \"count\": count}"
  ]
};
  function validate(v,p){P.whole(v,0,255);P.whole(p,0,7);}
  function record(mode,value,position){const t=P.recorder(codes,mode);validate(value,position);const bits=x=>Array.from({length:8},(_,i)=>(x>>>(7-i))&1),labels=Array.from({length:8},(_,i)=>'bit '+(7-i));let mask=1<<position,test,setValue,clearValue,toggleValue,remaining=value,count=0;
    const emit=(line,caption,shown=value,extra={})=>t.emit(line,caption,{remaining,count,lanes:[P.lane('Unsigned input · most significant on left',bits(value),[7-position],[],[],labels),P.lane('Single-bit mask',bits(mask),[],[7-position],[],labels),P.lane('Current operation result',bits(shown),[],[],[],labels)],variables:`decimal=${shown}; set-bit count=${count}`,metrics:{'Cleared low set bits':count},...extra});emit('mask = 1 << position','Bit positions count from the least significant bit0 on the right.');test=Boolean(value&mask);emit('test = bool(value & mask)',`AND tests bit${position}: ${K.py(test)}.`,value&mask);setValue=value|mask;emit('set_value = value | mask','OR sets the target bit, including when it is already set.',setValue);clearValue=value&~mask;emit('clear_value = value & ~mask','AND with the complement clears only the target bit.',clearValue);toggleValue=value^mask;emit('toggle_value = value ^ mask','XOR toggles the target bit.',toggleValue);while(remaining){remaining&=remaining-1;count++;emit('remaining &= remaining - 1','Kernighan: remove exactly the lowest set bit.',remaining);}const result={test,set:setValue,clear:clearValue,toggle:toggleValue,count};emit('return {"test": test, "set": set_value, "clear": clear_value, "toggle": toggle_value, "count": count}','All operations preserve an unsigned eight-bit result; Python itself has no fixed word width.',value,{finished:true,result,lanes:[P.lane('test, set, clear, toggle, count',[test,setValue,clearValue,toggleValue,count])]});return t.steps;
  }
  const solutions=[
  {
    "slug": "single-number",
    "title": "Single Number",
    "difficulty": "Easy",
    "fn": "single_number",
    "problem": "Every integer appears twice except one; return that unique value.",
    "brute": "Count frequencies in a map.",
    "bruteCode": "from collections import Counter\n\ndef single_number(nums):\n    return next(x for x,count in Counter(nums).items() if count==1)",
    "bruteCost": "O(N) expected time, O(N) frequency storage, scalar output.",
    "optimal": "XOR cancels each equal pair and leaves the unique value.",
    "optimalCode": "def single_number(nums):\n    answer=0\n    for x in nums:answer^=x\n    return answer",
    "optimalCost": "O(N) fixed-word operations, O(1) words and scalar output; pairing is essential.",
    "hints": [
      "x XOR x equals0.",
      "XOR order does not matter."
    ],
    "trace": [
      [
        "[4,1,2,1,2]",
        "Pair1 and pair2 cancel",
        "4"
      ],
      [
        "[-1,2,2]",
        "Signed equal pairs also cancel in Python",
        "-1"
      ]
    ],
    "edges": "One value, zero, negatives and the exact twice-except-one contract.",
    "follow": "What changes if every other value occurs three times?"
  },
  {
    "slug": "number-of-1-bits",
    "title": "Number of 1 Bits",
    "difficulty": "Easy",
    "fn": "hamming_weight",
    "problem": "Count the set bits of a nonnegative integer; the official input fits an unsigned32-bit word.",
    "brute": "Build its binary text and count ones.",
    "bruteCode": "def hamming_weight(n):\n    return bin(n).count(\"1\")",
    "bruteCost": "O(W) time and O(W) binary-string storage, scalar output, W=bit length.",
    "optimal": "Each n&(n-1) removes exactly one set bit.",
    "optimalCode": "def hamming_weight(n):\n    count=0\n    while n:\n        n &= n-1\n        count+=1\n    return count",
    "optimalCost": "K iterations for K set bits; O(K) fixed-word operations and O(1) words. Python big-integer bit operations depend on W.",
    "hints": [
      "Subtracting1 flips the lowest1 and every zero below it.",
      "AND preserves only the other set bits."
    ],
    "trace": [
      [
        "13 =1101",
        "1101→1100→1000→0",
        "3 bits"
      ],
      [
        "0",
        "No loop iteration",
        "0"
      ]
    ],
    "edges": "Zero, a single high bit and all bits set; negative Python integers are outside the contract.",
    "follow": "Count bits for every value0..n using a recurrence."
  },
  {
    "slug": "single-number-ii",
    "title": "Single Number II",
    "difficulty": "Medium",
    "fn": "single_number_three",
    "problem": "Every signed32-bit value occurs three times except one; return the unique value.",
    "brute": "Count all integer frequencies.",
    "bruteCode": "from collections import Counter\n\ndef single_number_three(nums):\n    return next(x for x,count in Counter(nums).items() if count==1)",
    "bruteCost": "O(N) expected time and O(N) storage, scalar output.",
    "optimal": "Each bit count modulo3 gives one bit of the answer; convert the sign bit back to a signed32-bit integer.",
    "optimalCode": "def single_number_three(nums):\n    answer=0\n    for bit in range(32):\n        if sum((x>>bit)&1 for x in nums)%3:answer|=1<<bit\n    return answer-(1<<32) if answer&(1<<31) else answer",
    "optimalCost": "O(32N) time, O(1) fixed-width auxiliary and scalar output.",
    "hints": [
      "Triplicate values contribute a multiple of3 at every bit.",
      "A set high bit needs signed interpretation after reconstruction."
    ],
    "trace": [
      [
        "[2,2,3,2]",
        "Bit counts modulo3",
        "3"
      ],
      [
        "[-2,-2,-2,-7]",
        "Rebuild32 bits then restore sign",
        "-7"
      ]
    ],
    "edges": "Zero, negative unique value and the signed32-bit contract.",
    "follow": "Can two bitmasks represent per-bit counts modulo3 in one pass?"
  },
  {
    "slug": "bitwise-and-of-numbers-range",
    "title": "Bitwise AND of Numbers Range",
    "difficulty": "Medium",
    "fn": "range_and",
    "problem": "Return the bitwise AND of every integer in the inclusive nonnegative range[left,right].",
    "brute": "AND every value in the range.",
    "bruteCode": "def range_and(left,right):\n    answer=left\n    for value in range(left+1,right+1):answer&=value\n    return answer",
    "bruteCost": "O(right-left+1) word operations, O(1) words and scalar output.",
    "optimal": "Only the common binary prefix survives across the whole range.",
    "optimalCode": "def range_and(left,right):\n    shifts=0\n    while left!=right:left>>=1;right>>=1;shifts+=1\n    return left<<shifts",
    "optimalCost": "O(W) shifts for W-bit endpoints, O(1) word state and scalar output.",
    "hints": [
      "Any changing low bit becomes zero somewhere in the range.",
      "Shift until both endpoints share the same prefix."
    ],
    "trace": [
      [
        "5=101,7=111",
        "Common prefix1xx",
        "100=4"
      ],
      [
        "left0",
        "Zero is included",
        "0"
      ]
    ],
    "edges": "Equal endpoints, zero and power-of-two boundaries.",
    "follow": "Explain the alternative right&=right-1 loop."
  },
  {
    "slug": "minimum-xor-sum-of-two-arrays",
    "title": "Minimum XOR Sum of Two Arrays",
    "difficulty": "Hard",
    "fn": "minimum_xor_sum",
    "problem": "Reorder the second of two equal-length arrays to minimize sum(nums1[i] XOR nums2[i]).",
    "brute": "Try every second-array permutation.",
    "bruteCode": "from itertools import permutations\n\ndef minimum_xor_sum(first,second):\n    return min((sum(a^b for a,b in zip(first,p)) for p in permutations(second)),default=0)",
    "bruteCost": "O(N·N!) time, O(N) temporary permutation work and scalar output.",
    "optimal": "A used-second-index mask determines which first-array position is next.",
    "optimalCode": "def minimum_xor_sum(first,second):\n    n=len(first);dp=[float(\"inf\")]* (1<<n);dp[0]=0\n    for mask in range(1<<n):\n        i=mask.bit_count()\n        if i==n:continue\n        for j,value in enumerate(second):\n            if not mask&(1<<j):\n                following=mask|(1<<j)\n                dp[following]=min(dp[following],dp[mask]+(first[i]^value))\n    return dp[-1]",
    "optimalCost": "O(N·2^N) fixed-word time and O(2^N) auxiliary, scalar output.",
    "hints": [
      "XOR is the edge cost between a pair of positions.",
      "The mask, not the order of earlier pair assignments, is the reusable state."
    ],
    "trace": [
      [
        "[1,2],[2,3]",
        "Pair1 with3 and2 with2",
        "2+0=2"
      ],
      [
        "Empty extension",
        "No pair cost",
        "0"
      ]
    ],
    "edges": "Duplicate values are still separate positions, zeros and empty extension.",
    "follow": "Return the chosen assignment by saving predecessor masks."
  }
];
  const practice=[
  [
    "Single Number",
    "Easy",
    "single-number",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Number of 1 Bits",
    "Easy",
    "number-of-1-bits",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Power of Two",
    "Easy",
    "power-of-two",
    "One-set-bit test"
  ],
  [
    "Power of Four",
    "Easy",
    "power-of-four",
    "Bit-position parity"
  ],
  [
    "Counting Bits",
    "Easy",
    "counting-bits",
    "Reuse a smaller word"
  ],
  [
    "Single Number II",
    "Medium",
    "single-number-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Bitwise AND of Numbers Range",
    "Medium",
    "bitwise-and-of-numbers-range",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Sum of Two Integers",
    "Medium",
    "sum-of-two-integers",
    "Carry and signed-width rules"
  ],
  [
    "Maximum XOR of Two Numbers in an Array",
    "Medium",
    "maximum-xor-of-two-numbers-in-an-array",
    "Bit-prefix trie"
  ],
  [
    "Minimum XOR Sum of Two Arrays",
    "Hard",
    "minimum-xor-sum-of-two-arrays",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "What is the mask for bit3?",
    "options": [
      "1<<3",
      "3",
      "1+3"
    ],
    "correct": 0,
    "why": "The mask has exactly one1 at the requested position."
  },
  {
    "question": "Which operation toggles?",
    "options": [
      "OR",
      "XOR",
      "Addition always"
    ],
    "correct": 1,
    "why": "XOR flips a bit where the mask has1."
  },
  {
    "question": "What does n&(n-1) do for positive n?",
    "options": [
      "Sets every bit",
      "Divides by exactly2",
      "Clears the lowest set bit"
    ],
    "correct": 2,
    "why": "Subtracting1 changes the low bit pattern so AND removes one1."
  },
  {
    "question": "Where is bit0 in this picture?",
    "options": [
      "Rightmost",
      "Leftmost",
      "Always the middle"
    ],
    "correct": 0,
    "why": "Positions count powers of2 from the least significant bit."
  },
  {
    "question": "Are Python integers eight-bit words?",
    "options": [
      "Always",
      "No",
      "Only negative ones"
    ],
    "correct": 1,
    "why": "The eight-bit bound belongs to this teaching input contract."
  }
];
  const modes={
  "flags": {
    "label": "Unsigned flag operations + set-bit count",
    "fields": [
      "value",
      "position"
    ]
  }
};
  const samples=[
  {
    "label": "Flags and low-set-bit removal",
    "mode": "flags",
    "values": {
      "value": "13",
      "position": "2"
    }
  },
  {
    "label": "All bits set",
    "mode": "flags",
    "values": {
      "value": "255",
      "position": "7"
    }
  },
  {
    "label": "Zero word",
    "mode": "flags",
    "values": {
      "value": "0",
      "position": "0"
    }
  }
];
  window.BitManipulationLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"bit-manipulation",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('value',t=>K.integer(t,0,255)),read('position',t=>K.integer(t,0,7)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
