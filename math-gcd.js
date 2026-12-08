/* Math: GCD: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "extended": [
    "def extended_gcd(a, b):",
    "    # Nonnegative gcd; coefficients are adjusted back to the original signed inputs.",
    "    old_r, r = abs(a), abs(b)",
    "    old_s, s, old_t, t = 1, 0, 0, 1",
    "    divisions = 0",
    "    while r:",
    "        quotient = old_r // r",
    "        old_r, r = r, old_r - quotient * r",
    "        old_s, s = s, old_s - quotient * s",
    "        old_t, t = t, old_t - quotient * t",
    "        divisions += 1",
    "    x = old_s if a >= 0 else -old_s",
    "    y = old_t if b >= 0 else -old_t",
    "    return {\"gcd\": old_r, \"x\": x, \"y\": y, \"divisions\": divisions}"
  ]
};
  function validate(a,b){P.whole(a,-999,999);P.whole(b,-999,999);}
  function record(mode,a,b){const t=P.recorder(codes,mode);validate(a,b);let oldR=Math.abs(a),r=Math.abs(b),oldS=1,s=0,oldT=0,tt=1,divisions=0;
    const emit=(line,caption,extra={})=>t.emit(line,caption,{oldR,r,oldS,s,oldT,t:tt,lanes:[P.lane('Remainders · old_r,r',[oldR,r]),P.lane('Coefficients for |a| · old_s,s',[oldS,s]),P.lane('Coefficients for |b| · old_t,t',[oldT,tt])],variables:`${oldS}×${Math.abs(a)} + ${oldT}×${Math.abs(b)} = ${oldR}`,metrics:{'Euclidean divisions':divisions},...extra});emit('divisions = 0','Run Euclid on absolute values and carry the same row operations into coefficients.');while(r){const q=Math.floor(oldR/r);emit('quotient = old_r // r',`Divide ${oldR} by ${r}: quotient${q}.`);[oldR,r]=[r,oldR-q*r];[oldS,s]=[s,oldS-q*s];[oldT,tt]=[tt,oldT-q*tt];divisions++;emit('divisions += 1','The remainder decreases; the gcd and linear-combination invariant stay unchanged.');}const x=a>=0?oldS:-oldS,y=b>=0?oldT:-oldT,result={gcd:oldR,x,y,divisions};emit('return {"gcd": old_r, "x": x, "y": y, "divisions": divisions}','Adjust coefficient signs: a×x+b×y equals the nonnegative gcd.',{finished:true,result,lanes:[P.lane('gcd, x, y',[oldR,x,y])],variables:`${a}×${x} + ${b}×${y} = ${oldR}`});return t.steps;
  }
  const solutions=[
  {
    "slug": "greatest-common-divisor-of-strings",
    "title": "Greatest Common Divisor of Strings",
    "difficulty": "Easy",
    "fn": "gcd_strings",
    "problem": "Return the longest string that can be repeated to form each of two nonempty strings.",
    "brute": "Try common prefix lengths from longest to shortest.",
    "bruteCode": "def gcd_strings(first,second):\n    for size in range(min(len(first),len(second)),0,-1):\n        part=first[:size]\n        if len(first)%size==len(second)%size==0 and part*(len(first)//size)==first and part*(len(second)//size)==second:return part\n    return \"\"",
    "bruteCost": "O(min(N,M)(N+M)) time and O(N+M) temporary repeated strings, output at most min(N,M).",
    "optimal": "Concatenations commute exactly when both strings repeat a common base; the longest length is gcd of their lengths.",
    "optimalCode": "from math import gcd\n\ndef gcd_strings(first,second):\n    return first[:gcd(len(first),len(second))] if first+second==second+first else \"\"",
    "optimalCost": "O(N+M) time, O(N+M) peak concatenation work and O(gcd(N,M)) output.",
    "hints": [
      "The base length must divide both input lengths.",
      "Check that the strings agree on the same repetition pattern first."
    ],
    "trace": [
      [
        "\"ABCABC\",\"ABC\"",
        "Commuting concatenations; gcd(6,3)=3",
        "\"ABC\""
      ],
      [
        "\"AB\",\"AC\"",
        "Patterns conflict",
        "Empty string"
      ]
    ],
    "edges": "Equal strings, incompatible strings and nonempty official inputs.",
    "follow": "Can you verify commutation without allocating both concatenations?"
  },
  {
    "slug": "find-greatest-common-divisor-of-array",
    "title": "Find Greatest Common Divisor of Array",
    "difficulty": "Easy",
    "fn": "array_gcd",
    "problem": "Return gcd of the smallest and largest positive integers in the array.",
    "brute": "Try every possible divisor through the smaller endpoint.",
    "bruteCode": "def array_gcd(nums):\n    small,large=min(nums),max(nums)\n    return max(d for d in range(1,small+1) if small%d==large%d==0)",
    "bruteCost": "O(N+minimum) time, O(1) auxiliary and scalar output.",
    "optimal": "Scan the endpoints once and apply Euclid.",
    "optimalCode": "from math import gcd\n\ndef array_gcd(nums):\n    return gcd(min(nums),max(nums))",
    "optimalCost": "O(N+log(maximum)) word-operation upper bound, O(1) auxiliary and scalar output.",
    "hints": [
      "Only the minimum and maximum are requested, not the gcd of every element.",
      "Euclid preserves common divisors while shrinking the remainder."
    ],
    "trace": [
      [
        "[2,5,6,9,10]",
        "Endpoints2 and10",
        "gcd2"
      ],
      [
        "[7,5,6,8,3]",
        "Endpoints3 and8",
        "gcd1"
      ]
    ],
    "edges": "One value, repeated values and positive nonempty input.",
    "follow": "How would you compute the gcd of the entire array instead?"
  },
  {
    "slug": "insert-greatest-common-divisors-in-linked-list",
    "title": "Insert Greatest Common Divisors in Linked List",
    "difficulty": "Medium",
    "fn": "insert_gcd",
    "problem": "Insert a new node between each original adjacent pair, containing the gcd of their positive values. Return the original head.",
    "brute": "Find each pair gcd by testing all smaller positive divisors.",
    "bruteCode": "class ListNode:\n    def __init__(self,val=0,next=None):\n        self.val,self.next=val,next\n\ndef insert_gcd(head):\n    node=head\n    while node is not None and node.next is not None:\n        following=node.next\n        value=max(d for d in range(1,min(node.val,following.val)+1) if node.val%d==following.val%d==0)\n        node.next=ListNode(value,following)\n        node=following\n    return head",
    "bruteCost": "O(N·M) time upper bound with values≤M; O(N) inserted output nodes and O(1) traversal work.",
    "optimal": "Use Euclid for each original pair and advance directly to the saved original successor.",
    "optimalCode": "from math import gcd\n\nclass ListNode:\n    def __init__(self,val=0,next=None):\n        self.val,self.next=val,next\n\ndef insert_gcd(head):\n    node=head\n    while node is not None and node.next is not None:\n        following=node.next\n        node.next=ListNode(gcd(node.val,following.val),following)\n        node=following\n    return head",
    "optimalCost": "O(N log M) word-operation upper bound, O(1) traversal work plus O(N) newly inserted output nodes.",
    "hints": [
      "Save the original successor before inserting.",
      "Do not treat newly inserted nodes as the next original pair."
    ],
    "trace": [
      [
        "18→6→10→3",
        "Insert6,2,1",
        "18→6→6→2→10→1→3"
      ],
      [
        "Singleton",
        "No adjacent pair",
        "Same head"
      ]
    ],
    "edges": "Singleton, equal values and the empty extension.",
    "follow": "Verify that all original node identities and order are preserved."
  },
  {
    "slug": "water-and-jug-problem",
    "title": "Water and Jug Problem",
    "difficulty": "Medium",
    "fn": "measure_water",
    "problem": "Can two jugs of capacities x,y measure exactly target using fills, empties and pours?",
    "brute": "Search all reachable fill amounts with BFS.",
    "bruteCode": "from collections import deque\n\ndef measure_water(x,y,target):\n    queue=deque([(0,0)]);seen={(0,0)}\n    while queue:\n        a,b=queue.popleft()\n        if a+b==target:return True\n        ab=min(a,y-b);ba=min(b,x-a)\n        for state in ((x,b),(a,y),(0,b),(a,0),(a-ab,b+ab),(a+ba,b-ba)):\n            if state not in seen:seen.add(state);queue.append(state)\n    return False",
    "bruteCost": "O((X+1)(Y+1)) time/storage upper bound, scalar output.",
    "optimal": "Feasible totals do not exceed total capacity and must be multiples of gcd(x,y). Zero target is always feasible.",
    "optimalCode": "from math import gcd\n\ndef measure_water(x,y,target):\n    if target==0:return True\n    common=gcd(x,y)\n    return target<=x+y and common!=0 and target%common==0",
    "optimalCost": "O(log(max(X,Y)+1)) Euclidean divisions, O(1) numeric work and scalar output.",
    "hints": [
      "Every fill/empty/pour preserves amounts as integer combinations of capacities.",
      "Bézout identifies the smallest positive unit those combinations can generate."
    ],
    "trace": [
      [
        "x3,y5,target4",
        "Classic fill/pour sequence reaches4",
        "True"
      ],
      [
        "x2,y6,target5",
        "gcd2 cannot divide5",
        "False"
      ]
    ],
    "edges": "Zero target, a zero-capacity jug and target larger than total capacity.",
    "follow": "Give an explicit pouring sequence, not just the feasibility certificate."
  },
  {
    "slug": "nth-magical-number",
    "title": "Nth Magical Number",
    "difficulty": "Hard",
    "fn": "magical",
    "problem": "Find the nth positive integer divisible by a or b; return it modulo1,000,000,007.",
    "brute": "Scan positive integers and count those divisible by either divisor.",
    "bruteCode": "def magical(n,a,b):\n    value=count=0\n    while count<n:\n        value+=1\n        count+=value%a==0 or value%b==0\n    return value%1000000007",
    "bruteCost": "O(answer) divisibility tests, O(1) auxiliary and scalar output.",
    "optimal": "Binary search the first x with floor(x/a)+floor(x/b)-floor(x/lcm(a,b))≥n.",
    "optimalCode": "from math import gcd\n\ndef magical(n,a,b):\n    common=a//gcd(a,b)*b\n    left,right=1,n*min(a,b)\n    while left<right:\n        middle=(left+right)//2\n        count=middle//a+middle//b-middle//common\n        if count>=n:right=middle\n        else:left=middle+1\n    return left%1000000007",
    "optimalCost": "O(log(N·min(a,b))) iterations plus Euclid, O(1) numeric state and scalar output; apply modulus only after search.",
    "hints": [
      "Multiples of both were counted twice.",
      "The count predicate is monotone in x."
    ],
    "trace": [
      [
        "n4,a2,b3",
        "2,3,4,6",
        "6"
      ],
      [
        "a=b",
        "Every magical number is a multiple of that value",
        "nth=n×a"
      ]
    ],
    "edges": "Equal divisors, common factors and large n.",
    "follow": "Why would reducing search coordinates modulo the answer modulus break monotonicity?"
  }
];
  const practice=[
  [
    "Greatest Common Divisor of Strings",
    "Easy",
    "greatest-common-divisor-of-strings",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find Greatest Common Divisor of Array",
    "Easy",
    "find-greatest-common-divisor-of-array",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Add Digits",
    "Easy",
    "add-digits",
    "Remainder prerequisite"
  ],
  [
    "Three Divisors",
    "Easy",
    "three-divisors",
    "Prime-square divisibility"
  ],
  [
    "Insert Greatest Common Divisors in Linked List",
    "Medium",
    "insert-greatest-common-divisors-in-linked-list",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Water and Jug Problem",
    "Medium",
    "water-and-jug-problem",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Smallest Divisor Given a Threshold",
    "Medium",
    "find-the-smallest-divisor-given-a-threshold",
    "Monotone divisor search"
  ],
  [
    "Ugly Number II",
    "Medium",
    "ugly-number-ii",
    "Restricted prime factors"
  ],
  [
    "Nth Magical Number",
    "Hard",
    "nth-magical-number",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Number of Different Subsequences GCDs",
    "Hard",
    "number-of-different-subsequences-gcds",
    "GCD over value-domain multiples"
  ]
];
  const quiz=[
  {
    "question": "Which recurrence preserves gcd?",
    "options": [
      "gcd(b,a mod b)",
      "gcd(a+b,a×b) always",
      "gcd(a,b-1)"
    ],
    "correct": 0,
    "why": "Subtracting a multiple preserves exactly the common divisors."
  },
  {
    "question": "When does the loop stop?",
    "options": [
      "After one division always",
      "When the second remainder is0",
      "Only when gcd is1"
    ],
    "correct": 1,
    "why": "The surviving first remainder is the gcd."
  },
  {
    "question": "What does Bézout return?",
    "options": [
      "x+y=a+b",
      "Always nonnegative x and y",
      "a×x+b×y=gcd"
    ],
    "correct": 2,
    "why": "Coefficients may be negative and are generally nonunique."
  },
  {
    "question": "How are negative inputs handled?",
    "options": [
      "Absolute remainders, then coefficient sign adjustment",
      "Reject every negative input",
      "Return a negative gcd"
    ],
    "correct": 0,
    "why": "The certificate must refer back to original signed a and b."
  },
  {
    "question": "Does O(1) integer objects mean O(1) bits?",
    "options": [
      "Always",
      "No",
      "Only when gcd is0"
    ],
    "correct": 1,
    "why": "Python integers grow with their operand values."
  }
];
  const modes={
  "extended": {
    "label": "Euclid + Bézout coefficients",
    "fields": [
      "a",
      "b"
    ]
  }
};
  const samples=[
  {
    "label": "Remainders and coefficients",
    "mode": "extended",
    "values": {
      "a": "84",
      "b": "30"
    }
  },
  {
    "label": "Signed inputs",
    "mode": "extended",
    "values": {
      "a": "-25",
      "b": "15"
    }
  },
  {
    "label": "One zero",
    "mode": "extended",
    "values": {
      "a": "0",
      "b": "9"
    }
  },
  {
    "label": "Both zero",
    "mode": "extended",
    "values": {
      "a": "0",
      "b": "0"
    }
  }
];
  window.GCDLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"math-gcd",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('a',t=>K.integer(t,-999,999)),read('b',t=>K.integer(t,-999,999)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
