(() => {
 'use strict';const K=window.DSALesson,L=window.GraphLab;
 function record(mode,n,edges,source,target=null){if(!['heap-directed','heap-undirected','scan-directed','scan-undirected'].includes(mode))throw new Error('Choose a Dijkstra mode.');const g=L.prepare(n,edges,mode.endsWith('-directed'),true),heapMode=mode.startsWith('heap');if(n===0?source!==null||target!==null:!Number.isInteger(source)||source<0||source>=n||target!==null&&(!Number.isInteger(target)||target<0||target>=n))throw new Error('Use existing source/target vertices; -1 is the empty/no-target marker.');const dist=Array(n).fill(Infinity),parent=Array(n).fill(null),order=[],settled=Array(n).fill(false),heap=[];let scans=0,relaxations=0,pushes=0,pops=0,stale=0,peak=0,selections=0,path=null,current=null,changed=null,context='';
 const better=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<b[1];function push(item){heap.push(item);for(let i=heap.length-1;i>0;){const p=Math.floor((i-1)/2);if(!better(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p;}}function pop(){const first=heap[0],last=heap.pop();if(heap.length){heap[0]=last;for(let i=0;;){let child=2*i+1;if(child>=heap.length)break;if(child+1<heap.length&&better(heap[child+1],heap[child]))child++;if(!better(heap[child],heap[i]))break;[heap[i],heap[child]]=[heap[child],heap[i]];i=child;}}return first;}
 const r=L.recorder(mode,codes,g,'Nonnegative weighted graph · tentative distances become final at minimum selection');const clean=()=>dist.map(d=>d===Infinity?null:d);
 function emit(line,caption,finished=false){const result={distance:clean(),parent,order,path,scans,relaxations,pushes,pops,stale,peak,selections};r.emit(line,caption,{...result,heap,metadata:dist.map((d,i)=>`d=${d===Infinity?'None':d}${settled[i]?' settled':''}`),states:dist.map((_,i)=>i===changed?'changing':i===current?'checking':settled[i]?'done':''),finished,result:finished?result:undefined,variables:context,metrics:{'Edge relaxation attempts':scans,'Successful strict improvements':relaxations,...(heapMode?{'Heap pushes':pushes,'Heap pops':pops,'Stale pops skipped':stale,'Peak heap entries':peak}:{'Unsettled candidate selections':selections})},lanes:[{label:heapMode?'Actual min heap · (queued distance, vertex); stale copies may remain':'Settled vertices · linear selection scans unsettled candidates',values:heapMode?heap.map(([d,v])=>`(${d}, ${v})`):order},{label:'Best distances · None means not reached',values:clean().map(K.py)},{label:'Parents · replace only on a strict improvement',values:parent.map(K.py)},{label:'Settlement order · every popped live minimum is final',values:order},{label:'Requested path · None means absent/unreachable target',values:path??['None']}]});}
 emit(heapMode?'scans, relaxations, pushes, pops, stale, peak = 0, 0, 0, 0, 0, 0':'scans, relaxations, selections = 0, 0, 0','Normalize repeated weighted pairs by minimum weight; reject negatives before recording.');
 if(n){dist[source]=0;if(heapMode){push([0,source]);pushes=peak=1;changed=source;emit('pushes, peak = 1, 1','Seed the priority queue with distance0 at the source.');changed=null;while(heap.length){const[d,u]=pop();pops++;current=u;context=`pop queued (${d}, ${u}); best=${dist[u]}`;emit('pops += 1','Remove the smallest queued distance, breaking ties by vertex ID.');if(d!==dist[u]){stale++;emit('stale += 1','Discard an obsolete queued distance; never settle or rescan from it.');continue;}settled[u]=true;order.push(u);emit('order.append(u)','This live minimum is final because remaining edge weights cannot be negative.');for(const[v,w]of g.adj[u]){scans++;const candidate=d+w;emit('candidate = distance+weight',`Try ${u} → ${v} of weight ${w}: candidate ${candidate}.`);if(candidate<dist[v]){dist[v]=candidate;parent[v]=u;relaxations++;changed=v;emit('relaxations += 1','A strictly shorter route replaces both distance and predecessor.');push([candidate,v]);pushes++;peak=Math.max(peak,heap.length);emit('peak = max(peak,len(heap))','Insert the improved key; the old queued copy can be skipped later.');changed=null;}}}}
 else{for(let pass=0;pass<n;pass++){let u=null;for(let v=0;v<n;v++)if(!settled[v]){selections++;current=v;emit('selections += 1','Compare an unsettled candidate while finding the smallest tentative distance.');if(u===null||dist[v]<dist[u])u=v;}if(u===null||dist[u]===Infinity){emit('break','No finite unsettled distance remains; the rest are unreachable.');break;}settled[u]=true;order.push(u);current=u;emit('order.append(u)','Settle the minimum tentative vertex; ascending IDs break equal-distance ties.');for(const[v,w]of g.adj[u]){scans++;const candidate=dist[u]+w;emit('candidate = dist[u]+weight',`Try edge ${u} → ${v} with candidate ${candidate}.`);if(candidate<dist[v]){dist[v]=candidate;parent[v]=u;relaxations++;changed=v;emit('relaxations += 1','Strictly improve this tentative distance and its parent.');changed=null;}}}}}
 if(target!==null&&dist[target]!==Infinity){path=[];for(let at=target;at!==null;at=parent[at])path.push(at);path.reverse();emit('path.reverse()','Follow the final predecessor chain and reverse it into a source-to-target route.');}
 current=null;changed=null;const line=heapMode?(n?'"stale": stale, "peak": peak, "selections": 0}':'"scans": 0, "relaxations": 0, "pushes": 0, "pops": 0, "stale": 0, "peak": 0, "selections": 0}'):'"stale": 0, "peak": 0, "selections": selections}';emit(line,'All reachable shortest distances are final; zero weights are valid and unreachable vertices keep None.',true);return r.steps;
 }

 const codes={
  "heap-directed": [
    "def make_weighted(n, edges, directed=False):",
    "    # Parallel requests retain the minimum weight for each neighbor pair.",
    "    adj = [{} for _ in range(n)]",
    "    for u,v,weight in edges:",
    "        adj[u][v] = min(adj[u].get(v,float(\"inf\")),weight)",
    "        if not directed:",
    "            adj[v][u] = min(adj[v].get(u,float(\"inf\")),weight)",
    "    return adj",
    "",
    "def finish(dist, parent, target):",
    "    path = None",
    "    if target is not None and dist[target] != float(\"inf\"):",
    "        path, current = [], target",
    "        while current is not None:",
    "            path.append(current)",
    "            current = parent[current]",
    "        path.reverse()",
    "    return [None if d == float(\"inf\") else d for d in dist], path",
    "",
    "from heapq import heappush, heappop",
    "",
    "def dijkstra(n, edges, source, target=None, directed=True):",
    "    if any(weight < 0 for _,_,weight in edges):",
    "        raise ValueError(\"Dijkstra requires nonnegative weights\")",
    "    adj = make_weighted(n, edges, directed)",
    "    dist, parent, order = [float(\"inf\")]*n, [None]*n, []",
    "    scans, relaxations, pushes, pops, stale, peak = 0, 0, 0, 0, 0, 0",
    "    if n == 0:",
    "        return {\"distance\": [], \"parent\": [], \"order\": [], \"path\": None,",
    "                \"scans\": 0, \"relaxations\": 0, \"pushes\": 0, \"pops\": 0, \"stale\": 0, \"peak\": 0, \"selections\": 0}",
    "    dist[source] = 0",
    "    heap = [(0,source)]",
    "    pushes, peak = 1, 1",
    "    while heap:",
    "        distance,u = heappop(heap)",
    "        pops += 1",
    "        if distance != dist[u]:",
    "            stale += 1",
    "            continue  # an improved route made this queued item obsolete",
    "        order.append(u)",
    "        for v,weight in adj[u].items():",
    "            scans += 1",
    "            candidate = distance+weight",
    "            if candidate < dist[v]:",
    "                dist[v] = candidate",
    "                parent[v] = u",
    "                relaxations += 1",
    "                heappush(heap,(candidate,v))",
    "                pushes += 1",
    "                peak = max(peak,len(heap))",
    "    distance,path = finish(dist,parent,target)",
    "    return {\"distance\": distance, \"parent\": parent, \"order\": order, \"path\": path,",
    "            \"scans\": scans, \"relaxations\": relaxations, \"pushes\": pushes, \"pops\": pops,",
    "            \"stale\": stale, \"peak\": peak, \"selections\": 0}"
  ],
  "heap-undirected": [
    "def make_weighted(n, edges, directed=False):",
    "    # Parallel requests retain the minimum weight for each neighbor pair.",
    "    adj = [{} for _ in range(n)]",
    "    for u,v,weight in edges:",
    "        adj[u][v] = min(adj[u].get(v,float(\"inf\")),weight)",
    "        if not directed:",
    "            adj[v][u] = min(adj[v].get(u,float(\"inf\")),weight)",
    "    return adj",
    "",
    "def finish(dist, parent, target):",
    "    path = None",
    "    if target is not None and dist[target] != float(\"inf\"):",
    "        path, current = [], target",
    "        while current is not None:",
    "            path.append(current)",
    "            current = parent[current]",
    "        path.reverse()",
    "    return [None if d == float(\"inf\") else d for d in dist], path",
    "",
    "from heapq import heappush, heappop",
    "",
    "def dijkstra(n, edges, source, target=None, directed=False):",
    "    if any(weight < 0 for _,_,weight in edges):",
    "        raise ValueError(\"Dijkstra requires nonnegative weights\")",
    "    adj = make_weighted(n, edges, directed)",
    "    dist, parent, order = [float(\"inf\")]*n, [None]*n, []",
    "    scans, relaxations, pushes, pops, stale, peak = 0, 0, 0, 0, 0, 0",
    "    if n == 0:",
    "        return {\"distance\": [], \"parent\": [], \"order\": [], \"path\": None,",
    "                \"scans\": 0, \"relaxations\": 0, \"pushes\": 0, \"pops\": 0, \"stale\": 0, \"peak\": 0, \"selections\": 0}",
    "    dist[source] = 0",
    "    heap = [(0,source)]",
    "    pushes, peak = 1, 1",
    "    while heap:",
    "        distance,u = heappop(heap)",
    "        pops += 1",
    "        if distance != dist[u]:",
    "            stale += 1",
    "            continue  # an improved route made this queued item obsolete",
    "        order.append(u)",
    "        for v,weight in adj[u].items():",
    "            scans += 1",
    "            candidate = distance+weight",
    "            if candidate < dist[v]:",
    "                dist[v] = candidate",
    "                parent[v] = u",
    "                relaxations += 1",
    "                heappush(heap,(candidate,v))",
    "                pushes += 1",
    "                peak = max(peak,len(heap))",
    "    distance,path = finish(dist,parent,target)",
    "    return {\"distance\": distance, \"parent\": parent, \"order\": order, \"path\": path,",
    "            \"scans\": scans, \"relaxations\": relaxations, \"pushes\": pushes, \"pops\": pops,",
    "            \"stale\": stale, \"peak\": peak, \"selections\": 0}"
  ],
  "scan-directed": [
    "def make_weighted(n, edges, directed=False):",
    "    # Parallel requests retain the minimum weight for each neighbor pair.",
    "    adj = [{} for _ in range(n)]",
    "    for u,v,weight in edges:",
    "        adj[u][v] = min(adj[u].get(v,float(\"inf\")),weight)",
    "        if not directed:",
    "            adj[v][u] = min(adj[v].get(u,float(\"inf\")),weight)",
    "    return adj",
    "",
    "def finish(dist, parent, target):",
    "    path = None",
    "    if target is not None and dist[target] != float(\"inf\"):",
    "        path, current = [], target",
    "        while current is not None:",
    "            path.append(current)",
    "            current = parent[current]",
    "        path.reverse()",
    "    return [None if d == float(\"inf\") else d for d in dist], path",
    "",
    "def dijkstra(n, edges, source, target=None, directed=True):",
    "    if any(weight < 0 for _,_,weight in edges):",
    "        raise ValueError(\"Dijkstra requires nonnegative weights\")",
    "    adj = make_weighted(n, edges, directed)",
    "    dist, parent, order = [float(\"inf\")]*n, [None]*n, []",
    "    settled = [False]*n",
    "    scans, relaxations, selections = 0, 0, 0",
    "    if n:",
    "        dist[source] = 0",
    "    for _ in range(n):",
    "        u = None",
    "        for v in range(n):",
    "            if not settled[v]:",
    "                selections += 1",
    "                if u is None or dist[v] < dist[u]:",
    "                    u = v",
    "        if u is None or dist[u] == float(\"inf\"):",
    "            break",
    "        settled[u] = True",
    "        order.append(u)",
    "        for v,weight in adj[u].items():",
    "            scans += 1",
    "            candidate = dist[u]+weight",
    "            if candidate < dist[v]:",
    "                dist[v] = candidate",
    "                parent[v] = u",
    "                relaxations += 1",
    "    distance,path = finish(dist,parent,target)",
    "    return {\"distance\": distance, \"parent\": parent, \"order\": order, \"path\": path,",
    "            \"scans\": scans, \"relaxations\": relaxations, \"pushes\": 0, \"pops\": 0,",
    "            \"stale\": 0, \"peak\": 0, \"selections\": selections}"
  ],
  "scan-undirected": [
    "def make_weighted(n, edges, directed=False):",
    "    # Parallel requests retain the minimum weight for each neighbor pair.",
    "    adj = [{} for _ in range(n)]",
    "    for u,v,weight in edges:",
    "        adj[u][v] = min(adj[u].get(v,float(\"inf\")),weight)",
    "        if not directed:",
    "            adj[v][u] = min(adj[v].get(u,float(\"inf\")),weight)",
    "    return adj",
    "",
    "def finish(dist, parent, target):",
    "    path = None",
    "    if target is not None and dist[target] != float(\"inf\"):",
    "        path, current = [], target",
    "        while current is not None:",
    "            path.append(current)",
    "            current = parent[current]",
    "        path.reverse()",
    "    return [None if d == float(\"inf\") else d for d in dist], path",
    "",
    "def dijkstra(n, edges, source, target=None, directed=False):",
    "    if any(weight < 0 for _,_,weight in edges):",
    "        raise ValueError(\"Dijkstra requires nonnegative weights\")",
    "    adj = make_weighted(n, edges, directed)",
    "    dist, parent, order = [float(\"inf\")]*n, [None]*n, []",
    "    settled = [False]*n",
    "    scans, relaxations, selections = 0, 0, 0",
    "    if n:",
    "        dist[source] = 0",
    "    for _ in range(n):",
    "        u = None",
    "        for v in range(n):",
    "            if not settled[v]:",
    "                selections += 1",
    "                if u is None or dist[v] < dist[u]:",
    "                    u = v",
    "        if u is None or dist[u] == float(\"inf\"):",
    "            break",
    "        settled[u] = True",
    "        order.append(u)",
    "        for v,weight in adj[u].items():",
    "            scans += 1",
    "            candidate = dist[u]+weight",
    "            if candidate < dist[v]:",
    "                dist[v] = candidate",
    "                parent[v] = u",
    "                relaxations += 1",
    "    distance,path = finish(dist,parent,target)",
    "    return {\"distance\": distance, \"parent\": parent, \"order\": order, \"path\": path,",
    "            \"scans\": scans, \"relaxations\": relaxations, \"pushes\": 0, \"pops\": 0,",
    "            \"stale\": 0, \"peak\": 0, \"selections\": selections}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "fn": "nearest_point",
    "title": "Find Nearest Point That Has the Same X or Y Coordinate",
    "difficulty": "Easy",
    "slug": "find-nearest-point-that-has-the-same-x-or-y-coordinate",
    "problem": "Return the smallest input index among valid points with minimum Manhattan distance from (x,y). A point is valid when its x or y coordinate matches; return-1 when none qualifies.",
    "brute": "Collect all valid (distance,index) pairs and sort them.",
    "bruteCode": "def nearest_point(x, y, points):\n    candidates = sorted((abs(a-x)+abs(b-y),i) for i,(a,b) in enumerate(points) if a == x or b == y)\n    return candidates[0][1] if candidates else -1",
    "bruteCost": "O(n log(n+1)) time and O(n) temporary candidates.",
    "optimal": "Scan valid candidates once and replace the winner only on a strictly smaller distance, preserving the earliest equal-distance index.",
    "optimalCode": "def nearest_point(x, y, points):\n    best,index = float(\"inf\"),-1\n    for i,(a,b) in enumerate(points):\n        if a == x or b == y:\n            distance = abs(a-x)+abs(b-y)\n            if distance < best:\n                best,index = distance,i\n    return index",
    "optimalCost": "O(n) time, O(1) auxiliary state; this supplied geometric distance needs no graph search.",
    "hints": [
      "Collect all valid (distance,index) pairs and sort them.",
      "Scan valid candidates once and replace the winner only on a strictly smaller distance, preserving the earliest equal-distance index."
    ],
    "trace": [
      [
        "(3,4), points[(1,2),(3,1),(2,4),(2,3),(4,4)]",
        "Valid distances3,1,1",
        "Index2 wins the tie"
      ],
      [
        "No matching x or y",
        "No candidate replaces infinity",
        "-1"
      ]
    ],
    "edges": "Exact match distance0, equal distances, no valid point and empty extension.",
    "follow": "Graph shortest distance sums route weights; geometric closeness alone does not reveal available routes."
  },
  {
    "fn": "move_chips",
    "title": "Minimum Cost to Move Chips to The Same Position",
    "difficulty": "Easy",
    "slug": "minimum-cost-to-move-chips-to-the-same-position",
    "problem": "Moving a chip by2 costs0 and by1 costs1. Return the minimum total cost to gather all chips at one integer position.",
    "brute": "Try every occupied target position and count chips whose parity differs from that target.",
    "bruteCode": "def move_chips(position):\n    return min((sum(abs(p-target)%2 for p in position) for target in position),default=0)",
    "bruteCost": "O(n²) time and O(1) auxiliary state; candidate targets come from input positions.",
    "optimal": "All even positions are mutually reachable at zero cost, as are all odd positions. Pay once for each chip in the smaller parity group.",
    "optimalCode": "def move_chips(position):\n    odd = sum(p%2 for p in position)\n    return min(odd,len(position)-odd)",
    "optimalCost": "O(n) time and O(1) auxiliary state. Zero-cost reachability collapses the infinite position graph into two classes.",
    "hints": [
      "Try every occupied target position and count chips whose parity differs from that target.",
      "All even positions are mutually reachable at zero cost, as are all odd positions. Pay once for each chip in the smaller parity group."
    ],
    "trace": [
      [
        "[1,2,3]",
        "Odd group has2 chips; even group has1",
        "Move the even chip for cost1"
      ],
      [
        "[2,2,4]",
        "All positions share zero-cost parity",
        "0"
      ]
    ],
    "edges": "All same parity, duplicate positions, singleton, empty extension returns0.",
    "follow": "Zero-weight edges are valid for Dijkstra; treating every move as one hop would solve a different problem."
  },
  {
    "fn": "network_delay",
    "title": "Network Delay Time",
    "difficulty": "Medium",
    "slug": "network-delay-time",
    "problem": "Directed weighted edges [u,v,w] connect nodes1..n. Return the latest shortest arrival from source k, or -1 if any vertex is unreachable; weights are nonnegative.",
    "brute": "Relax every edge for up to n-1 passes, as in Bellman-Ford.",
    "bruteCode": "def network_delay(times, n, k):\n    dist = [float(\"inf\")]*n\n    dist[k-1] = 0\n    for _ in range(n-1):\n        changed = False\n        for u,v,w in times:\n            if dist[u-1]+w < dist[v-1]:\n                dist[v-1] = dist[u-1]+w\n                changed = True\n        if not changed:\n            break\n    answer = max(dist)\n    return -1 if answer == float(\"inf\") else answer",
    "bruteCost": "O(VE) worst-case time, O(V) distance state; input edge storage is separate.",
    "optimal": "Dijkstra repeatedly settles the smallest live tentative distance and relaxes its outgoing edges. Skip obsolete queued distances, then take the maximum finite arrival.",
    "optimalCode": "from heapq import heappush, heappop\n\ndef network_delay(times, n, k):\n    adj = [[] for _ in range(n)]\n    for u,v,w in times:\n        adj[u-1].append((v-1,w))\n    dist,heap = [float(\"inf\")]*n,[(0,k-1)]\n    dist[k-1] = 0\n    while heap:\n        distance,u = heappop(heap)\n        if distance != dist[u]:\n            continue\n        for v,w in adj[u]:\n            candidate = distance+w\n            if candidate < dist[v]:\n                dist[v] = candidate\n                heappush(heap,(candidate,v))\n    answer = max(dist)\n    return -1 if answer == float(\"inf\") else answer",
    "optimalCost": "O(V+E log(E+1)) upper-bound time and O(V+E) graph/lazy-heap/state storage. Each strict edge improvement can create a queued entry; n>=1 and nonnegative weights are preconditions.",
    "hints": [
      "Relax every edge for up to n-1 passes, as in Bellman-Ford.",
      "Dijkstra repeatedly settles the smallest live tentative distance and relaxes its outgoing edges. Skip obsolete queued distances, then take the maximum finite arrival."
    ],
    "trace": [
      [
        "times2→1(1),2→3(1),3→4(1), n4,k2",
        "Distances[1,0,1,2]",
        "Latest arrival2"
      ],
      [
        "A node has no route from k",
        "Its distance stays infinity",
        "-1"
      ]
    ],
    "edges": "Single node, zero weights, parallel edges, directed reachability and stale entries; input remains unchanged.",
    "follow": "If negative weights are permitted, the Dijkstra settlement proof fails even when some sample outputs happen to match."
  },
  {
    "fn": "minimum_effort",
    "title": "Path With Minimum Effort",
    "difficulty": "Medium",
    "slug": "path-with-minimum-effort",
    "problem": "In a nonempty rectangular height grid, minimize the maximum absolute height change along a four-neighbor path from top-left to bottom-right.",
    "brute": "Enumerate simple cell paths and evaluate each path’s largest step.",
    "bruteCode": "def minimum_effort(heights):\n    rows,cols,best = len(heights),len(heights[0]),float(\"inf\")\n    used = {(0,0)}\n    def visit(r,c,effort):\n        nonlocal best\n        if (r,c) == (rows-1,cols-1):\n            best = min(best,effort)\n            return\n        for a,b in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:\n            if 0 <= a < rows and 0 <= b < cols and (a,b) not in used:\n                candidate = max(effort,abs(heights[r][c]-heights[a][b]))\n                if candidate < best:\n                    used.add((a,b))\n                    visit(a,b,candidate)\n                    used.remove((a,b))\n    visit(0,0,0)\n    return best",
    "bruteCost": "Exponential simple-path enumeration, coarse O(4^(RC)) time, O(RC) path/recursion state; small-input baseline.",
    "optimal": "Use a minimax Dijkstra key: extending a route changes effort to max(previous effort, edge difference), a nondecreasing quantity.",
    "optimalCode": "from heapq import heappush, heappop\n\ndef minimum_effort(heights):\n    rows,cols = len(heights),len(heights[0])\n    dist = [[float(\"inf\")]*cols for _ in range(rows)]\n    dist[0][0] = 0\n    heap = [(0,0,0)]\n    while heap:\n        effort,r,c = heappop(heap)\n        if effort != dist[r][c]:\n            continue\n        if (r,c) == (rows-1,cols-1):\n            return effort\n        for a,b in [(r+1,c),(r-1,c),(r,c+1),(r,c-1)]:\n            if 0 <= a < rows and 0 <= b < cols:\n                candidate = max(effort,abs(heights[r][c]-heights[a][b]))\n                if candidate < dist[a][b]:\n                    dist[a][b] = candidate\n                    heappush(heap,(candidate,a,b))",
    "optimalCost": "O(RC log(RC+1)) time and O(RC) distances/heap; each grid vertex has at most four incident steps. The input grid is preserved.",
    "hints": [
      "Enumerate simple cell paths and evaluate each path’s largest step.",
      "Use a minimax Dijkstra key: extending a route changes effort to max(previous effort, edge difference), a nondecreasing quantity."
    ],
    "trace": [
      [
        "[[1,2,2],[3,8,2],[5,3,5]]",
        "A longer route can avoid the worst jump",
        "Minimum effort2"
      ],
      [
        "[[7]]",
        "No step is required",
        "Effort0"
      ]
    ],
    "edges": "One cell, equal heights, narrow grids, alternative routes and ties; ordinary sum distance is a different objective.",
    "follow": "The extension operator must preserve a monotone best-first proof; changing + to an arbitrary operator is not automatically valid."
  },
  {
    "fn": "arrow_cost",
    "title": "Minimum Cost to Make at Least One Valid Path in a Grid",
    "difficulty": "Hard",
    "slug": "minimum-cost-to-make-at-least-one-valid-path-in-a-grid",
    "problem": "Grid arrows1=right,2=left,3=down,4=up. Changing a visited cell’s arrow costs1; return minimum changes needed for a valid top-left to bottom-right path.",
    "brute": "Model each four-neighbor step as cost0 when it follows the source arrow, else1, then repeatedly relax all grid edges.",
    "bruteCode": "def arrow_cost(grid):\n    rows,cols = len(grid),len(grid[0])\n    dist = [[float(\"inf\")]*cols for _ in range(rows)]\n    dist[0][0] = 0\n    moves = [(0,1),(0,-1),(1,0),(-1,0)]\n    for _ in range(rows*cols-1):\n        changed = False\n        for r in range(rows):\n            for c in range(cols):\n                for direction,(dr,dc) in enumerate(moves,1):\n                    a,b = r+dr,c+dc\n                    if 0 <= a < rows and 0 <= b < cols:\n                        value = dist[r][c] + (grid[r][c] != direction)\n                        if value < dist[a][b]:\n                            dist[a][b] = value\n                            changed = True\n        if not changed:\n            break\n    return dist[-1][-1]",
    "bruteCost": "O((RC)²) worst-case time and O(RC) distance state; four edges per grid vertex is a constant.",
    "optimal": "All implicit edge weights are0 or1, so heap Dijkstra safely settles minimum change counts. Charge the arrow on the cell being left.",
    "optimalCode": "from heapq import heappush, heappop\n\ndef arrow_cost(grid):\n    rows,cols = len(grid),len(grid[0])\n    dist = [[float(\"inf\")]*cols for _ in range(rows)]\n    dist[0][0] = 0\n    heap,moves = [(0,0,0)],[(0,1),(0,-1),(1,0),(-1,0)]\n    while heap:\n        cost,r,c = heappop(heap)\n        if cost != dist[r][c]:\n            continue\n        if (r,c) == (rows-1,cols-1):\n            return cost\n        for direction,(dr,dc) in enumerate(moves,1):\n            a,b = r+dr,c+dc\n            if 0 <= a < rows and 0 <= b < cols:\n                candidate = cost + (grid[r][c] != direction)\n                if candidate < dist[a][b]:\n                    dist[a][b] = candidate\n                    heappush(heap,(candidate,a,b))",
    "optimalCost": "O(RC log(RC+1)) time and O(RC) distance/heap storage; grid input preserved. A later0-1 BFS lesson removes the logarithmic heap factor.",
    "hints": [
      "Model each four-neighbor step as cost0 when it follows the source arrow, else1, then repeatedly relax all grid edges.",
      "All implicit edge weights are0 or1, so heap Dijkstra safely settles minimum change counts. Charge the arrow on the cell being left."
    ],
    "trace": [
      [
        "[[1,1],[4,3]]",
        "Top-right arrow must change to down",
        "Minimum cost1"
      ],
      [
        "A one-cell grid",
        "Already at destination; its arrow is irrelevant",
        "0"
      ]
    ],
    "edges": "Zero-cost cycles, arrows leaving the boundary, singleton, ties and stale entries. A simple path suffices for a minimum nonnegative-cost route.",
    "follow": "For0/1 weights, deque front/back placement implements0-1 BFS; a plain FIFO queue without that rule is not Dijkstra."
  }
];
  const practice=[
  [
    "Find Nearest Point That Has the Same X or Y Coordinate",
    "Easy",
    "find-nearest-point-that-has-the-same-x-or-y-coordinate",
    "Explain the contract and invariant first"
  ],
  [
    "Minimum Cost to Move Chips to The Same Position",
    "Easy",
    "minimum-cost-to-move-chips-to-the-same-position",
    "Explain the contract and invariant first"
  ],
  [
    "Network Delay Time",
    "Medium",
    "network-delay-time",
    "Explain the contract and invariant first"
  ],
  [
    "Path With Minimum Effort",
    "Medium",
    "path-with-minimum-effort",
    "Explain the contract and invariant first"
  ],
  [
    "Shortest Path in Binary Matrix",
    "Medium",
    "shortest-path-in-binary-matrix",
    "Unit edges need BFS"
  ],
  [
    "Cheapest Flights Within K Stops",
    "Medium",
    "cheapest-flights-within-k-stops",
    "Stops belong in the state contract"
  ],
  [
    "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
    "Medium",
    "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance",
    "Threshold weighted distances"
  ],
  [
    "Number of Ways to Arrive at Destination",
    "Medium",
    "number-of-ways-to-arrive-at-destination",
    "Positive-weight shortest-route counts"
  ],
  [
    "Minimum Cost to Make at Least One Valid Path in a Grid",
    "Hard",
    "minimum-cost-to-make-at-least-one-valid-path-in-a-grid",
    "Explain the contract and invariant first"
  ],
  [
    "Swim in Rising Water",
    "Hard",
    "swim-in-rising-water",
    "Minimax settlement key"
  ]
];
  const quiz=[
  {
    "question": "When is a tentative distance final?",
    "options": [
      "On its first discovery",
      "Only when its vertex ID is smallest",
      "When selected as the live minimum"
    ],
    "correct": 2,
    "why": "Nonnegative extensions cannot undercut the selected live minimum."
  },
  {
    "question": "Are zero-weight edges permitted?",
    "options": [
      "Only in an empty graph",
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "The proof requires nonnegative weights, not strictly positive ones."
  },
  {
    "question": "A popped key9 disagrees with current best3. What happens?",
    "options": [
      "Skip the stale entry before scanning",
      "Set the distance back to9",
      "Rescan and settle the vertex again"
    ],
    "correct": 0,
    "why": "Lazy improvements leave historical entries that must not redo traversal work."
  },
  {
    "question": "Why reject negative edge weights?",
    "options": [
      "They cannot be represented in Python",
      "They only affect the diagram",
      "They invalidate the settlement lower bound"
    ],
    "correct": 2,
    "why": "A later route could reduce a distance already treated as final."
  },
  {
    "question": "Can a lazy heap contain more than V entries?",
    "options": [
      "Only when there are no edges",
      "Yes; historical improvements remain queued",
      "No, never"
    ],
    "correct": 1,
    "why": "Without decrease-key, several distances for one vertex may coexist."
  }
];
  const modes={
  "heap-directed": {
    "label": "Heap minimum · directed",
    "fields": [
      "n",
      "edges",
      "source",
      "target"
    ]
  },
  "heap-undirected": {
    "label": "Heap minimum · undirected",
    "fields": [
      "n",
      "edges",
      "source",
      "target"
    ]
  },
  "scan-directed": {
    "label": "Scan minimum · directed",
    "fields": [
      "n",
      "edges",
      "source",
      "target"
    ]
  },
  "scan-undirected": {
    "label": "Scan minimum · undirected",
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
    "label": "Improvement and stale entries",
    "mode": "heap-directed",
    "values": {
      "n": "6",
      "edges": "[[0,1,9],[0,2,2],[2,1,1],[1,3,2],[2,3,8],[3,4,0]]",
      "source": "0",
      "target": "4"
    }
  },
  {
    "label": "Zero and parallel requests",
    "mode": "scan-undirected",
    "values": {
      "n": "4",
      "edges": "[[0,1,8],[1,0,0],[1,2,2]]",
      "source": "0",
      "target": "2"
    }
  },
  {
    "label": "Empty weighted graph",
    "mode": "heap-directed",
    "values": {
      "n": "0",
      "edges": "[]",
      "source": "-1",
      "target": "-1"
    }
  }
];
  const parseEdges=L.parseEdges,validate=(n,edges)=>L.validate(n,edges,true);
  window.DijkstraLesson={codes,record,parseEdges,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dijkstra",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=parseEdges(t);validate(n,a);return a;});return record(mode,n,edges,read("source",text=>L.start(text,n,false)),read("target",text=>L.start(text,n)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
