/* Math: fast power: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "binary": [
    "def modular_power(base, exponent, modulus):",
    "    # exponent>=0, modulus>=1;0^0 follows pow's empty-product convention.",
    "    value, power, remaining = 1 % modulus, base % modulus, exponent",
    "    multiplications, squarings = 0, 0",
    "    while remaining:",
    "        if remaining & 1:",
    "            value = value * power % modulus",
    "            multiplications += 1",
    "        remaining //= 2",
    "        if remaining:",
    "            power = power * power % modulus",
    "            squarings += 1",
    "    return {\"value\": value, \"multiplications\": multiplications, \"squarings\": squarings}"
  ]
};
  function validate(a,e,m){P.whole(a,-9999,9999);P.whole(e,0,100000);P.whole(m,1,997);}
  function record(mode,base,exponent,modulus){const t=P.recorder(codes,mode);validate(base,exponent,modulus);let value=1%modulus,power=((base%modulus)+modulus)%modulus,remaining=exponent,multiplications=0,squarings=0;
    const emit=(line,caption,extra={})=>t.emit(line,caption,{value,power,remaining,lanes:[P.lane('Result accumulator, current base power, remaining exponent',[value,power,remaining]),P.lane('Remaining exponent bits (MSB left)',[...remaining.toString(2)])],variables:`Invariant: result × power^remaining ≡ original base^${exponent} (mod ${modulus})`,metrics:{'Result multiplications':multiplications,'Base squarings':squarings},...extra});emit('multiplications, squarings = 0, 0','Initialize the empty product and the first base power.');while(remaining){if(remaining&1){value=value*power%modulus;multiplications++;emit('value = value * power % modulus','The low exponent bit is1: include this base power.');}remaining=Math.floor(remaining/2);emit('remaining //= 2','Drop the processed exponent bit.');if(remaining){power=power*power%modulus;squarings++;emit('power = power * power % modulus','Square the base power for the next binary position.');}}const result={value,multiplications,squarings};emit('return {"value": value, "multiplications": multiplications, "squarings": squarings}','Return the modular power; exponent0 uses the empty-product convention.',{finished:true,result});return t.steps;
  }
  const solutions=[
  {
    "title": "Power of Two",
    "difficulty": "Easy",
    "slug": "power-of-two",
    "problem": "Given an integer n, return whether n is a positive power of two. The number 1 is 2 to the power 0.",
    "hints": [
      "Repeated division must end exactly at 1.",
      "A positive power of two has exactly one set bit in binary."
    ],
    "brute": "Repeatedly divide by two through recursive calls. Reject nonpositive or odd values before continuing.",
    "bruteCode": "def is_power_of_two(n):\n    if n <= 0:\n        return False\n    if n == 1:\n        return True\n    if n % 2:\n        return False\n    return is_power_of_two(n // 2)",
    "bruteCost": "O(log n) worst-case time and stack space for positive n; O(1) for n <= 0. Every successful division halves n.",
    "optimal": "For bounded machine-sized integers, clear the lowest set bit with n & (n - 1). A power of two leaves zero; & means bitwise AND.",
    "optimalCode": "def is_power_of_two(n):\n    return n > 0 and (n & (n - 1)) == 0",
    "optimalCost": "O(1) time and auxiliary space for fixed-width integers. Python arbitrary-size integer work depends on bit length; the bit expression is O(b) time and O(b) temporary storage for b-bit integers.",
    "trace": [
      [
        "n = 8",
        "8 → 4 → 2 → 1",
        "True"
      ],
      [
        "n = 6",
        "6 → 3; odd and not 1",
        "False"
      ],
      [
        "Binary check for 8",
        "1000 AND 0111 = 0000",
        "True"
      ]
    ],
    "edges": "Zero and negatives return False; 1 returns True. The recursive method can hit Python’s recursion limit on extremely large powers.",
    "follow": "Can you explain why there is only one set bit, without memorizing the expression?",
    "fn": "is_power_of_two"
  },
  {
    "slug": "power-of-four",
    "title": "Power of Four",
    "difficulty": "Easy",
    "fn": "power_of_four",
    "problem": "Decide whether an integer is an exact nonnegative power of4.",
    "brute": "Repeatedly divide a positive value by4.",
    "bruteCode": "def power_of_four(n):\n    if n<1:return False\n    while n%4==0:n//=4\n    return n==1",
    "bruteCost": "O(log₄ N) divisions, O(1) integer objects and scalar output.",
    "optimal": "There must be exactly one set bit, at an even zero-based bit position.",
    "optimalCode": "def power_of_four(n):\n    return n>0 and n&(n-1)==0 and (n.bit_length()-1)%2==0",
    "optimalCost": "O(1) fixed-word operations; Python big-integer work depends on bit length. O(1) auxiliary objects and scalar output.",
    "hints": [
      "First identify a power of2.",
      "Powers of4 occupy bit positions0,2,4,…"
    ],
    "trace": [
      [
        "16=10000",
        "One bit at position4",
        "True"
      ],
      [
        "8=1000",
        "Position3 is odd",
        "False"
      ]
    ],
    "edges": "n1, zero, negatives and large exact powers.",
    "follow": "Generalize the bit-position argument to powers of8."
  },
  {
    "title": "Pow(x, n)",
    "difficulty": "Medium",
    "slug": "powx-n",
    "problem": "Compute x raised to integer n. Assume x is nonzero when n is negative; use floating-point arithmetic for these examples.",
    "hints": [
      "x⁸ = (x⁴)².",
      "Compute the half power once, then reuse it."
    ],
    "brute": "Multiply once for every unit of the exponent. Convert a negative exponent using a reciprocal first.",
    "bruteCode": "def power(x, n):\n    if n < 0:\n        x, n = 1 / x, -n\n    answer = 1.0\n    for _ in range(n):\n        answer *= x\n    return answer",
    "bruteCost": "O(|n| + 1) time and O(1) auxiliary space under fixed-cost arithmetic.",
    "optimal": "Exponentiation by squaring halves the exponent. An odd exponent needs one extra multiplication by x.",
    "optimalCode": "def power(x, n):\n    if n < 0:\n        return power(1 / x, -n)\n    if n == 0:\n        return 1.0\n    half = power(x, n // 2)  # Compute only once.\n    if n % 2 == 0:\n        return half * half\n    return half * half * x",
    "optimalCost": "O(log(|n| + 1) + 1) time and auxiliary stack space; one smaller recursive call per frame. Floating-point rounding and overflow remain possible.",
    "trace": [
      [
        "power(2,5)",
        "wait for power(2,2)",
        "5 is odd"
      ],
      [
        "power(2,2)",
        "wait for power(2,1), then power(2,0)",
        "base returns 1"
      ],
      [
        "unwind",
        "1 → 2 → 4 → 32",
        "32"
      ]
    ],
    "edges": "n = 0 returns 1, including the conventional programming result for 0⁰ here. Zero with negative n is excluded and raises ZeroDivisionError.",
    "follow": "What happens if you call power(x, n//2) twice instead of storing half? The recurrence becomes T(n) = 2T(n/2) + O(1), giving O(n) work for positive n.",
    "fn": "power"
  },
  {
    "slug": "super-pow",
    "title": "Super Pow",
    "difficulty": "Medium",
    "fn": "super_power",
    "problem": "Return a^b modulo1337 when b is supplied as decimal digits, avoiding construction of a huge exponent.",
    "brute": "Construct the exponent and multiply a by itself that many times.",
    "bruteCode": "def super_power(a,digits):\n    exponent=0\n    for digit in digits:exponent=10*exponent+digit\n    result=1\n    for _ in range(exponent):result=result*a%1337\n    return result",
    "bruteCost": "O(E) modular multiplications where E is the numeric exponent, plus digit parsing; O(1) growing exponent object and scalar output.",
    "optimal": "Appending digit d transforms exponent e into10e+d, so update result^10×a^d modulo1337.",
    "optimalCode": "def super_power(a,digits):\n    result=1\n    for digit in digits:result=pow(result,10,1337)*pow(a,digit,1337)%1337\n    return result",
    "optimalCost": "O(L) fixed-modulus work for L decimal digits; exponents10 and0..9 have bounded binary-power costs. O(1) auxiliary and scalar output.",
    "hints": [
      "Process the exponent in decimal, one digit at a time.",
      "a^(10e+d)=(a^e)^10×a^d."
    ],
    "trace": [
      [
        "a2,digits[1,0]",
        "Exponent10",
        "1024"
      ],
      [
        "digits[0]",
        "Empty product",
        "1"
      ]
    ],
    "edges": "Zero exponent, a divisible by1337 and leading zero digits.",
    "follow": "Why does reducing the exponent modulo1337 have no general justification?"
  },
  {
    "slug": "count-vowels-permutation",
    "title": "Count Vowels Permutation",
    "difficulty": "Hard",
    "fn": "vowel_permutations",
    "problem": "Count length-n vowel strings obeying the official next-vowel rules, modulo1,000,000,007.",
    "brute": "Advance a five-state DP one character position at a time.",
    "bruteCode": "MOD=1000000007\nEDGES=((1,),(0,2),(0,1,3,4),(2,4),(0,))\n\ndef vowel_permutations(n):\n    if n==0:return 1\n    counts=[1]*5\n    for _ in range(n-1):\n        following=[0]*5\n        for source,destinations in enumerate(EDGES):\n            for target in destinations:following[target]=(following[target]+counts[source])%MOD\n        counts=following\n    return sum(counts)%MOD",
    "bruteCost": "O(N) fixed-five-state time, O(1) auxiliary and scalar output.",
    "optimal": "The same linear transition repeats, so raise its5×5 matrix to n-1 by squaring.",
    "optimalCode": "MOD=1000000007\nEDGES=((1,),(0,2),(0,1,3,4),(2,4),(0,))\n\ndef vowel_permutations(n):\n    if n==0:return 1\n    def multiply(a,b):\n        return [[sum(a[i][k]*b[k][j] for k in range(5))%MOD for j in range(5)] for i in range(5)]\n    matrix=[[0]*5 for _ in range(5)]\n    for source,destinations in enumerate(EDGES):\n        for target in destinations:matrix[target][source]=1\n    answer=[[int(i==j) for j in range(5)] for i in range(5)]\n    exponent=n-1\n    while exponent:\n        if exponent&1:answer=multiply(answer,matrix)\n        matrix=multiply(matrix,matrix);exponent//=2\n    return sum(sum(row) for row in answer)%MOD",
    "optimalCost": "O(5³ log(N+1)) time, O(5²) peak matrix storage and scalar output; dimension is fixed.",
    "hints": [
      "A state vector records counts ending in each vowel.",
      "Repeated identical transitions compose by matrix multiplication."
    ],
    "trace": [
      [
        "n1",
        "Any of five vowels",
        "5"
      ],
      [
        "n2",
        "Count all allowed outgoing edges",
        "10"
      ]
    ],
    "edges": "n1, n0 extension and matrix orientation; rows are destinations and columns sources.",
    "follow": "Use the same method for arbitrary finite-state transitions."
  }
];
  const practice=[
  [
    "Power of Two",
    "Easy",
    "power-of-two",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Power of Four",
    "Easy",
    "power-of-four",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Add Digits",
    "Easy",
    "add-digits",
    "Modular residue prerequisite"
  ],
  [
    "Climbing Stairs",
    "Easy",
    "climbing-stairs",
    "Repeated linear transition"
  ],
  [
    "Pow(x, n)",
    "Medium",
    "powx-n",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Super Pow",
    "Medium",
    "super-pow",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Count Good Numbers",
    "Medium",
    "count-good-numbers",
    "Independent-position powers"
  ],
  [
    "Count Collisions of Monkeys on a Polygon",
    "Medium",
    "count-collisions-of-monkeys-on-a-polygon",
    "Modular power subtraction"
  ],
  [
    "Knight Dialer",
    "Medium",
    "knight-dialer",
    "Finite-state matrix extension"
  ],
  [
    "Count Vowels Permutation",
    "Hard",
    "count-vowels-permutation",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Which exponent bits multiply the result?",
    "options": [
      "The1 bits",
      "The0 bits",
      "Only the highest bit"
    ],
    "correct": 0,
    "why": "A1 selects that binary base power."
  },
  {
    "question": "What happens to the current power between bit positions?",
    "options": [
      "It is incremented by1",
      "It is squared",
      "It becomes the exponent"
    ],
    "correct": 1,
    "why": "The next binary position represents twice the exponent contribution."
  },
  {
    "question": "What is a^0 mod m?",
    "options": [
      "a mod m",
      "Always0",
      "1 mod m"
    ],
    "correct": 2,
    "why": "Exponent zero is the empty product under this contract."
  },
  {
    "question": "Why is exponent time logarithmic?",
    "options": [
      "Remaining exponent halves",
      "The base always becomes zero",
      "Modulus shrinks"
    ],
    "correct": 0,
    "why": "Each iteration removes one binary position."
  },
  {
    "question": "Are negative exponents accepted here?",
    "options": [
      "Yes with the same loop unchanged",
      "No; they require a separate inverse contract",
      "Only for negative bases"
    ],
    "correct": 1,
    "why": "An inverse must exist before modular negative powers are defined."
  }
];
  const modes={
  "binary": {
    "label": "Binary modular exponentiation",
    "fields": [
      "base",
      "exponent",
      "modulus"
    ]
  }
};
  const samples=[
  {
    "label": "Bits of exponent13",
    "mode": "binary",
    "values": {
      "base": "3",
      "exponent": "13",
      "modulus": "17"
    }
  },
  {
    "label": "Zero exponent",
    "mode": "binary",
    "values": {
      "base": "0",
      "exponent": "0",
      "modulus": "7"
    }
  },
  {
    "label": "Modulus one",
    "mode": "binary",
    "values": {
      "base": "-5",
      "exponent": "5",
      "modulus": "1"
    }
  },
  {
    "label": "Negative base",
    "mode": "binary",
    "values": {
      "base": "-2",
      "exponent": "7",
      "modulus": "13"
    }
  }
];
  window.FastPowerLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"math-fast-power",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('base',t=>K.integer(t,-9999,9999)),read('exponent',t=>K.integer(t,0,100000)),read('modulus',t=>K.integer(t,1,997)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
