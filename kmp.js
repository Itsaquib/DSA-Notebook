/* String matching: KMP: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "prefix-fallback": [
    "def kmp(text, pattern):",
    "    # All overlapping matches; indices count Unicode code points.",
    "    n, m = len(text), len(pattern)",
    "    if m == 0:",
    "        return {\"matches\": list(range(n + 1)), \"lps\": [], \"comparisons\": 0}",
    "    lps, i, j, comparisons = [0] * m, 1, 0, 0",
    "    while i < m:",
    "        comparisons += 1  # Prefix character comparison.",
    "        if pattern[i] == pattern[j]:",
    "            j += 1  # Extend prefix.",
    "            lps[i] = j",
    "            i += 1  # Prefix success advances.",
    "        elif j:",
    "            j = lps[j - 1]  # Prefix fallback, keep i.",
    "        else:",
    "            lps[i] = 0",
    "            i += 1  # No shorter prefix remains.",
    "    matches, i, j = [], 0, 0",
    "    while i < n:",
    "        comparisons += 1  # Search character comparison.",
    "        if text[i] == pattern[j]:",
    "            i += 1  # Consume matching text character.",
    "            j += 1  # Extend matched pattern prefix.",
    "            if j == m:",
    "                matches.append(i - m)",
    "                j = lps[j - 1]  # Preserve overlapping suffix.",
    "        elif j:",
    "            j = lps[j - 1]  # Search fallback, keep i.",
    "        else:",
    "            i += 1  # No prefix matched, move past text character.",
    "    return {\"matches\": matches, \"lps\": lps, \"comparisons\": comparisons}"
  ]
};
  function validate(a,b){P.text(a,24);P.text(b,10);}
  function record(mode,text,pattern){const t=P.recorder(codes,mode);validate(text,pattern);const a=[...text],p=[...pattern],n=a.length,m=p.length;if(!m){t.emit('return {"matches": list(range(n + 1)), "lps": [], "comparisons": 0}','An empty pattern matches every boundary, including after the final character.',{finished:true,result:{matches:Array.from({length:n+1},(_,i)=>i),lps:[],comparisons:0},lanes:[P.lane('All match starts',Array.from({length:n+1},(_,i)=>i))]});return t.steps;}const lps=Array(m).fill(0),matches=[];let i=1,j=0,comparisons=0,phase='prefix';
    const emit=(line,caption,extra={})=>t.emit(line,caption,{lps,i,j,phase,lanes:[P.lane('Text · Unicode code-point indices',a,phase==='search'&&i<n?[i]:[]),P.lane('Pattern',p,j<m?[j]:[]),P.lane('LPS · longest proper prefix also a suffix',lps,[],phase==='prefix'&&i<m?[i]:[]),P.lane('Match starts',matches)],variables:`phase=${phase}; i=${i}; matched prefix length j=${j}`,metrics:{'Character comparisons':comparisons},...extra});emit('lps, i, j, comparisons = [0] * m, 1, 0, 0','Build the pattern prefix table before searching the text.');while(i<m){comparisons++;emit('comparisons += 1  # Prefix character comparison.','Compare the next pattern character with the current border.');if(p[i]===p[j]){j++;lps[i]=j;emit('lps[i] = j','Equal characters extend a proper prefix/suffix border.');i++;}else if(j){j=lps[j-1];emit('j = lps[j - 1]  # Prefix fallback, keep i.','Try a shorter border without moving i backward.');}else{lps[i]=0;i++;emit('i += 1  # No shorter prefix remains.','No border survives; move to the next pattern position.');}}
    phase='search';i=0;j=0;emit('matches, i, j = [], 0, 0','Search with the reusable prefix table.');while(i<n){comparisons++;emit('comparisons += 1  # Search character comparison.','Compare text[i] with pattern[j].');if(a[i]===p[j]){i++;j++;emit('j += 1  # Extend matched pattern prefix.','Consume one matching character.');if(j===m){matches.push(i-m);emit('matches.append(i - m)','A full pattern ends here; save its start.');j=lps[j-1];emit('j = lps[j - 1]  # Preserve overlapping suffix.','Keep the longest reusable suffix so overlapping matches survive.');}}else if(j){j=lps[j-1];emit('j = lps[j - 1]  # Search fallback, keep i.','Mismatch: fall back in the pattern, keeping the same text position.');}else{i++;emit('i += 1  # No prefix matched, move past text character.','No prefix matched; advance the text.');}}
    emit('return {"matches": matches, "lps": lps, "comparisons": comparisons}','All overlapping match starts are final.',{finished:true,result:{matches,lps,comparisons}});return t.steps;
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
    "optimal": "Build a prefix table, then fall back without rewinding the text.",
    "optimalCode": "def prefix(tokens):\n    lps=[0]*len(tokens)\n    for i in range(1,len(tokens)):\n        j=lps[i-1]\n        while j and tokens[i]!=tokens[j]:j=lps[j-1]\n        if tokens[i]==tokens[j]:j+=1\n        lps[i]=j\n    return lps\n\ndef first_match(text,pattern):\n    if not pattern:return 0\n    lps=prefix(pattern);j=0\n    for i,char in enumerate(text):\n        while j and char!=pattern[j]:j=lps[j-1]\n        if char==pattern[j]:j+=1\n        if j==len(pattern):return i-j+1\n    return -1\n",
    "optimalCost": "O(N+M) time, O(M) prefix table and scalar output.",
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
    "optimal": "The longest border suggests period N-lps[-1]; it must divide N and be shorter than N.",
    "optimalCode": "def prefix(tokens):\n    lps=[0]*len(tokens)\n    for i in range(1,len(tokens)):\n        j=lps[i-1]\n        while j and tokens[i]!=tokens[j]:j=lps[j-1]\n        if tokens[i]==tokens[j]:j+=1\n        lps[i]=j\n    return lps\n\ndef repeated_pattern(s):\n    if not s:return False\n    border=prefix(s)[-1];period=len(s)-border\n    return border>0 and len(s)%period==0",
    "optimalCost": "O(N) time and O(N) prefix storage, scalar output.",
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
    "slug": "repeated-string-match",
    "title": "Repeated String Match",
    "difficulty": "Medium",
    "fn": "repeat_match",
    "problem": "Return the fewest repetitions of a such that b is a substring, or-1.",
    "brute": "Build increasing repetitions and test every window directly.",
    "bruteCode": "def repeat_match(a,b):\n    if not b:return 0\n    if not a:return -1\n    for count in range(1,(len(b)+len(a)-1)//len(a)+2):\n        text=a*count\n        if any(all(text[i+j]==c for j,c in enumerate(b)) for i in range(len(text)-len(b)+1)):return count\n    return -1",
    "bruteCost": "O((M/A+1)(A+M)(M+1)) conservative time, O(A+M) assembled text and scalar output.",
    "optimal": "Only ceil(M/A) or one extra repetition can be needed. KMP finds the earliest start in that bounded repeated text.",
    "optimalCode": "def prefix(tokens):\n    lps=[0]*len(tokens)\n    for i in range(1,len(tokens)):\n        j=lps[i-1]\n        while j and tokens[i]!=tokens[j]:j=lps[j-1]\n        if tokens[i]==tokens[j]:j+=1\n        lps[i]=j\n    return lps\n\ndef first_match(text,pattern):\n    if not pattern:return 0\n    lps=prefix(pattern);j=0\n    for i,char in enumerate(text):\n        while j and char!=pattern[j]:j=lps[j-1]\n        if char==pattern[j]:j+=1\n        if j==len(pattern):return i-j+1\n    return -1\n\ndef repeat_match(a,b):\n    if not b:return 0\n    if not a:return -1\n    text=a*((len(b)+len(a)-1)//len(a)+1)\n    start=first_match(text,b)\n    return -1 if start<0 else (start+len(b)+len(a)-1)//len(a)",
    "optimalCost": "O(A+M) time and O(A+M) text/prefix storage, scalar output.",
    "hints": [
      "A match may start near the end of one copy.",
      "At most one extra copy beyond the minimum covering length handles that offset."
    ],
    "trace": [
      [
        "a\"abcd\",b\"cdabcdab\"",
        "Three copies contain the window starting2",
        "3"
      ],
      [
        "Missing character",
        "Repeating cannot create it",
        "-1"
      ]
    ],
    "edges": "Empty extensions, one-character a and matches crossing copy boundaries.",
    "follow": "Search the repeated text virtually without allocating all copies."
  },
  {
    "slug": "remove-all-occurrences-of-a-substring",
    "title": "Remove All Occurrences of a Substring",
    "difficulty": "Medium",
    "fn": "remove_occurrences",
    "problem": "Repeatedly remove the leftmost occurrence of a nonempty part until no occurrence remains.",
    "brute": "Search and rebuild the whole string after each removal.",
    "bruteCode": "def remove_occurrences(text,part):\n    if not part:return text\n    while part in text:text=text.replace(part,\"\",1)\n    return text",
    "bruteCost": "O(N²) rebuilding/search upper bound, O(N) peak temporary string storage and O(N) output.",
    "optimal": "Keep a character stack with the matched-prefix length after every saved character. A full match pops its suffix and restores the previous prefix state.",
    "optimalCode": "def prefix(tokens):\n    lps=[0]*len(tokens)\n    for i in range(1,len(tokens)):\n        j=lps[i-1]\n        while j and tokens[i]!=tokens[j]:j=lps[j-1]\n        if tokens[i]==tokens[j]:j+=1\n        lps[i]=j\n    return lps\n\ndef remove_occurrences(text,part):\n    if not part:return text\n    lps=prefix(part);out=[];states=[];j=0\n    for char in text:\n        while j and char!=part[j]:j=lps[j-1]\n        if char==part[j]:j+=1\n        out.append(char);states.append(j)\n        if j==len(part):\n            del out[-len(part):];del states[-len(part):]\n            j=states[-1] if states else 0\n    return \"\".join(out)",
    "optimalCost": "O(N+M) amortized work including total popped characters, O(N+M) stack/prefix storage and O(N) output.",
    "hints": [
      "Deleting a match may expose another match across the join.",
      "Save the prefix state with each retained character."
    ],
    "trace": [
      [
        "\"daabcbaabcbc\",part\"abc\"",
        "Remove leftmost matches including exposed joins",
        "\"dab\""
      ],
      [
        "No occurrence",
        "Stack remains the original text",
        "Same string"
      ]
    ],
    "edges": "Repeated/overlapping pattern structure and empty-part extension.",
    "follow": "Explain why restoring only a global j without per-stack states can fail."
  },
  {
    "slug": "shortest-palindrome",
    "title": "Shortest Palindrome",
    "difficulty": "Hard",
    "fn": "shortest_palindrome",
    "problem": "Add characters only in front to form the shortest palindrome.",
    "brute": "Test prefixes from longest to shortest until a palindromic prefix is found.",
    "bruteCode": "def shortest_palindrome(s):\n    for size in range(len(s),-1,-1):\n        if s[:size]==s[:size][::-1]:return s[size:][::-1]+s",
    "bruteCost": "O(N²) time upper bound, O(N) peak temporary work and O(N) output.",
    "optimal": "The longest border of s + typed separator + reverse(s) is the longest palindromic prefix.",
    "optimalCode": "def prefix(tokens):\n    lps=[0]*len(tokens)\n    for i in range(1,len(tokens)):\n        j=lps[i-1]\n        while j and tokens[i]!=tokens[j]:j=lps[j-1]\n        if tokens[i]==tokens[j]:j+=1\n        lps[i]=j\n    return lps\n\ndef shortest_palindrome(s):\n    tokens=list(s)+[None]+list(reversed(s))\n    length=prefix(tokens)[-1]\n    return s[length:][::-1]+s",
    "optimalCost": "O(N) time and O(N) prefix/token work, O(N) output; typed None cannot collide with a character.",
    "hints": [
      "Only a palindromic prefix can stay unmirrored.",
      "Match that prefix against the reversed suffix using a collision-free separator token."
    ],
    "trace": [
      [
        "\"aacecaaa\"",
        "Longest palindromic prefix\"aacecaa\"",
        "\"aaacecaaa\""
      ],
      [
        "\"abcd\"",
        "Keep prefix\"a\"",
        "\"dcbabcd\""
      ]
    ],
    "edges": "Empty string, existing palindrome, separator characters and Unicode code points.",
    "follow": "Can Z values identify the same palindromic prefix?"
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
    "Is Subsequence",
    "Easy",
    "is-subsequence",
    "Contiguous matching contrast"
  ],
  [
    "Repeated String Match",
    "Medium",
    "repeated-string-match",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Remove All Occurrences of a Substring",
    "Medium",
    "remove-all-occurrences-of-a-substring",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Repeated DNA Sequences",
    "Medium",
    "repeated-dna-sequences",
    "Rolling fingerprint contrast"
  ],
  [
    "Find Beautiful Indices in the Given Array I",
    "Medium",
    "find-beautiful-indices-in-the-given-array-i",
    "Two occurrence lists"
  ],
  [
    "Shortest Palindrome",
    "Hard",
    "shortest-palindrome",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Sum of Scores of Built Strings",
    "Hard",
    "sum-of-scores-of-built-strings",
    "Z-prefix length relation"
  ]
];
  const quiz=[
  {
    "question": "What does LPS describe?",
    "options": [
      "A proper prefix also matching a suffix",
      "Any substring length",
      "The whole prefix always"
    ],
    "correct": 0,
    "why": "Proper means strictly shorter than the prefix being described."
  },
  {
    "question": "What moves on a nonzero-j mismatch?",
    "options": [
      "Text i restarts at0",
      "j falls back while text i stays",
      "Both inputs are sorted"
    ],
    "correct": 1,
    "why": "A shorter proven border may still match the same text character."
  },
  {
    "question": "Why fall back after a full match?",
    "options": [
      "To reject duplicates",
      "To move text backward",
      "To preserve overlaps"
    ],
    "correct": 2,
    "why": "The matched suffix may begin the next occurrence."
  },
  {
    "question": "What are empty-pattern matches?",
    "options": [
      "Every boundary0..n",
      "No positions",
      "Only position0 in this all-match API"
    ],
    "correct": 0,
    "why": "The explicit contract includes all N+1 insertion boundaries."
  },
  {
    "question": "What is total matcher time?",
    "options": [
      "O(NM) necessarily",
      "O(N+M)",
      "O(log N)"
    ],
    "correct": 1,
    "why": "Forward movement and border fallback amortize linearly."
  }
];
  const modes={
  "prefix-fallback": {
    "label": "KMP prefix fallback",
    "fields": [
      "text",
      "pattern"
    ]
  }
};
  const samples=[
  {
    "label": "Overlapping matches",
    "mode": "prefix-fallback",
    "values": {
      "text": "bananana",
      "pattern": "ana"
    }
  },
  {
    "label": "Fallback-heavy repetition",
    "mode": "prefix-fallback",
    "values": {
      "text": "aaaaabaaaaab",
      "pattern": "aaab"
    }
  },
  {
    "label": "Empty pattern",
    "mode": "prefix-fallback",
    "values": {
      "text": "abc",
      "pattern": ""
    }
  },
  {
    "label": "Unicode and a literal separator character",
    "mode": "prefix-fallback",
    "values": {
      "text": "🐍$a🐍$a",
      "pattern": "🐍$"
    }
  }
];
  window.KMPLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"kmp",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const a=read('text',t=>{P.text(t,24);return t;}),b=read('pattern',t=>{P.text(t,10);return t;});return record(mode,a,b);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
