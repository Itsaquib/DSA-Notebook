/* A fixed array, a moving head, and a stored size: no shifting or hidden resizing. */
(() => {
  'use strict';
  const classCode = `class CircularQueue:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 1:
            raise ValueError("capacity must be a positive integer")
        self.capacity = capacity
        self.data = [None] * capacity
        self.head = 0
        self.count = 0

    def enqueue(self, value):
        if self.full():
            raise OverflowError("enqueue into full queue")
        rear = (self.head + self.count) % self.capacity
        self.data[rear] = value
        self.count += 1

    def dequeue(self):
        if self.empty():
            raise IndexError("dequeue from empty queue")
        value = self.data[self.head]
        self.data[self.head] = None  # Release the removed reference.
        self.head = (self.head + 1) % self.capacity
        self.count -= 1
        return value

    def front(self):
        if self.empty():
            raise IndexError("front of empty queue")
        return self.data[self.head]

    def back(self):
        if self.empty():
            raise IndexError("back of empty queue")
        return self.data[(self.head + self.count - 1) % self.capacity]

    def size(self):
        return self.count

    def empty(self):
        return self.count == 0

    def full(self):
        return self.count == self.capacity`;
  const commandsCode = `

def run_queue(capacity, values, commands):
    queue = CircularQueue(capacity)
    for value in values:  # Contract: len(values) <= capacity.
        queue.enqueue(value)
    results = []
    for name, *args in commands:
        try:
            results.append(getattr(queue, name)(*args))
        except (IndexError, OverflowError) as error:
            results.append({"error": str(error)})
    return queue, results`;
  const latestCode = `

def keep_latest(values, capacity):
    queue = CircularQueue(capacity)
    evicted = []
    for value in values:
        if queue.full():
            evicted.append(queue.dequeue())  # Explicitly choose oldest-value eviction.
        queue.enqueue(value)
    latest = [queue.data[(queue.head + i) % queue.capacity]
              for i in range(queue.size())]
    return latest, evicted`;
  const codes = {commands: (classCode + commandsCode).split('\n'), latest: (classCode + latestCode).split('\n')};
  const arities = {enqueue: 1, dequeue: 0, front: 0, back: 0, size: 0, empty: 0, full: 0};
  class QueueFault extends Error {}
  function parseCapacity(text) {
    const raw = String(text).trim();
    if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 8) throw new Error('Capacity must be a whole number from 1 to 8.');
    return Number(raw);
  }
  function parseNumbers(text, limit = 8) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    const body = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1).trim() : raw;
    if (!body || !/^-?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body)) throw new Error('Enter integers separated by commas/spaces, or [] for empty.');
    const values = body.split(/[\s,]+/).map(Number);
    validateValues(values, limit);
    return values;
  }
  function validateValues(values, limit) {
    if (!Array.isArray(values) || values.length > limit || values.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error(`Use up to ${limit} integers from -99 to 99.`);
  }
  function parseCommands(text) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    const rows = raw.split(/[;\n]/).map(s => s.trim()).filter(Boolean);
    if (!rows.length || rows.length > 20) throw new Error('Use 1 to 20 commands, or [] for no commands.');
    const commands = rows.map((row, i) => {
      const [name, ...args] = row.split(/\s+/);
      if (!Object.hasOwn(arities, name) || args.length !== arities[name] || args.some(v => !/^-?\d+$/.test(v))) throw new Error(`Command ${i + 1}: use enqueue v, dequeue, front, back, size, empty, or full.`);
      return [name, ...args.map(Number)];
    });
    validateCommands(commands);
    return commands;
  }
  function validateCommands(commands) {
    if (!Array.isArray(commands) || commands.length > 20) throw new Error('Use up to 20 commands.');
    commands.forEach((command, i) => {
      if (!Array.isArray(command) || !Object.hasOwn(arities, command[0]) || command.length !== arities[command[0]] + 1 || command.slice(1).some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error(`Command ${i + 1}: invalid operation or value outside -99..99.`);
    });
  }
  function validateCapacity(capacity) {
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 8) throw new Error('Capacity must be an integer from 1 to 8.');
  }
  function record(mode, capacity, values, commands) {
    validateCapacity(capacity); validateValues(values, mode === 'latest' ? 20 : 8);
    if (mode === 'commands') { validateCommands(commands); if (values.length > capacity) throw new Error('Starting values must fit within the selected capacity.'); }
    const code = codes[mode], data = Array(capacity).fill(null), steps = [], outputs = [], evicted = [];
    let head = 0, count = 0, enqueues = 0, dequeues = 0, fronts = 0, backs = 0, overflows = 0, underflows = 0, writes = 0, headWraps = 0, rearWraps = 0, peak = 0, processed = 0;
    let operation = 'Create empty circular queue', latest = 'No command result yet.';
    const rear = () => (head + count) % capacity;
    const logical = () => Array.from({length: count}, (_, i) => data[(head + i) % capacity]);
    const clone = value => value && typeof value === 'object' ? {...value} : value;
    const py = value => value === null ? 'None' : typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value);
    function line(text, method) {
      const start = method ? code.findIndex(s => s.startsWith(`    def ${method}(`)) : 0;
      let end = method ? code.findIndex((s, i) => i > start && (s.startsWith('    def ') || s.startsWith('def '))) : code.length;
      if (end < 0) end = code.length;
      const index = code.findIndex((s, i) => i >= start && i < end && s === text);
      if (index < 0) throw new Error(`Missing Python line: ${text}`);
      return index + 1;
    }
    function add(text, caption, {method, checking = [], changing = [], done = [], boundary = false, finished = false} = {}) {
      const order = logical(), next = rear();
      const lanes = [{label: 'Fixed backing array · physical indices (· means an unused slot)', values: [...data], labels: data.map((_, i) => `${i}${i === head ? ' · HEAD' : ''}${i === next ? ' · NEXT' : ''}`), checking: [...checking], changing: [...changing], done: [...done]},
        {label: 'Same queue · logical FIFO order, oldest on the left', values: [...order], labels: order.map((_, i) => count === 1 ? 'FRONT / BACK' : i === 0 ? 'FRONT' : i === count - 1 ? 'BACK' : `offset ${i}`), done: finished ? order.map((_, i) => i) : [], emptyMessage: 'Empty queue · count = 0; head still names the next reusable slot'}];
      if (mode === 'latest') lanes.push({label: 'Incoming samples · original input', values: [...values], checking: processed < values.length ? [processed] : [], done: Array.from({length: processed}, (_, i) => i), emptyMessage: '[] · no samples'}, {label: 'Evicted oldest samples · returned log', values: [...evicted], done: evicted.map((_, i) => i), emptyMessage: 'No eviction yet'});
      steps.push({array: [...data], line: line(text, method), caption, variables: `${operation} · head=${head}, size=${count}/${capacity}, next=${next}${count === capacity ? ' (full: insertion blocked)' : count === 0 ? ' (empty)' : ''} · ${latest}`, lanes,
        capacity, head, rear: next, count, data: [...data], values: [...order], outputs: outputs.map(clone), evicted: [...evicted], enqueues, dequeues, fronts, backs, overflows, underflows, writes, headWraps, rearWraps, peak, processed, boundary, finished,
        result: finished && mode === 'latest' ? [[...order], [...evicted]] : undefined,
        metrics: {'Enqueues completed': enqueues, 'Successful dequeues': dequeues, 'Front / back reads': fronts + backs, 'Overflows caught': overflows, 'Underflows caught': underflows, 'Slot writes / clears': writes, 'Head / next wraps': `${headWraps} / ${rearWraps}`, 'Peak live values': peak}});
    }
    function enqueue(value) {
      add('        if self.full():', count === capacity ? 'Every slot is live. Reject this arrival before writing.' : 'Size is below capacity; insertion is allowed.', {method: 'enqueue', checking: [rear()]});
      if (count === capacity) { add('            raise OverflowError("enqueue into full queue")', 'Raise OverflowError; values, indices, and size stay unchanged.', {method: 'enqueue'}); throw new QueueFault('enqueue into full queue'); }
      const slot = rear();
      add('        rear = (self.head + self.count) % self.capacity', `Next insertion index = (${head} + ${count}) % ${capacity} = ${slot}.`, {method: 'enqueue', checking: [slot]});
      data[slot] = value; count++; enqueues++; writes++; if (slot === capacity - 1) rearWraps++; peak = Math.max(peak, count);
      add('        self.count += 1', `Write ${value} into slot ${slot}, then increase size to ${count}. No existing value shifts.`, {method: 'enqueue', changing: [slot]});
      return null;
    }
    function access(name) {
      add('        if self.empty():', count ? 'The queue has a value to read.' : 'No live value exists.', {method: name, checking: count ? [name === 'back' ? (head + count - 1) % capacity : head] : []});
      if (!count) { const message = `${name} ${name === 'dequeue' ? 'from' : 'of'} empty queue`; add(`            raise IndexError("${message}")`, 'Raise IndexError; the backing array and indices stay unchanged.', {method: name}); throw new QueueFault(message); }
      if (name !== 'dequeue') {
        const slot = name === 'front' ? head : (head + count - 1) % capacity, value = data[slot];
        if (name === 'front') fronts++; else backs++;
        add(name === 'front' ? '        return self.data[self.head]' : '        return self.data[(self.head + self.count - 1) % self.capacity]', `Read ${value} from slot ${slot}; no value or index changes.`, {method: name, done: [slot]}); return value;
      }
      const slot = head, value = data[slot];
      add('        value = self.data[self.head]', `Save oldest value ${value} from physical slot ${slot}.`, {method: name, checking: [slot]});
      data[slot] = null; head = (head + 1) % capacity; count--; dequeues++; writes++; if (slot === capacity - 1) headWraps++;
      add('        self.count -= 1', `Clear slot ${slot}, advance head to ${head}, then reduce size to ${count}.`, {method: name, changing: [slot]});
      add('        return value', `Return ${value}. Freed space is reusable even when it lies before head.`, {method: name}); return value;
    }
    add('        self.count = 0', `Allocate ${capacity} unused slots; head and size start at zero.`, {method: '__init__', boundary: true});
    if (mode === 'commands') {
      values.forEach((value, i) => { operation = `Starting value ${i + 1}: enqueue ${value}`; enqueue(value); add('        queue.enqueue(value)', 'Initial arrivals count as successful enqueues.', {boundary: true}); });
      commands.forEach(([name, ...args], i) => {
        operation = `Command ${i + 1}: ${name}${args.length ? ' ' + args[0] : ''}`;
        let result;
        try {
          if (name === 'enqueue') result = enqueue(args[0]);
          else if (['dequeue', 'front', 'back'].includes(name)) result = access(name);
          else { result = name === 'size' ? count : name === 'empty' ? count === 0 : count === capacity; add(name === 'size' ? '        return self.count' : name === 'empty' ? '        return self.count == 0' : '        return self.count == self.capacity', `Return ${py(result)} without mutation.`, {method: name}); }
        } catch (failure) {
          if (!(failure instanceof QueueFault)) throw failure;
          if (name === 'enqueue') overflows++; else underflows++;
          result = {error: failure.message}; add('        except (IndexError, OverflowError) as error:', 'The demonstration driver records the error and continues.');
        }
        outputs.push(result); latest = result && typeof result === 'object' ? result.error : `${name} returned ${py(result)}`;
        add(result && typeof result === 'object' ? '            results.append({"error": str(error)})' : '            results.append(getattr(queue, name)(*args))', `Command complete: ${latest}.`, {boundary: true});
      });
      operation = 'All commands complete'; add('    return queue, results', 'Return the queue and command-result log.', {boundary: true, finished: true});
    } else {
      add('    evicted = []', 'Keep an explicit eviction log as output.');
      for (const value of values) {
        operation = `Sample ${processed + 1}: ${value}`;
        add('        if queue.full():', count === capacity ? 'History is full. This application chooses to evict the oldest sample.' : 'A free slot exists; nothing needs eviction.');
        if (count === capacity) { evicted.push(access('dequeue')); add('            evicted.append(queue.dequeue())  # Explicitly choose oldest-value eviction.', 'Save the evicted value in the returned log.'); }
        enqueue(value); processed++; latest = `accepted ${value}`;
        add('        queue.enqueue(value)', 'The newest sample is now at the back; capacity never changes.', {boundary: true});
      }
      operation = 'History complete'; add('    latest = [queue.data[(queue.head + i) % queue.capacity]', 'Read the live slots in FIFO order to build the output list.');
      add('    return latest, evicted', `Return latest ${JSON.stringify(logical())} and evicted ${JSON.stringify(evicted)}.`, {boundary: true, finished: true});
    }
    return steps;
  }
  const recordCommands = (capacity, values, commands) => record('commands', capacity, values, commands);
  const recordLatest = (capacity, values) => record('latest', capacity, values, []);

  const solutions = [
  {
    "title": "Time Needed to Buy Tickets",
    "difficulty": "Easy",
    "slug": "time-needed-to-buy-tickets",
    "problem": "Each person buys one ticket per turn and rejoins the back if still waiting for more. Given positive integer ticket counts and a valid target index k, return the seconds until person k finishes; one ticket takes one second.",
    "hints": [
      "Simulate person indexes, keeping their remaining counts separate.",
      "Before k finishes, who can receive one fewer turn than k?"
    ],
    "brute": "Keep a list of waiting indexes, remove index 0 each turn, and append unfinished people. Stop as soon as k buys the last ticket; do not keep serving others.",
    "bruteCode": "def time_needed(tickets, k):\n    if not tickets or not 0 <= k < len(tickets) or any(t < 1 for t in tickets):\n        raise ValueError(\"positive tickets and a valid target are required\")\n    remaining = list(tickets)\n    waiting = list(range(len(tickets)))\n    elapsed = 0\n    while waiting:\n        person = waiting.pop(0)  # Correct FIFO, but later references shift.\n        remaining[person] -= 1\n        elapsed += 1\n        if person == k and remaining[person] == 0:\n            return elapsed\n        if remaining[person] > 0:\n            waiting.append(person)",
    "bruteCost": "For n people and T turns until k finishes: O(n + nT) worst-case time because list front removal can shift O(n) references each turn, and O(n) auxiliary storage. A capacity-n circular queue reduces simulation to O(n + T), but T may still be large.",
    "optimal": "Let target = tickets[k]. People at or before k can buy up to target tickets before k finishes; people after k get at most target - 1 turns. Add those capped contributions without simulating each purchase.",
    "optimalCode": "def time_needed(tickets, k):\n    if not tickets or not 0 <= k < len(tickets) or any(t < 1 for t in tickets):\n        raise ValueError(\"positive tickets and a valid target are required\")\n    target = tickets[k]\n    total = 0\n    for i, amount in enumerate(tickets):\n        limit = target if i <= k else target - 1\n        total += min(amount, limit)\n    return total",
    "optimalCost": "O(n) time for validation and one contribution per person; O(1) auxiliary space and one integer output. This skips turns using arithmetic; a ring buffer by itself only removes shifts.",
    "trace": [
      [
        "[2,3,2], k=2",
        "Target needs 2 turns",
        "Limits [2,2,2]"
      ],
      [
        "Contributions",
        "min of each amount and its limit",
        "2 + 2 + 2 = 6"
      ],
      [
        "Target k=0 instead",
        "People after k get at most one turn",
        "2 + 1 + 1 = 4"
      ]
    ],
    "edges": "One person, k at either end, target needing one ticket, equal counts, and people finishing early. Input counts stay unchanged; positive integer counts are the contract.",
    "follow": "Why does a capacity-n ring never overflow during this simulation? Dequeue frees a slot before an unfinished person is re-enqueued."
  },
  {
    "title": "Number of Students Unable to Eat Lunch",
    "difficulty": "Easy",
    "slug": "number-of-students-unable-to-eat-lunch",
    "problem": "Students prefer sandwich type 0 or 1. The front student takes the top sandwich if it matches, otherwise moves to the back; return how many remain when no one wants the next sandwich. The two input lists have equal length and contain only 0/1.",
    "hints": [
      "A complete rotation without taking a sandwich proves the simulation is stuck.",
      "If anyone wants the top type, rotations can eventually bring them to the front."
    ],
    "brute": "Simulate rotations with a deque. Reset the miss counter after a student eats; stop when misses reaches the current queue length, so an unwanted sandwich cannot cause an infinite loop.",
    "bruteCode": "from collections import deque\n\ndef unable_to_eat(students, sandwiches):\n    if len(students) != len(sandwiches) or any(v not in (0, 1) for v in students + sandwiches):\n        raise ValueError(\"equal-length binary lists are required\")\n    waiting = deque(students)\n    top = misses = 0\n    while waiting and misses < len(waiting):\n        student = waiting.popleft()\n        if student == sandwiches[top]:\n            top += 1\n            misses = 0\n        else:\n            waiting.append(student)\n            misses += 1\n    return len(waiting)",
    "bruteCost": "O(n²) worst-case time: each sandwich may need almost a full rotation of the remaining n students. O(n) auxiliary space, including validation and the queue; one integer output. Endpoint work is O(1) per turn in the deque model.",
    "optimal": "Count how many students want each type. Consume a sandwich while its count is positive; if its count is zero, nobody left can take it, regardless of rotation order.",
    "optimalCode": "def unable_to_eat(students, sandwiches):\n    if len(students) != len(sandwiches) or any(v not in (0, 1) for v in students) or any(v not in (0, 1) for v in sandwiches):\n        raise ValueError(\"equal-length binary lists are required\")\n    counts = [0, 0]\n    for student in students:\n        counts[student] += 1\n    for sandwich in sandwiches:\n        if counts[sandwich] == 0:\n            break\n        counts[sandwich] -= 1\n    return counts[0] + counts[1]",
    "optimalCost": "O(n) time for validation, counting, and a sandwich scan; O(1) auxiliary space for two counters, with one integer output. No queue is needed once this invariant replaces simulation.",
    "trace": [
      [
        "Students [1,1,0,0]",
        "Counts: zero=2, one=2",
        "4 waiting"
      ],
      [
        "Sandwiches 0,1,0,1",
        "Each has a remaining interested student",
        "0 waiting"
      ],
      [
        "Students [1,1], next sandwich 0",
        "Zero count is already 0",
        "Stop: 2 waiting"
      ]
    ],
    "edges": "Empty lists return zero. All students preferring the other type stop after one full rotation in the baseline; already-matching order and alternating types also work. Both inputs stay unchanged.",
    "follow": "A ring can hold at most the original number of students, but count-based reasoning can eliminate all rotations. This relies on there being only the stated preferences and no extra ordering restrictions."
  },
  {
    "title": "Design Circular Queue",
    "difficulty": "Medium",
    "slug": "design-circular-queue",
    "problem": "Implement MyCircularQueue(k): enQueue returns a success boolean, deQueue returns a success boolean, Front/Rear return -1 when empty, and isEmpty/isFull report state. Capacity is positive and official values are nonnegative; all k slots must be usable.",
    "hints": [
      "Head equality with next insertion cannot distinguish full from empty by itself.",
      "Store count, then compute the next insertion slot as (head + count) % capacity."
    ],
    "brute": "Use a list with a capacity check. Appending is simple, but deQueue uses pop(0), moving later references; correct interface behavior alone does not guarantee the required endpoint cost.",
    "bruteCode": "class MyCircularQueue:\n    def __init__(self, k):\n        if type(k) is not int or k < 1:\n            raise ValueError(\"capacity must be a positive integer\")\n        self.capacity = k\n        self.items = []\n\n    def enQueue(self, value):\n        if self.isFull():\n            return False\n        self.items.append(value)\n        return True\n\n    def deQueue(self):\n        if self.isEmpty():\n            return False\n        self.items.pop(0)\n        return True\n\n    def Front(self):\n        return -1 if self.isEmpty() else self.items[0]\n\n    def Rear(self):\n        return -1 if self.isEmpty() else self.items[-1]\n\n    def isEmpty(self):\n        return not self.items\n\n    def isFull(self):\n        return len(self.items) == self.capacity",
    "bruteCost": "deQueue is O(s) for s live values; enQueue is O(1) amortized with possible list resizing, and queries are O(1). O(s) live list storage, bounded by capacity C; draining a full queue can cost O(C²).",
    "optimal": "Allocate k slots once, maintain head and count, and wrap physical indices with modulo. Clear the departing slot and move head instead of shifting values; test full/empty before any write.",
    "optimalCode": "class MyCircularQueue:\n    def __init__(self, k):\n        if type(k) is not int or k < 1:\n            raise ValueError(\"capacity must be a positive integer\")\n        self.capacity = k\n        self.data = [None] * k\n        self.head = 0\n        self.count = 0\n\n    def enQueue(self, value):\n        if self.isFull():\n            return False\n        rear = (self.head + self.count) % self.capacity\n        self.data[rear] = value\n        self.count += 1\n        return True\n\n    def deQueue(self):\n        if self.isEmpty():\n            return False\n        self.data[self.head] = None\n        self.head = (self.head + 1) % self.capacity\n        self.count -= 1\n        return True\n\n    def Front(self):\n        return -1 if self.isEmpty() else self.data[self.head]\n\n    def Rear(self):\n        if self.isEmpty():\n            return -1\n        return self.data[(self.head + self.count - 1) % self.capacity]\n\n    def isEmpty(self):\n        return self.count == 0\n\n    def isFull(self):\n        return self.count == self.capacity",
    "optimalCost": "Construction takes O(C) time and storage to initialize C slots. Every later method is O(1) worst-case under fixed-size-index/value assumptions, with O(1) extra working space and scalar returns; storage stays O(C) even when empty.",
    "trace": [
      [
        "Capacity 3; enqueue 1,2,3",
        "head=0, count=3, next=0",
        "All three slots usable"
      ],
      [
        "enqueue 4",
        "Full check blocks the write",
        "False; still [1,2,3]"
      ],
      [
        "deQueue; enQueue 4",
        "Clear slot 0, head=1; reuse slot 0",
        "Physical [4,2,3]; FIFO [2,3,4]"
      ]
    ],
    "edges": "Capacity one, zero values, full rejection, repeated empty removals, and repeated wraparound. The official -1 sentinel is safe for nonnegative inputs; the lab instead raises exceptions and permits negative values.",
    "follow": "Another design leaves one physical slot unused, making full mean next(rear) == head. To hold k values with that convention, allocate k + 1 slots; do not mix its rules with this count-based representation."
  },
  {
    "title": "Find the Winner of the Circular Game",
    "difficulty": "Medium",
    "slug": "find-the-winner-of-the-circular-game",
    "problem": "People numbered 1..n stand in a circle. Starting at person 1, count k people including the current person, remove the kth, and continue from the next survivor; return the last person. n and k are positive integers.",
    "hints": [
      "A list can simulate removal by keeping the next counting position.",
      "Use zero-based labels and first solve a smaller circle after removing one person."
    ],
    "brute": "Keep all survivors in a list, compute the next removal index with modulo, and pop it. The next survivor occupies the same index in the shortened list, so no extra +1 belongs after deletion.",
    "bruteCode": "def winner(n, k):\n    if type(n) is not int or type(k) is not int or n < 1 or k < 1:\n        raise ValueError(\"n and k must be positive integers\")\n    people = list(range(1, n + 1))\n    index = 0\n    while len(people) > 1:\n        index = (index + k - 1) % len(people)\n        people.pop(index)\n    return people[0]",
    "bruteCost": "O(n²) worst-case time because n - 1 arbitrary-position deletions may shift O(n) list references. O(n) auxiliary storage, one integer output; modulo skips counting k individual turns.",
    "optimal": "Let survivor be the zero-based winner of the smaller circle. Removing the first kth person makes the new starting point old index k; mapping the smaller answer back adds k modulo the current size, giving J(size) = (J(size - 1) + k) % size.",
    "optimalCode": "def winner(n, k):\n    if type(n) is not int or type(k) is not int or n < 1 or k < 1:\n        raise ValueError(\"n and k must be positive integers\")\n    survivor = 0  # J(1): the only zero-based position.\n    for size in range(2, n + 1):\n        survivor = (survivor + k) % size\n    return survivor + 1  # Convert back to the problem's labels.",
    "optimalCost": "O(n) time and O(1) auxiliary space, with one integer output in the fixed-size-arithmetic model. No survivor list or queue is allocated.",
    "trace": [
      [
        "n=5, k=2",
        "J(1)=0",
        "Label not converted yet"
      ],
      [
        "Sizes 2,3",
        "(0+2)%2=0; (0+2)%3=2",
        "J(3)=2"
      ],
      [
        "Sizes 4,5",
        "(2+2)%4=0; (0+2)%5=2",
        "Winner label = 3"
      ]
    ],
    "edges": "n=1, k=1, and k larger than n. The recurrence uses +k, while the list removal uses +k-1; these are different formulas for different states.",
    "follow": "People form a circular order, but the recurrence does not implement circular queue memory. If the full elimination order is required, a simulation or an order-statistics structure must retain more information."
  },
  {
    "title": "Minimum Number of K Consecutive Bit Flips",
    "difficulty": "Hard",
    "slug": "minimum-number-of-k-consecutive-bit-flips",
    "problem": "Given a nonempty binary list nums and an integer k with 1 <= k <= len(nums), flip exactly k consecutive bits per operation. Return the minimum number of flips needed to make every bit 1, or -1 if impossible; preserve nums.",
    "hints": [
      "At the leftmost effective zero, a flip starting here is forced: later starts cannot change this position.",
      "A flip affects exactly k positions, so store its expiration in a reusable k-slot ring."
    ],
    "brute": "Copy the input and scan left to right. Whenever the current bit is zero, flip the next k entries; if fewer than k entries remain, return -1. The greedy decision is correct, but physically changing every covered bit repeats work.",
    "bruteCode": "def min_k_flips(nums, k):\n    if not 1 <= k <= len(nums) or any(bit not in (0, 1) for bit in nums):\n        raise ValueError(\"nonempty binary nums and valid k are required\")\n    work = list(nums)\n    answer = 0\n    for i in range(len(work)):\n        if work[i] == 0:\n            if i + k > len(work):\n                return -1\n            for j in range(i, i + k):\n                work[j] ^= 1\n            answer += 1\n    return answer",
    "bruteCost": "O(nk) worst-case time, including O(n) validation and copying, because up to n starts each update k bits. O(n) auxiliary copy and one integer output; nums stays unchanged.",
    "optimal": "Track only the parity of active flips: even means unchanged and odd means inverted. At position i, slot i % k contains whether a flip started at i-k; expire it before reusing that slot for a new start. If the effective bit is zero, a flip starting here is forced, proving optimality or detecting impossibility.",
    "optimalCode": "def min_k_flips(nums, k):\n    if not 1 <= k <= len(nums) or any(bit not in (0, 1) for bit in nums):\n        raise ValueError(\"nonempty binary nums and valid k are required\")\n    starts = [0] * k\n    active = answer = 0\n    for i, bit in enumerate(nums):\n        slot = i % k\n        active ^= starts[slot]  # Expire the flip that started k positions ago.\n        starts[slot] = 0\n        if (bit ^ active) == 0:\n            if i + k > len(nums):\n                return -1\n            active ^= 1\n            starts[slot] = 1  # Reuse this physical slot for today's start.\n            answer += 1\n    return answer",
    "optimalCost": "O(n) time: validation, O(k) initialization, and constant work per bit, with k <= n. O(k) auxiliary ring storage and one integer output; no input mutation and no output array. XOR costs assume fixed-size bits/indexes.",
    "trace": [
      [
        "nums=[0,0,0], k=2; i=0",
        "Effective 0: start flip; active=1, starts=[1,0]",
        "answer=1"
      ],
      [
        "i=1",
        "Expire slot 1 (0); effective 0 XOR 1 = 1",
        "No new flip"
      ],
      [
        "i=2",
        "Expire slot 0 (1); active=0; effective 0",
        "Not enough suffix: return -1"
      ],
      [
        "nums=[0,1,0], k=1",
        "Each zero independently requires one flip",
        "Return 2"
      ]
    ],
    "edges": "k=1, k=n, already all ones, repeated slot reuse, and an effective zero in a suffix shorter than k. Expiration must happen before testing the effective bit, or a finished flip is counted for one position too many.",
    "follow": "This uses circular storage for fixed-lifetime flags, rather than the FIFO queue API. A difference array uses O(n) storage instead; the ring reduces it to O(k) because only the last k start flags can matter."
  }
];
  const practice = [["Time Needed to Buy Tickets", "Easy", "time-needed-to-buy-tickets", "Turn order and capped contributions"], ["Number of Students Unable to Eat Lunch", "Easy", "number-of-students-unable-to-eat-lunch", "Detect a full rotation without progress"], ["Number of Recent Calls", "Easy", "number-of-recent-calls", "Expire ordered history"], ["Design Circular Queue", "Medium", "design-circular-queue", "Head, count, and all usable slots"], ["Design Circular Deque", "Medium", "design-circular-deque", "Stretch: update either endpoint"], ["Find the Winner of the Circular Game", "Medium", "find-the-winner-of-the-circular-game", "Circular order versus physical storage"], ["Reveal Cards In Increasing Order", "Medium", "reveal-cards-in-increasing-order", "Rotate remaining positions"], ["Dota2 Senate", "Medium", "dota2-senate", "Future turn order"], ["Minimum Number of K Consecutive Bit Flips", "Hard", "minimum-number-of-k-consecutive-bit-flips", "Reuse fixed-lifetime flags"], ["Shortest Subarray with Sum at Least K", "Hard", "shortest-subarray-with-sum-at-least-k", "Stretch: ordered deque candidates"]];
  const quiz = [{"question": "Capacity 5, head 2, size 3: what is the next insertion index?", "options": ["5", "0", "2"], "correct": 1, "why": "(head + size) % capacity = (2 + 3) % 5 = 0. Modulo wraps the index; the existing values do not shift."}, {"question": "Head equals next insertion. Which fact distinguishes full from empty here?", "options": ["Whether slot zero is nonzero", "Whether head is negative", "The stored size: 0 versus capacity"], "correct": 2, "why": "Both empty and full can have head == next. This representation stores size and permits every physical slot to hold a value."}, {"question": "What does enqueue do when the lab queue is full?", "options": ["Raises OverflowError before changing state", "Always overwrites the oldest value", "Doubles the array"], "correct": 0, "why": "The bounded queue rejects the arrival. The recent-samples application explicitly dequeues first to choose eviction; circular storage alone does not choose an overflow policy."}, {"question": "A capacity-one queue contains 0. Is it empty?", "options": ["Yes, because its value is zero", "No; size is 1 and it is full", "Only after head wraps"], "correct": 1, "why": "Data values do not determine occupancy. Count is 1, so front returns 0 and another enqueue is rejected until a dequeue frees the slot."}, {"question": "Which operation reuses a removed front slot without shifting other values?", "options": ["Sorting the remaining values", "Resetting every live index to zero", "Advancing head modulo capacity"], "correct": 2, "why": "Dequeue clears the old head slot, advances head with modulo, and decreases size. Later enqueues can reach the freed physical slot through the same wraparound arithmetic."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('circular-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('circular-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-circular-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('circular-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`circular-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('circular-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain wraparound!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="circular-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="circular-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('circular-quiz-saved').textContent = store.write('dsa-circular-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('circular-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-circular-quiz-v1', answers); render();
      document.getElementById('circular-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('circular-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form = document.getElementById('circular-form'), mode = document.getElementById('circular-mode'), capacity = document.getElementById('circular-capacity'), values = document.getElementById('circular-values'), commands = document.getElementById('circular-commands'), samples = document.getElementById('circular-samples'), error = document.getElementById('circular-error');
    class CircularPlayer extends window.DSAAnimator {
      render() {
        super.render();
        const active = this.codeNode.querySelector('.current'), panel = this.codeNode.closest('.animation-code');
        if (active && panel) {
          const row = active.getBoundingClientRect(), box = panel.getBoundingClientRect();
          if (row.top < box.top + 30 || row.bottom > box.bottom - 8) panel.scrollTop += row.top - box.top - 40;
        }
      }
    }
    const player = new CircularPlayer(document.getElementById('circular-player')), inputs = [capacity, values, commands, samples];
    function fields() {
      [['circular-value-field', mode.value === 'commands'], ['circular-command-field', mode.value === 'commands'], ['circular-sample-field', mode.value === 'latest']].forEach(([id, show]) => {
        const holder = document.getElementById(id); holder.hidden = !show;
        holder.querySelectorAll('input,textarea').forEach(input => input.disabled = !show);
      });
      document.getElementById('circular-full-code').textContent = codes[mode.value].join('\n');
    }
    function clear() { player.load([], codes[mode.value]); error.textContent = ''; inputs.forEach(input => input.removeAttribute('aria-invalid')); }
    function build(event) {
      event?.preventDefault(); clear(); let source = capacity;
      try {
        const cap = parseCapacity(capacity.value); let steps;
        if (mode.value === 'commands') {
          source = values; const initial = parseNumbers(values.value);
          if (initial.length > cap) throw new Error('Starting values must fit within the selected capacity.');
          source = commands; steps = recordCommands(cap, initial, parseCommands(commands.value));
        } else { source = samples; steps = recordLatest(cap, parseNumbers(samples.value, 20)); }
        player.load(steps, codes[mode.value]);
      } catch (failure) { error.textContent = failure.message; source.setAttribute('aria-invalid', 'true'); }
    }
    form.addEventListener('submit', build); inputs.forEach(input => input.addEventListener('input', clear));
    mode.addEventListener('change', () => { fields(); clear(); });
    document.getElementById('circular-wrap-example').addEventListener('click', () => {
      mode.value = 'commands'; capacity.value = '3'; values.value = '1,2,3'; commands.value = 'dequeue; enqueue 4; dequeue; enqueue 5; dequeue; enqueue 6; front; back; full'; fields(); build();
    });
    document.getElementById('circular-one-example').addEventListener('click', () => {
      mode.value = 'commands'; capacity.value = '1'; values.value = '[]'; commands.value = 'dequeue; front; back; enqueue 0; full; enqueue 7; front; back; dequeue; empty; enqueue -1; dequeue; empty'; fields(); build();
    });
    document.getElementById('circular-latest-example').addEventListener('click', () => {
      mode.value = 'latest'; capacity.value = '3'; samples.value = '10,20,30,40,50'; fields(); build();
    });
    fields(); build(); renderSolutions(); setupQuiz();
  }
  window.CircularQueueLesson = {codes, parseCapacity, parseNumbers, parseCommands, validateCommands, recordCommands, recordLatest, solutions, practice, quiz};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
