/* String matching: Rabin-Karp: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "verified-hash": [
    "def rabin_karp(text, pattern, modulus=101):",
    "    # Fixed base31, modulus>=2; verify every hash hit so collisions are harmless.",
    "    n, m, base = len(text), len(pattern), 31",
    "    if m == 0:",
    "        return {\"matches\": list(range(n + 1)), \"hash_hits\": 0, \"verified_chars\": 0, \"collisions\": 0}",
    "    if m > n:",
    "        return {\"matches\": [], \"hash_hits\": 0, \"verified_chars\": 0, \"collisions\": 0}",
    "    power = pow(base, m - 1, modulus)",
    "    pattern_hash, window_hash = 0, 0",
    "    for i in range(m):",
    "        pattern_hash = (pattern_hash * base + ord(pattern[i])) % modulus",
    "        window_hash = (window_hash * base + ord(text[i])) % modulus",
    "    matches, hash_hits, verified_chars, collisions = [], 0, 0, 0",
    "    for start in range(n - m + 1):",
    "        if window_hash == pattern_hash:",
    "            hash_hits += 1",
    "            offset = 0",
    "            while offset < m:",
    "                verified_chars += 1",
    "                if text[start + offset] != pattern[offset]:",
    "                    break  # A collision is not a match.",
    "                offset += 1",
    "            if offset == m:",
    "                matches.append(start)",
    "            else:",
    "                collisions += 1",
    "        if start + m < n:",
    "            window_hash = ((window_hash - ord(text[start]) * power) * base + ord(text[start + m])) % modulus",
    "    return {\"matches\": matches, \"hash_hits\": hash_hits, \"verified_chars\": verified_chars, \"collisions\": collisions}"
  ]
};
  function validate(a,b,m){P.text(a,24);P.text(b,10);P.whole(m,2,997);}
  function record(mode,text,pattern,modulus){const t=P.recorder(codes,mode);validate(text,pattern,modulus);const a=[...text],p=[...pattern],n=a.length,m=p.length,base=31,matches=[];let power=1,ph=0,wh=0,hashHits=0,verifiedChars=0,collisions=0,start=0,windowStart=0;
    const emit=(line,caption,offset=null,extra={})=>t.emit(line,caption,{windowStart,patternHash:ph,windowHash:wh,power,lanes:[P.lane('Text · current length-m window',a,offset===null?Array.from({length:Math.min(m,n-windowStart)},(_,i)=>windowStart+i):[windowStart+offset]),P.lane('Pattern',p,offset===null?[]:[offset]),P.lane('Match starts',matches)],variables:`window start=${windowStart}; window hash=${wh}; pattern hash=${ph}; modulus=${modulus}; base31`,metrics:{'Hash hits':hashHits,'Verified characters':verifiedChars,'False hash hits':collisions},...extra});
    if(!m||m>n){const result={matches:!m?Array.from({length:n+1},(_,i)=>i):[],hash_hits:0,verified_chars:0,collisions:0};emit(!m?'return {"matches": list(range(n + 1)), "hash_hits": 0, "verified_chars": 0, "collisions": 0}':'return {"matches": [], "hash_hits": 0, "verified_chars": 0, "collisions": 0}',!m?'Empty pattern matches every boundary.':'A longer pattern cannot fit inside the text.',null,{finished:true,result,lanes:[P.lane('Match starts',result.matches)]});return t.steps;}
    for(let i=0;i<m-1;i++)power=power*base%modulus;for(let i=0;i<m;i++){ph=(ph*base+p[i].codePointAt(0))%modulus;wh=(wh*base+a[i].codePointAt(0))%modulus;}const mod=x=>((x%modulus)+modulus)%modulus;emit('matches, hash_hits, verified_chars, collisions = [], 0, 0, 0','Compare rolling fingerprints, then verify every equal fingerprint.');for(start=0;start<=n-m;start++){if(wh===ph){hashHits++;emit('hash_hits += 1','Fingerprint hit: equality of hashes is only a candidate.');let offset=0;while(offset<m){verifiedChars++;emit('verified_chars += 1','Compare the actual candidate characters.',offset);if(a[windowStart+offset]!==p[offset])break;offset++;}if(offset===m){matches.push(start);emit('matches.append(start)','Every character agrees: save a real match.');}else{collisions++;emit('collisions += 1','Same hash, different characters: reject this collision.');}}if(start+m<n){wh=mod((wh-a[start].codePointAt(0)*power)*base+a[start+m].codePointAt(0));windowStart=start+1;emit('window_hash = ((window_hash - ord(text[start]) * power) * base + ord(text[start + m])) % modulus','Remove outgoing leading contribution, shift, and append the incoming character.');}}
    emit('return {"matches": matches, "hash_hits": hash_hits, "verified_chars": verified_chars, "collisions": collisions}','Verification makes every returned match exact; fixed hash parameters do not guarantee linear worst-case time.',null,{finished:true,result:{matches,hash_hits:hashHits,verified_chars:verifiedChars,collisions}});return t.steps;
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
    "optimal": "Use the rolling-hash lab implementation and verify every equal fingerprint, returning the first exact start. This can filter most character comparisons, while retaining the direct matcher’s O(NM) worst case.",
    "optimalCode": "def rabin_karp(text, pattern, modulus=101):\n    # Fixed base31, modulus>=2; verify every hash hit so collisions are harmless.\n    n, m, base = len(text), len(pattern), 31\n    if m == 0:\n        return {\"matches\": list(range(n + 1)), \"hash_hits\": 0, \"verified_chars\": 0, \"collisions\": 0}\n    if m > n:\n        return {\"matches\": [], \"hash_hits\": 0, \"verified_chars\": 0, \"collisions\": 0}\n    power = pow(base, m - 1, modulus)\n    pattern_hash, window_hash = 0, 0\n    for i in range(m):\n        pattern_hash = (pattern_hash * base + ord(pattern[i])) % modulus\n        window_hash = (window_hash * base + ord(text[i])) % modulus\n    matches, hash_hits, verified_chars, collisions = [], 0, 0, 0\n    for start in range(n - m + 1):\n        if window_hash == pattern_hash:\n            hash_hits += 1\n            offset = 0\n            while offset < m:\n                verified_chars += 1\n                if text[start + offset] != pattern[offset]:\n                    break  # A collision is not a match.\n                offset += 1\n            if offset == m:\n                matches.append(start)\n            else:\n                collisions += 1\n        if start + m < n:\n            window_hash = ((window_hash - ord(text[start]) * power) * base + ord(text[start + m])) % modulus\n    return {\"matches\": matches, \"hash_hits\": hash_hits, \"verified_chars\": verified_chars, \"collisions\": collisions}\n\ndef first_match(text,pattern):\n    positions=rabin_karp(text,pattern)[\"matches\"]\n    return positions[0] if positions else -1",
    "optimalCost": "O(NM+N+M) deterministic worst-case time with verification, O(N) all-match output plus O(1) live hash state; typically fewer direct comparisons when hits are rare. Empty pattern returns0.",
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
    "slug": "repeated-dna-sequences",
    "title": "Repeated DNA Sequences",
    "difficulty": "Medium",
    "fn": "repeated_dna",
    "problem": "Return every10-letter DNA substring appearing more than once; characters are only A,C,G,T.",
    "brute": "Count copied length10 windows in a dictionary.",
    "bruteCode": "from collections import Counter\n\ndef repeated_dna(s):\n    counts=Counter(s[i:i+10] for i in range(len(s)-9))\n    return sorted(word for word,count in counts.items() if count>1)",
    "bruteCost": "O(10N) character-copy/hash work, O(10N) stored-window upper bound and O(10R) output.",
    "optimal": "Encode each base in two bits; a20-bit rolling window identifies every length10 sequence without collisions.",
    "optimalCode": "def repeated_dna(s):\n    codes={\"A\":0,\"C\":1,\"G\":2,\"T\":3};mask=(1<<20)-1\n    value=0;seen=set();repeated=set()\n    for i,char in enumerate(s):\n        value=((value<<2)|codes[char])&mask\n        if i>=9:\n            if value in seen:repeated.add(s[i-9:i+1])\n            seen.add(value)\n    return sorted(repeated)",
    "optimalCost": "O(N+10R log(R+1)) time including sorted output, O(min(N,4^10)) integer keys plus O(10R) returned sequences. Fixed length/alphabet make encoding exact.",
    "hints": [
      "Four DNA symbols fit in two bits.",
      "A fixed10-character sequence fits exactly in20 bits."
    ],
    "trace": [
      [
        "\"AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT\"",
        "Two windows repeat",
        "AAAAACCCCC and CCCCCAAAAA"
      ],
      [
        "Fewer than10 letters",
        "No complete window",
        "[]"
      ]
    ],
    "edges": "Overlapping repeats and more than two copies; DNA alphabet is required.",
    "follow": "For arbitrary text or a longer window, use a verified hash rather than assuming fixed-width encoding stays collision-free."
  },
  {
    "slug": "longest-duplicate-substring",
    "title": "Longest Duplicate Substring",
    "difficulty": "Hard",
    "fn": "longest_duplicate",
    "problem": "Return any longest substring occurring at least twice; occurrences may overlap.",
    "brute": "Try lengths from largest down, retaining copied windows until one repeats.",
    "bruteCode": "def longest_duplicate(s):\n    for length in range(len(s)-1,0,-1):\n        seen=set()\n        for i in range(len(s)-length+1):\n            window=s[i:i+length]\n            if window in seen:return window\n            seen.add(window)\n    return \"\"",
    "bruteCost": "O(N³) copied/hash character-work upper bound, O(N²) peak stored-window characters and O(N) output.",
    "optimal": "Binary search the length; rolling hashes group candidates, and direct comparison verifies every hit. Hash collisions affect time, never correctness.",
    "optimalCode": "def longest_duplicate(s):\n    n=len(s);base=257;mod=1000000007\n    def find(length):\n        if length==0:return 0\n        high=pow(base,length-1,mod);value=0\n        for char in s[:length]:value=(value*base+ord(char))%mod\n        groups={value:[0]}\n        for start in range(1,n-length+1):\n            value=((value-ord(s[start-1])*high)*base+ord(s[start+length-1]))%mod\n            for previous in groups.get(value,[]):\n                if s[previous:previous+length]==s[start:start+length]:return start\n            groups.setdefault(value,[]).append(start)\n        return None\n    low,high=0,n-1;best=\"\"\n    while low<=high:\n        middle=(low+high)//2;start=find(middle)\n        if start is not None:best=s[start:start+middle];low=middle+1\n        else:high=middle-1\n    return best",
    "optimalCost": "With rare false hash hits, O(N log N) rolling work plus successful verification. Fixed parameters permit adversarial O(N³ log N) time; peak O(N) indices plus O(N) verification/output strings. This is a practical tradeoff, not a guaranteed worst-case speedup.",
    "hints": [
      "Existence of a duplicate is monotone in requested length.",
      "Equal fingerprints must still compare actual substrings."
    ],
    "trace": [
      [
        "\"banana\"",
        "\"ana\" repeats starting1 and3",
        "Length3"
      ],
      [
        "\"abcd\"",
        "No repeated nonempty substring",
        "Empty string"
      ]
    ],
    "edges": "Overlapping duplicates, all equal characters, hash collisions and empty input.",
    "follow": "Use a suffix array/tree for a different deterministic complexity tradeoff."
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
    "Direct prefix comparison"
  ],
  [
    "Check If a Word Occurs As a Prefix of Any Word in a Sentence",
    "Easy",
    "check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence",
    "Word-prefix prerequisite"
  ],
  [
    "Repeated String Match",
    "Medium",
    "repeated-string-match",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Repeated DNA Sequences",
    "Medium",
    "repeated-dna-sequences",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Find Beautiful Indices in the Given Array I",
    "Medium",
    "find-beautiful-indices-in-the-given-array-i",
    "Occurrence filtering"
  ],
  [
    "Remove All Occurrences of a Substring",
    "Medium",
    "remove-all-occurrences-of-a-substring",
    "Verified matching and state restoration"
  ],
  [
    "Longest Duplicate Substring",
    "Hard",
    "longest-duplicate-substring",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Shortest Palindrome",
    "Hard",
    "shortest-palindrome",
    "Exact prefix method contrast"
  ]
];
  const quiz=[
  {
    "question": "What does equal hash prove?",
    "options": [
      "Only that verification is needed",
      "The strings are identical",
      "The pattern is absent"
    ],
    "correct": 0,
    "why": "Different strings can share a fingerprint."
  },
  {
    "question": "Which outgoing contribution is removed?",
    "options": [
      "Only the raw code always",
      "Character code×base^(m-1)",
      "The entire pattern hash"
    ],
    "correct": 1,
    "why": "The outgoing character occupies the highest polynomial power."
  },
  {
    "question": "How are collisions handled?",
    "options": [
      "Return a false match",
      "Stop the whole search",
      "Reject after direct comparison"
    ],
    "correct": 2,
    "why": "Verification makes every returned occurrence exact."
  },
  {
    "question": "Is fixed-parameter worst-case time linear?",
    "options": [
      "No",
      "Always",
      "Only when the modulus is prime"
    ],
    "correct": 0,
    "why": "Many hits/collisions can require O(M) checks at each window."
  },
  {
    "question": "Why use modulus2 in the sample?",
    "options": [
      "To make every match invalid",
      "To make collisions visible",
      "To forbid Unicode"
    ],
    "correct": 1,
    "why": "A small residue space makes equal fingerprints easy to demonstrate."
  }
];
  const modes={
  "verified-hash": {
    "label": "Verified rolling hash",
    "fields": [
      "text",
      "pattern",
      "modulus"
    ]
  }
};
  const samples=[
  {
    "label": "Overlapping matches",
    "mode": "verified-hash",
    "values": {
      "text": "bananana",
      "pattern": "ana",
      "modulus": "101"
    }
  },
  {
    "label": "Deliberate hash collisions",
    "mode": "verified-hash",
    "values": {
      "text": "cac",
      "pattern": "a",
      "modulus": "2"
    }
  },
  {
    "label": "Fallback-heavy repetition",
    "mode": "verified-hash",
    "values": {
      "text": "aaaaabaaaaab",
      "pattern": "aaab",
      "modulus": "101"
    }
  },
  {
    "label": "Empty pattern",
    "mode": "verified-hash",
    "values": {
      "text": "abc",
      "pattern": "",
      "modulus": "101"
    }
  },
  {
    "label": "Unicode and a literal separator character",
    "mode": "verified-hash",
    "values": {
      "text": "🐍$a🐍$a",
      "pattern": "🐍$",
      "modulus": "101"
    }
  }
];
  window.RabinKarpLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"rabin-karp",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const a=read('text',t=>{P.text(t,24);return t;}),b=read('pattern',t=>{P.text(t,10);return t;});return record(mode,a,b,read('modulus',t=>K.integer(t,2,997)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
