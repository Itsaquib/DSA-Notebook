/* Bloom filter: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def run_bloom(size, hashes, commands):",
    "    # Deterministic teaching hashes; not cryptographic or independent random hashes.",
    "    bits, answers, positions = [0] * size, [], []",
    "    def indices(word):",
    "        first = second = 0",
    "        for char in word:",
    "            first = (17 * first + ord(char)) % size",
    "            second = (31 * second + ord(char)) % size",
    "        return [(first + i * second) % size for i in range(hashes)]",
    "    for op, word in commands:",
    "        places = indices(word)",
    "        positions.append(places)",
    "        if op == \"add\":",
    "            for place in places:",
    "                bits[place] = 1",
    "        else:",
    "            answers.append(all(bits[place] for place in places))",
    "    return {\"bits\": bits, \"answers\": answers, \"positions\": positions}"
  ]
};
  function validate(m,k,a){P.whole(m,1,32);P.whole(k,1,4);if(!Array.isArray(a)||a.length>16||a.some(c=>!Array.isArray(c)||c.length!==2||!['add','check'].includes(c[0])))throw new Error('Use up to 16 ["add",word] or ["check",word] commands.');for(const c of a)P.text(c[1],12);}

function record(mode,size,hashes,commands){validate(size,hashes,commands);const bits=Array(size).fill(0),answers=[],positions=[],r=P.recorder(codes,mode);const state=(places=[])=>({lanes:[P.lane('Bloom bits · bit one is not proof of membership',bits,places),P.lane('Membership answers · False=absent, True=maybe',answers),P.lane('Hash positions for each command',positions)],variables:`m=${size}; k=${hashes}`});r.emit('bits, answers, positions = [0] * size, [], []','Allocate all-zero bits; this ordinary filter has no deletion.',state());for(const[op,word]of commands){let first=0,second=0;for(const char of [...word]){first=(17*first+char.codePointAt(0))%size;second=(31*second+char.codePointAt(0))%size;}const places=Array.from({length:hashes},(_,i)=>(first+i*second)%size);positions.push(places);r.emit('positions.append(places)',`Hash ${JSON.stringify(word)} to ${places.join(', ')}; repeated positions are possible.`,state(places));if(op==='add'){for(const place of places){bits[place]=1;r.emit('bits[place] = 1','Set this bit without clearing any existing evidence.',state([place]));}}else{answers.push(places.every(place=>bits[place]===1));r.emit('answers.append(all(bits[place] for place in places))','Any zero proves absence; all ones mean only maybe present.',state(places));}}r.emit('return {"bits": bits, "answers": answers, "positions": positions}','Inserted words cannot be false negatives while bits and hashes remain unchanged.',{...state(),finished:true,result:{bits,answers,positions}});return r.steps;
}
  const solutions=[
  {
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return True if any integer appears more than once. Return False if every value is distinct. For [4, 1, 4], return True.",
    "hints": [
      "Comparing every pair repeats the search for values you have already visited.",
      "Remember previous values in a set: a collection that keeps one copy of each value."
    ],
    "brute": "Compare each value with every later value. Return as soon as a matching pair is found.",
    "bruteCode": "def contains_duplicate_brute(nums):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                return True\n    return False",
    "bruteCost": "Worst-case O(n²) time when all values are distinct: n(n − 1)/2 comparisons. O(1) auxiliary space. An early match can make the best case O(1).",
    "optimal": "Exact comparison: this problem needs confirmed answers, so Bloom maybes alone are insufficient. A hash set uses a calculation to choose where values belong, allowing expected constant-time membership checks. Before storing each value, ask whether it has appeared already. This buys faster expected time by using more memory.",
    "optimalCode": "def contains_duplicate(nums):\n    seen = set()            # Start with no remembered values.\n    for value in nums:\n        if value in seen:   # Expected O(1) membership check.\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time and O(n) auxiliary space. Hash collisions, where different values compete for storage locations, can make the worst-case total O(n²); do not call this an unconditional worst-case linear bound.",
    "trace": [
      [
        "Read 4",
        "4 is new",
        "seen = {4}"
      ],
      [
        "Read 1",
        "1 is new",
        "seen = {4, 1}"
      ],
      [
        "Read 4",
        "4 is already present",
        "return True"
      ]
    ],
    "edges": "Empty and one-item lists return False. Negative values and zero work normally. The list is not changed.",
    "follow": "If extra memory is restricted, sorting first and comparing neighbors is another tradeoff. Include the sort’s time and memory costs.",
    "fn": "contains_duplicate",
    "bruteFn": "contains_duplicate_brute"
  },
  {
    "fn": "intersection",
    "title": "Intersection of Two Arrays",
    "difficulty": "Easy",
    "slug": "intersection-of-two-arrays",
    "problem": "Return each integer shared by two lists exactly once; output order may be arbitrary, and inputs stay unchanged.",
    "brute": "Scan the second list for every first-list value, and scan the output to avoid duplicates.",
    "bruteCode": "def intersection(left, right):\n    # Scan the second list for every first-list value, and scan the output to avoid duplicates.\n    result = []\n    for value in left:\n        if value in right and value not in result:\n            result.append(value)\n    return result",
    "bruteCost": "O(nm+n²) worst-case time for list membership scans; O(r) returned values and O(1) additional working state.",
    "optimal": "Exact comparison: this problem needs confirmed answers, so Bloom maybes alone are insufficient. Convert each input to a set and intersect memberships; equal values occur only once in the result.",
    "optimalCode": "def intersection(left, right):\n    # Convert each input to a set and intersect memberships; equal values occur only once in the result.\n    a, b = set(left), set(right)\n    return list(a & b)  # No order guarantee is needed.",
    "optimalCost": "Expected O(n+m) time, O(u+v) auxiliary unique-value storage, and O(r) output. Hash degradation can make building/searching quadratic; keys are fixed-size integers.",
    "hints": [
      "Do duplicate occurrences belong in this answer?",
      "Use membership to avoid scanning the full opposite list repeatedly."
    ],
    "trace": [
      [
        "[1,2,2] and [2,2,3]",
        "Unique memberships share only 2",
        "[2]"
      ],
      [
        "Empty left list",
        "No shared value",
        "[]"
      ]
    ],
    "edges": "Empty, duplicates, zeros and negatives. Compare answer membership, not native set iteration order.",
    "follow": "A multiset intersection would retain minimum occurrence counts and needs counts, not just sets."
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
    "optimal": "Exact comparison: this problem needs confirmed answers, so Bloom maybes alone are insufficient. Encode each base in two bits; a20-bit rolling window identifies every length10 sequence without collisions.",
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
    "title": "Group Anagrams",
    "difficulty": "Medium",
    "slug": "group-anagrams",
    "problem": "Group strings that contain the same letters with the same multiplicities. For the improved 26-slot key, inputs are guaranteed to contain only lowercase English letters; group order does not matter.",
    "hints": [
      "Anagrams have the same sorted letter sequence.",
      "For a fixed alphabet, a tuple of letter counts is another signature."
    ],
    "brute": "Sort each word to make its dictionary key, then append it to that key’s group. This is a straightforward baseline that also works for general code-point text.",
    "bruteCode": "def group_anagrams(words):\n    groups = {}\n    for word in words:\n        key = \"\".join(sorted(word))\n        groups.setdefault(key, []).append(word)\n    return list(groups.values())",
    "bruteCost": "O(m + sum(lᵢ log(lᵢ + 1))) expected time for m words of lengths lᵢ, including key processing. Key storage can use O(L + m) auxiliary space for total text length L; output has O(m) references and reuses input strings.",
    "optimal": "Exact comparison: this problem needs confirmed answers, so Bloom maybes alone are insufficient. For lowercase a..z, count 26 letters and use the count tuple as a key. A tuple is an immutable sequence that can serve as a dictionary key, unlike a mutable list.",
    "optimalCode": "def group_anagrams(words):\n    groups = {}\n    for word in words:\n        counts = [0] * 26\n        for char in word:\n            counts[ord(char) - ord(\"a\")] += 1\n        key = tuple(counts)  # Immutable signature.\n        groups.setdefault(key, []).append(word)\n    return list(groups.values())",
    "optimalCost": "O(L + 26m) expected time and O(26g) stored-key auxiliary words for g distinct groups, plus constant-sized working counts. Output uses O(m + g) references; input strings are reused, and keys/output lists coexist at peak.",
    "trace": [
      [
        "eat, tea, tan, ate, nat, bat",
        "eat/tea/ate share the same 26 counts",
        "group eat,tea,ate"
      ],
      [
        "tan and nat",
        "same counts a:1,n:1,t:1",
        "second group"
      ],
      [
        "bat",
        "different counts",
        "third group"
      ]
    ],
    "edges": "[] returns []; empty strings group together; duplicates remain in the output. Uppercase letters and general Unicode are outside the 26-slot method’s contract.",
    "follow": "For arbitrary text, use sorted code points or a hashable representation of a frequency map instead of indexing a 26-slot list.",
    "fn": "group_anagrams"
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
    "optimal": "Exact comparison: this problem needs confirmed answers, so Bloom maybes alone are insufficient. Binary search the length; rolling hashes group candidates, and direct comparison verifies every hit. Hash collisions affect time, never correctness.",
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
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Intersection of Two Arrays",
    "Easy",
    "intersection-of-two-arrays",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Anagram",
    "Easy",
    "valid-anagram",
    "Exact counts cannot be replaced by maybe membership"
  ],
  [
    "Isomorphic Strings",
    "Easy",
    "isomorphic-strings",
    "Equality of mapping relationships needs exact verification"
  ],
  [
    "Repeated DNA Sequences",
    "Medium",
    "repeated-dna-sequences",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Group Anagrams",
    "Medium",
    "group-anagrams",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest Consecutive Sequence",
    "Medium",
    "longest-consecutive-sequence",
    "False positive membership would corrupt sequence boundaries"
  ],
  [
    "Repeated String Match",
    "Medium",
    "repeated-string-match",
    "Compare candidate fingerprints with exact text checks"
  ],
  [
    "Longest Duplicate Substring",
    "Hard",
    "longest-duplicate-substring",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Minimum Window Substring",
    "Hard",
    "minimum-window-substring",
    "Exact multiplicities are essential to window validity"
  ]
];
  const quiz=[
  {
    "question": "What does True mean?",
    "options": [
      "Maybe present",
      "Definitely inserted",
      "Definitely absent"
    ],
    "correct": 0,
    "why": "Shared bits can make an uninserted key pass."
  },
  {
    "question": "Can an inserted key become False without changes?",
    "options": [
      "Always",
      "No",
      "Only for Unicode"
    ],
    "correct": 1,
    "why": "All of its positions were set during insertion."
  },
  {
    "question": "Why not delete by clearing bits?",
    "options": [
      "It is too slow",
      "Only packed bits can delete",
      "Other keys may share them"
    ],
    "correct": 2,
    "why": "Clearing shared evidence can create false negatives."
  },
  {
    "question": "Does m=1 allow false positives?",
    "options": [
      "Yes, after one insertion",
      "No",
      "Only with four hashes"
    ],
    "correct": 0,
    "why": "Every word maps to the same single bit."
  },
  {
    "question": "Does the ideal probability formula prove this toy rate?",
    "options": [
      "Yes",
      "No",
      "Only when m is prime"
    ],
    "correct": 1,
    "why": "Independent uniform hashing is an additional assumption."
  }
];
  const modes={
  "trace": {
    "label": "Insert and maybe-membership",
    "fields": [
      "size",
      "hashes",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Inserted words stay maybe present",
    "mode": "trace",
    "values": {
      "size": "16",
      "hashes": "3",
      "commands": "[[\"add\", \"cat\"], [\"check\", \"cat\"], [\"check\", \"dog\"], [\"add\", \"dog\"], [\"check\", \"dog\"]]"
    }
  },
  {
    "label": "Deliberate false positive",
    "mode": "trace",
    "values": {
      "size": "1",
      "hashes": "2",
      "commands": "[[\"add\", \"cat\"], [\"check\", \"dog\"]]"
    }
  },
  {
    "label": "Empty and Unicode words",
    "mode": "trace",
    "values": {
      "size": "16",
      "hashes": "3",
      "commands": "[[\"check\", \"\"], [\"add\", \"\"], [\"check\", \"\"], [\"add\", \"🐍\"], [\"check\", \"🐍\"]]"
    }
  },
  {
    "label": "No commands",
    "mode": "trace",
    "values": {
      "size": "16",
      "hashes": "3",
      "commands": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('size',t=>K.integer(t,1,32)),read('hashes',t=>K.integer(t,1,4)),read('commands',t=>{const a=P.json(t);validate(1,1,a);return a;})];}
  window.BloomFilterLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"run_bloom"};
  function boot(){K.mount({id:"bloom-filter",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('size',t=>K.integer(t,1,32)),read('hashes',t=>K.integer(t,1,4)),read('commands',t=>{const a=P.json(t);validate(1,1,a);return a;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
