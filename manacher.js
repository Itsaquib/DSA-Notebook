/* Manacher: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def palindrome_radii(text):",
    "    # Code-point indices; odd[i] includes its center; even[i] centers before i.",
    "    n = len(text)",
    "    odd, even = [0] * n, [0] * n",
    "    comparisons = 0",
    "    for radii, offset in ((odd, 1), (even, 0)):",
    "        left, right = 0, -1  # Inclusive proved palindrome, empty initially.",
    "        for i in range(n):",
    "            k = offset if i > right else min(radii[left + right - i + 1 - offset], right - i + 1)",
    "            while i - k - 1 + offset >= 0 and i + k < n:",
    "                comparisons += 1",
    "                if text[i - k - 1 + offset] != text[i + k]:",
    "                    break",
    "                k += 1",
    "            radii[i] = k",
    "            if i + k - 1 > right:",
    "                left, right = i - k + offset, i + k - 1",
    "    start, length = 0, 0",
    "    for i in range(n):",
    "        for a, size in ((i - odd[i] + 1, 2 * odd[i] - 1), (i - even[i], 2 * even[i])):",
    "            if size > length or size == length and a < start:",
    "                start, length = a, size",
    "    return {\"odd\": odd, \"even\": even, \"start\": start, \"length\": length,",
    "            \"palindrome\": text[start:start + length], \"comparisons\": comparisons}"
  ]
};
  function validate(text){P.text(text,24);}

function record(mode,text){validate(text);const chars=[...text],n=chars.length,odd=Array(n).fill(0),even=Array(n).fill(0),r=P.recorder(codes,mode);let comparisons=0;
 const frame=(offset,i,left,right,k,check=[],change=[])=>({lanes:[P.lane('Text · code-point indices',chars,check),P.lane('Odd radius · center included',odd,[],offset?change:[]),P.lane('Even radius · center before index',even,[],offset?[]:change)],variables:`${offset?'odd':'even'} center=${i}; proved inclusive box=[${left},${right}]; radius=${k}`,metrics:{'Character comparisons':comparisons}});
 r.emit('n = len(text)','Allocate separate odd and even radius arrays.',frame(1,0,0,-1,1));
 for(const[radii,offset]of [[odd,1],[even,0]]){let left=0,right=-1;for(let i=0;i<n;i++){let k=i>right?offset:Math.min(radii[left+right-i+1-offset],right-i+1);r.emit('k = offset if i > right else min(radii[left + right - i + 1 - offset], right - i + 1)','Reuse only the radius proved inside the current box.',frame(offset,i,left,right,k,[i]));
 while(i-k-1+offset>=0&&i+k<n){comparisons++;r.emit('comparisons += 1','Compare the two next outer code points.',frame(offset,i,left,right,k,[i-k-1+offset,i+k]));if(chars[i-k-1+offset]!==chars[i+k])break;k++;r.emit('k += 1','The equal pair extends this palindrome.',frame(offset,i,left,right,k));}
 radii[i]=k;r.emit('radii[i] = k','Store the exact radius for this center.',frame(offset,i,left,right,k,[],[i]));if(i+k-1>right){left=i-k+offset;right=i+k-1;r.emit('left, right = i - k + offset, i + k - 1','The proved palindrome reaches farther right.',frame(offset,i,left,right,k));}}}
 let start=0,length=0;for(let i=0;i<n;i++)for(const[a,size]of [[i-odd[i]+1,2*odd[i]-1],[i-even[i],2*even[i]]])if(size>length||size===length&&a<start){start=a;length=size;r.emit('start, length = a, size','Keep the longest palindrome, breaking ties by earliest start.',frame(1,i,start,start+length-1,0));}
 const result={odd,even,start,length,palindrome:chars.slice(start,start+length).join(''),comparisons};r.emit('return {"odd": odd, "even": even, "start": start, "length": length,','Return both radius arrays and one longest palindrome.',{...frame(1,0,start,start+length-1,0),variables:`Selected half-open interval=[${start},${start+length}); length=${length}; both radius arrays are final`,lanes:[...frame(1,0,0,0,0).lanes,P.lane('Longest palindrome',[result.palindrome]),P.lane('Start / length',[start,length])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "title": "Valid Palindrome",
    "difficulty": "Easy",
    "slug": "valid-palindrome",
    "problem": "For an ASCII string s, ignore non-alphanumeric characters and letter case, then decide whether the remaining characters read the same in both directions. Empty cleaned text is a palindrome.",
    "hints": [
      "The next meaningful character can come from either end.",
      "Can two indices skip punctuation without allocating a cleaned copy?"
    ],
    "brute": "Build a lowercase list of meaningful characters and compare it with its reversal. This is a simple baseline; a deque could also consume that cleaned sequence from both ends, but still needs linear copied storage.",
    "bruteCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    cleaned = [char.lower() for char in s if char.isalnum()]\n    return cleaned == cleaned[::-1]",
    "bruteCost": "O(n) time and O(n) auxiliary storage for the filtered list and its reverse, plus one boolean output. ASCII validation is another linear scan; it does not change the bound.",
    "optimal": "Move left/right indices inward, skipping punctuation on each side, then compare lowercase characters. Every index advances monotonically; this keeps the two-ended reasoning while removing the copied sequence.",
    "optimalCode": "def valid_palindrome(s):\n    if not s.isascii():\n        raise ValueError(\"this example expects ASCII text\")\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True",
    "optimalCost": "O(n) time and O(1) auxiliary space for indices, with one boolean output. Under the ASCII contract, each character check/lowercase conversion has constant cost; the improvement is space, not asymptotic time.",
    "trace": [
      [
        "\"A, b a!\"",
        "Skip !; compare A with a",
        "Match"
      ],
      [
        "Middle region \", b \"",
        "Skip comma/spaces; only b remains",
        "True"
      ],
      [
        "\"race a car\"",
        "Cleaned text is raceacar",
        "An unequal pair gives False"
      ]
    ],
    "edges": "Empty strings, punctuation only, one character, mixed case, and digits. This example rejects non-ASCII text rather than silently choosing a Unicode normalization or case-expansion policy; the numeric lab instead compares exact integer values.",
    "follow": "A deque is useful when values arrive or leave at endpoints. If all text is already indexable, two pointers can avoid constructing a deque; neither approach needs the values to be sorted.",
    "fn": "valid_palindrome"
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
    "slug": "longest-palindromic-substring",
    "title": "Longest Palindromic Substring",
    "difficulty": "Medium",
    "fn": "longest_palindrome",
    "problem": "Return one longest palindromic substring. This wrapper accepts empty text and breaks ties by earliest start; code-point equality is exact.",
    "brute": "Expand at every odd and even center, keeping the earliest longest interval.",
    "bruteCode": "def longest_palindrome(s):\n    best_start = best_length = 0\n    for center in range(len(s)):\n        for left,right in ((center,center),(center-1,center)):\n            while left>=0 and right<len(s) and s[left]==s[right]:\n                size=right-left+1\n                if size>best_length or size==best_length and left<best_start:\n                    best_start,best_length=left,size\n                left-=1;right+=1\n    return s[best_start:best_start+best_length]",
    "bruteCost": "O(N²) time worst case on equal text, O(1) local bounds plus O(L) returned string.",
    "optimal": "Manacher computes all radii once; return its earliest longest interval.",
    "optimalCode": "def palindrome_radii(text):\n    # Code-point indices; odd[i] includes its center; even[i] centers before i.\n    n = len(text)\n    odd, even = [0] * n, [0] * n\n    comparisons = 0\n    for radii, offset in ((odd, 1), (even, 0)):\n        left, right = 0, -1  # Inclusive proved palindrome, empty initially.\n        for i in range(n):\n            k = offset if i > right else min(radii[left + right - i + 1 - offset], right - i + 1)\n            while i - k - 1 + offset >= 0 and i + k < n:\n                comparisons += 1\n                if text[i - k - 1 + offset] != text[i + k]:\n                    break\n                k += 1\n            radii[i] = k\n            if i + k - 1 > right:\n                left, right = i - k + offset, i + k - 1\n    start, length = 0, 0\n    for i in range(n):\n        for a, size in ((i - odd[i] + 1, 2 * odd[i] - 1), (i - even[i], 2 * even[i])):\n            if size > length or size == length and a < start:\n                start, length = a, size\n    return {\"odd\": odd, \"even\": even, \"start\": start, \"length\": length,\n            \"palindrome\": text[start:start + length], \"comparisons\": comparisons}\n\ndef longest_palindrome(s):\n    return palindrome_radii(s)[\"palindrome\"]",
    "optimalCost": "O(N) character work and O(N) radius memory, plus O(L) returned substring.",
    "hints": [
      "Odd and even centers have different boundaries.",
      "Reuse a reflected radius only inside a proved palindrome."
    ],
    "trace": [
      [
        "babad",
        "aba and bab both length3",
        "Choose earliest bab"
      ],
      [
        "cbbd",
        "Even center expands across bb",
        "Return bb"
      ]
    ],
    "edges": "Empty text, even centers, all equal, and Unicode code points.",
    "follow": "Count all palindromic intervals using the same radii."
  },
  {
    "slug": "palindromic-substrings",
    "title": "Palindromic Substrings",
    "difficulty": "Medium",
    "fn": "count_palindromes",
    "problem": "Count nonempty palindromic substrings by occurrence interval, so equal contents at different positions count separately.",
    "brute": "Enumerate every nonempty slice and compare with its reversal.",
    "bruteCode": "def count_palindromes(s):\n    return sum(s[i:j]==s[i:j][::-1] for i in range(len(s)) for j in range(i+1,len(s)+1))",
    "bruteCost": "O(N³) copied/comparison work worst case and O(N) peak temporary slices.",
    "optimal": "Every radius unit at a center adds exactly one palindrome; sum both radius arrays.",
    "optimalCode": "def palindrome_radii(text):\n    # Code-point indices; odd[i] includes its center; even[i] centers before i.\n    n = len(text)\n    odd, even = [0] * n, [0] * n\n    comparisons = 0\n    for radii, offset in ((odd, 1), (even, 0)):\n        left, right = 0, -1  # Inclusive proved palindrome, empty initially.\n        for i in range(n):\n            k = offset if i > right else min(radii[left + right - i + 1 - offset], right - i + 1)\n            while i - k - 1 + offset >= 0 and i + k < n:\n                comparisons += 1\n                if text[i - k - 1 + offset] != text[i + k]:\n                    break\n                k += 1\n            radii[i] = k\n            if i + k - 1 > right:\n                left, right = i - k + offset, i + k - 1\n    start, length = 0, 0\n    for i in range(n):\n        for a, size in ((i - odd[i] + 1, 2 * odd[i] - 1), (i - even[i], 2 * even[i])):\n            if size > length or size == length and a < start:\n                start, length = a, size\n    return {\"odd\": odd, \"even\": even, \"start\": start, \"length\": length,\n            \"palindrome\": text[start:start + length], \"comparisons\": comparisons}\n\ndef count_palindromes(s):\n    r=palindrome_radii(s)\n    return sum(r[\"odd\"])+sum(r[\"even\"])",
    "optimalCost": "O(N) time and O(N) radius arrays; scalar count uses growing integer bits.",
    "hints": [
      "Count intervals, not distinct strings.",
      "A radius k encodes k nested palindromes at its center."
    ],
    "trace": [
      [
        "aaa",
        "3 singletons,2 pairs,1 triple",
        "Count6"
      ],
      [
        "abc",
        "Only singletons",
        "Count3"
      ]
    ],
    "edges": "Empty text counts0; repeated contents count at every interval.",
    "follow": "Find the longest palindrome restricted to a query range."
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
    "Valid Palindrome",
    "Easy",
    "valid-palindrome",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Valid Palindrome II",
    "Easy",
    "valid-palindrome-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest Palindrome",
    "Easy",
    "longest-palindrome",
    "Contrast rearranging letter counts with contiguous palindrome radii"
  ],
  [
    "Palindrome Linked List",
    "Easy",
    "palindrome-linked-list",
    "Apply symmetry with pointer reversal rather than random-access radii"
  ],
  [
    "Longest Palindromic Substring",
    "Medium",
    "longest-palindromic-substring",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Palindromic Substrings",
    "Medium",
    "palindromic-substrings",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Palindrome Partitioning",
    "Medium",
    "palindrome-partitioning",
    "Enumerate partitions and separate output cost from palindrome testing"
  ],
  [
    "Break a Palindrome",
    "Medium",
    "break-a-palindrome",
    "Use a greedy objective rather than longest-substring search"
  ],
  [
    "Shortest Palindrome",
    "Hard",
    "shortest-palindrome",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Palindrome Pairs",
    "Hard",
    "palindrome-pairs",
    "Combine palindrome prefix/suffix tests with exact word matching"
  ]
];
  const quiz=[
  {
    "question": "What is even[2] for abba?",
    "options": [
      "2",
      "1",
      "4"
    ],
    "correct": 0,
    "why": "The radius counts two matched pairs around the gap before index 2."
  },
  {
    "question": "Why clip the mirror?",
    "options": [
      "The mirror is always exact",
      "Outside the proved box is unknown",
      "To remove duplicate letters"
    ],
    "correct": 1,
    "why": "Reflection proves equality only within the current palindrome."
  },
  {
    "question": "How many palindrome intervals does aaaa have?",
    "options": [
      "4",
      "16",
      "10"
    ],
    "correct": 2,
    "why": "Sum odd and even radii: 4+3+2+1 intervals."
  },
  {
    "question": "What does empty text return?",
    "options": [
      "Length zero and empty arrays",
      "One imaginary center",
      "An exception"
    ],
    "correct": 0,
    "why": "There are no real centers to process."
  },
  {
    "question": "What is the radius computation cost?",
    "options": [
      "O(1) total memory",
      "O(N) time and O(N) memory",
      "Always O(N²)"
    ],
    "correct": 1,
    "why": "The right frontier grows linearly in each of two passes."
  }
];
  const modes={
  "trace": {
    "label": "Odd and even palindrome radii",
    "fields": [
      "text"
    ]
  }
};
  const samples=[
  {
    "label": "Odd and even centers",
    "mode": "trace",
    "values": {
      "text": "abacabba"
    }
  },
  {
    "label": "All equal",
    "mode": "trace",
    "values": {
      "text": "aaaaa"
    }
  },
  {
    "label": "Unicode and separators",
    "mode": "trace",
    "values": {
      "text": "🐍$a$🐍"
    }
  },
  {
    "label": "Empty text",
    "mode": "trace",
    "values": {
      "text": ""
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('text',t=>{P.text(t,24);return t;})];}
  window.ManacherLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"palindrome_radii"};
  function boot(){K.mount({id:"manacher",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('text',t=>{P.text(t,24);return t;}));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
