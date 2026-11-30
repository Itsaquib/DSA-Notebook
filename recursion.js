/* Recursive algorithms record independent call-stack snapshots for the shared player. */
(() => {
  'use strict';
  function parseInteger(text) {
    const raw = String(text).trim();
    if (!/^\d+$/.test(raw) || Number(raw) > 10) throw new Error('Enter one whole number from 0 to 10. Blank, negative, and decimal values cannot build this run.');
    return Number(raw);
  }
  function parseArray(text) {
    const raw = String(text).trim();
    if (!raw) throw new Error('Enter integers, or use [] for an empty list.');
    const body = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1).trim() : raw;
    if (!body && raw === '[]') return [];
    if (!/^-?\d+(?:[\s,]+-?\d+)*$/.test(body)) throw new Error('Use whole numbers separated by commas or spaces, such as 3, -2, 5.');
    const values = body.split(/[\s,]+/).map(Number);
    if (values.length > 10 || values.some(n => !Number.isSafeInteger(n) || Math.abs(n) > 99)) throw new Error('Use at most 10 integers from -99 to 99.');
    return values;
  }
  function recorder(input) {
    const steps = [], stack = [];
    let calls = 0, peak = 0, work = 0;
    function add(line, caption, state = {}, result) {
      steps.push({ array: [...input], line, caption, result, calls, peak, work,
        variables: `Live frames = ${stack.length}; top = last frame`,
        metrics: { 'Calls entered': calls, 'Peak live frames': peak, 'Arithmetic operations': work },
        lanes: [{ label: 'Input · unchanged', values: [...input], checking: [...(state.input || [])], emptyMessage: '[] · no input values' },
          { label: 'Call stack · oldest first, active call last', values: stack.map(f => f.label), labels: stack.map((_, i) => `frame ${i + 1}`),
            checking: state.check ? [stack.length - 1] : [], changing: state.change ? [stack.length - 1] : [], done: state.done ? [stack.length - 1] : [], emptyMessage: 'No unfinished calls. The stack is empty.' },
          { label: 'Value returned to the caller', values: result === undefined ? [] : [result], done: result === undefined ? [] : [0], emptyMessage: 'Waiting for a return value.' }] });
    }
    return { steps, stack, add,
      enter(label) { stack.push({ label }); calls++; peak = Math.max(peak, stack.length); },
      operation() { work++; },
      leave(line, value) { stack.pop(); add(line, `Return ${value}; remove the completed frame.`, {}, value); }
    };
  }
  const algorithms = {
    factorial: {
      sample: '4', label: 'n (0–10)', help: 'Enter one whole number from 0 to 10. Factorial counts orderings; 0! = 1.',
      code: ['def factorial(n):', '    if n == 0:', '        return 1', '    child = factorial(n - 1)', '    answer = n * child', '    return answer'],
      record(n) {
        if (!Number.isInteger(n) || n < 0 || n > 10) throw new Error('Factorial needs n from 0 to 10.');
        const t = recorder([n]);
        function visit(k) {
          t.enter(`factorial(${k})`); t.add(1, `Enter factorial(${k}). Each call owns its own n.`, { change: true });
          t.add(2, `Is ${k} zero?`, { check: true });
          if (k === 0) { t.add(3, 'Base case: return 1. No more calls.', { done: true }, 1); t.leave(3, 1); return 1; }
          t.add(4, `Save n = ${k}. Wait for factorial(${k - 1}).`, { check: true });
          const child = visit(k - 1), answer = k * child;
          t.operation(); t.add(5, `Resume n = ${k}: ${k} × ${child} = ${answer}.`, { change: true }, answer);
          t.add(6, `This frame has finished its work.`, { done: true }, answer); t.leave(6, answer); return answer;
        }
        visit(n); return t.steps;
      }
    },
    sum: {
      sample: '3, -2, 5', label: 'Your list', help: 'Up to 10 integers from -99 to 99. Use [] for an empty list; blanks need an explicit choice.',
      code: ['def recursive_sum(nums):', '    def visit(i):', '        if i == len(nums):', '            return 0', '        child = visit(i + 1)', '        answer = nums[i] + child', '        return answer', '    return visit(0)'],
      record(nums) {
        if (!Array.isArray(nums) || nums.length > 10 || nums.some(n => !Number.isInteger(n) || Math.abs(n) > 99)) throw new Error('Sum needs up to 10 integers from -99 to 99.');
        const t = recorder(nums);
        t.enter('recursive_sum'); t.add(1, 'Enter the wrapper. It holds the original list reference.', { change: true });
        t.add(8, 'The wrapper waits for visit(0). No slices or copies are needed.', { check: true });
        function visit(i) {
          t.enter(`visit(${i})`); t.add(2, `Enter visit(${i}); this frame owns index i = ${i}.`, { change: true });
          t.add(3, `Is index ${i} at the end (${nums.length})?`, { check: true, input: i < nums.length ? [i] : [] });
          if (i === nums.length) { t.add(4, 'Empty suffix: return 0.', { done: true }, 0); t.leave(4, 0); return 0; }
          t.add(5, `Wait for the sum starting at index ${i + 1}.`, { check: true, input: [i] });
          const child = visit(i + 1), answer = nums[i] + child;
          t.operation(); t.add(6, `Resume index ${i}: ${nums[i]} + ${child} = ${answer}.`, { change: true, input: [i] }, answer);
          t.add(7, 'Return this suffix sum.', { done: true }, answer); t.leave(7, answer); return answer;
        }
        const answer = visit(0); t.add(8, 'Return the answer from the wrapper.', { done: true }, answer); t.leave(8, answer); return t.steps;
      }
    },
    fibonacci: {
      sample: '4', label: 'n (0–10)', help: 'Enter one whole number from 0 to 10. This intentionally repeats work: F(0) = 0 and F(1) = 1.',
      code: ['def fibonacci(n):', '    if n < 2:', '        return n', '    left = fibonacci(n - 1)', '    right = fibonacci(n - 2)', '    return left + right'],
      record(n) {
        if (!Number.isInteger(n) || n < 0 || n > 10) throw new Error('Fibonacci needs n from 0 to 10.');
        const t = recorder([n]);
        function visit(k) {
          t.enter(`fib(${k})`); t.add(1, `Enter fibonacci(${k}). Repeated arguments create new calls.`, { change: true });
          t.add(2, `Is ${k} less than 2?`, { check: true });
          if (k < 2) { t.add(3, `Base case: return ${k}.`, { done: true }, k); t.leave(3, k); return k; }
          t.add(4, `Wait for fibonacci(${k - 1}); the right call has not started.`, { check: true });
          const left = visit(k - 1);
          t.add(5, `Keep left = ${left} in this frame; now wait for fibonacci(${k - 2}).`, { check: true });
          const right = visit(k - 2), answer = left + right;
          t.operation(); t.add(6, `Resume: left ${left} + right ${right} = ${answer}.`, { done: true }, answer); t.leave(6, answer); return answer;
        }
        visit(n); return t.steps;
      }
    }
  };
  const solutions = [
  {
    "title": "Power of Two",
    "difficulty": "Easy",
    "slug": "power-of-two",
    "problem": "Given an integer n, return whether n is a positive power of two. The number 1 is 2 to the power 0.",
    "hints": [
      "Repeated division must end exactly at 1.",
      "A positive power of two has exactly one set bit in binary."
    ],
    "brute": "Repeatedly divide by two through recursive calls. Reject nonpositive or odd values before continuing.",
    "bruteCode": "def is_power_of_two(n):\n    if n <= 0:\n        return False\n    if n == 1:\n        return True\n    if n % 2:\n        return False\n    return is_power_of_two(n // 2)",
    "bruteCost": "O(log n) worst-case time and stack space for positive n; O(1) for n <= 0. Every successful division halves n.",
    "optimal": "For bounded machine-sized integers, clear the lowest set bit with n & (n - 1). A power of two leaves zero; & means bitwise AND.",
    "optimalCode": "def is_power_of_two(n):\n    return n > 0 and (n & (n - 1)) == 0",
    "optimalCost": "O(1) time and auxiliary space for fixed-width integers. Python arbitrary-size integer work depends on bit length; the bit expression is O(b) time and O(b) temporary storage for b-bit integers.",
    "trace": [
      [
        "n = 8",
        "8 → 4 → 2 → 1",
        "True"
      ],
      [
        "n = 6",
        "6 → 3; odd and not 1",
        "False"
      ],
      [
        "Binary check for 8",
        "1000 AND 0111 = 0000",
        "True"
      ]
    ],
    "edges": "Zero and negatives return False; 1 returns True. The recursive method can hit Python’s recursion limit on extremely large powers.",
    "follow": "Can you explain why there is only one set bit, without memorizing the expression?"
  },
  {
    "title": "Reverse String",
    "difficulty": "Easy",
    "slug": "reverse-string",
    "problem": "Reverse a mutable list of characters in place. Return None; the caller must see the changed list.",
    "hints": [
      "The two ends exchange places.",
      "Can the next call work only on the inner interval?"
    ],
    "brute": "Swap the endpoints, then recursively solve the smaller interval. The base case is an empty or one-character interval.",
    "bruteCode": "def reverse_string(chars):\n    def visit(left, right):\n        if left >= right:\n            return\n        chars[left], chars[right] = chars[right], chars[left]\n        visit(left + 1, right - 1)\n    visit(0, len(chars) - 1)",
    "bruteCost": "O(n) time and O(n) auxiliary stack space: about n/2 nested calls, with constant work per call.",
    "optimal": "Use a loop to keep the same two endpoints. This improves memory while preserving the swaps.",
    "optimalCode": "def reverse_string(chars):\n    left, right = 0, len(chars) - 1\n    while left < right:\n        chars[left], chars[right] = chars[right], chars[left]\n        left += 1\n        right -= 1",
    "optimalCost": "O(n) time and O(1) auxiliary space. The existing input is changed and no output list is allocated.",
    "trace": [
      [
        "[a,b,c,d]",
        "swap indexes 0 and 3",
        "[d,b,c,a]"
      ],
      [
        "inner interval 1..2",
        "swap b and c",
        "[d,c,b,a]"
      ],
      [
        "left >= right",
        "stop",
        "None; input reversed"
      ]
    ],
    "edges": "Empty, one-character, odd-length, and repeated-character lists work. Strings are immutable in Python; pass a character list.",
    "follow": "Python does not eliminate tail calls; even a recursive call that is the final action still uses stack space."
  },
  {
    "title": "Pow(x, n)",
    "difficulty": "Medium",
    "slug": "powx-n",
    "problem": "Compute x raised to integer n. Assume x is nonzero when n is negative; use floating-point arithmetic for these examples.",
    "hints": [
      "x⁸ = (x⁴)².",
      "Compute the half power once, then reuse it."
    ],
    "brute": "Multiply once for every unit of the exponent. Convert a negative exponent using a reciprocal first.",
    "bruteCode": "def power(x, n):\n    if n < 0:\n        x, n = 1 / x, -n\n    answer = 1.0\n    for _ in range(n):\n        answer *= x\n    return answer",
    "bruteCost": "O(|n| + 1) time and O(1) auxiliary space under fixed-cost arithmetic.",
    "optimal": "Exponentiation by squaring halves the exponent. An odd exponent needs one extra multiplication by x.",
    "optimalCode": "def power(x, n):\n    if n < 0:\n        return power(1 / x, -n)\n    if n == 0:\n        return 1.0\n    half = power(x, n // 2)  # Compute only once.\n    if n % 2 == 0:\n        return half * half\n    return half * half * x",
    "optimalCost": "O(log(|n| + 1) + 1) time and auxiliary stack space; one smaller recursive call per frame. Floating-point rounding and overflow remain possible.",
    "trace": [
      [
        "power(2,5)",
        "wait for power(2,2)",
        "5 is odd"
      ],
      [
        "power(2,2)",
        "wait for power(2,1), then power(2,0)",
        "base returns 1"
      ],
      [
        "unwind",
        "1 → 2 → 4 → 32",
        "32"
      ]
    ],
    "edges": "n = 0 returns 1, including the conventional programming result for 0⁰ here. Zero with negative n is excluded and raises ZeroDivisionError.",
    "follow": "What happens if you call power(x, n//2) twice instead of storing half? The recurrence becomes T(n) = 2T(n/2) + O(1), giving O(n) work for positive n."
  },
  {
    "title": "Subsets",
    "difficulty": "Medium",
    "slug": "subsets",
    "problem": "Given distinct integers, return all subsets, including the empty set. Order does not matter.",
    "hints": [
      "Each position has two choices: skip or include.",
      "Undo a choice before exploring the next branch."
    ],
    "brute": "For each bit mask from 0 to 2ⁿ - 1, inspect all n positions. Bit i says whether position i belongs to the subset.",
    "bruteCode": "def subsets(nums):\n    result = []\n    for mask in range(1 << len(nums)):\n        current = []\n        for i, value in enumerate(nums):\n            if mask & (1 << i):\n                current.append(value)\n        result.append(current)\n    return result",
    "bruteCost": "O((n + 1)2ⁿ) time, O(n) working space excluding O((n + 1)2ⁿ) output. This bound includes n = 0; use the fixed-cost bit-mask model for the count.",
    "optimal": "Build choices incrementally with backtracking: choose, recurse, undo. This avoids scanning every position per result, but copying all outputs still costs Θ(n2ⁿ) for n >= 1.",
    "optimalCode": "def subsets(nums):\n    result, path = [], []\n    def visit(i):\n        if i == len(nums):\n            result.append(path.copy())  # Save a snapshot.\n            return\n        visit(i + 1)                   # Skip nums[i].\n        path.append(nums[i])           # Choose it.\n        visit(i + 1)\n        path.pop()                     # Undo it.\n    visit(0)\n    return result",
    "optimalCost": "O((n + 1)2ⁿ) time and output storage, O(n + 1) auxiliary space for path and frames. It improves shared-prefix work, not the asymptotic output bound.",
    "trace": [
      [
        "nums = [1,2]",
        "skip 1, then skip/include 2",
        "[], [2]"
      ],
      [
        "include 1",
        "skip/include 2",
        "[1], [1,2]"
      ],
      [
        "undo each choice",
        "path is empty again",
        "4 independent lists"
      ]
    ],
    "edges": "[] returns [[]]. Distinct input is required; duplicate values need an additional duplicate-handling rule.",
    "follow": "Why copy path? Appending the same mutable list would make every saved answer change together."
  },
  {
    "title": "N-Queens",
    "difficulty": "Hard",
    "slug": "n-queens",
    "problem": "Place n queens on an n × n board so none share a row, column, or diagonal. Return every board as strings, for n >= 1.",
    "hints": [
      "Place one queen per row.",
      "Keep sets for occupied columns, row-column, and row+column diagonals."
    ],
    "brute": "Try every column in every row, allowing even conflicting choices, then check each completed candidate for attacking pairs.",
    "bruteCode": "def solve_n_queens(n):\n    if n < 1:\n        raise ValueError(\"n must be positive\")\n    result, cols = [], []\n    def visit():\n        if len(cols) == n:\n            for r in range(n):\n                for s in range(r):\n                    if cols[r] == cols[s] or abs(cols[r] - cols[s]) == r - s:\n                        return\n            result.append([\".\" * c + \"Q\" + \".\" * (n - c - 1) for c in cols])\n            return\n        for c in range(n):\n            cols.append(c)\n            visit()\n            cols.pop()\n    visit()\n    return result",
    "bruteCost": "O(nⁿ · n²) time as an upper bound: nⁿ complete candidates with up to O(n²) pair checks. O(n) auxiliary space excluding O(Sn²) returned board characters, where S is the solution count.",
    "optimal": "Prune a branch as soon as it conflicts. A set stores unique values; membership checks are expected O(1), and removing the three markers undoes the choice.",
    "optimalCode": "def solve_n_queens(n):\n    if n < 1:\n        raise ValueError(\"n must be positive\")\n    result, path = [], []\n    columns, down, up = set(), set(), set()\n    def visit(row):\n        if row == n:\n            result.append([\".\" * c + \"Q\" + \".\" * (n - c - 1) for c in path])\n            return\n        for col in range(n):\n            if col in columns or row - col in down or row + col in up:\n                continue\n            columns.add(col)\n            down.add(row - col)\n            up.add(row + col)\n            path.append(col)\n            visit(row + 1)\n            path.pop()\n            columns.remove(col)\n            down.remove(row - col)\n            up.remove(row + col)\n    visit(0)\n    return result",
    "optimalCost": "O(n · n! + S n²) upper-bound time with expected O(1) set actions: at most a permutation-prefix tree, scanning n columns per node, plus board output. O(n) auxiliary space; O(Sn²) output and peak total O(n + Sn²).",
    "trace": [
      [
        "n = 4; row 0 col 1",
        "row 1 can use col 3",
        "path [1,3]"
      ],
      [
        "row 2 col 0",
        "row 3 col 2",
        "[1,3,0,2]"
      ],
      [
        "save then undo",
        "eventually find [2,0,3,1]",
        "2 boards"
      ]
    ],
    "edges": "n = 1 has one board; n = 2 and n = 3 have none. Large n has expensive search and output; this is a stretch problem, not a fast production solver.",
    "follow": "Can you use bit masks to enumerate only available columns? How would counting boards instead of returning boards change output storage?"
  }
];
  const practice = [["Power of Two", "Easy", "power-of-two", "Halve toward a base case"], ["Reverse String", "Easy", "reverse-string", "Shrink an interval"], ["Fibonacci Number", "Easy", "fibonacci-number", "Repeated subproblems"], ["Pow(x, n)", "Medium", "powx-n", "Halve the exponent"], ["Subsets", "Medium", "subsets", "Include / skip"], ["Generate Parentheses", "Medium", "generate-parentheses", "Prune invalid prefixes"], ["Permutations", "Medium", "permutations", "Choose / recurse / undo"], ["Combination Sum", "Medium", "combination-sum", "Track remaining total"], ["N-Queens", "Hard", "n-queens", "Prune attacking positions"], ["Sudoku Solver", "Hard", "sudoku-solver", "Choose a valid digit"]];
  const quiz = [{"question": "What makes factorial stop for nonnegative n?", "options": ["The computer gets tired", "A base case at n = 0 and a decreasing n", "A return only after the recursive call"], "correct": 1, "why": "A stopping rule must be reachable. Subtracting one from nonnegative n eventually reaches zero."}, {"question": "factorial(3) is waiting for factorial(2). Which n is saved in the older frame?", "options": ["2", "0", "3"], "correct": 2, "why": "Each call owns its local n. The caller keeps 3 while the child works with 2."}, {"question": "For recursive_sum on 3 items, how many visit frames are live at the deepest point?", "options": ["3", "4", "8"], "correct": 1, "why": "visit(0), visit(1), visit(2), and the empty-suffix visit(3) coexist. The wrapper adds one more frame, making 5 total."}, {"question": "Naive Fibonacci has two recursive branches. What is its peak stack-space bound?", "options": ["O(2\u207f)", "O(n)", "O(1)"], "correct": 1, "why": "Many calls happen over time, but only a single root-to-leaf path and its saved frames are live together. Depth is O(n)."}, {"question": "Why does the subset solution save path.copy()?", "options": ["To stop recursion", "To sort the answer", "To keep an independent result before path changes"], "correct": 2, "why": "Backtracking edits the same working path. A copy preserves each completed answer."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('recursion-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('recursion-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-recursion-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('recursion-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`recursion-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('recursion-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain the growth!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="recursion-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="recursion-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('recursion-quiz-saved').textContent = store.write('dsa-recursion-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('recursion-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-recursion-quiz-v1', answers); render();
      document.getElementById('recursion-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('recursion-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form = document.getElementById('recursion-form'), operation = document.getElementById('recursion-operation');
    const input = document.getElementById('recursion-input'), error = document.getElementById('recursion-error');
    const player = new window.DSAAnimator(document.getElementById('recursion-player'));
    function clear() { player.load([], algorithms[operation.value].code); error.textContent = ''; input.removeAttribute('aria-invalid'); }
    function fields() {
      const algorithm = algorithms[operation.value];
      document.getElementById('recursion-input-label').textContent = algorithm.label;
      document.getElementById('recursion-help').textContent = algorithm.help;
      input.value = algorithm.sample;
    }
    function build(event) {
      event?.preventDefault(); clear();
      try {
        const value = operation.value === 'sum' ? parseArray(input.value) : parseInteger(input.value);
        player.load(algorithms[operation.value].record(value), algorithms[operation.value].code);
      } catch (failure) { error.textContent = failure.message; input.setAttribute('aria-invalid', 'true'); }
    }
    form.addEventListener('submit', build);
    input.addEventListener('input', clear);
    operation.addEventListener('change', () => { fields(); clear(); });
    fields(); build(); renderSolutions(); setupQuiz();
  }
  window.RecursionLesson = { algorithms, parseInteger, parseArray, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
