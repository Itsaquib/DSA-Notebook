/* Big-O: record real work, compare growth, and practice explaining costs. */
(() => {
  'use strict';
  function recorder(nums, bound, unit) {
    const steps = [];
    const add = (line, caption, state = {}) => steps.push({
      array: [...nums], line, caption, variables: state.variables || '',
      checking: [...(state.checking || [])], changing: [], done: [...(state.done || [])],
      work: state.work || 0, result: state.result,
      metrics: { 'Input size n': nums.length, [unit]: state.work || 0,
        'Time growth': bound, 'Output list slots': state.slots || 0, ...(state.metrics || {}) }
    });
    return { steps, add };
  }
  const indexes = nums => nums.map((_, i) => i);
  const algorithms = {
    constant: {
      unit: 'Value lookups', bound: 'O(1)',
      code: ['def first_value(nums):', '    if not nums:', '        return None', '    return nums[0]'],
      record(nums) {
        const { steps, add } = recorder(nums, this.bound, this.unit);
        add(1, 'Read the first value. We do not need to visit the rest.');
        add(2, nums.length ? 'The list is not empty, so index 0 exists.' : 'The list is empty. Take the safe branch.');
        if (!nums.length) add(3, 'Return None: there is no first value. No value lookups were needed.', { result: null });
        else {
          add(4, 'Jump directly to index 0.', { checking: [0] });
          add(4, `Return ${nums[0]}. One lookup, even if the row were much longer.`, { work: 1, done: [0], result: nums[0] });
        }
        return steps;
      }
    },
    linear: {
      unit: 'Additions', bound: 'O(n)',
      code: ['def total_values(nums):', '    total = 0', '    for value in nums:', '        total += value', '    return total'],
      record(nums) {
        const { steps, add } = recorder(nums, this.bound, this.unit);
        let total = 0, work = 0;
        const done = [];
        add(1, 'Add every value. Each item contributes once.');
        add(2, 'Start total at 0.', { metrics: { 'Running total': total } });
        nums.forEach((value, i) => {
          add(3, `Read ${value} at index ${i}.`, { work, checking: [i], done, metrics: { 'Running total': total } });
          const previous = total; total += value; work++; done.push(i);
          add(4, `${previous} + ${value} = ${total}. Count one addition.`, { work, done, metrics: { 'Running total': total } });
        });
        add(5, nums.length ? `Return ${total}. Exactly ${work} additions for ${nums.length} items.` : 'No values to add. Return 0, with zero additions.', { work, done, metrics: { 'Running total': total }, result: total });
        return steps;
      }
    },
    binary: {
      unit: 'Midpoint checks', bound: 'O(log n) worst',
      code: ['def binary_search(nums, target):', '    left, right = 0, len(nums) - 1', '    while left <= right:', '        mid = (left + right) // 2', '        if nums[mid] == target:', '            return mid', '        if nums[mid] < target:', '            left = mid + 1', '        else:', '            right = mid - 1', '    return -1'],
      record(nums, target) {
        const { steps, add } = recorder(nums, this.bound, this.unit);
        let left = 0, right = nums.length - 1, work = 0;
        const done = [];
        const state = (extra = {}) => ({ work, done, variables: `left = ${left}, right = ${right}, target = ${target}`, ...extra });
        add(1, `Search for ${target}. The input is already sorted; no sorting is performed.`);
        add(2, 'Set the search boundaries.', state());
        while (left <= right) {
          add(3, `${left} <= ${right}: the search range is not empty.`, state());
          const mid = Math.floor((left + right) / 2);
          add(4, `The middle index is ${mid}.`, state({ checking: [mid] }));
          work++;
          add(5, `${nums[mid]} ${nums[mid] === target ? '==' : '!='} ${target}. Count one midpoint check.`, state({ checking: [mid] }));
          if (nums[mid] === target) {
            add(6, `Found it at index ${mid}. Return ${mid}.`, state({ done: [...done, mid], result: mid }));
            return steps;
          }
          add(7, `${nums[mid]} < ${target} is ${nums[mid] < target ? 'true' : 'false'}. Choose which half can contain the target.`, state({ checking: [mid] }));
          if (nums[mid] < target) {
            for (let i = left; i <= mid; i++) done.push(i);
            left = mid + 1;
            add(8, `Move left to ${left}. The smaller side is ruled out.`, state());
          } else {
            add(9, 'Otherwise, the midpoint value is too large.', state({ checking: [mid] }));
            for (let i = mid; i <= right; i++) done.push(i);
            right = mid - 1;
            add(10, `Move right to ${right}. The larger side is ruled out.`, state());
          }
        }
        add(3, `${left} <= ${right} is false. No candidates remain.`, state());
        add(11, nums.length ? 'The target is absent. Return -1.' : 'An empty list has no match. Return -1 with zero midpoint checks.', state({ result: -1 }));
        return steps;
      }
    },
    pairs: {
      unit: 'Pair comparisons', bound: 'O(n²)',
      code: ['def count_equal_pairs(nums):', '    matches = 0', '    for i in range(len(nums)):', '        for j in range(i + 1, len(nums)):', '            if nums[i] == nums[j]:', '                matches += 1', '    return matches'],
      record(nums) {
        const { steps, add } = recorder(nums, this.bound, this.unit);
        let work = 0, matches = 0;
        const state = (extra = {}) => ({ work, metrics: { 'Equal pairs': matches }, ...extra });
        add(1, 'Compare each pair of different positions once: i is always less than j.');
        add(2, 'Start matches at 0.', state());
        for (let i = 0; i < nums.length; i++) {
          add(3, `Choose left index ${i}.`, state({ checking: [i], variables: `i = ${i}` }));
          for (let j = i + 1; j < nums.length; j++) {
            add(4, `Choose right index ${j}.`, state({ checking: [i, j], variables: `i = ${i}, j = ${j}` }));
            work++;
            const equal = nums[i] === nums[j];
            add(5, `${nums[i]} ${equal ? '==' : '!='} ${nums[j]}. This is comparison ${work}.`, state({ checking: [i, j] }));
            if (equal) {
              matches++;
              add(6, `An equal pair! matches becomes ${matches}.`, state({ done: [i, j] }));
            }
          }
        }
        add(7, `Return ${matches}. We made ${nums.length} × ${Math.max(nums.length - 1, 0)} / 2 = ${work} comparisons.`, state({ done: indexes(nums), result: matches }));
        return steps;
      }
    },
    copy: {
      unit: 'Copied references', bound: 'O(n)',
      code: ['def copy_values(nums):', '    result = []', '    for value in nums:', '        result.append(value)', '    return result'],
      record(nums) {
        const { steps, add } = recorder(nums, this.bound, this.unit);
        const result = [], done = [];
        const state = (extra = {}) => ({ work: result.length, slots: result.length,
          metrics: { 'Output list': `[${result.join(', ')}]`, 'Auxiliary space, excluding output': 'O(1)' }, ...extra });
        add(1, 'Make a new list containing the same references. The input will not change.');
        add(2, 'Start with an empty output list.', state());
        nums.forEach((value, i) => {
          add(3, `Read ${value} at index ${i}.`, state({ checking: [i], done }));
          result.push(value); done.push(i);
          add(4, `Append ${value}. The output now holds ${result.length} references.`, state({ done }));
        });
        add(5, `Return the new list. ${result.length} output slots; O(n) output storage and O(1) other working space.`, state({ done, result: [...result] }));
        return steps;
      }
    },
    sequential: {
      unit: 'Additions', bound: 'O(n), from 2n',
      code: ['def two_totals(nums):', '    first = 0', '    for value in nums:', '        first += value', '    second = 0', '    for value in nums:', '        second += value', '    return first, second'],
      record(nums) {
        const { steps, add } = recorder(nums, this.bound, this.unit);
        let first = 0, second = 0, work = 0;
        let done = [];
        const state = (extra = {}) => ({ work, done, metrics: { 'First total': first, 'Second total': second }, ...extra });
        add(1, 'Two full scans happen one after the other. Their work adds.');
        add(2, 'Start the first total at 0.', state());
        nums.forEach((value, i) => {
          add(3, `First pass: read index ${i}.`, state({ checking: [i] }));
          first += value; work++; done.push(i);
          add(4, `Add ${value} to first. ${work} additions so far.`, state());
        });
        done = [];
        add(5, 'Start second at 0. Now begin a separate pass.', state());
        nums.forEach((value, i) => {
          add(6, `Second pass: read index ${i}.`, state({ checking: [i] }));
          second += value; work++; done.push(i);
          add(7, `Add ${value} to second. ${work} additions in total.`, state());
        });
        add(8, `Return both totals. ${nums.length} + ${nums.length} = ${work} additions, so the growth is O(n).`, state({ result: [first, second] }));
        return steps;
      }
    }
  };

  function parseInteger(text, label = 'Values') {
    const trimmed = String(text).trim();
    if (!/^-?\d+$/.test(trimmed)) throw new Error(`${label} must be integers, such as -3, 0, or 8. Decimal values are not used in this playground.`);
    const value = Number(trimmed);
    if (!Number.isSafeInteger(value) || Math.abs(value) > 9999) throw new Error(`${label} must be between -9999 and 9999 for this visualizer.`);
    return value;
  }
  function parseArray(text) {
    let value = String(text).trim();
    if (!value) throw new Error('Type some numbers, or use [] for an empty list.');
    if (value.startsWith('[') && value.endsWith(']')) value = value.slice(1, -1).trim();
    else if (value.includes('[') || value.includes(']')) throw new Error('Use matching brackets, such as [2, 4, 6], or leave both brackets out.');
    if (!value) return [];
    if (/^,|,$|,\s*,/.test(value)) throw new Error('There is a missing number beside a comma. Try 2, 4, 6.');
    const tokens = value.split(/[\s,]+/);
    if (tokens.length > 16) throw new Error('Use 16 values or fewer so the individual steps stay readable.');
    return tokens.map(token => parseInteger(token));
  }
  function validateRun(operation, nums, target) {
    if (!Object.hasOwn(algorithms, operation)) throw new Error('Choose one of the algorithms in the menu.');
    if (operation === 'binary') {
      parseInteger(target, 'The target');
      if (nums.some((value, i) => i > 0 && value < nums[i - 1])) throw new Error('Binary search needs sorted input. Put the values in nondecreasing order, or try a scan. Sorting is separate work.');
    }
  }
  function factorial(n) {
    let answer = 1n;
    for (let i = 2; i <= n; i++) answer *= BigInt(i);
    return answer;
  }
  function growthModels(n) {
    return [
      { label: 'O(1)', atN: 1, atDouble: 1, change: 'Stays constant' },
      { label: 'O(log n)', atN: Math.log2(n), atDouble: Math.log2(2 * n), change: 'log₂ n grows by 1' },
      { label: 'O(n)', atN: n, atDouble: 2 * n, change: 'Twice as much' },
      { label: 'O(n log n)', atN: n * Math.log2(n), atDouble: 2 * n * Math.log2(2 * n), change: 'More than twice as much' },
      { label: 'O(n²)', atN: n * n, atDouble: 4 * n * n, change: 'Four times as much' },
      { label: 'O(2ⁿ)', atN: 2n ** BigInt(n), atDouble: 2n ** BigInt(2 * n), change: 'The count is squared' },
      { label: 'O(n!)', atN: factorial(n), atDouble: factorial(2 * n), change: 'Much more than twice as much' }
    ];
  }
  function formatCount(value) {
    if (typeof value === 'bigint') {
      const digits = value.toString();
      return digits.length <= 12 ? value.toLocaleString('en-US') : `≈ ${digits[0]}.${digits.slice(1, 4)} × 10^${digits.length - 1}`;
    }
    return value.toLocaleString('en-US', { maximumFractionDigits: 1 });
  }

  const solutions = [
    {
      title: 'Contains Duplicate', difficulty: 'Easy', slug: 'contains-duplicate',
      problem: 'Return True if any integer appears more than once. Return False if every value is distinct. For [4, 1, 4], return True.',
      hints: ['Comparing every pair repeats the search for values you have already visited.', 'Remember previous values in a set: a collection that keeps one copy of each value.'],
      brute: 'Compare each value with every later value. Return as soon as a matching pair is found.',
      bruteCode: `def contains_duplicate_brute(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False`,
      bruteCost: 'Worst-case O(n²) time when all values are distinct: n(n − 1)/2 comparisons. O(1) auxiliary space. An early match can make the best case O(1).',
      optimal: 'A hash set uses a calculation to choose where values belong, allowing expected constant-time membership checks. Before storing each value, ask whether it has appeared already. This buys faster expected time by using more memory.',
      optimalCode: `def contains_duplicate(nums):
    seen = set()            # Start with no remembered values.
    for value in nums:
        if value in seen:   # Expected O(1) membership check.
            return True
        seen.add(value)
    return False`,
      optimalCost: 'Expected O(n) time and O(n) auxiliary space. Hash collisions, where different values compete for storage locations, can make the worst-case total O(n²); do not call this an unconditional worst-case linear bound.',
      trace: [['Read 4', '4 is new', 'seen = {4}'], ['Read 1', '1 is new', 'seen = {4, 1}'], ['Read 4', '4 is already present', 'return True']],
      edges: 'Empty and one-item lists return False. Negative values and zero work normally. The list is not changed.',
      follow: 'If extra memory is restricted, sorting first and comparing neighbors is another tradeoff. Include the sort’s time and memory costs.'
    },
    {
      title: 'Missing Number', difficulty: 'Easy', slug: 'missing-number',
      problem: 'You have n distinct integers drawn from 0 through n, with exactly one missing. Find that missing value. For [3, 0, 1], n is 3 and the answer is 2.',
      hints: ['The values are distinct and the allowed range is known. Both details are useful.', 'Compare the sum you expect with the sum you actually have.'],
      brute: 'Try every candidate from 0 to n. The expression candidate in nums scans the list until it finds the value or reaches the end.',
      bruteCode: `def missing_number_brute(nums):
    for candidate in range(len(nums) + 1):
        if candidate not in nums:
            return candidate`,
      bruteCost: 'O(n²) worst-case time from up to n + 1 membership scans. O(1) auxiliary space.',
      optimal: 'The sum 0 + 1 + … + n is n(n + 1)/2. Subtract the actual sum; every present value cancels, leaving the missing one. This works because the range and uniqueness are guaranteed.',
      optimalCode: `def missing_number(nums):
    n = len(nums)
    expected = n * (n + 1) // 2  # Exact integer division.
    actual = sum(nums)          # This still scans all n items.
    return expected - actual`,
      optimalCost: 'O(n) time for sum(nums), even though the formula takes only a few operations. O(1) auxiliary space under the usual arithmetic model. No input changes or extra list are needed.',
      trace: [['Input [3, 0, 1]', 'n = 3', 'allowed values 0…3'], ['Expected total', '3 × 4 // 2', '6'], ['Actual total', '3 + 0 + 1', '4'], ['Subtract', '6 − 4', 'return 2']],
      edges: 'Missing 0 and missing n both work. Our extension returns 0 for []. Duplicates or out-of-range values break the problem’s assumptions.',
      follow: 'What if a language has fixed-width integer overflow? Use a wider type or an XOR approach, which we will cover in bit manipulation.'
    },
    {
      title: 'Find Peak Element', difficulty: 'Medium', slug: 'find-peak-element',
      problem: 'Find an index whose value is strictly larger than its neighbors. Adjacent values are unequal; pretend values outside the list are negative infinity. For [1, 4, 3], index 1 is a peak; return any peak.',
      hints: ['If the middle slopes upward toward its right neighbor, a peak must exist on that side.', 'Keep the rising side. A slope cannot keep rising forever without reaching a peak or the boundary.'],
      brute: 'Scan the list and return an index holding its largest value. With unequal neighbors, a global maximum is also a peak.',
      bruteCode: `def find_peak_brute(nums):
    if not nums:
        raise ValueError("A peak needs at least one value")
    best = 0
    for i in range(1, len(nums)):
        if nums[i] > nums[best]:
            best = i
    return best`,
      bruteCost: 'O(n) time for a full scan and O(1) auxiliary space.',
      optimal: 'Compare mid with mid + 1. On an upward slope, keep the right half; otherwise keep mid and the left half. The outside values act as infinitely low boundaries, so the kept side always contains a peak.',
      optimalCode: `def find_peak(nums):
    if not nums:
        raise ValueError("A peak needs at least one value")
    left, right = 0, len(nums) - 1
    while left < right:
        mid = (left + right) // 2
        if nums[mid] < nums[mid + 1]:
            left = mid + 1
        else:
            right = mid     # mid itself may be the peak.
    return left`,
      optimalCost: 'O(log n) worst-case time: each round roughly halves the candidates. O(1) auxiliary space: only boundaries and a midpoint. The input does not need to be sorted.',
      trace: [['[1, 4, 3]', 'left = 0, right = 2', 'mid = 1'], ['Compare 4 with 3', 'downward, keep mid', 'right = 1'], ['Compare 1 with 4', 'upward', 'left = 1'], ['Boundaries meet', 'left = right = 1', 'return index 1']],
      edges: 'A one-item list returns index 0. Strictly increasing or decreasing lists have a peak at an end. This proof relies on adjacent values being unequal; empty input raises a clear error.',
      follow: 'Why does right become mid instead of mid − 1? Because mid may be the peak, and removing it could lose the answer.'
    },
    {
      title: 'Pow(x, n)', difficulty: 'Medium', slug: 'powx-n',
      problem: 'Compute x raised to the integer exponent n. For x = 3 and n = 5, return 243; for x = 2 and n = −3, return 0.125. Assume a zero base is only used with a positive exponent.',
      hints: ['You do not need to multiply by x once for every unit of n.', 'Square the base and halve the exponent. For an odd exponent, first save one extra factor in the answer.'],
      brute: 'Multiply by x exactly abs(n) times, where abs removes the sign. A negative exponent means take the reciprocal, 1 divided by the positive-power result.',
      bruteCode: `def power_brute(x, n):
    result = 1.0
    for _ in range(abs(n)):
        result *= x
    return 1.0 / result if n < 0 else result`,
      bruteCost: 'O(|n|) time, meaning proportional to the exponent’s magnitude, and O(1) auxiliary space. Here n is a number, not a list length.',
      optimal: 'Use exponentiation by squaring. If the exponent is odd, multiply the answer by the current base; then square the base and halve the exponent. The saved answer times the remaining power always represents the original target.',
      optimalCode: `def power(x, n):
    if n < 0:
        x = 1.0 / x
        n = -n
    result = 1.0
    while n > 0:
        if n % 2 == 1:      # An odd exponent has one extra factor.
            result *= x
        x *= x             # Square the current base.
        n //= 2            # Halve the remaining exponent.
    return result`,
      optimalCost: 'O(log(|n| + 1)) time, with constant work for n = 0, and O(1) auxiliary space. Count fixed-precision arithmetic as constant time; floating-point rounding still applies.',
      trace: [['x = 3, n = 5', 'odd: result becomes 3', 'square x to 9; n becomes 2'], ['x = 9, n = 2', 'even: result stays 3', 'square x to 81; n becomes 1'], ['x = 81, n = 1', 'odd: result becomes 243', 'n becomes 0; return 243']],
      edges: 'For nonzero x and n = 0, return 1. Negative n uses the reciprocal base. A zero base with negative n is not valid; floating-point answers may be approximate.',
      follow: 'What does input size mean for an exponent? Its written binary representation needs about log₂(|n| + 1) bits; state the parameter you are using in the bound.'
    },
    {
      title: 'Median of Two Sorted Arrays', difficulty: 'Hard', slug: 'median-of-two-sorted-arrays',
      problem: 'Return the median of two already sorted integer lists of lengths m and n. The median is the middle value, or the average of the two middle values for an even total. At least one input must contain a value.',
      hints: ['Merging works, but it reads all values. Can you locate the middle boundary without building the merged row?', 'Cut both lists into left and right parts. The left side needs half the values, and every left value must be at most every right value.'],
      brute: 'Merge the two sorted lists by repeatedly taking the smaller next value. Then read the middle of the combined list.',
      bruteCode: `def median_brute(a, b):
    if not a and not b:
        raise ValueError("At least one list must be nonempty")
    merged = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    while i < len(a):
        merged.append(a[i])
        i += 1
    while j < len(b):
        merged.append(b[j])
        j += 1
    middle = len(merged) // 2
    if len(merged) % 2 == 1:
        return merged[middle]
    return (merged[middle - 1] + merged[middle]) / 2`,
      bruteCost: 'O(m + n) time because each input value is copied once. O(m + n) auxiliary space for merged; the returned output is just one number.',
      optimal: 'Binary-search a cut in the shorter list. The other cut is fixed by the number of values needed on the left. A cut is valid when a_left ≤ b_right and b_left ≤ a_right; otherwise move the first cut toward the side that repairs the broken comparison.',
      optimalCode: `def median(a, b):
    if not a and not b:
        raise ValueError("At least one list must be nonempty")
    if len(a) > len(b):
        a, b = b, a          # Exchange names; no list copy.
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    left, right = 0, m       # m + 1 possible cuts in a.
    while left <= right:
        cut_a = (left + right) // 2
        cut_b = half - cut_a
        a_left = a[cut_a - 1] if cut_a else float("-inf")
        a_right = a[cut_a] if cut_a < m else float("inf")
        b_left = b[cut_b - 1] if cut_b else float("-inf")
        b_right = b[cut_b] if cut_b < n else float("inf")
        if a_left <= b_right and b_left <= a_right:
            if (m + n) % 2 == 1:
                return max(a_left, b_left)
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
        if a_left > b_right:
            right = cut_a - 1
        else:
            left = cut_a + 1
    raise ValueError("Inputs must satisfy the sorted-list contract")`,
      optimalCost: 'O(1 + log(min(m, n) + 1)) time and O(1) auxiliary space: search the shorter list’s cut positions using a fixed number of variables. This includes the constant-time case where one list is empty.',
      trace: [['a = [1, 6], b = [2, 3, 8]', 'need 3 values on the left', 'half = 3'], ['cut_a = 1, cut_b = 2', 'left edges: 1 and 3', 'right edges: 6 and 8'], ['Check the cut', '1 ≤ 8 and 3 ≤ 6', 'valid partition'], ['Total length 5 is odd', 'largest left value is 3', 'return 3']],
      picture: 'a: [ 1 | 6 ]\nb: [ 2, 3 | 8 ]\n\nleft side: 1, 2, 3    right side: 6, 8\n3 values on the left; all are ≤ every right value.',
      extra: 'A partition is a split into parts. The values −∞ and +∞ are sentinels: stand-in boundary values when a side is empty. In Python, max returns the largest value and min the smallest; “x if condition else y” chooses one of two values.',
      edges: 'One input may be empty. Duplicates and negative values are fine. Both empty raises ValueError; sorted input is a precondition, and the function does not scan to validate it.',
      follow: 'Can the merge approach save memory? Yes: keep only the last two values while merging up to the middle. That gives O(m + n) worst-case time and O(1) auxiliary space, but does not reach logarithmic time.'
    }
  ];

  const practice = [
    ['Binary Search', 'Easy', 'binary-search', 'Halve the range'],
    ['Sqrt(x)', 'Easy', 'sqrtx', 'Linear vs binary search'],
    ['Valid Anagram', 'Easy', 'valid-anagram', 'Count vs sort'],
    ['Search in Rotated Sorted Array', 'Medium', 'search-in-rotated-sorted-array', 'Keep a valid half'],
    ['Find First and Last Position of Element in Sorted Array', 'Medium', 'find-first-and-last-position-of-element-in-sorted-array', 'Two binary searches'],
    ['Kth Largest Element in an Array', 'Medium', 'kth-largest-element-in-an-array', 'Compare sort, heap, selection'],
    ['Sort an Array', 'Medium', 'sort-an-array', 'Explain O(n log n)'],
    ['Koko Eating Bananas', 'Medium', 'koko-eating-bananas', 'Search + a feasibility scan'],
    ['Count of Smaller Numbers After Self', 'Hard', 'count-of-smaller-numbers-after-self', 'Avoid all-pairs checking'],
    ['Reverse Pairs', 'Hard', 'reverse-pairs', 'Count during merging']
  ];
  const quiz = [
    { question: 'Two separate loops each visit all n values. What is the time bound?', options: ['O(n²)', 'O(n)', 'O(1)', 'O(log n)'], correct: 1, why: 'The work is n + n = 2n. Dropping the fixed multiplier gives O(n).' },
    { question: 'For binary search, doubling n adds roughly how many worst-case midpoint checks?', options: ['About n more', 'Twice as many as before', 'About one more', 'No additional checks ever'], correct: 2, why: 'Halving 2n once leaves n. Logarithmic growth adds about one round when the input doubles.' },
    { question: 'Every value from list A (n items) is compared with every value from B (m items). What is the bound?', options: ['O(n + m)', 'O(nm)', 'O(log(n + m))', 'O(1)'], correct: 1, why: 'Each of n outer visits does m comparisons, so multiply the independent sizes: n × m.' },
    { question: 'A function returns a new n-item list using a few variables. How should you state its space?', options: ['O(1), with no further detail', 'O(n²) because there are two lists', 'O(1) auxiliary excluding output; O(n) output', 'O(log n) because the list grows'], correct: 2, why: 'The output needs n new slots. Apart from it, the variables use constant working space. State the output convention explicitly.' },
    { question: 'Which statement about Big-O is accurate?', options: ['It gives the exact runtime in seconds', 'It automatically means worst-case runtime', 'It is an upper growth bound; state the case separately', 'It guarantees the fastest code for tiny inputs'], correct: 2, why: 'Big-O describes an upper growth bound. Best-case, worst-case, or expected analysis tells us which cost function is being bounded.' }
  ];

  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('big-o-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('big-o-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupGrowth() {
    const slider = document.getElementById('growth-size');
    const double = document.getElementById('growth-double');
    const e = window.DSA.escape;
    function update() {
      const n = Number(slider.value);
      document.getElementById('growth-size-label').textContent = n;
      double.disabled = n * 2 > Number(slider.max);
      document.getElementById('growth-rows').innerHTML = growthModels(n).map(row => `<tr><td><code>${e(row.label)}</code></td><td>${e(formatCount(row.atN))}</td><td>${e(formatCount(row.atDouble))}</td><td>${e(row.change)}</td></tr>`).join('');
    }
    slider.addEventListener('input', update);
    double.addEventListener('click', () => { slider.value = Math.min(Number(slider.max), Number(slider.value) * 2); update(); });
    document.getElementById('growth-reset').addEventListener('click', () => { slider.value = 4; update(); });
    update();
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-big-o-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('big-o-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`big-o-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('big-o-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain the growth!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="big-o-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="big-o-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('big-o-quiz-saved').textContent = store.write('dsa-big-o-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('big-o-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-big-o-quiz-v1', answers); render();
      document.getElementById('big-o-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('big-o-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form = document.getElementById('work-form');
    const operation = document.getElementById('work-operation');
    const input = document.getElementById('work-input');
    const target = document.getElementById('work-target');
    const targetField = document.getElementById('target-field');
    const error = document.getElementById('work-error');
    const player = new window.DSAAnimator(document.getElementById('work-player'));
    function fields() { targetField.hidden = operation.value !== 'binary'; target.disabled = targetField.hidden; }
    function clear() {
      player.load([], algorithms[operation.value].code); error.textContent = '';
      input.removeAttribute('aria-invalid'); target.removeAttribute('aria-invalid');
    }
    function build(event) {
      event?.preventDefault(); error.textContent = '';
      input.removeAttribute('aria-invalid'); target.removeAttribute('aria-invalid');
      let source = input;
      try {
        const nums = parseArray(input.value);
        let needle = 0;
        if (operation.value === 'binary') { source = target; needle = parseInteger(target.value, 'The target'); }
        source = input; validateRun(operation.value, nums, needle);
        const algorithm = algorithms[operation.value];
        player.load(algorithm.record(nums, needle), algorithm.code);
      } catch (failure) {
        player.load([], algorithms[operation.value].code); error.textContent = failure.message;
        source.setAttribute('aria-invalid', 'true');
      }
    }
    form.addEventListener('submit', build);
    operation.addEventListener('change', () => { fields(); clear(); });
    [input, target].forEach(field => field.addEventListener('input', clear));
    fields(); build(); setupGrowth(); renderSolutions(); setupQuiz();
  }
  // These pure functions allow checks without a server or installed libraries.
  window.BigOLesson = { algorithms, parseArray, parseInteger, validateRun, growthModels, formatCount, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
