/* FIFO interfaces and applications: endpoint operations drive independent snapshots. */
(() => {
  'use strict';
  const codes = {"list": ["class Queue:", "    def __init__(self):", "        self.items = []  # Left end is the front.", "", "    def enqueue(self, value):", "        self.items.append(value)", "", "    def dequeue(self):", "        if not self.items:", "            raise IndexError(\"dequeue from empty queue\")", "        value = self.items[0]", "        for i in range(1, len(self.items)):", "            self.items[i - 1] = self.items[i]  # Show pop(0)'s shift work explicitly.", "        self.items.pop()", "        return value", "", "    def front(self):", "        if not self.items:", "            raise IndexError(\"front of empty queue\")", "        return self.items[0]", "", "    def size(self):", "        return len(self.items)", "", "    def empty(self):", "        return not self.items", "", "def run_queue(values, commands):", "    queue = Queue()", "    for value in values:", "        queue.enqueue(value)", "    results = []", "    for name, *args in commands:", "        try:", "            results.append(getattr(queue, name)(*args))", "        except IndexError as error:", "            results.append({\"error\": str(error)})  # Record underflow; keep processing.", "    return queue, results"], "deque": ["from collections import deque", "", "class Queue:", "    def __init__(self):", "        self.items = deque()", "", "    def enqueue(self, value):", "        self.items.append(value)", "", "    def dequeue(self):", "        if not self.items:", "            raise IndexError(\"dequeue from empty queue\")", "        return self.items.popleft()", "", "    def front(self):", "        if not self.items:", "            raise IndexError(\"front of empty queue\")", "        return self.items[0]", "", "    def size(self):", "        return len(self.items)", "", "    def empty(self):", "        return not self.items", "", "def run_queue(values, commands):", "    queue = Queue()", "    for value in values:", "        queue.enqueue(value)", "    results = []", "    for name, *args in commands:", "        try:", "            results.append(getattr(queue, name)(*args))", "        except IndexError as error:", "            results.append({\"error\": str(error)})  # Record underflow; keep processing.", "    return queue, results"], "linked": ["class Node:", "    def __init__(self, value):", "        self.value = value", "        self.next = None", "", "class Queue:", "    def __init__(self):", "        self.head = self.tail = None", "        self.count = 0", "", "    def enqueue(self, value):", "        node = Node(value)", "        if self.tail is None:", "            self.head = node", "        else:", "            self.tail.next = node", "        self.tail = node", "        self.count += 1", "", "    def dequeue(self):", "        if self.head is None:", "            raise IndexError(\"dequeue from empty queue\")", "        node = self.head", "        self.head = node.next", "        if self.head is None:", "            self.tail = None  # The last node left: repair both endpoints.", "        self.count -= 1", "        node.next = None", "        return node.value", "", "    def front(self):", "        if self.head is None:", "            raise IndexError(\"front of empty queue\")", "        return self.head.value", "", "    def size(self):", "        return self.count", "", "    def empty(self):", "        return self.head is None", "", "def run_queue(values, commands):", "    queue = Queue()", "    for value in values:", "        queue.enqueue(value)", "    results = []", "    for name, *args in commands:", "        try:", "            results.append(getattr(queue, name)(*args))", "        except IndexError as error:", "            results.append({\"error\": str(error)})  # Record underflow; keep processing.", "    return queue, results"], "recent": ["from collections import deque", "", "def recent_counts(times, window=3000):", "    queue = deque()", "    result = []", "    for time in times:  # Contract: strictly increasing nonnegative integers.", "        queue.append(time)", "        while queue and queue[0] < time - window:", "            queue.popleft()  # The left boundary time is included, so use <.", "        result.append(len(queue))", "    return result"], "round": ["from collections import deque", "", "def finish_times(work):", "    remaining = list(work)", "    queue = deque(i for i, amount in enumerate(work) if amount > 0)", "    finished = [0] * len(work)  # Zero-work jobs finish at time 0.", "    time = 0", "    while queue:", "        job = queue.popleft()", "        remaining[job] -= 1", "        time += 1", "        if remaining[job] > 0:", "            queue.append(job)  # Unfinished work goes behind everyone waiting.", "        else:", "            finished[job] = time", "    return finished"]};
  class Underflow extends Error {}
  const arities={enqueue:1,dequeue:0,front:0,size:0,empty:0};
  function parseNumbers(text,{limit=8,min=-99,max=99,label='Starting values'}={}){
    const raw=String(text).trim();if(raw==='[]')return [];
    const body=raw.startsWith('[')&&raw.endsWith(']')?raw.slice(1,-1).trim():raw;
    if(!body||!/^[-]?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body))throw new Error(`${label}: enter integers separated by commas/spaces, or [] for empty.`);
    const values=body.split(/[\s,]+/).map(Number);
    if(values.length>limit||values.some(v=>!Number.isSafeInteger(v)||v<min||v>max))throw new Error(`${label}: use up to ${limit} integers from ${min} to ${max}.`);
    return values;
  }
  function parseCommands(text){
    const raw=String(text).trim();if(raw==='[]')return [];
    const rows=raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean);
    if(!rows.length||rows.length>20)throw new Error('Use 1 to 20 commands, or [] for no commands.');
    return rows.map((row,i)=>{const[name,...args]=row.split(/\s+/);if(!Object.hasOwn(arities,name)||args.length!==arities[name]||args.some(s=>!/^[-]?\d+$/.test(s)))throw new Error(`Command ${i+1}: use enqueue v, dequeue, front, size, or empty.`);return[name,...args.map(Number)];});
  }
  function validateCommands(values,commands){
    if(!Array.isArray(values)||values.length>8||values.some(v=>!Number.isInteger(v)||Math.abs(v)>99))throw new Error('Use up to 8 starting integers from -99 to 99.');
    if(!Array.isArray(commands)||commands.length>20)throw new Error('Use up to 20 commands.');
    let size=values.length;
    commands.forEach((command,i)=>{if(!Array.isArray(command)||!Object.hasOwn(arities,command[0])||command.length!==arities[command[0]]+1||command.slice(1).some(v=>!Number.isInteger(v)||Math.abs(v)>99))throw new Error(`Command ${i+1}: invalid operation or value outside -99..99.`);if(command[0]==='enqueue')size++;if(command[0]==='dequeue'&&size)size--;if(size>10)throw new Error(`Command ${i+1}: the playground supports at most 10 live values.`);});
  }
  function parseWindow(text){const raw=String(text).trim();if(!/^\d+$/.test(raw)||Number(raw)>10000)throw new Error('Window must be a whole number from 0 to 10000.');return Number(raw);}
  function validateRecent(times,window){if(!Array.isArray(times)||times.length>16||times.some((v,i)=>!Number.isInteger(v)||v<0||v>100000||(i&&v<=times[i-1])))throw new Error('Use up to 16 strictly increasing timestamps from 0 to 100000; use [] for no requests.');if(!Number.isInteger(window)||window<0||window>10000)throw new Error('Window must be an integer from 0 to 10000.');}
  function validateWork(work){if(!Array.isArray(work)||work.length>6||work.some(v=>!Number.isInteger(v)||v<0||v>9)||work.reduce((a,b)=>a+b,0)>30)throw new Error('Use up to 6 jobs, each requiring 0 to 9 units, with at most 30 total units; [] means no jobs.');}
  // An abstract FIFO endpoint store for deque/application traces, not a CPython block layout.
  function endpointStore(){const entries=new Map();let first=0,last=0;return{get size(){return entries.size;},put(v){entries.set(last++,v);},peek(){return entries.get(first);},take(){const v=entries.get(first);entries.delete(first++);return v;},values(){return Array.from(entries.values());}};}
  const queueLane=(values,state={})=>({label:'Queue / working order · FRONT leaves on the left, REAR receives on the right',values:[...values],labels:values.map((_,i)=>values.length===1?'FRONT / REAR':i===0?'FRONT':i===values.length-1?'REAR':`position ${i}`),checking:[...(state.checking||[])],changing:[...(state.changing||[])],done:[...(state.done||[])],emptyMessage:'Empty queue · no front or rear value'});
  function recordCommands(kind,values,commands){
    if(!['list','deque','linked'].includes(kind))throw new Error('Choose list, deque, or linked storage.');validateCommands(values,commands);
    const code=codes[kind],items=[],store=endpointStore(),nodes=[],steps=[],outputs=[];
    let head=null,tail=null,count=0,enqueues=0,dequeues=0,fronts=0,shifts=0,underflows=0,peak=0,method='',operation='Create empty queue',latest='No command result yet.';
    const id=node=>node?node.id:null;
    function currentSize(){return kind==='list'?items.length:kind==='deque'?store.size:count;}
    function logical(){if(kind==='list')return [...items];if(kind==='deque')return store.values();const result=[];for(let node=head;node;node=node.next)result.push(node.value);return result;}
    function line(text){const start=code.findIndex(s=>s.startsWith(`    def ${method}(`));let end=code.findIndex((s,i)=>i>start&&(s.startsWith('    def ')||s.startsWith('def ')));if(end<0)end=code.length;const scoped=start<0?-1:code.findIndex((s,i)=>i>start&&i<end&&s===text),index=scoped<0?code.indexOf(text):scoped;if(index<0)throw new Error(`Missing Python line: ${text}`);return index+1;}
    function add(text,caption,state={},boundary=false){const now=logical();peak=Math.max(peak,now.length);const visible=nodes.filter(n=>n.alive||n.id===state.removed);steps.push({array:[...now],line:line(text),caption,variables:`${operation} · size=${kind==='linked'?count:now.length}${kind==='linked'?`, head=${id(head)||'None'}, tail=${id(tail)||'None'}`:''} · ${latest}`,boundary,values:[...now],outputs:outputs.map(v=>v&&typeof v==='object'?{...v}:v),head:id(head),tail:id(tail),count,nodes:nodes.map(n=>({id:n.id,value:n.value,next:id(n.next),alive:n.alive})),enqueues,dequeues,fronts,shifts,underflows,peak,
      metrics:{'Enqueues completed':enqueues,'Successful dequeues':dequeues,'Front reads':fronts,'Reference shift writes':shifts,'Underflows caught':underflows,'Peak queue length':peak},
      lanes:[queueLane(now,state),kind==='linked'?{label:`Linked representation · head → ${id(head)||'None'}, tail → ${id(tail)||'None'}`,values:visible.map(n=>`value ${n.value}\nnext → ${id(n.next)||'None'}${n.alive?'':'\ndetached'}`),labels:visible.map(n=>n.id),changing:visible.map((n,i)=>n.id===state.changedNode?i:-1).filter(i=>i>=0),emptyMessage:'No live nodes'}:{label:kind==='list'?'Backing list · shifts are actual reference writes (same queue, another view)':'collections.deque · logical endpoint view, internal blocks are not drawn',values:[...now],labels:now.map((_,i)=>kind==='list'?`index ${i}`:`entry ${i}`),checking:[...(state.checking||[])],changing:[...(state.changing||[])],done:[...(state.done||[])],emptyMessage:kind==='list'?'[] · empty list':'deque([]) · empty deque'}]});}
    function enqueue(value){method='enqueue';if(kind==='list'||kind==='deque'){if(kind==='list')items.push(value);else store.put(value);enqueues++;add('        self.items.append(value)',`Append ${value} at REAR.`,{changing:[logical().length-1]});}else{const node={id:`N${nodes.length}`,value,next:null,alive:true};nodes.push(node);add('        node = Node(value)',`Allocate ${node.id} with value ${value}.`,{changedNode:node.id});if(tail===null){head=node;add('            self.head = node','First arrival becomes head.',{changedNode:node.id});}else{tail.next=node;add('            self.tail.next = node',`Link the old tail to ${node.id}.`,{changedNode:tail.id});}tail=node;add('        self.tail = node',`Rear/tail becomes ${node.id}.`,{changedNode:node.id});count++;enqueues++;add('        self.count += 1',`Stored count becomes ${count}.`);}return null;}
    function access(name){method=name;const now=logical(),empty=kind==='linked'?head===null:currentSize()===0;add(kind==='linked'?'        if self.head is None:':'        if not self.items:',empty?'No front value exists.':'The queue is nonempty.',{checking:empty?[]:[0]});if(empty){const message=name==='dequeue'?'dequeue from empty queue':'front of empty queue';add(`            raise IndexError("${message}")`,`Raise IndexError: ${message}. Nothing changes.`);throw new Underflow(message);}if(name==='front'){const value=kind==='list'?items[0]:kind==='deque'?store.peek():head.value;fronts++;add(kind==='linked'?'        return self.head.value':'        return self.items[0]',`Read oldest value ${value} without removing it.`,{done:[0]});return value;}
      let result;if(kind==='list'){result=items[0];add('        value = self.items[0]',`Save front value ${result} to return.`);for(let i=1;i<items.length;i++){items[i-1]=items[i];shifts++;add("            self.items[i - 1] = self.items[i]  # Show pop(0)'s shift work explicitly.",`Shift index ${i} into ${i-1}; temporary duplicates are internal copy state.`,{checking:[i],changing:[i-1]});}items.pop();add('        self.items.pop()','Remove the old final slot after shifting.');dequeues++;add('        return value',`Return dequeued value ${result}.`);}else if(kind==='deque'){result=store.take();dequeues++;add('        return self.items.popleft()',`Remove and return front ${result}; no reference shifts.`);}else{const node=head;result=node.value;add('        node = self.head',`Keep old head ${node.id}.`,{checking:[0]});head=node.next;add('        self.head = node.next','Advance head to its successor.');if(head===null){tail=null;add('            self.tail = None  # The last node left: repair both endpoints.','The last node left; clear tail as well.');}count--;add('        self.count -= 1',`Stored count becomes ${count}.`);node.next=null;add('        node.next = None',`Detach ${node.id}.`,{changedNode:node.id});node.alive=false;dequeues++;add('        return node.value',`Return dequeued value ${result}.`,{removed:node.id});}return result;
    }
    if(kind==='list')add('        self.items = []  # Left end is the front.','Create an empty backing list.',{},true);else if(kind==='deque')add('        self.items = deque()','Create an empty deque.',{},true);else{add('        self.head = self.tail = None','No endpoints yet.');add('        self.count = 0','Count starts at zero.',{},true);}
    values.forEach((v,i)=>{operation=`Starting value ${i+1}: enqueue ${v}`;enqueue(v);add('        queue.enqueue(value)','Initial values enter front to rear; their enqueues count.',{},true);});
    commands.forEach(([name,...args],i)=>{operation=`Command ${i+1}: ${name}${args.length?' '+args.join(' '):''}`;let result;try{if(name==='enqueue')result=enqueue(args[0]);else if(name==='dequeue'||name==='front')result=access(name);else{method=name;result=name==='size'?currentSize():kind==='linked'?head===null:currentSize()===0;add(name==='size'?(kind==='linked'?'        return self.count':'        return len(self.items)'):(kind==='linked'?'        return self.head is None':'        return not self.items'),`Return ${typeof result==='boolean'?(result?'True':'False'):result}.`);}}catch(failure){if(!(failure instanceof Underflow))throw failure;underflows++;result={error:failure.message};add('        except IndexError as error:','The demonstration driver catches underflow and continues.');}outputs.push(result);latest=result&&typeof result==='object'?`IndexError: ${result.error}`:`${name} returned ${result===null?'None':typeof result==='boolean'?(result?'True':'False'):result}`;add(result&&typeof result==='object'?'            results.append({"error": str(error)})  # Record underflow; keep processing.':'            results.append(getattr(queue, name)(*args))',`${operation} complete. ${latest}.`,{},true);});
    operation='All commands complete';add('    return queue, results','Return the queue and command-result log.',{},true);return steps;
  }
  function recordRecent(times,window=3000){validateRecent(times,window);const steps=[],queue=endpointStore(),result=[];let enqueues=0,dequeues=0,examined=0,peak=0;
    function add(line,caption,state={}){const now=queue.values();peak=Math.max(peak,now.length);steps.push({array:[...times],line,caption,variables:state.variables||'',values:[...now],result:state.finished?[...result]:undefined,outputs:[...result],finished:Boolean(state.finished),enqueues,dequeues,examined,peak,metrics:{'Timestamps examined':examined,'Queue enqueues':enqueues,'Expired dequeues':dequeues,'Peak queue length':peak},lanes:[queueLane(now,state),{label:'Request timestamps · original input',values:[...times],checking:[...(state.inputChecking||[])],done:[...(state.inputDone||[])],emptyMessage:'[] · no requests'},{label:'Counts after expiration · output',values:[...result],labels:result.map((_,i)=>`at t=${times[i]}`),done:result.map((_,i)=>i),emptyMessage:'No counts yet'}]});}
    add(3,'Count requests in the inclusive interval [time − window, time].');add(4,'Create the empty pending queue.');add(5,'Create the output counts list.');for(let i=0;i<times.length;i++){const time=times[i];examined++;add(6,`Process time ${time}.`,{inputChecking:[i],variables:`left boundary=${time-window}`});queue.put(time);enqueues++;add(7,`Enqueue ${time} at the rear.`,{changing:[queue.size-1],inputChecking:[i]});while(queue.size&&queue.peek()<time-window){add(8,`${queue.peek()} is older than ${time-window}; it can never return to a future window.`,{checking:[0]});const old=queue.take();dequeues++;add(9,`Expire ${old} from the front.`);}add(8,queue.size?`Front ${queue.peek()} is inside the window; keep it.`:'No queued requests remain.',{checking:queue.size?[0]:[]});result.push(queue.size);add(10,`There are ${queue.size} requests in [${time-window}, ${time}].`,{inputDone:Array.from({length:i+1},(_,j)=>j)});}add(11,`Return counts ${JSON.stringify(result)}.`,{finished:true});return steps;
  }
  function recordRound(work){validateWork(work);const remaining=[...work],queue=endpointStore(),finished=Array(work.length).fill(0),steps=[];let enqueues=0,dequeues=0,time=0,peak=0;
    function add(line,caption,state={}){const ids=queue.values();peak=Math.max(peak,ids.length);steps.push({array:[...work],line,caption,variables:state.variables||`elapsed units=${time}`,values:[...ids],remaining:[...remaining],outputs:[...finished],result:state.finished?[...finished]:undefined,finished:Boolean(state.finished),enqueues,dequeues,time,peak,metrics:{'Service units':time,'Queue enqueues':enqueues,'Queue dequeues':dequeues,'Peak queue length':peak},lanes:[queueLane(ids.map(i=>`J${i}`),state),{label:'Jobs · remaining work units',values:[...remaining],labels:work.map((_,i)=>`J${i}`),changing:[...(state.jobChanging||[])],done:remaining.map((v,i)=>v===0?i:-1).filter(i=>i>=0),emptyMessage:'[] · no jobs'},{label:'Completion times · output (pending until complete)',values:finished.map((v,i)=>work[i]===0?'0 · no work':v===0?'pending':v),labels:work.map((_,i)=>`J${i}`),done:finished.map((v,i)=>v>0||work[i]===0?i:-1).filter(i=>i>=0),emptyMessage:'No jobs to finish'}]});}
    add(3,'Each turn provides exactly one unit of service.');add(4,'Copy remaining work; original input stays unchanged.');for(let i=0;i<work.length;i++)if(work[i]>0){queue.put(i);enqueues++;add(5,`Enqueue job J${i} because it has work.`,{changing:[queue.size-1]});}if(!queue.size)add(5,'No positive-work jobs need service.');add(6,'Zero-work jobs finish at time 0; other jobs are pending.');add(7,'Start the service clock at zero.');while(queue.size){add(8,'Another job is waiting.',{checking:[0]});const job=queue.take();dequeues++;add(9,`Dequeue J${job} from the front.`,{variables:`active job=J${job}, elapsed=${time}`});remaining[job]--;add(10,`Give J${job} one unit of service.`,{jobChanging:[job]});time++;add(11,`Clock advances to ${time}.`);add(12,remaining[job]>0?`J${job} still needs ${remaining[job]} units.`:`J${job} is now complete.`);if(remaining[job]>0){queue.put(job);enqueues++;add(13,`Put J${job} at the rear behind other waiting jobs.`,{changing:[queue.size-1]});}else{finished[job]=time;add(15,`Record J${job}'s completion time ${time}.`);}}add(16,`Return completion times ${JSON.stringify(finished)}.`,{finished:true});return steps;
  }
  const solutions = [
  {
    "title": "Number of Recent Calls",
    "difficulty": "Easy",
    "slug": "number-of-recent-calls",
    "problem": "Implement ping(t): count requests in inclusive [t - 3000, t]. Timestamps are strictly increasing nonnegative integers; our class rejects an invalid timestamp before changing its state.",
    "hints": [
      "Keeping all history makes every count repeat old work.",
      "An expired time can never belong to a later increasing-time window."
    ],
    "brute": "Keep all timestamps and count those inside the current window on every call. This is correct, but history that is permanently irrelevant is still scanned.",
    "bruteCode": "class RecentCounter:\n    def __init__(self):\n        self.times = []\n        self.last = None\n    def ping(self, time):\n        if type(time) is not int or time < 0 or (self.last is not None and time <= self.last):\n            raise ValueError(\"timestamps must strictly increase\")\n        self.last = time\n        self.times.append(time)\n        return sum(old >= time - 3000 for old in self.times)",
    "bruteCost": "O(N²) total time over N calls and O(N) retained history. Each call returns one count; even expired history keeps being scanned.",
    "optimal": "Append each request at rear and discard only timestamps strictly before t - 3000 from the front. The boundary timestamp stays because the interval is inclusive.",
    "optimalCode": "from collections import deque\n\nclass RecentCounter:\n    def __init__(self):\n        self.times = deque()\n        self.last = None\n    def ping(self, time):\n        if type(time) is not int or time < 0 or (self.last is not None and time <= self.last):\n            raise ValueError(\"timestamps must strictly increase\")\n        self.last = time\n        self.times.append(time)\n        while self.times[0] < time - 3000:\n            self.times.popleft()\n        return len(self.times)",
    "optimalCost": "O(N) total endpoint work over N calls, hence O(1) amortized per ping. One ping can expire O(q) queued requests; retained storage is O(q + 1), not the full history. For this fixed window and strictly increasing integers, at most 3001 requests remain after expiration, plus one transient new arrival before pruning.",
    "trace": [
      [
        "ping 1, then 100",
        "both fit the current window",
        "counts 1,2"
      ],
      [
        "ping 3001",
        "left boundary is 1; keep timestamp 1",
        "count 3"
      ],
      [
        "ping 3002",
        "left boundary is 2; expire timestamp 1",
        "count 3"
      ]
    ],
    "edges": "A jump far into the future can expire many requests in one call. Exactly t - 3000 stays; equal, decreasing, or negative timestamps raise ValueError in this extension.",
    "follow": "If requests can arrive out of timestamp order, discarding only the queue front is no longer justified. State the order guarantee before using this method."
  },
  {
    "title": "Implement Queue using Stacks",
    "difficulty": "Easy",
    "slug": "implement-queue-using-stacks",
    "problem": "Build FIFO using stacks. The standalone API is enqueue/dequeue/front/empty, corresponding to platform push/pop/peek/empty; dequeue/front raise IndexError when empty.",
    "hints": [
      "A stack reverses order when all items move into another stack.",
      "Do not transfer again while the outgoing stack still has older values."
    ],
    "brute": "Keep the oldest item at the top by moving every existing item aside on every enqueue, adding the new value, then moving the older values back.",
    "bruteCode": "class MyQueue:\n    def __init__(self):\n        self.items = []\n    def enqueue(self, value):\n        temporary = []\n        while self.items:\n            temporary.append(self.items.pop())\n        self.items.append(value)\n        while temporary:\n            self.items.append(temporary.pop())\n    def dequeue(self):\n        if not self.items:\n            raise IndexError(\"dequeue from empty queue\")\n        return self.items.pop()\n    def front(self):\n        if not self.items:\n            raise IndexError(\"front of empty queue\")\n        return self.items[-1]\n    def empty(self):\n        return not self.items",
    "bruteCost": "Enqueue does O(n) stack-transfer work for n live values; n successive enqueues can take O(n²). Dequeue/front are end operations; Python-list updates are amortized. Stored stacks and temporary transfer storage have O(n) peak logical size.",
    "optimal": "Push incoming values normally. Only when outgoing is empty, transfer all incoming values into it; outgoing’s top then holds the oldest value. Front may rearrange representation but must preserve logical queue order.",
    "optimalCode": "class MyQueue:\n    def __init__(self):\n        self.incoming = []\n        self.outgoing = []\n    def enqueue(self, value):\n        self.incoming.append(value)\n    def _prepare(self):\n        if not self.outgoing:\n            while self.incoming:\n                self.outgoing.append(self.incoming.pop())\n    def dequeue(self):\n        self._prepare()\n        if not self.outgoing:\n            raise IndexError(\"dequeue from empty queue\")\n        return self.outgoing.pop()\n    def front(self):\n        self._prepare()\n        if not self.outgoing:\n            raise IndexError(\"front of empty queue\")\n        return self.outgoing[-1]\n    def empty(self):\n        return not self.incoming and not self.outgoing",
    "optimalCost": "O(1) amortized per operation over sequences from empty and O(n) stored values. An individual front/dequeue can take O(n) during transfer; every value enters incoming, transfers once, and leaves outgoing at most once.",
    "trace": [
      [
        "enqueue 4,8,1",
        "incoming [4,8,1]; outgoing empty",
        "logical [4,8,1]"
      ],
      [
        "front",
        "transfer once; outgoing [1,8,4]",
        "return 4, remove nothing"
      ],
      [
        "dequeue, enqueue 6",
        "remove 4; put 6 in incoming",
        "logical [8,1,6]"
      ]
    ],
    "edges": "Interleaved enqueue/dequeue, repeated front, empty access, and zero values work. Moving incoming too early while outgoing is nonempty can destroy FIFO order.",
    "follow": "Compare a lazy transfer’s amortized guarantee with a hard worst-case latency target. A deque or linked endpoints can avoid moving the whole incoming stack at once."
  },
  {
    "title": "Rotting Oranges",
    "difficulty": "Medium",
    "slug": "rotting-oranges",
    "problem": "In a rectangular grid, 0 is empty, 1 fresh, and 2 rotten. Each minute, fresh oranges next to rotten ones above/below/left/right rot simultaneously; return minutes until none are fresh, or -1 if impossible. These functions preserve the input grid.",
    "hints": [
      "All initially rotten cells are sources at minute 0.",
      "Mark a fresh cell when it is enqueued, so several neighbors cannot enqueue it again."
    ],
    "brute": "Scan the entire copied grid for every minute and collect all newly affected cells before updating any of them. Applying updates only after the scan keeps one minute simultaneous.",
    "bruteCode": "def rotting_minutes(grid):\n    work = [row[:] for row in grid]\n    if not work or not work[0]:\n        return 0\n    rows, cols = len(work), len(work[0])\n    minutes = 0\n    while True:\n        changed = []\n        for r in range(rows):\n            for c in range(cols):\n                if work[r][c] != 2:\n                    continue\n                for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:\n                    nr, nc = r + dr, c + dc\n                    if 0 <= nr < rows and 0 <= nc < cols and work[nr][nc] == 1:\n                        changed.append((nr, nc))\n        if not changed:\n            return -1 if any(1 in row for row in work) else minutes\n        for r, c in changed:\n            work[r][c] = 2\n        minutes += 1",
    "bruteCost": "O((rc)² + 1) worst-case upper-bound time for r rows and c columns: up to O(rc) rounds, each rescanning the grid. O(rc) auxiliary copied grid/changed cells; scalar output.",
    "optimal": "Use breadth-first search (BFS), which explores increasing distance from starting states. Enqueue every initial rotten cell at time 0, then mark and enqueue newly rotten neighbors at time + 1; FIFO processes them in nondecreasing time.",
    "optimalCode": "from collections import deque\n\ndef rotting_minutes(grid):\n    work = [row[:] for row in grid]\n    if not work or not work[0]:\n        return 0\n    rows, cols = len(work), len(work[0])\n    queue = deque()\n    fresh = 0\n    for r in range(rows):\n        for c in range(cols):\n            if work[r][c] == 2:\n                queue.append((r, c, 0))\n            elif work[r][c] == 1:\n                fresh += 1\n    minutes = 0\n    while queue:\n        r, c, time = queue.popleft()\n        minutes = max(minutes, time)\n        for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and work[nr][nc] == 1:\n                work[nr][nc] = 2  # Mark before enqueuing.\n                fresh -= 1\n                queue.append((nr, nc, time + 1))\n    return minutes if fresh == 0 else -1",
    "optimalCost": "O(rc + 1) time and O(rc) auxiliary space for the copied grid and queue, excluding the scalar output. Every cell enters the queue at most once and has four neighbors checked; no priority queue is needed for equal one-minute steps.",
    "trace": [
      [
        "[[2,1,1],[1,1,0],[0,1,1]]",
        "enqueue the initial rotten cell at time 0",
        "fresh count 6"
      ],
      [
        "minute 1",
        "adjacent cells rot; mark before enqueue",
        "two new frontier cells"
      ],
      [
        "continue FIFO layers",
        "last fresh cell rots at minute 4",
        "return 4"
      ]
    ],
    "edges": "No fresh cells means 0, even with no oranges. An isolated fresh cell returns -1; several initial rotten cells all start together. Ragged rows or values outside 0/1/2 are outside the contract.",
    "follow": "Why is marking at enqueue time important? Without it, several parents could schedule the same fresh cell before its first dequeue."
  },
  {
    "title": "Dota2 Senate",
    "difficulty": "Medium",
    "slug": "dota2-senate",
    "problem": "A nonempty string of R/D senators acts in repeating order. Each active senator bans an opponent from later turns; return Radiant or Dire under optimal play. Ban the earliest future opponent, whose action would otherwise arrive first.",
    "hints": [
      "Compare the next active turn for each party.",
      "A surviving senator returns with a turn index one whole round later."
    ],
    "brute": "Keep active flags in the original circular order. For every acting senator, scan forward to the next active opponent and ban it; moving across inactive positions repeats work.",
    "bruteCode": "def senate_winner(senate):\n    if not senate or any(char not in \"RD\" for char in senate):\n        raise ValueError(\"use a nonempty R/D string\")\n    n = len(senate)\n    active = [True] * n\n    counts = {\"R\": senate.count(\"R\"), \"D\": senate.count(\"D\")}\n    turn = 0\n    while counts[\"R\"] and counts[\"D\"]:\n        if active[turn]:\n            other = \"D\" if senate[turn] == \"R\" else \"R\"\n            target = (turn + 1) % n\n            while not active[target] or senate[target] != other:\n                target = (target + 1) % n\n            active[target] = False\n            counts[other] -= 1\n        turn = (turn + 1) % n\n    return \"Radiant\" if counts[\"R\"] else \"Dire\"",
    "bruteCost": "O(n²) worst-case upper-bound time and O(n) active flags. There are at most n - 1 bans, but repeated scans can cross many inactive positions; output is one fixed-size winner string.",
    "optimal": "Store the next turn indexes in one queue per party. Dequeue the earliest from both; the smaller index acts first and survives with index + n, while the other is permanently removed. Future round tags order turns, rather than describing a circular buffer implementation.",
    "optimalCode": "from collections import deque\n\ndef senate_winner(senate):\n    if not senate or any(char not in \"RD\" for char in senate):\n        raise ValueError(\"use a nonempty R/D string\")\n    n = len(senate)\n    radiant = deque(i for i, char in enumerate(senate) if char == \"R\")\n    dire = deque(i for i, char in enumerate(senate) if char == \"D\")\n    while radiant and dire:\n        r, d = radiant.popleft(), dire.popleft()\n        if r < d:\n            radiant.append(r + n)\n        else:\n            dire.append(d + n)\n    return \"Radiant\" if radiant else \"Dire\"",
    "optimalCost": "O(n) total endpoint work and O(n) queued turn indexes in the fixed-size-word model. Each comparison eliminates one senator, so at most n - 1 comparisons occur; winner output is constant-sized.",
    "trace": [
      [
        "RDD",
        "Radiant [0], Dire [1,2]",
        "R at 0 bans D at 1"
      ],
      [
        "next queues",
        "Radiant [3], Dire [2]",
        "D at 2 bans R at 3"
      ],
      [
        "Radiant queue is empty",
        "Dire still has a survivor",
        "return Dire"
      ]
    ],
    "edges": "One party only wins immediately. RD and DR can have different winners despite equal party counts; scheduling order matters. Empty or non-R/D input raises ValueError.",
    "follow": "Why re-enqueue the winner instead of comparing party totals? The next turn order, not just the number of remaining senators, determines who bans first."
  },
  {
    "title": "Sliding Window Maximum",
    "difficulty": "Hard",
    "slug": "sliding-window-maximum",
    "problem": "For each contiguous window of k integers, return its maximum. Require 1 <= k <= len(nums), otherwise raise ValueError. The improved method uses a deque’s two ends, beyond a plain FIFO queue interface.",
    "hints": [
      "Old candidates expire from the front by index.",
      "A newer value at least as large makes an older smaller/equal value useless for all future windows."
    ],
    "brute": "Slice every full window and compute its maximum independently. Adjacent windows repeat most of the same comparisons.",
    "bruteCode": "def window_maximum(nums, k):\n    if not 1 <= k <= len(nums):\n        raise ValueError(\"k outside 1..length\")\n    return [max(nums[left:left + k]) for left in range(len(nums) - k + 1)]",
    "bruteCost": "O((n - k + 1)k) time and O(k) temporary window storage, excluding O(n - k + 1) returned values. Each slice copies references before max scans it.",
    "optimal": "Keep candidate indexes increasing from front to rear and their values strictly decreasing. Expire indexes from the front, discard dominated candidates from the rear, append the new index, and read the front as the maximum.",
    "optimalCode": "from collections import deque\n\ndef window_maximum(nums, k):\n    if not 1 <= k <= len(nums):\n        raise ValueError(\"k outside 1..length\")\n    candidates = deque()\n    answer = []\n    for right, value in enumerate(nums):\n        while candidates and candidates[0] <= right - k:\n            candidates.popleft()\n        while candidates and nums[candidates[-1]] <= value:\n            candidates.pop()  # A newer equal/larger value expires later.\n        candidates.append(right)\n        if right >= k - 1:\n            answer.append(nums[candidates[0]])\n    return answer",
    "optimalCost": "O(n) worst-case total time and O(k) auxiliary candidate indexes, excluding O(n - k + 1) output. Every index enters once and leaves from one end at most once; an individual iteration may remove many candidates.",
    "trace": [
      [
        "[1,3,-1,-3,5,3,6,7], k=3",
        "first complete window keeps max 3",
        "answer [3]"
      ],
      [
        "right=4, value 5",
        "expire old indexes and discard dominated values",
        "new maximum 5"
      ],
      [
        "continue one pass",
        "each candidate has one lifetime",
        "[3,3,5,5,6,7]"
      ]
    ],
    "edges": "k=1 returns every value; k=n returns one maximum. Equal, negative, increasing, and decreasing values work; storing indexes allows exact expiration.",
    "follow": "The deque here stores only potential maxima, not all window values. Ordinary FIFO alone cannot discard from the rear; this previews Deque and monotonic-queue lessons."
  }
];
  const practice = [["Number of Recent Calls", "Easy", "number-of-recent-calls", "Expire old timestamps"], ["Implement Queue using Stacks", "Easy", "implement-queue-using-stacks", "Transfer only when needed"], ["Time Needed to Buy Tickets", "Easy", "time-needed-to-buy-tickets", "Rotate unfinished work"], ["Number of Students Unable to Eat Lunch", "Easy", "number-of-students-unable-to-eat-lunch", "Respect the stopping condition"], ["Rotting Oranges", "Medium", "rotting-oranges", "FIFO distance layers"], ["Dota2 Senate", "Medium", "dota2-senate", "Compare next turns"], ["Reveal Cards In Increasing Order", "Medium", "reveal-cards-in-increasing-order", "Queue positions"], ["Perfect Squares", "Medium", "perfect-squares", "Explore increasing distance"], ["Sliding Window Maximum", "Hard", "sliding-window-maximum", "Expire and dominate candidates"], ["Shortest Subarray with Sum at Least K", "Hard", "shortest-subarray-with-sum-at-least-k", "Ordered prefix candidates"]];
  const quiz = [{"question": "Enqueue 4, then 8, then dequeue once. What is returned?", "options": ["8", "4", "The queue size"], "correct": 1, "why": "FIFO means first in, first out. The older value 4 leaves first; 8 remains at the front."}, {"question": "Why can Python list.pop(0) be linear?", "options": ["Later references shift toward the front", "Every value must be sorted", "The list becomes a linked list"], "correct": 0, "why": "Removing the first slot of a contiguous reference array closes the gap by moving later references. The explicit list demo shows those assignments."}, {"question": "After dequeuing the only linked node, which endpoints remain?", "options": ["Head is None, but tail stays on the old node", "Both head and tail are None", "Tail becomes the next integer index"], "correct": 1, "why": "The queue is empty, so both endpoints must be cleared. A stale tail could break the next enqueue or retain an old node."}, {"question": "For a window [t - 3000, t], should a request exactly at t - 3000 expire?", "options": ["Yes, always", "Only when the queue is full", "No; the left boundary is included"], "correct": 2, "why": "Expire only timestamps strictly less than the left boundary. Using <= would incorrectly remove an included request."}, {"question": "Why does rotating unfinished jobs use a queue?", "options": ["The newest job must always finish first", "The served job goes behind the jobs already waiting", "It sorts jobs by their remaining length"], "correct": 1, "why": "After one service unit, unfinished work re-enters at the rear. This preserves turn order; it is not a shortest-job or priority policy."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('queues-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('queues-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-queues-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('queues-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`queues-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('queues-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain FIFO!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="queues-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="queues-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('queues-quiz-saved').textContent = store.write('dsa-queues-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('queues-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-queues-quiz-v1', answers); render();
      document.getElementById('queues-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('queues-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot(){
    const form=document.getElementById('queue-form'),mode=document.getElementById('queue-mode'),values=document.getElementById('queue-values'),commands=document.getElementById('queue-commands'),times=document.getElementById('queue-times'),windowInput=document.getElementById('queue-window'),work=document.getElementById('queue-work'),error=document.getElementById('queue-error');
    class QueuePlayer extends window.DSAAnimator{render(){super.render();const active=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');if(active&&panel){const row=active.getBoundingClientRect(),box=panel.getBoundingClientRect();if(row.top<box.top+30||row.bottom>box.bottom-8)panel.scrollTop+=row.top-box.top-40;}}}
    const player=new QueuePlayer(document.getElementById('queue-player')),inputs=[values,commands,times,windowInput,work];
    function fields(){const commandMode=['list','deque','linked'].includes(mode.value);[['queue-value-field',commandMode],['queue-command-field',commandMode],['queue-time-field',mode.value==='recent'],['queue-window-field',mode.value==='recent'],['queue-work-field',mode.value==='round']].forEach(([id,show])=>{const holder=document.getElementById(id);holder.hidden=!show;holder.querySelectorAll('input,textarea').forEach(n=>n.disabled=!show);});document.getElementById('queue-full-code').textContent=codes[mode.value].join('\n');}
    function clear(){player.load([],codes[mode.value]);error.textContent='';inputs.forEach(n=>n.removeAttribute('aria-invalid'));}
    function build(event){event?.preventDefault();clear();let source=values;try{let steps;if(['list','deque','linked'].includes(mode.value)){const initial=parseNumbers(values.value);source=commands;steps=recordCommands(mode.value,initial,parseCommands(commands.value));}else if(mode.value==='recent'){source=times;const stamps=parseNumbers(times.value,{limit:16,min:0,max:100000,label:'Timestamps'});validateRecent(stamps,3000);source=windowInput;steps=recordRecent(stamps,parseWindow(windowInput.value));}else{source=work;steps=recordRound(parseNumbers(work.value,{limit:6,min:0,max:9,label:'Job work'}));}player.load(steps,codes[mode.value]);}catch(failure){error.textContent=failure.message;source.setAttribute('aria-invalid','true');}}
    form.addEventListener('submit',build);inputs.forEach(n=>n.addEventListener('input',clear));mode.addEventListener('change',()=>{fields();clear();});
    document.getElementById('queue-shift-example').addEventListener('click',()=>{mode.value='list';values.value='1,2,3,4,5,6,7,8';commands.value=Array(8).fill('dequeue').join('; ');fields();build();});
    document.getElementById('queue-empty-example').addEventListener('click',()=>{mode.value='linked';values.value='[]';commands.value='dequeue; front; enqueue 0; front; dequeue; enqueue 4; dequeue; empty';fields();build();});
    document.getElementById('queue-round-example').addEventListener('click',()=>{mode.value='round';work.value='2,1,3';fields();build();});
    fields();build();renderSolutions();setupQuiz();
  }
  window.QueueLesson={codes,parseNumbers,parseCommands,validateCommands,parseWindow,validateRecent,validateWork,recordCommands,recordRecent,recordRound,solutions,practice,quiz};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
