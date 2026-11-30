/* Arrays: real operation traces, original solutions, practice, and quiz. */
(() => {
  'use strict';
  const algorithms = {
    access: {
      code: ['def access(nums, index):', '    return nums[index]'],
      record(nums, index) {
        const steps = [];
        const add = recorder(steps, nums);
        add(1, 'We know the index. There is no need to scan earlier boxes.');
        add(2, `Jump straight to index ${index}.`, { checking: [index], variables: `index = ${index}` });
        add(2, `Return ${nums[index]}. One lookup, regardless of the row’s length.`, { done: [index], variables: `result = ${nums[index]}` });
        return steps;
      }
    },
    update: {
      code: ['def update(nums, index, value):', '    nums[index] = value', '    return nums'],
      record(nums, index, value) {
        const steps = [], add = recorder(steps, nums);
        add(1, `Replace the value at index ${index}. The length will stay the same.`);
        add(2, `Find index ${index}; it currently holds ${nums[index]}.`, { checking: [index] });
        nums[index] = value;
        add(2, `Write ${value} into index ${index}. No values need to shift.`, { changing: [index] });
        add(3, 'Return the updated list.', { done: [index] });
        return steps;
      }
    },
    traverse: {
      code: ['def total_values(nums):', '    total = 0', '    for i in range(len(nums)):', '        total += nums[i]', '    return total'],
      record(nums) {
        const steps = [], add = recorder(steps, nums), visited = [];
        add(1, 'Traverse means visit every value. Let’s add them up.');
        let total = 0;
        add(2, 'Start the running total at 0.', { variables: 'total = 0' });
        for (let i = 0; i < nums.length; i++) {
          add(3, `Visit index ${i}.`, { checking: [i], done: visited, variables: `i = ${i}, total = ${total}` });
          const old = total; total += nums[i]; visited.push(i);
          add(4, `${old} + ${nums[i]} = ${total}. This box is done.`, { done: visited, variables: `i = ${i}, total = ${total}` });
        }
        add(5, nums.length ? `Every box was visited. Return ${total}.` : 'No boxes to visit. The total of an empty list is 0.', { done: visited, variables: `result = ${total}` });
        return steps;
      }
    },
    search: {
      code: ['def find_first(nums, target):', '    for i in range(len(nums)):', '        if nums[i] == target:', '            return i', '    return -1'],
      record(nums, _index, target) {
        const steps = [], add = recorder(steps, nums), visited = [];
        add(1, `Find the first value equal to ${target}.`, { variables: `target = ${target}` });
        for (let i = 0; i < nums.length; i++) {
          add(2, `Take the next index: ${i}.`, { checking: [i], done: visited, variables: `i = ${i}, target = ${target}` });
          const match = nums[i] === target;
          add(3, `${nums[i]} ${match ? '==' : '!='} ${target}. ${match ? 'We found it!' : 'Keep looking.'}`, { checking: [i], done: visited });
          visited.push(i);
          if (match) {
            add(4, `Return index ${i}, the first match.`, { done: visited, variables: `result = ${i}` });
            return steps;
          }
        }
        add(5, nums.length ? 'No match in the row. Return -1, our “not found” signal.' : 'The list is empty, so there is no match. Return -1.', { done: visited, variables: 'result = -1' });
        return steps;
      }
    },
    insert: {
      code: ['def insert_value(nums, index, value):', '    nums.append(None)  # Make one slot.', '    j = len(nums) - 1', '    while j > index:', '        nums[j] = nums[j - 1]', '        j -= 1', '    nums[index] = value', '    return nums'],
      record(nums, index, value) {
        const steps = [], add = recorder(steps, nums);
        add(1, `Insert ${value} at index ${index}. Later values must move right.`);
        nums.push(null);
        add(2, 'Append an empty slot. None is shown as a dot.', { changing: [nums.length - 1] });
        let j = nums.length - 1;
        add(3, `Start j at the last slot: ${j}.`, { checking: [j], variables: `j = ${j}, index = ${index}` });
        while (j > index) {
          add(4, `${j} > ${index}, so there is still a value to shift.`, { checking: [j, j - 1], variables: `j = ${j}` });
          nums[j] = nums[j - 1];
          add(5, `Copy ${nums[j]} from index ${j - 1} into index ${j}.`, { changing: [j], checking: [j - 1] });
          j--;
          add(6, `Move j one slot left, to ${j}.`, { checking: [j], variables: `j = ${j}` });
        }
        add(4, `${j} > ${index} is false. The shifting loop stops.`, { checking: [j] });
        nums[index] = value;
        add(7, `Write ${value} into index ${index}.`, { changing: [index] });
        add(8, 'Return the list. Every original value is still in order.', { done: nums.map((_, i) => i) });
        return steps;
      }
    },
    delete: {
      code: ['def delete_value(nums, index):', '    removed = nums[index]', '    j = index', '    while j < len(nums) - 1:', '        nums[j] = nums[j + 1]', '        j += 1', '    nums.pop()  # Remove the last slot.', '    return removed'],
      record(nums, index) {
        const steps = [], add = recorder(steps, nums);
        add(1, `Delete the value at index ${index}. Later values must move left.`);
        const removed = nums[index];
        add(2, `Save ${removed} before overwriting its slot.`, { checking: [index], variables: `removed = ${removed}` });
        let j = index;
        add(3, `Start j at the gap: ${j}.`, { checking: [j], variables: `j = ${j}` });
        while (j < nums.length - 1) {
          add(4, `${j} < ${nums.length - 1}, so there is a next value to copy.`, { checking: [j, j + 1] });
          nums[j] = nums[j + 1];
          add(5, `Copy ${nums[j]} from index ${j + 1} into index ${j}.`, { changing: [j], checking: [j + 1] });
          j++;
          add(6, `Move j one slot right, to ${j}.`, { checking: [j], variables: `j = ${j}` });
        }
        add(4, `${j} < ${nums.length - 1} is false. The shifting loop stops.`, { checking: [j] });
        nums.pop();
        add(7, 'Remove the extra last slot. The row is one item shorter.', { done: nums.map((_, i) => i) });
        add(8, `Return the removed value: ${removed}.`, { done: nums.map((_, i) => i), variables: `result = ${removed}` });
        return steps;
      }
    }
  };

  // Copy every array so future changes cannot alter an earlier frame.
  function recorder(steps, nums) {
    return (line, caption, extra = {}) => steps.push({
      line, caption, array: [...nums], variables: extra.variables || '',
      checking: [...(extra.checking || [])], changing: [...(extra.changing || [])], done: [...(extra.done || [])]
    });
  }

  function parseArray(text) {
    let value = text.trim();
    if (!value) throw new Error('Type a few numbers, or use [] for an empty array.');
    if (value.startsWith('[') && value.endsWith(']')) value = value.slice(1, -1).trim();
    else if (value.includes('[') || value.includes(']')) throw new Error('Use matching brackets, such as [1, 2, 3], or leave both brackets out.');
    if (!value) return [];
    if (/^,|,$|,\s*,/.test(value)) throw new Error('A number is missing beside a comma. Try 1, 2, 3.');
    const pieces = value.split(/[\s,]+/);
    if (pieces.length > 16) throw new Error('Use 16 numbers or fewer so every step stays easy to follow.');
    return pieces.map(piece => parseInteger(piece, 'Array values'));
  }

  function parseInteger(text, label) {
    if (!/^-?\d+$/.test(String(text).trim())) throw new Error(`${label} must be whole numbers, such as -3, 0, or 8.`);
    const number = Number(text);
    if (!Number.isSafeInteger(number) || Math.abs(number) > 9999) throw new Error(`${label} must be between -9999 and 9999 for this visualizer.`);
    return number;
  }

  function validateRun(operation, nums, index, value) {
    if (!algorithms[operation]) throw new Error('Choose an operation first.');
    if (['access', 'update', 'delete', 'insert'].includes(operation)) {
      if (!Number.isInteger(index)) throw new Error('The index must be a whole number.');
      if (!nums.length && operation !== 'insert') throw new Error('This operation needs an element. Add a number, or try inserting at index 0 into [].');
      const max = operation === 'insert' ? nums.length : nums.length - 1;
      if (index < 0 || index > max) throw new Error(`Choose an index from 0 to ${max}. ${operation === 'insert' ? 'Index ' + nums.length + ' inserts at the end.' : 'The last index is length minus 1.'}`);
    }
    if (['update', 'search', 'insert'].includes(operation) && !Number.isInteger(value)) throw new Error('Enter a whole number for the value.');
  }

  const solutions = [
    {
      title: 'Running Sum of 1d Array', difficulty: 'Easy', slug: 'running-sum-of-1d-array',
      problem: 'For each position, return the sum of all values from the start through that position. For [1, 2, 3, 4], return [1, 3, 6, 10].',
      hints: ['The sum for index 2 shares most of its work with the sum for index 1.', 'Keep one running total. Add the next number instead of starting over.'],
      brute: 'For every ending position, add all values from the start again. Repeated work makes this quadratic.',
      bruteCode: `def running_sum_brute(nums):
    answer = []
    for end in range(len(nums)):
        total = 0
        for i in range(end + 1):
            total += nums[i]
        answer.append(total)
    return answer`,
      bruteCost: 'O(n²) time: 1 + 2 + … + n additions. O(1) auxiliary space, plus O(n) returned output.',
      optimal: 'A prefix is the part from the beginning through a position. Carry its total forward; each number is added once. This is a prefix sum.',
      optimalCode: `def running_sum(nums):
    answer = []
    total = 0
    for value in nums:
        total += value       # Reuse the previous prefix total.
        answer.append(total)
    return answer`,
      optimalCost: 'O(n) time: visit each value once. O(1) auxiliary space and O(n) output. The input stays unchanged.',
      trace: [['Read 1', 'total = 1', '[1]'], ['Read 2', 'total = 3', '[1, 3]'], ['Read 3', 'total = 6', '[1, 3, 6]'], ['Read 4', 'total = 10', '[1, 3, 6, 10]']],
      edges: 'Empty input returns []. Negative numbers work too; the running total does not have to grow.',
      follow: 'Could you overwrite nums to avoid a separate output list? Yes, if changing the input is allowed.'
    },
    {
      title: 'Move Zeroes', difficulty: 'Easy', slug: 'move-zeroes',
      problem: 'Move all zeros to the end of the original list. Keep the other values in their original order. [0, 1, 0, 3, 12] becomes [1, 3, 12, 0, 0].',
      hints: ['Separate the place you are reading from the place you will next write.', 'Copy nonzero values to the front. Then fill the remaining slots with zeros.'],
      brute: 'Make a list of all nonzero values and add enough zeros. Copy that full result back to the original list.',
      bruteCode: `def move_zeroes_brute(nums):
    kept = [value for value in nums if value != 0]
    zero_count = len(nums) - len(kept)
    nums[:] = kept + [0] * zero_count  # Replace contents in place.
    # No return value: nums itself has changed.`,
      bruteCost: 'O(n) time, O(n) auxiliary space for temporary lists. The goal now is to save memory, not improve the time bound.',
      optimal: 'Use read and write indexes, a two-pointer pattern. Everything before write is the nonzero part already collected in order. Write never moves ahead of read, so unread values stay safe.',
      optimalCode: `def move_zeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write] = nums[read]
            write += 1
    for i in range(write, len(nums)):
        nums[i] = 0          # Clear the leftover slots.
    # No return value: inspect nums after calling this.`,
      optimalCost: 'O(n) time: one scan and at most n zero writes. O(1) auxiliary space: a few indexes. It changes the input and creates no output list.',
      trace: [['Read 0', 'write = 0; skip', '[0, 1, 0, 3, 12]'], ['Read 1', 'write 1 at index 0', '[1, 1, 0, 3, 12]'], ['Read 3, then 12', 'write at indexes 1, 2', '[1, 3, 12, 3, 12]'], ['Fill rest with zero', 'indexes 3 and 4', '[1, 3, 12, 0, 0]']],
      edges: 'Empty input needs no work. All zeros, no zeros, and repeated nonzero values keep the correct order.',
      follow: 'What if writes are expensive? Swap only when read and write differ, and compare how many writes each version uses.'
    },
    {
      title: 'Maximum Subarray', difficulty: 'Medium', slug: 'maximum-subarray',
      problem: 'Find the largest sum of a nonempty contiguous piece of the list. For [-2, 1, -3, 4, -1, 2, 1, -5, 4], the answer is 6 from [4, -1, 2, 1].',
      hints: ['For a piece ending here, should you extend the previous piece or start fresh?', 'If the previous sum is negative, carrying it makes the next value worse.'],
      brute: 'Try each start and extend its end, updating the sum as you go. This avoids re-summing each piece but still checks every start/end pair.',
      bruteCode: `def max_subarray_brute(nums):
    if not nums:
        return 0           # Our extension for empty input.
    best = nums[0]
    for start in range(len(nums)):
        total = 0
        for end in range(start, len(nums)):
            total += nums[end]
            best = max(best, total)
    return best`,
      bruteCost: 'O(n²) time for all start/end pairs. O(1) auxiliary space; the answer is one number.',
      optimal: 'Keep the best sum ending at the current position, and the best sum seen anywhere. At each value, choose between extending and restarting. This is Kadane’s algorithm; its rule reuses a smaller answer to build the next one.',
      optimalCode: `def max_subarray(nums):
    if not nums:
        return 0           # Official problem assumes nonempty input.
    ending = best = nums[0]
    for i in range(1, len(nums)):
        ending = max(nums[i], ending + nums[i])
        best = max(best, ending)
    return best`,
      optimalCost: 'O(n) time: one pass. O(1) auxiliary space: two running sums. The input stays unchanged.',
      trace: [['Start: -2', 'ending = -2', 'best = -2'], ['1, then -3', 'ending: 1, -2', 'best = 1'], ['4, then -1', 'ending: 4, 3', 'best = 4'], ['2, then 1', 'ending: 5, 6', 'best = 6'], ['-5, then 4', 'ending: 1, 5', 'best = 6']],
      edges: 'For [-5, -2, -9], return -2, not 0. Starting best at nums[0] handles all-negative inputs. Our optional empty-input convention returns 0.',
      follow: 'Can you also return the start and end indexes? Save a candidate start when you restart, and save the best range when best improves.'
    },
    {
      title: 'Product of Array Except Self', difficulty: 'Medium', slug: 'product-of-array-except-self',
      problem: 'For each position, return the product of every other value. Do not use division. [1, 2, 3, 4] becomes [24, 12, 8, 6].',
      hints: ['Every other value is either to the left or to the right.', 'Store the left products in the output. Then multiply by a right product during a backward pass.'],
      brute: 'For each index, multiply all values at different indexes. No division is needed, but most multiplications are repeated.',
      bruteCode: `def product_except_self_brute(nums):
    answer = []
    for i in range(len(nums)):
        product = 1
        for j in range(len(nums)):
            if j != i:
                product *= nums[j]
        answer.append(product)
    return answer`,
      bruteCost: 'O(n²) time from the nested scans. O(1) auxiliary space, plus O(n) returned output.',
      optimal: 'A suffix is a part that reaches the end. Multiply the product strictly before each index by the product strictly after it. Starting either product at 1 handles an empty side because multiplying by 1 changes nothing.',
      optimalCode: `def product_except_self(nums):
    n = len(nums)
    answer = [1] * n
    left = 1
    for i in range(n):
        answer[i] = left    # Product before i, excluding nums[i].
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):  # Visit n-1 down to 0.
        answer[i] *= right
        right *= nums[i]
    return answer`,
      optimalCost: 'O(n) time: two passes, each with n steps. O(1) auxiliary space excluding O(n) output. Two passes are still linear; no division is used.',
      trace: [['Left pass complete', 'products strictly before i', '[1, 1, 2, 6]'], ['Right at index 3', 'right = 1; then 4', '[1, 1, 2, 6]'], ['Right at index 2', 'multiply by 4; then right = 12', '[1, 1, 8, 6]'], ['Right at index 1', 'multiply by 12; then right = 24', '[1, 12, 8, 6]'], ['Right at index 0', 'multiply by 24', '[24, 12, 8, 6]']],
      edges: 'One zero makes every output zero except possibly the zero’s index. Two zeros make every output zero. Our extension returns [1] for a single item and [] for empty input.',
      follow: 'Does O(1) space include the output? State the convention: total additional storage including the output is O(n).'
    },
    {
      title: 'First Missing Positive', difficulty: 'Hard', slug: 'first-missing-positive',
      problem: 'Find the smallest positive integer absent from the list, using O(n) time and O(1) auxiliary space. For [3, 4, -1, 1], the answer is 2. Positive means greater than zero.',
      hints: ['For n elements, the answer must be somewhere from 1 to n + 1.', 'Use the list as its own set of labeled homes: value 1 belongs at index 0, value 2 at index 1, and so on.'],
      brute: 'Try 1, then 2, then 3, scanning the list for each candidate. At most n values can be present before a candidate is missing.',
      bruteCode: `def first_missing_positive_brute(nums):
    candidate = 1
    while any(value == candidate for value in nums):
        # any returns True if at least one value matches.
        candidate += 1
    return candidate`,
      bruteCost: 'O(n²) worst-case time: up to n + 1 scans, each O(n). O(1) auxiliary space: any reads the values one at a time.',
      optimal: 'Place each useful value x in its home at index x − 1 by swapping. A swap exchanges two values. Ignore values outside 1…n, and stop if the home already holds the same value, which prevents duplicate values from looping forever.',
      optimalCode: `def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n:
            home = nums[i] - 1
            if nums[home] == nums[i]:
                break      # Already home, or a duplicate.
            nums[i], nums[home] = nums[home], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1   # This home's value is missing.
    return n + 1`,
      optimalCost: 'O(n) time despite the nested loop: every successful swap fills a previously incorrect home, so there are at most n successful swaps in total. The final scan is O(n). O(1) auxiliary space; the original list is changed.',
      trace: [['Start', 'n = 4', '[3, 4, -1, 1]'], ['i = 0: send 3 home', 'swap indexes 0 and 2', '[-1, 4, 3, 1]'], ['i = 1: send 4 home', 'swap indexes 1 and 3', '[-1, 1, 3, 4]'], ['i = 1: send 1 home', 'swap indexes 1 and 0', '[1, -1, 3, 4]'], ['Scan homes', 'index 1 should hold 2', 'return 2']],
      edges: 'Empty input returns 1. Duplicates need the equality guard. If all values 1…n are present, return n + 1; zeros and negative values can be ignored.',
      follow: 'What if changing the input is forbidden? A hash set, a structure for unique values, gives O(n) expected time but needs O(n) extra space.'
    }
  ];

  const practice = [
    ['Two Sum', 'Easy', 'two-sum', 'Pairs + a map'],
    ['Best Time to Buy and Sell Stock', 'Easy', 'best-time-to-buy-and-sell-stock', 'Track the best so far'],
    ['Rotate Array', 'Medium', 'rotate-array', 'Reversal'],
    ['Container With Most Water', 'Medium', 'container-with-most-water', 'Two pointers'],
    ['3Sum', 'Medium', '3sum', 'Sort + two pointers'],
    ['Subarray Sum Equals K', 'Medium', 'subarray-sum-equals-k', 'Prefix sum + a map'],
    ['Merge Intervals', 'Medium', 'merge-intervals', 'Sort + merge'],
    ['Set Matrix Zeroes', 'Medium', 'set-matrix-zeroes', 'Use the grid as markers'],
    ['Trapping Rain Water', 'Hard', 'trapping-rain-water', 'Two pointers'],
    ['Largest Rectangle in Histogram', 'Hard', 'largest-rectangle-in-histogram', 'Monotonic stack']
  ];

  const quiz = [
    { question: 'In [8, 3, 5, 2], what is the value at index 2?', options: ['3', '5', '2', 'The index is invalid'], correct: 1, why: 'Indexes start at 0. Indexes 0, 1, 2 hold 8, 3, 5.' },
    { question: 'Why is accessing a known index O(1)?', options: ['The list is always short', 'Python checks every item quickly', 'The slot can be located directly', 'The list must be sorted'], correct: 2, why: 'The start, index, and slot size locate the slot directly. We do not scan preceding values.' },
    { question: 'When inserting near the front, which way should existing values move?', options: ['Left, starting from the front', 'Right, starting from the end', 'Right, starting from the front', 'They never move'], correct: 1, why: 'Move values right, beginning with the last one. That prevents overwriting a value before it is copied.' },
    { question: 'What is the worst-case time for linear search over n values?', options: ['O(1)', 'O(n²)', 'O(n)', 'O(log n)'], correct: 2, why: 'If the target is absent or last, every one of the n values must be checked. O(log n) means logarithmic growth, such as repeatedly halving a search range.' },
    { question: 'What happens after a = [1, 2]; b = a; b[0] = 9?', options: ['a is still [1, 2]', 'a is now [9, 2]', 'Python creates an independent copy', 'It raises an error'], correct: 1, why: 'a and b refer to the same list. Use a.copy() when you need a new outer list.' }
  ];

  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('solved-problems').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost:</strong> ${e(solution.bruteCost)}</p><h4>Remove the repeated work</h4><p>${e(solution.optimal)}</p>${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost:</strong> ${e(solution.optimalCost)}</p><h4>Follow a small example</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(cell => `<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Interviewer follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('practice-list').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }

  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let answers = store.read('dsa-arrays-quiz-v1', []);
    if (!Array.isArray(answers)) answers = [];
    answers = quiz.map((question, index) => Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] < question.options.length ? answers[index] : null);
    const holder = document.getElementById('array-quiz');
    function render() {
      holder.innerHTML = quiz.map((question, index) => `<fieldset class="quiz-question"><legend>${index + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="quiz-${index}" value="${choice}" data-question="${index}" ${answers[index] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div id="feedback-${index}" class="quiz-feedback" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    function update() {
      let attempted = 0, correct = 0;
      quiz.forEach((question, index) => {
        const feedback = document.getElementById(`feedback-${index}`);
        if (answers[index] === null) { feedback.textContent = ''; feedback.className = 'quiz-feedback'; return; }
        attempted++;
        const right = answers[index] === question.correct;
        if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Good try. Have another go.'} ${question.why}`;
      });
      document.getElementById('quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · All five ideas are clicking!' : ''}`;
    }
    holder.addEventListener('change', event => {
      const input = event.target;
      if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value);
      update();
      document.getElementById('quiz-saved').textContent = store.write('dsa-arrays-quiz-v1', answers) ? 'Your answers are saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-arrays-quiz-v1', answers);
      document.getElementById('quiz-saved').textContent = 'Fresh start. Try without looking at the notes.';
      render();
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }

  function boot() {
    const form = document.getElementById('array-form');
    const select = document.getElementById('operation');
    const indexField = document.getElementById('index-field');
    const valueField = document.getElementById('value-field');
    const input = document.getElementById('array-input');
    const indexInput = document.getElementById('index-input');
    const valueInput = document.getElementById('value-input');
    const error = document.getElementById('input-error');
    const player = new window.DSAAnimator(document.getElementById('array-player'));
    function fields() {
      indexField.hidden = ['traverse', 'search'].includes(select.value);
      valueField.hidden = !['update', 'search', 'insert'].includes(select.value);
      indexInput.disabled = indexField.hidden; valueInput.disabled = valueField.hidden;
      document.getElementById('value-label').textContent = select.value === 'search' ? 'Target' : 'New value';
    }
    function build(event) {
      event?.preventDefault(); error.textContent = ''; input.removeAttribute('aria-invalid');
      try {
        const nums = parseArray(input.value), operation = select.value;
        const index = indexField.hidden ? 0 : parseInteger(indexInput.value, 'Index');
        const value = valueField.hidden ? 0 : parseInteger(valueInput.value, 'Value');
        validateRun(operation, nums, index, value);
        player.load(algorithms[operation].record([...nums], index, value), algorithms[operation].code);
      } catch (failure) {
        player.load([], algorithms[select.value].code);
        error.textContent = failure.message; input.setAttribute('aria-invalid', 'true');
      }
    }
    form.addEventListener('submit', build);
    select.addEventListener('change', () => { fields(); player.load([], algorithms[select.value].code); error.textContent = ''; });
    [input, indexInput, valueInput].forEach(field => field.addEventListener('input', () => {
      player.load([], algorithms[select.value].code); error.textContent = ''; input.removeAttribute('aria-invalid');
    }));
    fields(); build(); renderSolutions(); setupQuiz();
  }

  // Pure functions are exposed for algorithm verification and future lessons.
  window.ArrayLesson = { algorithms, parseArray, validateRun, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
