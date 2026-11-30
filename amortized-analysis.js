/* Real traces, an accounting ledger, worked Python, and recall checks. */
(() => {
  'use strict';
  const all = values => values.map((_, index) => index);
  const range = n => Array.from({ length: n }, (_, index) => index);
  function ledgerTrace(unit) {
    return {
      steps: [], ledger: [], work: 0, charged: 0, startedAt: 0,
      begin(charge) { this.startedAt = this.work; this.charged += charge; this.currentCharge = charge; },
      finish(operation) {
        this.ledger.push({ operation, actual: this.work - this.startedAt,
          charged: this.currentCharge, total: this.work, bank: this.charged - this.work });
      },
      add(line, caption, lanes, variables = '', extra = {}) {
        this.steps.push({ line, caption, array: [], variables,
          lanes: lanes.map(lane => ({ ...lane, values: [...lane.values],
            checking: [...(lane.checking || [])], changing: [...(lane.changing || [])],
            done: [...(lane.done || [])], labels: lane.labels ? [...lane.labels] : undefined })),
          ledger: this.ledger.map(entry => ({ ...entry })), work: this.work,
          charged: this.charged, result: extra.result,
          metrics: { [unit]: this.work, 'Credits charged': this.charged,
            'Credits left': this.charged - this.work, 'Completed operations': this.ledger.length,
            ...(extra.metrics || {}) }
        });
      }
    };
  }
  const models = {
    grow: {
      label: 'Values to append', sample: '4, 8, 1, 6, 3, 9, 2, 7',
      help: 'Use up to 12 integers from -99 to 99, separated by commas or spaces. Use [] for no appends.',
      code: ['def append_sequence(values):', '    buffer = [None]       # One reserved slot.', '    size = 0', '    for value in values:', '        if size == len(buffer):', '            grown = [None] * (2 * len(buffer))', '            for i in range(size):', '                grown[i] = buffer[i]', '            buffer = grown', '        buffer[size] = value', '        size += 1', '    return buffer, size'],
      record(values) {
        const trace = ledgerTrace('Reference copies + new writes');
        let buffer = [], grown = null, size = 0;
        const lanes = (state = {}) => {
          const result = [
            { label: 'Your values · original input', values, done: range(size), checking: state.inputChecking },
            { label: `Current buffer · size ${size}, capacity ${buffer.length}`, values: buffer,
              checking: state.checking, changing: state.changing, done: state.done,
              emptyMessage: 'The buffer has not been created yet.' }
          ];
          if (grown) result.push({ label: `New buffer · capacity ${grown.length}`, values: grown,
            changing: state.grownChanging, done: state.grownDone });
          return result;
        };
        const add = (line, caption, state = {}, extra = {}) => trace.add(line, caption, lanes(state),
          `size = ${size}, capacity = ${buffer.length}`, { ...extra, metrics: {
            'Size / capacity': `${size} / ${buffer.length}`, ...(extra.metrics || {}) } });
        add(1, 'Start empty. Capacity will double only when the current buffer is full.');
        buffer = [null]; add(2, 'Reserve one empty slot. A dot stands for None.');
        add(3, 'Set size to 0. No values are stored yet.');
        for (let item = 0; item < values.length; item++) {
          const value = values[item]; trace.begin(3);
          add(4, `Append ${value}. Charge 3 imaginary credits for this operation.`, { inputChecking: [item] });
          const full = size === buffer.length;
          add(5, full ? 'The buffer is full. We need more slots.' : 'There is spare capacity. No old values need to move.', { inputChecking: [item] });
          if (full) {
            grown = Array(buffer.length * 2).fill(null);
            add(6, `Reserve ${grown.length} slots, twice the old capacity. Initializing slots is outside our reference-move counter.`);
            for (let i = 0; i < size; i++) {
              add(7, `Visit old index ${i} before copying it.`, { checking: [i] });
              grown[i] = buffer[i]; trace.work++;
              add(8, `Copy ${buffer[i]} from old index ${i} into new index ${i}. One unit of actual work.`, { checking: [i], grownChanging: [i] });
            }
            buffer = grown; grown = null;
            add(9, 'Make buffer refer to the new list. The old buffer can be released.', { done: range(size) });
          }
          buffer[size] = value; trace.work++;
          add(10, `Write ${value} at index ${size}. Count one new-value write.`, { changing: [size], inputChecking: [item] });
          size++; trace.finish(`append ${value}`);
          add(11, `Size becomes ${size}. This append cost ${trace.ledger.at(-1).actual}; saved credits cover it.`, { done: range(size) });
        }
        add(12, values.length ? `Return buffer and size. ${values.length} appends used ${trace.work} copies/writes, within ${3 * values.length} charged credits.` : 'No appends were requested. Return one spare slot and size 0; no counted writes.', { done: range(size) },
          { result: [[...buffer], size], metrics: { 'Potential at this boundary': 2 * size - buffer.length + 1 } });
        return trace.steps;
      }
    },
    counter: {
      label: 'Number of increments', sample: '8',
      help: 'Enter an integer from 0 to 32 increments, starting at zero. Choose 1 to 6 bit slots; overflow wraps to zero.',
      code: ['def increment_sequence(count, width):', '    bits = [0] * width  # bit 0 is stored first.', '    for _ in range(count):', '        i = 0', '        while i < width and bits[i] == 1:', '            bits[i] = 0', '            i += 1', '        if i < width:', '            bits[i] = 1', '    return bits'],
      record(count, width) {
        const trace = ledgerTrace('Bit flips');
        let bits = [];
        const lanes = (state = {}) => [{ label: 'Counter · bit 0 is on the right in this picture', values: [...bits].reverse(),
          labels: range(bits.length).map(i => `bit ${bits.length - 1 - i}`),
          checking: (state.checking || []).map(i => width - 1 - i),
          changing: (state.changing || []).map(i => width - 1 - i),
          done: (state.done || []).map(i => width - 1 - i), emptyMessage: 'The bit slots have not been initialized yet.' }];
        const add = (line, caption, state = {}, extra = {}) => trace.add(line, caption, lanes(state),
          `value = ${bits.reduce((total, bit, i) => total + bit * 2 ** i, 0)}, width = ${width}`,
          { ...extra, metrics: { 'Counter value': bits.reduce((total, bit, i) => total + bit * 2 ** i, 0),
            'Stored one bits': bits.filter(bit => bit === 1).length, ...(extra.metrics || {}) } });
        add(1, 'Start the counter at zero. Each increment adds one.');
        bits = Array(width).fill(0); add(2, `Create ${width} zero bits. This initialization is separate from the increment cost.`);
        for (let operation = 0; operation < count; operation++) {
          trace.begin(2); add(3, `Increment ${operation + 1}. Charge 2 imaginary credits.`);
          let i = 0; add(4, 'Begin with bit 0, the rightmost bit.', { checking: [0] });
          while (i < width && bits[i] === 1) {
            add(5, `Bit ${i} is 1. Clear it and carry to the next position.`, { checking: [i] });
            bits[i] = 0; trace.work++; add(6, `Change bit ${i} from 1 to 0. One flip.`, { changing: [i] });
            i++; add(7, i < width ? `Move to bit ${i}.` : 'The carry moved beyond the last bit.', { checking: i < width ? [i] : [] });
          }
          add(5, i < width ? `Bit ${i} is 0, so the carry loop stops.` : 'i reached width, so the carry loop stops without reading outside the bits.', { checking: i < width ? [i] : [] });
          if (i < width) {
            add(8, `There is a bit ${i} available for the final 1.`, { checking: [i] });
            bits[i] = 1; trace.work++; trace.finish(`increment ${operation + 1}`);
            add(9, `Set bit ${i} to 1. This increment used ${trace.ledger.at(-1).actual} flips.`, { changing: [i] });
          } else {
            trace.finish(`increment ${operation + 1}`);
            add(8, 'No higher bit exists. The fixed-width counter wraps to zero.', { done: all(bits) });
          }
        }
        add(10, count ? `Return the bits, stored least-significant first in Python. ${count} increments caused ${trace.work} flips.` : 'Zero increments means zero flips. Return the initialized zero bits.', { done: all(bits) }, { result: [...bits] });
        return trace.steps;
      }
    },
    queue: {
      label: 'Queue commands', sample: 'push 4, push 8, pop, push 1, pop, pop',
      help: 'Use up to 18 comma-separated commands: push 4, push -2, pop. Push adds at the back; pop removes the front. Use [] for no commands.',
      code: ['def queue_sequence(commands):', '    incoming, outgoing = [], []', '    removed = []', '    for action, value in commands:', '        if action == "push":', '            incoming.append(value)', '        else:  # Input commands are push or pop.', '            if not outgoing:', '                while incoming:', '                    outgoing.append(incoming.pop())', '            if not outgoing:', '                raise ValueError("Cannot pop an empty queue")', '            removed.append(outgoing.pop())', '    return removed, incoming, outgoing'],
      record(commands) {
        validateQueue(commands);
        const trace = ledgerTrace('Internal stack pushes + pops');
        const incoming = [], outgoing = [], removed = [];
        const labels = (values, outgoingLane = false) => values.map((_, i) => i === values.length - 1 ? (outgoingLane ? 'top / next' : 'top') : i === 0 ? 'bottom' : `slot ${i}`);
        const lanes = (state = {}) => [
          { label: 'Incoming stack · top is on the right', values: incoming, labels: labels(incoming),
            checking: state.inChecking, changing: state.inChanging, done: state.done ? all(incoming) : [], emptyMessage: 'Incoming is empty.' },
          { label: 'Outgoing stack · rightmost value leaves next', values: outgoing, labels: labels(outgoing, true),
            changing: state.outChanging, done: state.done ? all(outgoing) : [], emptyMessage: 'Outgoing is empty.' },
          { label: 'Removed values · returned log, not a queue stack', values: removed, labels: removed.map((_, i) => `pop ${i + 1}`),
            changing: state.removedChanging, done: state.done ? all(removed) : [], emptyMessage: 'Nothing has left the queue yet.' }
        ];
        const add = (line, caption, state = {}, extra = {}) => trace.add(line, caption, lanes(state),
          `incoming = [${incoming.join(', ')}], outgoing = [${outgoing.join(', ')}]`,
          { ...extra, metrics: { 'Queue order, front to back': `[${[...outgoing].reverse().concat(incoming).join(', ')}]`, ...(extra.metrics || {}) } });
        add(1, 'Build a first-in, first-out queue using two last-in, first-out stacks.');
        add(2, 'Begin with two empty stacks.'); add(3, 'Start an empty log of removed values.');
        for (const [action, value] of commands) {
          trace.begin(action === 'push' ? 3 : 1);
          add(4, action === 'push' ? `Command: push ${value}. Charge 3 credits.` : 'Command: pop. Charge 1 credit.');
          add(5, action === 'push' ? 'This command adds a value.' : 'This command removes the oldest value.');
          if (action === 'push') {
            incoming.push(value); trace.work++; trace.finish(`push ${value}`);
            add(6, `Push ${value} onto incoming. One stack action; save two credits.`, { inChanging: [incoming.length - 1] });
          } else {
            add(7, 'Take the pop branch.');
            add(8, outgoing.length ? 'Outgoing already has older values. Do not transfer incoming.' : 'Outgoing is empty, so prepare to reverse incoming.');
            if (!outgoing.length) {
              while (incoming.length) {
                add(9, `Incoming still has ${incoming.length} values. Take its top value.`, { inChecking: [incoming.length - 1] });
                const moved = incoming.pop(); outgoing.push(moved); trace.work += 2;
                add(10, `Pop ${moved} from incoming and push it onto outgoing. Two stack actions, paid by saved credits.`, { outChanging: [outgoing.length - 1] });
              }
              add(9, 'Incoming is now empty. The transfer loop stops.');
            }
            add(11, 'Outgoing has a value, so the empty-queue error is skipped.');
            const answer = outgoing.pop(); removed.push(answer); trace.work++; trace.finish('pop');
            add(13, `Pop ${answer} from outgoing. It was the oldest queued value.`, { removedChanging: [removed.length - 1] });
          }
        }
        add(14, commands.length ? `Return the removed log and final stacks. ${commands.length} commands used ${trace.work} internal stack actions.` : 'No commands were requested. Both stacks and the removed log stay empty.', { done: true }, { result: [[...removed], [...incoming], [...outgoing]] });
        return trace.steps;
      }
    }
  };

  function integer(text, label, minimum, maximum) {
    const raw = String(text).trim();
    if (!/^-?\d+$/.test(raw)) throw new Error(`${label} must be an integer, such as 0 or 4.`);
    const number = Number(raw);
    if (!Number.isSafeInteger(number) || number < minimum || number > maximum) throw new Error(`${label} must be from ${minimum} to ${maximum} for this playground.`);
    return number;
  }
  function parseValues(text) {
    let raw = String(text).trim();
    if (!raw) throw new Error('Enter values to append, or [] for an empty sequence.');
    if (raw.startsWith('[') && raw.endsWith(']')) raw = raw.slice(1, -1).trim();
    else if (raw.includes('[') || raw.includes(']')) throw new Error('Use matching brackets, such as [4, 8], or leave both brackets out.');
    if (!raw) return [];
    if (/^,|,$|,\s*,/.test(raw)) throw new Error('A value is missing beside a comma. Try 4, 8, 1.');
    const tokens = raw.split(/[\s,]+/);
    if (tokens.length > 12) throw new Error('Use 12 values or fewer so each memory move stays readable.');
    return tokens.map(token => integer(token, 'Each value', -99, 99));
  }
  function validateQueue(commands) {
    let size = 0;
    commands.forEach(([action], i) => {
      if (action === 'push') size++;
      else if (action === 'pop') {
        if (!size) throw new Error(`Command ${i + 1} tries to pop an empty queue. Add a push before that pop.`);
        size--;
      } else throw new Error(`Command ${i + 1} must be push or pop.`);
    });
  }
  function parseCommands(text) {
    const raw = String(text).trim();
    if (!raw) throw new Error('Enter commands such as push 4, pop, or use [] for no commands.');
    if (/^\[\s*\]$/.test(raw)) return [];
    const parts = raw.split(',').map(part => part.trim());
    if (parts.length > 18) throw new Error('Use 18 commands or fewer so the trace stays easy to follow.');
    const commands = parts.map((part, i) => {
      if (/^pop$/i.test(part)) return ['pop', null];
      const match = part.match(/^push\s+(-?\d+)$/i);
      if (match) return ['push', integer(match[1], 'A pushed value', -99, 99)];
      throw new Error(`Command ${i + 1} should look like push 4, push -2, or pop. Separate commands with commas.`);
    });
    validateQueue(commands); return commands;
  }

  const solutions = [
    {
      title: 'Implement Queue using Stacks', difficulty: 'Easy', slug: 'implement-queue-using-stacks',
      problem: 'Implement push, pop, peek, and empty for a queue using two stacks. Push adds at the back; pop removes the front; peek reads the front without removing it. Pushing 4, then 8, then popping must return 4.',
      hints: ['Reversing a stack exposes its oldest value.', 'Do a transfer only when the outgoing stack is empty. Each value should move across at most once.'],
      brute: 'Keep the oldest value at the top of one stack. On every push, move all older values to a second stack, put the new value at the bottom, then move the older values back. This obeys the two-stack rule but repeats transfers.',
      bruteCode: `class SlowQueue:
    def __init__(self):
        self.items = []
        self.spare = []

    def push(self, x):
        while self.items:
            self.spare.append(self.items.pop())
        self.items.append(x)
        while self.spare:
            self.items.append(self.spare.pop())

    def pop(self):
        if not self.items:
            raise ValueError("Queue is empty")
        return self.items.pop()  # Oldest value is already on top.

    def peek(self):
        if not self.items:
            raise ValueError("Queue is empty")
        return self.items[-1]

    def empty(self):
        return not self.items`,
      bruteCost: 'Push uses O(k) stack actions for k stored values; pop uses one stack action. Pushing m values consecutively can take O(m²) total time. The two stacks together need O(k) storage.',
      optimal: 'Incoming holds new arrivals. Outgoing holds values ready to leave; its right end is the queue front. Fill outgoing only when it is empty, so no value ever transfers back.',
      optimalCode: `class MyQueue:
    def __init__(self):
        self.incoming = []
        self.outgoing = []

    def push(self, x):
        self.incoming.append(x)

    def _fill_outgoing(self):
        if not self.outgoing:
            while self.incoming:
                self.outgoing.append(self.incoming.pop())

    def pop(self):
        self._fill_outgoing()
        if not self.outgoing:
            raise ValueError("Queue is empty")
        return self.outgoing.pop()

    def peek(self):
        self._fill_outgoing()
        if not self.outgoing:
            raise ValueError("Queue is empty")
        return self.outgoing[-1]

    def empty(self):
        return not self.incoming and not self.outgoing`,
      optimalCost: 'Push, pop, and peek are O(1) amortized across a valid sequence from empty; empty is O(1). One pop or peek can still take O(k) to transfer k values. Queue storage is O(k); Python list resizing can also cause individual stack-operation spikes.',
      trace: [['push 4, push 8', 'incoming = [4, 8], outgoing = []', 'queue front is 4'], ['pop: transfer first', 'incoming = [], outgoing = [8, 4]', 'pop returns 4'], ['push 1', 'incoming = [1], outgoing = [8]', 'do not transfer yet'], ['peek, then pop', 'outgoing already holds the front', 'both read 8; pop removes it']],
      proof: 'Each inserted value has at most one incoming push, one incoming pop, one outgoing push, and one final pop. Repeated peeks do not repeat the transfer while outgoing has values.',
      usage: 'q = MyQueue(); q.push(4); q.push(8); print(q.pop())  # 4',
      edges: 'Repeated values and negative values keep their order. This version raises ValueError on an empty pop or peek; the official problem guarantees those calls are valid.',
      follow: 'What if every request must finish within a strict time limit? An amortized bound alone is not enough; a transfer can still make one request slow.'
    },
    {
      title: 'Valid Parentheses', difficulty: 'Easy', slug: 'valid-parentheses',
      problem: 'Decide whether a string of (), [], and {} brackets closes each opening with the right type and nesting order. "([])" is valid, while "([)]" is not. A string is a sequence of characters.',
      hints: ['The most recently opened bracket must close first.', 'Put opening brackets on a stack. Each closing bracket must match the top.'],
      brute: 'Repeatedly remove adjacent matching pairs until the string stops changing. A valid nested string eventually disappears, but each pass may copy almost the whole remaining string.',
      bruteCode: `def valid_brackets_brute(s):
    while True:
        shortened = s.replace("()", "").replace("[]", "").replace("{}", "")
        if shortened == s:
            return s == ""
        s = shortened`,
      bruteCost: 'O(n²) worst-case time for n characters: deeply nested brackets can need many linear scans. O(n) peak auxiliary space for temporary strings.',
      optimal: 'Use a stack for unmatched openings. A closing bracket removes exactly one opening if it matches; otherwise return False. No character is pushed or popped more than once.',
      optimalCode: `def valid_brackets(s):
    stack = []
    opening = {"(", "[", "{"}      # A set of allowed openings.
    matching = {")": "(", "]": "[", "}": "{"}  # Closing → opening.
    for char in s:
        if char in opening:
            stack.append(char)
        elif char in matching:
            if not stack or stack.pop() != matching[char]:
                return False
        else:
            return False         # This problem accepts brackets only.
    return not stack`,
      optimalCost: 'O(n) total time and O(n) auxiliary space for unmatched openings. The set and map have fixed size. End-of-list stack operations have O(1) amortized cost.',
      trace: [['Read (', 'push (', 'stack = [(]'], ['Read [', 'push [', 'stack = [(, []'], ['Read ]', 'top [ matches; pop it', 'stack = [(]'], ['Read )', 'top ( matches; pop it', 'empty stack: return True']],
      proof: 'Charge each character for its own push or match check. Every opening can be removed once, so all stack removals together are at most n.',
      usage: 'print(valid_brackets("([])"))  # True',
      edges: 'A closing bracket with no opening fails immediately. Leftover openings fail at the end. Our extension treats the empty string as valid.',
      follow: 'Why is a counter insufficient for multiple bracket types? It can count openings without remembering their types or nesting order.'
    },
    {
      title: 'Online Stock Span', difficulty: 'Medium', slug: 'online-stock-span',
      problem: 'Prices arrive one day at a time. For each new price, return how many consecutive days ending today have prices at most today’s price. For 100, 80, 60, 70, 60, 75, 85, return 1, 1, 1, 2, 1, 4, 6.',
      hints: ['Scanning all earlier days can repeat the same comparisons.', 'Store each earlier price together with the span it already represents. When a new price covers it, absorb that whole block.'],
      brute: 'Keep every price. For each new price, walk backward until you find a larger one or run out of days.',
      bruteCode: `class SlowStockSpanner:
    def __init__(self):
        self.history = []

    def next(self, price):
        self.history.append(price)
        i = len(self.history) - 1
        while i >= 0 and self.history[i] <= price:
            i -= 1
        return len(self.history) - 1 - i`,
      bruteCost: 'The d-th call can take O(d) time. For m increasing prices, total work is O(m²). History needs O(m) space.',
      optimal: 'Keep a monotonic stack: a stack whose remaining prices are in decreasing order from bottom to top. Each entry is a pair (price, span). Pop prices no larger than today’s and add their stored spans, then push one combined entry.',
      optimalCode: `class StockSpanner:
    def __init__(self):
        self.stack = []          # Entries are (price, span).

    def next(self, price):
        span = 1
        while self.stack and self.stack[-1][0] <= price:
            _, old_span = self.stack.pop()
            span += old_span
        self.stack.append((price, span))
        return span`,
      optimalCost: 'O(m) total time for m calls, so O(1) amortized per call. One call can still pop O(m) entries. The stack uses O(m) space in the worst case.',
      trace: [['100, then 80, then 60', 'stack = [(100,1), (80,1), (60,1)]', 'spans 1, 1, 1'], ['New 70', 'absorb (60,1)', 'span 2'], ['New 60, then 75', '75 absorbs (60,1) and (70,2)', 'span 4 for 75'], ['New 85', 'absorb (75,4) and (80,1)', 'span 6']],
      proof: 'Every arriving entry is pushed once. When it is absorbed, it is popped permanently; its old days are represented by a span rather than re-scanned individually.',
      usage: 'sp = StockSpanner(); print([sp.next(p) for p in [100, 80, 60, 70]])  # [1, 1, 1, 2]',
      edges: 'Equal prices are included, so the comparison is <=. Strictly decreasing prices keep every entry; increasing prices cause repeated pops across different calls, but no entry is popped twice.',
      follow: 'Does “online” mean an internet connection? Here it means process each value as it arrives, without seeing future prices.'
    },
    {
      title: 'Daily Temperatures', difficulty: 'Medium', slug: 'daily-temperatures',
      problem: 'For each day, return how many days you must wait for a strictly warmer temperature. Use 0 when no warmer future day exists. For [70, 69, 72], return [2, 1, 0].',
      hints: ['Some earlier days are still waiting for an answer. Keep their indexes.', 'A new warmer day can answer several waiting days. Once answered, remove them permanently.'],
      brute: 'For every day, search forward for the first warmer temperature. Many days repeat the same scan.',
      bruteCode: `def daily_temperatures_brute(temperatures):
    n = len(temperatures)
    answer = [0] * n
    for i in range(n):
        for j in range(i + 1, n):
            if temperatures[j] > temperatures[i]:
                answer[i] = j - i
                break
    return answer`,
      bruteCost: 'O(n²) worst-case time, such as nonincreasing temperatures. O(1) auxiliary space excluding the O(n) returned answer list.',
      optimal: 'Store indexes of waiting days on a stack, with their temperatures in nonincreasing order. A warmer arrival pops and answers earlier days until the top is no longer cooler. Then the current day joins the waiting stack.',
      optimalCode: `def daily_temperatures(temperatures):
    answer = [0] * len(temperatures)
    waiting = []                # Indexes, not temperature values.
    for today, value in enumerate(temperatures):
        while waiting and temperatures[waiting[-1]] < value:
            earlier = waiting.pop()
            answer[earlier] = today - earlier
        waiting.append(today)
    return answer`,
      optimalCost: 'O(n) total time, because each index is pushed once and popped at most once. O(n) auxiliary space for the stack, plus O(n) output. One day can trigger many pops.',
      trace: [['Day 0: 70', 'waiting = [0]', 'answer = [0, 0, 0]'], ['Day 1: 69', 'waiting = [0, 1]', 'answer unchanged'], ['Day 2: 72', 'pop 1, then 0', 'waits are 1 and 2'], ['End', 'day 2 has no warmer future day', 'return [2, 1, 0]']],
      proof: 'The inner while loop cannot pop an index that has already left the stack. Across all outer iterations, the total number of pops is at most n.',
      usage: 'print(daily_temperatures([70, 69, 72]))  # [2, 1, 0]',
      edges: 'Equal temperatures do not count as warmer, so use < in the pop condition. A one-day list returns [0]; our extension returns [] for empty input.',
      follow: 'Why store indexes? Subtracting indexes gives the wait length, and the original list still supplies the temperatures.'
    },
    {
      title: 'Sliding Window Maximum', difficulty: 'Hard', slug: 'sliding-window-maximum',
      problem: 'Move a window of k neighboring values across a list and return the largest value in each position. For [2, 1, 5, 3] with k = 2, return [2, 5, 5]. Assume 1 <= k <= the list length.',
      hints: ['A smaller value behind a newer larger value can never win while both remain in the window.', 'Keep candidate indexes in a deque: remove expired ones from the front and dominated ones from the back.'],
      brute: 'For each window, inspect all k values again to find its largest value. The next window shares most values, but this method repeats their comparisons.',
      bruteCode: `def window_maximum_brute(nums, k):
    if not 1 <= k <= len(nums):
        raise ValueError("k must be between 1 and len(nums)")
    answer = []
    for left in range(len(nums) - k + 1):
        largest = nums[left]
        for i in range(left + 1, left + k):
            largest = max(largest, nums[i])
        answer.append(largest)
    return answer`,
      bruteCost: 'O((n − k + 1)k) time, bounded by O(nk). O(1) auxiliary space excluding O(n − k + 1) output.',
      optimal: 'Keep candidate indexes with values strictly decreasing from front to back. Expire indexes that left the window; remove older candidates no larger than the new value. The front then holds the largest remaining value.',
      optimalCode: `from collections import deque

def window_maximum(nums, k):
    if not 1 <= k <= len(nums):
        raise ValueError("k must be between 1 and len(nums)")
    candidates = deque()
    answer = []
    for i, value in enumerate(nums):
        if candidates and candidates[0] <= i - k:
            candidates.popleft()   # Remove an expired index.
        while candidates and nums[candidates[-1]] <= value:
            candidates.pop()       # A newer value dominates it.
        candidates.append(i)
        if i >= k - 1:             # A full window now exists.
            answer.append(nums[candidates[0]])
    return answer`,
      optimalCost: 'O(n) total time: each index enters once and leaves at most once, from either end. O(k) auxiliary space for candidate indexes, plus O(n − k + 1) output. One arrival may still remove many candidates.',
      trace: [['Read 2, then 1', 'candidate indexes [0, 1]', 'first maximum: 2'], ['Read 5 at index 2', 'expire 0, remove dominated 1', 'candidate indexes [2]; maximum 5'], ['Read 3 at index 3', 'candidate indexes [2, 3]', 'maximum 5'], ['End', 'all full windows processed', 'return [2, 5, 5]']],
      proof: 'Charge every removal to the index being removed. An expired or dominated index never returns, so the total number of removals is at most n.',
      usage: 'print(window_maximum([2, 1, 5, 3], 2))  # [2, 5, 5]',
      edges: 'k = 1 returns each value. k = n returns one maximum. Equal values may discard the older index safely; this function rejects empty input and invalid k.',
      follow: 'Why use a deque instead of a list with pop(0)? A deque supports removal at either end without shifting every later element.'
    }
  ];

  const practice = [
    ['Baseball Game', 'Easy', 'baseball-game', 'Count stack actions'],
    ['Backspace String Compare', 'Easy', 'backspace-string-compare', 'Stack vs two pointers'],
    ['Min Stack', 'Medium', 'min-stack', 'Maintain extra state'],
    ['Asteroid Collision', 'Medium', 'asteroid-collision', 'Each asteroid leaves once'],
    ['Remove K Digits', 'Medium', 'remove-k-digits', 'Ordered stack'],
    ['Decode String', 'Medium', 'decode-string', 'Include expanded output cost'],
    ['Next Greater Element II', 'Medium', 'next-greater-element-ii', 'Two passes, one lifetime'],
    ['Evaluate Reverse Polish Notation', 'Medium', 'evaluate-reverse-polish-notation', 'Count pushes + pops'],
    ['Largest Rectangle in Histogram', 'Hard', 'largest-rectangle-in-histogram', 'Pop each index once'],
    ['Maximal Rectangle', 'Hard', 'maximal-rectangle', 'Reuse a histogram proof']
  ];
  const quiz = [
    { question: 'What does O(1) amortized append guarantee, starting from an empty growing array?', options: ['Every append has the same tiny cost', 'm appends have O(m) total cost', 'The input must arrive randomly', 'The array uses O(1) total storage'], correct: 1, why: 'The sequence has a linear total budget. Individual appends can still copy many references, and storage grows with the data.' },
    { question: 'Why does doubling give a linear total copy count?', options: ['Only one resize ever happens', 'Copies form 1 + 2 + 4 + …, a geometric sum', 'Each resize is constant time', 'Old objects disappear before they are copied'], correct: 1, why: 'The copied capacities grow geometrically. Up to m appends, their sum is less than 2m; add m new writes and the total remains linear.' },
    { question: 'In the two-stack queue, when should incoming values transfer to outgoing?', options: ['Before every push', 'Before every pop, even if outgoing has values', 'Only when outgoing is empty and a front value is needed', 'Only when both stacks are full'], correct: 2, why: 'Waiting outgoing values are older. Transferring only when it is empty preserves order and makes each value cross at most once.' },
    { question: 'A nested while loop pops each index permanently, at most once. How many total pops can n indexes cause?', options: ['At most n', 'Always n²', 'An unlimited number', 'Exactly log₂ n'], correct: 0, why: 'Charge a pop to the index that leaves. It cannot leave twice, so there are at most n pops across the whole algorithm.' },
    { question: 'Which extra condition makes a credit or potential proof valid?', options: ['The balance may borrow from future operations', 'The starting state can be ignored', 'Every operation must be equally expensive', 'Credits cover every prefix, with the initial state accounted for'], correct: 3, why: 'The sequence may stop after any operation. Account for the initial potential, and ensure the saved-credit argument covers every prefix.' }
  ];

  function renderSolutions() {
    const e = window.DSA.escape;
    const code = (text, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(text)}</code></pre></div>`;
    document.getElementById('amortized-solutions').innerHTML = solutions.map((solution, i) => `<details class="problem" ${i === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, j) => `<details class="hint"><summary>Reveal hint ${j + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${code(solution.bruteCode, 'DIRECT BASELINE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>Improve the repeated work</h4><p>${e(solution.optimal)}</p>${code(solution.optimalCode, 'IMPROVED SOLUTION')}${code(solution.usage, 'TRY IT')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><div class="callout"><strong>The amortized argument</strong><p>${e(solution.proof)}</p></div><h4>Follow a small example</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Working state / reason</th><th>Result</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('amortized-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, storage = window.DSA.storage;
    let saved = storage.read('dsa-amortized-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('amortized-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`amortized-feedback-${i}`);
        if (answers[i] === null) { feedback.textContent = ''; feedback.className = 'quiz-feedback'; return; }
        attempted++; const right = answers[i] === question.correct; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — think about the whole sequence.'} ${question.why}`;
      });
      document.getElementById('amortized-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · Your proof budget balances!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="amortized-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="amortized-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('amortized-quiz-saved').textContent = storage.write('dsa-amortized-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('amortized-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); storage.write('dsa-amortized-quiz-v1', answers); render();
      document.getElementById('amortized-quiz-saved').textContent = 'Fresh start. Try explaining your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('amortized-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const model = document.getElementById('amortized-model');
    const input = document.getElementById('amortized-input');
    const bitsField = document.getElementById('bits-field');
    const bits = document.getElementById('counter-width');
    const form = document.getElementById('amortized-form');
    const error = document.getElementById('amortized-error');
    const player = new window.DSAAnimator(document.getElementById('amortized-player'));
    function fields() {
      const config = models[model.value];
      document.getElementById('amortized-input-label').textContent = config.label;
      document.getElementById('amortized-help').textContent = config.help;
      bitsField.hidden = model.value !== 'counter'; bits.disabled = bitsField.hidden;
    }
    function clear() {
      player.load([], models[model.value].code); error.textContent = '';
      input.removeAttribute('aria-invalid'); bits.removeAttribute('aria-invalid');
    }
    function build(event) {
      event?.preventDefault(); error.textContent = '';
      input.removeAttribute('aria-invalid'); bits.removeAttribute('aria-invalid');
      let source = input;
      try {
        const config = models[model.value]; let steps;
        if (model.value === 'grow') steps = config.record(parseValues(input.value));
        else if (model.value === 'queue') steps = config.record(parseCommands(input.value));
        else {
          const count = integer(input.value, 'The increment count', 0, 32);
          source = bits; const width = integer(bits.value, 'The bit width', 1, 6);
          steps = config.record(count, width);
        }
        player.load(steps, config.code);
      } catch (failure) {
        player.load([], models[model.value].code); error.textContent = failure.message;
        source.setAttribute('aria-invalid', 'true');
      }
    }
    model.addEventListener('change', () => { fields(); input.value = models[model.value].sample; clear(); });
    [input, bits].forEach(field => field.addEventListener('input', clear));
    form.addEventListener('submit', build);
    fields(); build(); renderSolutions(); setupQuiz();
  }
  window.AmortizedLesson = { models, parseValues, parseCommands, validateQueue, integer, solutions, practice, quiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
