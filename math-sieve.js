/* Math: sieve: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "eratosthenes": [
    "def sieve(n):",
    "    # Return primes <= n;0 and1 are not prime.",
    "    prime = [True] * (n + 1)",
    "    prime[0] = False",
    "    if n >= 1:",
    "        prime[1] = False",
    "    p, inspections, marks = 2, 0, 0",
    "    while p * p <= n:",
    "        if prime[p]:",
    "            for multiple in range(p * p, n + 1, p):",
    "                inspections += 1",
    "                if prime[multiple]:",
    "                    prime[multiple] = False",
    "                    marks += 1",
    "        p += 1",
    "    return {\"primes\": [v for v in range(2, n + 1) if prime[v]], \"inspections\": inspections, \"marks\": marks}"
  ]
};
  function validate(n){P.whole(n,0,120);}
  function record(mode,n){const t=P.recorder(codes,mode);validate(n);const prime=Array(n+1).fill(true);prime[0]=false;if(n>=1)prime[1]=false;let p=2,inspections=0,marks=0;
    const emit=(line,caption,multiple=null,extra={})=>t.emit(line,caption,{prime,p,lanes:[P.lane('Candidate flags · true is not yet a proof until sieving completes',prime.map((b,i)=>i+': '+(b?'candidate':'not prime')),multiple===null?[]:[multiple],multiple===null?[]:[multiple])],variables:`p=${p}; begin crossing off at p²=${p*p}`,metrics:{'Multiple inspections':inspections,'First composite markings':marks},...extra});emit('p, inspections, marks = 2, 0, 0','0 and1 are not prime; begin with every integer≥2 as a candidate.');while(p*p<=n){if(prime[p]){emit('if prime[p]:',`${p} survived smaller primes, so it is prime; smaller multiples were handled earlier.`);for(let multiple=p*p;multiple<=n;multiple+=p){inspections++;emit('inspections += 1',`Inspect multiple ${multiple} of prime${p}.`,multiple);if(prime[multiple]){prime[multiple]=false;marks++;emit('prime[multiple] = False','This composite is crossed off for the first time.',multiple);}}}p++;}const result={primes:prime.flatMap((yes,v)=>yes?[v]:[]),inspections,marks};emit('return {"primes": [v for v in range(2, n + 1) if prime[v]], "inspections": inspections, "marks": marks}','Every composite≤n has a prime factor≤√n, so all surviving candidates are prime.',null,{finished:true,result,lanes:[P.lane('Final primes≤n',result.primes,[],[],result.primes.map((_,i)=>i))]});return t.steps;
  }
  const solutions=[
  {
    "slug": "three-divisors",
    "title": "Three Divisors",
    "difficulty": "Easy",
    "fn": "three_divisors",
    "problem": "Does n have exactly three positive divisors?",
    "brute": "Count every positive divisor.",
    "bruteCode": "def three_divisors(n):\n    return sum(n%d==0 for d in range(1,n+1))==3",
    "bruteCost": "O(N) time, O(1) auxiliary and scalar output.",
    "optimal": "Exactly three divisors means n is the square of a prime.",
    "optimalCode": "from math import isqrt\n\ndef three_divisors(n):\n    root=isqrt(n)\n    return root*root==n and root>=2 and all(root%d for d in range(2,isqrt(root)+1))",
    "optimalCost": "O(N^(1/4)) trial divisions after integer square root, O(1) numeric work and scalar output.",
    "hints": [
      "Divisors come in paired factors.",
      "A prime square has1,p,p² and no others."
    ],
    "trace": [
      [
        "n4",
        "1,2,4",
        "True"
      ],
      [
        "n16",
        "1,2,4,8,16",
        "False"
      ]
    ],
    "edges": "n1, nonsquares and prime squares.",
    "follow": "Answer many queries by sieving the possible square roots once."
  },
  {
    "slug": "prime-number-of-set-bits-in-binary-representation",
    "title": "Prime Number of Set Bits in Binary Representation",
    "difficulty": "Easy",
    "fn": "prime_bit_counts",
    "problem": "Count numbers in[left,right] whose binary representation contains a prime number of set bits.",
    "brute": "Test each set-bit count for primality independently.",
    "bruteCode": "def prime_bit_counts(left,right):\n    def prime(n):return n>=2 and all(n%d for d in range(2,n))\n    return sum(prime(value.bit_count()) for value in range(left,right+1))",
    "bruteCost": "O(L·W) conservative time, O(1) word state, scalar output; L=range length,W=bit length.",
    "optimal": "Sieve only the possible bit-count values, then use that table for the whole range.",
    "optimalCode": "def prime_bit_counts(left,right):\n    width=right.bit_length();prime=[True]*(width+1)\n    prime[0]=False\n    if width:prime[1]=False\n    for p in range(2,width+1):\n        if p*p>width:break\n        if prime[p]:\n            for k in range(p*p,width+1,p):prime[k]=False\n    return sum(prime[value.bit_count()] for value in range(left,right+1))",
    "optimalCost": "O(W log log(W+2)+L) fixed-word/popcount time; O(W) sieve storage and scalar output. Big-integer popcount adds width-dependent cost.",
    "hints": [
      "A W-bit word has at most W set bits.",
      "Sieve that tiny count domain, not every number in the full interval."
    ],
    "trace": [
      [
        "6..10",
        "Bit counts2,3,1,2,2",
        "Four prime counts"
      ],
      [
        "0",
        "Set-bit count0 is not prime",
        "Not counted"
      ]
    ],
    "edges": "Zero extension, a single number and word-width boundaries.",
    "follow": "What changes for many intervals over the same number range?"
  },
  {
    "slug": "count-primes",
    "title": "Count Primes",
    "difficulty": "Medium",
    "fn": "count_primes",
    "problem": "Return the number of primes strictly less than n.",
    "brute": "Trial-divide every candidate by integers through its square root.",
    "bruteCode": "from math import isqrt\n\ndef count_primes(n):\n    return sum(all(value%d for d in range(2,isqrt(value)+1)) for value in range(2,n))",
    "bruteCost": "O(N√N) time upper bound, O(1) numeric work and scalar output.",
    "optimal": "Sieve composites starting at each prime square; the upper limit here is exclusive.",
    "optimalCode": "def count_primes(n):\n    if n<=2:return 0\n    prime=[True]*n;prime[0]=prime[1]=False\n    for p in range(2,n):\n        if p*p>=n:break\n        if prime[p]:\n            for multiple in range(p*p,n,p):prime[multiple]=False\n    return sum(prime)",
    "optimalCost": "O(N log log(N+2)) time, O(N) boolean slots and scalar output.",
    "hints": [
      "Strictly less than n differs from the lab’s primes≤n.",
      "A composite has a small prime factor that crosses it off."
    ],
    "trace": [
      [
        "n10",
        "2,3,5,7",
        "4"
      ],
      [
        "n2",
        "2 itself is excluded",
        "0"
      ]
    ],
    "edges": "n0/1/2, prime-square boundaries and exclusive endpoints.",
    "follow": "Use a segmented sieve when n is large but only a narrow interval is needed."
  },
  {
    "slug": "closest-prime-numbers-in-range",
    "title": "Closest Prime Numbers in Range",
    "difficulty": "Medium",
    "fn": "closest_primes",
    "problem": "Return adjacent primes in[left,right] with minimum difference, choosing the earliest pair on ties; return[-1,-1] if fewer than two exist.",
    "brute": "Trial-test every number, then compare each adjacent prime pair.",
    "bruteCode": "from math import isqrt\n\ndef closest_primes(left,right):\n    values=[x for x in range(max(2,left),right+1) if all(x%d for d in range(2,isqrt(x)+1))]\n    return list(min(zip(values,values[1:]),key=lambda pair:(pair[1]-pair[0],pair[0]),default=(-1,-1)))",
    "bruteCost": "O((R-L+1)√R) upper-bound time, O(number of primes) storage and constant-size output.",
    "optimal": "Build one sieve, then scan only adjacent primes in the requested range.",
    "optimalCode": "def sieve(n):\n    # Return primes <= n;0 and1 are not prime.\n    prime = [True] * (n + 1)\n    prime[0] = False\n    if n >= 1:\n        prime[1] = False\n    p, inspections, marks = 2, 0, 0\n    while p * p <= n:\n        if prime[p]:\n            for multiple in range(p * p, n + 1, p):\n                inspections += 1\n                if prime[multiple]:\n                    prime[multiple] = False\n                    marks += 1\n        p += 1\n    return {\"primes\": [v for v in range(2, n + 1) if prime[v]], \"inspections\": inspections, \"marks\": marks}\n\ndef closest_primes(left,right):\n    values=[x for x in sieve(right)[\"primes\"] if x>=left]\n    return list(min(zip(values,values[1:]),key=lambda pair:(pair[1]-pair[0],pair[0]),default=(-1,-1)))",
    "optimalCost": "O(R log log(R+2)) time, O(R) sieve/list work and constant-size output.",
    "hints": [
      "A closest pair cannot skip an intervening prime.",
      "Preserve the first pair when gaps tie."
    ],
    "trace": [
      [
        "[10,19]",
        "Primes11,13,17,19",
        "Return[11,13]"
      ],
      [
        "[4,6]",
        "Only5 is prime",
        "[-1,-1]"
      ]
    ],
    "edges": "No primes, exactly one, tied gaps and range including2.",
    "follow": "Use a segmented sieve to avoid allocating up to right."
  },
  {
    "slug": "number-of-different-subsequences-gcds",
    "title": "Number of Different Subsequences GCDs",
    "difficulty": "Hard",
    "fn": "subsequence_gcds",
    "problem": "Count distinct gcd values of nonempty subsequences of positive integers.",
    "brute": "Enumerate every nonempty position subset and add its gcd to a set.",
    "bruteCode": "from math import gcd\n\ndef subsequence_gcds(nums):\n    answers=set()\n    for mask in range(1,1<<len(nums)):\n        value=0\n        for i,x in enumerate(nums):\n            if mask>>i&1:value=gcd(value,x)\n        answers.add(value)\n    return len(answers)",
    "bruteCost": "O(N·2^N log M) word-division upper bound, O(M) distinct-gcd storage and scalar output.",
    "optimal": "For each candidate g, gcd all present multiples of g. It is attainable exactly when that accumulated gcd reaches g.",
    "optimalCode": "from math import gcd\n\ndef subsequence_gcds(nums):\n    if not nums:return 0\n    present=set(nums);largest=max(nums);answer=0\n    for candidate in range(1,largest+1):\n        combined=0\n        for multiple in range(candidate,largest+1,candidate):\n            if multiple in present:\n                combined=gcd(combined,multiple)\n                if combined==candidate:answer+=1;break\n    return answer",
    "optimalCost": "O(M log²(M+2)+N) conservative division-operation upper bound; O(M+N) possible present/domain work and scalar output. The multiple scans alone total O(M log M).",
    "hints": [
      "A subsequence with gcd g can use only multiples of g.",
      "If even all available multiples have a larger gcd, no smaller subset reaches g."
    ],
    "trace": [
      [
        "[6,10,3]",
        "Possible gcds1,2,3,6,10",
        "5"
      ],
      [
        "Duplicates",
        "They cannot create a new gcd value alone",
        "Set membership suffices"
      ]
    ],
    "edges": "One value, duplicates, large maximum and empty extension.",
    "follow": "Compare scanning value-domain multiples with retaining gcds of prefix subsequences."
  }
];
  const practice=[
  [
    "Three Divisors",
    "Easy",
    "three-divisors",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Prime Number of Set Bits in Binary Representation",
    "Easy",
    "prime-number-of-set-bits-in-binary-representation",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find Greatest Common Divisor of Array",
    "Easy",
    "find-greatest-common-divisor-of-array",
    "Divisor prerequisite"
  ],
  [
    "Ugly Number",
    "Easy",
    "ugly-number",
    "Prime-factor restriction"
  ],
  [
    "Count Primes",
    "Medium",
    "count-primes",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Closest Prime Numbers in Range",
    "Medium",
    "closest-prime-numbers-in-range",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Ugly Number II",
    "Medium",
    "ugly-number-ii",
    "Ordered factor-generated values"
  ],
  [
    "Perfect Squares",
    "Medium",
    "perfect-squares",
    "Number-theory contrast"
  ],
  [
    "Number of Different Subsequences GCDs",
    "Hard",
    "number-of-different-subsequences-gcds",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Count Ways to Make Array With Product",
    "Hard",
    "count-ways-to-make-array-with-product",
    "Factorization plus combinations"
  ]
];
  const quiz=[
  {
    "question": "Why start marking at p²?",
    "options": [
      "Smaller multiples already have a smaller prime factor",
      "2p is never composite",
      "p² is always the only multiple"
    ],
    "correct": 0,
    "why": "Starting earlier repeats work already done."
  },
  {
    "question": "Is a true candidate flag final at initialization?",
    "options": [
      "Yes",
      "No",
      "Only for even values"
    ],
    "correct": 1,
    "why": "It has not yet been tested by all necessary small prime factors."
  },
  {
    "question": "What is returned for n1?",
    "options": [
      "[1]",
      "[0,1]",
      "No primes"
    ],
    "correct": 2,
    "why": "Neither0 nor1 is prime."
  },
  {
    "question": "Which boundary is included?",
    "options": [
      "n itself if prime",
      "Only numbers<n",
      "Only primes below√n"
    ],
    "correct": 0,
    "why": "The lab contract is primes≤n."
  },
  {
    "question": "Is a Python boolean list one bit per entry?",
    "options": [
      "Always",
      "No",
      "Only in dark mode"
    ],
    "correct": 1,
    "why": "Its slots/references differ from a packed-bit representation."
  }
];
  const modes={
  "eratosthenes": {
    "label": "Sieve of Eratosthenes",
    "fields": [
      "n"
    ]
  }
};
  const samples=[
  {
    "label": "Primes up to40",
    "mode": "eratosthenes",
    "values": {
      "n": "40"
    }
  },
  {
    "label": "Square boundary49",
    "mode": "eratosthenes",
    "values": {
      "n": "49"
    }
  },
  {
    "label": "No primes below2",
    "mode": "eratosthenes",
    "values": {
      "n": "1"
    }
  },
  {
    "label": "Zero bound",
    "mode": "eratosthenes",
    "values": {
      "n": "0"
    }
  }
];
  window.SieveLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"math-sieve",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('n',t=>K.integer(t,0,120)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
