/* Signed routes: full passes, frozen-layer comparison, and unbounded descendants. */
(() => {
  'use strict';
  const K = window.DSALesson, L = window.GraphLab;
  function validate(n, edges) {
    if (!Number.isInteger(n) || n < 0 || n > 8) throw new Error('Use 0..8 vertices, numbered 0..n-1.');
    if (!Array.isArray(edges) || edges.length > 16 || edges.some(e => !Array.isArray(e) || e.length !== 3 || e.slice(0, 2).some(v => !Number.isInteger(v) || v < 0 || v >= n) || !Number.isInteger(e[2]) || e[2] < -20 || e[2] > 20))
      throw new Error('Use up to 16 JSON triples [u,v,weight], valid vertices and integer weights -20..20.');
  }
  function prepare(n, edges) {
    validate(n, edges);
    const rows = Array.from({length: n}, () => new Map());
    for (const [u, v, w] of edges) rows[u].set(v, Math.min(rows[u].get(v) ?? Infinity, w));
    const normalized = rows.flatMap((row, u) => [...row].map(([v, w]) => [u, v, w]));
    return {n, edges: normalized, adj: rows.map(row => [...row.keys()]), directed: true, weighted: true};
  }
  const python = `def normalize_signed(n, edges, source, target):
    if type(n) is not int or n < 0:
        raise ValueError("n must be a nonnegative integer")
    if n == 0:
        if source is not None or target is not None:
            raise ValueError("Empty graph needs source=target=None")
    elif type(source) is not int or not 0 <= source < n:
        raise ValueError("Source must be an existing vertex")
    if target is not None and (type(target) is not int or not 0 <= target < n):
        raise ValueError("Target must be an existing vertex or None")
    rows = [{} for _ in range(n)]
    for edge in edges:
        if len(edge) != 3 or any(type(x) is not int for x in edge):
            raise ValueError("Edges must be integer triples")
        u, v, weight = edge
        if not 0 <= u < n or not 0 <= v < n:
            raise ValueError("Edge endpoint is outside the graph")
        rows[u][v] = min(rows[u].get(v, float("inf")), weight)
    arcs = [(u, v, w) for u, row in enumerate(rows) for v, w in row.items()]
    return arcs, [list(row) for row in rows]

def bellman_ford(n, edges, source, target=None, layered=MODE):
    arcs, adj = normalize_signed(n, edges, source, target)
    inf = float("inf")
    dist, parent = [inf] * n, [None] * n
    passes, scans, relaxations, copied = 0, 0, 0, 0
    detection_scans, propagation_scans = 0, 0
    improvements = []
    if source is not None:
        dist[source] = 0
    for _ in range(max(n - 1, 0)):
        before = dist  # Stable old row when writes go into a copied row.
        next_dist = dist.copy() if layered else dist
        next_parent = parent.copy() if layered else parent
        copied += 2 * n if layered else 0
        changes = 0
        for u, v, weight in arcs:
            scans += 1
            if before[u] == inf:
                continue  # Never invent a route out of an unreachable vertex.
            candidate = before[u] + weight
            if candidate < next_dist[v]:
                next_dist[v] = candidate
                next_parent[v] = u
                relaxations += 1
                changes += 1
        dist, parent = next_dist, next_parent
        passes += 1
        improvements.append(changes)
        if changes == 0:
            break  # A whole unchanged pass is a fixed point.
    affected, queue, seeds = [False] * n, [], []
    for u, v, weight in arcs:
        detection_scans += 1
        if dist[u] != inf and dist[u] + weight < dist[v]:
            if not affected[v]:
                affected[v] = True  # Seed a strict post-bound improvement.
                queue.append(v)
                seeds.append(v)
    head = 0
    while head < len(queue):
        u = queue[head]
        head += 1
        for v in adj[u]:
            propagation_scans += 1
            if not affected[v]:
                affected[v] = True  # Mark a forward descendant.
                queue.append(v)  # Continue forward propagation.
    status = ["unbounded" if affected[v] else "unreachable" if dist[v] == inf else "finite" for v in range(n)]
    distance = ["unbounded" if affected[v] else None if dist[v] == inf else dist[v] for v in range(n)]
    parent = [None if affected[v] else parent[v] for v in range(n)]
    path, path_status = None, "disabled" if target is None else status[target]
    if target is not None and status[target] == "finite":
        path, current = [], target
        while current is not None:
            path.append(current)
            current = parent[current]
        path.reverse()
    return {"distance": distance, "status": status, "parent": parent, "path": path,
            "path_status": path_status, "affected": affected, "seeds": seeds,
            "passes": passes, "scans": scans, "relaxations": relaxations, "copied": copied,
            "detection_scans": detection_scans, "propagation_scans": propagation_scans,
            "improvements": improvements}`;
  const codes = {'in-place': python.replace('MODE', 'False').split('\n'), layered: python.replace('MODE', 'True').split('\n')};
  function record(mode, n, edges, source, target = null) {
    if (!Object.hasOwn(codes, mode)) throw new Error('Choose a Bellman-Ford mode.');
    const g = prepare(n, edges), layered = mode === 'layered';
    if (n === 0 ? source !== null || target !== null : !Number.isInteger(source) || source < 0 || source >= n || target !== null && (!Number.isInteger(target) || target < 0 || target >= n)) throw new Error('Choose existing source/target vertices; use -1 only for empty source or no target.');
    let dist = Array(n).fill(Infinity), parent = Array(n).fill(null), before = dist, nextDist = dist, nextParent = parent;
    const affected = Array(n).fill(false), queue = [], seeds = [], improvements = [];
    let passes = 0, scans = 0, relaxations = 0, copied = 0, detection_scans = 0, propagation_scans = 0, head = 0, changes = 0, current = null, changed = null, phase = 'initialize', context = '', path = null, path_status = 'disabled', status = [], distance = [];
    const r = L.recorder(mode, codes, g, 'Directed signed graph · tentative estimates, then classified route costs');
    const display = row => row.map(d => d === Infinity ? 'None' : d === 'unbounded' ? '−∞' : String(d));
    function emit(line, caption, finished = false) {
      const row = phase === 'relax' ? nextDist : dist, parents = phase === 'relax' ? nextParent : parent;
      const result = {distance, status, parent, path, path_status, affected, seeds, passes, scans, relaxations, copied, detection_scans, propagation_scans, improvements};
      r.emit(line, caption, {phase, passes, scans, relaxations, copied, detection_scans, propagation_scans, dist, before, nextDist, parent: parents, affected, queue, head, seeds, improvements,
        metadata: row.map((d, i) => finished ? status[i] === 'finite' ? `finite d=${distance[i]}` : status[i] : affected[i] ? 'unbounded marked' : `estimate ${d === Infinity ? 'None' : d}`),
        states: row.map((_, i) => i === changed ? 'changing' : i === current ? 'checking' : finished ? 'done' : ''),
        lanes: [
          {label: finished ? 'Final distances · None unreachable, −∞ unbounded' : 'Working distance estimates · not yet classified', values: display(finished ? distance : row), checking: current === null ? [] : [current], changing: changed === null ? [] : [changed]},
          ...(layered && phase === 'relax' ? [{label: 'Frozen previous-pass distances · only read this row', values: display(before)}] : []),
          {label: finished ? 'Finite-route parents · unbounded parents are cleared' : 'Parent candidates · strict improvements only', values: parents.map(K.py)},
          {label: 'Successful improvements per completed pass', values: improvements},
          {label: 'Unbounded vertices · includes downstream vertices, not only cycle members', values: affected.flatMap((yes, v) => yes ? [v] : [])},
          {label: 'Pending propagation queue · outgoing reachability from seeded vertices', values: queue.slice(head)},
          {label: `Requested route · ${path_status}`, values: path ?? ['None']}
        ], variables: `phase=${phase}; completed passes=${passes}\n${context}`, metrics: {'Main edge inspections': scans, 'Strict improvements': relaxations, 'Completed passes': passes, 'Copied row slots': copied, 'Detection inspections': detection_scans, 'Propagation neighbor inspections': propagation_scans}, finished, result: finished ? result : undefined});
    }
    emit('improvements = []', 'Normalize signed duplicate pairs by minimum weight. All routes begin unreachable.');
    if (source !== null) {dist[source] = 0; changed = source; emit('dist[source] = 0', 'The source has a zero-edge route costing 0.'); changed = null;}
    for (let round = 0; round < Math.max(n - 1, 0); round++) {
      phase = 'relax'; before = dist; nextDist = layered ? [...dist] : dist; nextParent = layered ? [...parent] : parent;
      copied += layered ? 2 * n : 0; changes = 0;
      emit('copied += 2 * n if layered else 0', layered ? 'Start a pass with copied write rows. Read only the previous distance row.' : 'Start a full edge pass. Improvements are immediately available to later edges.');
      for (const [u, v, w] of g.edges) {
        scans++; current = u; context = `pass ${round + 1}: edge ${u} → ${v}, weight ${w}`;
        emit('scans += 1', `Inspect ${u} → ${v} with weight ${w}.`);
        if (before[u] === Infinity) {emit('continue  # Never invent a route out of an unreachable vertex.', 'No route reaches the edge source. Skip this edge, even when its weight is negative.'); continue;}
        const candidate = before[u] + w;
        emit('candidate = before[u] + weight', `${before[u]} + (${w}) = ${candidate}; compare with ${nextDist[v] === Infinity ? 'None' : nextDist[v]}.`);
        if (candidate < nextDist[v]) {
          nextDist[v] = candidate; changed = v; emit('next_dist[v] = candidate', 'A strictly cheaper route changes the working distance.');
          nextParent[v] = u; emit('next_parent[v] = u', `Remember ${u} as the route predecessor of ${v}.`);
          relaxations++; changes++; emit('changes += 1', 'Count the strict improvement; equal routes do not replace parents.'); changed = null;
        }
      }
      dist = nextDist; parent = nextParent; phase = 'boundary'; current = null;
      emit('dist, parent = next_dist, next_parent', 'The full pass is complete. Publish the working rows.');
      passes++; improvements.push(changes); emit('improvements.append(changes)', `Pass ${passes} made ${changes} strict improvements.`);
      if (changes === 0) {emit('break  # A whole unchanged pass is a fixed point.', 'Nothing changed across a whole pass. Stop the main passes early.'); break;}
    }
    phase = 'detect'; context = 'Keep final main-pass estimates frozen during the detection scan.';
    emit('affected, queue, seeds = [False] * n, [], []', 'Now check for routes still improvable after the pass bound.');
    for (const [u, v, w] of g.edges) {
      detection_scans++; current = u; emit('detection_scans += 1', `Detection check: ${u} → ${v} of weight ${w}.`);
      if (dist[u] !== Infinity && dist[u] + w < dist[v] && !affected[v]) {
        affected[v] = true; changed = v; emit('affected[v] = True  # Seed a strict post-bound improvement.', 'This reachable strict improvement certifies an affected route. Seed its destination.');
        queue.push(v); seeds.push(v); emit('seeds.append(v)', 'Save this seed for forward propagation. It need not itself list every negative-cycle vertex.'); changed = null;
      }
    }
    phase = 'propagate'; current = null;
    emit('head = 0', 'Follow outgoing edges from the seeded vertices. Every descendant also has no finite minimum.');
    while (head < queue.length) {
      const u = queue[head]; head++; current = u; emit('head += 1', `Process affected vertex ${u}; do not propagate backward against an arrow.`);
      for (const v of g.adj[u]) {
        propagation_scans++; emit('propagation_scans += 1', `Can unbounded cost at ${u} reach ${v}?`);
        if (!affected[v]) {affected[v] = true; changed = v; emit('affected[v] = True  # Mark a forward descendant.', `Mark downstream vertex ${v} unbounded.`); queue.push(v); emit('queue.append(v)  # Continue forward propagation.', 'Enqueue this vertex once for its outgoing edges.'); changed = null;}
      }
    }
    phase = 'classify'; current = null;
    status = dist.map((d, v) => affected[v] ? 'unbounded' : d === Infinity ? 'unreachable' : 'finite');
    distance = dist.map((d, v) => affected[v] ? 'unbounded' : d === Infinity ? null : d);
    parent = parent.map((p, v) => affected[v] ? null : p);
    emit('parent = [None if affected[v] else parent[v] for v in range(n)]', 'Clear unbounded parent candidates; only finite routes have valid shortest-path parents.');
    path_status = target === null ? 'disabled' : status[target];
    emit('path, path_status = None, "disabled" if target is None else status[target]', target === null ? 'No path was requested.' : `Requested target ${target} is ${path_status}.`);
    if (target !== null && status[target] === 'finite') {
      phase = 'path'; path = []; let at = target;
      while (at !== null) {current = at; path.push(at); emit('path.append(current)', `Read finite predecessor chain at vertex ${at}.`); at = parent[at];}
      path.reverse(); emit('path.reverse()', 'Reverse the predecessor walk into a source-to-target route.');
    }
    phase = 'finished'; current = null; changed = null;
    emit('"improvements": improvements}', 'Classified every vertex: finite distance, unreachable, or unbounded. No shortest path is returned for an unbounded target.', true);
    return r.steps;
  }

  const solutions = [
    {title:'Find if Path Exists in Graph',difficulty:'Easy',slug:'find-if-path-exists-in-graph',
      problem:'In an undirected graph, decide whether a route exists from source to destination. With edges [[0,1],[1,2]], source 0 can reach 2. This warm-up uses boolean reachability rather than numeric distances.',
      hints:['Repeated edge passes can spread a reached flag, just as Bellman-Ford spreads distance improvements.','For reachability alone, visit each discovered vertex once with a queue.'],
      brute:'Repeatedly scan every undirected edge and spread reached flags in both directions. At most n−1 full passes are needed, but most scans repeat old work.',
      bruteCode:`def path_exists_brute(n, edges, source, destination):
    reached = [False] * n
    reached[source] = True
    for _ in range(n - 1):
        changed = False
        for u, v in edges:
            if reached[u] != reached[v]:
                reached[u] = reached[v] = True
                changed = True
        if not changed:
            break
    return reached[destination]`,
      bruteCost:'O(V+VE) time including the flag array; O(V) auxiliary space. Each pass can inspect E edges even when only one new vertex becomes reachable.',
      optimal:'Build adjacency lists and use breadth-first search. Mark before enqueueing so every vertex enters the queue at most once. Edge weights are irrelevant because the question only asks whether a route exists.',
      optimalCode:`from collections import deque

def path_exists(n, edges, source, destination):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    seen = {source}
    queue = deque([source])
    while queue:
        u = queue.popleft()
        if u == destination:
            return True
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                queue.append(v)
    return False`,
      optimalCost:'O(V+E) time and auxiliary graph/work storage. BFS visits reached vertices and their adjacency entries once; no repeated full passes are needed.',
      trace:[['Start at 0','queue [0], seen {0}','target 2 not yet reached'],['Visit 0, then 1','discover 1, then 2','queue eventually [2]'],['Visit 2','target found','True']],edges:'Source equals destination returns True even without an edge. An isolated different destination returns False. The problem supplies valid vertex IDs and n ≥ 1.',follow:'Why can Bellman-Ford cost more? It must compare accumulated signed route costs; a reached flag alone cannot prove which route is cheapest.'},
    {title:'Min Cost Climbing Stairs',difficulty:'Easy',slug:'min-cost-climbing-stairs',
      problem:'Each stair has a nonnegative fee. Pay its fee when stepping from it, and move one or two steps; you may start at stair 0 or 1. For [4,9,3], the cheapest way to the position beyond the stairs costs 7.',
      hints:['Treat positions as vertices and moves as forward weighted edges.','Both predecessors of a position are earlier, so a single forward order is enough.'],
      brute:'Recursively explore both allowed moves from each starting stair. Repeated suffix choices are solved many times.',
      bruteCode:`def stair_cost_brute(cost):
    def walk(i):
        if i >= len(cost):
            return 0
        return cost[i] + min(walk(i + 1), walk(i + 2))
    return min(walk(0), walk(1))`,
      bruteCost:'O(2ⁿ) time is a coarse exponential upper bound; O(n) call-stack space. This is a small-input baseline, not a practical large-input solution.',
      optimal:'Use the forward order of this acyclic graph. The cheapest price to reach position i is the smaller of reaching i−1 and paying that stair, or reaching i−2 and paying that stair. Keep only the last two results.',
      optimalCode:`def stair_cost(cost):
    two_back = one_back = 0  # Starting at position 0 or 1 costs nothing.
    for i in range(2, len(cost) + 1):
        current = min(one_back + cost[i - 1], two_back + cost[i - 2])
        two_back, one_back = one_back, current
    return one_back`,
      optimalCost:'O(n) time and O(1) auxiliary space. Each forward state is computed once; repeated full-edge passes are unnecessary for an acyclic ordered graph.',
      trace:[['Reach positions 0 or 1','both initial costs 0','no fee paid yet'],['Reach 2','min(0+9, 0+4)','4'],['Reach 3 (top)','min(4+3, 0+9)','7']],edges:'The official problem has at least two stairs. Zero fees and equal routes work; input is preserved. Recursive depth limits are another reason to use the iterative version.',follow:'If edges could point backward, why would this one-pass order fail? A predecessor might improve after the vertex was processed.'},
    {title:'Cheapest Flights Within K Stops',difficulty:'Medium',slug:'cheapest-flights-within-k-stops',
      problem:'Find the cheapest directed flight route with at most k intermediate stops, hence at most k+1 flight edges. With 0→1 costing 3, 1→2 costing 4, and 0→2 costing 12, k=0 permits only the direct route costing 12.',
      hints:['Stops and flight edges differ by one.','An improvement made during this round must not fund a second flight in the same round.'],
      brute:'Explore every flight sequence within the edge budget, including routes that revisit a city. The depth cap makes the search finite, but branching repeats many states.',
      bruteCode:`def cheapest_flight_brute(n, flights, src, dst, k):
    adj = [[] for _ in range(n)]
    for u, v, price in flights:
        adj[u].append((v, price))
    def walk(u, remaining):
        if u == dst:
            return 0
        if remaining == 0:
            return float("inf")
        return min((price + walk(v, remaining - 1) for v, price in adj[u]), default=float("inf"))
    answer = walk(src, k + 1)
    return -1 if answer == float("inf") else answer`,
      bruteCost:'A coarse O(V+E+(Δ+1)^(k+1)) time bound, where Δ is maximum outgoing degree. O(V+E+k) auxiliary space includes adjacency and calls; use this only for small examples.',
      optimal:'Run k+1 frozen-row relaxation rounds. Before round i, old stores the cheapest route using at most i−1 flights; next_cost starts as its copy to allow fewer flights. Every candidate reads old, so no route uses two new flights in one round.',
      optimalCode:`def cheapest_flight(n, flights, src, dst, k):
    costs = [float("inf")] * n
    costs[src] = 0
    for _ in range(k + 1):
        old = costs
        next_cost = costs.copy()
        for u, v, price in flights:
            if old[u] != float("inf"):
                next_cost[v] = min(next_cost[v], old[u] + price)
        costs = next_cost
    return -1 if costs[dst] == float("inf") else costs[dst]`,
      optimalCost:'O((k+1)(V+E)) time including each copied V-item row, and O(V) auxiliary space. Only two distance rows coexist; flight prices are nonnegative under the problem contract.',
      trace:[['Start','[0, ∞, ∞]','zero flight edges'],['Round 1, k=0','0→1 gives 3; 0→2 gives 12','old[1] is still ∞'],['Finish','ignore 1→2 as a second flight','12'],['Allow k=1 instead','a second round uses old[1]=3','7']],edges:'k=0 means direct flight only. No legal route returns -1. A cheaper route with too many flights is invalid; do not reuse an in-place relaxation pass for a strict hop budget.',follow:'Can a single cheapest-price-per-city heap state handle the stop constraint? Price alone loses the flights-used state; expand the state or keep the layered method.'},
    {title:'Network Delay Time',difficulty:'Medium',slug:'network-delay-time',
      problem:'A signal starts at one vertex in a directed network with nonnegative edge delays. Return when every vertex has received it, or -1 if some never does. This problem uses vertex labels 1 through n.',
      hints:['The answer is the largest finite shortest arrival time.','Nonnegative delays allow Dijkstra; use Bellman-Ford as a direct baseline and compare the assumptions.'],
      brute:'Use repeated in-place edge relaxation from the source. This supports a broader signed-weight idea, but this particular problem never needs negative weights.',
      bruteCode:`def network_delay_brute(times, n, start):
    dist = [float("inf")] * n
    dist[start - 1] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, delay in times:
            candidate = dist[u - 1] + delay
            if candidate < dist[v - 1]:
                dist[v - 1] = candidate
                changed = True
        if not changed:
            break
    answer = max(dist)
    return -1 if answer == float("inf") else answer`,
      bruteCost:'O(V+VE) time and O(V) auxiliary space. Repeated scans are correct for these nonnegative delays but can do substantially more work than selecting cheap live routes.',
      optimal:'Use a binary min-heap of tentative arrivals. Skip a popped entry when its distance is obsolete. With nonnegative delays, every live minimum can safely scan its outgoing edges.',
      optimalCode:`from heapq import heappush, heappop

def network_delay(times, n, start):
    adj = [[] for _ in range(n)]
    for u, v, delay in times:
        adj[u - 1].append((v - 1, delay))
    dist = [float("inf")] * n
    dist[start - 1] = 0
    heap = [(0, start - 1)]
    while heap:
        distance, u = heappop(heap)
        if distance != dist[u]:
            continue
        for v, delay in adj[u]:
            candidate = distance + delay
            if candidate < dist[v]:
                dist[v] = candidate
                heappush(heap, (candidate, v))
    answer = max(dist)
    return -1 if answer == float("inf") else answer`,
      optimalCost:'O(V+E log(E+2)) upper-bound time for this lazy heap, with O(V+E) adjacency and heap space. This improvement relies on nonnegative delays, unlike Bellman-Ford.',
      trace:[['Source 1; edges 1→2(6),1→3(2),3→2(1)','arrivals begin [0,∞,∞]','source gets signal at 0'],['Use vertex 3','route 1→3→2 costs 3','arrivals [0,3,2]'],['Take maximum','last arrival is 3','return 3']],edges:'Zero delays work. An isolated vertex makes the answer -1. Convert 1-based input labels carefully; do not add 1 to time distances.',follow:'If negative delays were meaningful, what would change? Dijkstra’s settlement proof would fail; a negative-cycle policy would also become necessary.'},
    {title:'Minimum Cost to Reach Destination in Time',difficulty:'Hard',slug:'minimum-cost-to-reach-destination-in-time',
      problem:'Undirected roads take positive integer travel times. Pay a vertex fee on each visit, including the start; minimize total fees from 0 to n−1 within max_time. Keeping only the cheapest fee at a vertex loses the time information.',
      hints:['A lower fee may arrive too late; time must be part of the state.','Every road takes positive time. Process exact arrival times in increasing order, reading only earlier times.'],
      brute:'Enumerate walks while enough travel time remains. Positive road durations bound recursion depth, but many different walks repeat the same (vertex, time) state.',
      bruteCode:`def timed_cost_brute(max_time, edges, fees):
    adj = [[] for _ in fees]
    for u, v, duration in edges:
        adj[u].append((v, duration))
        adj[v].append((u, duration))
    def walk(u, remaining):
        if u == len(fees) - 1:
            return fees[u]
        return fees[u] + min((walk(v, remaining - duration)
            for v, duration in adj[u] if duration <= remaining), default=float("inf"))
    answer = walk(0, max_time)
    return -1 if answer == float("inf") else answer`,
      bruteCost:'A coarse O(V+E+(Δ+1)^T) worst-case time bound for budget T and maximum degree Δ; O(V+E+T) auxiliary adjacency/call storage. All fees are nonnegative and durations are positive; this is a small-input reference.',
      optimal:'Expand a state to (arrival time, vertex). Let dp[t][v] be the least fee for arriving at v at exactly t; a road of duration d reads the earlier row t−d. This is relaxation on an acyclic time-expanded graph, with no chance of spending multiple time units for free.',
      optimalCode:`def timed_cost(max_time, edges, fees):
    inf = float("inf")
    dp = [[inf] * len(fees) for _ in range(max_time + 1)]
    dp[0][0] = fees[0]
    for time in range(1, max_time + 1):
        for u, v, duration in edges:
            if duration <= time:
                dp[time][v] = min(dp[time][v], dp[time - duration][u] + fees[v])
                dp[time][u] = min(dp[time][u], dp[time - duration][v] + fees[u])
    answer = min(row[-1] for row in dp)
    return -1 if answer == inf else answer`,
      optimalCost:'O((T+1)V+TE) time including initialization and edge scans; O((T+1)V) auxiliary storage. Time-budget-dependent DP replaces exponentially repeated walks; it is not universally the best option when T is huge.',
      trace:[['Roads 0—1(2),1—2(2),0—2(5); fees [2,8,3]','T=4; start dp[0][0]=2','start fee is included'],['Arrive at 1 at time 2','2+8','fee 10'],['Arrive at 2 at time 4','10+3','fee 13'],['Increase T to 5','direct road becomes feasible','fee 5']],edges:'Take the minimum over all allowed arrival times, not only exactly T. Positive durations prevent same-row cycles. Parallel roads with different times cannot be collapsed merely by choosing the lower fee.',follow:'Why not keep only the cheapest fee for each city? A more expensive route may arrive earlier and leave time for the remaining roads; the state needs both fee and time.'}
  ];
  const practice = [
    ['Find the Town Judge','Easy','find-the-town-judge','Directed-degree warm-up'],
    ['Find Center of Star Graph','Easy','find-center-of-star-graph','Read the graph contract'],
    ['Find the City With the Smallest Number of Neighbors at a Threshold Distance','Medium','find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance','All-source route costs'],
    ['Path with Maximum Probability','Medium','path-with-maximum-probability','Different path-combination rule'],
    ['Path With Minimum Effort','Medium','path-with-minimum-effort','Minimax route cost'],
    ['Number of Ways to Arrive at Destination','Medium','number-of-ways-to-arrive-at-destination','Distance versus route counting'],
    ['Shortest Path in Binary Matrix','Medium','shortest-path-in-binary-matrix','Unit edges favor BFS'],
    ['Minimum Genetic Mutation','Medium','minimum-genetic-mutation','Build the correct state graph'],
    ['Minimum Cost to Make at Least One Valid Path in a Grid','Hard','minimum-cost-to-make-at-least-one-valid-path-in-a-grid','Zero/one edge costs'],
    ['Swim in Rising Water','Hard','swim-in-rising-water','Monotone route threshold']
  ];
  const quiz = [
    {question:'Why are V−1 full edge passes enough to obtain finite shortest routes?',options:['Every vertex has exactly V−1 outgoing edges','A finite optimal route can be chosen without repeated vertices','Every pass settles exactly one vertex'],correct:1,why:'A finite optimum can discard nonnegative cycles and use at most V−1 edges. In-place passes may propagate farther than one edge in a pass.'},
    {question:'Which negative cycle matters to a single-source query?',options:['Every negative cycle anywhere in the graph','Only a cycle directly touching the source','A negative cycle reachable from the source'],correct:2,why:'The source must first reach the cycle. Only vertices reachable onward from such a cycle become unbounded; other finite branches can remain valid.'},
    {question:'Why does a strict flight-edge budget require frozen-row reads?',options:['In-place updates could chain several flights in one round','Copying makes all algorithms constant time','It sorts the input edges'],correct:0,why:'Each round must add at most one edge to the previous round. A freshly written same-round value would illegally use another flight.'},
    {question:'A negative cycle is reachable, but target t is not reachable from that cycle. What can happen?',options:['Every target must return unbounded','t may still have a finite shortest path','The graph must be rejected as invalid input'],correct:1,why:'Unbounded cost propagates forward along directed edges from affected seeds. A different branch can still have a finite minimum.'},
    {question:'When is early stopping justified?',options:['An individual edge does not improve','The target first becomes reachable','A complete main pass makes no improvement'],correct:2,why:'A full unchanged pass leaves every relaxation unable to improve, so later identical passes cannot help. First discovery is only a tentative route.'}
  ];
  const modes = {'in-place':{fields:['n','edges','source','target']},layered:{fields:['n','edges','source','target']}};
  const samples = [
    {label:'Negative edge, finite route',mode:'in-place',values:{n:'6',edges:'[[0,1,4],[0,2,5],[1,2,-3],[2,3,2],[1,4,6],[3,4,1]]',source:'0',target:'4'}},
    {label:'Reachable cycle, safe target',mode:'layered',values:{n:'6',edges:'[[0,1,2],[1,2,-4],[2,1,1],[2,3,2],[0,4,7]]',source:'0',target:'4'}},
    {label:'Unreachable negative cycle',mode:'in-place',values:{n:'5',edges:'[[0,1,3],[2,3,-2],[3,2,1]]',source:'0',target:'3'}},
    {label:'Empty signed graph',mode:'in-place',values:{n:'0',edges:'[]',source:'-1',target:'-1'}}
  ];
  window.BellmanFordLesson = {codes, record, validate, prepare, parseEdges:L.parseEdges, solutions, practice, quiz, modes, samples};
  function boot() {K.mount({id:'bellman-ford',codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){
    const n=read('n',text=>K.integer(text,0,8));
    const edges=read('edges',text=>{const parsed=L.parseEdges(text);validate(n,parsed);return parsed;});
    return record(mode,n,edges,read('source',text=>L.start(text,n,false)),read('target',text=>L.start(text,n)));
  }});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
