/* Linked list reversal: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def reverse_links(values, left, right):",
    "    # A linear list of stable node IDs 0..n-1; reverse half-open positions.",
    "    class Node:",
    "        def __init__(self, identity, value):",
    "            self.identity, self.value, self.next = identity, value, None",
    "    nodes = [Node(i, value) for i, value in enumerate(values)]",
    "    for i in range(len(nodes) - 1):",
    "        nodes[i].next = nodes[i + 1]",
    "    dummy = Node(-1, None)",
    "    dummy.next = nodes[0] if nodes else None",
    "    before = dummy",
    "    for _ in range(left):",
    "        before = before.next",
    "    tail = before.next",
    "    for _ in range(max(0, right - left - 1)):",
    "        moved = tail.next",
    "        tail.next = moved.next",
    "        moved.next = before.next",
    "        before.next = moved",
    "    order, node = [], dummy.next",
    "    while node:",
    "        order.append(node.identity)",
    "        node = node.next",
    "    return {\"order\": order, \"values\": [nodes[i].value for i in order],",
    "            \"next\": [node.next.identity if node.next else -1 for node in nodes]}"
  ]
};
  function validate(a,l,h){K.validateNumbers(a,{limit:10,min:-99,max:99});F.field('left',()=>P.whole(l,0,a.length));F.field('right',()=>P.whole(h,l,a.length));}

function record(mode,values,left,right){validate(values,left,right);const nodes=values.map((value,i)=>({identity:i,value,next:null}));for(let i=0;i<nodes.length-1;i++)nodes[i].next=nodes[i+1];const dummy={identity:-1,next:nodes[0]||null},r=P.recorder(codes,mode);let before=dummy,tail=null;
 const state=(changed=[])=>{const next=nodes.map(n=>n.next?.identity??-1);return{view:F.linkView(next,values,Object.fromEntries(changed.filter(i=>i>=0).map(i=>[i,'changing'])),dummy.next?.identity??-1),lanes:[P.lane('before / tail node IDs',[before.identity,tail?.identity??null])],variables:`Reverse positions [${left},${right}); values and node IDs stay attached`};};
 r.emit('dummy.next = nodes[0] if nodes else None','A dummy predecessor makes head reversal use the same link edits.',state());for(let j=0;j<left;j++){before=before.next;r.emit('before = before.next','Walk to the node before the chosen segment.',state());}tail=before.next;r.emit('tail = before.next','The original first segment node becomes its tail.',state());for(let j=0;j<Math.max(0,right-left-1);j++){const moved=tail.next;r.emit('moved = tail.next','Save the node before detaching it.',state());tail.next=moved.next;r.emit('tail.next = moved.next','Detach the next node from behind the segment tail.',state([tail.identity]));moved.next=before.next;r.emit('moved.next = before.next','Point the moved node at the current segment front.',state([moved.identity]));before.next=moved;r.emit('before.next = moved','Attach the moved node after the segment predecessor.',state([before.identity]));}
 const order=[];for(let node=dummy.next;node;node=node.next)order.push(node.identity);const result={order,values:order.map(i=>nodes[i].value),next:nodes.map(n=>n.next?.identity??-1)};r.emit('return {"order": order, "values": [nodes[i].value for i in order],','The same nodes form a reversed segment; no payload swapping occurred.',{...state(),lanes:[P.lane('Final node order',order),P.lane('Final values',result.values)],finished:true,result});return r.steps;
}
  const solutions=[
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
    "follow": "A recursive reversal uses O(n) call frames in Python. Can you explain why iterative reversal keeps constant auxiliary state?",
    "fn": "reverse_list"
  },
  {
    "fn": "merge_lists",
    "title": "Merge Two Sorted Lists",
    "difficulty": "Easy",
    "slug": "merge-two-sorted-lists",
    "problem": "Merge two sorted, finite, disjoint, acyclic singly linked lists. Return the merged head. Baseline copies values/nodes; improved code relinks existing nodes and takes left input first on equal keys.",
    "brute": "Collect both value sequences, sort them, and allocate a new linked list.",
    "bruteCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_lists(left, right):\n    # Correct baseline discards the already-sorted structural advantage.\n    values = []\n    for head in (left, right):\n        while head:\n            values.append(head.val)\n            head = head.next\n    dummy = tail = ListNode()\n    for value in sorted(values):\n        tail.next = ListNode(value)\n        tail = tail.next\n    return dummy.next",
    "bruteCost": "O(N log N) time for N=m+n, O(N) auxiliary values/sorting plus O(N) returned nodes.",
    "optimal": "Append the smaller current head, then advance just that input. Once one input ends, attach the other remainder without copying.",
    "optimalCode": "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef merge_lists(left, right):\n    # Dummy avoids a special case for the first selected node.\n    dummy = tail = ListNode()\n    while left and right:\n        if left.val <= right.val:\n            tail.next, left = left, left.next\n        else:\n            tail.next, right = right, right.next\n        tail = tail.next\n    tail.next = left if left else right\n    return dummy.next",
    "optimalCost": "O(m+n) worst-case time, O(1) auxiliary pointer/node state, output reuses the m+n original nodes.",
    "hints": [
      "Each head is the smallest value remaining in its own run.",
      "After one run ends, its rival is already sorted."
    ],
    "trace": [
      [
        "1→2→4 and 1→3→4",
        "Take left 1 before right 1",
        "1→1"
      ],
      [
        "Compare the two current heads repeatedly",
        "Attach the final remainder",
        "1→1→2→3→4→4"
      ]
    ],
    "edges": "Either/both empty, duplicates, unequal lengths; shared tails would violate the disjoint-input precondition.",
    "follow": "Stability across two lists needs a defined original order, here all left-run items precede right-run items on ties."
  },
  {
    "slug": "reverse-linked-list-ii",
    "title": "Reverse Linked List II",
    "difficulty": "Medium",
    "fn": "reverse_between",
    "problem": "Reverse the nodes between one-based inclusive left and right positions of a finite acyclic list. Preserve node identities in the improved approach.",
    "brute": "Buffer payloads, reverse the chosen slice and build a fresh output chain.",
    "bruteCode": "class ListNode:\n    def __init__(self,val=0,next=None):self.val,self.next=val,next\ndef reverse_between(head,left,right):\n    values=[];node=head\n    while node:values.append(node.val);node=node.next\n    values[left-1:right]=values[left-1:right][::-1]\n    dummy=tail=ListNode()\n    for value in values:tail.next=ListNode(value);tail=tail.next\n    return dummy.next",
    "bruteCost": "O(N) time, O(N) buffered values and newly allocated output nodes.",
    "optimal": "Use a dummy predecessor, retain the segment tail and repeatedly move its next node to the front.",
    "optimalCode": "class ListNode:\n    def __init__(self,val=0,next=None):self.val,self.next=val,next\ndef reverse_between(head,left,right):\n    dummy=ListNode(0,head);before=dummy\n    for _ in range(left-1):before=before.next\n    tail=before.next\n    for _ in range(right-left):\n        moved=tail.next;tail.next=moved.next\n        moved.next=before.next;before.next=moved\n    return dummy.next",
    "optimalCost": "O(right) time and O(1) auxiliary, reusing the original data nodes.",
    "hints": [
      "The dummy is only a predecessor, not a copied data node.",
      "The original first node of the segment stays its tail."
    ],
    "trace": [
      [
        "1→2→3→4→5,left2,right4",
        "Move3,then4 to segment front",
        "1→4→3→2→5"
      ],
      [
        "left==right",
        "No node moves",
        "Same head"
      ]
    ],
    "edges": "Valid one-based inclusive positions, reversing from the head and a one-node segment. The main lab instead uses zero-based half-open positions.",
    "follow": "Reverse complete groups while leaving a short final group unchanged."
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
    "follow": "A known node can be unlinked in O(1) only with enough neighboring information. What lookup work did the gap traversal perform first?",
    "fn": "remove_nth"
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
    "follow": "If only data values are swapped, is the node-order contract satisfied? No: identity-sensitive callers require the links themselves to define the new order.",
    "fn": "reverse_k_group"
  }
];
  const practice=[
  [
    "Reverse Linked List",
    "Easy",
    "reverse-linked-list",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Merge Two Sorted Lists",
    "Easy",
    "merge-two-sorted-lists",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Palindrome Linked List",
    "Easy",
    "palindrome-linked-list",
    "Reverse a half and decide whether to restore it"
  ],
  [
    "Remove Linked List Elements",
    "Easy",
    "remove-linked-list-elements",
    "Use a dummy predecessor for head deletion"
  ],
  [
    "Reverse Linked List II",
    "Medium",
    "reverse-linked-list-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Remove Nth Node From End of List",
    "Medium",
    "remove-nth-node-from-end-of-list",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Swap Nodes in Pairs",
    "Medium",
    "swap-nodes-in-pairs",
    "Preserve the successor before reconnecting pairs"
  ],
  [
    "Rotate List",
    "Medium",
    "rotate-list",
    "Make and safely break a temporary ring"
  ],
  [
    "Reorder List",
    "Medium",
    "reorder-list",
    "Combine midpoint, reverse and alternating merge"
  ],
  [
    "Reverse Nodes in k-Group",
    "Hard",
    "reverse-nodes-in-k-group",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Do node IDs change when reversed?",
    "options": [
      "No",
      "Always",
      "Only for duplicates"
    ],
    "correct": 0,
    "why": "The same node objects keep their identities and payloads."
  },
  {
    "question": "Why save moved first?",
    "options": [
      "To sort values",
      "Its reference could be lost after rewiring",
      "To allocate a replacement"
    ],
    "correct": 1,
    "why": "The old successor must stay accessible."
  },
  {
    "question": "Which node remains segment tail?",
    "options": [
      "The original last node",
      "The dummy",
      "The original first segment node"
    ],
    "correct": 2,
    "why": "New nodes are repeatedly moved in front of it."
  },
  {
    "question": "Does [2,2) need link writes?",
    "options": [
      "No",
      "Three",
      "N"
    ],
    "correct": 0,
    "why": "An empty half-open segment has nothing to reverse."
  },
  {
    "question": "What uses O(N) storage in this wrapper?",
    "options": [
      "The three reversal pointers",
      "Building nodes and serializing output",
      "The scalar left index"
    ],
    "correct": 1,
    "why": "The standalone teaching wrapper includes input construction."
  }
];
  const modes={
  "trace": {
    "label": "Reverse a half-open list segment",
    "fields": [
      "values",
      "left",
      "right"
    ]
  }
};
  const samples=[
  {
    "label": "Middle segment",
    "mode": "trace",
    "values": {
      "values": "10,20,30,40,50",
      "left": "1",
      "right": "4"
    }
  },
  {
    "label": "Whole list",
    "mode": "trace",
    "values": {
      "values": "10,20,30,40,50",
      "left": "0",
      "right": "5"
    }
  },
  {
    "label": "Empty segment",
    "mode": "trace",
    "values": {
      "values": "10,20,30,40,50",
      "left": "2",
      "right": "2"
    }
  },
  {
    "label": "Empty list",
    "mode": "trace",
    "values": {
      "values": "[]",
      "left": "0",
      "right": "0"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('values',t=>K.numbers(t,{limit:10,min:-99,max:99})),read('left',t=>K.integer(t,0,10)),read('right',t=>K.integer(t,0,10))];}
  window.ListReversalLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"reverse_links"};
  function boot(){K.mount({id:"list-reversal",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('values',t=>K.numbers(t,{limit:10,min:-99,max:99})),read('left',t=>K.integer(t,0,10)),read('right',t=>K.integer(t,0,10)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
