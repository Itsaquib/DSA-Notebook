(() => {
 'use strict';const K=window.DSALesson,L=window.GraphLab;
 function record(mode,n,edges){if(!['undirected','directed'].includes(mode))throw new Error('Choose graph direction.');const directed=mode==='directed',g=L.prepare(n,edges,directed),color=Array(n).fill(0),parent=Array(n).fill(null),roots=[],frames=[];let scans=0,peak=0,cycle=null,current=null,changed=null;
 const r=L.recorder(mode,codes,g,'DFS cycle search · active ancestors differ from finished vertices');
 function emit(line,caption,finished=false){const result={cycle,color,parent,roots,scans,peak};r.emit(line,caption,{...result,metadata:color.map(c=>['unseen','active','finished'][c]),states:L.colors(color,current,changed).map((s,i)=>cycle?.includes(i)?'changing':s),finished,result:finished?result:undefined,variables:`direction=${mode}; current=${K.py(current)}`,metrics:{'Adjacency entries scanned':scans,'Peak explicit DFS frames':peak},lanes:[{label:'Active frames · vertex / next neighbor',values:frames.map(([u,k])=>`${u} / next ${k}`)},{label:'DFS state · unseen / active / finished',values:color.map(c=>['unseen','active','finished'][c])},{label:'Parents · only undirected tree-parent edges are skipped',values:parent.map(K.py)},{label:'Closed cycle witness · None means no cycle found',values:cycle??['None']}]});}
 emit('scans, peak, cycle = 0, 0, None','Search every component; stopping after one root could miss a later cycle.');
 for(let root=0;root<n;root++){if(color[root])continue;roots.push(root);color[root]=1;frames.push([root,0]);peak=Math.max(peak,frames.length);current=root;changed=root;emit('peak = max(peak, len(frames))  # new root','Start another component.');changed=null;
 while(frames.length&&cycle===null){const[u,k]=frames.at(-1);current=u;if(k===g.adj[u].length){color[u]=2;frames.pop();emit('frames.pop()','Finish this vertex; an edge to it is not a directed back edge.');continue;}const v=g.adj[u][k];frames.at(-1)[1]++;scans++;emit('scans += 1',`Inspect edge ${u} → ${v}.`);if(!directed&&v===parent[u]){emit('continue  # skip only the undirected tree-parent edge','This is the reverse copy of the same undirected tree edge, not a new cycle.');continue;}if(color[v]===0){parent[v]=u;color[v]=1;frames.push([v,0]);peak=Math.max(peak,frames.length);current=v;changed=v;emit('peak = max(peak, len(frames))  # child frame','Discover an unseen vertex and remember its parent.');changed=null;}else if(color[v]===1){cycle=L.closeCycle(u,v,parent);emit('cycle.append(v)  # close the witness','An active ancestor plus this edge closes an actual cycle.');}}
 if(cycle!==null)break;}
 current=null;emit('"roots": roots, "scans": scans, "peak": peak}',cycle?'Stop with a closed witness; other vertices may remain unexplored.':'All components finished without a cycle.',true);return r.steps;
 }

 const codes={
  "undirected": [
    "def make_graph(n, edges, directed=False):",
    "    # Simple graph: duplicate requests collapse; neighbor input order stays visible.",
    "    adj = [[] for _ in range(n)]",
    "    for u,v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    return adj",
    "",
    "def find_cycle(n, edges, directed=False):",
    "    adj = make_graph(n, edges, directed)",
    "    color, parent, roots = [0]*n, [None]*n, []",
    "    scans, peak, cycle = 0, 0, None",
    "    for root in range(n):",
    "        if color[root] != 0:",
    "            continue",
    "        roots.append(root)",
    "        color[root] = 1",
    "        frames = [[root,0]]",
    "        peak = max(peak, len(frames))  # new root",
    "        while frames and cycle is None:",
    "            u,index = frames[-1]",
    "            if index == len(adj[u]):",
    "                color[u] = 2",
    "                frames.pop()",
    "                continue",
    "            v = adj[u][index]",
    "            frames[-1][1] += 1",
    "            scans += 1",
    "            if not directed and v == parent[u]:",
    "                continue  # skip only the undirected tree-parent edge",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                color[v] = 1",
    "                frames.append([v,0])",
    "                peak = max(peak, len(frames))  # child frame",
    "            elif color[v] == 1:",
    "                cycle, current = [u], u",
    "                while current != v:",
    "                    current = parent[current]",
    "                    cycle.append(current)",
    "                cycle.reverse()",
    "                cycle.append(v)  # close the witness",
    "        if cycle is not None:",
    "            break",
    "    return {\"cycle\": cycle, \"color\": color, \"parent\": parent,",
    "            \"roots\": roots, \"scans\": scans, \"peak\": peak}"
  ],
  "directed": [
    "def make_graph(n, edges, directed=False):",
    "    # Simple graph: duplicate requests collapse; neighbor input order stays visible.",
    "    adj = [[] for _ in range(n)]",
    "    for u,v in edges:",
    "        if v not in adj[u]:",
    "            adj[u].append(v)",
    "            if not directed and u != v:",
    "                adj[v].append(u)",
    "    return adj",
    "",
    "def find_cycle(n, edges, directed=True):",
    "    adj = make_graph(n, edges, directed)",
    "    color, parent, roots = [0]*n, [None]*n, []",
    "    scans, peak, cycle = 0, 0, None",
    "    for root in range(n):",
    "        if color[root] != 0:",
    "            continue",
    "        roots.append(root)",
    "        color[root] = 1",
    "        frames = [[root,0]]",
    "        peak = max(peak, len(frames))  # new root",
    "        while frames and cycle is None:",
    "            u,index = frames[-1]",
    "            if index == len(adj[u]):",
    "                color[u] = 2",
    "                frames.pop()",
    "                continue",
    "            v = adj[u][index]",
    "            frames[-1][1] += 1",
    "            scans += 1",
    "            if not directed and v == parent[u]:",
    "                continue  # skip only the undirected tree-parent edge",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                color[v] = 1",
    "                frames.append([v,0])",
    "                peak = max(peak, len(frames))  # child frame",
    "            elif color[v] == 1:",
    "                cycle, current = [u], u",
    "                while current != v:",
    "                    current = parent[current]",
    "                    cycle.append(current)",
    "                cycle.reverse()",
    "                cycle.append(v)  # close the witness",
    "        if cycle is not None:",
    "            break",
    "    return {\"cycle\": cycle, \"color\": color, \"parent\": parent,",
    "            \"roots\": roots, \"scans\": scans, \"peak\": peak}"
  ]
};
  // LESSON_DATA
  const solutions=[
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
    "fn": "happy",
    "title": "Happy Number",
    "difficulty": "Easy",
    "slug": "happy-number",
    "problem": "For a positive integer, repeatedly replace it by the sum of its squared decimal digits. Return whether it reaches1.",
    "brute": "Remember transformed integer states and stop when a state repeats.",
    "bruteCode": "def happy(n):\n    seen = set()\n    while n != 1 and n not in seen:\n        seen.add(n)\n        n = sum(int(char)**2 for char in str(n))\n    return n == 1",
    "bruteCost": "O(TD) digit work for T visited states and at most D decimal digits per transform, plus expected set operations; O(T) stored integers.",
    "optimal": "The transform defines one successor per integer, so use Floyd’s two-speed cycle detection and check whether the meeting state is1.",
    "optimalCode": "def happy(n):\n    def advance(value):\n        return sum(int(char)**2 for char in str(value))\n    slow,fast = advance(n),advance(advance(n))\n    while slow != fast:\n        slow = advance(slow)\n        fast = advance(advance(fast))\n    return slow == 1",
    "optimalCost": "O(TD) digit work and O(1) live integer states, with O(D) digit-conversion temporary text. Integer bit size is not assumed free generally.",
    "hints": [
      "Remember transformed integer states and stop when a state repeats.",
      "The transform defines one successor per integer, so use Floyd’s two-speed cycle detection and check whether the meeting state is1."
    ],
    "trace": [
      [
        "19→82→68→100→1",
        "1 maps to itself",
        "True"
      ],
      [
        "2 enters4→16→37→58→89→145→42→20→4",
        "Repeated non1 cycle",
        "False"
      ]
    ],
    "edges": "Positive integer contract, initial1, trajectories with long prefixes;0 is not a happy positive input.",
    "follow": "Explain why a repeated deterministic state locks future behavior into the same loop."
  },
  {
    "fn": "can_finish",
    "title": "Course Schedule",
    "difficulty": "Medium",
    "slug": "course-schedule",
    "problem": "For n courses and prerequisite pairs [course, prerequisite], decide whether all courses can finish. Duplicate pairs add no new requirement.",
    "brute": "Run a fresh directed path search from each course to see whether it can return to its starting vertex.",
    "bruteCode": "def can_finish(n, prerequisites):\n    adj = [[] for _ in range(n)]\n    for course,pre in prerequisites:\n        adj[pre].append(course)\n    for start in range(n):\n        seen,stack = set(),list(adj[start])\n        while stack:\n            u = stack.pop()\n            if u == start:\n                return False\n            if u not in seen:\n                seen.add(u)\n                stack.extend(adj[u])\n    return True",
    "bruteCost": "O(V(V+E)) time and O(V+E) graph/pending storage.",
    "optimal": "Kahn removes indegree0 courses. Every vertex is removed exactly when all prerequisite edges are satisfied; an incomplete count proves a directed cycle.",
    "optimalCode": "from collections import deque\n\ndef can_finish(n, prerequisites):\n    adj,indegree = [set() for _ in range(n)],[0]*n\n    for course,pre in prerequisites:\n        if course not in adj[pre]:\n            adj[pre].add(course)\n            indegree[course] += 1\n    queue = deque(u for u in range(n) if indegree[u] == 0)\n    count = 0\n    while queue:\n        u = queue.popleft()\n        count += 1\n        for v in adj[u]:\n            indegree[v] -= 1\n            if indegree[v] == 0:\n                queue.append(v)\n    return count == n",
    "optimalCost": "Expected O(V+E) time with set deduplication, O(V+E) graph/state storage. Sets need not determine a unique course order.",
    "hints": [
      "Run a fresh directed path search from each course to see whether it can return to its starting vertex.",
      "Kahn removes indegree0 courses. Every vertex is removed exactly when all prerequisite edges are satisfied; an incomplete count proves a directed cycle."
    ],
    "trace": [
      [
        "n2, [[1,0]]",
        "0 has no prerequisites and unlocks1",
        "True"
      ],
      [
        "Add [0,1]",
        "Neither vertex is ready",
        "False"
      ]
    ],
    "edges": "No prerequisites, duplicate pairs, self prerequisite and disconnected cyclic component.",
    "follow": "The residual can include descendants of a cycle; DFS back-edge parents provide an actual witness."
  },
  {
    "fn": "redundant",
    "title": "Redundant Connection",
    "difficulty": "Medium",
    "slug": "redundant-connection",
    "problem": "A connected undirected tree on labels1..n gains one extra edge. Return the last edge in input order that closes a cycle.",
    "brute": "Before adding an edge, search the currently built graph for an existing endpoint path.",
    "bruteCode": "def redundant(edges):\n    n = len(edges)\n    adj,answer = [[] for _ in range(n+1)],None\n    for u,v in edges:\n        seen,stack = {u},[u]\n        while stack:\n            for w in adj[stack.pop()]:\n                if w not in seen:\n                    seen.add(w)\n                    stack.append(w)\n        if v in seen:\n            answer = [u,v]\n        else:\n            adj[u].append(v)\n            adj[v].append(u)\n    return answer",
    "bruteCost": "O(E(V+E)) worst-case time, O(V+E) graph/visited storage.",
    "optimal": "Union-Find keeps connectivity components. An edge whose endpoints already share a representative closes a cycle; union all other endpoints by size.",
    "optimalCode": "def redundant(edges):\n    parent,size = list(range(len(edges)+1)),[1]*(len(edges)+1)\n    def find(u):\n        while parent[u] != u:\n            parent[u] = parent[parent[u]]\n            u = parent[u]\n        return u\n    answer = None\n    for u,v in edges:\n        a,b = find(u),find(v)\n        if a == b:\n            answer = [u,v]\n        else:\n            if size[a] < size[b]:\n                a,b = b,a\n            parent[b] = a\n            size[a] += size[b]\n    return answer",
    "optimalCost": "O(V+E α(V)) amortized time with path compression/union by size, O(V) storage; α grows extremely slowly. Union-Find is a later-topic preview.",
    "hints": [
      "Before adding an edge, search the currently built graph for an existing endpoint path.",
      "Union-Find keeps connectivity components. An edge whose endpoints already share a representative closes a cycle; union all other endpoints by size."
    ],
    "trace": [
      [
        "[1,2],[1,3]",
        "Join distinct components",
        "No cycle yet"
      ],
      [
        "[2,3]",
        "Endpoints already connected through1",
        "Return[2,3]"
      ]
    ],
    "edges": "Labels fit1..len(edges) under the official tree-plus-one-edge contract. Input remains unchanged.",
    "follow": "Connectivity alone does not detect cycles in a directed graph; edge orientation needs a directed proof."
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
    "Linked List Cycle",
    "Easy",
    "linked-list-cycle",
    "Explain the contract and invariant first"
  ],
  [
    "Happy Number",
    "Easy",
    "happy-number",
    "Explain the contract and invariant first"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Reachability is not cycle detection"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Explain the contract and invariant first"
  ],
  [
    "Redundant Connection",
    "Medium",
    "redundant-connection",
    "Explain the contract and invariant first"
  ],
  [
    "Course Schedule II",
    "Medium",
    "course-schedule-ii",
    "Order only if cycle-free"
  ],
  [
    "Is Graph Bipartite?",
    "Medium",
    "is-graph-bipartite",
    "Odd cycles versus all cycles"
  ],
  [
    "Find Eventual Safe States",
    "Medium",
    "find-eventual-safe-states",
    "Reachability to a cycle"
  ],
  [
    "Longest Cycle in a Graph",
    "Hard",
    "longest-cycle-in-a-graph",
    "Explain the contract and invariant first"
  ],
  [
    "Critical Connections in a Network",
    "Hard",
    "critical-connections-in-a-network",
    "Alternate routes and bridges"
  ]
];
  const quiz=[
  {
    "question": "Which directed edge proves a DFS cycle?",
    "options": [
      "Every edge to a visited vertex",
      "Every edge to a finished vertex",
      "An edge to an active ancestor"
    ],
    "correct": 2,
    "why": "Active vertices lie on the current parent chain."
  },
  {
    "question": "Why skip an undirected tree-parent neighbor?",
    "options": [
      "Undirected graphs cannot cycle",
      "It is the reverse copy of the same edge",
      "All parent edges are irrelevant in every graph"
    ],
    "correct": 1,
    "why": "One tree edge is stored in both adjacency rows."
  },
  {
    "question": "Is directed0→1→0 a cycle?",
    "options": [
      "Yes",
      "No, skip the parent edge",
      "Only if another vertex exists"
    ],
    "correct": 0,
    "why": "Directed reverse edges are separate constraints; the undirected parent skip does not apply."
  },
  {
    "question": "What does [u,u] witness?",
    "options": [
      "An empty graph",
      "A shortest path of zero edges",
      "A self-loop"
    ],
    "correct": 2,
    "why": "The closing pair is a real one-edge loop."
  },
  {
    "question": "What must change for undirected parallel edges?",
    "options": [
      "Use only one starting root",
      "Track parent edge identity",
      "Ignore every repeated endpoint"
    ],
    "correct": 1,
    "why": "A second edge to the parent can close a multigraph cycle."
  }
];
  const modes={
  "undirected": {
    "label": "Undirected simple graph",
    "fields": [
      "n",
      "edges"
    ]
  },
  "directed": {
    "label": "Directed graph",
    "fields": [
      "n",
      "edges"
    ]
  }
};
  const samples=[
  {
    "label": "Active-ancestor cycle",
    "mode": "directed",
    "values": {
      "n": "4",
      "edges": "[[0,1],[1,2],[2,0]]"
    }
  },
  {
    "label": "Finished-edge DAG",
    "mode": "directed",
    "values": {
      "n": "3",
      "edges": "[[0,1],[0,2],[2,1]]"
    }
  },
  {
    "label": "Tree parent is not a cycle",
    "mode": "undirected",
    "values": {
      "n": "4",
      "edges": "[[0,1],[1,2],[2,3]]"
    }
  }
];
  const parseEdges=L.parseEdges,validate=(n,edges)=>L.validate(n,edges,false);
  window.CycleLesson={codes,record,parseEdges,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"cycle-detection",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=parseEdges(t);validate(n,a);return a;});return record(mode,n,edges);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
