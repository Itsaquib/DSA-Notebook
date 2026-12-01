/* Object links drive the algorithms. Stable IDs are teaching labels, not addresses. */
(() => {
  'use strict';
  const codes = {"singly": ["class Node:", "    def __init__(self, value):", "        self.value = value", "        self.next = None", "", "class LinkedList:", "    def __init__(self):", "        self.head = self.tail = None", "        self.size = 0", "", "    def insert(self, index, value):", "        if not 0 <= index <= self.size:", "            raise IndexError(\"insert index outside 0..size\")", "        node = Node(value)", "        if self.size == 0:", "            self.head = self.tail = node", "        elif index == 0:", "            node.next = self.head", "            self.head = node", "        elif index == self.size:", "            self.tail.next = node", "            self.tail = node", "        else:", "            before = self.head", "            for _ in range(index - 1):", "                before = before.next", "            node.next = before.next", "            before.next = node", "        self.size += 1", "", "    def append(self, value):", "        self.insert(self.size, value)", "", "    def prepend(self, value):", "        self.insert(0, value)", "", "    def remove(self, index):", "        if not 0 <= index < self.size:", "            raise IndexError(\"remove index outside live nodes\")", "        if index == 0:", "            victim = self.head", "            self.head = victim.next", "        else:", "            before = self.head", "            for _ in range(index - 1):", "                before = before.next", "            victim = before.next", "            before.next = victim.next", "            if victim is self.tail:", "                self.tail = before", "        self.size -= 1", "        if self.size == 0:", "            self.head = self.tail = None", "        victim.next = None  # Detach the removed node.", "        return victim.value", "", "    def find(self, value):", "        current = self.head", "        for index in range(self.size):", "            if current.value == value:", "                return index", "            current = current.next", "        return -1", "", "    def walk(self):", "        result = []", "        current = self.head", "        for _ in range(self.size):  # Exactly size visits, even in a ring.", "            result.append(current.value)", "            current = current.next", "        return result", "", "    def reverse(self):", "        previous = None", "        current = old_head = self.head", "        for _ in range(self.size):", "            following = current.next  # Save before rewriting.", "            current.next = previous", "            previous, current = current, following", "        self.head = previous", "        self.tail = old_head", "", "def run_linked(values, commands):", "    linked = LinkedList()", "    for value in values:", "        linked.append(value)", "    results = []", "    for name, *args in commands:", "        results.append(getattr(linked, name)(*args))", "    return linked, results"], "doubly": ["class Node:", "    def __init__(self, value):", "        self.value = value", "        self.next = None", "        self.prev = None", "", "class LinkedList:", "    def __init__(self):", "        self.head = self.tail = None", "        self.size = 0", "", "    def insert(self, index, value):", "        if not 0 <= index <= self.size:", "            raise IndexError(\"insert index outside 0..size\")", "        node = Node(value)", "        if self.size == 0:", "            self.head = self.tail = node", "        elif index == 0:", "            node.next = self.head", "            self.head.prev = node", "            self.head = node", "        elif index == self.size:", "            self.tail.next = node", "            node.prev = self.tail", "            self.tail = node", "        else:", "            before = self.head", "            for _ in range(index - 1):", "                before = before.next", "            node.next = before.next", "            node.prev = before", "            node.next.prev = node", "            before.next = node", "        self.size += 1", "", "    def append(self, value):", "        self.insert(self.size, value)", "", "    def prepend(self, value):", "        self.insert(0, value)", "", "    def remove(self, index):", "        if not 0 <= index < self.size:", "            raise IndexError(\"remove index outside live nodes\")", "        if index == 0:", "            victim = self.head", "            self.head = victim.next", "        elif index == self.size - 1:", "            victim = self.tail", "            self.tail = victim.prev", "            self.tail.next = None", "        else:", "            before = self.head", "            for _ in range(index - 1):", "                before = before.next", "            victim = before.next", "            before.next = victim.next", "            if victim is self.tail:", "                self.tail = before", "            if victim.next is not None:", "                victim.next.prev = before", "        self.size -= 1", "        if self.size == 0:", "            self.head = self.tail = None", "        else:", "            self.head.prev = None", "        victim.next = None  # Detach the removed node.", "        victim.prev = None", "        return victim.value", "", "    def find(self, value):", "        current = self.head", "        for index in range(self.size):", "            if current.value == value:", "                return index", "            current = current.next", "        return -1", "", "    def walk(self):", "        result = []", "        current = self.head", "        for _ in range(self.size):  # Exactly size visits, even in a ring.", "            result.append(current.value)", "            current = current.next", "        return result", "", "    def backward(self):", "        result = []", "        current = self.tail", "        for _ in range(self.size):", "            result.append(current.value)", "            current = current.prev", "        return result", "", "    def reverse(self):", "        previous = None", "        current = old_head = self.head", "        for _ in range(self.size):", "            following = current.next  # Save before rewriting.", "            current.next = previous", "            current.prev = following", "            previous, current = current, following", "        self.head = previous", "        self.tail = old_head", "", "def run_linked(values, commands):", "    linked = LinkedList()", "    for value in values:", "        linked.append(value)", "    results = []", "    for name, *args in commands:", "        results.append(getattr(linked, name)(*args))", "    return linked, results"], "circular": ["class Node:", "    def __init__(self, value):", "        self.value = value", "        self.next = None", "", "class LinkedList:", "    def __init__(self):", "        self.head = self.tail = None", "        self.size = 0", "", "    def insert(self, index, value):", "        if not 0 <= index <= self.size:", "            raise IndexError(\"insert index outside 0..size\")", "        node = Node(value)", "        if self.size == 0:", "            self.head = self.tail = node", "        elif index == 0:", "            node.next = self.head", "            self.head = node", "        elif index == self.size:", "            self.tail.next = node", "            self.tail = node", "        else:", "            before = self.head", "            for _ in range(index - 1):", "                before = before.next", "            node.next = before.next", "            before.next = node", "        self.size += 1", "        self.tail.next = self.head  # Close the ring.", "", "    def append(self, value):", "        self.insert(self.size, value)", "", "    def prepend(self, value):", "        self.insert(0, value)", "", "    def remove(self, index):", "        if not 0 <= index < self.size:", "            raise IndexError(\"remove index outside live nodes\")", "        if index == 0:", "            victim = self.head", "            self.head = victim.next", "        else:", "            before = self.head", "            for _ in range(index - 1):", "                before = before.next", "            victim = before.next", "            before.next = victim.next", "            if victim is self.tail:", "                self.tail = before", "        self.size -= 1", "        if self.size == 0:", "            self.head = self.tail = None", "        else:", "            self.tail.next = self.head  # Repair the closing link.", "        victim.next = None  # Detach the removed node.", "        return victim.value", "", "    def find(self, value):", "        current = self.head", "        for index in range(self.size):", "            if current.value == value:", "                return index", "            current = current.next", "        return -1", "", "    def walk(self):", "        result = []", "        current = self.head", "        for _ in range(self.size):  # Exactly size visits, even in a ring.", "            result.append(current.value)", "            current = current.next", "        return result", "", "    def reverse(self):", "        previous = None", "        current = old_head = self.head", "        for _ in range(self.size):", "            following = current.next  # Save before rewriting.", "            current.next = previous", "            previous, current = current, following", "        self.head = previous", "        self.tail = old_head", "        if self.tail is not None:", "            self.tail.next = self.head  # Restore the reversed ring.", "", "def run_linked(values, commands):", "    linked = LinkedList()", "    for value in values:", "        linked.append(value)", "    results = []", "    for name, *args in commands:", "        results.append(getattr(linked, name)(*args))", "    return linked, results"]};
  const arities = { append: 1, prepend: 1, insert: 2, remove: 1, find: 1, walk: 0, backward: 0, reverse: 0 };
  function parseValues(text) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    const body = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1).trim() : raw;
    if (!body || !/^-?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body)) throw new Error('Enter integers separated by commas or spaces, or [] for an empty list.');
    const values = body.split(/[\s,]+/).map(Number);
    if (values.length > 8 || values.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error('Use up to 8 starting integers from -99 to 99.');
    return values;
  }
  function parseCommands(text) {
    const raw = String(text).trim();
    if (raw === '[]') return [];
    const rows = raw.split(/[;\n]/).map(s => s.trim()).filter(Boolean);
    if (!rows.length || rows.length > 16) throw new Error('Enter 1 to 16 commands, or [] for no commands.');
    return rows.map((row, i) => {
      const [name, ...args] = row.split(/\s+/);
      if (!Object.hasOwn(arities, name) || args.length !== arities[name] || args.some(s => !/^-?\d+$/.test(s))) throw new Error(`Command ${i + 1}: use append v, prepend v, insert i v, remove i, find v, walk, backward, or reverse.`);
      return [name, ...args.map(Number)];
    });
  }
  function validate(kind, values, commands) {
    if (!Object.hasOwn(codes, kind)) throw new Error('Choose singly, doubly, or circular.');
    if (!Array.isArray(values) || values.length > 8 || values.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) throw new Error('Use up to 8 starting integers from -99 to 99.');
    if (!Array.isArray(commands) || commands.length > 16) throw new Error('Use up to 16 commands.');
    let size = values.length;
    commands.forEach((command, i) => {
      const fail = message => { throw new Error(`Command ${i + 1}: ${message}`); };
      if (!Array.isArray(command)) fail('invalid command.');
      const [name, ...args] = command;
      if (!Object.hasOwn(arities, name) || args.length !== arities[name] || args.some(v => !Number.isSafeInteger(v))) fail('invalid operation or integer arguments.');
      if (['append','prepend','insert','find'].includes(name) && Math.abs(args.at(-1)) > 99) fail('values must be from -99 to 99.');
      if (name === 'backward' && kind !== 'doubly') fail('backward is available only for the doubly linked list.');
      if (name === 'insert' && (args[0] < 0 || args[0] > size)) fail(`insert index must be in 0..${size}.`);
      if (name === 'remove' && (args[0] < 0 || args[0] >= size)) fail(size ? `remove index must be in 0..${size - 1}.` : 'cannot remove from an empty list.');
      if (['append','prepend','insert'].includes(name)) size++;
      if (name === 'remove') size--;
      if (size > 10) fail('this playground supports at most 10 live nodes.');
    });
  }
  function record(kind, values, commands) {
    validate(kind, values, commands);
    const double = kind === 'doubly', circular = kind === 'circular', code = codes[kind];
    const nodes = [], steps = [], outputs = [];
    let head = null, tail = null, size = 0, links = 0, advances = 0, method = '', operation = 'Create an empty list', latest = 'No result yet.';
    const id = node => node ? node.id : null;
    const copyOutput = value => Array.isArray(value) ? [...value] : value;
    function line(text) {
      const start = code.findIndex(s => s.startsWith(`    def ${method}(`));
      let end = start < 0 ? -1 : code.findIndex((s,i) => i > start && (s.startsWith('    def ') || s.startsWith('def ')));
      if (end < 0) end = code.length;
      const scoped = start < 0 ? -1 : code.findIndex((s,i) => i > start && i < end && s === text);
      const index = scoped < 0 ? code.indexOf(text) : scoped;
      if (index < 0) throw new Error(`Missing Python line: ${text}`);
      return index + 1;
    }
    function add(text, caption, state = {}, boundary = false) {
      steps.push({ array: [], line: line(text), caption, variables: `${operation} · head=${id(head) || 'None'}, tail=${id(tail) || 'None'}, size=${size} · ${latest}`,
        head: id(head), tail: id(tail), size, links, advances, allocated: nodes.length, boundary,
        outputs: outputs.map(copyOutput), refs: Object.fromEntries(Object.entries(state.refs || {}).map(([label,node]) => [label,id(node)])),
        nodes: nodes.map(node => ({ id:node.id, value:node.value, next:id(node.next), ...(double ? {prev:id(node.prev)} : {}), alive:node.alive })),
        checking: (state.checking || []).map(id), changing: (state.changing || []).map(id), done: (state.done || []).map(id),
        recentRemoved: id(state.removed),
        metrics: { 'Link assignments':links, 'Traversal loop advances':advances, 'Nodes allocated':nodes.length, 'Logical size':size } });
    }
    function makeNode(value) { const node = { id:`N${nodes.length}`, value, next:null, prev:null, alive:true }; nodes.push(node); return node; }
    function insert(index,value) {
      method = 'insert';
      add('        if not 0 <= index <= self.size:', `Insertion at ${index} is inside 0..${size}.`);
      const node = makeNode(value); add('        node = Node(value)', `Allocate ${node.id} with value ${value}. Its ID stays the same when links change.`, {changing:[node],refs:{node}});
      add('        if self.size == 0:', size ? 'The list already contains nodes.' : 'This is the first node.', {refs:{node}});
      if (!size) {
        head = tail = node; add('            self.head = self.tail = node', `Both endpoints now refer to ${node.id}.`, {changing:[node]});
      } else if (index === 0) {
        node.next = head; links++; add('            node.next = self.head', `Save the old head by linking ${node.id}.next to ${head.id}.`, {changing:[node],checking:[head]});
        if (double) { head.prev = node; links++; add('            self.head.prev = node', `Link the old head backward to ${node.id}.`, {changing:[head]}); }
        head = node; add('            self.head = node', `Move head to ${node.id}.`, {changing:[node]});
      } else if (index === size) {
        tail.next = node; links++; add('            self.tail.next = node', `Link the old tail ${tail.id} forward to ${node.id}.`, {changing:[tail],refs:{node}});
        if (double) { node.prev = tail; links++; add('            node.prev = self.tail', `Set ${node.id}.prev to the old tail ${tail.id}.`, {changing:[node]}); }
        tail = node; add('            self.tail = node', `Move tail to ${node.id}; no scan was needed.`, {changing:[node]});
      } else {
        let before = head; add('            before = self.head', 'Start at head to find the predecessor.', {checking:[before],refs:{before,node}});
        for (let i=0;i<index-1;i++) { before = before.next; advances++; add('                before = before.next', `Advance to predecessor candidate ${before.id}.`, {checking:[before],refs:{before,node}}); }
        node.next = before.next; links++; add('            node.next = before.next', `Save the suffix: ${node.id}.next becomes ${id(node.next)}.`, {changing:[node],refs:{before,node}});
        if (double) {
          node.prev = before; links++; add('            node.prev = before', `Set ${node.id}.prev to ${before.id}.`, {changing:[node]});
          node.next.prev = node; links++; add('            node.next.prev = node', `The successor now points backward to ${node.id}.`, {changing:[node.next]});
        }
        before.next = node; links++; add('            before.next = node', `Join predecessor ${before.id} to new node ${node.id}.`, {changing:[before],refs:{before,node}});
      }
      size++; add('        self.size += 1', `Logical size becomes ${size}.`);
      if (circular) { tail.next = head; links++; add('        self.tail.next = self.head  # Close the ring.', `Close the ring: ${tail.id}.next → ${head.id}.`, {changing:[tail]}); }
      return null;
    }
    function remove(index) {
      method='remove';
      add('        if not 0 <= index < self.size:', `Removal index ${index} is valid.`);
      let victim;
      if (index===0) {
        victim=head; add('            victim = self.head', `Keep ${victim.id} before changing head.`, {checking:[victim],refs:{victim}});
        head=victim.next; add('            self.head = victim.next', 'Head follows the removed node’s successor.', {refs:{victim}});
      } else if (double && index===size-1) {
        victim=tail; add('            victim = self.tail', `Use the known tail ${victim.id}; no traversal.`, {checking:[victim],refs:{victim}});
        tail=victim.prev; add('            self.tail = victim.prev', `Move tail backward to ${tail.id}.`, {refs:{victim}});
        tail.next=null;links++;add('            self.tail.next = None', 'The new tail has no successor.', {changing:[tail],refs:{victim}});
      } else {
        let before=head;add('            before = self.head', 'Find the predecessor by walking from head.', {checking:[before],refs:{before}});
        for(let i=0;i<index-1;i++){before=before.next;advances++;add('                before = before.next', `Advance to ${before.id}.`,{checking:[before],refs:{before}});}
        victim=before.next;add('            victim = before.next', `Save victim ${victim.id}.`, {checking:[victim],refs:{before,victim}});
        before.next=victim.next;links++;add('            before.next = victim.next', `Bypass ${victim.id}: ${before.id}.next becomes ${id(victim.next)||'None'}.`,{changing:[before],refs:{victim}});
        if(victim===tail){tail=before;add('                self.tail = before', `The predecessor ${before.id} becomes tail.`, {changing:[tail],refs:{victim}});}
        if(double && victim.next){victim.next.prev=before;links++;add('                victim.next.prev = before', 'Repair the successor’s backward link.',{changing:[victim.next],refs:{victim}});}
      }
      size--;add('        self.size -= 1', `Decrease size to ${size}.`,{refs:{victim}});
      if(!size){head=tail=null;add('            self.head = self.tail = None', 'No live nodes remain: clear both endpoints.',{refs:{victim}});}
      else if(double){head.prev=null;links++;add('            self.head.prev = None', 'The live head must have no predecessor.',{changing:[head],refs:{victim}});}
      else if(circular){tail.next=head;links++;add('            self.tail.next = self.head  # Repair the closing link.', 'Repair the closing link after changing endpoints.',{changing:[tail],refs:{victim}});}
      victim.next=null;links++;add('        victim.next = None  # Detach the removed node.', `Clear the removed node’s forward reference.`,{changing:[victim],refs:{victim}});
      if(double){victim.prev=null;links++;add('        victim.prev = None', 'Clear its backward reference too.',{changing:[victim],refs:{victim}});}
      victim.alive=false;add('        return victim.value', `Return ${victim.value}. Detached ${victim.id} remains visible only for this teaching step.`,{removed:victim});return victim.value;
    }
    function walk(backward=false) {
      method=backward?'backward':'walk';const result=[];
      add('        result = []', 'Create the returned values list. It is output, not another linked structure.');
      let current=backward?tail:head;
      add(backward?'        current = self.tail':'        current = self.head','Start at the selected endpoint.',{checking:current?[current]:[],refs:{current}});
      for(let i=0;i<size;i++){
        result.push(current.value);add('            result.append(current.value)', `Visit ${current.id}, append ${current.value}.`,{done:[current],refs:{current}});
        current=backward?current.prev:current.next;advances++;
        add(backward?'            current = current.prev':'            current = current.next', 'Follow one link; the size bound decides when to stop.',{checking:current?[current]:[],refs:{current}});
      }
      add('        return result',`Return ${JSON.stringify(result)} after exactly ${size} visits.`,{refs:{current}});return result;
    }
    function find(value) {
      method='find';let current=head;
      add('        current = self.head',`Look for the first value equal to ${value}.`,{refs:{current}});
      for(let index=0;index<size;index++){
        add('            if current.value == value:',`Check ${current.id}: is ${current.value} equal to ${value}?`,{checking:[current],refs:{current}});
        if(current.value===value){add('                return index',`First match is at logical position ${index}.`,{done:[current],refs:{current}});return index;}
        current=current.next;advances++;add('            current = current.next','Follow the next link.',{refs:{current}});
      }
      add('        return -1','No matching value after one bounded pass. Return -1.',{refs:{current}});return -1;
    }
    function reverse() {
      method='reverse';let previous=null,current=head;const old_head=head;
      add('        previous = None','Start a reversed prefix with no nodes.',{refs:{previous}});
      add('        current = old_head = self.head','Keep the old head; it will become the new tail.',{refs:{current,old_head}});
      for(let i=0;i<size;i++){
        const following=current.next;advances++;add('            following = current.next  # Save before rewriting.',`Save ${current.id}’s old successor before editing.`,{checking:[current],refs:{current,previous,following}});
        current.next=previous;links++;add('            current.next = previous',`${current.id}.next now points to the reversed prefix ${id(previous)||'None'}.`,{changing:[current],refs:{current,previous,following}});
        if(double){current.prev=following;links++;add('            current.prev = following','Its old next becomes its new previous.',{changing:[current],refs:{current,previous,following}});}
        previous=current;current=following;add('            previous, current = current, following','Advance using the saved successor, not the rewritten link.',{refs:{current,previous}});
      }
      head=previous;add('        self.head = previous','The reversed prefix becomes the head.',{refs:{current,previous}});
      tail=old_head;add('        self.tail = old_head','The old head becomes tail.');
      if(circular && tail){tail.next=head;links++;add('            self.tail.next = self.head  # Restore the reversed ring.','Restore the closing link of the reversed ring.',{changing:[tail]});}
      return null;
    }
    add('        self.head = self.tail = None','Start with no endpoints.');add('        self.size = 0','Logical size starts at zero.',{},true);
    values.forEach((value,i)=>{operation=`Starting value ${i+1}: append ${value}`;insert(size,value);add('        linked.append(value)','Starting construction uses the same tail-append path; costs are included.',{},true);});
    commands.forEach(([name,...args],i)=>{
      operation=`Command ${i+1}: ${name}${args.length?' '+args.join(' '):''}`;let result=null;
      if(name==='append'||name==='prepend'){
        method=name;add(name==='append'?'        self.insert(self.size, value)':'        self.insert(0, value)',`${name} delegates to insertion at the appropriate endpoint.`);result=insert(name==='append'?size:0,args[0]);
      }
      if(name==='insert')result=insert(args[0],args[1]);
      if(name==='remove')result=remove(args[0]);
      if(name==='walk'||name==='backward')result=walk(name==='backward');
      if(name==='find')result=find(args[0]);
      if(name==='reverse')result=reverse();
      outputs.push(copyOutput(result));latest=`${name} returned ${result===null?'None':JSON.stringify(result)}`;
      add('        results.append(getattr(linked, name)(*args))',`${operation} complete. ${latest}.`,{},true);
    });
    operation='All commands complete';add('    return linked, results','Return the linked structure and command-result log.',{},true);return steps;
  }
  const solutions = [
  {
    "title": "Reverse Linked List",
    "difficulty": "Easy",
    "slug": "reverse-linked-list",
    "problem": "Given the head of a finite, acyclic singly linked list, return a head whose values are reversed. The baseline allocates new nodes; the improved version may mutate and reuse the input nodes.",
    "hints": [
      "A value buffer gives an easy starting answer.",
      "Before rewriting next, save the old successor."
    ],
    "brute": "Collect values, then prepend a fresh node for each value in the original order. This reverses the output but allocates another chain.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_list(head):\n    values = []\n    current = head\n    while current is not None:\n        values.append(current.val)\n        current = current.next\n    result = None\n    for value in values:\n        result = ListNode(value, result)\n    return result",
    "bruteCost": "O(n) time, O(n) auxiliary value storage, and O(n) newly allocated output nodes. The input chain remains unchanged.",
    "optimal": "Keep a reversed prefix and an untouched suffix. Save the next node, redirect one link, and advance through the saved reference; no data values need to move.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_list(head):\n    previous = None\n    current = head\n    while current is not None:\n        following = current.next  # Keep access to the suffix.\n        current.next = previous\n        previous, current = current, following\n    return previous",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary references. Output reuses n input nodes; no new result nodes are allocated.",
    "trace": [
      [
        "1 → 2 → 3 → None",
        "save 2; redirect 1.next to None",
        "reversed prefix 1"
      ],
      [
        "current 2",
        "save 3; redirect 2.next to 1",
        "2 → 1"
      ],
      [
        "current 3",
        "save None; redirect 3.next to 2",
        "return 3 → 2 → 1"
      ]
    ],
    "edges": "Empty returns None; one node stays one node. A cyclic input violates this function’s acyclic-list precondition.",
    "follow": "A recursive reversal uses O(n) call frames in Python. Can you explain why iterative reversal keeps constant auxiliary state?"
  },
  {
    "title": "Merge Two Sorted Lists",
    "difficulty": "Easy",
    "slug": "merge-two-sorted-lists",
    "problem": "Merge two sorted, acyclic, disjoint singly linked lists into a sorted list. Mutation is allowed; the baseline creates fresh output nodes and the improved solution reuses the input nodes.",
    "hints": [
      "Sorting all values is a simple baseline.",
      "Two sorted heads expose the next smallest value."
    ],
    "brute": "Collect both lists’ values, sort them, then build a fresh chain. This ignores the fact that the inputs were already sorted.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef merge_lists(a, b):\n    values = []\n    for head in (a, b):\n        while head is not None:\n            values.append(head.val)\n            head = head.next\n    values.sort()\n    dummy = tail = ListNode()\n    for value in values:\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(N log(N + 1)) worst-case time for N total nodes, O(N) auxiliary values/sort storage, and O(N) new output nodes.",
    "optimal": "Use a dummy node before the answer so every attachment has a predecessor. Repeatedly take the smaller head; when one list ends, attach the remaining suffix without copying it.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef merge_lists(a, b):\n    dummy = tail = ListNode()  # Temporary predecessor, not output data.\n    while a is not None and b is not None:\n        if a.val <= b.val:\n            tail.next = a\n            a = a.next\n        else:\n            tail.next = b\n            b = b.next\n        tail = tail.next\n    tail.next = a if a is not None else b\n    return dummy.next",
    "optimalCost": "O(N + 1) time and O(1) auxiliary space, including one dummy node. Output reuses the N input nodes; their value fields do not change.",
    "trace": [
      [
        "a:1 → 4, b:2 → 3",
        "take a=1, then b=2",
        "dummy → 1 → 2"
      ],
      [
        "compare 4 and 3",
        "take 3",
        "dummy → 1 → 2 → 3"
      ],
      [
        "b exhausted",
        "attach remaining a suffix",
        "return 1 → 2 → 3 → 4"
      ]
    ],
    "edges": "Either or both lists may be empty; duplicates are valid. Shared nodes between inputs are excluded: careless reuse could otherwise create cycles or duplicate ownership.",
    "follow": "Does the dummy value matter? No: return dummy.next so the temporary predecessor is never exposed as a data node."
  },
  {
    "title": "Remove Nth Node From End of List",
    "difficulty": "Medium",
    "slug": "remove-nth-node-from-end-of-list",
    "problem": "Given a finite acyclic list and positive integer n, remove the nth node from the end and return the head. Our standalone functions raise ValueError for n outside 1..length.",
    "hints": [
      "Counting gives the forward index length - n.",
      "Keep two references n links apart, with a dummy before head."
    ],
    "brute": "Count the length, validate n, then walk again to the predecessor of the removal position. A dummy handles removal of the original head.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef remove_nth(head, n):\n    length = 0\n    current = head\n    while current is not None:\n        length += 1\n        current = current.next\n    if not 1 <= n <= length:\n        raise ValueError(\"n outside 1..length\")\n    dummy = ListNode(0, head)\n    before = dummy\n    for _ in range(length - n):\n        before = before.next\n    before.next = before.next.next\n    return dummy.next",
    "bruteCost": "O(L) time for length L and O(1) auxiliary space including a dummy node. Two scans are still linear; output reuses remaining nodes.",
    "optimal": "Advance fast n steps from the dummy, then move fast and slow together until fast is at the last node. Slow then identifies the predecessor to unlink; no preliminary length count is needed.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef remove_nth(head, n):\n    if n < 1:\n        raise ValueError(\"n outside 1..length\")\n    dummy = ListNode(0, head)\n    fast = slow = dummy\n    for _ in range(n):\n        fast = fast.next\n        if fast is None:\n            raise ValueError(\"n outside 1..length\")\n    while fast.next is not None:\n        fast = fast.next\n        slow = slow.next\n    slow.next = slow.next.next\n    return dummy.next",
    "optimalCost": "O(L) time and O(1) auxiliary space, with the same asymptotic bounds as the baseline. The improvement finds the predecessor through a fixed-gap traversal; it does not make position lookup constant-time.",
    "trace": [
      [
        "1 → 2 → 3 → 4 → 5, n=2",
        "fast starts two steps ahead of slow",
        "slow at dummy, fast at 2"
      ],
      [
        "move together until fast reaches 5",
        "slow reaches node 3",
        "remove its successor 4"
      ],
      [
        "redirect 3.next to 5",
        "head is unchanged",
        "1 → 2 → 3 → 5"
      ]
    ],
    "edges": "n=length removes the head; a singleton with n=1 returns None. Empty or invalid n raises before unlinking any input node.",
    "follow": "A known node can be unlinked in O(1) only with enough neighboring information. What lookup work did the gap traversal perform first?"
  },
  {
    "title": "Linked List Cycle II",
    "difficulty": "Medium",
    "slug": "linked-list-cycle-ii",
    "problem": "Return the node where a cycle begins, or None if no cycle exists. Compare node identity, not equal stored values; do not change the links.",
    "hints": [
      "A set of visited node objects finds the first repeated identity.",
      "If one reference moves twice as fast, a cycle makes the two meet."
    ],
    "brute": "Walk until None, remembering visited node identities. The first repeated object is exactly the entry reached from head.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef cycle_entry(head):\n    seen = set()\n    current = head\n    while current is not None:\n        if current in seen:\n            return current\n        seen.add(current)\n        current = current.next\n    return None",
    "bruteCost": "O(n) expected time and O(n) auxiliary space for n distinct reachable nodes, with expected O(1) set actions. Output is a reference to an existing node or None.",
    "optimal": "Move slow one step and fast two steps. After they meet, start one reference at head and advance both one step; they meet at the cycle entry because the meeting distances differ by a whole number of cycle lengths.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef cycle_entry(head):\n    slow = fast = head\n    while fast is not None and fast.next is not None:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:  # Same object, not equal values.\n            entry = head\n            while entry is not slow:\n                entry = entry.next\n                slow = slow.next\n            return entry\n    return None",
    "optimalCost": "O(n) worst-case time and O(1) auxiliary references. Detection and entry recovery take linear total moves in the noncyclic prefix plus cycle length; links remain unchanged.",
    "trace": [
      [
        "3 → 2 → 0 → -4, tail.next points to node 2",
        "slow and fast eventually meet at node -4",
        "cycle detected"
      ],
      [
        "start entry reference at head 3",
        "advance entry and meeting reference one step",
        "both reach the node storing 2"
      ],
      [
        "return that existing node",
        "values could repeat elsewhere",
        "identity is the answer"
      ]
    ],
    "edges": "Empty, one node without a self-link, a self-loop, and a cycle beginning at head all work. Equal values in separate nodes do not imply a cycle.",
    "follow": "An intentional circular list has a known stopping rule. Why does while current is not None never finish on a nonempty ring?"
  },
  {
    "title": "Reverse Nodes in k-Group",
    "difficulty": "Hard",
    "slug": "reverse-nodes-in-k-group",
    "problem": "Reverse every complete block of k nodes in a finite acyclic singly linked list, leaving a shorter final block unchanged. k must be a positive integer; preserve nodes and values, changing links only.",
    "hints": [
      "Gathering node references gives a direct baseline.",
      "Find a full group’s last node before reversing any link."
    ],
    "brute": "Collect node references, reverse each full k-size slice, then reconnect the reordered references. It preserves node identities but stores them in an auxiliary list.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_k_group(head, k):\n    if k < 1:\n        raise ValueError(\"k must be positive\")\n    nodes = []\n    current = head\n    while current is not None:\n        nodes.append(current)\n        current = current.next\n    for start in range(0, len(nodes) - k + 1, k):\n        nodes[start:start + k] = reversed(nodes[start:start + k])\n    for i, node in enumerate(nodes):\n        node.next = nodes[i + 1] if i + 1 < len(nodes) else None\n    return nodes[0] if nodes else None",
    "bruteCost": "O(n) time and O(n) auxiliary references including group-slice temporaries. Output reuses all n input nodes; no data values are swapped.",
    "optimal": "Keep a dummy predecessor of the current group, locate its kth node, and remember the following suffix. Reverse links only up to that suffix, attach the new group head, and continue from the old group head, now its tail.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef reverse_k_group(head, k):\n    if k < 1:\n        raise ValueError(\"k must be positive\")\n    dummy = ListNode(0, head)\n    before = dummy\n    while True:\n        kth = before\n        for _ in range(k):\n            kth = kth.next\n            if kth is None:\n                return dummy.next  # Leave the short suffix alone.\n        after = kth.next\n        previous, current = after, before.next\n        while current is not after:\n            following = current.next\n            current.next = previous\n            previous, current = current, following\n        old_first = before.next\n        before.next = kth\n        before = old_first",
    "optimalCost": "O(n + 1) worst-case time and O(1) auxiliary space including a dummy node. Each full group is scanned and reversed once, and an incomplete suffix is scanned at most once; output reuses input nodes.",
    "trace": [
      [
        "1 → 2 → 3 → 4 → 5, k=2",
        "find full group [1,2]",
        "reverse to 2 → 1"
      ],
      [
        "attach, then inspect [3,4]",
        "reverse that complete group",
        "2 → 1 → 4 → 3"
      ],
      [
        "only node 5 remains",
        "fewer than k: do not edit it",
        "2 → 1 → 4 → 3 → 5"
      ]
    ],
    "edges": "Empty input, k=1, and k greater than length leave the order unchanged. Invalid k raises before edits; never begin reversing an incomplete final group.",
    "follow": "If only data values are swapped, is the node-order contract satisfied? No: identity-sensitive callers require the links themselves to define the new order."
  }
];
  const practice = [["Reverse Linked List", "Easy", "reverse-linked-list", "Save the successor first"], ["Merge Two Sorted Lists", "Easy", "merge-two-sorted-lists", "Attach nodes with a dummy"], ["Linked List Cycle", "Easy", "linked-list-cycle", "Compare identities"], ["Remove Linked List Elements", "Easy", "remove-linked-list-elements", "Handle head removals"], ["Remove Nth Node From End of List", "Medium", "remove-nth-node-from-end-of-list", "Maintain a fixed gap"], ["Linked List Cycle II", "Medium", "linked-list-cycle-ii", "Recover the cycle entry"], ["Design Linked List", "Medium", "design-linked-list", "Maintain boundaries"], ["Flatten a Multilevel Doubly Linked List", "Medium", "flatten-a-multilevel-doubly-linked-list", "Repair both directions"], ["Reverse Nodes in k-Group", "Hard", "reverse-nodes-in-k-group", "Reverse complete groups only"], ["Merge k Sorted Lists", "Hard", "merge-k-sorted-lists", "Choose among sorted heads"]];
  const quiz = [{"question": "Does a tail reference make access to logical position i constant-time?", "options": ["Yes, every node is now indexed", "No; you still follow links unless you already have the needed node", "Only when values are sorted"], "correct": 1, "why": "Tail makes end insertion direct. Reaching an arbitrary position still needs traversal; linked nodes are not an indexed contiguous row."}, {"question": "Before changing current.next during reversal, what must you save?", "options": ["The old successor", "Only the stored value", "The list length squared"], "correct": 0, "why": "Saving the successor preserves access to the untouched suffix. Following the rewritten link would walk into the reversed prefix instead."}, {"question": "After removing the sole node, what are head and tail?", "options": ["Both refer to the removed node", "Head is None, but tail still refers to the node", "Both None"], "correct": 2, "why": "Both endpoints must be cleared when size becomes zero. A stale tail would break the next append or incorrectly retain an old node."}, {"question": "How does the circular playground finish one traversal?", "options": ["Wait until current is None", "Visit exactly size nodes", "Stop whenever two stored values are equal"], "correct": 1, "why": "A nonempty circular list returns to head instead of reaching None. A trustworthy size bounds one pass; repeated values do not identify a node."}, {"question": "Given a live node in a doubly linked list, what can make unlinking O(1)?", "options": ["Having its prev/next neighbors and updating boundaries", "Searching from head on every call", "Allocating a new array of values"], "correct": 0, "why": "Once the node and neighboring links are known, reconnect them directly. Finding a node by index or value can still cost O(n)."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('linked-lists-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('linked-lists-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-linked-lists-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('linked-lists-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`linked-lists-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('linked-lists-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can follow the links!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="linked-lists-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="linked-lists-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('linked-lists-quiz-saved').textContent = store.write('dsa-linked-lists-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('linked-lists-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-linked-lists-quiz-v1', answers); render();
      document.getElementById('linked-lists-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('linked-lists-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const kind=document.getElementById('linked-kind'),input=document.getElementById('linked-input'),commands=document.getElementById('linked-commands');
    const error=document.getElementById('linked-error');
    class LinkedPlayer extends window.DSAAnimator {
      constructor(root) {
        super(root);this.resizeFrame=null;
        this.onResize=()=>{cancelAnimationFrame(this.resizeFrame);this.resizeFrame=requestAnimationFrame(()=>this.render());};
        window.addEventListener('resize',this.onResize);
      }
      render() {
        super.render();const step=this.steps[this.index];if(!step)return;
        this.stage.replaceChildren();this.stage.classList.add('ll-stage');
        const refs=document.createElement('div');refs.className='ll-refs';
        const entries={head:step.head,tail:step.tail,...step.refs};
        Object.entries(entries).forEach(([label,id])=>{const chip=document.createElement('span');chip.textContent=`${label} → ${id||'None'}`;refs.append(chip);});this.stage.append(refs);
        const note=document.createElement('p');note.className='ll-edge-key';note.textContent='Solid arrows: next · Dashed arrows: prev · IDs are labels, not memory addresses.';this.stage.append(note);
        const memory=document.createElement('div');memory.className='ll-memory';
        const cards=document.createElement('div');cards.className='ll-cards';memory.append(cards);this.stage.append(memory);
        const visible=step.nodes.filter(n=>n.alive||n.id===step.recentRemoved);
        if(!visible.length){const empty=document.createElement('p');empty.className='empty-array';empty.textContent='Empty list · head = tail = None';cards.append(empty);}
        const reachable=new Set(),byId=new Map(step.nodes.map(n=>[n.id,n]));let at=step.head;
        while(at&&!reachable.has(at)){reachable.add(at);at=byId.get(at)?.next||null;}
        visible.forEach(node=>{
          const card=document.createElement('article');card.className='ll-node';card.dataset.nodeId=node.id;
          if(!node.alive)card.classList.add('ll-removed');
          if(step.done.includes(node.id))card.classList.add('done');
          if(step.checking.includes(node.id))card.classList.add('checking');
          if(step.changing.includes(node.id))card.classList.add('changing');
          const title=document.createElement('strong');title.className='ll-node-id';title.textContent=node.id;
          const value=document.createElement('p');value.className='ll-value';value.textContent=`value: ${node.value}`;
          card.append(title,value);
          for(const field of kind.value==='doubly'?['prev','next']:['next']){const link=document.createElement('p');link.className=`ll-link ll-${field}`;link.textContent=`${field} → ${node[field]||'None'}`;card.append(link);}
          const status=document.createElement('small');status.textContent=!node.alive?'Detached · removed':!reachable.has(node.id)?'Temporarily outside head chain':step.changing.includes(node.id)?'changing':step.checking.includes(node.id)?'checking':step.done.includes(node.id)?'done':'Allocated node';card.append(status);cards.append(card);
        });
        this.drawEdges(memory,visible);
        const active=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');
        if(active&&panel){const row=active.getBoundingClientRect(),box=panel.getBoundingClientRect();if(row.top<box.top+30||row.bottom>box.bottom-8)panel.scrollTop+=row.top-box.top-40;}
      }
      drawEdges(memory,nodes) {
        const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('ll-edges');svg.setAttribute('aria-hidden','true');
        svg.setAttribute('width','100%');svg.setAttribute('height',memory.offsetHeight);svg.setAttribute('viewBox',`0 0 ${memory.offsetWidth} ${memory.offsetHeight}`);
        const defs=document.createElementNS(ns,'defs'),marker=document.createElementNS(ns,'marker');marker.id='ll-arrow';marker.setAttribute('viewBox','0 0 10 10');marker.setAttribute('refX','9');marker.setAttribute('refY','5');marker.setAttribute('markerWidth','6');marker.setAttribute('markerHeight','6');marker.setAttribute('orient','auto-start-reverse');
        const triangle=document.createElementNS(ns,'path');triangle.setAttribute('d','M 0 0 L 10 5 L 0 10 z');marker.append(triangle);defs.append(marker);svg.append(defs);
        const box=memory.getBoundingClientRect(),elements=new Map([...memory.querySelectorAll('[data-node-id]')].map(n=>[n.dataset.nodeId,n]));
        nodes.forEach(node=>{for(const field of kind.value==='doubly'?['next','prev']:['next']){
          const from=elements.get(node.id),to=elements.get(node[field]);if(!from||!to)continue;
          const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),path=document.createElementNS(ns,'path');
          const sx=a.right-box.left,sy=a.top-box.top+a.height*(field==='next'?.65:.35),tx=b.left-box.left,ty=b.top-box.top+20;
          const bend=node.id===node[field]?55:Math.max(25,Math.abs(tx-sx)/3);
          path.setAttribute('d',`M ${sx} ${sy} C ${sx+bend} ${sy-35}, ${tx-bend} ${ty-35}, ${tx} ${ty}`);path.setAttribute('marker-end','url(#ll-arrow)');path.classList.add(field==='prev'?'ll-prev-edge':'ll-next-edge');svg.append(path);
        }});memory.prepend(svg);
      }
      destroy(){super.destroy();window.removeEventListener('resize',this.onResize);cancelAnimationFrame(this.resizeFrame);}
    }
    const player=new LinkedPlayer(document.getElementById('linked-player'));
    function clear(){player.load([],codes[kind.value]);error.textContent='';[input,commands].forEach(n=>n.removeAttribute('aria-invalid'));}
    function fullCode(){document.getElementById('linked-full-code').textContent=codes[kind.value].join('\n');}
    function build(event){event?.preventDefault();clear();let source=input;try{const values=parseValues(input.value);source=commands;player.load(record(kind.value,values,parseCommands(commands.value)),codes[kind.value]);}catch(failure){error.textContent=failure.message;source.setAttribute('aria-invalid','true');}}
    document.getElementById('linked-form').addEventListener('submit',build);[input,commands].forEach(n=>n.addEventListener('input',clear));kind.addEventListener('change',()=>{clear();fullCode();});
    document.getElementById('linked-ring-example').addEventListener('click',()=>{kind.value='circular';input.value='5';commands.value='walk; prepend 2; append 9; reverse; walk; remove 0; remove 1; remove 0; walk';fullCode();build();});
    document.getElementById('linked-double-example').addEventListener('click',()=>{kind.value='doubly';input.value='4, 8, 1';commands.value='insert 1 7; backward; remove 3; reverse; walk; backward';fullCode();build();});
    fullCode();build();renderSolutions();setupQuiz();
  }
  window.LinkedListLesson={codes,parseValues,parseCommands,validate,record,solutions,practice,quiz};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
