/* DP: digits: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "digit-sum": [
    "def count_digit_sum(bound, target):",
    "    # Count integers0..bound inclusive; leading zeros pad, not duplicate, a number.",
    "    digits = [int(c) for c in str(bound)]",
    "    memo, states, transitions = {}, 0, 0",
    "    def visit(pos, tight, total):",
    "        nonlocal states, transitions",
    "        if total > target:",
    "            return 0  # All future digits are nonnegative.",
    "        if pos == len(digits):",
    "            return int(total == target)",
    "        key = (pos, tight, total)",
    "        if key in memo:",
    "            return memo[key]",
    "        states += 1",
    "        limit = digits[pos] if tight else 9",
    "        count = 0",
    "        for digit in range(limit + 1):",
    "            transitions += 1",
    "            next_tight = tight and digit == limit",
    "            count += visit(pos + 1, next_tight, total + digit)",
    "        memo[key] = count",
    "        return count",
    "    answer = visit(0, True, 0)",
    "    return {\"count\": answer, \"states\": states, \"transitions\": transitions}"
  ]
};
  function validate(n,s){P.whole(n,0,999);P.whole(s,0,27);}
  function record(mode,bound,target){const t=P.recorder(codes,mode);validate(bound,target);const digits=String(bound).split('').map(Number),memo=new Map(),frames=[];let states=0,transitions=0;
    const emit=(line,caption,extra={})=>t.emit(line,caption,{frames,memo:[...memo],lanes:[P.lane('Bound digits',digits),P.lane('Active states · position,tight,sum',frames.map(x=>x.join(','))),P.lane('Recent memo entries · last12',[...memo].slice(-12).map(([key,count])=>`${key}: ${count}`))],metrics:{'New memo states':states,'Digit transitions':transitions},...extra});
    function visit(pos,tight,total){frames.push([pos,tight,total]);if(total>target){emit('return 0  # All future digits are nonnegative.','Prune: this prefix sum is already too large.');frames.pop();return 0;}if(pos===digits.length){const answer=Number(total===target);emit('return int(total == target)',`Complete padded number: ${answer?'count it':'wrong digit sum'}.`);frames.pop();return answer;}const key=[pos,tight,total].join(',');if(memo.has(key)){emit('return memo[key]','Reuse this previously solved position/tight/sum state.');frames.pop();return memo.get(key);}states++;const limit=tight?digits[pos]:9;let count=0;emit('limit = digits[pos] if tight else 9',`This state may choose digits0..${limit}; leading zeros are padding.`);for(let digit=0;digit<=limit;digit++){transitions++;const next=tight&&digit===limit;count+=visit(pos+1,next,total+digit);}memo.set(key,count);emit('memo[key] = count',`Memoize ${count} completions for this state.`);frames.pop();return count;}
    const answer=visit(0,true,0),result={count:answer,states,transitions};emit('return {"count": answer, "states": states, "transitions": transitions}','Every integer0..bound has one padded representation; zero is included when target sum is0.',{finished:true,result,lanes:[P.lane('Count',[answer])]});return t.steps;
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
    "slug": "count-integers-with-even-digit-sum",
    "title": "Count Integers With Even Digit Sum",
    "difficulty": "Easy",
    "fn": "even_digit_sum",
    "problem": "Count positive integers≤num whose decimal digit sum is even.",
    "brute": "Inspect each number and add its decimal digits.",
    "bruteCode": "def even_digit_sum(num):\n    return sum(sum(int(c) for c in str(value))%2==0 for value in range(1,num+1))",
    "bruteCost": "O(N log(N+1)) digit work, O(log N) temporary text and scalar output.",
    "optimal": "Numbers form blocks of ten, each with five even digit sums. Count the final partial block by the prefix sum parity.",
    "optimalCode": "def even_digit_sum(num):\n    tens,tail=divmod(num,10)\n    parity=sum(int(c) for c in str(tens))%2\n    partial=(tail+2)//2 if parity==0 else (tail+1)//2\n    return tens*5+partial-1",
    "optimalCost": "O(log N) digit work for the prefix, O(log N) temporary text and scalar output; subtract the included zero.",
    "hints": [
      "A complete ten-number block contributes exactly five.",
      "The final digit must have the same parity as the prefix sum."
    ],
    "trace": [
      [
        "num30",
        "Complete blocks0..29 plus30",
        "14 positive qualifying numbers"
      ],
      [
        "num0",
        "The padded zero was counted then removed",
        "0"
      ]
    ],
    "edges": "num0 extension and boundaries ending9 or0.",
    "follow": "Generalize from parity to a target digit sum using digit DP."
  },
  {
    "slug": "count-numbers-with-unique-digits",
    "title": "Count Numbers With Unique Digits",
    "difficulty": "Medium",
    "fn": "unique_digit_numbers",
    "problem": "Count integers0≤x<10^n whose decimal digits are all distinct.",
    "brute": "Enumerate the range and test decimal digit uniqueness.",
    "bruteCode": "def unique_digit_numbers(n):\n    return sum(len(set(str(x)))==len(str(x)) for x in range(10**n))",
    "bruteCost": "O(n·10^n) digit work upper bound, O(n) temporary digit work and scalar output.",
    "optimal": "Count lengths: one-digit numbers give10, then the first digit has9 choices and later positions use remaining digits.",
    "optimalCode": "def unique_digit_numbers(n):\n    if n==0:return 1\n    answer,ways,available=10,9,9\n    for length in range(2,min(n,10)+1):\n        ways*=available\n        answer+=ways\n        available-=1\n    return answer",
    "optimalCost": "O(min(N,10)) fixed-size arithmetic steps, O(1) auxiliary and scalar output.",
    "hints": [
      "Leading zero cannot start a multi-digit number.",
      "After the first nonzero digit, zero is one of the unused choices."
    ],
    "trace": [
      [
        "n2",
        "One digit10 plus two digits9×9",
        "91"
      ],
      [
        "n0",
        "Range contains only0",
        "1"
      ]
    ],
    "edges": "Zero digits, zero itself and no possible unique decimal number longer than10 digits.",
    "follow": "Replace the power-of-ten limit with an arbitrary bound and use tight/started states."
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
    "slug": "numbers-with-repeated-digits",
    "title": "Numbers With Repeated Digits",
    "difficulty": "Hard",
    "fn": "repeated_digit_numbers",
    "problem": "Count positive integers≤n having at least one repeated decimal digit.",
    "brute": "Enumerate every positive integer and compare its digit count with its distinct-digit count.",
    "bruteCode": "def repeated_digit_numbers(n):\n    return sum(len(set(str(x)))<len(str(x)) for x in range(1,n+1))",
    "bruteCost": "O(N log(N+1)) digit work, O(log N) temporary digit storage and scalar output.",
    "optimal": "Count positive numbers with all unique digits using position/tight/used-mask/started DP, then subtract from n.",
    "optimalCode": "from functools import lru_cache\n\ndef repeated_digit_numbers(n):\n    digits=list(map(int,str(n)))\n    @lru_cache(None)\n    def visit(pos,tight,mask,started):\n        if pos==len(digits):return int(started)\n        limit=digits[pos] if tight else 9\n        total=0\n        for digit in range(limit+1):\n            following=tight and digit==limit\n            if not started and digit==0:total+=visit(pos+1,following,mask,False)\n            elif not mask&(1<<digit):total+=visit(pos+1,following,mask|(1<<digit),True)\n        return total\n    return n-visit(0,True,0,False)",
    "optimalCost": "O(D·2^10·10) time upper bound and O(D·2^10) memo/stack state, scalar output; D is decimal digit count.",
    "hints": [
      "Complement: total positive numbers minus all-unique positive numbers.",
      "Padding zeros before the first real digit must not occupy the zero bit."
    ],
    "trace": [
      [
        "n20",
        "Only11 has a repeated digit",
        "1"
      ],
      [
        "n100",
        "11,22,…,99 and100",
        "10"
      ]
    ],
    "edges": "Zero extension, internal zero, leading padding and powers-of-ten boundaries.",
    "follow": "Count a specific repeated-digit property directly instead of by complement."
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
    "Count Integers With Even Digit Sum",
    "Easy",
    "count-integers-with-even-digit-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Number of 1 Bits",
    "Easy",
    "number-of-1-bits",
    "Digit-state prerequisite"
  ],
  [
    "Counting Bits",
    "Easy",
    "counting-bits",
    "Prefix bit recurrence"
  ],
  [
    "Count Numbers With Unique Digits",
    "Medium",
    "count-numbers-with-unique-digits",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Count Good Numbers",
    "Medium",
    "count-good-numbers",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Numbers With Repeated Digits",
    "Hard",
    "numbers-with-repeated-digits",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Non-negative Integers Without Consecutive Ones",
    "Hard",
    "non-negative-integers-without-consecutive-ones",
    "Binary digit DP"
  ],
  [
    "Count Special Integers",
    "Hard",
    "count-special-integers",
    "Tight and used-digit mask"
  ],
  [
    "Count Stepping Numbers in Range",
    "Hard",
    "count-stepping-numbers-in-range",
    "Previous digit plus tight state"
  ]
];
  const quiz=[
  {
    "question": "What does tight mean?",
    "options": [
      "Chosen prefix equals the bound prefix",
      "Digit sum equals target",
      "The memo is full"
    ],
    "correct": 0,
    "why": "Only an equal prefix must obey the next bound digit."
  },
  {
    "question": "Can a free prefix become tight again?",
    "options": [
      "Yes after a9",
      "No",
      "Only at the last position"
    ],
    "correct": 1,
    "why": "A prior smaller digit already made the whole number smaller."
  },
  {
    "question": "How many representations does005 give integer5?",
    "options": [
      "Three",
      "Zero",
      "One"
    ],
    "correct": 2,
    "why": "Fixed-width padding is unique and does not create another integer."
  },
  {
    "question": "When is0 counted here?",
    "options": [
      "Exactly when target sum is0",
      "Never",
      "For every target"
    ],
    "correct": 0,
    "why": "The inclusive0..bound contract includes the zero number."
  },
  {
    "question": "Why prune total>target?",
    "options": [
      "All future digits are negative",
      "Remaining digits cannot reduce the sum",
      "It is always an invalid bound"
    ],
    "correct": 1,
    "why": "All decimal digits are nonnegative."
  }
];
  const modes={
  "digit-sum": {
    "label": "Count bounded numbers by digit sum",
    "fields": [
      "bound",
      "target"
    ]
  }
};
  const samples=[
  {
    "label": "Tight and free prefixes",
    "mode": "digit-sum",
    "values": {
      "bound": "250",
      "target": "5"
    }
  },
  {
    "label": "Zero counts once",
    "mode": "digit-sum",
    "values": {
      "bound": "0",
      "target": "0"
    }
  },
  {
    "label": "Impossible sum",
    "mode": "digit-sum",
    "values": {
      "bound": "99",
      "target": "27"
    }
  },
  {
    "label": "Padded small numbers",
    "mode": "digit-sum",
    "values": {
      "bound": "105",
      "target": "1"
    }
  }
];
  window.DigitDPLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-digit",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){return record(mode,read('bound',t=>K.integer(t,0,999)),read('target',t=>K.integer(t,0,27)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
