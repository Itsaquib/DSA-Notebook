/* Fast & slow pointers: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab,F=window.FinalLab;
  const codes={
  "trace": [
    "def cycle_entry(next_ids):",
    "    # Node 0 is the head when present; -1 is null. Unreachable nodes are ignored.",
    "    def advance(node):",
    "        return -1 if node == -1 else next_ids[node]",
    "    slow = fast = 0 if next_ids else -1",
    "    rounds = 0",
    "    while fast != -1 and advance(fast) != -1:",
    "        slow, fast = advance(slow), advance(advance(fast))",
    "        rounds += 1",
    "        if slow == fast:",
    "            entry = 0",
    "            while entry != slow:",
    "                entry, slow = advance(entry), advance(slow)",
    "            return {\"entry\": entry, \"rounds\": rounds}",
    "    return {\"entry\": None, \"rounds\": rounds}"
  ]
};
  function validate(a){K.validateNumbers(a,{limit:12,min:-1,max:11});if(a.some(v=>v>=a.length))throw new Error("Next links must name an existing node, or -1.");}

function record(mode,next){validate(next);const r=P.recorder(codes,mode),advance=v=>v===-1?-1:next[v];let slow=next.length?0:-1,fast=slow,rounds=0;
 const state=(entry=-1,finished=false)=>({view:F.linkView(next,next.map((_,i)=>i),Object.fromEntries(next.map((_,i)=>[i,finished?(i===entry?'done':''):(i===slow||i===fast||i===entry?'checking':'')])),0,'Actual next links · slow and fast are references'),lanes:[P.lane('slow / fast / entry',[slow===-1?null:slow,fast===-1?null:fast,entry===-1?null:entry])],metrics:{'Detection rounds':rounds}});
 r.emit('slow = fast = 0 if next_ids else -1','Both runners start at the head, if one exists.',state());while(fast!==-1&&advance(fast)!==-1){slow=advance(slow);fast=advance(advance(fast));rounds++;r.emit('slow, fast = advance(slow), advance(advance(fast))','Move one next link and two next links.',state());if(slow===fast){let entry=0;r.emit('entry = 0','A meeting proves a reachable cycle; reset one runner to the head.',state(entry));while(entry!==slow){entry=advance(entry);slow=advance(slow);r.emit('entry, slow = advance(entry), advance(slow)','Move equally; the next meeting is the cycle entry.',state(entry));}const result={entry,rounds};r.emit('return {"entry": entry, "rounds": rounds}','Return the first node of the reachable cycle.',{...state(entry,true),lanes:[P.lane('Cycle entry',[entry])],finished:true,result});return r.steps;}}
 const result={entry:null,rounds};r.emit('return {"entry": None, "rounds": rounds}','The fast runner reaches null: the reachable list is acyclic.',{...state(-1,true),lanes:[P.lane('Cycle entry',[null])],finished:true,result});return r.steps;
}
  const solutions=[
  {
    "fn": "happy",
    "title": "Happy Number",
    "difficulty": "Easy",
    "slug": "happy-number",
    "problem": "For a positive integer n, repeatedly replace it with the sum of squared decimal digits; return whether it reaches 1. Reject nonpositive input.",
    "brute": "Keep earlier states in a list and scan that list before each transition; a repeated state proves a loop.",
    "bruteCode": "def happy(n):\n    # Keep earlier states in a list and scan that list before each transition; a repeated state proves a loop.\n    if type(n) is not int or n < 1:\n        raise ValueError(\"n must be a positive integer\")\n    seen = []\n    while n != 1:\n        if n in seen:\n            return False\n        seen.append(n)\n        n = sum(int(char) ** 2 for char in str(n))\n    return True",
    "bruteCost": "For T visited states and at most D digits per state: O(T²+TD) time, O(T+D) auxiliary state/digit storage, boolean output.",
    "optimal": "Use a set for earlier states; check before adding, and stop at 1 or the first repeat.",
    "optimalCode": "def happy(n):\n    # Use a set for earlier states; check before adding, and stop at 1 or the first repeat.\n    if type(n) is not int or n < 1:\n        raise ValueError(\"n must be a positive integer\")\n    seen = set()\n    while n != 1:\n        if n in seen:\n            return False\n        seen.add(n)\n        n = sum(int(char) ** 2 for char in str(n))\n    return True",
    "optimalCost": "Expected O(TD+T) time, O(T+D) auxiliary storage, and one boolean output; hashing may degrade. The state sequence eventually repeats because digit-square sums enter a finite bounded region.",
    "hints": [
      "What does revisiting an identical state imply?",
      "Membership, rather than the order of prior states, is enough."
    ],
    "trace": [
      [
        "19",
        "82 → 68 → 100 → 1",
        "True"
      ],
      [
        "2",
        "Eventually revisits 4",
        "False"
      ]
    ],
    "edges": "n=1, a cycle, and a large starting integer. Decimal conversion/arithmetic cost depends on digit length.",
    "follow": "Floyd cycle detection can trade the stored-state set for repeated transitions and O(1) state slots."
  },
  {
    "fn": "has_cycle",
    "title": "Linked List Cycle",
    "difficulty": "Easy",
    "slug": "linked-list-cycle",
    "problem": "Decide whether following next references from head eventually repeats a node. Values may repeat without forming a cycle.",
    "brute": "Keep an identity set of every visited node.",
    "bruteCode": "class ListNode:\n    def __init__(self,val=0,next=None):\n        self.val,self.next = val,next\n\ndef has_cycle(head):\n    seen = set()\n    while head is not None:\n        if head in seen:\n            return True\n        seen.add(head)\n        head = head.next\n    return False",
    "bruteCost": "Expected O(n) time and O(n) identity-set storage for n reachable nodes.",
    "optimal": "A slow pointer moves once and a fast pointer twice. A cycle forces their relative positions to meet; a null fast pointer proves termination.",
    "optimalCode": "class ListNode:\n    def __init__(self,val=0,next=None):\n        self.val,self.next = val,next\n\ndef has_cycle(head):\n    slow = fast = head\n    while fast is not None and fast.next is not None:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False",
    "optimalCost": "O(n) time and O(1) node-reference state; links and values are preserved.",
    "hints": [
      "Keep an identity set of every visited node.",
      "A slow pointer moves once and a fast pointer twice. A cycle forces their relative positions to meet; a null fast pointer proves termination."
    ],
    "trace": [
      [
        "a→b→c→b",
        "After entering the loop, fast gains one loop position per tick",
        "Pointers eventually meet"
      ],
      [
        "a→b→None",
        "Fast reaches an absent link",
        "False"
      ]
    ],
    "edges": "Empty, singleton, self-loop, duplicate values and long tails. Compare identity with is.",
    "follow": "Floyd works for one-next-successor systems; an arbitrary branching graph needs a different cycle proof."
  },
  {
    "slug": "find-the-duplicate-number",
    "title": "Find the Duplicate Number",
    "difficulty": "Medium",
    "fn": "duplicate_number",
    "problem": "Input has n+1 values in1..n with exactly one repeated value, possibly repeated more than twice. Return that value without changing input.",
    "brute": "Check every pair of positions for equal values.",
    "bruteCode": "def duplicate_number(a):\n    for i in range(len(a)):\n        for j in range(i+1,len(a)):\n            if a[i]==a[j]:return a[i]",
    "bruteCost": "O(N²) time and O(1) auxiliary under the guaranteed-duplicate contract.",
    "optimal": "Treat index→value as a functional graph. Floyd’s cycle entry from index0 is the duplicate value.",
    "optimalCode": "def duplicate_number(a):\n    slow=fast=0\n    while True:\n        slow=a[slow];fast=a[a[fast]]\n        if slow==fast:break\n    entry=0\n    while entry!=slow:\n        entry=a[entry];slow=a[slow]\n    return entry",
    "optimalCost": "O(N) time and O(1) auxiliary; relies on the exact1..n/n+1 contract.",
    "hints": [
      "Every value is a valid next index.",
      "No value points back to index0, so the reachable cycle entrance reflects a duplicate."
    ],
    "trace": [
      [
        "1,3,4,2,2",
        "Functional path0→1→3→2→4→2",
        "Entry2"
      ],
      [
        "2,2,2",
        "Multiple repetitions of the one duplicate",
        "Return2"
      ]
    ],
    "edges": "Exactly one repeated value, values in1..n, and a preserved input array.",
    "follow": "Why does allowing several duplicate values change the stated guarantee?"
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
    "follow": "An intentional circular list has a known stopping rule. Why does while current is not None never finish on a nonempty ring?",
    "fn": "cycle_entry"
  },
  {
    "fn": "longest_cycle",
    "title": "Longest Cycle in a Graph",
    "difficulty": "Hard",
    "slug": "longest-cycle-in-a-graph",
    "problem": "Given one outgoing successor per vertex, or -1 for no outgoing edge, return the largest directed cycle length, or -1. The code also handles a self-loop.",
    "brute": "Start at every vertex, recording each local path index until a successor repeats or the path ends.",
    "bruteCode": "def longest_cycle(edges):\n    answer = -1\n    for start in range(len(edges)):\n        position,u = {},start\n        while u != -1 and u not in position:\n            position[u] = len(position)\n            u = edges[u]\n        if u in position:\n            answer = max(answer,len(position)-position[u])\n    return answer",
    "bruteCost": "O(n²) time and O(n) local-position storage.",
    "optimal": "Process each globally unseen vertex once. A repeated state forms a new cycle only if it belongs to the current local path, not an older completed traversal.",
    "optimalCode": "def longest_cycle(edges):\n    seen,answer = set(),-1\n    for start in range(len(edges)):\n        if start in seen:\n            continue\n        position,u = {},start\n        while u != -1 and u not in seen:\n            position[u] = len(position)\n            seen.add(u)\n            u = edges[u]\n        if u in position:\n            answer = max(answer,len(position)-position[u])\n    return answer",
    "optimalCost": "Expected O(n) time and O(n) global/local state; each vertex enters a local walk once.",
    "hints": [
      "Start at every vertex, recording each local path index until a successor repeats or the path ends.",
      "Process each globally unseen vertex once. A repeated state forms a new cycle only if it belongs to the current local path, not an older completed traversal."
    ],
    "trace": [
      [
        "[3,3,4,2,3]",
        "Path0→3→2→4 returns to3",
        "Cycle length3"
      ],
      [
        "An older seen tail is reached",
        "It is not in this new position map",
        "Do not invent a new cycle"
      ]
    ],
    "edges": "No successor, disconnected cycles, tails into old components, self-loop extension. Successors are -1 or valid indices.",
    "follow": "With multiple outgoing edges, one linear successor walk cannot replace DFS active-state tracking."
  }
];
  const practice=[
  [
    "Happy Number",
    "Easy",
    "happy-number",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Linked List Cycle",
    "Easy",
    "linked-list-cycle",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Middle of the Linked List",
    "Easy",
    "middle-of-the-linked-list",
    "State which middle is returned for even lengths"
  ],
  [
    "Palindrome Linked List",
    "Easy",
    "palindrome-linked-list",
    "Find the middle, reverse a half and discuss restoration"
  ],
  [
    "Find the Duplicate Number",
    "Medium",
    "find-the-duplicate-number",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Linked List Cycle II",
    "Medium",
    "linked-list-cycle-ii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Reorder List",
    "Medium",
    "reorder-list",
    "Split, reverse, then weave actual nodes"
  ],
  [
    "Circular Array Loop",
    "Medium",
    "circular-array-loop",
    "Add consistent-direction and nontrivial-cycle constraints"
  ],
  [
    "Delete the Middle Node of a Linked List",
    "Medium",
    "delete-the-middle-node-of-a-linked-list",
    "Keep the predecessor of the selected middle"
  ],
  [
    "Longest Cycle in a Graph",
    "Hard",
    "longest-cycle-in-a-graph",
    "Worked above; explain its state or safe-choice proof"
  ]
];
  const quiz=[
  {
    "question": "Is the first meeting always the entry?",
    "options": [
      "No",
      "Yes",
      "Only for distinct values"
    ],
    "correct": 0,
    "why": "Reset and equal-speed walking are needed in general."
  },
  {
    "question": "What does a self-loop return?",
    "options": [
      "None",
      "Its own node ID",
      "The next allocated node"
    ],
    "correct": 1,
    "why": "The head is also the cycle entry."
  },
  {
    "question": "Why check fast.next?",
    "options": [
      "Slow must move twice",
      "To sort the list",
      "The second move must be valid"
    ],
    "correct": 2,
    "why": "A null chain must terminate safely."
  },
  {
    "question": "Does an unreachable cycle count?",
    "options": [
      "No",
      "Always",
      "Only if short"
    ],
    "correct": 0,
    "why": "The search follows successors from this head only."
  },
  {
    "question": "What is runner auxiliary memory?",
    "options": [
      "O(N)",
      "O(1)",
      "O(log N)"
    ],
    "correct": 1,
    "why": "The input graph and teaching snapshots are separate storage."
  }
];
  const modes={
  "trace": {
    "label": "Cycle detection and entry",
    "fields": [
      "next"
    ]
  }
};
  const samples=[
  {
    "label": "Cycle after a prefix",
    "mode": "trace",
    "values": {
      "next": "1,2,3,1"
    }
  },
  {
    "label": "Acyclic chain",
    "mode": "trace",
    "values": {
      "next": "1,2,-1"
    }
  },
  {
    "label": "Self loop",
    "mode": "trace",
    "values": {
      "next": "0"
    }
  },
  {
    "label": "Unreachable cycle",
    "mode": "trace",
    "values": {
      "next": "-1,1"
    }
  },
  {
    "label": "Empty list",
    "mode": "trace",
    "values": {
      "next": "[]"
    }
  }
];
  function parse(values){const read=(name,parse)=>parse(values[name]);return [read('next',t=>K.numbers(t,{limit:12,min:-1,max:11}))];}
  window.FastSlowLesson={codes,record,validate,parse,solutions,practice,quiz,modes,samples,fn:"cycle_entry"};
  function boot(){K.mount({id:"fast-slow",codes,modes,samples,solutions,practice,quiz,onRender:F.render,build(mode,values,read){return record(mode,read('next',t=>K.numbers(t,{limit:12,min:-1,max:11})));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
