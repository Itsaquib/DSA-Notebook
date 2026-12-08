/* DP: edit distance: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "unit-edits": [
    "def edit_distance(first, second):",
    "    # Unit insertion/deletion/replacement; no transposition operation.",
    "    n, m = len(first), len(second)",
    "    dp = [[0] * (m + 1) for _ in range(n + 1)]",
    "    for i in range(n + 1):",
    "        dp[i][0] = i",
    "    for j in range(m + 1):",
    "        dp[0][j] = j",
    "    cells = 0",
    "    for i in range(1, n + 1):",
    "        for j in range(1, m + 1):",
    "            cells += 1",
    "            if first[i - 1] == second[j - 1]:",
    "                dp[i][j] = dp[i - 1][j - 1]",
    "            else:",
    "                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])",
    "    operations, i, j = [], n, m",
    "    while i or j:",
    "        if i and j and first[i - 1] == second[j - 1]:",
    "            operations.append([\"keep\", first[i - 1], second[j - 1]])",
    "            i, j = i - 1, j - 1  # Keep.",
    "        elif i and j and dp[i][j] == dp[i - 1][j - 1] + 1:",
    "            operations.append([\"replace\", first[i - 1], second[j - 1]])",
    "            i, j = i - 1, j - 1  # Replace.",
    "        elif i and dp[i][j] == dp[i - 1][j] + 1:",
    "            operations.append([\"delete\", first[i - 1], None])",
    "            i -= 1",
    "        else:",
    "            operations.append([\"insert\", None, second[j - 1]])",
    "            j -= 1",
    "    operations.reverse()",
    "    return {\"distance\": dp[n][m], \"operations\": operations, \"cells\": cells}"
  ]
};
  function validate(a,b){P.text(a,10);P.text(b,10);}
  function record(mode,first,second){const t=P.recorder(codes,mode);validate(first,second);const a=[...first],b=[...second],n=a.length,m=b.length,dp=Array.from({length:n+1},()=>Array(m+1).fill(0)),operations=[];let cells=0;
    const emit=(line,caption,i=null,j=null,extra={})=>t.emit(line,caption,{dp,operations,matrix:P.matrix('Unit edits: first i characters → first j characters',dp,['∅',...a],['∅',...b],[],i===null?[]:[[i,j]]),lanes:[P.lane('Alignment edits · reverse until final',operations.map(op=>`${op[0]}: ${K.py(op[1])} → ${K.py(op[2])}`))],metrics:{'Interior cells':cells},...extra});
    for(let i=0;i<=n;i++)dp[i][0]=i;for(let j=0;j<=m;j++)dp[0][j]=j;emit('cells = 0','Boundary costs delete or insert the entire nonempty prefix.');for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){cells++;if(a[i-1]===b[j-1]){dp[i][j]=dp[i-1][j-1];emit('dp[i][j] = dp[i - 1][j - 1]','Equal characters cost nothing: inherit the diagonal.',i,j);}else{dp[i][j]=1+Math.min(dp[i-1][j-1],dp[i-1][j],dp[i][j-1]);emit('dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])','Try replacement, deletion and insertion; pay one plus the cheapest dependency.',i,j);}}
    let i=n,j=m;while(i||j){if(i&&j&&a[i-1]===b[j-1]){operations.push(['keep',a[i-1],b[j-1]]);emit('operations.append(["keep", first[i - 1], second[j - 1]])','Keep equal characters.',i,j);i--;j--;}else if(i&&j&&dp[i][j]===dp[i-1][j-1]+1){operations.push(['replace',a[i-1],b[j-1]]);emit('operations.append(["replace", first[i - 1], second[j - 1]])','Reconstruct a replacement.',i,j);i--;j--;}else if(i&&dp[i][j]===dp[i-1][j]+1){operations.push(['delete',a[i-1],null]);emit('operations.append(["delete", first[i - 1], None])','Reconstruct a deletion from the first string.',i,j);i--;}else{operations.push(['insert',null,b[j-1]]);emit('operations.append(["insert", None, second[j - 1]])','Reconstruct an insertion from the second string.',i,j);j--;}}operations.reverse();emit('return {"distance": dp[n][m], "operations": operations, "cells": cells}','The ordered alignment converts the first string to the second with minimum unit edits.',null,null,{finished:true,result:{distance:dp[n][m],operations,cells}});return t.steps;
  }
  const solutions=[
  {
    "slug": "is-subsequence",
    "title": "Is Subsequence",
    "difficulty": "Easy",
    "fn": "is_subsequence",
    "problem": "Decide whether s appears in t in order, with any number of skipped characters.",
    "brute": "Enumerate t-position combinations of the required length.",
    "bruteCode": "from itertools import combinations\n\ndef is_subsequence(s,t):\n    return any(\"\".join(t[i] for i in indices)==s for indices in combinations(range(len(t)),len(s)))",
    "bruteCost": "O(C(T,S)·(S+1)) time, O(S) current candidate work and scalar output.",
    "optimal": "Advance a pointer in s only when the next required character appears in t.",
    "optimalCode": "def is_subsequence(s,t):\n    i=0\n    for char in t:\n        if i<len(s) and char==s[i]:i+=1\n    return i==len(s)",
    "optimalCost": "O(T) time, O(1) auxiliary and scalar output.",
    "hints": [
      "You do not need to choose all matching positions.",
      "An earlier occurrence leaves at least as much suffix room."
    ],
    "trace": [
      [
        "s=\"ace\",t=\"abcde\"",
        "Match a,skip b,match c,skip d,match e",
        "True"
      ],
      [
        "s=\"aec\"",
        "c occurs before required e",
        "False"
      ]
    ],
    "edges": "Empty s always succeeds; empty t only matches empty s.",
    "follow": "Preprocess t for many subsequence queries."
  },
  {
    "slug": "valid-palindrome-ii",
    "title": "Valid Palindrome II",
    "difficulty": "Easy",
    "fn": "valid_palindrome_delete",
    "problem": "Can the string become a palindrome after deleting at most one character?",
    "brute": "Try deleting each position and test the resulting string.",
    "bruteCode": "def valid_palindrome_delete(s):\n    if s==s[::-1]:return True\n    return any(s[:i]+s[i+1:]==(s[:i]+s[i+1:])[::-1] for i in range(len(s)))",
    "bruteCost": "O(N²) time, O(N) peak temporary string storage and scalar output.",
    "optimal": "Scan equal endpoints inward. At the first mismatch only two deletions can help.",
    "optimalCode": "def valid_palindrome_delete(s):\n    def palindrome(left,right):\n        while left<right:\n            if s[left]!=s[right]:return False\n            left+=1;right-=1\n        return True\n    left,right=0,len(s)-1\n    while left<right:\n        if s[left]!=s[right]:return palindrome(left+1,right) or palindrome(left,right-1)\n        left+=1;right-=1\n    return True",
    "optimalCost": "O(N) time, O(1) auxiliary and scalar output.",
    "hints": [
      "Equal endpoints can stay.",
      "At a mismatch, delete one of those endpoints."
    ],
    "trace": [
      [
        "\"abca\"",
        "Skip b or c",
        "True"
      ],
      [
        "\"abc\"",
        "Neither endpoint deletion leaves a palindrome",
        "False"
      ]
    ],
    "edges": "Empty string, singleton, already palindromic and one central mismatch.",
    "follow": "Allow k deletions; what two-index DP state appears?"
  },
  {
    "slug": "edit-distance",
    "title": "Edit Distance",
    "difficulty": "Medium",
    "fn": "edit_cost",
    "problem": "Return the minimum unit insertions, deletions and replacements converting word1 to word2.",
    "brute": "Explore each legal edit at mismatching prefix positions.",
    "bruteCode": "def edit_cost(first,second):\n    def visit(i,j):\n        if i==len(first):return len(second)-j\n        if j==len(second):return len(first)-i\n        if first[i]==second[j]:return visit(i+1,j+1)\n        return 1+min(visit(i+1,j),visit(i,j+1),visit(i+1,j+1))\n    return visit(0,0)",
    "bruteCost": "O(3^(N+M)) conservative time, O(N+M) recursion and scalar output.",
    "optimal": "Solve prefix pairs once and reconstruct a minimum alignment.",
    "optimalCode": "def edit_distance(first, second):\n    # Unit insertion/deletion/replacement; no transposition operation.\n    n, m = len(first), len(second)\n    dp = [[0] * (m + 1) for _ in range(n + 1)]\n    for i in range(n + 1):\n        dp[i][0] = i\n    for j in range(m + 1):\n        dp[0][j] = j\n    cells = 0\n    for i in range(1, n + 1):\n        for j in range(1, m + 1):\n            cells += 1\n            if first[i - 1] == second[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1]\n            else:\n                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])\n    operations, i, j = [], n, m\n    while i or j:\n        if i and j and first[i - 1] == second[j - 1]:\n            operations.append([\"keep\", first[i - 1], second[j - 1]])\n            i, j = i - 1, j - 1  # Keep.\n        elif i and j and dp[i][j] == dp[i - 1][j - 1] + 1:\n            operations.append([\"replace\", first[i - 1], second[j - 1]])\n            i, j = i - 1, j - 1  # Replace.\n        elif i and dp[i][j] == dp[i - 1][j] + 1:\n            operations.append([\"delete\", first[i - 1], None])\n            i -= 1\n        else:\n            operations.append([\"insert\", None, second[j - 1]])\n            j -= 1\n    operations.reverse()\n    return {\"distance\": dp[n][m], \"operations\": operations, \"cells\": cells}\n\ndef edit_cost(first,second):\n    return edit_distance(first,second)[\"distance\"]",
    "optimalCost": "O(NM+N+M) time, O(NM) table and O(N+M) alignment work, scalar wrapper output.",
    "hints": [
      "An edit leaves a smaller prefix pair.",
      "Insertion/deletion boundaries are nonzero."
    ],
    "trace": [
      [
        "\"horse\",\"ros\"",
        "Replace h→r,delete extra r,delete e",
        "3"
      ],
      [
        "\"\",\"abc\"",
        "Three insertions",
        "3"
      ]
    ],
    "edges": "Empty strings, equal strings and Unicode code points; swaps are not one edit.",
    "follow": "Add weighted operations or transpositions and restate the recurrence."
  },
  {
    "slug": "delete-operation-for-two-strings",
    "title": "Delete Operation for Two Strings",
    "difficulty": "Medium",
    "fn": "delete_cost",
    "problem": "Delete characters from either string until they are equal; return the fewest deletions.",
    "brute": "Recursively delete one mismatching character from either side.",
    "bruteCode": "def delete_cost(first,second):\n    def visit(i,j):\n        if i==len(first):return len(second)-j\n        if j==len(second):return len(first)-i\n        if first[i]==second[j]:return visit(i+1,j+1)\n        return 1+min(visit(i+1,j),visit(i,j+1))\n    return visit(0,0)",
    "bruteCost": "O(2^(N+M)) time upper bound, O(N+M) recursion, scalar output.",
    "optimal": "Keep a longest common subsequence; delete every other character.",
    "optimalCode": "def lcs(first, second):\n    # Characters and returned indices use Unicode code points, not grapheme clusters.\n    n, m = len(first), len(second)\n    dp = [[0] * (m + 1) for _ in range(n + 1)]\n    cells = 0\n    for i in range(1, n + 1):\n        for j in range(1, m + 1):\n            cells += 1\n            if first[i - 1] == second[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    answer, i, j = [], n, m\n    while i and j:\n        if first[i - 1] == second[j - 1]:\n            answer.append(first[i - 1])\n            i, j = i - 1, j - 1\n        elif dp[i - 1][j] >= dp[i][j - 1]:\n            i -= 1  # Prefer dropping from first on a tie.\n        else:\n            j -= 1  # Drop from second.\n    answer.reverse()\n    return {\"length\": dp[n][m], \"sequence\": \"\".join(answer), \"cells\": cells}\n\ndef delete_cost(first,second):\n    return len(first)+len(second)-2*lcs(first,second)[\"length\"]",
    "optimalCost": "O(NM+N+M) time and O(NM) DP work, scalar output.",
    "hints": [
      "Allowed operations are deletions, not replacements.",
      "The retained equal string is a common subsequence."
    ],
    "trace": [
      [
        "\"sea\",\"eat\"",
        "Keep\"ea\"",
        "Delete s and t"
      ],
      [
        "Lengths3+3-2×2",
        "Two deletions",
        "2"
      ]
    ],
    "edges": "Empty strings, no shared characters and repetitions.",
    "follow": "Why is this different from ordinary replacement-enabled edit distance?"
  },
  {
    "slug": "distinct-subsequences",
    "title": "Distinct Subsequences",
    "difficulty": "Hard",
    "fn": "distinct_subsequences",
    "problem": "Count index-distinct subsequences of s equal to t, preserving order.",
    "brute": "Recursively skip a source character or match it to the next target character.",
    "bruteCode": "def distinct_subsequences(s,t):\n    def visit(i,j):\n        if j==len(t):return 1\n        if i==len(s):return 0\n        return visit(i+1,j)+(visit(i+1,j+1) if s[i]==t[j] else 0)\n    return visit(0,0)",
    "bruteCost": "O(2^N) time upper bound, O(N) recursion and scalar output.",
    "optimal": "Count target prefixes with a one-row DP, updating backward to use each source position once.",
    "optimalCode": "def distinct_subsequences(s,t):\n    dp=[1]+[0]*len(t)\n    for char in s:\n        for j in range(len(t),0,-1):\n            if char==t[j-1]:dp[j]+=dp[j-1]\n    return dp[-1]",
    "optimalCost": "O(NM) additions, O(M) growing integer slots and scalar output.",
    "hints": [
      "The empty target has one match in every source prefix.",
      "Forward updates would reuse the same source character."
    ],
    "trace": [
      [
        "\"rabbbit\",\"rabbit\"",
        "Choose which two of three b positions",
        "3"
      ],
      [
        "\"\",\"\"",
        "One empty index selection",
        "1"
      ]
    ],
    "edges": "Empty target/source, repeated characters and large exact counts.",
    "follow": "What changes if the task asks existence or maximum length instead of count?"
  }
];
  const practice=[
  [
    "Is Subsequence",
    "Easy",
    "is-subsequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Palindrome II",
    "Easy",
    "valid-palindrome-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Palindrome",
    "Easy",
    "valid-palindrome",
    "Two-ended equality"
  ],
  [
    "Edit Distance",
    "Medium",
    "edit-distance",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Delete Operation for Two Strings",
    "Medium",
    "delete-operation-for-two-strings",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "One Edit Distance",
    "Medium",
    "one-edit-distance",
    "Exactly one edit; official page may require subscription"
  ],
  [
    "Minimum ASCII Delete Sum for Two Strings",
    "Medium",
    "minimum-ascii-delete-sum-for-two-strings",
    "Weighted prefix edits"
  ],
  [
    "Longest Palindromic Subsequence",
    "Medium",
    "longest-palindromic-subsequence",
    "Deletion relation"
  ],
  [
    "Distinct Subsequences",
    "Hard",
    "distinct-subsequences",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Shortest Common Supersequence",
    "Hard",
    "shortest-common-supersequence",
    "Merge alignments"
  ]
];
  const quiz=[
  {
    "question": "What is dp[i][0]?",
    "options": [
      "i",
      "Zero",
      "One"
    ],
    "correct": 0,
    "why": "All i source characters must be deleted."
  },
  {
    "question": "Which operation uses the left cell?",
    "options": [
      "Deletion",
      "Insertion",
      "Free transposition"
    ],
    "correct": 1,
    "why": "The target prefix grows by one while the source prefix stays fixed."
  },
  {
    "question": "How much does a keep cost?",
    "options": [
      "One",
      "Two",
      "Zero"
    ],
    "correct": 2,
    "why": "Equal characters inherit the diagonal answer."
  },
  {
    "question": "Is swapping adjacent characters a built-in move?",
    "options": [
      "No",
      "Yes, always1",
      "Only if both are letters"
    ],
    "correct": 0,
    "why": "This implementation uses insertion/deletion/replacement only."
  },
  {
    "question": "Why reverse the backtrace alignment?",
    "options": [
      "It sorts edits by cost",
      "It was collected from the end",
      "It eliminates insertions"
    ],
    "correct": 1,
    "why": "Forward application must follow original character order."
  }
];
  const modes={
  "unit-edits": {
    "label": "Unit-cost edit alignment",
    "fields": [
      "first",
      "second"
    ]
  }
};
  const samples=[
  {
    "label": "Default pair",
    "mode": "unit-edits",
    "values": {
      "first": "horse",
      "second": "ros"
    }
  },
  {
    "label": "Empty prefix",
    "mode": "unit-edits",
    "values": {
      "first": "",
      "second": "abc"
    }
  },
  {
    "label": "Repeated characters",
    "mode": "unit-edits",
    "values": {
      "first": "aabaa",
      "second": "abaa"
    }
  },
  {
    "label": "Unicode code points",
    "mode": "unit-edits",
    "values": {
      "first": "a🐍b",
      "second": "🐍b"
    }
  }
];
  window.EditDistanceLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-edit-distance",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const a=read('first',t=>{P.text(t,10);return t;}),b=read('second',t=>{P.text(t,10);return t;});return record(mode,a,b);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
