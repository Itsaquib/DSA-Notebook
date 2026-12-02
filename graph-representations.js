(() => {
  'use strict';const K=window.DSALesson,G=window.StructureView;
  function parseCommands(text){const raw=String(text).trim();if(raw==='[]')return[];if(!raw)throw new Error('Enter graph commands, or [] for none.');return raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean).map(s=>{const p=s.split(/\s+/),op=p.shift();if(!['add','remove','has','neighbors','count'].includes(op)||p.length!==(['neighbors','count'].includes(op)?1:2)||p.some(x=>! /^-?\d+$/.test(x)))throw new Error('Use add/remove/has u v; neighbors/count u.');return[op,...p.map(Number)];});}
  function validate(n,edges,commands){G.validateGraph(n,edges);if(!Array.isArray(commands)||commands.length>20||commands.some(c=>!Array.isArray(c)||!['add','remove','has','neighbors','count'].includes(c[0])||c.length!==(['neighbors','count'].includes(c[0])?2:3)||c.slice(1).some(v=>!Number.isInteger(v)||v<0||v>=n))){const e=new Error('Use up to 20 commands with existing vertex IDs 0..n-1. Empty graphs accept no vertex commands.');e.field='commands';throw e;}}
  function record(mode,n,edges,commands){if(!['list-undirected','list-directed','matrix-undirected','matrix-directed'].includes(mode))throw new Error('Choose a graph representation and direction.');validate(n,edges,commands);const matrix=mode.startsWith('matrix'),directed=mode.endsWith('-directed'),rows=Array.from({length:n},()=>matrix?Array(n).fill(0):[]),steps=[],outputs=[];let probes=0,writes=0,current=null,other=null,context='initial allocation';
    function edgeList(){const list=[];for(let u=0;u<n;u++)for(const v of neighbors(u))if(directed||u<=v)list.push([u,v]);return list;}
    function neighbors(u){return matrix?rows[u].flatMap((x,v)=>x?[v]:[]):[...rows[u]];}
    function emit(line,caption,changing=false,finished=false){const result={rows,outputs,probes,writes},view=G.graphView(n,edgeList(),directed,rows.map((_,u)=>'adjacent '+neighbors(u).length),rows.map((_,u)=>finished?'done':u===current||u===other?(changing?'changing':'checking'):''),'Stored graph edges · '+(directed?'arrows are directed':'undirected links')+'; row writes may be transient');K.capture(steps,codes[mode],line,{array:[],rows,outputs,probes,writes,finished,result:finished?result:undefined,caption,variables:context,view,table:{caption:matrix?'Actual adjacency matrix · row is FROM, column is TO':'Actual adjacency lists · insertion order; returned lists are copies',headers:matrix?['from / to',...rows.map((_,i)=>String(i))]:['Vertex','Neighbor IDs'],rows:rows.map((row,u)=>matrix?[u,...row]:[u,JSON.stringify(row)])},metrics:{'Primary membership probes':probes,'Edge-entry writes (not shift work)':writes,'Live stored neighbor entries':rows.reduce((a,row)=>a+(matrix?row.reduce((s,x)=>s+x,0):row.length),0)},lanes:[{label:'Command answers · neighbor lists are independent snapshots',values:outputs.map(K.py),emptyMessage:'No command answered yet'}]});}
    function locate(u,v){current=u;other=v;if(matrix){probes++;emit('self.probes += 1  # direct cell probe','Probe one matrix cell.');return rows[u][v]?v:-1;}for(let i=0;i<rows[u].length;i++){probes++;emit('self.probes += 1  # primary list comparison',`Compare requested vertex ${v} with row entry ${rows[u][i]}.`);if(rows[u][i]===v)return i;}return-1;}
    function add(u,v){if(locate(u,v)!==-1){emit('return False  # duplicate edge','A simple graph ignores a repeated edge.');return false;}if(matrix)rows[u][v]=1;else rows[u].push(v);writes++;emit('self.writes += 1  # forward edge entry','Store the forward entry.',true);if(!directed&&u!==v){if(matrix)rows[v][u]=1;else rows[v].push(u);writes++;emit('self.writes += 1  # reverse edge entry','Mirror an undirected edge; a self-loop uses only one entry.',true);}return true;}
    function remove(u,v){const index=locate(u,v);if(index===-1){emit('return False  # absent edge','An absent edge leaves storage unchanged.');return false;}if(matrix)rows[u][v]=0;else rows[u].splice(index,1);writes++;emit('self.writes += 1  # remove forward entry','Remove the forward entry; list removal can shift later entries.',true);if(!directed&&u!==v){if(matrix)rows[v][u]=0;else rows[v].splice(rows[v].indexOf(u),1);writes++;emit('self.writes += 1  # remove reverse entry','Remove the matching reverse entry too.',true);}return true;}
    emit('graph, outputs = Graph(n, directed, matrix), []','Allocate all V rows, including isolated vertices; matrix initializes V² cells.');for(const[u,v]of edges){context=`initial add ${u} ${v}`;add(u,v);}
    for(const[op,u,v]of commands){context=`${op} ${u}${v===undefined?'':' '+v}`;current=u;other=v??null;let result;if(op==='add')result=add(u,v);else if(op==='remove')result=remove(u,v);else if(op==='has')result=locate(u,v)!==-1;else if(op==='neighbors')result=neighbors(u);else result=neighbors(u).length;outputs.push(result);emit('outputs.append(result)','Command complete; stored rows and returned answers are distinct.');}
    current=null;other=null;emit('"probes": graph.probes, "writes": graph.writes}','Run complete; row ordering may differ between lists and matrices.',false,true);return steps;
  }
  const codes={
  "list-undirected": [
    "class Graph:",
    "    def __init__(self, n, directed=False, matrix=False):",
    "        self.n, self.directed, self.matrix = n, directed, matrix",
    "        self.rows = [[0] * n for _ in range(n)] if matrix else [[] for _ in range(n)]",
    "        self.probes, self.writes = 0, 0",
    "",
    "    def locate(self, u, v):",
    "        if self.matrix:",
    "            self.probes += 1  # direct cell probe",
    "            return v if self.rows[u][v] else -1",
    "        for index, neighbor in enumerate(self.rows[u]):",
    "            self.probes += 1  # primary list comparison",
    "            if neighbor == v:",
    "                return index",
    "        return -1",
    "",
    "    def add(self, u, v):",
    "        if self.locate(u, v) != -1:",
    "            return False  # duplicate edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 1",
    "        else:",
    "            self.rows[u].append(v)",
    "        self.writes += 1  # forward edge entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 1",
    "            else:",
    "                self.rows[v].append(u)",
    "            self.writes += 1  # reverse edge entry",
    "        return True",
    "",
    "    def remove(self, u, v):",
    "        index = self.locate(u, v)",
    "        if index == -1:",
    "            return False  # absent edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 0",
    "        else:",
    "            self.rows[u].pop(index)",
    "        self.writes += 1  # remove forward entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 0",
    "            else:",
    "                self.rows[v].remove(u)",
    "            self.writes += 1  # remove reverse entry",
    "        return True",
    "",
    "    def neighbors(self, u):",
    "        if self.matrix:",
    "            return [v for v in range(self.n) if self.rows[u][v]]",
    "        return list(self.rows[u])  # independent output, insertion order",
    "",
    "def run_graph(n, edges, commands, directed=False, matrix=False):",
    "    graph, outputs = Graph(n, directed, matrix), []",
    "    for u, v in edges:",
    "        graph.add(u, v)",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"add\":",
    "            result = graph.add(*args)",
    "        elif op == \"remove\":",
    "            result = graph.remove(*args)",
    "        elif op == \"has\":",
    "            result = graph.locate(*args) != -1",
    "        elif op == \"neighbors\":",
    "            result = graph.neighbors(*args)",
    "        else:",
    "            result = len(graph.neighbors(*args))  # distinct adjacent vertices",
    "        outputs.append(result)",
    "    return {\"rows\": graph.rows, \"outputs\": outputs,",
    "            \"probes\": graph.probes, \"writes\": graph.writes}"
  ],
  "list-directed": [
    "class Graph:",
    "    def __init__(self, n, directed=False, matrix=False):",
    "        self.n, self.directed, self.matrix = n, directed, matrix",
    "        self.rows = [[0] * n for _ in range(n)] if matrix else [[] for _ in range(n)]",
    "        self.probes, self.writes = 0, 0",
    "",
    "    def locate(self, u, v):",
    "        if self.matrix:",
    "            self.probes += 1  # direct cell probe",
    "            return v if self.rows[u][v] else -1",
    "        for index, neighbor in enumerate(self.rows[u]):",
    "            self.probes += 1  # primary list comparison",
    "            if neighbor == v:",
    "                return index",
    "        return -1",
    "",
    "    def add(self, u, v):",
    "        if self.locate(u, v) != -1:",
    "            return False  # duplicate edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 1",
    "        else:",
    "            self.rows[u].append(v)",
    "        self.writes += 1  # forward edge entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 1",
    "            else:",
    "                self.rows[v].append(u)",
    "            self.writes += 1  # reverse edge entry",
    "        return True",
    "",
    "    def remove(self, u, v):",
    "        index = self.locate(u, v)",
    "        if index == -1:",
    "            return False  # absent edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 0",
    "        else:",
    "            self.rows[u].pop(index)",
    "        self.writes += 1  # remove forward entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 0",
    "            else:",
    "                self.rows[v].remove(u)",
    "            self.writes += 1  # remove reverse entry",
    "        return True",
    "",
    "    def neighbors(self, u):",
    "        if self.matrix:",
    "            return [v for v in range(self.n) if self.rows[u][v]]",
    "        return list(self.rows[u])  # independent output, insertion order",
    "",
    "def run_graph(n, edges, commands, directed=True, matrix=False):",
    "    graph, outputs = Graph(n, directed, matrix), []",
    "    for u, v in edges:",
    "        graph.add(u, v)",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"add\":",
    "            result = graph.add(*args)",
    "        elif op == \"remove\":",
    "            result = graph.remove(*args)",
    "        elif op == \"has\":",
    "            result = graph.locate(*args) != -1",
    "        elif op == \"neighbors\":",
    "            result = graph.neighbors(*args)",
    "        else:",
    "            result = len(graph.neighbors(*args))  # distinct adjacent vertices",
    "        outputs.append(result)",
    "    return {\"rows\": graph.rows, \"outputs\": outputs,",
    "            \"probes\": graph.probes, \"writes\": graph.writes}"
  ],
  "matrix-undirected": [
    "class Graph:",
    "    def __init__(self, n, directed=False, matrix=False):",
    "        self.n, self.directed, self.matrix = n, directed, matrix",
    "        self.rows = [[0] * n for _ in range(n)] if matrix else [[] for _ in range(n)]",
    "        self.probes, self.writes = 0, 0",
    "",
    "    def locate(self, u, v):",
    "        if self.matrix:",
    "            self.probes += 1  # direct cell probe",
    "            return v if self.rows[u][v] else -1",
    "        for index, neighbor in enumerate(self.rows[u]):",
    "            self.probes += 1  # primary list comparison",
    "            if neighbor == v:",
    "                return index",
    "        return -1",
    "",
    "    def add(self, u, v):",
    "        if self.locate(u, v) != -1:",
    "            return False  # duplicate edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 1",
    "        else:",
    "            self.rows[u].append(v)",
    "        self.writes += 1  # forward edge entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 1",
    "            else:",
    "                self.rows[v].append(u)",
    "            self.writes += 1  # reverse edge entry",
    "        return True",
    "",
    "    def remove(self, u, v):",
    "        index = self.locate(u, v)",
    "        if index == -1:",
    "            return False  # absent edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 0",
    "        else:",
    "            self.rows[u].pop(index)",
    "        self.writes += 1  # remove forward entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 0",
    "            else:",
    "                self.rows[v].remove(u)",
    "            self.writes += 1  # remove reverse entry",
    "        return True",
    "",
    "    def neighbors(self, u):",
    "        if self.matrix:",
    "            return [v for v in range(self.n) if self.rows[u][v]]",
    "        return list(self.rows[u])  # independent output, insertion order",
    "",
    "def run_graph(n, edges, commands, directed=False, matrix=True):",
    "    graph, outputs = Graph(n, directed, matrix), []",
    "    for u, v in edges:",
    "        graph.add(u, v)",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"add\":",
    "            result = graph.add(*args)",
    "        elif op == \"remove\":",
    "            result = graph.remove(*args)",
    "        elif op == \"has\":",
    "            result = graph.locate(*args) != -1",
    "        elif op == \"neighbors\":",
    "            result = graph.neighbors(*args)",
    "        else:",
    "            result = len(graph.neighbors(*args))  # distinct adjacent vertices",
    "        outputs.append(result)",
    "    return {\"rows\": graph.rows, \"outputs\": outputs,",
    "            \"probes\": graph.probes, \"writes\": graph.writes}"
  ],
  "matrix-directed": [
    "class Graph:",
    "    def __init__(self, n, directed=False, matrix=False):",
    "        self.n, self.directed, self.matrix = n, directed, matrix",
    "        self.rows = [[0] * n for _ in range(n)] if matrix else [[] for _ in range(n)]",
    "        self.probes, self.writes = 0, 0",
    "",
    "    def locate(self, u, v):",
    "        if self.matrix:",
    "            self.probes += 1  # direct cell probe",
    "            return v if self.rows[u][v] else -1",
    "        for index, neighbor in enumerate(self.rows[u]):",
    "            self.probes += 1  # primary list comparison",
    "            if neighbor == v:",
    "                return index",
    "        return -1",
    "",
    "    def add(self, u, v):",
    "        if self.locate(u, v) != -1:",
    "            return False  # duplicate edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 1",
    "        else:",
    "            self.rows[u].append(v)",
    "        self.writes += 1  # forward edge entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 1",
    "            else:",
    "                self.rows[v].append(u)",
    "            self.writes += 1  # reverse edge entry",
    "        return True",
    "",
    "    def remove(self, u, v):",
    "        index = self.locate(u, v)",
    "        if index == -1:",
    "            return False  # absent edge",
    "        if self.matrix:",
    "            self.rows[u][v] = 0",
    "        else:",
    "            self.rows[u].pop(index)",
    "        self.writes += 1  # remove forward entry",
    "        if not self.directed and u != v:",
    "            if self.matrix:",
    "                self.rows[v][u] = 0",
    "            else:",
    "                self.rows[v].remove(u)",
    "            self.writes += 1  # remove reverse entry",
    "        return True",
    "",
    "    def neighbors(self, u):",
    "        if self.matrix:",
    "            return [v for v in range(self.n) if self.rows[u][v]]",
    "        return list(self.rows[u])  # independent output, insertion order",
    "",
    "def run_graph(n, edges, commands, directed=True, matrix=True):",
    "    graph, outputs = Graph(n, directed, matrix), []",
    "    for u, v in edges:",
    "        graph.add(u, v)",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"add\":",
    "            result = graph.add(*args)",
    "        elif op == \"remove\":",
    "            result = graph.remove(*args)",
    "        elif op == \"has\":",
    "            result = graph.locate(*args) != -1",
    "        elif op == \"neighbors\":",
    "            result = graph.neighbors(*args)",
    "        else:",
    "            result = len(graph.neighbors(*args))  # distinct adjacent vertices",
    "        outputs.append(result)",
    "    return {\"rows\": graph.rows, \"outputs\": outputs,",
    "            \"probes\": graph.probes, \"writes\": graph.writes}"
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
    "follow": "For a shortest unweighted path use a FIFO queue and parent links, not an arbitrary stack."
  },
  {
    "fn": "provinces",
    "title": "Number of Provinces",
    "difficulty": "Medium",
    "slug": "number-of-provinces",
    "problem": "Given a square symmetric connectivity matrix, count connected components; every vertex belongs to one province.",
    "brute": "Repeatedly merge component labels across connected matrix entries.",
    "bruteCode": "def provinces(matrix):\n    n, labels = len(matrix), list(range(len(matrix)))\n    for u in range(n):\n        for v in range(n):\n            if matrix[u][v] and labels[u] != labels[v]:\n                old,new = labels[v],labels[u]\n                labels = [new if x == old else x for x in labels]\n    return len(set(labels))",
    "bruteCost": "O(n³) worst-case time and O(n) labels/temporary storage.",
    "optimal": "Start a traversal from each unseen vertex; scanning its matrix row finds all adjacent vertices.",
    "optimalCode": "def provinces(matrix):\n    n, seen, answer = len(matrix), set(), 0\n    for start in range(n):\n        if start in seen:\n            continue\n        answer += 1\n        seen.add(start)\n        stack = [start]\n        while stack:\n            u = stack.pop()\n            for v in range(n):\n                if matrix[u][v] and v not in seen:\n                    seen.add(v)\n                    stack.append(v)\n    return answer",
    "optimalCost": "O(n²) time because every visited vertex scans a full row, O(n) extra state; matrix input storage is separate.",
    "hints": [
      "Repeatedly merge component labels across connected matrix entries.",
      "Start a traversal from each unseen vertex; scanning its matrix row finds all adjacent vertices."
    ],
    "trace": [
      [
        "[[1,1,0],[1,1,0],[0,0,1]]",
        "Traversal from0 marks0,1",
        "one province"
      ],
      [
        "Start2 remains unseen",
        "Second traversal starts",
        "two provinces"
      ]
    ],
    "edges": "All isolated, fully connected, empty extension returns0. Symmetry is required; directed components have different meanings.",
    "follow": "Adjacency lists can make sparse traversal O(V+E); converting a dense matrix still reads n² cells."
  },
  {
    "fn": "all_rooms",
    "title": "Keys and Rooms",
    "difficulty": "Medium",
    "slug": "keys-and-rooms",
    "problem": "Room0 is open, and room u lists directed keys to other rooms. Decide whether every room can be entered.",
    "brute": "Keep scanning all reached rooms for new keys until no new room appears.",
    "bruteCode": "def all_rooms(rooms):\n    if not rooms:\n        return True\n    seen = {0}\n    while True:\n        old = len(seen)\n        for u in list(seen):\n            seen.update(rooms[u])\n        if len(seen) == old:\n            return len(seen) == len(rooms)",
    "bruteCost": "O(V(V+E)) coarse expected upper bound; O(V) reached/copy storage.",
    "optimal": "Use the supplied directed adjacency lists directly and process each newly reached room once.",
    "optimalCode": "def all_rooms(rooms):\n    if not rooms:\n        return True\n    seen, stack = {0}, [0]\n    while stack:\n        for v in rooms[stack.pop()]:\n            if v not in seen:\n                seen.add(v)\n                stack.append(v)\n    return len(seen) == len(rooms)",
    "optimalCost": "O(V+E) expected time and O(V) extra state beyond supplied adjacency lists. No reverse keys are invented.",
    "hints": [
      "Keep scanning all reached rooms for new keys until no new room appears.",
      "Use the supplied directed adjacency lists directly and process each newly reached room once."
    ],
    "trace": [
      [
        "[[1],[2],[3],[]]",
        "Keys form directed chain0→1→2→3",
        "True"
      ],
      [
        "[[1],[],[0]]",
        "Key2→0 does not allow0→2",
        "False"
      ]
    ],
    "edges": "One room, repeated keys, cycles and self keys; labels are valid room indices. Empty input is a True extension.",
    "follow": "A locked-room dependency requiring all keys is a different problem from needing any incoming key."
  },
  {
    "fn": "bridges",
    "title": "Critical Connections in a Network",
    "difficulty": "Hard",
    "slug": "critical-connections-in-a-network",
    "problem": "In a simple undirected graph on 0..n-1, return edges whose removal increases the number of components, as sorted endpoint pairs. The code also handles disconnected inputs.",
    "brute": "Remove each edge in turn and test whether its endpoints are still connected.",
    "bruteCode": "def bridges(n, edges):\n    answer = []\n    for skip,(start,target) in enumerate(edges):\n        adj = [[] for _ in range(n)]\n        for i,(u,v) in enumerate(edges):\n            if i != skip:\n                adj[u].append(v)\n                adj[v].append(u)\n        seen, stack = {start}, [start]\n        while stack:\n            for v in adj[stack.pop()]:\n                if v not in seen:\n                    seen.add(v)\n                    stack.append(v)\n        if target not in seen:\n            answer.append(sorted((start,target)))\n    return sorted(answer)",
    "bruteCost": "O(E(V+E)) time, O(V+E) rebuilt graph/state plus up to O(E) returned edges.",
    "optimal": "Use explicit DFS frames with discovery timestamps. low[u] is the earliest discovery reachable through descendants and at most one back edge; finish a child before testing low[child] > discovery[parent].",
    "optimalCode": "def bridges(n, edges):\n    adj = [[] for _ in range(n)]\n    for u,v in edges:\n        adj[u].append(v)\n        adj[v].append(u)\n    discovery, low, clock, answer = [-1]*n, [0]*n, 0, []\n    for root in range(n):\n        if discovery[root] != -1:\n            continue\n        discovery[root] = low[root] = clock\n        clock += 1\n        stack = [(root,-1,iter(adj[root]))]\n        while stack:\n            u,parent,neighbors = stack[-1]\n            v = next(neighbors,None)\n            if v is None:\n                stack.pop()  # Finish this frame before its parent resumes.\n                if parent != -1:\n                    low[parent] = min(low[parent],low[u])\n                    if low[u] > discovery[parent]:\n                        answer.append(sorted((parent,u)))\n            elif v == parent:\n                continue\n            elif discovery[v] == -1:\n                discovery[v] = low[v] = clock\n                clock += 1\n                stack.append((v,u,iter(adj[v])))\n            else:\n                low[u] = min(low[u],discovery[v])\n    return sorted(answer)",
    "optimalCost": "O(V+E+B log B) time including sorting B returned bridges; O(V+E) graph/state/explicit DFS frames plus output. Iterative frames avoid the Python recursion limit on a long chain.",
    "hints": [
      "Remove each edge in turn and test whether its endpoints are still connected.",
      "DFS timestamps record discovery order; low[u] is the earliest discovery reachable through descendants and at most one back edge. A child edge is a bridge exactly when low[child] > discovery[parent]."
    ],
    "trace": [
      [
        "Triangle0-1-2-0 with tail1-3",
        "Triangle has alternate routes",
        "No triangle edge is a bridge"
      ],
      [
        "low[3] exceeds discovery[1]",
        "No back route bypasses1-3",
        "return [[1,3]]"
      ]
    ],
    "edges": "Simple graph precondition excludes parallel edges; loops are never bridges, disconnected roots are visited separately.",
    "follow": "This is an advanced DFS preview. A multigraph needs parent edge identities so a second parallel parent edge is not skipped."
  }
];
  const practice=[
  [
    "Find Center of Star Graph",
    "Easy",
    "find-center-of-star-graph",
    "Explain the invariant and state the input contract"
  ],
  [
    "Find if Path Exists in Graph",
    "Easy",
    "find-if-path-exists-in-graph",
    "Explain the invariant and state the input contract"
  ],
  [
    "Find the Town Judge",
    "Easy",
    "find-the-town-judge",
    "Incoming versus outgoing incidence"
  ],
  [
    "Number of Provinces",
    "Medium",
    "number-of-provinces",
    "Explain the invariant and state the input contract"
  ],
  [
    "Keys and Rooms",
    "Medium",
    "keys-and-rooms",
    "Explain the invariant and state the input contract"
  ],
  [
    "Find Smallest Set of Vertices to Reach All Nodes",
    "Medium",
    "minimum-number-of-vertices-to-reach-all-nodes",
    "Indegree0 in a DAG"
  ],
  [
    "Clone Graph",
    "Medium",
    "clone-graph",
    "Node identity needs a clone map"
  ],
  [
    "Redundant Connection",
    "Medium",
    "redundant-connection",
    "An extra undirected edge closes a cycle"
  ],
  [
    "Critical Connections in a Network",
    "Hard",
    "critical-connections-in-a-network",
    "Explain the invariant and state the input contract"
  ],
  [
    "Reconstruct Itinerary",
    "Hard",
    "reconstruct-itinerary",
    "Directed edge multiplicities and ordered trails"
  ]
];
  const quiz=[
  {
    "question": "A vertex appears in no edges. Does it still exist?",
    "options": [
      "No, edges define every vertex",
      "Only in a matrix",
      "Yes, if it is among0..n-1"
    ],
    "correct": 2,
    "why": "Vertex inventory is explicit, including isolated vertices."
  },
  {
    "question": "Where is directed u→v stored in a matrix?",
    "options": [
      "Both orientations always",
      "Rowu,columnv",
      "Rowv,columnu only"
    ],
    "correct": 1,
    "why": "Rows are sources; columns are destinations."
  },
  {
    "question": "Adjacency-list membership for Python lists costs?",
    "options": [
      "O(deg(u)) worst case",
      "Always O(1)",
      "O(log V) without sorting"
    ],
    "correct": 0,
    "why": "It may compare every neighbor in the row."
  },
  {
    "question": "What does adding the same edge twice do here?",
    "options": [
      "Create a parallel edge",
      "Delete it",
      "ReturnFalse on the second add"
    ],
    "correct": 2,
    "why": "The lab uses a simple graph with one entry per neighbor."
  },
  {
    "question": "A self-loop contributes how much to lab count?",
    "options": [
      "Zero because loops are forbidden",
      "One adjacent vertex",
      "Two entries always"
    ],
    "correct": 1,
    "why": "count means distinct adjacent vertices, unlike graph-theoretic undirected degree."
  }
];
  const modes={
  "list-undirected": {
    "label": "Adjacency lists · undirected",
    "fields": [
      "n",
      "edges",
      "commands"
    ]
  },
  "list-directed": {
    "label": "Adjacency lists · directed",
    "fields": [
      "n",
      "edges",
      "commands"
    ]
  },
  "matrix-undirected": {
    "label": "Adjacency matrix · undirected",
    "fields": [
      "n",
      "edges",
      "commands"
    ]
  },
  "matrix-directed": {
    "label": "Adjacency matrix · directed",
    "fields": [
      "n",
      "edges",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Isolated and duplicate",
    "mode": "list-undirected",
    "values": {
      "n": "4",
      "edges": "[[0,1],[1,0],[1,2]]",
      "commands": "neighbors 3; neighbors 1; remove 1 2; neighbors 1"
    }
  },
  {
    "label": "Directed matrix and loop",
    "mode": "matrix-directed",
    "values": {
      "n": "3",
      "edges": "[[0,1],[1,1]]",
      "commands": "has 1 0; has 0 1; count 1; add 2 0"
    }
  },
  {
    "label": "Empty graph",
    "mode": "matrix-undirected",
    "values": {
      "n": "0",
      "edges": "[]",
      "commands": "[]"
    }
  }
];
  window.GraphRepresentationLesson={codes,record,solutions,practice,quiz,modes,samples,parseEdges:G.parseEdges,parseCommands,validate};
  function boot(){K.mount({id:"graph-representations",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){const n=read("n",t=>K.integer(t,0,8)),edges=read("edges",t=>{const a=G.parseEdges(t);G.validateGraph(n,a);return a;});return record(mode,n,edges,read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
