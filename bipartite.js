(() => {
 'use strict';const K=window.DSALesson,L=window.GraphLab;
 function record(mode,n,edges){if(!['bfs','stack'].includes(mode))throw new Error('Choose FIFO or stack coloring.');const g=L.prepare(n,edges,false),colors=Array(n).fill(null),parent=Array(n).fill(null),order=[],frontier=[],processed=new Set();let scans=0,peak=0,odd_cycle=null,current=null,changed=null,groups=null,head=0;
 const r=L.recorder(mode,codes,g,'Undirected constraints · G0/G1 are group labels, separate from highlight colors');
 function emit(line,caption,finished=false){const result={bipartite:odd_cycle===null,colors,parent,groups,odd_cycle,order,scans,peak};r.emit(line,caption,{...result,metadata:colors.map(c=>c===null?'unassigned':'group '+c),states:colors.map((_,i)=>odd_cycle?.includes(i)?'changing':i===changed?'changing':i===current?'checking':processed.has(i)?'done':''),finished,result:finished?result:undefined,variables:`worklist=${mode}; current=${K.py(current)}`,metrics:{'Adjacency entries checked':scans,'Peak pending worklist':peak},lanes:[{label:mode==='bfs'?'FIFO pending vertices · front at left':'Stack pending vertices · top at right',values:mode==='bfs'?frontier.slice(head):frontier},{label:'Group labels · None means not assigned',values:colors.map(K.py)},{label:'Final groups · None means no valid complete partition',values:groups?groups.map(K.py):['None']},{label:'Closed odd-cycle witness · None if no conflict',values:odd_cycle??['None']}]});}
 emit('scans, peak, odd_cycle = 0, 0, None','Start every disconnected component; any same-group edge disproves bipartiteness.');for(let root=0;root<n;root++){if(colors[root]!==null)continue;colors[root]=0;frontier.length=0;head=0;frontier.push(root);peak=Math.max(peak,1);changed=root;emit('peak = max(peak, len(frontier))  # root item','Choose group0 for this component root; swapping its groups would also work.');changed=null;
 while((mode==='bfs'?head<frontier.length:frontier.length)&&odd_cycle===null){const u=mode==='bfs'?frontier[head++]:frontier.pop();current=u;order.push(u);emit('order.append(u)','Process a pending vertex and require every neighbor to have the opposite label.');for(const v of g.adj[u]){scans++;emit('scans += 1',`Check edge ${u} — ${v}.`);if(colors[v]===null){colors[v]=1-colors[u];parent[v]=u;frontier.push(v);peak=Math.max(peak,mode==='bfs'?frontier.length-head:frontier.length);changed=v;emit('peak = max(peak, len(frontier))  # discovered item','Assign before enqueueing; this vertex cannot be added twice.');changed=null;}else if(colors[v]===colors[u]){const left=[];for(let x=u;x!==null;x=parent[x])left.push(x);const positions=new Map(left.map((x,i)=>[x,i])),right=[];let at=v;while(!positions.has(at)){right.push(at);at=parent[at];}odd_cycle=left.slice(0,positions.get(at)+1).concat(right.reverse(),u);emit('odd_cycle = left[:positions[current]+1] + right[::-1] + [u]','The two parent routes and this same-group edge close an odd cycle.');break;}}processed.add(u);}if(odd_cycle!==null)break;}
 groups=odd_cycle===null?[0,1].map(c=>colors.flatMap((x,i)=>x===c?[i]:[])):null;current=null;emit('"scans": scans, "peak": peak}',odd_cycle?'Reject the partition with an actual odd closed witness; some vertices may be unassigned.':'All components admit opposite labels across every edge.',true);return r.steps;
 }

 const codes={
  "bfs": [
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
    "from collections import deque",
    "",
    "def bipartite(n, edges, use_stack=False):",
    "    adj = make_graph(n, edges, False)",
    "    colors, parent, order = [None]*n, [None]*n, []",
    "    scans, peak, odd_cycle = 0, 0, None",
    "    for root in range(n):",
    "        if colors[root] is not None:",
    "            continue",
    "        colors[root] = 0",
    "        frontier = deque([root])",
    "        peak = max(peak, len(frontier))  # root item",
    "        while frontier and odd_cycle is None:",
    "            u = frontier.pop() if use_stack else frontier.popleft()",
    "            order.append(u)",
    "            for v in adj[u]:",
    "                scans += 1",
    "                if colors[v] is None:",
    "                    colors[v] = 1-colors[u]",
    "                    parent[v] = u",
    "                    frontier.append(v)",
    "                    peak = max(peak, len(frontier))  # discovered item",
    "                elif colors[v] == colors[u]:",
    "                    left, current = [], u",
    "                    while current is not None:",
    "                        left.append(current)",
    "                        current = parent[current]",
    "                    positions = {vertex:i for i,vertex in enumerate(left)}",
    "                    right, current = [], v",
    "                    while current not in positions:",
    "                        right.append(current)",
    "                        current = parent[current]",
    "                    odd_cycle = left[:positions[current]+1] + right[::-1] + [u]",
    "                    break",
    "        if odd_cycle is not None:",
    "            break",
    "    groups = [[u for u in range(n) if colors[u] == c] for c in [0,1]] if odd_cycle is None else None",
    "    return {\"bipartite\": odd_cycle is None, \"colors\": colors, \"parent\": parent,",
    "            \"groups\": groups, \"odd_cycle\": odd_cycle, \"order\": order,",
    "            \"scans\": scans, \"peak\": peak}"
  ],
  "stack": [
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
    "from collections import deque",
    "",
    "def bipartite(n, edges, use_stack=True):",
    "    adj = make_graph(n, edges, False)",
    "    colors, parent, order = [None]*n, [None]*n, []",
    "    scans, peak, odd_cycle = 0, 0, None",
    "    for root in range(n):",
    "        if colors[root] is not None:",
    "            continue",
    "        colors[root] = 0",
    "        frontier = deque([root])",
    "        peak = max(peak, len(frontier))  # root item",
    "        while frontier and odd_cycle is None:",
    "            u = frontier.pop() if use_stack else frontier.popleft()",
    "            order.append(u)",
    "            for v in adj[u]:",
    "                scans += 1",
    "                if colors[v] is None:",
    "                    colors[v] = 1-colors[u]",
    "                    parent[v] = u",
    "                    frontier.append(v)",
    "                    peak = max(peak, len(frontier))  # discovered item",
    "                elif colors[v] == colors[u]:",
    "                    left, current = [], u",
    "                    while current is not None:",
    "                        left.append(current)",
    "                        current = parent[current]",
    "                    positions = {vertex:i for i,vertex in enumerate(left)}",
    "                    right, current = [], v",
    "                    while current not in positions:",
    "                        right.append(current)",
    "                        current = parent[current]",
    "                    odd_cycle = left[:positions[current]+1] + right[::-1] + [u]",
    "                    break",
    "        if odd_cycle is not None:",
    "            break",
    "    groups = [[u for u in range(n) if colors[u] == c] for c in [0,1]] if odd_cycle is None else None",
    "    return {\"bipartite\": odd_cycle is None, \"colors\": colors, \"parent\": parent,",
    "            \"groups\": groups, \"odd_cycle\": odd_cycle, \"order\": order,",
    "            \"scans\": scans, \"peak\": peak}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "fn": "star_center",
    "title": "Find Center of Star Graph",
    "difficulty": "Easy",
    "slug": "find-center-of-star-graph",
    "problem": "For a valid undirected star on at least three vertices, return its common center label.",
    "brute": "Count all incidences and choose the largest degree.",
    "bruteCode": "def star_center(edges):\n    degree = {}\n    for u,v in edges:\n        degree[u] = degree.get(u,0)+1\n        degree[v] = degree.get(v,0)+1\n    return max(degree, key=degree.get)",
    "bruteCost": "O(E) expected time and O(V) dictionary storage.",
    "optimal": "The center is the endpoint shared by any two star edges; inspect just the first two.",
    "optimalCode": "def star_center(edges):\n    a,b = edges[0]\n    return a if a in edges[1] else b",
    "optimalCost": "O(1) time and O(1) state under the valid-star precondition.",
    "hints": [
      "Count all incidences and choose the largest degree.",
      "The center is the endpoint shared by any two star edges; inspect just the first two."
    ],
    "trace": [
      [
        "[[1,2],[2,3],[4,2]]",
        "2 is shared by first two edges",
        "center 2"
      ],
      [
        "Only first two edges inspected",
        "Star promise supplies the proof",
        "No full validation"
      ]
    ],
    "edges": "Edge orientation may vary. At least two edges and a valid star are preconditions; this shortcut does not validate arbitrary graphs.",
    "follow": "If validity is unknown, count/check all vertices and edges before claiming a star."
  },
  {
    "fn": "valid_path",
    "title": "Find if Path Exists in Graph",
    "difficulty": "Easy",
    "slug": "find-if-path-exists-in-graph",
    "problem": "For vertices 0..n-1 and undirected edges, decide whether source can reach destination. Isolated vertices and self-loops are allowed.",
    "brute": "Repeatedly scan every edge until the reachable set stops growing.",
    "bruteCode": "def valid_path(n, edges, source, destination):\n    reached = {source}\n    while True:\n        old = len(reached)\n        for u,v in edges:\n            if u in reached or v in reached:\n                reached.update((u,v))\n        if len(reached) == old:\n            return destination in reached",
    "bruteCost": "O(V(E+1)) expected upper-bound time and O(V) reached storage.",
    "optimal": "Build adjacency lists and visit each reachable vertex once with an explicit stack; traversal discipline follows in later lessons.",
    "optimalCode": "def valid_path(n, edges, source, destination):\n    adj = [[] for _ in range(n)]\n    for u,v in edges:\n        adj[u].append(v)\n        adj[v].append(u)\n    seen, stack = {source}, [source]\n    while stack:\n        u = stack.pop()\n        if u == destination:\n            return True\n        for v in adj[u]:\n            if v not in seen:\n                seen.add(v)\n                stack.append(v)\n    return False",
    "optimalCost": "O(V+E) expected time, O(V+E) adjacency storage and O(V) seen/stack. Mark when pushing.",
    "hints": [
      "Repeatedly scan every edge until the reachable set stops growing.",
      "Build adjacency lists and visit each reachable vertex once with an explicit stack; traversal discipline follows in later lessons."
    ],
    "trace": [
      [
        "n=4, edges [[0,1],[1,2]], source0,target2",
        "Adjacency follows 0→1→2",
        "True"
      ],
      [
        "target3 has an allocated empty row",
        "No link reaches 3",
        "False"
      ]
    ],
    "edges": "Source equals destination, disconnected vertices, loops, repeated edges; valid vertex IDs required.",
    "follow": "Reachability alone does not imply bipartiteness: a triangle is connected but has an odd cycle."
  },
  {
    "fn": "is_bipartite",
    "title": "Is Graph Bipartite?",
    "difficulty": "Medium",
    "slug": "is-graph-bipartite",
    "problem": "Given a symmetric undirected adjacency list, decide whether every edge can join opposite vertex groups. Isolated vertices are allowed.",
    "brute": "Try every binary group assignment and test every adjacency constraint.",
    "bruteCode": "def is_bipartite(graph):\n    n = len(graph)\n    for mask in range(1 << n):\n        if all(((mask >> u)&1) != ((mask >> v)&1) for u in range(n) for v in graph[u]):\n            return True\n    return False",
    "bruteCost": "O(2^V·(V+E)) upper-bound time under fixed-size mask operations; O(V) bits of assignment state.",
    "optimal": "Color every unseen component with an explicit stack; reject any edge whose endpoints already have the same color.",
    "optimalCode": "def is_bipartite(graph):\n    colors = [None]*len(graph)\n    for root in range(len(graph)):\n        if colors[root] is not None:\n            continue\n        colors[root],stack = 0,[root]\n        while stack:\n            u = stack.pop()\n            for v in graph[u]:\n                if colors[v] is None:\n                    colors[v] = 1-colors[u]\n                    stack.append(v)\n                elif colors[v] == colors[u]:\n                    return False\n    return True",
    "optimalCost": "O(V+E) time, O(V) labels/worklist; input adjacency storage is separate.",
    "hints": [
      "Try every binary group assignment and test every adjacency constraint.",
      "Color every unseen component with an explicit stack; reject any edge whose endpoints already have the same color."
    ],
    "trace": [
      [
        "Four-cycle0-1-2-3-0",
        "Groups[0,2] and[1,3] satisfy every edge",
        "True"
      ],
      [
        "Add0-2",
        "Both endpoints require the same color on an edge",
        "False"
      ]
    ],
    "edges": "Empty graph, isolated vertices, disconnected odd cycle; a self-loop is an explicit False extension.",
    "follow": "Partition labels are not unique; swapping the two groups of one component preserves validity."
  },
  {
    "fn": "possible_bipartition",
    "title": "Possible Bipartition",
    "difficulty": "Medium",
    "slug": "possible-bipartition",
    "problem": "People1..n have undirected dislike pairs. Decide whether two groups can place every disliked pair apart.",
    "brute": "Enumerate assignments of people to two groups and check every dislike.",
    "bruteCode": "def possible_bipartition(n, dislikes):\n    return any(all(((mask >> (u-1))&1) != ((mask >> (v-1))&1) for u,v in dislikes)\n               for mask in range(1 << n))",
    "bruteCost": "O(2^n·(n+E)) upper-bound time with O(n) mask bits; exponential baseline.",
    "optimal": "Build an undirected constraint graph and use FIFO coloring in every component. Mark a person when enqueuing to prevent duplicate pending work.",
    "optimalCode": "from collections import deque\n\ndef possible_bipartition(n, dislikes):\n    adj = [[] for _ in range(n)]\n    for u,v in dislikes:\n        adj[u-1].append(v-1)\n        adj[v-1].append(u-1)\n    colors = [None]*n\n    for root in range(n):\n        if colors[root] is not None:\n            continue\n        colors[root],queue = 0,deque([root])\n        while queue:\n            u = queue.popleft()\n            for v in adj[u]:\n                if colors[v] is None:\n                    colors[v] = 1-colors[u]\n                    queue.append(v)\n                elif colors[v] == colors[u]:\n                    return False\n    return True",
    "optimalCost": "O(n+E) time and O(n+E) graph/state storage; one-based input is converted once.",
    "hints": [
      "Enumerate assignments of people to two groups and check every dislike.",
      "Build an undirected constraint graph and use FIFO coloring in every component. Mark a person when enqueuing to prevent duplicate pending work."
    ],
    "trace": [
      [
        "n4, dislikes1-2,1-3,2-4",
        "Assign1/4 together,2/3 opposite",
        "True"
      ],
      [
        "n3, triangle dislikes",
        "Opposite requirements return to the starting person inconsistently",
        "False"
      ]
    ],
    "edges": "No dislikes, repeated pairs, disconnected components, self-dislike impossible; inputs preserved.",
    "follow": "The constraints are undirected even if pairs are written in an order; do not invent one-way dislike semantics."
  },
  {
    "fn": "maximum_groups",
    "title": "Divide Nodes Into the Maximum Number of Groups",
    "difficulty": "Hard",
    "slug": "divide-nodes-into-the-maximum-number-of-groups",
    "problem": "For undirected nodes1..n, maximize nonempty groups numbered1..m so every edge joins groups whose numbers differ by exactly1. Return-1 if impossible.",
    "brute": "Enumerate group labels1..n for every vertex, requiring consecutive nonempty labels and every edge difference1.",
    "bruteCode": "from itertools import product\n\ndef maximum_groups(n, edges):\n    answer = -1\n    for labels in product(range(1,n+1),repeat=n):\n        used = set(labels)\n        if used != set(range(1,len(used)+1)):\n            continue\n        if all(abs(labels[u-1]-labels[v-1]) == 1 for u,v in edges):\n            answer = max(answer,len(used))\n    return answer if n else 0",
    "bruteCost": "O(n^n·(n+E)) time and O(n) assignment/check state; small-input baseline only.",
    "optimal": "First prove every component bipartite. For each component, BFS from every possible root and take the largest number of distance layers; add those maxima across components.",
    "optimalCode": "from collections import deque\n\ndef maximum_groups(n, edges):\n    adj = [[] for _ in range(n)]\n    for u,v in edges:\n        adj[u-1].append(v-1)\n        adj[v-1].append(u-1)\n    colors,answer = [None]*n,0\n    for root in range(n):\n        if colors[root] is not None:\n            continue\n        colors[root],component,queue = 0,[],deque([root])\n        while queue:\n            u = queue.popleft()\n            component.append(u)\n            for v in adj[u]:\n                if colors[v] is None:\n                    colors[v] = 1-colors[u]\n                    queue.append(v)\n                elif colors[v] == colors[u]:\n                    return -1\n        best = 0\n        for start in component:\n            dist,queue = {start:0},deque([start])\n            while queue:\n                u = queue.popleft()\n                for v in adj[u]:\n                    if v not in dist:\n                        dist[v] = dist[u]+1\n                        queue.append(v)\n            best = max(best,max(dist.values())+1)\n        answer += best\n    return answer",
    "optimalCost": "Expected O(V(V+E)) upper-bound time, O(V+E) graph/state. In a bipartite graph each edge joins adjacent BFS levels; maximizing eccentricity finds diameter+1 layers, which is also an upper bound on any valid labeling span.",
    "hints": [
      "Enumerate group labels1..n for every vertex, requiring consecutive nonempty labels and every edge difference1.",
      "First prove every component bipartite. For each component, BFS from every possible root and take the largest number of distance layers; add those maxima across components."
    ],
    "trace": [
      [
        "A four-vertex path",
        "BFS from an endpoint yields four layers",
        "4 groups"
      ],
      [
        "Two disconnected edges",
        "Each contributes two layers; concatenate group ranges",
        "4 groups total"
      ]
    ],
    "edges": "Isolated vertex contributes1, disconnected components, even cycles and odd-cycle rejection. Empty extension returns0.",
    "follow": "One arbitrary BFS root may underestimate maximum layers; two sweeps are not generally sufficient for arbitrary cyclic graphs."
  }
];
  const practice=[
  [
    "Find Center of Star Graph",
    "Easy",
    "find-center-of-star-graph",
    "Explain the contract and invariant first"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Explain the contract and invariant first"
  ],
  [
    "Find the Town Judge",
    "Easy",
    "find-the-town-judge",
    "Degree constraints differ from coloring"
  ],
  [
    "Is Graph Bipartite?",
    "Medium",
    "is-graph-bipartite",
    "Explain the contract and invariant first"
  ],
  [
    "Possible Bipartition",
    "Medium",
    "possible-bipartition",
    "Explain the contract and invariant first"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Directed cycles differ from odd undirected cycles"
  ],
  [
    "Satisfiability of Equality Equations",
    "Medium",
    "satisfiability-of-equality-equations",
    "Contract equality classes before inequalities"
  ],
  [
    "Count Unreachable Pairs of Nodes in an Undirected Graph",
    "Medium",
    "count-unreachable-pairs-of-nodes-in-an-undirected-graph",
    "Component inventories"
  ],
  [
    "Divide Nodes Into the Maximum Number of Groups",
    "Hard",
    "divide-nodes-into-the-maximum-number-of-groups",
    "Explain the contract and invariant first"
  ],
  [
    "Maximum Students Taking Exam",
    "Hard",
    "maximum-students-taking-exam",
    "Conflict structure and constrained selection"
  ]
];
  const quiz=[
  {
    "question": "What must each edge do in a bipartite partition?",
    "options": [
      "Join equal groups",
      "Always point from smaller ID to larger",
      "Join opposite groups"
    ],
    "correct": 2,
    "why": "The definition is about crossing groups, not vertex IDs."
  },
  {
    "question": "Does an even vertex count prove bipartiteness?",
    "options": [
      "Only when the graph is connected",
      "No",
      "Yes"
    ],
    "correct": 1,
    "why": "A triangle plus an isolated vertex has an even count but is not bipartite."
  },
  {
    "question": "Which cycle obstructs two groups?",
    "options": [
      "An odd cycle",
      "Every even cycle",
      "No cycle can obstruct it"
    ],
    "correct": 0,
    "why": "Alternating two labels around an odd cycle creates a conflict."
  },
  {
    "question": "Can a self-loop be bipartite?",
    "options": [
      "Yes, put its vertex in both groups",
      "Only in stack mode",
      "No"
    ],
    "correct": 2,
    "why": "One vertex cannot belong to opposite groups from itself."
  },
  {
    "question": "Must successful group labels be unique?",
    "options": [
      "Only the empty graph has choices",
      "No; a component can swap0 and1",
      "Yes"
    ],
    "correct": 1,
    "why": "Only relative differences across edges matter."
  }
];
  const modes={
  "bfs": {
    "label": "Two-color · FIFO queue",
    "fields": [
      "n",
      "edges"
    ]
  },
  "stack": {
    "label": "Two-color · LIFO worklist",
    "fields": [
      "n",
      "edges"
    ]
  }
};
  const samples=[
  {
    "label": "Even cycle and separate edge",
    "mode": "bfs",
    "values": {
      "n": "6",
      "edges": "[[0,1],[1,2],[2,3],[3,0],[4,5]]"
    }
  },
  {
    "label": "Odd-cycle witness",
    "mode": "stack",
    "values": {
      "n": "3",
      "edges": "[[0,1],[1,2],[2,0]]"
    }
  },
  {
    "label": "Self-loop conflict",
    "mode": "bfs",
    "values": {
      "n": "3",
      "edges": "[[1,1]]"
    }
  }
];
  const parseEdges=L.parseEdges,validate=(n,edges)=>L.validate(n,edges,false);
  window.BipartiteLesson={codes,record,parseEdges,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"bipartite",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=parseEdges(t);validate(n,a);return a;});return record(mode,n,edges);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
