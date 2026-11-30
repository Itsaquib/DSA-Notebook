/* A fixed-capacity-buffer model: every mutation records an independent snapshot. */
(() => {
  'use strict';
  const code = ["class DynamicArray:", "    def __init__(self):", "        self.buffer = [None]  # Minimum capacity is one.", "        self.size = 0", "", "    def _check(self, index):", "        if not 0 <= index < self.size:", "            raise IndexError(\"index outside stored values\")", "", "    def _resize(self, capacity):", "        grown = [None] * capacity", "        for i in range(self.size):", "            grown[i] = self.buffer[i]  # Copy references, not objects.", "        self.buffer = grown", "", "    def get(self, index):", "        self._check(index)", "        return self.buffer[index]", "", "    def set(self, index, value):", "        self._check(index)", "        self.buffer[index] = value", "", "    def append(self, value):", "        if self.size == len(self.buffer):", "            self._resize(2 * len(self.buffer))", "        self.buffer[self.size] = value", "        self.size += 1", "", "    def insert(self, index, value):", "        if not 0 <= index <= self.size:", "            raise IndexError(\"insert index outside 0..size\")", "        if self.size == len(self.buffer):", "            self._resize(2 * len(self.buffer))", "        for j in range(self.size, index, -1):", "            self.buffer[j] = self.buffer[j - 1]  # Shift right from the end.", "        self.buffer[index] = value", "        self.size += 1", "", "    def remove(self, index):", "        self._check(index)", "        value = self.buffer[index]", "        for j in range(index, self.size - 1):", "            self.buffer[j] = self.buffer[j + 1]  # Shift left toward the gap.", "        self.buffer[self.size - 1] = None  # Drop the unused reference.", "        self.size -= 1", "        if len(self.buffer) > 1 and self.size <= len(self.buffer) // 4:", "            self._resize(max(1, len(self.buffer) // 2))", "        return value", "", "    def pop(self):", "        return self.remove(self.size - 1)  # Empty raises IndexError.", "", "", "def run_dynamic(values, commands):", "    array = DynamicArray()", "    for value in values:", "        array.append(value)", "    results = []", "    for command in commands:", "        name, *args = command", "        results.append(getattr(array, name)(*args))", "    return array.buffer, array.size, results"];
  const names = { append: 1, insert: 2, get: 1, set: 2, remove: 1, pop: 0 };
  function parseArray(text) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    const body = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1).trim() : raw;
    if (!body || !/^-?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body)) throw new Error('Enter integers separated by commas or spaces, or [] for no starting values.');
    const values = body.split(/[\s,]+/).map(Number);
    if (values.length > 12 || values.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error('Use up to 12 starting integers from -99 to 99.');
    return values;
  }
  function parseCommands(text) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    if (!raw) throw new Error('Enter commands, or [] to build only the starting values.');
    const rows = raw.split(/[;\n]/).map(s => s.trim()).filter(Boolean);
    if (!rows.length || rows.length > 20) throw new Error('Use 1 to 20 commands, separated by semicolons or new lines.');
    return rows.map((row, i) => {
      const [name, ...args] = row.split(/\s+/);
      if (!Object.hasOwn(names, name) || args.length !== names[name] || args.some(s => !/^-?\d+$/.test(s))) throw new Error(`Command ${i + 1}: use append v, insert i v, get i, set i v, remove i, or pop.`);
      return [name, ...args.map(Number)];
    });
  }
  function validate(values, commands) {
    if (!Array.isArray(values) || values.length > 12 || values.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error('Use up to 12 starting integers from -99 to 99.');
    if (!Array.isArray(commands) || commands.length > 20) throw new Error('Use up to 20 commands.');
    let size = values.length;
    commands.forEach((command, i) => {
      if (!Array.isArray(command)) throw new Error(`Command ${i + 1} is invalid.`);
      const [name, ...args] = command;
      const fail = message => { throw new Error(`Command ${i + 1}: ${message}`); };
      if (!Object.hasOwn(names, name) || args.length !== names[name] || args.some(v => !Number.isSafeInteger(v))) fail('invalid operation or integer arguments.');
      if (['append', 'insert', 'set'].includes(name) && Math.abs(args.at(-1)) > 99) fail('values must be from -99 to 99.');
      if (['get', 'set', 'remove'].includes(name) && (args[0] < 0 || args[0] >= size)) fail(`index must be in 0..${size - 1}; current size is ${size}.`);
      if (name === 'insert' && (args[0] < 0 || args[0] > size)) fail(`insert index must be in 0..${size}.`);
      if (name === 'pop' && size === 0) fail('cannot pop an empty array.');
      if (name === 'append' || name === 'insert') size++;
      if (name === 'pop' || name === 'remove') size--;
      if (size > 16) fail('this playground supports at most 16 live values.');
    });
  }
  function record(values, commands) {
    validate(values, commands);
    let activeMethod = '';
    const line = text => { const start = activeMethod ? code.findIndex(s => s.startsWith(`    def ${activeMethod}(`)) : -1; const end = start >= 0 ? code.findIndex((s, i) => i > start && s.startsWith('    def ')) : -1; const match = start >= 0 ? code.findIndex((s, i) => i > start && (end < 0 || i < end) && s === text) : -1; const found = match >= 0 ? match : code.indexOf(text); if (found < 0) throw new Error(`Missing code line: ${text}`); return found + 1; };
    const steps = [], outputs = [];
    let buffer = [], grown = null, size = 0, copies = 0, shifts = 0, writes = 0, initialized = 0, peak = 0;
    let operation = 'Create empty array', latest = 'No command result yet.';
    function add(text, caption, state = {}, extra = {}) {
      peak = Math.max(peak, buffer.length + (grown ? grown.length : 0));
      steps.push({ array: [], line: line(text), caption, variables: `${operation} · size = ${size}, capacity = ${buffer.length} · ${latest}`,
        size, capacity: buffer.length, buffer: [...buffer], outputs: [...outputs], copies, shifts, writes, initialized, peak,
        work: copies + shifts + writes, boundary: Boolean(extra.boundary),
        metrics: { 'Reference copies': copies, 'Shift writes': shifts, 'Value writes + clears': writes, 'Slots initialized': initialized, 'Peak live buffer slots': peak },
        lanes: [
          { label: `Current buffer · size ${size}, capacity ${buffer.length}`, values: [...buffer], checking: [...(state.checking || [])], changing: [...(state.changing || [])], done: [...(state.done || [])], emptyMessage: 'No buffer allocated yet.' },
          ...(grown ? [{ label: `New buffer · capacity ${grown.length} · old and new coexist`, values: [...grown], changing: [...(state.newChanging || [])], done: [...(state.newDone || [])] }] : [])
        ] });
    }
    function resize(capacity, caller) {
      grown = Array(capacity).fill(null); initialized += capacity;
      add('        grown = [None] * capacity', `Allocate ${capacity} empty slots. Both buffers are live; initialization is counted separately.`);
      for (let i = 0; i < size; i++) {
        add('        for i in range(self.size):', `Copy live index ${i}; unused slots do not need old values.`, { checking: [i] });
        grown[i] = buffer[i]; copies++;
        add('            grown[i] = self.buffer[i]  # Copy references, not objects.', `Copy reference at index ${i}: ${buffer[i]}.`, { checking: [i], newChanging: [i] });
      }
      buffer = grown; grown = null;
      add('        self.buffer = grown', `Switch to capacity ${capacity}. The old buffer is no longer needed.`, { done: Array.from({ length: size }, (_, i) => i) });
      add(caller, 'The resize helper returns to the operation that requested it.');
    }
    function append(value) {
      activeMethod = 'append';
      add('        if self.size == len(self.buffer):', size === buffer.length ? 'Full: append must grow first.' : 'Spare room: append needs no growth.');
      if (size === buffer.length) resize(buffer.length * 2, '            self._resize(2 * len(self.buffer))');
      buffer[size] = value; writes++;
      add('        self.buffer[self.size] = value', `Write ${value} at index ${size}.`, { changing: [size] });
      size++; add('        self.size += 1', `Increase size to ${size}; capacity stays ${buffer.length}.`, { done: Array.from({length:size}, (_,i)=>i) });
      return null;
    }
    function insert(index, value) {
      activeMethod = 'insert';
      add('        if not 0 <= index <= self.size:', `Insert accepts positions 0 through ${size}, including the end.`);
      add('        if self.size == len(self.buffer):', size === buffer.length ? 'Full: insertion also needs growth.' : 'There is capacity, but middle insertion still needs shifts.');
      if (size === buffer.length) resize(buffer.length * 2, '            self._resize(2 * len(self.buffer))');
      for (let j = size; j > index; j--) {
        add('        for j in range(self.size, index, -1):', `Visit destination ${j}; work from right to left.`, { checking: [j - 1] });
        buffer[j] = buffer[j - 1]; shifts++;
        add('            self.buffer[j] = self.buffer[j - 1]  # Shift right from the end.', `Move ${buffer[j]} from ${j - 1} into ${j}.`, { checking: [j - 1], changing: [j] });
      }
      buffer[index] = value; writes++;
      add('        self.buffer[index] = value', `Fill the gap at ${index} with ${value}.`, { changing: [index] });
      size++; add('        self.size += 1', `The logical sequence now contains ${size} values.`); return null;
    }
    function check(index) { add('        if not 0 <= index < self.size:', `Index ${index} is inside 0..${size - 1}.`, { checking: [index] }); }
    function remove(index) {
      activeMethod = 'remove';
      check(index); const value = buffer[index];
      add('        value = self.buffer[index]', `Keep removed value ${value} to return later.`, { checking: [index] });
      for (let j = index; j < size - 1; j++) {
        add('        for j in range(index, self.size - 1):', `Visit gap ${j}; work from left to right.`, { checking: [j + 1] });
        buffer[j] = buffer[j + 1]; shifts++;
        add('            self.buffer[j] = self.buffer[j + 1]  # Shift left toward the gap.', `Move ${buffer[j]} from ${j + 1} into ${j}.`, { changing: [j], checking: [j + 1] });
      }
      buffer[size - 1] = null; writes++;
      add('        self.buffer[self.size - 1] = None  # Drop the unused reference.', 'Clear the old final slot so it does not retain an unused reference.', { changing: [size - 1] });
      size--; add('        self.size -= 1', `Size decreases to ${size}.`);
      const shrink = buffer.length > 1 && size <= Math.floor(buffer.length / 4);
      add('        if len(self.buffer) > 1 and self.size <= len(self.buffer) // 4:', shrink ? 'At most one-quarter full: halve capacity.' : 'Above the shrink threshold, or already at minimum capacity.');
      if (shrink) resize(Math.max(1, buffer.length / 2), '            self._resize(max(1, len(self.buffer) // 2))');
      add('        return value', `Return removed value ${value}.`); return value;
    }
    buffer = [null]; initialized = 1;
    add('        self.buffer = [None]  # Minimum capacity is one.', 'Reserve one empty slot. A dot means None, not the number zero.');
    add('        self.size = 0', 'Start empty with capacity 1.', {}, { boundary: true });
    values.forEach((value, i) => { operation = `Starting value ${i + 1}: append ${value}`; append(value); add('        array.append(value)', 'Starting values use the same append algorithm; these costs are included.', {}, { boundary: true }); });
    commands.forEach(([name, ...args], i) => {
      activeMethod = name;
      operation = `Command ${i + 1}: ${name}${args.length ? ' ' + args.join(' ') : ''}`;
      let result = null;
      if (name === 'append') result = append(args[0]);
      if (name === 'insert') result = insert(args[0], args[1]);
      if (name === 'get') { check(args[0]); result = buffer[args[0]]; add('        return self.buffer[index]', `Read index ${args[0]} directly: ${result}. No shifts or copies.`, { done: [args[0]] }); }
      if (name === 'set') { check(args[0]); buffer[args[0]] = args[1]; writes++; add('        self.buffer[index] = value', `Replace index ${args[0]} with ${args[1]}; size and capacity do not change.`, { changing: [args[0]] }); }
      if (name === 'remove') result = remove(args[0]);
      if (name === 'pop') { add('        return self.remove(self.size - 1)  # Empty raises IndexError.', 'Pop delegates to removal at the last live index; there will be no shifts.'); result = remove(size - 1); }
      outputs.push(result); latest = `${name} returned ${result === null ? 'None' : result}`;
      add('        results.append(getattr(array, name)(*args))', `${operation} complete. ${latest}.`, {}, { boundary: true });
    });
    operation = 'All commands complete';
    add('    return array.buffer, array.size, results', 'Return the buffer, logical size, and command results. Spare slots are not stored values.', { done: Array.from({length:size}, (_,i)=>i) }, { boundary: true });
    return steps;
  }
  const solutions = [
  {
    "title": "Concatenation of Array",
    "difficulty": "Easy",
    "slug": "concatenation-of-array",
    "problem": "Given nums, return its values twice in the same order. The output has length 2n and the input must stay unchanged.",
    "hints": [
      "Appending with + constructs another list each time.",
      "The final size is already known: reserve it once."
    ],
    "brute": "Visit the input twice, rebuilding the growing output with a one-element concatenation each time. This is correct, but repeatedly copies earlier references.",
    "bruteCode": "def concatenate(nums):\n    answer = []\n    for _ in range(2):\n        for value in nums:\n            answer = answer + [value]  # A fresh list every time.\n    return answer",
    "bruteCost": "O(n²) time for 1 + 2 + … + 2n reference copies. O(n) temporary auxiliary space can coexist with O(n) returned output during concatenation; total peak extra space is O(n).",
    "optimal": "Allocate the known 2n output slots once and fill both halves. Repeated append also gives O(n) amortized construction, while this version avoids growth copies.",
    "optimalCode": "def concatenate(nums):\n    n = len(nums)\n    answer = [None] * (2 * n)\n    for i in range(n):\n        answer[i] = nums[i]\n        answer[i + n] = nums[i]\n    return answer",
    "optimalCost": "O(n) time, O(1) auxiliary space excluding O(n) output. Slot initialization plus two writes per input value is still linear.",
    "trace": [
      [
        "nums=[2,4]",
        "reserve four slots",
        "[None,None,None,None]"
      ],
      [
        "i=0",
        "write indexes 0 and 2",
        "[2,None,2,None]"
      ],
      [
        "i=1",
        "write indexes 1 and 3",
        "[2,4,2,4]"
      ]
    ],
    "edges": "Empty input returns []; one value is repeated twice. This is a shallow list of references; it does not clone nested objects.",
    "follow": "If output length were unknown, how would geometric spare capacity avoid repeated full concatenation?"
  },
  {
    "title": "Remove Duplicates from Sorted Array",
    "difficulty": "Easy",
    "slug": "remove-duplicates-from-sorted-array",
    "problem": "Given sorted nums, modify it so the first k positions contain each distinct value once in sorted order. Return k; values after k do not matter, and physical length need not change.",
    "hints": [
      "Sorted duplicates sit next to each other.",
      "Use separate positions for reading and writing."
    ],
    "brute": "Build a separate list of distinct values, then copy it into the input prefix. This uses extra storage even though the result fits in the input.",
    "bruteCode": "def remove_duplicates(nums):\n    unique = []\n    for value in nums:\n        if not unique or unique[-1] != value:\n            unique.append(value)\n    nums[:len(unique)] = unique\n    return len(unique)",
    "bruteCost": "O(n) amortized time and O(n) auxiliary space for unique and slice-assignment bookkeeping. Output is the modified input prefix plus scalar k.",
    "optimal": "Let k be the length of the completed unique prefix. Read each value and write it only when it differs from the last kept value; the write position never overtakes the read position.",
    "optimalCode": "def remove_duplicates(nums):\n    k = 0\n    for value in nums:\n        if k == 0 or nums[k - 1] != value:\n            nums[k] = value  # Compact into the original prefix.\n            k += 1\n    return k",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary space. Each value is read once and written at most once; no separate output list is allocated.",
    "trace": [
      [
        "[1,1,2,2,3]",
        "keep first 1; skip the next",
        "k=1"
      ],
      [
        "read 2, then another 2",
        "write one 2 at index 1",
        "prefix [1,2]"
      ],
      [
        "read 3",
        "write at index 2",
        "k=3; prefix [1,2,3]"
      ]
    ],
    "edges": "Empty returns 0, all equal returns 1, and all distinct keeps the whole list. Sorted order is required; the untouched suffix is not part of the answer.",
    "follow": "How does a logical length differ from shrinking the Python list with del nums[k:]? Deleting the suffix changes physical list length and may affect capacity."
  },
  {
    "title": "Rotate Array",
    "difficulty": "Medium",
    "slug": "rotate-array",
    "problem": "Rotate nums in place to the right by nonnegative integer k positions. Do not return a new list; [] is unchanged.",
    "hints": [
      "A single front insertion shifts almost the entire list.",
      "Reverse the whole list, then reverse the two resulting pieces."
    ],
    "brute": "Repeat pop-from-end followed by insert-at-front k times after reducing k modulo length. Each front insertion shifts n - 1 values.",
    "bruteCode": "def rotate(nums, k):\n    if not nums:\n        return\n    k %= len(nums)\n    for _ in range(k):\n        nums.insert(0, nums.pop())",
    "bruteCost": "O(nk) time for normalized 0 <= k < n, hence O(n²) worst case; O(1) auxiliary space. For k=0 there is only constant setup work.",
    "optimal": "Reverse all values, then reverse the first k and the remaining values separately. The final relative order in each rotated block is restored.",
    "optimalCode": "def rotate(nums, k):\n    if not nums:\n        return\n    k %= len(nums)\n    def reverse(left, right):\n        while left < right:\n            nums[left], nums[right] = nums[right], nums[left]\n            left += 1\n            right -= 1\n    reverse(0, len(nums) - 1)\n    reverse(0, k - 1)\n    reverse(k, len(nums) - 1)",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary space: each reversal uses two endpoints and performs at most n/2 swaps. The existing input is the output.",
    "trace": [
      [
        "[1,2,3,4,5], k=2",
        "reverse all",
        "[5,4,3,2,1]"
      ],
      [
        "reverse first two",
        "restore last block order",
        "[4,5,3,2,1]"
      ],
      [
        "reverse the rest",
        "restore first block order",
        "[4,5,1,2,3]"
      ]
    ],
    "edges": "Empty, one value, zero k, and k larger than n work. The contract uses nonnegative k; repeated values need no special handling.",
    "follow": "An extra n-item result buffer makes the mapping answer[(i+k)%n]=nums[i] easy; explain the memory trade before claiming an in-place solution."
  },
  {
    "title": "Spiral Matrix",
    "difficulty": "Medium",
    "slug": "spiral-matrix",
    "problem": "Given a rectangular matrix, return its values clockwise in spiral order, starting at the top-left. [] and a matrix with zero columns return [].",
    "hints": [
      "Marking visited cells prevents revisits, but costs memory.",
      "Instead, peel the outer boundary and shrink the remaining rectangle."
    ],
    "brute": "Walk right, down, left, up, turning whenever the next cell is outside the matrix or already visited. A set tracks visited coordinates; the output grows with append.",
    "bruteCode": "def spiral(matrix):\n    if not matrix or not matrix[0]:\n        return []\n    rows, cols = len(matrix), len(matrix[0])\n    directions = [(0, 1), (1, 0), (0, -1), (-1, 0)]\n    seen, answer = set(), []\n    r = c = direction = 0\n    for _ in range(rows * cols):\n        answer.append(matrix[r][c])\n        seen.add((r, c))\n        dr, dc = directions[direction]\n        nr, nc = r + dr, c + dc\n        if not (0 <= nr < rows and 0 <= nc < cols) or (nr, nc) in seen:\n            direction = (direction + 1) % 4\n            dr, dc = directions[direction]\n        r, c = r + dr, c + dc\n    return answer",
    "bruteCost": "O(rc) expected/amortized time for r rows and c columns with expected O(1) set actions and amortized append. O(rc) auxiliary space for seen, plus O(rc) output.",
    "optimal": "Track top, bottom, left, and right boundaries. After visiting one edge, move that boundary inward; recheck before the bottom and left edges to avoid double-visiting a thin remainder.",
    "optimalCode": "def spiral(matrix):\n    if not matrix or not matrix[0]:\n        return []\n    top, bottom = 0, len(matrix) - 1\n    left, right = 0, len(matrix[0]) - 1\n    answer = []\n    while top <= bottom and left <= right:\n        for c in range(left, right + 1):\n            answer.append(matrix[top][c])\n        top += 1\n        for r in range(top, bottom + 1):\n            answer.append(matrix[r][right])\n        right -= 1\n        if top <= bottom:\n            for c in range(right, left - 1, -1):\n                answer.append(matrix[bottom][c])\n            bottom -= 1\n        if left <= right:\n            for r in range(bottom, top - 1, -1):\n                answer.append(matrix[r][left])\n            left += 1\n    return answer",
    "optimalCost": "O(rc) amortized time, O(1) auxiliary space excluding O(rc) returned output. Every cell is appended once; the improvement removes the visited set rather than changing the time bound.",
    "trace": [
      [
        "[[1,2,3],[4,5,6],[7,8,9]]",
        "top edge, then right edge",
        "1,2,3,6,9"
      ],
      [
        "bottom, then left",
        "shrink rectangle",
        "8,7,4"
      ],
      [
        "one center cell remains",
        "visit once",
        "5; nine outputs total"
      ]
    ],
    "edges": "One row, one column, empty matrix, and a single center cell work. Ragged rows are outside the rectangular-input contract.",
    "follow": "If every result can be yielded immediately, a generator can avoid storing the full output list; distinguish output storage from traversal state."
  },
  {
    "title": "First Missing Positive",
    "difficulty": "Hard",
    "slug": "first-missing-positive",
    "problem": "Given arbitrary integers, return the smallest missing positive integer. Input mutation is allowed; aim for linear time and constant auxiliary space.",
    "hints": [
      "For n items, the answer must lie in 1..n+1.",
      "Use position value - 1 as the home for a value in 1..n."
    ],
    "brute": "Put the values in a set, then test positive integers starting at 1. This is fast in expectation but does not meet the constant-extra-space target.",
    "bruteCode": "def first_missing_positive(nums):\n    present = set(nums)\n    answer = 1\n    while answer in present:\n        answer += 1\n    return answer",
    "bruteCost": "O(n) expected time, O(n) auxiliary space, and scalar output, assuming expected O(1) set actions. The answer advances at most n times.",
    "optimal": "Move each value v in 1..n toward index v - 1. Do not swap equal values; every successful swap permanently fills at least one home position, so the total number of swaps is O(n).",
    "optimalCode": "def first_missing_positive(nums):\n    n = len(nums)\n    for i in range(n):\n        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:\n            home = nums[i] - 1\n            nums[i], nums[home] = nums[home], nums[i]\n    for i in range(n):\n        if nums[i] != i + 1:\n            return i + 1\n    return n + 1",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary space plus scalar output in the fixed-size-integer model. The nested loop performs at most n successful placements overall; duplicates cannot cause endless swaps.",
    "trace": [
      [
        "[3,4,-1,1]",
        "place 3 at index 2",
        "[-1,4,3,1]"
      ],
      [
        "place 4, then 1",
        "home positions become correct",
        "[1,-1,3,4]"
      ],
      [
        "scan from index 0",
        "index 1 does not contain 2",
        "answer 2"
      ]
    ],
    "edges": "[] returns 1; zeros and negatives have no home; duplicates need the equality guard. If all 1..n are present, return n+1.",
    "follow": "If mutation is forbidden, the set solution is a simple alternative. Explain which requirement it relaxes and why capacity slots outside logical size are not candidates."
  }
];
  const practice = [["Concatenation of Array", "Easy", "concatenation-of-array", "Known output size"], ["Remove Duplicates from Sorted Array", "Easy", "remove-duplicates-from-sorted-array", "Compact a logical prefix"], ["Remove Element", "Easy", "remove-element", "Write only kept values"], ["Move Zeroes", "Easy", "move-zeroes", "Stable compaction"], ["Rotate Array", "Medium", "rotate-array", "Avoid repeated front insertion"], ["Spiral Matrix", "Medium", "spiral-matrix", "Grow output while peeling boundaries"], ["Design Browser History", "Medium", "design-browser-history", "Logical end versus retained storage"], ["Design Circular Deque", "Medium", "design-circular-deque", "Compare a circular buffer"], ["First Missing Positive", "Hard", "first-missing-positive", "Use index homes"], ["Sliding Window Maximum", "Hard", "sliding-window-maximum", "Avoid removing index zero repeatedly"]];
  const quiz = [{"question": "A buffer has size 3 and capacity 8. Which indexes contain logical values?", "options": ["0 through 7", "0 through 2", "3 through 7"], "correct": 1, "why": "Size counts stored values, so only the prefix 0..size-1 is live. The other five slots are spare capacity."}, {"question": "A full capacity-4 buffer receives an append in this model. What happens?", "options": ["Write past the end without allocating", "Grow to capacity 5", "Allocate 8 slots, copy 4 live references, then write the new value"], "correct": 2, "why": "Doubling reserves spare room. The old and new buffers coexist during the copy, with 12 total slots live before the old one is released."}, {"question": "Which append bound is correct when building from empty by doubling?", "options": ["Every append is worst-case O(1)", "O(1) amortized, but an individual growing append is O(n)", "O(n\u00b2) total for n appends"], "correct": 1, "why": "Growth occasionally copies n references, but all growth copies across n appends form a geometric sum O(n). Slot initialization is also O(n) in total."}, {"question": "Why does middle insertion remain linear even with spare capacity?", "options": ["The later values still have to shift right", "Reading the size is linear", "Python always sorts after an insertion"], "correct": 0, "why": "Capacity avoids a growth copy, not the order-preserving shifts needed to open a gap. Inserting near the front can move almost every live value."}, {"question": "Why shrink at one-quarter full rather than half full?", "options": ["To prevent rapid shrink/grow copying near one boundary", "To make all removals worst-case constant", "To match CPython\u2019s exact policy"], "correct": 0, "why": "Halving a quarter-full buffer leaves it at most half full, giving room before the next growth. This teaching policy is separate from CPython and does not make every removal constant-time."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('dynamic-arrays-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('dynamic-arrays-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-dynamic-arrays-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('dynamic-arrays-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`dynamic-arrays-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('dynamic-arrays-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain size and capacity!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="dynamic-arrays-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="dynamic-arrays-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('dynamic-arrays-quiz-saved').textContent = store.write('dsa-dynamic-arrays-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('dynamic-arrays-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-dynamic-arrays-quiz-v1', answers); render();
      document.getElementById('dynamic-arrays-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('dynamic-arrays-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form = document.getElementById('dynamic-form'), input = document.getElementById('dynamic-input');
    const commands = document.getElementById('dynamic-commands'), error = document.getElementById('dynamic-error');
    // Follow long class listings inside the code panel without moving the whole page.
    class DynamicPlayer extends window.DSAAnimator {
      render() {
        super.render();
        const active = this.codeNode.querySelector('.current'), panel = this.codeNode.closest('.animation-code');
        if (!active || !panel) return;
        const row = active.getBoundingClientRect(), box = panel.getBoundingClientRect();
        if (row.top < box.top + 30 || row.bottom > box.bottom - 8) panel.scrollTop += row.top - box.top - 40;
      }
    }
    const player = new DynamicPlayer(document.getElementById('dynamic-player'));
    function clear() { player.load([], code); error.textContent = ''; [input, commands].forEach(n => n.removeAttribute('aria-invalid')); }
    function build(event) {
      event?.preventDefault(); clear(); let source = input;
      try {
        const values = parseArray(input.value); source = commands;
        player.load(record(values, parseCommands(commands.value)), code);
      } catch (failure) { error.textContent = failure.message; source.setAttribute('aria-invalid', 'true'); }
    }
    form.addEventListener('submit', build);
    [input, commands].forEach(n => n.addEventListener('input', clear));
    document.getElementById('dynamic-growth-example').addEventListener('click', () => {
      input.value = '4, 8, 1, 6'; commands.value = 'append 9; insert 1 7; get 2; set 0 -3; remove 1; pop'; clear(); build();
    });
    document.getElementById('dynamic-shrink-example').addEventListener('click', () => {
      input.value = '1, 2, 3, 4, 5, 6, 7, 8'; commands.value = 'pop; pop; pop; pop; pop; pop; pop; pop'; clear(); build();
    });
    document.getElementById('dynamic-full-code').textContent = code.join('\n');
    build(); renderSolutions(); setupQuiz();
  }
  window.DynamicArrayLesson = { code, parseArray, parseCommands, validate, record, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
