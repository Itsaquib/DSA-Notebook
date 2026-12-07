/* Floyd-Warshall: actual input-driven recordings and complete lesson content. */
(() => {
  'use strict';
  const K=window.DSALesson,A=window.AdvancedLab;
  const codes={
  "all-pairs": [
    "def floyd_warshall(n, edges, source=None, target=None):",
    "    # Contract: n >= 0; integer directed triples with valid endpoints.",
    "    inf = float(\"inf\")",
    "    dist = [[0 if u == v else inf for v in range(n)] for u in range(n)]",
    "    nxt = [[u if u == v else None for v in range(n)] for u in range(n)]",
    "    for u, v, weight in edges:",
    "        if weight < dist[u][v]:",
    "            dist[u][v], nxt[u][v] = weight, v",
    "    checks, improvements = 0, 0",
    "    for k in range(n):",
    "        # k is an allowed intermediate vertex, not a number of hops.",
    "        for u in range(n):",
    "            for v in range(n):",
    "                checks += 1",
    "                if dist[u][k] == inf or dist[k][v] == inf:",
    "                    continue",
    "                candidate = dist[u][k] + dist[k][v]",
    "                if candidate < dist[u][v]:",
    "                    dist[u][v], nxt[u][v] = candidate, nxt[u][k]",
    "                    improvements += 1",
    "    negative = [k for k in range(n) if dist[k][k] < 0]",
    "    # Freeze reachability before replacing affected values or next hops.",
    "    affected = [[any(dist[u][k] != inf and dist[k][v] != inf for k in negative)",
    "                 for v in range(n)] for u in range(n)]",
    "    distance = [[\"unbounded\" if affected[u][v] else None if dist[u][v] == inf else dist[u][v]",
    "                 for v in range(n)] for u in range(n)]",
    "    for u in range(n):",
    "        for v in range(n):",
    "            if affected[u][v]:",
    "                nxt[u][v] = None",
    "    path = None",
    "    if source is not None and target is not None and distance[source][target] not in (None, \"unbounded\"):",
    "        path, at = [source], source",
    "        while at != target:",
    "            at = nxt[at][target]",
    "            path.append(at)",
    "    return {\"distance\": distance, \"next\": nxt, \"negative\": negative,",
    "            \"path\": path, \"checks\": checks, \"improvements\": improvements}"
  ]
};
  function record(mode,n,edges,source=null,target=null) {
    const g=A.graph(n,edges,true), t=A.trace(codes,mode,g,'All-pairs directed routes'); A.vertex(source,n,true);A.vertex(target,n,true);
    const d=Array.from({length:n},(_,u)=>Array.from({length:n},(_,v)=>u===v?0:Infinity));
    const next=Array.from({length:n},(_,u)=>Array.from({length:n},(_,v)=>u===v?u:null));
    let checks=0,improvements=0,negative=[],path=null,currentK=null;
    const emit=(line,caption,u=null,v=null,changed=false,extra={})=>t.emit(line,caption,{matrix:d,next,metadata:d.map((row,i)=>`d(${i},${target??'?'})=${target===null?'—':K.py(row[target]===Infinity?null:row[target])}`),states:d.map((_,i)=>i===v&&changed?'changing':i===u||i===currentK?'checking':''),lanes:d.map((row,i)=>A.lane(`Distance row ${i}`,row,i===u&&v!==null&&!changed?[v]:[],i===u&&v!==null&&changed?[v]:[])),variables:`Allowed intermediates: ${currentK===null?'none':'0..'+currentK}; pair: ${u===null?'—':u+' → '+v}`,metrics:{'Candidate checks':checks,'Strict improvements':improvements},...extra});
    for(const[u,v,w]of g.edges)if(w<d[u][v]){d[u][v]=w;next[u][v]=v;}
    emit('checks, improvements = 0, 0','Start with zero-length diagonal routes and minimum direct edges.');
    for(let k=0;k<n;k++){currentK=k;for(let u=0;u<n;u++)for(let v=0;v<n;v++){
      checks++;emit('checks += 1',`Check whether ${u} → ${k} → ${v} improves this pair.`,u,v);
      if(d[u][k]===Infinity||d[k][v]===Infinity)continue;
      const candidate=d[u][k]+d[k][v];if(candidate<d[u][v]){d[u][v]=candidate;next[u][v]=next[u][k];improvements++;emit('dist[u][v], nxt[u][v] = candidate, nxt[u][k]',`Improve ${u} → ${v} through allowed intermediate ${k}.`,u,v,true);}
    }}
    negative=Array.from({length:n},(_,k)=>k).filter(k=>d[k][k]<0);emit('negative = [k for k in range(n) if dist[k][k] < 0]',`Negative diagonals: ${negative.length?negative.join(', '):'none'}.`);
    const affected=d.map((row,u)=>row.map((_,v)=>negative.some(k=>d[u][k]!==Infinity&&d[k][v]!==Infinity)));
    const distance=d.map((row,u)=>row.map((x,v)=>affected[u][v]?'unbounded':x===Infinity?null:x));
    for(let u=0;u<n;u++)for(let v=0;v<n;v++)if(affected[u][v])next[u][v]=null;
    if(source!==null&&target!==null&&distance[source][target]!==null&&distance[source][target]!=='unbounded'){path=[source];let at=source;while(at!==target){at=next[at][target];path.push(at);if(path.length>n+1)throw new Error('Finite routes cannot contain a cycle.');}}
    const result={distance,next,negative,path,checks,improvements};
    t.emit('return {"distance": distance, "next": nxt, "negative": negative,','Finished: None is unreachable; −∞ is unbounded; reconstruct only a finite selected pair.',{finished:true,result,lanes:[...distance.map((row,u)=>A.lane(`Final distance row ${u}`,row,[],[],row.map((_,i)=>i))),A.lane('Selected finite route · empty means unavailable/disabled',path??[])],metadata:distance.map((_,i)=>negative.includes(i)?'negative diagonal':'classified'),states:Array(n).fill('done'),metrics:{'Candidate checks':checks,'Strict improvements':improvements}});
    return t.steps;
  }
  const solutions=[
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
    "title": "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
    "difficulty": "Medium",
    "slug": "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance",
    "fn": "find_city",
    "problem": "Given an undirected nonnegative weighted graph, count other cities within the threshold. Return the city with the fewest, breaking ties toward the greatest index.",
    "hints": [
      "One shortest-path run per source gives a baseline.",
      "All-pairs distances answer all threshold counts; exclude the city itself."
    ],
    "brute": "Run Bellman-Ford from every city, using both directions for each road.",
    "bruteCode": "def find_city(n, edges, threshold):\n    counts = []\n    for source in range(n):\n        dist = [float(\"inf\")] * n\n        dist[source] = 0\n        for _ in range(n - 1):\n            for u, v, w in edges:\n                dist[v] = min(dist[v], dist[u] + w)\n                dist[u] = min(dist[u], dist[v] + w)\n        counts.append(sum(v != source and d <= threshold for v, d in enumerate(dist)))\n    return min(range(n), key=lambda u: (counts[u], -u))",
    "bruteCost": "O(V²(E+1)) time including V distance initializations/counts, O(V) auxiliary and O(V) counts; scalar output.",
    "optimal": "Allow each city as an intermediate in turn. Count threshold neighbors after all relaxations.",
    "optimalCode": "def find_city(n, edges, threshold):\n    d = [[0 if u == v else float(\"inf\") for v in range(n)] for u in range(n)]\n    for u, v, w in edges:\n        d[u][v] = d[v][u] = min(d[u][v], w)\n    for k in range(n):\n        for u in range(n):\n            for v in range(n):\n                d[u][v] = min(d[u][v], d[u][k] + d[k][v])\n    counts = [sum(v != u and x <= threshold for v, x in enumerate(row)) for u, row in enumerate(d)]\n    return min(range(n), key=lambda u: (counts[u], -u))",
    "optimalCost": "O(V³+E) time, O(V²) auxiliary, scalar output; preferable for dense/modest V, while sparse graphs can use repeated Dijkstra.",
    "trace": [
      [
        "Roads 0—1(3),1—2(1),2—3(1); threshold2",
        "Allow intermediate2",
        "1 reaches2 and3"
      ],
      [
        "Counts [0,2,2,2]",
        "Minimize count, then maximize index",
        "Return0"
      ]
    ],
    "edges": "One city, no roads, equality at the threshold, repeated roads and ties. Official input has n>=2 and positive costs.",
    "follow": "For many threshold queries, sort each completed distance row once."
  },
  {
    "title": "Course Schedule IV",
    "difficulty": "Medium",
    "slug": "course-schedule-iv",
    "fn": "check_prerequisites",
    "problem": "For each [u,v] query in a prerequisite DAG, decide whether u must be completed before v. Official queries use distinct vertices.",
    "hints": [
      "Search from each query source for a baseline.",
      "Replace addition/minimum with AND/OR to compute transitive closure."
    ],
    "brute": "Run an independent reachability search for every query.",
    "bruteCode": "def check_prerequisites(n, prerequisites, queries):\n    adj = [[] for _ in range(n)]\n    for u, v in prerequisites:\n        adj[u].append(v)\n    out = []\n    for source, target in queries:\n        seen, stack = set(), list(adj[source])\n        while stack:\n            u = stack.pop()\n            if u not in seen:\n                seen.add(u)\n                stack.extend(adj[u])\n        out.append(target in seen)\n    return out",
    "bruteCost": "O(V+E+Q(V+E)) time, O(V+E) working/graph storage and O(Q) returned output.",
    "optimal": "Boolean Floyd-Warshall records a path using only allowed intermediates. Direct edges initialize true; the diagonal is not an automatic prerequisite.",
    "optimalCode": "def check_prerequisites(n, prerequisites, queries):\n    reach = [[False] * n for _ in range(n)]\n    for u, v in prerequisites:\n        reach[u][v] = True\n    for k in range(n):\n        for u in range(n):\n            for v in range(n):\n                reach[u][v] = reach[u][v] or (reach[u][k] and reach[k][v])\n    return [reach[u][v] for u, v in queries]",
    "optimalCost": "O(V³+E+Q) time, O(V²) auxiliary plus O(Q) output; amortizes many queries.",
    "trace": [
      [
        "Edges0→1,1→2",
        "Allow1",
        "reach[0][2]=True"
      ],
      [
        "Queries[0,2],[2,0]",
        "Read the closure",
        "[True,False]"
      ]
    ],
    "edges": "Disconnected courses, direct prerequisites, transitive prerequisites and absent paths. Cyclic inputs are outside the official DAG contract.",
    "follow": "How would you support incremental prerequisite insertion?"
  },
  {
    "title": "Minimum Weighted Subgraph With the Required Paths",
    "difficulty": "Hard",
    "slug": "minimum-weighted-subgraph-with-the-required-paths",
    "fn": "minimum_weight",
    "problem": "In a directed nonnegative graph, find the minimum total weight of a subgraph containing routes from src1 and src2 to dest, or -1.",
    "hints": [
      "Any shared suffix can begin at a meeting vertex.",
      "Need distances from both sources and distances to dest; reverse the last search."
    ],
    "brute": "Run Bellman-Ford from every vertex, then try every meeting vertex. Nonnegative weights allow a shared suffix without improving by cycling.",
    "bruteCode": "def minimum_weight(n, edges, src1, src2, dest):\n    all_dist = []\n    for source in range(n):\n        d = [float(\"inf\")] * n\n        d[source] = 0\n        for _ in range(n - 1):\n            for u, v, w in edges:\n                d[v] = min(d[v], d[u] + w)\n        all_dist.append(d)\n    best = min(all_dist[src1][u] + all_dist[src2][u] + all_dist[u][dest] for u in range(n))\n    return -1 if best == float(\"inf\") else best",
    "bruteCost": "O(V²(E+1)) time and O(V²) distance storage, scalar output.",
    "optimal": "Three lazy Dijkstra runs supply exactly the distance rows/column the all-pairs formulation needs. Minimize their sum over possible shared-suffix starts.",
    "optimalCode": "from heapq import heappop, heappush\n\ndef minimum_weight(n, edges, src1, src2, dest):\n    adj, rev = [[] for _ in range(n)], [[] for _ in range(n)]\n    for u, v, w in edges:\n        adj[u].append((v, w))\n        rev[v].append((u, w))\n    def distances(source, graph):\n        d = [float(\"inf\")] * n\n        d[source], heap = 0, [(0, source)]\n        while heap:\n            key, u = heappop(heap)\n            if key != d[u]:\n                continue\n            for v, w in graph[u]:\n                if key + w < d[v]:\n                    d[v] = key + w\n                    heappush(heap, (d[v], v))\n        return d\n    a, b, c = distances(src1, adj), distances(src2, adj), distances(dest, rev)\n    best = min(a[u] + b[u] + c[u] for u in range(n))\n    return -1 if best == float(\"inf\") else best",
    "optimalCost": "O(V+E log(E+2)) time per run and O(V+E) peak live storage including graph/heaps; three runs keep the same bound. Scalar output.",
    "trace": [
      [
        "0→2(2),1→2(3),2→3(4)",
        "Meet at2",
        "2+3+4=9"
      ],
      [
        "Meet at3 instead",
        "The common suffix would be paid twice",
        "6+7=13; return9"
      ]
    ],
    "edges": "No common reachable destination, direct meeting at a source or destination, zero weights and parallel arcs.",
    "follow": "For many different source/destination requests on a small dense graph, when would Floyd-Warshall become attractive?"
  }
];
  const practice=[
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Worked above; explain its invariant"
  ],
  [
    "Find the Town Judge",
    "Easy",
    "find-the-town-judge",
    "Worked above; explain its invariant"
  ],
  [
    "Find Center of Star Graph",
    "Easy",
    "find-center-of-star-graph",
    "Graph prerequisite"
  ],
  [
    "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
    "Medium",
    "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance",
    "Worked above; explain its invariant"
  ],
  [
    "Course Schedule IV",
    "Medium",
    "course-schedule-iv",
    "Worked above; explain its invariant"
  ],
  [
    "Network Delay Time",
    "Medium",
    "network-delay-time",
    "Compare single-source and all-pairs"
  ],
  [
    "Evaluate Division",
    "Medium",
    "evaluate-division",
    "Multiplicative closure with a consistent-ratio contract"
  ],
  [
    "Minimum Cost to Convert String I",
    "Medium",
    "minimum-cost-to-convert-string-i",
    "Alphabet all-pairs distances"
  ],
  [
    "Course Schedule",
    "Medium",
    "course-schedule",
    "Cycle prerequisites"
  ],
  [
    "Minimum Weighted Subgraph With the Required Paths",
    "Hard",
    "minimum-weighted-subgraph-with-the-required-paths",
    "Worked above; explain its invariant"
  ]
];
  const quiz=[
  {
    "question": "What does outer-loop k mean?",
    "options": [
      "Allowed intermediate vertex",
      "Exact edge budget",
      "Destination index only"
    ],
    "correct": 0,
    "why": "The recurrence expands the permitted internal-vertex set, not the hop count."
  },
  {
    "question": "A negative cycle is disconnected from u. What happens to pairs starting at u?",
    "options": [
      "Every pair is unbounded",
      "That cycle alone does not affect them",
      "All become unreachable"
    ],
    "correct": 1,
    "why": "A pair must reach the cycle and leave it toward its destination."
  },
  {
    "question": "What initializes d[u][u] when a self-loop has weight-2?",
    "options": [
      "0",
      "None",
      "-2"
    ],
    "correct": 2,
    "why": "The empty route costs0, but the negative direct loop is even smaller."
  },
  {
    "question": "Which pair may be reconstructed?",
    "options": [
      "A finite pair",
      "Any pair with an initial edge",
      "An unbounded pair"
    ],
    "correct": 0,
    "why": "Next hops are cleared for unbounded pairs; absent pairs have no route."
  },
  {
    "question": "What is the main running time?",
    "options": [
      "O(V+E)",
      "O(V³)",
      "O(log V)"
    ],
    "correct": 1,
    "why": "Three nested vertex loops test every source/destination/intermediate combination."
  }
];
  const modes={
  "all-pairs": {
    "label": "All pairs · signed directed",
    "fields": [
      "n",
      "edges",
      "source",
      "target"
    ]
  }
};
  const samples=[
  {
    "label": "Finite signed route",
    "mode": "all-pairs",
    "values": {
      "n": "4",
      "edges": "[[0,1,4],[1,2,-2],[0,2,9],[2,3,3]]",
      "source": "0",
      "target": "3"
    }
  },
  {
    "label": "Affected and safe pairs",
    "mode": "all-pairs",
    "values": {
      "n": "6",
      "edges": "[[0,1,2],[1,2,-4],[2,1,1],[2,3,2],[0,4,7]]",
      "source": "0",
      "target": "4"
    }
  },
  {
    "label": "Negative self-loop",
    "mode": "all-pairs",
    "values": {
      "n": "1",
      "edges": "[[0,0,-1]]",
      "source": "0",
      "target": "0"
    }
  },
  {
    "label": "Empty graph",
    "mode": "all-pairs",
    "values": {
      "n": "0",
      "edges": "[]",
      "source": "-1",
      "target": "-1"
    }
  }
];
  const parseEdges=window.StructureView.parseEdges,validate=(n,e)=>A.edges(n,e,true,-20,20);
  window.FloydWarshallLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges,validate};
  function boot(){A.mount({id:"floyd-warshall",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",text=>{const e=parseEdges(text);validate(n,e);return e;});const source=read("source",text=>{const s=K.integer(text,-1,n-1);const v=s===-1?null:s;A.vertex(v,n,true);return v;}),target=read("target",text=>{const v=K.integer(text,-1,n-1);return v===-1?null:v;});return record(mode,n,edges,source,target);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
