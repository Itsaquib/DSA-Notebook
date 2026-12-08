/* String matching: Z-algorithm: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "prefix-box": [
    "def z_search(text, pattern):",
    "    # None is a typed separator that cannot equal a character, even if text has '$'.",
    "    if not pattern:",
    "        return {\"matches\": list(range(len(text) + 1)), \"z\": [], \"comparisons\": 0}",
    "    tokens = list(pattern) + [None] + list(text)",
    "    z, left, right, comparisons = [0] * len(tokens), 0, 0, 0",
    "    for i in range(1, len(tokens)):",
    "        if i < right:",
    "            z[i] = min(right - i, z[i - left])",
    "        while i + z[i] < len(tokens):",
    "            comparisons += 1",
    "            if tokens[z[i]] != tokens[i + z[i]]:",
    "                break",
    "            z[i] += 1",
    "        if i + z[i] > right:",
    "            left, right = i, i + z[i]",
    "    m = len(pattern)",
    "    matches = [i - m - 1 for i in range(m + 1, len(tokens)) if z[i] >= m]",
    "    return {\"matches\": matches, \"z\": z, \"comparisons\": comparisons}"
  ]
};
  function validate(a,b){P.text(a,24);P.text(b,10);}
  function record(mode,text,pattern){const t=P.recorder(codes,mode);validate(text,pattern);const a=[...text],p=[...pattern];if(!p.length){t.emit('return {"matches": list(range(len(text) + 1)), "z": [], "comparisons": 0}','Empty pattern matches every text boundary.',{finished:true,result:{matches:Array.from({length:a.length+1},(_,i)=>i),z:[],comparisons:0},lanes:[P.lane('All match starts',Array.from({length:a.length+1},(_,i)=>i))]});return t.steps;}const tokens=p.concat(null,a),z=Array(tokens.length).fill(0);let left=0,right=0,comparisons=0;
    const emit=(line,caption,i=null,changed=false,extra={})=>t.emit(line,caption,{z,left,right,lanes:[P.lane('Pattern + typed None separator + text',tokens.map(x=>x===null?'⟂':x),i===null?[]:[i],[],Array.from({length:right-left},(_,j)=>left+j)),P.lane('Z lengths',z,i!==null&&!changed?[i]:[],i!==null&&changed?[i]:[])],variables:`Reusable prefix box [left,right)=[${left},${right}); Z[0]=0 by convention`,metrics:{'Token comparisons':comparisons},...extra});emit('z, left, right, comparisons = [0] * len(tokens), 0, 0, 0','The typed separator cannot match any text character, including a literal dollar sign.');for(let i=1;i<tokens.length;i++){if(i<right){z[i]=Math.min(right-i,z[i-left]);emit('z[i] = min(right - i, z[i - left])','Reuse a prefix-box value, clipped at the box boundary.',i,true);}while(i+z[i]<tokens.length){comparisons++;emit('comparisons += 1','Compare only beyond the information already known.',i);if(tokens[z[i]]!==tokens[i+z[i]])break;z[i]++;emit('z[i] += 1','Extend the prefix match at this position.',i,true);}if(i+z[i]>right){left=i;right=i+z[i];emit('left, right = i, i + z[i]','Move the rightmost reusable prefix box forward.',i);}}
    const matches=[];for(let i=p.length+1;i<tokens.length;i++)if(z[i]>=p.length)matches.push(i-p.length-1);emit('return {"matches": matches, "z": z, "comparisons": comparisons}','Positions after the separator with Z≥pattern length are exact, overlapping matches.',null,false,{finished:true,result:{matches,z,comparisons},lanes:[P.lane('All Z values',z),P.lane('Text match starts',matches)]});return t.steps;
  }
  const solutions=[
  {
    "slug": "find-the-index-of-the-first-occurrence-in-a-string",
    "title": "Find the Index of the First Occurrence in a String",
    "difficulty": "Easy",
    "fn": "first_match",
    "problem": "Return the first substring start matching needle, or-1; empty needle returns0.",
    "brute": "Try every possible start and compare characters.",
    "bruteCode": "def first_match(text,pattern):\n    for start in range(len(text)-len(pattern)+1):\n        if all(text[start+j]==char for j,char in enumerate(pattern)):return start\n    return -1",
    "bruteCost": "O((N+1)(M+1)) time upper bound, O(1) auxiliary and scalar output.",
    "optimal": "A typed-separator Z search supplies exact starts, including overlaps; choose the first one.",
    "optimalCode": "def z_search(text, pattern):\n    # None is a typed separator that cannot equal a character, even if text has '$'.\n    if not pattern:\n        return {\"matches\": list(range(len(text) + 1)), \"z\": [], \"comparisons\": 0}\n    tokens = list(pattern) + [None] + list(text)\n    z, left, right, comparisons = [0] * len(tokens), 0, 0, 0\n    for i in range(1, len(tokens)):\n        if i < right:\n            z[i] = min(right - i, z[i - left])\n        while i + z[i] < len(tokens):\n            comparisons += 1\n            if tokens[z[i]] != tokens[i + z[i]]:\n                break\n            z[i] += 1\n        if i + z[i] > right:\n            left, right = i, i + z[i]\n    m = len(pattern)\n    matches = [i - m - 1 for i in range(m + 1, len(tokens)) if z[i] >= m]\n    return {\"matches\": matches, \"z\": z, \"comparisons\": comparisons}\n\ndef first_match(text,pattern):\n    positions=z_search(text,pattern)[\"matches\"]\n    return positions[0] if positions else -1",
    "optimalCost": "O(N+M) time and O(N+M) Z/token/all-match storage, scalar wrapper output.",
    "hints": [
      "A mismatch may preserve a shorter matched prefix.",
      "The text pointer never needs to move backward."
    ],
    "trace": [
      [
        "\"sadbutsad\",\"sad\"",
        "First full match ends at2",
        "0"
      ],
      [
        "Pattern longer than text",
        "No full match can fit",
        "-1"
      ]
    ],
    "edges": "Empty pattern/text, overlapping candidates and Unicode code points.",
    "follow": "Return all matches and preserve the matching suffix after each success."
  },
  {
    "slug": "repeated-substring-pattern",
    "title": "Repeated Substring Pattern",
    "difficulty": "Easy",
    "fn": "repeated_pattern",
    "problem": "Is a nonempty string made by repeating a shorter substring at least twice?",
    "brute": "Try every possible proper period length.",
    "bruteCode": "def repeated_pattern(s):\n    return any(len(s)%size==0 and s[:size]*(len(s)//size)==s for size in range(1,len(s)))",
    "bruteCost": "O(N²) time upper bound, O(N) repeated-string storage and scalar output.",
    "optimal": "A period p tiles the string exactly when p divides N and Z[p]=N-p. Compute all Z values once.",
    "optimalCode": "def z_values(tokens):\n    z=[0]*len(tokens);left=right=0\n    for i in range(1,len(tokens)):\n        if i<right:z[i]=min(right-i,z[i-left])\n        while i+z[i]<len(tokens) and tokens[z[i]]==tokens[i+z[i]]:z[i]+=1\n        if i+z[i]>right:left,right=i,i+z[i]\n    return z\n\ndef repeated_pattern(s):\n    z=z_values(s)\n    return any(len(s)%p==0 and z[p]==len(s)-p for p in range(1,len(s)))",
    "optimalCost": "O(N) time, O(N) Z work and scalar output.",
    "hints": [
      "A proper prefix also matching the suffix signals a possible period.",
      "A possible period must tile the whole length exactly."
    ],
    "trace": [
      [
        "\"abab\"",
        "Border\"ab\", period2",
        "True"
      ],
      [
        "\"ababa\"",
        "Suggested period2 does not divide5",
        "False"
      ]
    ],
    "edges": "One character, all same characters and empty extension returningFalse.",
    "follow": "Explain the equivalent doubled-string search trick and its allocation costs."
  },
  {
    "slug": "find-beautiful-indices-in-the-given-array-i",
    "title": "Find Beautiful Indices in the Given Array I",
    "difficulty": "Medium",
    "fn": "beautiful_indices",
    "problem": "Return starts i where substring a occurs and some substring b starts within distance k of i.",
    "brute": "Find both occurrence lists by direct windows, then try every pair.",
    "bruteCode": "def beautiful_indices(s,a,b,k):\n    first=[i for i in range(len(s)-len(a)+1) if s[i:i+len(a)]==a]\n    second=[i for i in range(len(s)-len(b)+1) if s[i:i+len(b)]==b]\n    return [i for i in first if any(abs(i-j)<=k for j in second)]",
    "bruteCost": "O(N(A+B)+N²) time upper bound, O(N+A+B) peak window/list work and O(N) output.",
    "optimal": "Z-search supplies both exact occurrence lists; binary-search the second list for the first position≥i-k.",
    "optimalCode": "from bisect import bisect_left\n\ndef z_search(text, pattern):\n    # None is a typed separator that cannot equal a character, even if text has '$'.\n    if not pattern:\n        return {\"matches\": list(range(len(text) + 1)), \"z\": [], \"comparisons\": 0}\n    tokens = list(pattern) + [None] + list(text)\n    z, left, right, comparisons = [0] * len(tokens), 0, 0, 0\n    for i in range(1, len(tokens)):\n        if i < right:\n            z[i] = min(right - i, z[i - left])\n        while i + z[i] < len(tokens):\n            comparisons += 1\n            if tokens[z[i]] != tokens[i + z[i]]:\n                break\n            z[i] += 1\n        if i + z[i] > right:\n            left, right = i, i + z[i]\n    m = len(pattern)\n    matches = [i - m - 1 for i in range(m + 1, len(tokens)) if z[i] >= m]\n    return {\"matches\": matches, \"z\": z, \"comparisons\": comparisons}\n\ndef beautiful_indices(s,a,b,k):\n    first=z_search(s,a)[\"matches\"];second=z_search(s,b)[\"matches\"];out=[]\n    for i in first:\n        j=bisect_left(second,i-k)\n        if j<len(second) and second[j]<=i+k:out.append(i)\n    return out",
    "optimalCost": "O(N+A+B+U log(V+1)) time for occurrence counts U,V, O(N+A+B) peak Z/list work and O(U) output.",
    "hints": [
      "First separate exact pattern matching from the distance condition.",
      "Sorted starts turn “some b nearby” into one lower-bound query."
    ],
    "trace": [
      [
        "s\"ababab\",a\"ab\",b\"ba\",k1",
        "Starts a0,2,4; b1,3",
        "All a starts qualify"
      ],
      [
        "k0",
        "Both starts must be exactly equal",
        "Check intersection"
      ]
    ],
    "edges": "Overlaps, empty result, large k and official nonempty patterns.",
    "follow": "Use a two-pointer sweep instead of binary searching each start."
  },
  {
    "slug": "number-of-subarrays-that-match-a-pattern-i",
    "title": "Number of Subarrays That Match a Pattern I",
    "difficulty": "Medium",
    "fn": "matching_subarrays",
    "problem": "A pattern of-1,0,1 describes whether each next array value falls, stays equal or rises. Count subarrays matching that relation sequence.",
    "brute": "Test each possible start and compare all adjacent relations.",
    "bruteCode": "def matching_subarrays(nums,pattern):\n    answer=0\n    for start in range(len(nums)-len(pattern)):\n        answer+=all((nums[start+j+1]>nums[start+j])-(nums[start+j+1]<nums[start+j])==want for j,want in enumerate(pattern))\n    return answer",
    "bruteCost": "O(N(M+1)) time upper bound, O(1) work and scalar output.",
    "optimal": "Convert adjacent differences to signs, then Z-match the integer-token pattern with a typed None separator.",
    "optimalCode": "def z_values(tokens):\n    z=[0]*len(tokens);left=right=0\n    for i in range(1,len(tokens)):\n        if i<right:z[i]=min(right-i,z[i-left])\n        while i+z[i]<len(tokens) and tokens[z[i]]==tokens[i+z[i]]:z[i]+=1\n        if i+z[i]>right:left,right=i,i+z[i]\n    return z\n\ndef matching_subarrays(nums,pattern):\n    changes=[(b>a)-(b<a) for a,b in zip(nums,nums[1:])]\n    if not pattern:return len(nums)\n    tokens=list(pattern)+[None]+changes;z=z_values(tokens);m=len(pattern)\n    return sum(z[i]>=m for i in range(m+1,len(tokens)))",
    "optimalCost": "O(N+M) time and O(N+M) token/Z work, scalar output.",
    "hints": [
      "Only the comparison sign matters, not the numeric gap.",
      "A pattern of length M describes a subarray of length M+1."
    ],
    "trace": [
      [
        "[1,2,3,4], pattern[1,1]",
        "Every consecutive triple rises twice",
        "2"
      ],
      [
        "Equal neighbors",
        "Their sign is0",
        "Do not use1 or-1"
      ]
    ],
    "edges": "Too-short arrays, equality, negative values and empty-pattern extension.",
    "follow": "Apply the same linear matcher to arbitrary token sequences."
  },
  {
    "slug": "sum-of-scores-of-built-strings",
    "title": "Sum of Scores of Built Strings",
    "difficulty": "Hard",
    "fn": "sum_scores",
    "problem": "For every suffix of s, score is its longest common prefix length with the full string. Sum all suffix scores.",
    "brute": "Compare the full string with every suffix character by character.",
    "bruteCode": "def sum_scores(s):\n    total=0\n    for start in range(len(s)):\n        length=0\n        while start+length<len(s) and s[length]==s[start+length]:length+=1\n        total+=length\n    return total",
    "bruteCost": "O(N²) time, O(1) work and scalar output.",
    "optimal": "Z[i] is exactly that suffix score for i>0. With Z[0]=0, add the full-string score N separately.",
    "optimalCode": "def z_values(tokens):\n    z=[0]*len(tokens);left=right=0\n    for i in range(1,len(tokens)):\n        if i<right:z[i]=min(right-i,z[i-left])\n        while i+z[i]<len(tokens) and tokens[z[i]]==tokens[i+z[i]]:z[i]+=1\n        if i+z[i]>right:left,right=i,i+z[i]\n    return z\n\ndef sum_scores(s):\n    return len(s)+sum(z_values(s))",
    "optimalCost": "O(N) time and O(N) Z storage, scalar output; result can grow as N(N+1)/2.",
    "hints": [
      "The suffix at0 matches the entire string.",
      "Every other score is a Z-array entry."
    ],
    "trace": [
      [
        "\"babab\"",
        "Suffix scores5,0,3,0,1",
        "9"
      ],
      [
        "\"aaaa\"",
        "4+3+2+1",
        "10"
      ]
    ],
    "edges": "Empty extension, singleton and highly repetitive input.",
    "follow": "Why does the rightmost-prefix box make all comparisons linear overall?"
  }
];
  const practice=[
  [
    "Find the Index of the First Occurrence in a String",
    "Easy",
    "find-the-index-of-the-first-occurrence-in-a-string",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Repeated Substring Pattern",
    "Easy",
    "repeated-substring-pattern",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest Common Prefix",
    "Easy",
    "longest-common-prefix",
    "Prefix prerequisite"
  ],
  [
    "Check If a Word Occurs As a Prefix of Any Word in a Sentence",
    "Easy",
    "check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence",
    "Direct prefix search"
  ],
  [
    "Find Beautiful Indices in the Given Array I",
    "Medium",
    "find-beautiful-indices-in-the-given-array-i",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Number of Subarrays That Match a Pattern I",
    "Medium",
    "number-of-subarrays-that-match-a-pattern-i",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Repeated String Match",
    "Medium",
    "repeated-string-match",
    "Periodic text search"
  ],
  [
    "Remove All Occurrences of a Substring",
    "Medium",
    "remove-all-occurrences-of-a-substring",
    "Mutable-text contrast"
  ],
  [
    "Sum of Scores of Built Strings",
    "Hard",
    "sum-of-scores-of-built-strings",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Shortest Palindrome",
    "Hard",
    "shortest-palindrome",
    "Longest palindromic prefix"
  ]
];
  const quiz=[
  {
    "question": "What does Z[i] measure?",
    "options": [
      "Prefix match length starting at i",
      "A sorted rank",
      "Only the preceding character"
    ],
    "correct": 0,
    "why": "It compares tokens from0 with tokens starting at i."
  },
  {
    "question": "Why clip reused values?",
    "options": [
      "Every Z value must be≤1",
      "The box proves nothing beyond right",
      "To discard overlaps"
    ],
    "correct": 1,
    "why": "Only the already-proved prefix-copy region can be reused without checking."
  },
  {
    "question": "What kind of interval is the box?",
    "options": [
      "Closed[left,right]",
      "Always the whole text",
      "Half-open[left,right)"
    ],
    "correct": 2,
    "why": "right is the first position outside the proved region."
  },
  {
    "question": "Why use None as a typed separator?",
    "options": [
      "It cannot equal a character",
      "It is the empty string",
      "It sorts before all letters"
    ],
    "correct": 0,
    "why": "A literal punctuation character might occur in the input."
  },
  {
    "question": "Why is total extension work linear?",
    "options": [
      "Every position compares the whole prefix",
      "The proved right frontier moves forward",
      "No comparisons happen"
    ],
    "correct": 1,
    "why": "Successful new extensions advance a monotone frontier and failed checks are bounded per position."
  }
];
  const modes={
  "prefix-box": {
    "label": "Z prefix box",
    "fields": [
      "text",
      "pattern"
    ]
  }
};
  const samples=[
  {
    "label": "Overlapping matches",
    "mode": "prefix-box",
    "values": {
      "text": "bananana",
      "pattern": "ana"
    }
  },
  {
    "label": "Fallback-heavy repetition",
    "mode": "prefix-box",
    "values": {
      "text": "aaaaabaaaaab",
      "pattern": "aaab"
    }
  },
  {
    "label": "Empty pattern",
    "mode": "prefix-box",
    "values": {
      "text": "abc",
      "pattern": ""
    }
  },
  {
    "label": "Unicode and a literal separator character",
    "mode": "prefix-box",
    "values": {
      "text": "🐍$a🐍$a",
      "pattern": "🐍$"
    }
  }
];
  window.ZLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"z-algorithm",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const a=read('text',t=>{P.text(t,24);return t;}),b=read('pattern',t=>{P.text(t,10);return t;});return record(mode,a,b);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
