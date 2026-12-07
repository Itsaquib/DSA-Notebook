(() => {
 'use strict';const K=window.DSALesson,L=window.GraphLab;
 function record(mode,n,edges){if(!['kahn','dfs'].includes(mode))throw new Error('Choose Kahn or DFS.');const g=L.prepare(n,edges,true),emitted=[],frames=[],queue=[],color=Array(n).fill(0),parent=Array(n).fill(null),indegree=Array(n).fill(0);let scans=0,peak=0,cycle=null,order=null,current=null,changed=null,head=0;
 const r=L.recorder(mode,codes,g,'Directed dependencies · u → v means u must precede v');
 function emit(line,caption,finished=false){const result={order,emitted,remaining:mode==='kahn'?indegree:null,cycle,scans,peak};r.emit(line,caption,{...result,metadata:color.map((c,i)=>mode==='kahn'?`remaining in=${indegree[i]}`:['unseen','active','finished'][c]),states:L.colors(color,current,changed),finished,result:finished?result:undefined,variables:`method=${mode}; current=${K.py(current)}`,metrics:{'Dependency edges scanned during traversal':scans,[mode==='kahn'?'Peak ready queue':'Peak active DFS frames']:peak},lanes:[{label:mode==='kahn'?'Ready FIFO queue · every remaining indegree is zero':'Explicit DFS frames · newest at right',values:mode==='kahn'?queue.slice(head):frames.map(([u,k])=>`${u} / next ${k}`)},{label:mode==='kahn'?'Emitted prefix · may be incomplete on a cycle':'Finished postorder · reverse only if cycle-free',values:emitted},{label:mode==='kahn'?'Remaining indegrees · positive residual does not identify cycle membership':'DFS state · an active-edge conflict rejects the ordering',values:mode==='kahn'?indegree:color.map(c=>['unseen','active','finished'][c])},{label:'Final topological order · None rejects cyclic input',values:order??['None']},{label:'DFS cycle witness (Kahn reports failure by count)',values:cycle??['None']}]});}
 if(mode==='kahn'){for(const row of g.adj)for(const v of row)indegree[v]++;for(let u=0;u<n;u++)if(indegree[u]===0)queue.push(u);peak=queue.length;emit('emitted, scans, peak = [], 0, len(queue)','Count indegrees from deduplicated edges and queue all initially ready vertices.');while(head<queue.length){const u=queue[head++];current=u;color[u]=2;emitted.push(u);emit('emitted.append(u)','Remove a ready vertex; all its prerequisites have already been emitted.');for(const v of g.adj[u]){scans++;indegree[v]--;changed=v;emit('indegree[v] -= 1','Remove this dependency entry from the remaining graph.');if(indegree[v]===0){queue.push(v);peak=Math.max(peak,queue.length-head);emit('peak = max(peak, len(queue))','This vertex just became ready; append it once.');}changed=null;}}order=emitted.length===n?[...emitted]:null;}
 else{emit('scans, peak, cycle = 0, 0, None','DFS will emit finished vertices and reject any edge back to an active ancestor.');for(let root=0;root<n;root++){if(color[root])continue;color[root]=1;frames.push([root,0]);peak=Math.max(peak,frames.length);current=root;emit('peak = max(peak, len(frames))  # start root','Start another directed component.');while(frames.length&&cycle===null){const[u,k]=frames.at(-1);current=u;if(k===g.adj[u].length){color[u]=2;emitted.push(u);frames.pop();emit('frames.pop()','Finish after every explored descendant; save postorder.');continue;}const v=g.adj[u][k];frames.at(-1)[1]++;scans++;emit('scans += 1',`Inspect dependency ${u} → ${v}.`);if(color[v]===0){parent[v]=u;color[v]=1;frames.push([v,0]);peak=Math.max(peak,frames.length);changed=v;emit('peak = max(peak, len(frames))  # descend','Descend into a prerequisite successor.');changed=null;}else if(color[v]===1){cycle=L.closeCycle(u,v,parent);emit('cycle.append(v)','An active ancestor closes a cycle; reverse postorder cannot repair it.');}}if(cycle!==null)break;}order=cycle===null?[...emitted].reverse():null;}
 current=null;emit('"cycle": '+(mode==='kahn'?'None':'cycle')+', "scans": scans, "peak": peak}',order===null?'Reject: no complete topological order exists. Kahn residual vertices may include descendants of a cycle.':'Every directed edge points forward in this complete order.',true);return r.steps;
 }

 const codes={
  "kahn": [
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
    "def topological(n, edges):",
    "    adj = make_graph(n, edges, True)",
    "    indegree = [0]*n",
    "    for row in adj:",
    "        for v in row:",
    "            indegree[v] += 1",
    "    queue = deque(u for u in range(n) if indegree[u] == 0)",
    "    emitted, scans, peak = [], 0, len(queue)",
    "    while queue:",
    "        u = queue.popleft()",
    "        emitted.append(u)",
    "        for v in adj[u]:",
    "            scans += 1",
    "            indegree[v] -= 1",
    "            if indegree[v] == 0:",
    "                queue.append(v)",
    "                peak = max(peak, len(queue))",
    "    order = emitted if len(emitted) == n else None",
    "    return {\"order\": order, \"emitted\": emitted, \"remaining\": indegree,",
    "            \"cycle\": None, \"scans\": scans, \"peak\": peak}"
  ],
  "dfs": [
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
    "def topological(n, edges):",
    "    adj = make_graph(n, edges, True)",
    "    color, parent, emitted = [0]*n, [None]*n, []",
    "    scans, peak, cycle = 0, 0, None",
    "    for root in range(n):",
    "        if color[root]:",
    "            continue",
    "        color[root] = 1",
    "        frames = [[root,0]]",
    "        peak = max(peak, len(frames))  # start root",
    "        while frames and cycle is None:",
    "            u,index = frames[-1]",
    "            if index == len(adj[u]):",
    "                color[u] = 2",
    "                emitted.append(u)",
    "                frames.pop()",
    "                continue",
    "            v = adj[u][index]",
    "            frames[-1][1] += 1",
    "            scans += 1",
    "            if color[v] == 0:",
    "                parent[v] = u",
    "                color[v] = 1",
    "                frames.append([v,0])",
    "                peak = max(peak, len(frames))  # descend",
    "            elif color[v] == 1:",
    "                cycle, current = [u], u",
    "                while current != v:",
    "                    current = parent[current]",
    "                    cycle.append(current)",
    "                cycle.reverse()",
    "                cycle.append(v)",
    "        if cycle is not None:",
    "            break",
    "    order = list(reversed(emitted)) if cycle is None else None",
    "    return {\"order\": order, \"emitted\": emitted, \"remaining\": None,",
    "            \"cycle\": cycle, \"scans\": scans, \"peak\": peak}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "fn": "alien_sorted",
    "title": "Verifying an Alien Dictionary",
    "difficulty": "Easy",
    "slug": "verifying-an-alien-dictionary",
    "problem": "Given words and a permutation of lowercase letters defining an alphabet, decide whether the supplied words are lexicographically sorted.",
    "brute": "Convert every word to a list of alphabet positions, sort all words by those keys, then compare with the supplied order.",
    "bruteCode": "def alien_sorted(words, order):\n    return sorted(words,key=lambda word:[order.index(c) for c in word]) == words",
    "bruteCost": "O(AS+W log(W+1)·L) upper-bound time for alphabet A, total text S, W words and max length L; O(S+W) keys/sort storage.",
    "optimal": "Compare only adjacent words at their first unequal character. If all shared characters match, the longer word cannot precede its own prefix.",
    "optimalCode": "def alien_sorted(words, order):\n    rank = {char:i for i,char in enumerate(order)}\n    for left,right in zip(words,words[1:]):\n        for a,b in zip(left,right):\n            if a != b:\n                if rank[a] > rank[b]:\n                    return False\n                break\n        else:\n            if len(left) > len(right):\n                return False\n    return True",
    "optimalCost": "Expected O(A+S) time and O(A) rank storage; no graph is needed because the complete alphabet order is supplied.",
    "hints": [
      "Convert every word to a list of alphabet positions, sort all words by those keys, then compare with the supplied order.",
      "Compare only adjacent words at their first unequal character. If all shared characters match, the longer word cannot precede its own prefix."
    ],
    "trace": [
      [
        "words hello,leetcode; alphabet h before l",
        "First unequal letters decide the pair",
        "Sorted"
      ],
      [
        "apple before app",
        "Shared letters all match, but longer precedes prefix",
        "False"
      ]
    ],
    "edges": "Empty words/list, duplicate words, prefix reversal; every character must appear exactly once in the alphabet permutation.",
    "follow": "When the alphabet is unknown, infer precedence constraints and topologically sort them; verifying and inferring are different tasks."
  },
  {
    "fn": "judge",
    "title": "Find the Town Judge",
    "difficulty": "Easy",
    "slug": "find-the-town-judge",
    "problem": "People are1..n. The judge trusts nobody and is trusted by every other person. Return that person or -1; repeated trust requests are ignored.",
    "brute": "Try each candidate and scan trust pairs to verify every required relation.",
    "bruteCode": "def judge(n, trust):\n    links = set(map(tuple,trust))\n    for person in range(1,n+1):\n        if not any(a == person for a,b in links) and all((other,person) in links for other in range(1,n+1) if other != person):\n            return person\n    return -1",
    "bruteCost": "Expected O(n(E+n)) upper-bound time and O(E) deduplicated storage.",
    "optimal": "Count incoming and outgoing incidences once, then find indegree n-1 and outdegree0.",
    "optimalCode": "def judge(n, trust):\n    incoming,outgoing = [0]*(n+1),[0]*(n+1)\n    for a,b in set(map(tuple,trust)):\n        outgoing[a] += 1\n        incoming[b] += 1\n    for person in range(1,n+1):\n        if incoming[person] == n-1 and outgoing[person] == 0:\n            return person\n    return -1",
    "optimalCost": "Expected O(n+E) time, O(n+E) arrays/dedup storage; input remains unchanged.",
    "hints": [
      "Try each candidate and scan trust pairs to verify every required relation.",
      "Count incoming and outgoing incidences once, then find indegree n-1 and outdegree0."
    ],
    "trace": [
      [
        "n3, [[1,3],[2,3]]",
        "3 has indegree2, outdegree0",
        "Return3"
      ],
      [
        "n1 with no trust edges",
        "Zero required incoming/outgoing relations",
        "Return1"
      ]
    ],
    "edges": "One person, no candidate, duplicate requests. Official pairs have distinct endpoints; this is a degree task, not a full topological-order test.",
    "follow": "A unique sink need not imply a whole directed graph is acyclic."
  },
  {
    "fn": "course_order",
    "title": "Course Schedule II",
    "difficulty": "Medium",
    "slug": "course-schedule-ii",
    "problem": "Return any order of n courses satisfying [course,prerequisite] pairs, or [] when impossible. Duplicate pairs are ignored.",
    "brute": "Try course permutations and accept the first whose position map respects every prerequisite.",
    "bruteCode": "from itertools import permutations\n\ndef course_order(n, prerequisites):\n    for order in permutations(range(n)):\n        position = {u:i for i,u in enumerate(order)}\n        if all(position[pre] < position[course] for course,pre in prerequisites):\n            return list(order)\n    return []",
    "bruteCost": "O(n!·(n+E)) upper-bound time and O(n+E) live state/input verification, plus O(n) order output.",
    "optimal": "Count indegrees of prerequisite→course edges and repeatedly emit a ready course. Return the list only when its length is n.",
    "optimalCode": "from collections import deque\n\ndef course_order(n, prerequisites):\n    adj,indegree = [set() for _ in range(n)],[0]*n\n    for course,pre in prerequisites:\n        if course not in adj[pre]:\n            adj[pre].add(course)\n            indegree[course] += 1\n    queue = deque(u for u in range(n) if indegree[u] == 0)\n    answer = []\n    while queue:\n        u = queue.popleft()\n        answer.append(u)\n        for v in adj[u]:\n            indegree[v] -= 1\n            if indegree[v] == 0:\n                queue.append(v)\n    return answer if len(answer) == n else []",
    "optimalCost": "Expected O(V+E) time and O(V+E) graph/state plus O(V) returned order. Multiple orders are valid; set iteration is not a lexical guarantee.",
    "hints": [
      "Try course permutations and accept the first whose position map respects every prerequisite.",
      "Count indegrees of prerequisite→course edges and repeatedly emit a ready course. Return the list only when its length is n."
    ],
    "trace": [
      [
        "n4, [[1,0],[2,0],[3,1],[3,2]]",
        "0 unlocks1 and2; both unlock3",
        "[0,1,2,3] is one valid order"
      ],
      [
        "Two-way prerequisite",
        "No complete ready sequence",
        "[]"
      ]
    ],
    "edges": "No prerequisites, isolated courses, duplicate pairs, self-dependency and disconnected cycle.",
    "follow": "A heap of ready vertices can choose the lexicographically smallest order, adding logarithmic queue costs."
  },
  {
    "fn": "safe_states",
    "title": "Find Eventual Safe States",
    "difficulty": "Medium",
    "slug": "find-eventual-safe-states",
    "problem": "Return vertex IDs in ascending order whose every directed path eventually terminates. A vertex that can reach a cycle is unsafe.",
    "brute": "For each start, run a fresh explicit DFS to detect any cycle reachable from that vertex.",
    "bruteCode": "def safe_states(graph):\n    def safe(start):\n        active,done,frames = {start},set(),[[start,0]]\n        while frames:\n            u,index = frames[-1]\n            if index == len(graph[u]):\n                active.remove(u)\n                done.add(u)\n                frames.pop()\n                continue\n            v = graph[u][index]\n            frames[-1][1] += 1\n            if v in active:\n                return False\n            if v not in done:\n                active.add(v)\n                frames.append([v,0])\n        return True\n    return [u for u in range(len(graph)) if safe(u)]",
    "bruteCost": "O(V(V+E)) time and O(V) per-start active/done/frame state, plus O(V) output.",
    "optimal": "Reverse edges and peel original terminal vertices by remaining outdegree. A predecessor becomes safe only after all of its successors have been proved safe.",
    "optimalCode": "from collections import deque\n\ndef safe_states(graph):\n    n = len(graph)\n    reverse = [[] for _ in range(n)]\n    remaining = [len(row) for row in graph]\n    for u,row in enumerate(graph):\n        for v in row:\n            reverse[v].append(u)\n    queue = deque(u for u in range(n) if remaining[u] == 0)\n    safe = [False]*n\n    while queue:\n        u = queue.popleft()\n        safe[u] = True\n        for previous in reverse[u]:\n            remaining[previous] -= 1\n            if remaining[previous] == 0:\n                queue.append(previous)\n    return [u for u in range(n) if safe[u]]",
    "optimalCost": "O(V+E) time and O(V+E) reverse/state storage plus O(V) output. The final vertex-index pass supplies sorted output without sorting.",
    "hints": [
      "For each start, run a fresh explicit DFS to detect any cycle reachable from that vertex.",
      "Reverse edges and peel original terminal vertices by remaining outdegree. A predecessor becomes safe only after all of its successors have been proved safe."
    ],
    "trace": [
      [
        "[[1],[2],[1],[]]",
        "1 and2 form a cycle;0 can reach it",
        "Only3 is safe"
      ],
      [
        "A vertex points only to proven safe vertices",
        "Its remaining outdegree reaches0",
        "It becomes safe too"
      ]
    ],
    "edges": "Terminal vertices, self-loops, disconnected regions, paths leading into a cycle and duplicate adjacency entries.",
    "follow": "Kahn’s cyclic residual can include acyclic vertices attached to a cycle; removal direction matters."
  },
  {
    "fn": "grouped_order",
    "title": "Sort Items by Groups Respecting Dependencies",
    "difficulty": "Hard",
    "slug": "sort-items-by-groups-respecting-dependencies",
    "problem": "Return an item ordering where all prerequisites come first and each assigned group is contiguous. group[i]=-1 means ungrouped; return[] when impossible and preserve inputs.",
    "brute": "Try all item permutations, checking dependency positions and each assigned group’s contiguous block.",
    "bruteCode": "from itertools import permutations\n\ndef grouped_order(n, m, group, before):\n    for order in permutations(range(n)):\n        pos = {item:i for i,item in enumerate(order)}\n        if any(pos[pre] >= pos[item] for item in range(n) for pre in before[item]):\n            continue\n        valid = True\n        for g in range(m):\n            locations = [pos[item] for item in range(n) if group[item] == g]\n            if locations and max(locations)-min(locations)+1 != len(locations):\n                valid = False\n                break\n        if valid:\n            return list(order)\n    return []",
    "bruteCost": "O(n!·(n+m n+E)) upper-bound time, O(n) permutation/position state plus returned order; for small-input reasoning only.",
    "optimal": "Give each ungrouped item its own group. Topologically order both item edges and deduplicated intergroup edges, then emit each group’s bucket in item-topological order.",
    "optimalCode": "from collections import deque\n\ndef grouped_order(n, m, group, before):\n    groups = list(group)\n    for i in range(n):\n        if groups[i] == -1:\n            groups[i] = m\n            m += 1\n    item_edges,group_edges = [set() for _ in range(n)],[set() for _ in range(m)]\n    for item in range(n):\n        for pre in before[item]:\n            item_edges[pre].add(item)\n            if groups[pre] != groups[item]:\n                group_edges[groups[pre]].add(groups[item])\n    def topo(adj):\n        indegree = [0]*len(adj)\n        for row in adj:\n            for v in row:\n                indegree[v] += 1\n        queue = deque(u for u in range(len(adj)) if indegree[u] == 0)\n        answer = []\n        while queue:\n            u = queue.popleft()\n            answer.append(u)\n            for v in adj[u]:\n                indegree[v] -= 1\n                if indegree[v] == 0:\n                    queue.append(v)\n        return answer if len(answer) == len(adj) else None\n    items,ordered_groups = topo(item_edges),topo(group_edges)\n    if items is None or ordered_groups is None:\n        return []\n    buckets = [[] for _ in range(m)]\n    for item in items:\n        buckets[groups[item]].append(item)\n    return [item for g in ordered_groups for item in buckets[g]]",
    "optimalCost": "Expected O(n+m+E) time and O(n+m+E) graphs/buckets/state plus O(n) output. Each ungrouped item adds one group; group input is copied.",
    "hints": [
      "Try all item permutations, checking dependency positions and each assigned group’s contiguous block.",
      "Give each ungrouped item its own group. Topologically order both item edges and deduplicated intergroup edges, then emit each group’s bucket in item-topological order."
    ],
    "trace": [
      [
        "groups[A,A,B,B], dependencies0→1 and1→2",
        "Item order respects local edges; group edge A→B",
        "[0,1,2,3] is valid"
      ],
      [
        "A→B and B→A group constraints",
        "Contiguous group blocks cannot satisfy both",
        "[] even if some item DAG is acyclic"
      ]
    ],
    "edges": "Empty/unused groups, ungrouped items, duplicate prerequisites, item cycle, or group cycle without an item cycle.",
    "follow": "A valid item topological ordering alone does not guarantee contiguous groups."
  }
];
  const practice=[
  [
    "Verifying an Alien Dictionary",
    "Easy",
    "verifying-an-alien-dictionary",
    "Explain the contract and invariant first"
  ],
  [
    "Find the Town Judge",
    "Easy",
    "find-the-town-judge",
    "Explain the contract and invariant first"
  ],
  [
    "Find Center of Star Graph",
    "Easy",
    "find-center-of-star-graph",
    "Use the supplied structure promise"
  ],
  [
    "Course Schedule II",
    "Medium",
    "course-schedule-ii",
    "Explain the contract and invariant first"
  ],
  [
    "Find Eventual Safe States",
    "Medium",
    "find-eventual-safe-states",
    "Explain the contract and invariant first"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Count processed prerequisites"
  ],
  [
    "Minimum Height Trees",
    "Medium",
    "minimum-height-trees",
    "Leaf peeling is a different invariant"
  ],
  [
    "All Ancestors of a Node in a Directed Acyclic Graph",
    "Medium",
    "all-ancestors-of-a-node-in-a-directed-acyclic-graph",
    "Propagate summaries in DAG order"
  ],
  [
    "Sort Items by Groups Respecting Dependencies",
    "Hard",
    "sort-items-by-groups-respecting-dependencies",
    "Explain the contract and invariant first"
  ],
  [
    "Build a Matrix With Conditions",
    "Hard",
    "build-a-matrix-with-conditions",
    "Two independent topological orders"
  ]
];
  const quiz=[
  {
    "question": "What must every directed edge u→v satisfy?",
    "options": [
      "v appears before u",
      "u has a smaller numeric ID",
      "u appears before v"
    ],
    "correct": 2,
    "why": "The edge represents prerequisite-before-dependent order."
  },
  {
    "question": "When does Kahn enqueue a neighbor?",
    "options": [
      "Only if its ID is smallest",
      "When remaining indegree becomes0",
      "After every incoming removal"
    ],
    "correct": 1,
    "why": "Zero means all remaining prerequisite entries have disappeared."
  },
  {
    "question": "Kahn emits fewer than n vertices. What follows?",
    "options": [
      "No complete topological order exists",
      "The prefix is a valid full answer",
      "Only omitted isolated vertices matter"
    ],
    "correct": 0,
    "why": "A directed cycle prevents a complete removal sequence."
  },
  {
    "question": "Are all Kahn residual vertices necessarily on a cycle?",
    "options": [
      "Yes",
      "Only on an empty graph",
      "No; downstream vertices may also be blocked"
    ],
    "correct": 2,
    "why": "A dependent of a cycle may never become ready even if it is not cyclic itself."
  },
  {
    "question": "Which DFS sequence is reversed?",
    "options": [
      "Sorted vertex IDs",
      "Finish postorder after cycle rejection",
      "Discovery preorder in every graph"
    ],
    "correct": 1,
    "why": "Each edge then points forward in the accepted result."
  }
];
  const modes={
  "kahn": {
    "label": "Kahn · FIFO ready queue",
    "fields": [
      "n",
      "edges"
    ]
  },
  "dfs": {
    "label": "DFS · reverse finish order",
    "fields": [
      "n",
      "edges"
    ]
  }
};
  const samples=[
  {
    "label": "Multiple valid orders",
    "mode": "kahn",
    "values": {
      "n": "5",
      "edges": "[[0,2],[1,2],[2,3]]"
    }
  },
  {
    "label": "DFS reverse finish",
    "mode": "dfs",
    "values": {
      "n": "6",
      "edges": "[[5,2],[5,0],[4,0],[4,1],[2,3],[3,1]]"
    }
  },
  {
    "label": "Cycle and blocked descendant",
    "mode": "kahn",
    "values": {
      "n": "5",
      "edges": "[[0,1],[2,3],[3,2],[3,4]]"
    }
  }
];
  const parseEdges=L.parseEdges,validate=(n,edges)=>L.validate(n,edges,false);
  window.TopologicalLesson={codes,record,parseEdges,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"topological-sort",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=parseEdges(t);validate(n,a);return a;});return record(mode,n,edges);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
