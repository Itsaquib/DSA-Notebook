/* Integer teaching hashes: full-key equality, collision handling, and explicit rebuilding. */
(() => {
  'use strict';
  const chainCode = `class HashTable:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 1:
            raise ValueError("capacity must be a positive integer")
        self.capacity = capacity
        self.buckets = [[] for _ in range(capacity)]
        self.count = 0

    def _locate(self, key):
        index = key % self.capacity  # Teaching h(key)=key, not Python's dict layout.
        bucket = self.buckets[index]
        for pos, (stored, value) in enumerate(bucket):
            if stored == key:
                return index, pos
        return index, -1

    def put(self, key, value):
        index, pos = self._locate(key)
        if pos != -1:
            self.buckets[index][pos] = (key, value)
        else:
            self.buckets[index].append((key, value))
            self.count += 1

    def get(self, key):
        index, pos = self._locate(key)
        if pos == -1:
            raise KeyError(key)
        return self.buckets[index][pos][1]

    def delete(self, key):
        index, pos = self._locate(key)
        if pos == -1:
            raise KeyError(key)
        del self.buckets[index][pos]  # List bucket: later pair references shift.
        self.count -= 1

    def contains(self, key):
        return self._locate(key)[1] != -1

    def size(self):
        return self.count

    def rehash(self, capacity):
        if type(capacity) is not int or capacity < 1:
            raise ValueError("capacity must be a positive integer")
        old = self.buckets
        self.capacity = capacity
        self.buckets = [[] for _ in range(capacity)]
        self.count = 0
        for bucket in old:
            for key, value in bucket:
                self.put(key, value)  # Recompute homes in the new table.`;
  const linearCode = `DELETED = object()  # Distinct from an unused None slot and every key/value pair.

class HashTable:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 1:
            raise ValueError("capacity must be a positive integer")
        self.capacity = capacity
        self.data = [None] * capacity
        self.count = 0

    def _locate(self, key):
        home = key % self.capacity  # Teaching h(key)=key.
        first_deleted = None
        for distance in range(self.capacity):  # One full lap at most.
            index = (home + distance) % self.capacity
            entry = self.data[index]
            if entry is None:
                return (first_deleted if first_deleted is not None else index), False
            if entry is DELETED:
                if first_deleted is None:
                    first_deleted = index
            elif entry[0] == key:
                return index, True
        return first_deleted, False

    def put(self, key, value):
        index, found = self._locate(key)
        if found:
            self.data[index] = (key, value)
        else:
            if index is None:
                raise OverflowError("hash table is full")
            self.data[index] = (key, value)
            self.count += 1

    def get(self, key):
        index, found = self._locate(key)
        if not found:
            raise KeyError(key)
        return self.data[index][1]

    def delete(self, key):
        index, found = self._locate(key)
        if not found:
            raise KeyError(key)
        self.data[index] = DELETED  # Preserve the rest of the probe path.
        self.count -= 1

    def contains(self, key):
        return self._locate(key)[1]

    def size(self):
        return self.count

    def rehash(self, capacity):
        if type(capacity) is not int or capacity < 1:
            raise ValueError("capacity must be a positive integer")
        if capacity < self.count:
            raise ValueError("new capacity cannot hold all live keys")
        old = self.data
        self.capacity = capacity
        self.data = [None] * capacity
        self.count = 0
        for entry in old:
            if entry is not None and entry is not DELETED:
                self.put(entry[0], entry[1])  # Tombstones are not reinserted.`;
  const driverCode = `

def run_table(capacity, pairs, commands):
    table = HashTable(capacity)
    for key, value in pairs:  # Linear version: distinct starting keys fit capacity.
        table.put(key, value)
    results = []
    for name, *args in commands:
        try:
            results.append(getattr(table, name)(*args))
        except (KeyError, OverflowError, ValueError) as error:
            results.append({"error": type(error).__name__ + ": " + str(error)})
    return table, results`;
  const codes = {chain:(chainCode+driverCode).split('\n'),linear:(linearCode+driverCode).split('\n')};
  const arities={put:2,get:1,delete:1,contains:1,size:0,rehash:1};
  class TableFault extends Error {constructor(type,message){super(`${type}: ${message}`);this.kind=type;}}
  const mod=(key,capacity)=>((key%capacity)+capacity)%capacity;
  const py=v=>v===null?'None':typeof v==='boolean'?(v?'True':'False'):String(v);
  function parseCapacity(text){const raw=String(text).trim();if(!/^\d+$/.test(raw)||Number(raw)<3||Number(raw)>12)throw new Error('Capacity must be a whole number from 3 to 12.');return Number(raw);}
  function validatePairs(pairs){if(!Array.isArray(pairs)||pairs.length>8||pairs.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isInteger(v)||Math.abs(v)>99)))throw new Error('Use up to 8 key:value pairs with integers from -99 to 99.');}
  function parsePairs(text){const raw=String(text).trim();if(raw==='[]')return[];const rows=raw.split(',').map(s=>s.trim());if(!rows.length||rows.some(s=>!/^(-?\d+)\s*:\s*(-?\d+)$/.test(s)))throw new Error('Enter key:value pairs separated by commas, or [] for empty.');const pairs=rows.map(s=>s.split(':').map(v=>Number(v.trim())));validatePairs(pairs);return pairs;}
  function validateCommands(commands){if(!Array.isArray(commands)||commands.length>20)throw new Error('Use up to 20 commands.');commands.forEach((c,i)=>{if(!Array.isArray(c)||!Object.hasOwn(arities,c[0])||c.length!==arities[c[0]]+1||c.slice(1).some(v=>!Number.isInteger(v)||(c[0]==='rehash'?(v<3||v>12):Math.abs(v)>99)))throw new Error(`Command ${i+1}: use put k v, get k, delete k, contains k, size, or rehash C (3..12); keys/values -99..99.`);});}
  function parseCommands(text){const raw=String(text).trim();if(raw==='[]')return[];const rows=raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean);if(!rows.length||rows.length>20)throw new Error('Use 1 to 20 commands, or [] for no commands.');const commands=rows.map((row,i)=>{const[name,...args]=row.split(/\s+/);if(!Object.hasOwn(arities,name)||args.length!==arities[name]||args.some(v=>! /^-?\d+$/.test(v)))throw new Error(`Command ${i+1}: invalid operation or integer arguments.`);return[name,...args.map(Number)];});validateCommands(commands);return commands;}
  function validateRun(kind,capacity,pairs,commands){
    if(!['chain','linear'].includes(kind))throw new Error('Choose chaining or linear probing.');if(!Number.isInteger(capacity)||capacity<3||capacity>12)throw new Error('Capacity must be an integer from 3 to 12.');validatePairs(pairs);validateCommands(commands);
    const keys=new Set(pairs.map(p=>p[0]));if(kind==='linear'&&keys.size>capacity)throw new Error('Distinct starting keys must fit capacity for linear probing.');
    let cap=capacity;
    commands.forEach(([name,key],i)=>{if(name==='put'&&!keys.has(key)&&(kind==='chain'||keys.size<cap))keys.add(key);if(name==='delete')keys.delete(key);if(name==='rehash'&&(kind==='chain'||key>=keys.size))cap=key;if(keys.size>10)throw new Error(`Command ${i+1}: the playground supports at most 10 live keys.`);});
  }
  function recordCommands(kind,initialCapacity,pairs,commands){
    validateRun(kind,initialCapacity,pairs,commands);
    const code=codes[kind],DELETED=Symbol('deleted'),steps=[],outputs=[];
    let capacity=initialCapacity,data=kind==='chain'?Array.from({length:capacity},()=>[]):Array(capacity).fill(null),count=0;
    let hashes=0,visits=0,comparisons=0,tombs=0,inserts=0,updates=0,deletes=0,gets=0,containsChecks=0,missing=0,fullRejects=0,resizeRejects=0,rehashes=0,reinsertions=0,scanVisits=0,peak=0,peakSlots=capacity;
    let oldData=null,oldCapacity=0,rebuilding=false,operation='Create empty table',latest='No command result yet.';
    const cloneCell=cell=>cell===DELETED?'DELETED':cell===null?null:[...cell];
    const copyTable=table=>table.map(cell=>kind==='chain'?cell.map(pair=>[...pair]):cloneCell(cell));
    const entries=()=>kind==='chain'?data.flatMap(bucket=>bucket.map(p=>[...p])):data.filter(cell=>cell!==null&&cell!==DELETED).map(p=>[...p]);
    function line(text,method){const start=method?code.findIndex(s=>s.startsWith(`    def ${method}(`)):0;let end=method?code.findIndex((s,i)=>i>start&&(s.startsWith('    def ')||s.startsWith('def '))):code.length;if(end<0)end=code.length;const index=code.findIndex((s,i)=>i>=start&&i<end&&s===text);if(index<0)throw new Error(`Missing Python line: ${text}`);return index+1;}
    function tableValues(table){return table.map(cell=>kind==='chain'?(cell.length?cell.map(([k,v])=>`${k}: ${v}`).join('\n'):'[ ]'):cell===DELETED?'DELETED':cell===null?null:`${cell[0]}: ${cell[1]}`);}
    function add(text,caption,{method,checking=[],changing=[],done=[],oldChecking=[],boundary=false,finished=false}={}){
      const live=entries(),dead=kind==='linear'?data.filter(c=>c===DELETED).length:0;
      const lanes=[{label:kind==='chain'?'Bucket array · pairs in the same bucket still have different full keys':'Slot array · · = never used; DELETED = keep searching',values:tableValues(data),labels:data.map((_,i)=>`index ${i}`),checking:[...checking],changing:[...changing],done:[...done]}];
      if(oldData)lanes.push({label:'Old table retained during rebuild · reinsert live pairs into the new table',values:tableValues(oldData),labels:oldData.map((_,i)=>`old ${i}`),checking:[...oldChecking]});
      lanes.push({label:'Completed command results · None = successful put/delete/rehash',values:outputs.map(v=>v&&typeof v==='object'?v.error:py(v)),labels:outputs.map((_,i)=>`command ${i+1}`),emptyMessage:'No command result yet'});
      steps.push({array:tableValues(data),line:line(text,method),caption,variables:`${operation} · live=${count}, capacity=${capacity}, load=${count}/${capacity}=${(count/capacity).toFixed(2)}${kind==='linear'?`, deleted=${dead}, used=${count+dead}/${capacity}`:''}${rebuilding?' · new table is being rebuilt; old source is retained':''} · ${latest}`,lanes,kind,capacity,count,data:copyTable(data),values:live,oldData:oldData?copyTable(oldData):null,oldCapacity,rebuilding,deleted:dead,outputs:outputs.map(v=>v&&typeof v==='object'?{...v}:v),hashes,visits,comparisons,tombs,inserts,updates,deletes,gets,containsChecks,missing,fullRejects,resizeRejects,rehashes,reinsertions,scanVisits,peak,peakSlots,boundary,finished,
        metrics:{'Hash computations':hashes,'Bucket / slot visits':visits,'Full-key comparisons':comparisons,'Tombstones passed':tombs,'New / updated puts':`${inserts} / ${updates}`,'Get / delete successes':`${gets} / ${deletes}`,'Reinserted / old cells scanned':`${reinsertions} / ${scanVisits}`,'Missing / full / resize errors':`${missing} / ${fullRejects} / ${resizeRejects}`,'Peak live keys':peak,'Peak slots / headers':peakSlots}});
    }
    function locate(key){
      const home=mod(key,capacity);hashes++;
      add(kind==='chain'?"        index = key % self.capacity  # Teaching h(key)=key, not Python's dict layout.":'        home = key % self.capacity  # Teaching h(key)=key.',`Home of ${key} = ${key} modulo ${capacity} = ${home}.`,{method:'_locate',checking:[home]});
      if(kind==='chain'){
        visits++;add('        bucket = self.buckets[index]',`Visit bucket ${home}; compare full keys, not just their shared home.`,{method:'_locate',checking:[home]});
        for(let pos=0;pos<data[home].length;pos++){comparisons++;const stored=data[home][pos][0];add('            if stored == key:',`Compare stored key ${stored} with ${key}.`,{method:'_locate',checking:[home]});if(stored===key){add('                return index, pos',`Key ${key} matches at bucket position ${pos}.`,{method:'_locate',done:[home]});return{index:home,pos,found:true};}}
        add('        return index, -1',`Key ${key} is absent from bucket ${home}.`,{method:'_locate',checking:[home]});return{index:home,pos:-1,found:false};
      }
      let firstDeleted=null;
      for(let distance=0;distance<capacity;distance++){
        const index=(home+distance)%capacity,entry=data[index];visits++;
        add('            entry = self.data[index]',`Probe ${distance+1}/${capacity}: inspect slot ${index}.`,{method:'_locate',checking:[index]});
        if(entry===null){add('                return (first_deleted if first_deleted is not None else index), False',`Never-used slot ends the search. ${firstDeleted===null?`Insert here at ${index}.`:`Reuse earlier deleted slot ${firstDeleted} after ruling out a later match.`}`,{method:'_locate',checking:[index]});return{index:firstDeleted===null?index:firstDeleted,found:false};}
        if(entry===DELETED){tombs++;if(firstDeleted===null){firstDeleted=index;add('                    first_deleted = index',`Remember deleted slot ${index}, but keep searching for an existing key.`,{method:'_locate',checking:[index]});}else add('            if entry is DELETED:','Another tombstone: continue, without a key comparison.',{method:'_locate',checking:[index]});}
        else{comparisons++;add('            elif entry[0] == key:',`Compare stored key ${entry[0]} with ${key}.`,{method:'_locate',checking:[index]});if(entry[0]===key){add('                return index, True',`Found the full key at slot ${index}.`,{method:'_locate',done:[index]});return{index,found:true};}}
      }
      add('        return first_deleted, False',firstDeleted===null?'One full lap found no match and no reusable slot.':`One full lap found no match; reuse tombstone ${firstDeleted}.`,{method:'_locate'});return{index:firstDeleted,found:false};
    }
    function put(key,value){
      const at=locate(key);
      if(at.found){if(kind==='chain')data[at.index][at.pos]=[key,value];else data[at.index]=[key,value];updates++;add(kind==='chain'?'            self.buckets[index][pos] = (key, value)':'            self.data[index] = (key, value)',`Update key ${key} to ${value}; size stays ${count}.`,{method:'put',changing:[at.index]});}
      else{
        if(kind==='linear'&&at.index===null){add('                raise OverflowError("hash table is full")','A new key cannot fit. Existing keys can still be updated.',{method:'put'});throw new TableFault('OverflowError','hash table is full');}
        if(kind==='chain')data[at.index].push([key,value]);else data[at.index]=[key,value];count++;if(rebuilding)reinsertions++;else inserts++;peak=Math.max(peak,count);
        add('            self.count += 1',`${rebuilding?'Reinsert':'Insert'} ${key}: ${value} at ${kind==='chain'?'bucket':'slot'} ${at.index}; size becomes ${count}.`,{method:'put',changing:[at.index]});
      }return null;
    }
    function access(name,key){
      const at=locate(key);
      if(name==='contains'){containsChecks++;add(kind==='chain'?"        return self._locate(key)[1] != -1":'        return self._locate(key)[1]',`Membership is ${py(at.found)}. It does not change the table.`,{method:name});return at.found;}
      if(!at.found){add('            raise KeyError(key)',`Raise KeyError for missing key ${key}; no mutation.`,{method:name});throw new TableFault('KeyError',String(key));}
      if(name==='get'){gets++;const value=kind==='chain'?data[at.index][at.pos][1]:data[at.index][1];add(kind==='chain'?'        return self.buckets[index][pos][1]':'        return self.data[index][1]',`Return ${value}; zero is valid stored data.`,{method:name,done:[at.index]});return value;}
      if(kind==='chain')data[at.index].splice(at.pos,1);else data[at.index]=DELETED;count--;deletes++;
      add('        self.count -= 1',kind==='chain'?`Delete key ${key} from its bucket; later bucket references shift.`:`Replace key ${key} with DELETED; later colliding keys remain reachable.`,{method:'delete',changing:[at.index]});return null;
    }
    function rehash(nextCapacity){
      if(kind==='linear'&&nextCapacity<count){add('            raise ValueError("new capacity cannot hold all live keys")','Reject the shrink before allocating or changing state.',{method:'rehash'});throw new TableFault('ValueError','new capacity cannot hold all live keys');}
      oldData=data;oldCapacity=capacity;capacity=nextCapacity;data=kind==='chain'?Array.from({length:capacity},()=>[]):Array(capacity).fill(null);count=0;rebuilding=true;rehashes++;peakSlots=Math.max(peakSlots,oldCapacity+capacity);
      add('        self.count = 0',`Allocate ${capacity} new ${kind==='chain'?'bucket headers':'slots'} while retaining ${oldCapacity} old ones. Start rebuilding the new count.`,{method:'rehash'});
      for(let i=0;i<oldData.length;i++){
        scanVisits++;add(kind==='chain'?'        for bucket in old:':'        for entry in old:',`Scan old ${kind==='chain'?'bucket':'slot'} ${i}; only live pairs are reinserted.`,{method:'rehash',oldChecking:[i]});
        if(kind==='chain'){for(const[key,value]of oldData[i]){put(key,value);add('                self.put(key, value)  # Recompute homes in the new table.',`Rebuilt key ${key} using the new capacity ${capacity}.`,{method:'rehash',oldChecking:[i]});}}
        else{const entry=oldData[i];if(entry!==null&&entry!==DELETED){put(entry[0],entry[1]);add('                self.put(entry[0], entry[1])  # Tombstones are not reinserted.',`Rebuilt key ${entry[0]}; old tombstones do not enter the new table.`,{method:'rehash',oldChecking:[i]});}}
      }
      oldData=null;oldCapacity=0;rebuilding=false;return null;
    }
    add('        self.count = 0',`Initialize ${capacity} empty ${kind==='chain'?'list buckets':'slots'}.`,{method:'__init__',boundary:true});
    pairs.forEach(([key,value],i)=>{operation=`Starting pair ${i+1}: put ${key} ${value}`;put(key,value);add('        table.put(key, value)','Initial puts count; repeated equal keys update rather than duplicate.',{boundary:true});});
    commands.forEach(([name,...args],i)=>{
      operation=`Command ${i+1}: ${name}${args.length?' '+args.join(' '):''}`;let result;
      try{if(name==='put')result=put(args[0],args[1]);else if(name==='rehash')result=rehash(args[0]);else if(name==='size'){result=count;add('        return self.count',`Return size ${count}.`,{method:'size'});}else result=access(name,args[0]);}
      catch(failure){if(!(failure instanceof TableFault))throw failure;if(failure.kind==='KeyError')missing++;else if(failure.kind==='OverflowError')fullRejects++;else resizeRejects++;result={error:failure.message};add('        except (KeyError, OverflowError, ValueError) as error:','The driver records this error and continues.');}
      outputs.push(result);latest=result&&typeof result==='object'?result.error:`${name} returned ${py(result)}`;
      add(result&&typeof result==='object'?'            results.append({"error": type(error).__name__ + ": " + str(error)})':'            results.append(getattr(table, name)(*args))',`Command complete: ${latest}.`,{boundary:true});
    });
    operation='All commands complete';add('    return table, results','Return the table and completed command results.',{boundary:true,finished:true,done:data.map((c,i)=>(kind==='chain'?c.length:c!==null&&c!==DELETED)?i:-1).filter(i=>i>=0)});return steps;
  }

  const solutions = [
  {
    "title": "Design HashMap",
    "difficulty": "Easy",
    "slug": "design-hashmap",
    "problem": "Implement MyHashMap with put(key,value), get(key), and remove(key). Keys/values are nonnegative integers; get returns -1 when absent, and removing an absent key does nothing. Do not use Python dict as the implementation.",
    "hints": [
      "A bucket narrows the search, but full-key equality decides whether to update.",
      "Grow the bucket array when the number of unique keys becomes too large relative to capacity."
    ],
    "brute": "Keep a list of key/value pairs and scan it for every operation. Update an equal key rather than inserting a second copy; this implements the contract without hashing.",
    "bruteCode": "class MyHashMap:\n    def __init__(self):\n        self.items = []\n\n    def put(self, key, value):\n        for i, (stored, old_value) in enumerate(self.items):\n            if stored == key:\n                self.items[i] = (key, value)\n                return\n        self.items.append((key, value))\n\n    def get(self, key):\n        for stored, value in self.items:\n            if stored == key:\n                return value\n        return -1\n\n    def remove(self, key):\n        for i, (stored, value) in enumerate(self.items):\n            if stored == key:\n                del self.items[i]\n                return",
    "bruteCost": "O(n) worst-case search per operation for n live keys; removal can also shift later pair references. O(n) retained storage and scalar/None returns; append has its usual amortized cost but cannot remove the linear search.",
    "optimal": "Use list buckets and grow from capacity 8 by doubling before a new insertion would exceed load 3/4. Equal-key updates return before growth. Rebuilding distributes known-unique pairs directly, without repeating duplicate searches.",
    "optimalCode": "class MyHashMap:\n    def __init__(self):\n        self.buckets = [[] for _ in range(8)]\n        self.count = 0\n\n    def _rehash(self, capacity):\n        old = self.buckets\n        self.buckets = [[] for _ in range(capacity)]\n        for bucket in old:\n            for pair in bucket:  # Pairs are already unique.\n                self.buckets[pair[0] % capacity].append(pair)\n\n    def put(self, key, value):\n        bucket = self.buckets[key % len(self.buckets)]\n        for i, (stored, old_value) in enumerate(bucket):\n            if stored == key:\n                bucket[i] = (key, value)\n                return\n        if 4 * (self.count + 1) > 3 * len(self.buckets):\n            self._rehash(2 * len(self.buckets))\n        self.buckets[key % len(self.buckets)].append((key, value))\n        self.count += 1\n\n    def get(self, key):\n        for stored, value in self.buckets[key % len(self.buckets)]:\n            if stored == key:\n                return value\n        return -1\n\n    def remove(self, key):\n        bucket = self.buckets[key % len(self.buckets)]\n        for i, (stored, value) in enumerate(bucket):\n            if stored == key:\n                del bucket[i]\n                self.count -= 1\n                return",
    "optimalCost": "With well-distributed keys, get/remove have expected O(1) cost and put has expected amortized O(1) cost over growth; any operation can take O(n) in the worst case. A growth rebuild costs O(C+n) using direct redistribution. Retained storage is O(C+n); this version does not shrink after deletion, so C may reflect past peak size, and growth temporarily retains old+new bucket arrays.",
    "trace": [
      [
        "put(1,10); put(9,90)",
        "Capacity 8: both keys start in bucket 1",
        "Keep both full keys"
      ],
      [
        "put(1,0); get(1)",
        "Equal-key update does not increase count",
        "Returns 0"
      ],
      [
        "Seventh distinct insertion",
        "Would exceed 6/8; double to 16 and rehash",
        "New homes can differ"
      ],
      [
        "remove(9); get(9)",
        "Only the matching full key leaves",
        "Returns -1"
      ]
    ],
    "edges": "Missing key, zero value, repeated updates, colliding keys, missing removal, growth boundaries, and reuse after deletion. The official -1 sentinel is safe for nonnegative values; the lab permits negatives and raises KeyError instead.",
    "follow": "The simple modulo hash is not a guarantee against adversarial keys. Doubling controls load but cannot by itself guarantee good distribution; the expected bounds require that distribution assumption."
  },
  {
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return whether an integer list contains any value at least twice. Preserve the input; empty and one-value lists return False.",
    "hints": [
      "Sorting puts equal values next to each other.",
      "While scanning the original order, what information about earlier values is enough?"
    ],
    "brute": "Sort a copy and compare adjacent values. This avoids changing the caller’s list, but pays the sorting cost.",
    "bruteCode": "def contains_duplicate(nums):\n    ordered = sorted(nums)\n    return any(ordered[i] == ordered[i - 1] for i in range(1, len(ordered)))",
    "bruteCost": "O(n log n) worst-case time and O(n) auxiliary sorted-copy storage, with one boolean output. The adjacent scan is linear; no input mutation.",
    "optimal": "Keep a set of values already seen. Check membership before inserting the current value; membership means an earlier equal value exists.",
    "optimalCode": "def contains_duplicate(nums):\n    seen = set()\n    for value in nums:\n        if value in seen:\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time, O(n) auxiliary storage, and one boolean output in the fixed-size-key model. Poor/adversarial hash behavior can degrade total time to O(n²); this uses Python set, not the lab table’s toy layout.",
    "trace": [
      [
        "[2,0,2]",
        "See 2: absent, then add it",
        "{2}"
      ],
      [
        "Next value 0",
        "Absent, then add",
        "{0,2}"
      ],
      [
        "Next value 2",
        "Membership succeeds before insertion",
        "True"
      ]
    ],
    "edges": "Duplicates next to each other or far apart, zeros, negatives, all unique values, and empty input. The answer is about equality, not whether values share a bucket.",
    "follow": "If values lie in a small fixed domain, a direct-address boolean array may avoid hashing. Its storage depends on the domain size, not just the number of live values."
  },
  {
    "title": "Group Anagrams",
    "difficulty": "Medium",
    "slug": "group-anagrams",
    "problem": "Group lowercase English words that have the same character multiplicities. Empty words are allowed; group/member order may be arbitrary, and the input list stays unchanged.",
    "hints": [
      "Anagrams share a canonical signature, such as sorted letters.",
      "For a fixed 26-letter alphabet, character counts form a fixed-length hashable key."
    ],
    "brute": "Sort each word into a tuple signature, then scan the existing group signatures to find an equal one. A signature identifies equality; scanning all groups wastes work.",
    "bruteCode": "def group_anagrams(words):\n    if any(any(not \"a\" <= char <= \"z\" for char in word) for word in words):\n        raise ValueError(\"lowercase English words are required\")\n    keys, groups = [], []\n    for word in words:\n        key = tuple(sorted(word))\n        for i, old_key in enumerate(keys):\n            if old_key == key:\n                groups[i].append(word)\n                break\n        else:\n            keys.append(key)\n            groups.append([word])\n    return groups",
    "bruteCost": "For n words, total S characters, and longest length L: sorting costs O(S log(L+1)), while scanning group signatures can cost O(n²(L+1)). Auxiliary signatures use O(S+g) space for g groups, separate from O(n+g) output references; strings are reused, not copied.",
    "optimal": "Count the 26 letters of each word and use the count tuple as a dictionary key. Equal signatures share one output group, while collisions are still resolved by full-key equality inside the dictionary.",
    "optimalCode": "def group_anagrams(words):\n    if any(any(not \"a\" <= char <= \"z\" for char in word) for word in words):\n        raise ValueError(\"lowercase English words are required\")\n    groups = {}\n    for word in words:\n        counts = [0] * 26\n        for char in word:\n            counts[ord(char) - ord(\"a\")] += 1\n        key = tuple(counts)\n        if key not in groups:\n            groups[key] = []\n        groups[key].append(word)\n    return list(groups.values())",
    "optimalCost": "Expected O(S+26n) time, including building/hashing fixed-length signatures; hash degradation can make map work O(26n²). Auxiliary keys/maps use O(26g) space, separate from O(n+g) returned group references. No sorted character copies or input mutation.",
    "trace": [
      [
        "\"eat\", \"tea\"",
        "Each has counts a=1,e=1,t=1",
        "Same signature/group"
      ],
      [
        "\"tan\", \"ate\"",
        "tan opens a new signature; ate matches eat",
        "Two groups"
      ],
      [
        "\"\" and \"\"",
        "All 26 counts are zero for each",
        "Same empty-word group"
      ]
    ],
    "edges": "Repeated words, empty list, empty words, one-letter words, and groups of different lengths. Reject uppercase/non-English characters under this contract; a general Unicode version needs a different signature policy.",
    "follow": "Why a tuple rather than a mutable list key? Python requires dictionary keys to be hashable, with stable hash/equality while stored; a tuple is hashable only when all its elements are hashable."
  },
  {
    "title": "Longest Consecutive Sequence",
    "difficulty": "Medium",
    "slug": "longest-consecutive-sequence",
    "problem": "Return the length of the longest run of consecutive integer values in an unsorted list, ignoring duplicates. The run need not be contiguous in the input; empty input returns 0.",
    "hints": [
      "After sorting, duplicates must not reset the run.",
      "In a set, start a forward walk only when value-1 is absent."
    ],
    "brute": "Sort a copy, skip equal neighbors, and extend or reset a running length depending on whether the next distinct value is exactly one larger.",
    "bruteCode": "def longest_consecutive(nums):\n    ordered = sorted(nums)\n    if not ordered:\n        return 0\n    best = run = 1\n    for i in range(1, len(ordered)):\n        if ordered[i] == ordered[i - 1]:\n            continue\n        run = run + 1 if ordered[i] == ordered[i - 1] + 1 else 1\n        best = max(best, run)\n    return best",
    "bruteCost": "O(n log n) worst-case time for sorting, O(n) auxiliary copied storage, and one integer output. The scan itself is linear and preserves nums.",
    "optimal": "Build a set of unique values. Only a run’s smallest value has no predecessor, so only it walks the run; other values skip the inner walk.",
    "optimalCode": "def longest_consecutive(nums):\n    unique = set(nums)\n    best = 0\n    for value in unique:\n        if value - 1 not in unique:\n            end = value\n            while end in unique:\n                end += 1\n            best = max(best, end - value)\n    return best",
    "optimalCost": "Expected O(n) total time: every unique integer belongs to one forward run, despite the nested loop. O(n) auxiliary set storage and one integer output; worst-case hash degradation can make the total O(n²), with fixed-size arithmetic assumed.",
    "trace": [
      [
        "[100,4,200,1,3,2,2]",
        "Unique values; only 1 starts the 1..4 run",
        "Walk length 4"
      ],
      [
        "Values 2,3,4",
        "Each has a predecessor, so skip walking",
        "No repeated run traversal"
      ],
      [
        "100 and 200",
        "Each starts a one-value run",
        "Best remains 4"
      ]
    ],
    "edges": "Empty, all equal, negative-to-zero runs, isolated gaps, and duplicate run starts. Iterating the original duplicate-filled input could repeat the same start walk; iterate unique values.",
    "follow": "This is not a longest contiguous subarray problem. Explain the total number of membership checks rather than claiming that every nested loop is quadratic."
  },
  {
    "title": "Minimum Window Substring",
    "difficulty": "Hard",
    "slug": "minimum-window-substring",
    "problem": "Return the shortest substring of s containing every character occurrence required by t, including duplicates. Return an empty string if impossible or t is empty; keep the earliest window if minimum lengths tie, and compare Python code points exactly without normalization/case folding.",
    "hints": [
      "A dictionary must count required occurrences, not just distinct characters.",
      "Once a window covers t, move its left edge until coverage would fail."
    ],
    "brute": "For every left edge, build a Counter for successive substring candidates until one covers the target. The first covering right edge is shortest for that left edge; retain the shortest candidate globally.",
    "bruteCode": "from collections import Counter\n\ndef min_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    best = \"\"\n    for left in range(len(s)):\n        for right in range(left + 1, len(s) + 1):\n            window = Counter(s[left:right])\n            if all(window[char] >= count for char, count in need.items()):\n                if not best or right - left < len(best):\n                    best = s[left:right]\n                break\n    return best",
    "bruteCost": "For lengths n,m and d distinct target characters, up to O(n²) candidates each copy/count O(n) characters and check O(d) requirements: expected O(m+n²(n+d)) time under ordinary dictionary behavior. O(n+d) auxiliary candidate/count storage, plus the returned string; hash degradation can worsen map work.",
    "optimal": "Keep required counts, current counts for relevant characters, and a missing-occurrence total initially len(t). Extend right; while no occurrences are missing, record the candidate and shrink left. Each boundary advances at most n times; retain only indices until the final output slice.",
    "optimalCode": "from collections import Counter\n\ndef min_window(s, t):\n    if not t:\n        return \"\"\n    need = Counter(t)\n    have = {}\n    missing = len(t)\n    left = best_start = 0\n    best_length = len(s) + 1\n    for right, char in enumerate(s):\n        if char in need:\n            have[char] = have.get(char, 0) + 1\n            if have[char] <= need[char]:\n                missing -= 1\n        while missing == 0:\n            if right - left + 1 < best_length:\n                best_start, best_length = left, right - left + 1\n            outgoing = s[left]\n            if outgoing in need:\n                have[outgoing] -= 1\n                if have[outgoing] < need[outgoing]:\n                    missing += 1\n            left += 1\n    return \"\" if best_length > len(s) else s[best_start:best_start + best_length]",
    "optimalCost": "Expected O(n+m) time, including the final output slice, with O(d) auxiliary count maps and O(result length) output. Worst-case map degradation can make dictionary work O((n+m)(d+1)); keys are individual code points and numeric operations use the fixed-size model.",
    "trace": [
      [
        "s=\"ADOBECODEBANC\", t=\"ABC\"",
        "First cover ADOBEC; shrink until one requirement is lost",
        "Best length 6"
      ],
      [
        "Later right edge reaches final C",
        "Window can shrink to BANC while preserving A,B,C",
        "Best BANC, length 4"
      ],
      [
        "t=\"AABC\" instead",
        "A is required twice; a set is insufficient",
        "Track missing occurrences"
      ]
    ],
    "edges": "Empty text/target, target longer than text, repeated target letters, irrelevant characters, exact zero-deficit boundaries, Unicode code points, and equal-length minimum windows. A character with zero deficit is satisfied; it is not absent.",
    "follow": "A set cannot represent multiplicities. For a guaranteed small alphabet, an indexed count array can replace the maps; that changes storage assumptions rather than the sliding-window invariant."
  }
];
  const practice = [["Design HashMap", "Easy", "design-hashmap", "Bucket search plus full-key equality"], ["Contains Duplicate", "Easy", "contains-duplicate", "Remember earlier values"], ["Valid Anagram", "Easy", "valid-anagram", "Frequency equality"], ["Two Sum", "Easy", "two-sum", "Check complement before insertion"], ["Group Anagrams", "Medium", "group-anagrams", "Canonical hashable signatures"], ["Longest Consecutive Sequence", "Medium", "longest-consecutive-sequence", "Walk each unique run once"], ["Subarray Sum Equals K", "Medium", "subarray-sum-equals-k", "Count earlier prefix sums"], ["Top K Frequent Elements", "Medium", "top-k-frequent-elements", "Count before selecting"], ["Minimum Window Substring", "Hard", "minimum-window-substring", "Track required multiplicities"], ["Substring with Concatenation of All Words", "Hard", "substring-with-concatenation-of-all-words", "Count fixed-length tokens"]];
  const quiz = [{"question": "Keys 1 and 6 have the same home modulo 5. Are they the same key?", "options": ["Yes; the home index defines identity", "No; compare the full keys", "Only when their values are zero"], "correct": 1, "why": "A collision shares a bucket or probe starting point, not equality. Both full keys can coexist with different values."}, {"question": "During linear probing, what does DELETED mean?", "options": ["Stop: the key cannot be later", "Return the tombstone as a value", "Continue searching; remember it as a possible insertion slot"], "correct": 2, "why": "A later colliding key may lie beyond this marker. A never-used None slot can stop the search; a tombstone cannot."}, {"question": "Why not immediately insert into the first tombstone?", "options": ["An equal key might occur later and must be updated", "Tombstones are never reusable", "Every deletion must resize the table"], "correct": 0, "why": "Search until a match, a never-used slot, or one full lap. Otherwise an update could accidentally create a duplicate key."}, {"question": "A table with 4 live keys and 8 slots updates an existing key. What is its live load factor?", "options": ["5/8", "4/8", "8/4"], "correct": 1, "why": "Updating the value does not add a distinct key. Live load is n/M; for probing, tombstones additionally affect used occupancy and search cost."}, {"question": "After rehashing from capacity 5 to 8, what must happen?", "options": ["Copy each old slot to the same index", "Change values to match their new slots", "Recompute each live key’s home with the new capacity"], "correct": 2, "why": "The modulo divisor changed, so keys must be redistributed, not copied to old indices. Rebuilding also discards tombstones; the lab does not resize automatically."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('hash-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('hash-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-hash-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('hash-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`hash-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('hash-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain collisions!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="hash-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="hash-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('hash-quiz-saved').textContent = store.write('dsa-hash-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('hash-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-hash-quiz-v1', answers); render();
      document.getElementById('hash-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('hash-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form=document.getElementById('hash-form'),kind=document.getElementById('hash-kind'),capacity=document.getElementById('hash-capacity'),pairs=document.getElementById('hash-pairs'),commands=document.getElementById('hash-commands'),error=document.getElementById('hash-error');
    class HashPlayer extends window.DSAAnimator {render(){super.render();const active=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');if(active&&panel){const row=active.getBoundingClientRect(),box=panel.getBoundingClientRect();if(row.top<box.top+30||row.bottom>box.bottom-8)panel.scrollTop+=row.top-box.top-40;}}}
    const player=new HashPlayer(document.getElementById('hash-player')),inputs=[capacity,pairs,commands];
    function code(){document.getElementById('hash-full-code').textContent=codes[kind.value].join('\n');}
    function clear(){player.load([],codes[kind.value]);error.textContent='';inputs.forEach(input=>input.removeAttribute('aria-invalid'));}
    function build(event){event?.preventDefault();clear();let source=capacity;try{const cap=parseCapacity(capacity.value);source=pairs;const initial=parsePairs(pairs.value);if(kind.value==='linear'&&new Set(initial.map(p=>p[0])).size>cap)throw new Error('Distinct starting keys must fit capacity for linear probing.');source=commands;player.load(recordCommands(kind.value,cap,initial,parseCommands(commands.value)),codes[kind.value]);}catch(failure){source.setAttribute('aria-invalid','true');error.textContent=failure.message;}}
    form.addEventListener('submit',build);inputs.forEach(input=>input.addEventListener('input',clear));kind.addEventListener('change',()=>{code();clear();});
    document.getElementById('hash-delete-example').addEventListener('click',()=>{kind.value='linear';capacity.value='5';pairs.value='1:10,6:60,11:30';commands.value='delete 1; get 11; put 11 0; put 16 40; size';code();build();});
    document.getElementById('hash-full-example').addEventListener('click',()=>{kind.value='linear';capacity.value='3';pairs.value='0:0,3:30,6:60';commands.value='put 9 90; put 3 0; delete 3; get 6; put 6 -1; put 9 90; get 3; delete 99; size; rehash 5; get 9';code();build();});
    document.getElementById('hash-rehash-example').addEventListener('click',()=>{kind.value='linear';capacity.value='5';pairs.value='1:10,6:60,11:30';commands.value='delete 1; rehash 8; get 11; size';code();build();});
    document.getElementById('hash-chain-example').addEventListener('click',()=>{kind.value='chain';capacity.value='5';pairs.value='0:0,5:50,10:10,15:15';commands.value='get 15; put 5 -1; delete 0; get 15; contains 20; size; rehash 10; get 5';code();build();});
    code();build();renderSolutions();setupQuiz();
  }
  window.HashTableLesson={codes,parseCapacity,parsePairs,parseCommands,validatePairs,validateCommands,validateRun,recordCommands,solutions,practice,quiz};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
