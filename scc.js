/* Strongly connected components: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "two-pass": [
    "def kosaraju(n, edges):",
    "    # Contract: valid directed endpoint pairs; duplicates collapse in input order.",
    "    adj, reverse = [dict() for _ in range(n)], [dict() for _ in range(n)]",
    "    for u, v in edges:",
    "        adj[u][v] = None",
    "        reverse[v][u] = None",
    "    adj, reverse = [list(row) for row in adj], [list(row) for row in reverse]",
    "    seen, finish = [False] * n, []",
    "    for root in range(n):",
    "        if seen[root]:",
    "            continue",
    "        seen[root] = True",
    "        stack = [[root, 0]]",
    "        while stack:",
    "            u, index = stack[-1]",
    "            if index < len(adj[u]):",
    "                v = adj[u][index]",
    "                stack[-1][1] += 1",
    "                if not seen[v]:",
    "                    seen[v] = True",
    "                    stack.append([v, 0])",
    "            else:",
    "                finish.append(u)",
    "                stack.pop()",
    "    component, groups = [None] * n, []",
    "    for root in reversed(finish):",
    "        if component[root] is not None:",
    "            continue",
    "        cid = len(groups)",
    "        group, stack = [], [root]",
    "        component[root] = cid",
    "        while stack:",
    "            u = stack.pop()",
    "            group.append(u)",
    "            for v in reverse[u]:",
    "                if component[v] is None:",
    "                    component[v] = cid",
    "                    stack.append(v)",
    "        groups.append(group)",
    "    condensed = dict.fromkeys((component[u], component[v]) for u in range(n) for v in adj[u]",
    "                        if component[u] != component[v])",
    "    return {\"component\": component, \"groups\": groups, \"finish\": finish,",
    "            \"condensation\": [list(e) for e in condensed]}"
  ]
};
  function record(mode,n,edges){A.edges(n,edges,false);const adj=Array.from({length:n},()=>[]),reverse=Array.from({length:n},()=>[]);for(const[u,v]of edges)if(!adj[u].includes(v)){adj[u].push(v);reverse[v].push(u);}const g={n,directed:true,weighted:false,edges:adj.flatMap((row,u)=>row.map(v=>[u,v]))},t=A.trace(codes,mode,g,'Kosaraju first pass'),seen=Array(n).fill(false),finish=[],component=Array(n).fill(null),groups=[],stack=[];let second=false;
    const emit=(line,caption,u=null,v=null,extra={})=>{if(second)g.edges=reverse.flatMap((row,x)=>row.map(y=>[x,y]));t.emit(line,caption,{seen,finish,component,groups,stack,metadata:component.map((c,i)=>second?c===null?'unassigned':'SCC '+c:seen[i]?'discovered':'unseen'),states:seen.map((s,i)=>i===v?'changing':i===u?'checking':second?component[i]!==null?'done':'':finish.includes(i)?'done':''),lanes:[A.lane('Finish list · append on return',finish),A.lane(second?'Transpose stack':'Resumable DFS frames · vertex,next-index',stack),A.lane('Component ID · metadata, not a highlight',component)],viewTitle:second?'Kosaraju second pass · transpose arrows':'Kosaraju first pass · original arrows',variables:second?'Graph shown: transpose · all original arrows reversed':'Graph shown: original directed graph',...extra});};
    emit('seen, finish = [False] * n, []','First pass: record actual DFS finish order over the full directed forest.');
    for(let root=0;root<n;root++){if(seen[root])continue;seen[root]=true;stack.push([root,0]);emit('stack = [[root, 0]]','Push a new DFS root.',root);while(stack.length){const frame=stack.at(-1),[u,index]=frame;if(index<adj[u].length){const v=adj[u][index];frame[1]++;if(!seen[v]){seen[v]=true;stack.push([v,0]);emit('stack.append([v, 0])','Discover a neighbor while preserving the suspended parent frame.',u,v);}}else{finish.push(u);emit('finish.append(u)','All neighbors processed: append this vertex to finish order.',u);stack.pop();}}}
    second=true;emit('component, groups = [None] * n, []','Reverse every arrow; process roots in decreasing finish order.');
    for(const root of finish.slice().reverse()){if(component[root]!==null)continue;const cid=groups.length,group=[];stack.push(root);component[root]=cid;emit('component[root] = cid',`Start strongly connected component ${cid}.`,root,root);while(stack.length){const u=stack.pop();group.push(u);emit('group.append(u)','Collect this transpose-reachable unassigned vertex.',u);for(const v of reverse[u])if(component[v]===null){component[v]=cid;stack.push(v);emit('stack.append(v)','Assign on push so a vertex enters this component only once.',u,v);}}groups.push(group);emit('groups.append(group)','This maximal mutually reachable group is complete.');}
    const condensation=[...new Set(adj.flatMap((row,u)=>row.filter(v=>component[u]!==component[v]).map(v=>component[u]+','+component[v])))].map(s=>s.split(',').map(Number)),result={component,groups,finish,condensation};emit('return {"component": component, "groups": groups, "finish": finish,','Contract each group to one vertex: the condensation graph is a DAG.',null,null,{finished:true,result,lanes:[A.lane('SCC groups',groups),A.lane('Component ID',component),A.lane('Condensation edges',condensation)]});return t.steps;
  }
  const solutions=[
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
    "follow": "For a shortest unweighted path use a FIFO queue and parent links, not an arbitrary stack."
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
    "optimal": "Find SCCs: a component with multiple vertices contains a directed cycle, and a singleton is cyclic only with a self-loop. Reversing prerequisite pairs consistently preserves whether a cycle exists.",
    "optimalCode": "def kosaraju(n, edges):\n    # Contract: valid directed endpoint pairs; duplicates collapse in input order.\n    adj, reverse = [dict() for _ in range(n)], [dict() for _ in range(n)]\n    for u, v in edges:\n        adj[u][v] = None\n        reverse[v][u] = None\n    adj, reverse = [list(row) for row in adj], [list(row) for row in reverse]\n    seen, finish = [False] * n, []\n    for root in range(n):\n        if seen[root]:\n            continue\n        seen[root] = True\n        stack = [[root, 0]]\n        while stack:\n            u, index = stack[-1]\n            if index < len(adj[u]):\n                v = adj[u][index]\n                stack[-1][1] += 1\n                if not seen[v]:\n                    seen[v] = True\n                    stack.append([v, 0])\n            else:\n                finish.append(u)\n                stack.pop()\n    component, groups = [None] * n, []\n    for root in reversed(finish):\n        if component[root] is not None:\n            continue\n        cid = len(groups)\n        group, stack = [], [root]\n        component[root] = cid\n        while stack:\n            u = stack.pop()\n            group.append(u)\n            for v in reverse[u]:\n                if component[v] is None:\n                    component[v] = cid\n                    stack.append(v)\n        groups.append(group)\n    condensed = dict.fromkeys((component[u], component[v]) for u in range(n) for v in adj[u]\n                        if component[u] != component[v])\n    return {\"component\": component, \"groups\": groups, \"finish\": finish,\n            \"condensation\": [list(e) for e in condensed]}\n\ndef can_finish(n, prerequisites):\n    answer = kosaraju(n, prerequisites)\n    return all(len(g) == 1 for g in answer[\"groups\"]) and all(u != v for u, v in prerequisites)",
    "optimalCost": "O(V+E) time and O(V+E) peak live storage including the transpose and returned SCC data; scalar final output.",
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
    "fn": "longest_cycle",
    "title": "Longest Cycle in a Graph",
    "difficulty": "Hard",
    "slug": "longest-cycle-in-a-graph",
    "problem": "Given one outgoing successor per vertex, or -1 for no outgoing edge, return the largest directed cycle length, or -1. The code also handles a self-loop.",
    "brute": "Start at every vertex, recording each local path index until a successor repeats or the path ends.",
    "bruteCode": "def longest_cycle(edges):\n    answer = -1\n    for start in range(len(edges)):\n        position,u = {},start\n        while u != -1 and u not in position:\n            position[u] = len(position)\n            u = edges[u]\n        if u in position:\n            answer = max(answer,len(position)-position[u])\n    return answer",
    "bruteCost": "O(n²) time and O(n) local-position storage.",
    "optimal": "In a functional graph each vertex has at most one outgoing edge. Every SCC with more than one vertex is exactly a directed cycle; a singleton counts only with a self-loop.",
    "optimalCode": "def kosaraju(n, edges):\n    # Contract: valid directed endpoint pairs; duplicates collapse in input order.\n    adj, reverse = [dict() for _ in range(n)], [dict() for _ in range(n)]\n    for u, v in edges:\n        adj[u][v] = None\n        reverse[v][u] = None\n    adj, reverse = [list(row) for row in adj], [list(row) for row in reverse]\n    seen, finish = [False] * n, []\n    for root in range(n):\n        if seen[root]:\n            continue\n        seen[root] = True\n        stack = [[root, 0]]\n        while stack:\n            u, index = stack[-1]\n            if index < len(adj[u]):\n                v = adj[u][index]\n                stack[-1][1] += 1\n                if not seen[v]:\n                    seen[v] = True\n                    stack.append([v, 0])\n            else:\n                finish.append(u)\n                stack.pop()\n    component, groups = [None] * n, []\n    for root in reversed(finish):\n        if component[root] is not None:\n            continue\n        cid = len(groups)\n        group, stack = [], [root]\n        component[root] = cid\n        while stack:\n            u = stack.pop()\n            group.append(u)\n            for v in reverse[u]:\n                if component[v] is None:\n                    component[v] = cid\n                    stack.append(v)\n        groups.append(group)\n    condensed = dict.fromkeys((component[u], component[v]) for u in range(n) for v in adj[u]\n                        if component[u] != component[v])\n    return {\"component\": component, \"groups\": groups, \"finish\": finish,\n            \"condensation\": [list(e) for e in condensed]}\n\ndef longest_cycle(edges):\n    arcs = [(u, v) for u, v in enumerate(edges) if v != -1]\n    groups = kosaraju(len(edges), arcs)[\"groups\"]\n    return max((len(g) for g in groups if len(g) > 1 or edges[g[0]] == g[0]), default=-1)",
    "optimalCost": "O(V+E) time/peak storage, with E<=V here; scalar output. The functional-graph restriction is essential.",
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
    "Find the Town Judge",
    "Easy",
    "find-the-town-judge",
    "Worked above; explain its invariant"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Worked above; explain its invariant"
  ],
  [
    "Find Center of Star Graph",
    "Easy",
    "find-center-of-star-graph",
    "Directed/undirected prerequisite"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Worked above; explain its invariant"
  ],
  [
    "Find Eventual Safe States",
    "Medium",
    "find-eventual-safe-states",
    "Worked above; explain its invariant"
  ],
  [
    "Course Schedule II",
    "Medium",
    "course-schedule-ii",
    "Condensation-order connection"
  ],
  [
    "Number of Provinces",
    "Medium",
    "number-of-provinces",
    "Undirected special case"
  ],
  [
    "Minimum Number of Vertices to Reach All Nodes",
    "Medium",
    "minimum-number-of-vertices-to-reach-all-nodes",
    "DAG sources"
  ],
  [
    "Longest Cycle in a Graph",
    "Hard",
    "longest-cycle-in-a-graph",
    "Worked above; explain its invariant"
  ],
  [
    "Build a Matrix With Conditions",
    "Hard",
    "build-a-matrix-with-conditions",
    "Cycle rejection before ordering"
  ]
];
  const quiz=[
  {
    "question": "What makes a set an SCC?",
    "options": [
      "Maximal mutual reachability",
      "Same DFS depth",
      "Equal in-degree"
    ],
    "correct": 0,
    "why": "Every member reaches every other, and no outside vertex can join while preserving that property."
  },
  {
    "question": "When is a vertex appended in pass1?",
    "options": [
      "On first discovery",
      "After its outgoing neighbors finish",
      "When its component is assigned"
    ],
    "correct": 1,
    "why": "Kosaraju needs actual finish order, not preorder."
  },
  {
    "question": "Which graph does pass2 traverse?",
    "options": [
      "The undirected graph",
      "The original graph unchanged",
      "The transpose"
    ],
    "correct": 2,
    "why": "Every original arrow is reversed before decreasing-finish searches."
  },
  {
    "question": "Can the condensation contain a directed cycle?",
    "options": [
      "No",
      "Only if the original graph has one",
      "Only among singleton SCCs"
    ],
    "correct": 0,
    "why": "Such a cycle would make its component boxes mutually reachable, so they should have been one SCC."
  },
  {
    "question": "Is an isolated vertex an SCC?",
    "options": [
      "Only with a self-loop",
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "The empty path gives self-reachability, and the singleton is maximal."
  }
];
  const modes={
  "two-pass": {
    "label": "Iterative Kosaraju · two passes",
    "fields": [
      "n",
      "edges"
    ]
  }
};
  const samples=[
  {
    "label": "Two groups and isolate",
    "mode": "two-pass",
    "values": {
      "n": "6",
      "edges": "[[0,1],[1,2],[2,0],[2,3],[3,4],[4,3]]"
    }
  },
  {
    "label": "Directed chain",
    "mode": "two-pass",
    "values": {
      "n": "4",
      "edges": "[[0,1],[1,2],[2,3]]"
    }
  },
  {
    "label": "Self-loop and reverse pair",
    "mode": "two-pass",
    "values": {
      "n": "3",
      "edges": "[[0,0],[1,2],[2,1]]"
    }
  },
  {
    "label": "Empty graph",
    "mode": "two-pass",
    "values": {
      "n": "0",
      "edges": "[]"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=(n,e)=>A.edges(n,e,false,-20,20);
  window.SCCLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"scc",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",text=>{const e=parseEdges(text);validate(n,e);return e;});return record(mode,n,edges);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
