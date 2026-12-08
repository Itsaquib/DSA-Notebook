/* Math: modular arithmetic: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "residues": [
    "def modular_operations(a, b, modulus):",
    "    # modulus>=2; inverse/division exist only for coprime residues.",
    "    ar, br = a % modulus, b % modulus",
    "    addition = (ar + br) % modulus",
    "    subtraction = (ar - br) % modulus",
    "    product, x, multiplier, halves = 0, ar, br, 0",
    "    while multiplier:",
    "        if multiplier & 1:",
    "            product = (product + x) % modulus",
    "        x = (x + x) % modulus",
    "        multiplier //= 2",
    "        halves += 1",
    "    old_r, r, old_s, s = ar, modulus, 1, 0",
    "    while r:",
    "        quotient = old_r // r",
    "        old_r, r = r, old_r - quotient * r",
    "        old_s, s = s, old_s - quotient * s",
    "    inverse = old_s % modulus if old_r == 1 else None",
    "    division = br * inverse % modulus if inverse is not None else None",
    "    return {\"a\": ar, \"b\": br, \"sum\": addition, \"difference\": subtraction,",
    "            \"product\": product, \"inverse_a\": inverse, \"b_div_a\": division, \"halves\": halves}"
  ]
};
  function validate(a,b,m){P.whole(a,-9999,9999);P.whole(b,-9999,9999);P.whole(m,2,997);}
  function record(mode,a,b,modulus){const t=P.recorder(codes,mode);validate(a,b,modulus);const mod=x=>((x%modulus)+modulus)%modulus,ar=mod(a),br=mod(b),addition=mod(ar+br),subtraction=mod(ar-br);let product=0,x=ar,multiplier=br,halves=0,oldR=ar,r=modulus,oldS=1,s=0;
    const emit=(line,caption,extra={})=>t.emit(line,caption,{product,x,multiplier,oldR,r,oldS,s,lanes:[P.lane('a mod m, b mod m, sum, difference',[ar,br,addition,subtraction]),P.lane('Doubling product · accumulator,current addend,remaining multiplier',[product,x,multiplier]),P.lane('Inverse search · remainders and coefficients',[oldR,r,oldS,s])],metrics:{'Multiplier halvings':halves},...extra});emit('product, x, multiplier, halves = 0, ar, br, 0','Normalize signed inputs before arithmetic; every stored residue is in0..m-1.');while(multiplier){if(multiplier&1){product=mod(product+x);emit('product = (product + x) % modulus','Odd multiplier: add the current residue.');}x=mod(x+x);multiplier=Math.floor(multiplier/2);halves++;emit('halves += 1','Double the addend and halve the multiplier; reduce immediately.');}while(r){const q=Math.floor(oldR/r);[oldR,r]=[r,oldR-q*r];[oldS,s]=[s,oldS-q*s];emit('old_s, s = s, old_s - quotient * s','Carry Euclid coefficients to test whether a has an inverse.');}const inverse=oldR===1?mod(oldS):null,division=inverse===null?null:mod(br*inverse),result={a:ar,b:br,sum:addition,difference:subtraction,product,inverse_a:inverse,b_div_a:division,halves};emit('return {"a": ar, "b": br, "sum": addition, "difference": subtraction,','An inverse exists exactly when gcd(a,m)=1; None means modular division is unavailable.',{finished:true,result,lanes:[P.lane('a, b, sum, difference, product, inverse(a), b/a',[ar,br,addition,subtraction,product,inverse,division])]});return t.steps;
  }
  const solutions=[
  {
    "slug": "add-digits",
    "title": "Add Digits",
    "difficulty": "Easy",
    "fn": "add_digits",
    "problem": "Repeatedly replace a nonnegative integer with its digit sum until one digit remains.",
    "brute": "Keep summing decimal digits until the value is below10.",
    "bruteCode": "def add_digits(num):\n    while num>=10:\n        num=sum(int(c) for c in str(num))\n    return num",
    "bruteCost": "O(D) total digit work up to a constant-factor shrinking tail, O(D) temporary decimal text, scalar output.",
    "optimal": "Decimal digit sum preserves the value modulo9; distinguish zero from positive multiples of9.",
    "optimalCode": "def add_digits(num):\n    return 0 if num==0 else 1+(num-1)%9",
    "optimalCost": "O(1) word arithmetic and auxiliary words, scalar output; large Python integer remainder has bit-length cost.",
    "hints": [
      "10 is congruent to1 modulo9.",
      "Positive multiples of9 reduce to9, not0."
    ],
    "trace": [
      [
        "38→11→2",
        "38 mod9 is2",
        "2"
      ],
      [
        "0",
        "Must remain0",
        "0"
      ]
    ],
    "edges": "Zero, a single digit and positive multiples of9.",
    "follow": "What changes in a different base?"
  },
  {
    "slug": "divisor-game",
    "title": "Divisor Game",
    "difficulty": "Easy",
    "fn": "divisor_game",
    "problem": "Starting with positive n, players subtract a proper positive divisor of the current number. A player unable to move loses; can Alice force a win?",
    "brute": "Compute winning states by trying every candidate divisor.",
    "bruteCode": "def divisor_game(n):\n    winning=[False]*(n+1)\n    for value in range(2,n+1):\n        winning[value]=any(value%d==0 and not winning[value-d] for d in range(1,value))\n    return winning[n]",
    "bruteCost": "O(N²) time, O(N) winning-state storage and scalar output.",
    "optimal": "Every even value can move to an odd value by subtracting1; an odd number has only odd divisors, leading to an even value.",
    "optimalCode": "def divisor_game(n):\n    return n%2==0",
    "optimalCost": "O(1) fixed-word time/space and scalar output; this relies on the game’s exact divisor rule.",
    "hints": [
      "Check small winning/losing states before guessing a pattern.",
      "Prove the parity pattern by induction."
    ],
    "trace": [
      [
        "n2",
        "Subtract1; opponent has1 and no move",
        "True"
      ],
      [
        "n3",
        "Only subtract1; opponent gets winning2",
        "False"
      ]
    ],
    "edges": "n1, n2 and the positive-input contract.",
    "follow": "Change the allowed subtractions; does parity still prove the answer?"
  },
  {
    "slug": "subarray-sums-divisible-by-k",
    "title": "Subarray Sums Divisible by K",
    "difficulty": "Medium",
    "fn": "divisible_subarrays",
    "problem": "Count contiguous subarrays whose integer sum is divisible by positive k.",
    "brute": "Extend every starting point with a running sum.",
    "bruteCode": "def divisible_subarrays(nums,k):\n    answer=0\n    for i in range(len(nums)):\n        total=0\n        for j in range(i,len(nums)):\n            total+=nums[j]\n            answer+=total%k==0\n    return answer",
    "bruteCost": "O(N²) time, O(1) auxiliary and scalar output.",
    "optimal": "Two prefix sums with the same normalized remainder differ by a multiple of k.",
    "optimalCode": "def divisible_subarrays(nums,k):\n    frequency={0:1};remainder=answer=0\n    for value in nums:\n        remainder=(remainder+value)%k\n        answer+=frequency.get(remainder,0)\n        frequency[remainder]=frequency.get(remainder,0)+1\n    return answer",
    "optimalCost": "O(N) expected hash time, O(min(N+1,K)) stored remainder counts and scalar output.",
    "hints": [
      "Subtract two prefix sums.",
      "Seed remainder0 once for subarrays starting at index0."
    ],
    "trace": [
      [
        "[4,5,0,-2,-3,1],k5",
        "Count equal-prefix-remainder pairs",
        "7"
      ],
      [
        "Negative values",
        "Normalize remainders consistently",
        "Same modular proof"
      ]
    ],
    "edges": "Zeros, negative numbers, k1 and empty input.",
    "follow": "Return the longest such subarray using first occurrence per remainder."
  },
  {
    "slug": "count-good-numbers",
    "title": "Count Good Numbers",
    "difficulty": "Medium",
    "fn": "good_numbers",
    "problem": "A length-n digit string needs even digits at even0-based indices and prime digits at odd indices. Count strings modulo1,000,000,007.",
    "brute": "Process all positions and multiply by5 or4 valid choices.",
    "bruteCode": "def good_numbers(n):\n    answer=1\n    for i in range(n):answer=answer*(5 if i%2==0 else 4)%1000000007\n    return answer",
    "bruteCost": "O(N) modular multiplications, O(1) auxiliary and scalar output.",
    "optimal": "Positions are independent, giving5^ceil(n/2)×4^floor(n/2); binary modular exponentiation evaluates the powers.",
    "optimalCode": "def good_numbers(n):\n    mod=1000000007\n    return pow(5,(n+1)//2,mod)*pow(4,n//2,mod)%mod",
    "optimalCost": "O(log(N+1)) modular multiplications with Python pow, O(1) fixed-modulus arithmetic state and scalar output.",
    "hints": [
      "There is no dependency between adjacent digits here.",
      "Do not build a huge ordinary power before applying modulus."
    ],
    "trace": [
      [
        "n4",
        "5 choices,4 choices,5 choices,4 choices",
        "400"
      ],
      [
        "n0 extension",
        "One empty string",
        "1"
      ]
    ],
    "edges": "Large n, leading zero is allowed in a digit string and n0 extension.",
    "follow": "Which additional digit constraint would require DP rather than independent multiplication?"
  },
  {
    "slug": "sum-of-subsequence-widths",
    "title": "Sum of Subsequence Widths",
    "difficulty": "Hard",
    "fn": "subsequence_widths",
    "problem": "For every nonempty subsequence, width=max-min. Return the total modulo1,000,000,007.",
    "brute": "Enumerate every nonempty subset of positions and compute its width.",
    "bruteCode": "def subsequence_widths(nums):\n    total=0\n    for mask in range(1,1<<len(nums)):\n        values=[x for i,x in enumerate(nums) if mask>>i&1]\n        total+=max(values)-min(values)\n    return total%1000000007",
    "bruteCost": "O(N·2^N) time, O(N) candidate work and scalar output.",
    "optimal": "After sorting, value at i is a maximum in2^i choices and a minimum in2^(N-1-i) choices.",
    "optimalCode": "def subsequence_widths(nums):\n    mod=1000000007;a=sorted(nums);n=len(a)\n    powers=[1]*n\n    for i in range(1,n):powers[i]=powers[i-1]*2%mod\n    return sum(x*(powers[i]-powers[n-1-i]) for i,x in enumerate(a))%mod",
    "optimalCost": "O(N log(N+1)) sorting time, O(N) sorted/power storage and scalar output.",
    "hints": [
      "Count each value’s contribution instead of constructing every subset.",
      "Sorting gives how many eligible positions lie before and after it."
    ],
    "trace": [
      [
        "[2,1,3]",
        "Widths0,0,0,1,1,2,2",
        "Total6"
      ],
      [
        "Contribution formula",
        "Cancel minimum and maximum terms",
        "6 mod modulus"
      ]
    ],
    "edges": "Duplicates are distinct positions, one value, empty extension and negative values if allowed.",
    "follow": "Explain why equal values do not invalidate the position-based contribution count."
  }
];
  const practice=[
  [
    "Add Digits",
    "Easy",
    "add-digits",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Divisor Game",
    "Easy",
    "divisor-game",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Power of Two",
    "Easy",
    "power-of-two",
    "Binary arithmetic prerequisite"
  ],
  [
    "Prime Number of Set Bits in Binary Representation",
    "Easy",
    "prime-number-of-set-bits-in-binary-representation",
    "Bit-count primality"
  ],
  [
    "Subarray Sums Divisible by K",
    "Medium",
    "subarray-sums-divisible-by-k",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Count Good Numbers",
    "Medium",
    "count-good-numbers",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Continuous Subarray Sum",
    "Medium",
    "continuous-subarray-sum",
    "Prefix remainder equality"
  ],
  [
    "Make Sum Divisible by P",
    "Medium",
    "make-sum-divisible-by-p",
    "Remainder difference lookup"
  ],
  [
    "Sum of Subsequence Widths",
    "Hard",
    "sum-of-subsequence-widths",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Count Array Pairs Divisible by K",
    "Hard",
    "count-array-pairs-divisible-by-k",
    "GCD classes modulo divisibility"
  ]
];
  const quiz=[
  {
    "question": "When does a modular inverse exist?",
    "options": [
      "gcd(a,m)=1",
      "a is merely nonzero",
      "m must exceed a"
    ],
    "correct": 0,
    "why": "Coprimality is the exact condition."
  },
  {
    "question": "What does b/a mean here?",
    "options": [
      "Ordinary floating division",
      "b×inverse(a) modulo m",
      "b-a"
    ],
    "correct": 1,
    "why": "Division is multiplication by an existing modular inverse."
  },
  {
    "question": "What does None represent?",
    "options": [
      "Residue0",
      "A negative remainder",
      "No inverse under this contract"
    ],
    "correct": 2,
    "why": "Unavailable division is a separate result kind."
  },
  {
    "question": "Why normalize negatives?",
    "options": [
      "To use a consistent residue representative",
      "To change the equivalence class",
      "To make every divisor invertible"
    ],
    "correct": 0,
    "why": "Residues0..m-1 avoid language-specific negative-remainder differences."
  },
  {
    "question": "How many doubling iterations are needed?",
    "options": [
      "One per unit of the multiplier",
      "Logarithmically many in the multiplier",
      "Always exactly m"
    ],
    "correct": 1,
    "why": "The multiplier halves each iteration."
  }
];
  const modes={
  "residues": {
    "label": "Residues, doubling product and inverse",
    "fields": [
      "a",
      "b",
      "modulus"
    ]
  }
};
  const samples=[
  {
    "label": "Negative residue with an inverse",
    "mode": "residues",
    "values": {
      "a": "-3",
      "b": "10",
      "modulus": "11"
    }
  },
  {
    "label": "Non-coprime divisor",
    "mode": "residues",
    "values": {
      "a": "6",
      "b": "4",
      "modulus": "8"
    }
  },
  {
    "label": "Zero multiplier",
    "mode": "residues",
    "values": {
      "a": "5",
      "b": "0",
      "modulus": "13"
    }
  }
];
  window.ModularLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"math-modular",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('a',t=>K.integer(t,-9999,9999)),read('b',t=>K.integer(t,-9999,9999)),read('modulus',t=>K.integer(t,2,997)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
