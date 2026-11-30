/* Python-style Unicode code-point traces; no runtime dependencies or remote assets. */
(() => {
  'use strict';
  function parseText(value, limit = 24, label = 'Text') {
    if (typeof value !== 'string') throw new Error(`${label} must be text.`);
    const chars = Array.from(value);
    if (chars.some(c => c.length === 1 && /[\uD800-\uDFFF]/.test(c))) throw new Error(`${label} contains an incomplete Unicode surrogate; enter complete characters.`);
    if (chars.length > limit) throw new Error(`${label} supports up to ${limit} Unicode code points in this playground.`);
    return chars;
  }
  function parseInteger(value, allowBlank = false) {
    const raw = String(value).trim();
    if (allowBlank && raw === '') return null;
    if (!/^-?\d+$/.test(raw) || Math.abs(Number(raw)) > 50) throw new Error('Use a whole-number index from -50 to 50. Slice bounds may be blank for Python defaults.');
    return Number(raw);
  }
  function validateIndex(index, length) {
    if (!Number.isInteger(index) || index < -length || index >= length || length === 0) throw new Error(length ? `Index must be from ${-length} through ${length - 1} for ${length} code points.` : 'The text is empty, so there is no valid index. Try slicing, searching, or the palindrome check.');
    return index < 0 ? length + index : index;
  }
  function sliceIndexes(length, start, stop, step) {
    if (step === null) step = 1;
    if (!Number.isInteger(step) || step === 0 || Math.abs(step) > 50) throw new Error('Slice step must be a nonzero integer from -50 to 50; blank means 1.');
    if ([start, stop].some(v => v !== null && (!Number.isInteger(v) || Math.abs(v) > 50))) throw new Error('Slice bounds must be integers from -50 to 50 or blank.');
    const low = step > 0 ? 0 : -1, high = step > 0 ? length : length - 1;
    function bound(value, fallback) {
      if (value === null) return fallback;
      if (value < 0) value += length;
      return Math.min(high, Math.max(low, value));
    }
    const first = bound(start, step > 0 ? 0 : length - 1), end = bound(stop, step > 0 ? length : -1);
    const indexes = [];
    for (let i = first; step > 0 ? i < end : i > end; i += step) indexes.push(i);
    return indexes;
  }
  function displayChar(char) {
    if (char === ' ') return '␠';
    if (/^[\p{Cf}\p{Zl}\p{Zp}]$/u.test(char)) return `U+${char.codePointAt(0).toString(16).toUpperCase()}`;
    if (/^\p{M}$/u.test(char)) return `◌${char}`;
    if (/[\u0000-\u001F\u007F-\u009F]/.test(char)) return JSON.stringify(char).slice(1, -1);
    return char;
  }
  const algorithms = {
    read: { code: ['def read_at(text, index):', '    return text[index]  # Negative indexes count from the end.'] },
    slice: { code: ['def take_slice(text, start=None, stop=None, step=None):', '    indexes = range(*slice(start, stop, step).indices(len(text)))', '    parts = []', '    for i in indexes:', '        parts.append(text[i])', '    return "".join(parts)'], note: 'This explicit copy loop matches text[start:stop:step].' },
    replace: { code: ['def replace_at(text, index, replacement):', '    if not -len(text) <= index < len(text):', '        raise IndexError("index outside text")', '    chars = list(text)  # A mutable working list.', '    chars[index] = replacement  # Contract: one code point.', '    return "".join(chars)'] },
    palindrome: { code: ['def is_palindrome(text):', '    left, right = 0, len(text) - 1', '    while left < right:', '        if text[left] != text[right]:', '            return False', '        left += 1', '        right -= 1', '    return True'] },
    search: { code: ['def find_first(text, pattern):', '    if not pattern:', '        return 0', '    for start in range(len(text) - len(pattern) + 1):', '        matched = 0', '        while matched < len(pattern):', '            if text[start + matched] != pattern[matched]:', '                break', '            matched += 1', '        if matched == len(pattern):', '            return start', '    return -1'] }
  };
  function record(name, text, options = {}) {
    if (!Object.hasOwn(algorithms, name)) throw new Error('Choose one of the five string operations.');
    const chars = parseText(text), steps = [];
    let copied = 0, comparisons = 0, writes = 0;
    const add = (line, caption, state = {}) => {
      steps.push({ array: [...chars], line, caption, result: state.result, finished: Boolean(state.finished), copied, comparisons, writes,
        variables: state.variables || '', metrics: { 'Code-point copies to working storage': copied, 'Character comparisons': comparisons, 'Working-list replacements': writes },
        lanes: [{ label: 'Original Python string · code-point indexes · unchanged', values: chars.map(displayChar), labels: chars.map((_, i) => `index ${i}`), checking: [...(state.checking || [])], done: [...(state.done || [])], emptyMessage: '"" · empty text has zero code points' },
          ...(state.pattern ? [{ label: 'Pattern · code-point indexes', values: state.pattern.map(displayChar), checking: [...(state.patternChecking || [])], done: [...(state.patternDone || [])], emptyMessage: '"" · empty pattern' }] : []),
          ...(state.working ? [{ label: state.workingLabel || 'New working list · original string is unchanged', values: state.working.map(displayChar), changing: [...(state.changing || [])], done: [...(state.workingDone || [])], emptyMessage: '[] · no copied code points yet' }] : [])] });
    };
    const all = chars.map((_, i) => i);
    if (name === 'read') {
      const i = validateIndex(options.index, chars.length);
      add(1, `Index ${options.index} refers to code-point position ${i}.`, { checking: [i] });
      add(2, `Return ${JSON.stringify(chars[i])}. Read one code point without changing the string.`, { done: [i], result: chars[i], finished: true });
    }
    if (name === 'slice') {
      const start = options.start ?? null, stop = options.stop ?? null, step = options.step ?? null;
      const indexes = sliceIndexes(chars.length, start, stop, step), parts = [];
      add(1, 'Build a new string from a selected range. Omitted bounds use Python defaults.');
      add(2, `Normalize the slice: visit indexes ${indexes.length ? indexes.join(', ') : '(none)'}.`, { variables: `start=${start === null ? 'None' : start}, stop=${stop === null ? 'None' : stop}, step=${step === null ? 'None' : step}` });
      add(3, 'Create an empty working list.', { working: parts });
      for (const i of indexes) {
        add(4, `Visit source index ${i}. The stop position is excluded.`, { checking: [i], working: parts });
        parts.push(chars[i]); copied++;
        add(5, `Copy ${JSON.stringify(chars[i])} into the next result position.`, { checking: [i], working: parts, changing: [parts.length - 1] });
      }
      add(6, `Join the ${parts.length} collected code points: ${JSON.stringify(parts.join(''))}.`, { done: indexes, working: parts, workingDone: parts.map((_, i) => i), result: parts.join(''), finished: true });
    }
    if (name === 'replace') {
      const i = validateIndex(options.index, chars.length), replacement = parseText(options.replacement, 1, 'Replacement');
      if (replacement.length !== 1) throw new Error('Replacement must contain exactly one Unicode code point, such as x or 😊.');
      const working = [];
      add(1, 'Make a new string with one changed code point. The source stays unchanged.');
      add(2, `Index ${options.index} is valid and refers to position ${i}.`, { checking: [i] });
      for (let j = 0; j < chars.length; j++) {
        working.push(chars[j]); copied++;
        add(4, `list(text) copies code point ${j} into a mutable list.`, { checking: [j], working, changing: [j] });
      }
      working[i] = replacement[0]; writes++;
      add(5, `Replace working-list position ${i} with ${JSON.stringify(replacement[0])}.`, { working, changing: [i], checking: [i] });
      add(6, `Join into a new string: ${JSON.stringify(working.join(''))}.`, { done: all, working, workingDone: all, result: working.join(''), finished: true });
    }
    if (name === 'palindrome') {
      let left = 0, right = chars.length - 1; const done = [];
      add(1, 'Check exact code-point equality; case, punctuation, and spaces matter.');
      add(2, 'Place endpoints at the two ends.', { variables: `left=${left}, right=${right}` });
      while (left < right) {
        add(3, 'There is still an unchecked pair.', { checking: [left, right], done, variables: `left=${left}, right=${right}` });
        comparisons++; add(4, `Compare ${JSON.stringify(chars[left])} with ${JSON.stringify(chars[right])}.`, { checking: [left, right], done });
        if (chars[left] !== chars[right]) { add(5, 'This pair differs. Return False.', { checking: [left, right], done, result: false, finished: true }); return steps; }
        done.push(left, right); left++;
        add(6, 'The pair matched; advance the left endpoint.', { done, variables: `left=${left}, right=${right}` });
        right--; add(7, 'Move the right endpoint inward.', { done, variables: `left=${left}, right=${right}` });
      }
      add(8, 'All mirrored pairs match. Empty and one-code-point strings also return True.', { done: all, result: true, finished: true });
    }
    if (name === 'search') {
      const pattern = parseText(options.pattern, 12, 'Pattern');
      const patternState = state => ({ pattern, ...state });
      add(1, 'Find the first starting index whose whole pattern matches.', patternState({}));
      add(2, 'Is the pattern empty?', patternState({}));
      if (!pattern.length) { add(3, 'The empty pattern occurs at index 0, including in empty text.', patternState({ result: 0, finished: true })); return steps; }
      for (let start = 0; start <= chars.length - pattern.length; start++) {
        add(4, `Try starting at index ${start}.`, patternState({ checking: [start] }));
        let matched = 0;
        add(5, 'No code points matched yet.', patternState({ variables: `start=${start}, matched=0` }));
        while (matched < pattern.length) {
          add(6, 'There is another pattern code point to compare.', patternState({ checking: [start + matched], patternChecking: [matched] }));
          comparisons++; add(7, `Compare source ${JSON.stringify(chars[start + matched])} and pattern ${JSON.stringify(pattern[matched])}.`, patternState({ checking: [start + matched], patternChecking: [matched] }));
          if (chars[start + matched] !== pattern[matched]) { add(8, 'Mismatch: stop this candidate and try the next start.', patternState({ checking: [start + matched], patternChecking: [matched] })); break; }
          matched++; add(9, `Matched prefix length becomes ${matched}.`, patternState({ done: Array.from({length:matched}, (_,i)=>start+i), patternDone: Array.from({length:matched}, (_,i)=>i) }));
        }
        add(10, `Did all ${pattern.length} pattern code points match?`, patternState({ variables: `start=${start}, matched=${matched}` }));
        if (matched === pattern.length) { add(11, `First match starts at code-point index ${start}.`, patternState({ done: Array.from({length:matched}, (_,i)=>start+i), patternDone: pattern.map((_,i)=>i), result: start, finished: true })); return steps; }
      }
      add(12, 'No complete match exists. Return -1.', patternState({ done: all, result: -1, finished: true }));
    }
    return steps;
  }
  const solutions = [
  {
    "title": "Valid Anagram",
    "difficulty": "Easy",
    "slug": "valid-anagram",
    "problem": "Return whether s and t use the same code points with the same counts, ignoring their order. Our function also accepts general Unicode code points; case and normalization are unchanged.",
    "hints": [
      "Order can be removed by sorting.",
      "A frequency map records how many copies of each code point remain."
    ],
    "brute": "Sort both strings and compare their code-point lists. Equal lengths are necessary before any work.",
    "bruteCode": "def is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    return sorted(s) == sorted(t)",
    "bruteCost": "O(n log n) worst-case time for equal length n and O(n) auxiliary space for the sorted lists; scalar output. Unequal lengths return immediately.",
    "optimal": "Count code points in s, then spend those counts while scanning t. Reject a code point if none remain; equal lengths ensure nothing is left over when all spends succeed.",
    "optimalCode": "def is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for char in s:\n        counts[char] = counts.get(char, 0) + 1\n    for char in t:\n        if counts.get(char, 0) == 0:\n            return False\n        counts[char] -= 1\n    return True",
    "optimalCost": "O(n) expected time using expected O(1) dictionary actions, O(d) auxiliary space for d distinct code points, and scalar output. Worst-case hash collisions can degrade the time.",
    "trace": [
      [
        "s=abb, t=bab",
        "count a:1, b:2",
        "same lengths"
      ],
      [
        "spend b, then a",
        "counts a:0, b:1",
        "still valid"
      ],
      [
        "spend final b",
        "all counts zero",
        "True"
      ]
    ],
    "edges": "Two empty strings are anagrams. Repeated characters require multiplicities; é and e plus a combining accent differ unless normalization is explicitly required.",
    "follow": "With guaranteed lowercase English letters, a 26-count list avoids hashing. Do not silently apply that restriction to arbitrary Unicode text."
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
    "follow": "For a huge stream of words, keep only the current common prefix and shorten it as each new word arrives; count any slicing copies."
  },
  {
    "title": "String Compression",
    "difficulty": "Medium",
    "slug": "string-compression",
    "problem": "Given a mutable list of single characters, compress each consecutive run into its character followed by its decimal count when greater than 1. Write the result into the first k positions and return k; the suffix is irrelevant.",
    "hints": [
      "This problem gives a mutable character list, not a Python str.",
      "The compressed prefix never needs to overtake the unread input."
    ],
    "brute": "Build a separate output list of run characters and decimal counts, then copy it into the original prefix. This is simple but keeps another O(n)-size list.",
    "bruteCode": "def compress(chars):\n    output = []\n    read = 0\n    while read < len(chars):\n        end = read + 1\n        while end < len(chars) and chars[end] == chars[read]:\n            end += 1\n        output.append(chars[read])\n        if end - read > 1:\n            output.extend(str(end - read))\n        read = end\n    chars[:len(output)] = output\n    return len(output)",
    "bruteCost": "O(n) amortized time and O(n) auxiliary space for output and prefix copying; the result occupies the input prefix. Decimal-digit work summed over runs is O(n).",
    "optimal": "Use separate read and write positions. Identify the whole run before overwriting it, then emit count digits from largest place value downward using a few integer variables.",
    "optimalCode": "def compress(chars):\n    read = write = 0\n    while read < len(chars):\n        end = read + 1\n        while end < len(chars) and chars[end] == chars[read]:\n            end += 1\n        char, count = chars[read], end - read\n        chars[write] = char\n        write += 1\n        if count > 1:\n            place = 1\n            while place * 10 <= count:\n                place *= 10\n            while place:\n                chars[write] = chr(ord(\"0\") + count // place)\n                write += 1\n                count %= place\n                place //= 10\n        read = end\n    return write",
    "optimalCost": "O(n) time and O(1) auxiliary words under fixed-cost integer arithmetic; output reuses the input prefix. This avoids the O(log n)-character temporary created by str(count); arbitrary-size integer storage still depends on digit length.",
    "trace": [
      [
        "a,a,b,b,c,c,c",
        "read first run aa",
        "write a,2"
      ],
      [
        "read bb",
        "write b,2",
        "prefix a,2,b,2"
      ],
      [
        "read ccc",
        "write c,3",
        "k=6; a,2,b,2,c,3"
      ]
    ],
    "edges": "Empty returns 0; runs of length 1 omit the count. A run of 12 a values produces [a,1,2]; physical list length is unchanged.",
    "follow": "If the API gives an immutable string, return a new string and count its output space. A mutable list contract permits this in-place prefix strategy."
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
    "optimal": "For lowercase a..z, count 26 letters and use the count tuple as a key. A tuple is an immutable sequence that can serve as a dictionary key, unlike a mutable list.",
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
    "follow": "For arbitrary text, use sorted code points or a hashable representation of a frequency map instead of indexing a 26-slot list."
  },
  {
    "title": "Minimum Window Substring",
    "difficulty": "Hard",
    "slug": "minimum-window-substring",
    "problem": "Return the shortest contiguous substring of s containing every code point of t with at least its required multiplicity. Return an empty string when none exists or t is empty; ties here keep the earliest window.",
    "hints": [
      "A target with two A values needs two A values in the window.",
      "Expand to become valid, then shrink while it stays valid."
    ],
    "brute": "For every start, extend the endpoint and count characters. When all target requirements are met, keep the best bounds; slice only the final answer.",
    "bruteCode": "from collections import Counter\n\ndef minimum_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    best = None\n    for left in range(len(s)):\n        have = Counter()\n        for right in range(left, len(s)):\n            have[s[right]] += 1\n            if all(have[char] >= count for char, count in need.items()):\n                if best is None or right - left + 1 < best[1] - best[0]:\n                    best = (left, right + 1)\n                break\n    return \"\" if best is None else s[best[0]:best[1]]",
    "bruteCost": "O(|t| + |s|²(d + 1)) expected upper-bound time for d distinct target code points. Counter storage is O(d + a), where a is the maximum distinct source code points in a tested window; output has up to O(|s|) code points.",
    "optimal": "Keep a moving window and count only required code points. Formed counts how many distinct requirements are satisfied; when all are satisfied, advance the left endpoint until one requirement becomes missing.",
    "optimalCode": "from collections import Counter\n\ndef minimum_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    have = {}\n    formed = left = 0\n    best = None\n    for right, char in enumerate(s):\n        if char in need:\n            have[char] = have.get(char, 0) + 1\n            if have[char] == need[char]:\n                formed += 1\n        while formed == len(need):\n            if best is None or right - left + 1 < best[1] - best[0]:\n                best = (left, right + 1)\n            old = s[left]\n            if old in need:\n                have[old] -= 1\n                if have[old] < need[old]:\n                    formed -= 1\n            left += 1\n    return \"\" if best is None else s[best[0]:best[1]]",
    "optimalCost": "O(|s| + |t|) expected time with expected O(1) dictionary actions; each endpoint moves forward at most |s| times. O(d) auxiliary counts/bounds excluding O(k) returned text for window length k; total extra peak is O(d + k).",
    "trace": [
      [
        "s=ADOBECODEBANC, t=ABC",
        "first valid prefix ends at index 5",
        "ADOBEC"
      ],
      [
        "expand and shrink",
        "left discards surplus and irrelevant letters",
        "requirements stay tracked"
      ],
      [
        "right reaches final C",
        "best valid window is BANC",
        "return BANC"
      ]
    ],
    "edges": "Empty target returns empty; a target longer than the source cannot fit. Repeated target characters must be counted, and s=AAAB, t=AAB returns AAB.",
    "follow": "Why is the nested shrink loop linear overall? The left endpoint never moves backward, so it advances at most |s| times across all right endpoints."
  }
];
  const practice = [["Valid Anagram", "Easy", "valid-anagram", "Count multiplicities"], ["Longest Common Prefix", "Easy", "longest-common-prefix", "Compare columns"], ["Valid Palindrome", "Easy", "valid-palindrome", "Confirm filtering/case rules"], ["Find the Index of the First Occurrence in a String", "Easy", "find-the-index-of-the-first-occurrence-in-a-string", "Exact substring search"], ["String Compression", "Medium", "string-compression", "Mutable output prefix"], ["Group Anagrams", "Medium", "group-anagrams", "Build a signature"], ["Longest Palindromic Substring", "Medium", "longest-palindromic-substring", "Expand around centers"], ["Longest Repeating Character Replacement", "Medium", "longest-repeating-character-replacement", "Window plus counts"], ["Minimum Window Substring", "Hard", "minimum-window-substring", "Track required multiplicities"], ["Shortest Palindrome", "Hard", "shortest-palindrome", "Prefix/suffix structure"]];
  const quiz = [{"question": "What happens when Python runs text[0] = \"x\" on a str?", "options": ["The first code point changes in place", "TypeError: strings are immutable", "Python shifts the remaining letters"], "correct": 1, "why": "A str cannot be changed in place. Rebind the variable to a newly constructed string, or edit a working character list and join it."}, {"question": "For text = \"a\ud83d\ude0ab\", what does text[1] return in Python?", "options": ["\ud83d\ude0a", "Half an emoji", "b"], "correct": 0, "why": "Python str indexes Unicode code points. This visualizer uses JavaScript code-point iteration to match that behavior, rather than JavaScript UTF-16 indexing."}, {"question": "For text = \"hello\", what does text[1:4] return?", "options": ["hell", "ell", "ello"], "correct": 1, "why": "The start is included and the stop is excluded: indexes 1, 2, 3 give e, l, l."}, {"question": "Does every visible character occupy exactly one Python index?", "options": ["Yes, always", "Only if the font is monospaced", "No; combining marks and joined emoji can use several code points"], "correct": 2, "why": "A grapheme cluster is a user-perceived character and can contain multiple code points. Normalization and grapheme-aware processing need an explicit text contract."}, {"question": "Why collect many pieces and join once?", "options": ["It guarantees no output allocation", "It avoids repeatedly copying a growing immutable prefix", "It makes strings mutable"], "correct": 1, "why": "A join can build the final N-code-point result in O(N + number of pieces) work. Repeated concatenation can repeatedly copy earlier text; interpreter-specific optimizations are not a portable guarantee."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('strings-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('strings-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-strings-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('strings-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`strings-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('strings-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain your text model!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="strings-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="strings-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('strings-quiz-saved').textContent = store.write('dsa-strings-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('strings-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-strings-quiz-v1', answers); render();
      document.getElementById('strings-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('strings-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form = document.getElementById('string-form'), text = document.getElementById('string-text');
    const operation = document.getElementById('string-operation'), index = document.getElementById('string-index');
    const replacement = document.getElementById('string-replacement'), pattern = document.getElementById('string-pattern');
    const start = document.getElementById('string-start'), stop = document.getElementById('string-stop'), step = document.getElementById('string-step');
    const error = document.getElementById('string-error');
    const player = new window.DSAAnimator(document.getElementById('string-player'));
    const allInputs = [text, index, replacement, pattern, start, stop, step];
    function fields() {
      const mode = operation.value;
      [['string-index-field', ['read', 'replace'].includes(mode)], ['string-replacement-field', mode === 'replace'], ['string-pattern-field', mode === 'search'], ['string-slice-fields', mode === 'slice']].forEach(([id, show]) => {
        const holder = document.getElementById(id); holder.hidden = !show;
        holder.querySelectorAll('input').forEach(n => { n.disabled = !show; });
      });
    }
    function clear() { player.load([], algorithms[operation.value].code); error.textContent = ''; allInputs.forEach(n => n.removeAttribute('aria-invalid')); }
    function build(event) {
      event?.preventDefault(); clear(); let source = text;
      try {
        const chars = parseText(text.value); const opts = {};
        if (['read', 'replace'].includes(operation.value)) { source = index; opts.index = parseInteger(index.value); validateIndex(opts.index, chars.length); }
        if (operation.value === 'replace') { source = replacement; parseText(replacement.value, 1, 'Replacement'); opts.replacement = replacement.value; }
        if (operation.value === 'search') { source = pattern; parseText(pattern.value, 12, 'Pattern'); opts.pattern = pattern.value; }
        if (operation.value === 'slice') {
          for (const [key, field] of [['start', start], ['stop', stop], ['step', step]]) { source = field; opts[key] = parseInteger(field.value, true); }
          source = step; sliceIndexes(chars.length, opts.start, opts.stop, opts.step);
        }
        player.load(record(operation.value, text.value, opts), algorithms[operation.value].code);
      } catch (failure) { error.textContent = failure.message; source.setAttribute('aria-invalid', 'true'); }
    }
    form.addEventListener('submit', build); allInputs.forEach(n => n.addEventListener('input', clear));
    operation.addEventListener('change', () => { fields(); clear(); });
    fields(); build(); renderSolutions(); setupQuiz();
  }
  window.StringLesson = { algorithms, parseText, parseInteger, validateIndex, sliceIndexes, displayChar, record, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
