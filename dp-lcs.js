/* DP: longest common subsequence: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "prefix-table": [
    "def lcs(first, second):",
    "    # Characters and returned indices use Unicode code points, not grapheme clusters.",
    "    n, m = len(first), len(second)",
    "    dp = [[0] * (m + 1) for _ in range(n + 1)]",
    "    cells = 0",
    "    for i in range(1, n + 1):",
    "        for j in range(1, m + 1):",
    "            cells += 1",
    "            if first[i - 1] == second[j - 1]:",
    "                dp[i][j] = dp[i - 1][j - 1] + 1",
    "            else:",
    "                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])",
    "    answer, i, j = [], n, m",
    "    while i and j:",
    "        if first[i - 1] == second[j - 1]:",
    "            answer.append(first[i - 1])",
    "            i, j = i - 1, j - 1",
    "        elif dp[i - 1][j] >= dp[i][j - 1]:",
    "            i -= 1  # Prefer dropping from first on a tie.",
    "        else:",
    "            j -= 1  # Drop from second.",
    "    answer.reverse()",
    "    return {\"length\": dp[n][m], \"sequence\": \"\".join(answer), \"cells\": cells}"
  ]
};
  function validate(a,b){P.text(a,10);P.text(b,10);}
  function record(mode,first,second){const t=P.recorder(codes,mode);validate(first,second);const a=[...first],b=[...second],n=a.length,m=b.length,dp=Array.from({length:n+1},()=>Array(m+1).fill(0)),answer=[];let cells=0;
    const emit=(line,caption,i=null,j=null,changed=false,extra={})=>t.emit(line,caption,{dp,answer,matrix:P.matrix('LCS length of first i and first j characters',dp,['∅',...a],['∅',...b],i===null||changed?[]:[[i,j]],i!==null&&changed?[[i,j]]:[]),lanes:[P.lane('Reconstructed characters · reverse until final',answer)],metrics:{'Interior cells':cells},...extra});emit('cells = 0','Empty-prefix boundaries have LCS length zero.');for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){cells++;if(a[i-1]===b[j-1]){dp[i][j]=dp[i-1][j-1]+1;emit('dp[i][j] = dp[i - 1][j - 1] + 1','Equal last characters extend a shorter-prefix common subsequence.',i,j,true);}else{dp[i][j]=Math.max(dp[i-1][j],dp[i][j-1]);emit('dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])','Different last characters: drop one side and keep the larger answer.',i,j,true);}}
    let i=n,j=m;while(i&&j){if(a[i-1]===b[j-1]){answer.push(a[i-1]);emit('answer.append(first[i - 1])','Backtrace a matched character and move diagonally.',i,j);i--;j--;}else if(dp[i-1][j]>=dp[i][j-1]){i--;emit('i -= 1  # Prefer dropping from first on a tie.','Move up; equal-length ties prefer dropping from the first prefix.',i,j);}else{j--;emit('j -= 1  # Drop from second.','Move left to a prefix with the same optimal length.',i,j);}}answer.reverse();const result={length:dp[n][m],sequence:answer.join(''),cells};emit('return {"length": dp[n][m], "sequence": "".join(answer), "cells": cells}','One longest subsequence is reconstructed; it need not be contiguous.',null,null,false,{finished:true,result,lanes:[P.lane('Final common subsequence',answer)]});return t.steps;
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
    "title": "Longest Common Prefix",
    "difficulty": "Easy",
    "slug": "longest-common-prefix",
    "problem": "Return the longest prefix shared by every string in words. A prefix starts at index 0; [] returns an empty string.",
    "hints": [
      "A common prefix cannot exceed the shortest word.",
      "Compare each column until the first disagreement."
    ],
    "brute": "Try prefix lengths from the shortest word’s full length down to zero, checking every word. Repeated startswith checks and newly sliced prefixes redo work.",
    "bruteCode": "def common_prefix(words):\n    if not words:\n        return \"\"\n    shortest = min(words, key=len)\n    for length in range(len(shortest), -1, -1):\n        prefix = shortest[:length]\n        if all(word.startswith(prefix) for word in words):\n            return prefix",
    "bruteCost": "O(m(k + 1)²) upper-bound time for m words and shortest length k; O(k) temporary prefix storage plus up to O(k) returned text. Rechecking shorter candidates can repeat long prefix comparisons.",
    "optimal": "Read the shortest word left to right and compare that code point across all words. On the first mismatch, return the already matched prefix; no word can share a longer one.",
    "optimalCode": "def common_prefix(words):\n    if not words:\n        return \"\"\n    shortest = min(words, key=len)\n    for i, char in enumerate(shortest):\n        for word in words:\n            if word[i] != char:\n                return shortest[:i]\n    return shortest",
    "optimalCost": "O(m(k + 1)) worst-case time including the shortest-word scan, O(1) auxiliary state excluding up to O(k) returned prefix. A returned full input word may be reused because strings are immutable.",
    "trace": [
      [
        "flower, flow, flight",
        "column 0 f and column 1 l match",
        "prefix fl"
      ],
      [
        "column 2",
        "o, o, i disagree",
        "return fl"
      ]
    ],
    "edges": "An empty list or any empty word gives an empty prefix. One word returns that word; matching is case-sensitive and code-point based.",
    "follow": "For a huge stream of words, keep only the current common prefix and shorten it as each new word arrives; count any slicing copies.",
    "fn": "common_prefix"
  },
  {
    "slug": "longest-common-subsequence",
    "title": "Longest Common Subsequence",
    "difficulty": "Medium",
    "fn": "lcs_length",
    "problem": "Return the longest subsequence length common to two strings; characters need not be contiguous.",
    "brute": "Enumerate subsequences of the shorter string and test membership in the other.",
    "bruteCode": "from itertools import combinations\n\ndef lcs_length(first,second):\n    if len(first)>len(second):first,second=second,first\n    for size in range(len(first),-1,-1):\n        for indices in combinations(range(len(first)),size):\n            sub=\"\".join(first[i] for i in indices);j=0\n            for char in second:\n                if j<len(sub) and sub[j]==char:j+=1\n            if j==len(sub):return size",
    "bruteCost": "O(2^min(N,M)(N+M+1)) time, O(min(N,M)) candidate work and scalar output.",
    "optimal": "Use prefix-pair DP; equal last characters extend the diagonal, otherwise drop one side.",
    "optimalCode": "def lcs(first, second):\n    # Characters and returned indices use Unicode code points, not grapheme clusters.\n    n, m = len(first), len(second)\n    dp = [[0] * (m + 1) for _ in range(n + 1)]\n    cells = 0\n    for i in range(1, n + 1):\n        for j in range(1, m + 1):\n            cells += 1\n            if first[i - 1] == second[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    answer, i, j = [], n, m\n    while i and j:\n        if first[i - 1] == second[j - 1]:\n            answer.append(first[i - 1])\n            i, j = i - 1, j - 1\n        elif dp[i - 1][j] >= dp[i][j - 1]:\n            i -= 1  # Prefer dropping from first on a tie.\n        else:\n            j -= 1  # Drop from second.\n    answer.reverse()\n    return {\"length\": dp[n][m], \"sequence\": \"\".join(answer), \"cells\": cells}\n\ndef lcs_length(first,second):\n    return lcs(first,second)[\"length\"]",
    "optimalCost": "O(NM) time and O(NM) retained table, with O(min(N,M)) reconstructed output work; scalar wrapper output.",
    "hints": [
      "Define the state with two prefix lengths.",
      "On mismatch, at least one final character can be omitted."
    ],
    "trace": [
      [
        "\"abcde\",\"ace\"",
        "Diagonal matches a,c,e",
        "Length3"
      ],
      [
        "\"abc\",\"def\"",
        "No character matches",
        "0"
      ]
    ],
    "edges": "Empty strings, duplicates and multiple optimal subsequences.",
    "follow": "Recover a sequence using linear-space divide-and-conquer."
  },
  {
    "slug": "uncrossed-lines",
    "title": "Uncrossed Lines",
    "difficulty": "Medium",
    "fn": "uncrossed",
    "problem": "Connect equal numbers in two arrays without reusing endpoints or crossing lines. Return the maximum number of lines.",
    "brute": "Enumerate increasing-index selections from the first array and scan for them in the second.",
    "bruteCode": "from itertools import combinations\n\ndef uncrossed(first,second):\n    for length in range(len(first),-1,-1):\n        for ids in combinations(range(len(first)),length):\n            wanted=[first[i] for i in ids];j=0\n            for value in second:\n                if j<len(wanted) and wanted[j]==value:j+=1\n            if j==length:return length",
    "bruteCost": "O(2^N(N+M+1)) time, O(N) candidate storage and scalar output.",
    "optimal": "Noncrossing means both index sequences increase, exactly the LCS condition.",
    "optimalCode": "def uncrossed(first,second):\n    dp=[0]*(len(second)+1)\n    for a in first:\n        diagonal=0\n        for j,b in enumerate(second,1):\n            old=dp[j]\n            dp[j]=diagonal+1 if a==b else max(dp[j],dp[j-1])\n            diagonal=old\n    return dp[-1]",
    "optimalCost": "O(NM) time, O(M) row storage and scalar output.",
    "hints": [
      "Translate a crossing into reversed index order.",
      "Keep both endpoint orders increasing."
    ],
    "trace": [
      [
        "[1,4,2],[1,2,4]",
        "Choose1 then either4 or2",
        "2 lines"
      ],
      [
        "Cannot choose all three",
        "The final two would cross",
        "2"
      ]
    ],
    "edges": "Repeated numbers and empty arrays.",
    "follow": "Return the index pairs rather than just their count."
  },
  {
    "slug": "shortest-common-supersequence",
    "title": "Shortest Common Supersequence",
    "difficulty": "Hard",
    "fn": "shortest_supersequence",
    "problem": "Return any shortest string containing both input strings as subsequences.",
    "brute": "Recursively try taking the next character from either input and retain a shortest completion.",
    "bruteCode": "def shortest_supersequence(first,second):\n    def visit(i,j):\n        if i==len(first):return second[j:]\n        if j==len(second):return first[i:]\n        if first[i]==second[j]:return first[i]+visit(i+1,j+1)\n        a=first[i]+visit(i+1,j)\n        b=second[j]+visit(i,j+1)\n        return a if len(a)<=len(b) else b\n    return visit(0,0)",
    "bruteCost": "O((N+M+1)2^(N+M)) conservative time, O((N+M)²) live retained string/frame work and O(N+M) output.",
    "optimal": "Build an LCS table, then backtrace both strings, writing a shared character only once.",
    "optimalCode": "def shortest_supersequence(first,second):\n    n,m=len(first),len(second)\n    dp=[[0]*(m+1) for _ in range(n+1)]\n    for i in range(1,n+1):\n        for j in range(1,m+1):\n            dp[i][j]=dp[i-1][j-1]+1 if first[i-1]==second[j-1] else max(dp[i-1][j],dp[i][j-1])\n    out=[];i,j=n,m\n    while i or j:\n        if i and j and first[i-1]==second[j-1]:out.append(first[i-1]);i-=1;j-=1\n        elif i and (j==0 or dp[i-1][j]>=dp[i][j-1]):out.append(first[i-1]);i-=1\n        else:out.append(second[j-1]);j-=1\n    return \"\".join(reversed(out))",
    "optimalCost": "O(NM+N+M) time, O(NM) table work and O(N+M) returned string/assembly.",
    "hints": [
      "A shared LCS can be written once instead of twice.",
      "Optimal length is N+M-LCS."
    ],
    "trace": [
      [
        "\"abac\",\"cab\"",
        "One shortest result is\"cabac\"",
        "Length5"
      ],
      [
        "Both inputs are subsequences",
        "Shared characters were merged",
        "Minimum length verified"
      ]
    ],
    "edges": "Empty strings, identical strings and many valid shortest answers.",
    "follow": "Can you construct the result with less than O(NM) table space?"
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
    "Longest Common Prefix",
    "Easy",
    "longest-common-prefix",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest Common Subsequence",
    "Medium",
    "longest-common-subsequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Uncrossed Lines",
    "Medium",
    "uncrossed-lines",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Delete Operation for Two Strings",
    "Medium",
    "delete-operation-for-two-strings",
    "Keep an LCS"
  ],
  [
    "Longest Palindromic Subsequence",
    "Medium",
    "longest-palindromic-subsequence",
    "Interval sequence relation"
  ],
  [
    "Minimum ASCII Delete Sum for Two Strings",
    "Medium",
    "minimum-ascii-delete-sum-for-two-strings",
    "Weighted deletion"
  ],
  [
    "Maximum Length of Repeated Subarray",
    "Medium",
    "maximum-length-of-repeated-subarray",
    "Contiguous contrast"
  ],
  [
    "Shortest Common Supersequence",
    "Hard",
    "shortest-common-supersequence",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Distinct Subsequences",
    "Hard",
    "distinct-subsequences",
    "Count matching index selections"
  ]
];
  const quiz=[
  {
    "question": "Does a subsequence need contiguous positions?",
    "options": [
      "No",
      "Always",
      "Only when length exceeds2"
    ],
    "correct": 0,
    "why": "Only original relative order is required."
  },
  {
    "question": "What happens when last characters agree?",
    "options": [
      "Above+left",
      "Diagonal+1",
      "Reset to0"
    ],
    "correct": 1,
    "why": "That character extends a common subsequence of the shorter prefixes."
  },
  {
    "question": "What initializes an empty-prefix boundary?",
    "options": [
      "One",
      "Infinity",
      "Zero"
    ],
    "correct": 2,
    "why": "No nonempty common subsequence fits an empty prefix."
  },
  {
    "question": "Can several LCS strings be valid?",
    "options": [
      "Yes",
      "Never",
      "Only for empty inputs"
    ],
    "correct": 0,
    "why": "Tied optimal predecessors can yield different longest sequences."
  },
  {
    "question": "Why retain the full table here?",
    "options": [
      "Because two rows cannot compute lengths",
      "To backtrace one sequence",
      "To sort the input"
    ],
    "correct": 1,
    "why": "Lengths can be compressed, but reconstruction needs additional information."
  }
];
  const modes={
  "prefix-table": {
    "label": "Prefix LCS table",
    "fields": [
      "first",
      "second"
    ]
  }
};
  const samples=[
  {
    "label": "Default pair",
    "mode": "prefix-table",
    "values": {
      "first": "abcde",
      "second": "ace"
    }
  },
  {
    "label": "Empty prefix",
    "mode": "prefix-table",
    "values": {
      "first": "",
      "second": "abc"
    }
  },
  {
    "label": "Repeated characters",
    "mode": "prefix-table",
    "values": {
      "first": "aabaa",
      "second": "abaa"
    }
  },
  {
    "label": "Unicode code points",
    "mode": "prefix-table",
    "values": {
      "first": "a🐍b",
      "second": "🐍b"
    }
  }
];
  window.LCSLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-lcs",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const a=read('first',t=>{P.text(t,10);return t;}),b=read('second',t=>{P.text(t,10);return t;});return record(mode,a,b);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
