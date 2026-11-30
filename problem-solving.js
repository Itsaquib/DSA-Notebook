/* Solve the actual input; preserve independent snapshots for every teaching step. */
(() => {
  'use strict';
  function parseArray(text) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    const body = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1).trim() : raw;
    if (!body || !/^-?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body)) throw new Error('Enter whole numbers separated by commas or spaces, or [] for an empty list.');
    const nums = body.split(/[\s,]+/).map(Number);
    if (nums.length > 12 || nums.some(n => !Number.isSafeInteger(n) || Math.abs(n) > 99)) throw new Error('Use up to 12 integers from -99 to 99.');
    return nums;
  }
  function parseTarget(text) {
    const raw = String(text).trim();
    if (!/^-?\d+$/.test(raw) || Math.abs(Number(raw)) > 198) throw new Error('Enter a whole-number target from -198 to 198.');
    return Number(raw);
  }
  function validate(nums, target) {
    if (!Array.isArray(nums) || nums.length > 12 || nums.some(n => !Number.isInteger(n) || Math.abs(n) > 99)) throw new Error('Use up to 12 integers from -99 to 99.');
    if (!Number.isInteger(target) || Math.abs(target) > 198) throw new Error('Target must be an integer from -198 to 198.');
  }
  function trace(nums) {
    const steps = [];
    let work = 0;
    return { steps, tick() { work++; },
      add(line, caption, { checking = [], changing = [], done = [], variables = '', seen, result, resultSet = false } = {}) {
        const step = { array: [...nums], line, caption, checking: [...checking], changing: [...changing], done: [...done], variables, work,
          result, resultSet, metrics: { 'Counted work units': work } };
        if (seen) step.lanes = [
          { label: 'Input · original indexes', values: [...nums], checking: [...checking], changing: [...changing], done: [...done], emptyMessage: '[] · no values' },
          { label: 'Seen values → earlier indexes', values: [...seen].map(([value, index]) => `${value} → ${index}`), emptyMessage: 'No earlier values yet.' }
        ];
        steps.push(step);
      }
    };
  }
  const algorithms = {
    pairs: {
      code: ['def two_sum_brute(nums, target):', '    for i in range(len(nums)):', '        for j in range(i + 1, len(nums)):', '            if nums[i] + nums[j] == target:', '                return [i, j]', '    return None'],
      record(nums, target) {
        validate(nums, target); const t = trace(nums);
        t.add(1, 'Contract: return two distinct original indexes adding to the target, or None.');
        for (let i = 0; i < nums.length; i++) {
          t.add(2, `Fix i = ${i}. Only later indexes may be partners.`, { checking: [i] });
          for (let j = i + 1; j < nums.length; j++) {
            t.add(3, `Try j = ${j}; i and j cannot be the same position.`, { checking: [i, j] });
            t.tick(); t.add(4, `Check ${nums[i]} + ${nums[j]} against ${target}.`, { checking: [i, j] });
            if (nums[i] + nums[j] === target) {
              t.add(5, `Found distinct indexes ${i} and ${j}.`, { done: [i, j], result: [i, j], resultSet: true }); return t.steps;
            }
          }
        }
        t.add(6, 'Every allowed pair was checked. No solution: return None.', { done: nums.map((_, i) => i), result: null, resultSet: true });
        return t.steps;
      }
    },
    seen: {
      code: ['def two_sum_seen(nums, target):', '    seen = {}', '    for j, value in enumerate(nums):', '        needed = target - value', '        if needed in seen:', '            return [seen[needed], j]', '        seen[value] = j  # Check first: do not reuse this index.', '    return None'],
      record(nums, target) {
        validate(nums, target); const t = trace(nums), seen = new Map();
        const add = (line, caption, state = {}) => t.add(line, caption, { ...state, seen });
        add(1, 'Same input and contract. Now reuse facts about earlier positions.');
        add(2, 'Create an empty dictionary: a value maps to an earlier index.');
        for (let j = 0; j < nums.length; j++) {
          const value = nums[j], needed = target - value;
          add(3, `Visit index ${j}, value ${value}.`, { checking: [j] });
          add(4, `A partner must be ${target} − ${value} = ${needed}.`, { checking: [j], variables: `needed = ${needed}` });
          t.tick(); add(5, `Is ${needed} already in seen? One membership check.`, { checking: [j] });
          if (seen.has(needed)) {
            const i = seen.get(needed); add(6, `Earlier index ${i} and current index ${j} form an answer.`, { done: [i, j], result: [i, j], resultSet: true }); return t.steps;
          }
          seen.set(value, j); add(7, `Remember ${value} → ${j}, after checking. This prevents reusing index ${j}.`, { changing: [j] });
        }
        add(8, 'No earlier partner matched. Return None.', { done: nums.map((_, i) => i), result: null, resultSet: true }); return t.steps;
      }
    },
    best: {
      code: ['def max_subarray(nums):', '    if not nums:', '        return None', '    ending = best = nums[0]  # A nonempty answer can be negative.', '    for i in range(1, len(nums)):', '        ending = max(nums[i], ending + nums[i])', '        best = max(best, ending)', '    return best'],
      record(nums) {
        validate(nums, 0); const t = trace(nums);
        t.add(1, 'Contract: largest sum of a nonempty contiguous segment; None for an empty list.');
        t.add(2, 'Is the list empty?');
        if (!nums.length) { t.add(3, 'No nonempty segment exists. Return None.', { result: null, resultSet: true }); return t.steps; }
        let ending = nums[0], best = ending;
        t.add(4, `Start from the first value, ${ending}, not zero.`, { changing: [0], variables: `ending = ${ending}; best = ${best}` });
        for (let i = 1; i < nums.length; i++) {
          const value = nums[i]; t.add(5, `Visit value ${value} at index ${i}.`, { checking: [i] });
          ending = Math.max(value, ending + value); t.tick();
          t.add(6, `Start here or extend the previous segment: best ending here is ${ending}.`, { changing: [i], variables: `ending = ${ending}; best = ${best}` });
          best = Math.max(best, ending); t.tick();
          t.add(7, `Best across all endpoints visited so far is ${best}.`, { done: [i], variables: `ending = ${ending}; best = ${best}` });
        }
        t.add(8, `Return the largest nonempty segment sum: ${best}.`, { done: nums.map((_, i) => i), result: best, resultSet: true }); return t.steps;
      }
    }
  };
  const solutions = [
  {
    "title": "Two Sum",
    "difficulty": "Easy",
    "slug": "two-sum",
    "problem": "Given integer nums and target, return any two distinct original indexes whose values sum to target. Our standalone version returns None if no pair exists, extending the official one-solution guarantee.",
    "hints": [
      "Write the second index strictly after the first.",
      "For current value x, the only needed partner is target - x."
    ],
    "brute": "Check each unordered pair of positions once. This is a useful correctness baseline and a small-input test oracle.",
    "bruteCode": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return None",
    "bruteCost": "O(n²) worst-case time and O(1) auxiliary space. It checks at most n(n - 1)/2 pairs; output has at most two indexes.",
    "optimal": "Remember earlier values in a dictionary, which maps keys to values. Check before storing the current value so one position cannot serve as both indexes.",
    "optimalCode": "def two_sum(nums, target):\n    seen = {}\n    for j, value in enumerate(nums):\n        needed = target - value\n        if needed in seen:\n            return [seen[needed], j]\n        seen[value] = j  # Check first: do not reuse this index.\n    return None",
    "optimalCost": "O(n) expected time with expected O(1) dictionary actions, O(n) auxiliary space, and O(1) output. Hash collisions can degrade the worst case to O(n²); this is not a deterministic constant-time lookup guarantee.",
    "trace": [
      [
        "[3,3], target 6",
        "j=0 needs 3; nothing seen",
        "store 3 → 0"
      ],
      [
        "j=1",
        "needs 3; found at index 0",
        "return [0,1]"
      ]
    ],
    "edges": "Empty or singleton inputs return None. Equal values at different positions may form a pair; negative values are valid.",
    "follow": "If input is sorted, can two moving endpoints save memory? If you sort unsorted input, preserve original indexes and count sorting costs."
  },
  {
    "title": "Best Time to Buy and Sell Stock",
    "difficulty": "Easy",
    "slug": "best-time-to-buy-and-sell-stock",
    "problem": "Given nonnegative daily prices, buy once and sell on a later day. Return the largest profit, or 0 if no profitable trade exists.",
    "hints": [
      "Buying must happen before selling.",
      "What is the cheapest earlier price for today’s sale?"
    ],
    "brute": "Try every buy day and every later sell day, keeping the greatest nonnegative difference.",
    "bruteCode": "def max_profit(prices):\n    best = 0\n    for buy in range(len(prices)):\n        for sell in range(buy + 1, len(prices)):\n            best = max(best, prices[sell] - prices[buy])\n    return best",
    "bruteCost": "O(n²) worst-case time, O(1) auxiliary space and scalar output. Every allowed buy/sell pair is considered.",
    "optimal": "Keep the minimum earlier price and best profit so far. Evaluate selling today before allowing today to become the minimum for future days.",
    "optimalCode": "def max_profit(prices):\n    if not prices:\n        return 0\n    cheapest = prices[0]\n    best = 0\n    for day in range(1, len(prices)):\n        best = max(best, prices[day] - cheapest)  # Sell after an earlier buy.\n        cheapest = min(cheapest, prices[day])\n    return best",
    "optimalCost": "O(n) time, O(1) auxiliary space and scalar output. Each day updates two summary values instead of rescanning earlier days.",
    "trace": [
      [
        "[7,1,5,3,6,4]",
        "cheapest starts 7",
        "best 0"
      ],
      [
        "day 1 price 1",
        "sale would lose; cheapest becomes 1",
        "best 0"
      ],
      [
        "day 4 price 6",
        "sell after earlier price 1",
        "best 5"
      ]
    ],
    "edges": "Empty, one day, equal prices, or strictly falling prices return 0. You cannot sell before buying.",
    "follow": "How does allowing multiple transactions change the contract? Do not silently solve that different problem."
  },
  {
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "slug": "longest-substring-without-repeating-characters",
    "problem": "Return the length of the longest contiguous substring with no repeated character. A substring cannot skip positions.",
    "hints": [
      "Start with every left endpoint and extend until a repeat.",
      "Keep a left boundary that never moves backward."
    ],
    "brute": "Start a fresh set at each position, extending right until a character repeats. A set stores unique values.",
    "bruteCode": "def longest_unique(s):\n    best = 0\n    for left in range(len(s)):\n        seen = set()\n        for right in range(left, len(s)):\n            if s[right] in seen:\n                break\n            seen.add(s[right])\n            best = max(best, right - left + 1)\n    return best",
    "bruteCost": "O(n²) expected time and O(min(n, A)) auxiliary space for A distinct possible characters, with expected O(1) set actions. The returned length is scalar.",
    "optimal": "Use a sliding window: a contiguous interval whose boundaries move forward. Track each character’s latest index; move left beyond its old occurrence, but never backward.",
    "optimalCode": "def longest_unique(s):\n    last = {}\n    left = best = 0\n    for right, char in enumerate(s):\n        if char in last:\n            left = max(left, last[char] + 1)  # Never move left backward.\n        last[char] = right\n        best = max(best, right - left + 1)\n    return best",
    "optimalCost": "O(n) expected time with expected O(1) dictionary actions; O(min(n, A)) auxiliary space and scalar output. Without hashing assumptions, worst-case time can degrade.",
    "trace": [
      [
        "abba: a then b",
        "window ab",
        "best 2"
      ],
      [
        "second b at index 2",
        "left jumps to 2",
        "window b"
      ],
      [
        "a at index 3",
        "old a was before left; do not move left backward",
        "window ba, answer 2"
      ]
    ],
    "edges": "Empty returns 0; repeated identical characters return 1. Python iterates Unicode code points, which need not be complete visible grapheme clusters.",
    "follow": "Return the actual substring while tracking its best boundaries, and count the O(k) returned-string copy for length k."
  },
  {
    "title": "Product of Array Except Self",
    "difficulty": "Medium",
    "slug": "product-of-array-except-self",
    "problem": "For each index, return the product of all other elements without division. Use the empty-product convention 1, so [] returns [] and a singleton returns [1].",
    "hints": [
      "For index i, split the other elements into a left part and a right part.",
      "Reuse the output list to store left products first."
    ],
    "brute": "For each output index, multiply every other input value. This works with zeros and needs no division.",
    "bruteCode": "def product_except_self(nums):\n    answer = []\n    for i in range(len(nums)):\n        product = 1\n        for j in range(len(nums)):\n            if i != j:\n                product *= nums[j]\n        answer.append(product)\n    return answer",
    "bruteCost": "O(n²) time, O(1) auxiliary space excluding O(n) output. Arithmetic is counted in the fixed-size-value model.",
    "optimal": "A prefix is the part before a position; a suffix is the part after it. First store left products in the output, then multiply by a running right product while walking backward.",
    "optimalCode": "def product_except_self(nums):\n    answer = [1] * len(nums)\n    prefix = 1\n    for i in range(len(nums)):\n        answer[i] = prefix  # Product strictly before i.\n        prefix *= nums[i]\n    suffix = 1\n    for i in range(len(nums) - 1, -1, -1):\n        answer[i] *= suffix\n        suffix *= nums[i]\n    return answer",
    "optimalCost": "O(n) time, O(1) auxiliary space excluding O(n) returned output; peak extra storage including output is O(n). Two full scans avoid repeated products; large Python integers add digit-dependent costs.",
    "trace": [
      [
        "[1,2,3,4]",
        "left products before each position",
        "[1,1,2,6]"
      ],
      [
        "walk backward",
        "multiply by right products 1,4,12,24",
        "[24,12,8,6]"
      ]
    ],
    "edges": "One zero leaves only its own output possibly nonzero; two zeros give all zeros. Negative inputs work; no division is needed.",
    "follow": "What if division were allowed? You would still need careful zero handling; explain why this method avoids it entirely."
  },
  {
    "title": "Trapping Rain Water",
    "difficulty": "Hard",
    "slug": "trapping-rain-water",
    "problem": "Given nonnegative integer bar heights of unit width, return the total trapped rainwater. Water above a bar is limited by the shorter of the tallest walls on its two sides.",
    "hints": [
      "A bar’s height alone is insufficient: inspect both sides.",
      "Precompute the best left and right walls instead of rescanning."
    ],
    "brute": "At every index, scan both sides to find the highest left and right walls, including the current bar. Add min(left, right) - height.",
    "bruteCode": "def trapped_water(height):\n    total = 0\n    for i in range(len(height)):\n        left = right = height[i]\n        for j in range(i):\n            left = max(left, height[j])\n        for j in range(i + 1, len(height)):\n            right = max(right, height[j])\n        total += min(left, right) - height[i]\n    return total",
    "bruteCost": "O(n²) time and O(1) auxiliary space plus scalar output. Each bar scans up to n - 1 other bars.",
    "optimal": "Build arrays of tallest walls seen from each direction. They are a time-for-memory trade: each wall answer can then be reused in constant time.",
    "optimalCode": "def trapped_water(height):\n    if not height:\n        return 0\n    n = len(height)\n    left, right = [0] * n, [0] * n\n    left[0], right[-1] = height[0], height[-1]\n    for i in range(1, n):\n        left[i] = max(left[i - 1], height[i])  # Reuse the previous wall.\n    for i in range(n - 2, -1, -1):\n        right[i] = max(right[i + 1], height[i])\n    total = 0\n    for i in range(n):\n        total += min(left[i], right[i]) - height[i]\n    return total",
    "optimalCost": "O(n) worst-case time and O(n) auxiliary space for two wall arrays; scalar output. Three linear scans replace a scan for every bar, and both arrays coexist at peak.",
    "trace": [
      [
        "height [3,0,2,0,4]",
        "left [3,3,3,3,4], right [4,4,4,4,4]",
        "walls known"
      ],
      [
        "per-index water",
        "[0,3,1,3,0]",
        "total 7"
      ]
    ],
    "edges": "Empty, one bar, two bars, or monotone heights trap 0. Heights must be nonnegative; a low bar alone does not imply trapped water.",
    "follow": "Can two endpoints and two wall maxima reduce auxiliary storage to O(1)? Prove which side is safe to settle before implementing that later two-pointer technique."
  }
];
  const practice = [["Two Sum", "Easy", "two-sum", "Clarify indexes and duplicate values"], ["Best Time to Buy and Sell Stock", "Easy", "best-time-to-buy-and-sell-stock", "Summarize earlier work"], ["Contains Duplicate", "Easy", "contains-duplicate", "Trade memory for repeated searches"], ["Valid Anagram", "Easy", "valid-anagram", "Count frequencies"], ["Maximum Subarray", "Medium", "maximum-subarray", "State a running invariant"], ["Longest Substring Without Repeating Characters", "Medium", "longest-substring-without-repeating-characters", "Contiguous window"], ["Product of Array Except Self", "Medium", "product-of-array-except-self", "Reuse prefix and suffix work"], ["3Sum", "Medium", "3sum", "Discuss duplicate outputs"], ["Trapping Rain Water", "Hard", "trapping-rain-water", "Precompute boundaries"], ["Largest Rectangle in Histogram", "Hard", "largest-rectangle-in-histogram", "Find repeated boundary work"]];
  const quiz = [{"question": "Before coding Two Sum, which question clarifies the output contract?", "options": ["Which editor should I use?", "Should I return values or original indexes?", "Can I ignore repeated values?"], "correct": 1, "why": "Values and indexes are different outputs. Also ask whether positions must differ and what to return if no answer exists."}, {"question": "Why keep a slow correct baseline?", "options": ["It is always the final solution", "It replaces all tests", "It gives an oracle for checking faster code on small inputs"], "correct": 2, "why": "An oracle is a trusted reference answer. Compare valid outputs by the contract, since multiple index pairs can all be correct."}, {"question": "Why check the needed partner before storing the current Two Sum value?", "options": ["To prevent using one index twice", "To sort the dictionary", "To remove negative values"], "correct": 0, "why": "Before the check, seen contains only earlier positions. On [3] with target 6, storing first would create a false pair [0,0]."}, {"question": "What must a loop invariant establish?", "options": ["Only that it sounds plausible", "Initialization, preservation, and how it gives the final answer", "That the runtime is constant"], "correct": 1, "why": "An invariant is a fact true at a chosen point in every iteration. Prove it starts true, survives updates, and implies correctness at termination."}, {"question": "For a nonempty maximum-subarray problem, why is best = 0 unsafe?", "options": ["Zero is never allowed in Python", "It uses more memory", "All-negative input could wrongly return the empty segment\u2019s sum"], "correct": 2, "why": "For [-5,-2], the largest nonempty sum is -2, not 0. Initialize from a real input value and define empty-input behavior separately."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('problem-solving-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('problem-solving-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-problem-solving-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('problem-solving-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`problem-solving-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('problem-solving-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain your plan!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="problem-solving-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="problem-solving-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('problem-solving-quiz-saved').textContent = store.write('dsa-problem-solving-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('problem-solving-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-problem-solving-quiz-v1', answers); render();
      document.getElementById('problem-solving-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('problem-solving-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form = document.getElementById('plan-form'), input = document.getElementById('plan-input');
    const operation = document.getElementById('plan-operation'), target = document.getElementById('plan-target');
    const error = document.getElementById('plan-error'), targetField = document.getElementById('plan-target-field');
    const player = new window.DSAAnimator(document.getElementById('plan-player'));
    function clear() { player.load([], algorithms[operation.value].code); error.textContent = ''; [input, target].forEach(n => n.removeAttribute('aria-invalid')); }
    function fields() { targetField.hidden = operation.value === 'best'; target.disabled = targetField.hidden; }
    function build(event) {
      event?.preventDefault(); clear(); let source = input;
      try {
        const nums = parseArray(input.value); source = target;
        const needle = target.disabled ? 0 : parseTarget(target.value);
        player.load(algorithms[operation.value].record(nums, needle), algorithms[operation.value].code);
      } catch (failure) { error.textContent = failure.message; source.setAttribute('aria-invalid', 'true'); }
    }
    form.addEventListener('submit', build);
    [input, target].forEach(n => n.addEventListener('input', clear));
    operation.addEventListener('change', () => { fields(); clear(); });
    fields(); build(); renderSolutions(); setupQuiz();
  }
  window.ProblemSolvingLesson = { algorithms, parseArray, parseTarget, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
