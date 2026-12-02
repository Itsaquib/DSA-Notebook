/* String-key dictionary semantics; insertion order is logical, not a hash-table layout. */
(() => {
  'use strict';
  const operationsCode = `def run_map(pairs, commands):
    mapping = {}
    for key, value in pairs:
        mapping[key] = value  # Repeated keys update without moving position.
    results = []
    for op, *args in commands:
        try:
            if op == "set":
                mapping[args[0]] = args[1]
                result = None
            elif op == "read":
                result = mapping[args[0]]
            elif op == "get":
                result = mapping.get(*args)  # Omitted default is None; no insertion.
            elif op == "contains":
                result = args[0] in mapping  # Keys, not values.
            elif op == "delete":
                del mapping[args[0]]
                result = None
            elif op == "pop":
                result = mapping.pop(*args)  # Optional default for a missing key.
            elif op == "setdefault":
                result = mapping.setdefault(*args)  # Insert only when absent.
            elif op == "popitem":
                result = mapping.popitem()  # Last inserted remaining pair.
            elif op in ("keys", "values", "items"):
                result = list(getattr(mapping, op)())  # Snapshot, not a live view.
            elif op == "size":
                result = len(mapping)
            elif op == "clear":
                mapping.clear()
                result = None
            else:
                raise ValueError("unknown operation")
            results.append(result)
        except KeyError as error:
            results.append({"error": "KeyError: " + str(error)})
    return mapping, results`;
  const frequencyCode = `def count_tokens(tokens):
    counts = {}
    for token in tokens:
        previous = counts.get(token, 0)
        counts[token] = previous + 1
    return counts`;
  const codes={operations:operationsCode.split('\n'),frequency:frequencyCode.split('\n')};
  const keyPattern=/^[A-Za-z_][A-Za-z0-9_]{0,11}$/;
  const arities={set:[2,2],read:[1,1],get:[1,2],contains:[1,1],delete:[1,1],pop:[1,2],setdefault:[1,2],popitem:[0,0],keys:[0,0],values:[0,0],items:[0,0],size:[0,0],clear:[0,0]};
  const validValue=v=>v===null||(Number.isInteger(v)&&Math.abs(v)<=99);
  const clone=value=>Array.isArray(value)?value.map(clone):value&&typeof value==='object'?{...value}:value;
  const py=value=>value===null?'None':typeof value==='boolean'?(value?'True':'False'):typeof value==='string'?`'${value}'`:Array.isArray(value)?`[${value.map(py).join(', ')}]`:String(value);
  function resultText(value,op){if(value&&typeof value==='object'&&!Array.isArray(value))return value.error;if(op==='popitem')return `(${value.map(py).join(', ')})`;if(op==='items')return `[${value.map(pair=>`(${pair.map(py).join(', ')})`).join(', ')}]`;return py(value);}
  class MissingKey extends Error {constructor(key){super(`KeyError: '${key}'`);}}
  function parseValue(text){if(text==='None')return null;if(!/^-?\d+$/.test(text)||!validValue(Number(text)))throw new Error('Values/defaults must be integers from -99 to 99 or the exact token None.');return Number(text);}
  function validatePairs(pairs){if(!Array.isArray(pairs)||pairs.length>8||pairs.some(p=>!Array.isArray(p)||p.length!==2||typeof p[0]!=='string'||!keyPattern.test(p[0])||!validValue(p[1])))throw new Error('Use up to 8 key:value pairs; keys are ASCII names of 1..12 characters, values -99..99 or None.');}
  function parsePairs(text){const raw=String(text).trim();if(raw==='[]')return[];const parts=raw.split(',').map(s=>s.trim());const pairs=parts.map(part=>{const match=/^([A-Za-z_][A-Za-z0-9_]{0,11})\s*:\s*(-?\d+|None)$/.exec(part);if(!match)throw new Error('Enter name:value pairs separated by commas, or [] for empty; values are -99..99 or None.');return[match[1],parseValue(match[2])];});validatePairs(pairs);return pairs;}
  function validateCommands(commands){if(!Array.isArray(commands)||commands.length>20)throw new Error('Use up to 20 commands.');commands.forEach((command,i)=>{const valid=Array.isArray(command)&&Object.hasOwn(arities,command[0]);if(!valid)throw new Error(`Command ${i+1}: unknown operation.`);const[min,max]=arities[command[0]],args=command.slice(1);if(args.length<min||args.length>max||(args.length&&(typeof args[0]!=='string'||!keyPattern.test(args[0])))||(args.length===2&&!validValue(args[1])))throw new Error(`Command ${i+1}: check the key, value/default, and number of arguments.`);});}
  function parseCommands(text){const raw=String(text).trim();if(raw==='[]')return[];const rows=raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean);if(!rows.length||rows.length>20)throw new Error('Use 1 to 20 commands, or [] for no commands.');const commands=rows.map((row,i)=>{const[op,...args]=row.split(/\s+/);if(!Object.hasOwn(arities,op))throw new Error(`Command ${i+1}: unknown operation.`);return[op,...args.map((arg,j)=>j===1?parseValue(arg):arg)];});validateCommands(commands);return commands;}
  function validateRun(pairs,commands){validatePairs(pairs);validateCommands(commands);const map=new Map(pairs);commands.forEach(([op,key,value],i)=>{if(op==='set')map.set(key,value);else if(op==='setdefault'&&!map.has(key))map.set(key,value===undefined?null:value);else if(op==='delete'||op==='pop')map.delete(key);else if(op==='clear')map.clear();else if(op==='popitem'&&map.size)map.delete([...map.keys()].at(-1));if(map.size>10)throw new Error(`Command ${i+1}: the playground supports at most 10 live keys.`);});}
  function validateTokens(tokens){if(!Array.isArray(tokens)||tokens.length>20||tokens.some(t=>typeof t!=='string'||!keyPattern.test(t))||new Set(tokens).size>10)throw new Error('Use up to 20 ASCII name tokens (1..12 characters each) and at most 10 distinct tokens; [] means empty.');}
  function parseTokens(text){const raw=String(text).trim();if(raw==='[]')return[];if(!/^[A-Za-z_][A-Za-z0-9_]{0,11}(?:\s*(?:,\s*|\s+)[A-Za-z_][A-Za-z0-9_]{0,11})*$/.test(raw))throw new Error('Enter name tokens separated by commas/spaces, or [] for empty.');const tokens=raw.split(/[\s,]+/);validateTokens(tokens);return tokens;}
  const mapLane=(entries,state={})=>({label:'Dictionary associations · insertion order, not hash slots or sorted order',values:entries.map(([,v])=>v===null?'None':v),labels:entries.map(([key])=>`key '${key}'`),checking:[...(state.checking||[])],changing:[...(state.changing||[])],done:[...(state.done||[])],emptyMessage:'{} · empty dictionary; no live keys'});
  function recordCommands(pairs,commands){
    validateRun(pairs,commands);const mapping=new Map(),steps=[],outputs=[],outputKinds=[],code=codes.operations;
    let inserts=0,updates=0,writes=0,removals=0,reads=0,gets=0,memberships=0,defaultReturns=0,setdefaults=0,pops=0,popitems=0,materialized=0,snapshots=0,clears=0,errors=0,peak=0;
    let operation='Create empty dictionary',latest='No command result yet.';
    const entries=()=>[...mapping].map(pair=>[...pair]);
    const line=text=>{const index=code.indexOf(text);if(index<0)throw new Error(`Missing Python line: ${text}`);return index+1;};
    function add(text,caption,state={}){
      const now=entries();steps.push({array:now.map(([,v])=>v===null?'None':v),line:line(text),caption,variables:`${operation} · size=${mapping.size} · ${latest}`,entries:now.map(pair=>[...pair]),outputs:outputs.map(clone),outputKinds:[...outputKinds],inserts,updates,writes,removals,reads,gets,memberships,defaultReturns,setdefaults,pops,popitems,materialized,snapshots,clears,errors,peak,boundary:Boolean(state.boundary),finished:Boolean(state.finished),
        metrics:{'New / updated keys':`${inserts} / ${updates}`,'Writes / removed keys':`${writes} / ${removals}`,'Read / get / membership':`${reads} / ${gets} / ${memberships}`,'Defaults returned':defaultReturns,'Setdefault calls':setdefaults,'Successful pop / popitem':`${pops} / ${popitems}`,'Items in list snapshots':materialized,'KeyErrors caught':errors,'Peak live keys':peak},
        lanes:[mapLane(now,state),{label:'Completed command results · None may be data or an operation return',values:outputs.map((v,i)=>resultText(v,outputKinds[i])),labels:outputs.map((_,i)=>`command ${i+1}`),emptyMessage:'No command results yet'}]});
    }
    function set(key,value){if(mapping.has(key))updates++;else inserts++;mapping.set(key,value);writes++;peak=Math.max(peak,mapping.size);}
    add('    mapping = {}','Create an empty native dictionary.',{boundary:true});
    pairs.forEach(([key,value],i)=>{operation=`Starting pair ${i+1}: ${key}: ${py(value)}`;const exists=mapping.has(key);set(key,value);add('        mapping[key] = value  # Repeated keys update without moving position.',exists?`Update '${key}' without moving its existing position.`:`Insert new key '${key}' at the end of iteration order.`,{changing:[[...mapping.keys()].indexOf(key)],boundary:true});});
    commands.forEach(([op,...args],i)=>{
      operation=`Command ${i+1}: ${op}${args.length?' '+args.map((v,j)=>j===0?v:py(v)).join(' '):''}`;const key=args[0],present=mapping.has(key),index=[...mapping.keys()].indexOf(key),fallback=args.length===2?args[1]:null;let result;
      try{
        if(op==='set'){set(key,args[1]);result=null;add('                mapping[args[0]] = args[1]',present?`Update '${key}'; its position stays fixed.`:`Insert '${key}' at the end.`,{changing:[[...mapping.keys()].indexOf(key)]});}
        else if(op==='read'){if(!present)throw new MissingKey(key);reads++;result=mapping.get(key);add('                result = mapping[args[0]]',`Bracket lookup returns ${py(result)}.`,{done:[index]});}
        else if(op==='get'){gets++;result=present?mapping.get(key):fallback;if(!present)defaultReturns++;add('                result = mapping.get(*args)  # Omitted default is None; no insertion.',present?`Key '${key}' exists, so return its stored ${py(result)}, even if it is None.`:`Return default ${py(result)}; '${key}' is still absent.`,{checking:present?[index]:[]});}
        else if(op==='contains'){memberships++;result=present;add('                result = args[0] in mapping  # Keys, not values.',`Key membership is ${py(present)}; values do not decide it.`,{checking:present?[index]:[]});}
        else if(op==='delete'){if(!present)throw new MissingKey(key);mapping.delete(key);removals++;result=null;add('                del mapping[args[0]]',`Remove '${key}'; a later reinsertion would join at the end.`);}
        else if(op==='pop'){if(!present&&args.length===1)throw new MissingKey(key);if(present){result=mapping.get(key);mapping.delete(key);removals++;pops++;}else{result=fallback;defaultReturns++;}add('                result = mapping.pop(*args)  # Optional default for a missing key.',present?`Remove '${key}' and return ${py(result)}.`:`Return default ${py(result)} without insertion or removal.`);}
        else if(op==='setdefault'){setdefaults++;if(present)result=mapping.get(key);else{set(key,fallback);result=fallback;}add('                result = mapping.setdefault(*args)  # Insert only when absent.',present?`Return existing ${py(result)}; setdefault does not replace it.`:`Insert missing '${key}' with default ${py(result)} and return it.`,{changing:present?[]:[[...mapping.keys()].indexOf(key)],checking:present?[index]:[]});}
        else if(op==='popitem'){if(!mapping.size)throw new MissingKey('popitem(): dictionary is empty');result=[...mapping].at(-1);mapping.delete(result[0]);removals++;popitems++;add('                result = mapping.popitem()  # Last inserted remaining pair.',`Remove the last inserted remaining pair ${resultText(result,'popitem')}.`);}
        else if(['keys','values','items'].includes(op)){snapshots++;result=op==='keys'?[...mapping.keys()]:op==='values'?[...mapping.values()]:entries();materialized+=mapping.size;add('                result = list(getattr(mapping, op)())  # Snapshot, not a live view.',`Materialize ${mapping.size} ${op} into a list; later changes do not rewrite this scalar-valued snapshot.`);}
        else if(op==='size'){result=mapping.size;add('                result = len(mapping)',`Return ${result} live keys.`);}
        else if(op==='clear'){removals+=mapping.size;mapping.clear();clears++;result=null;add('                mapping.clear()','Remove every association; clearing an empty map is also valid.');}
      }catch(failure){if(!(failure instanceof MissingKey))throw failure;errors++;result={error:failure.message};add('        except KeyError as error:','The driver catches KeyError, records it, and continues without changing the mapping.');}
      outputs.push(clone(result));outputKinds.push(op);latest=result&&typeof result==='object'&&!Array.isArray(result)?result.error:`${op} returned ${resultText(result,op)}`;
      add(result&&typeof result==='object'&&!Array.isArray(result)?'            results.append({"error": "KeyError: " + str(error)})':'            results.append(result)',`Command complete: ${latest}.`,{boundary:true});
    });
    operation='All commands complete';add('    return mapping, results','Return the dictionary and completed command results.',{boundary:true,finished:true,done:[...mapping].map((_,i)=>i)});return steps;
  }
  function recordFrequency(tokens){
    validateTokens(tokens);const counts=new Map(),steps=[];let processed=0,lookups=0,hits=0,defaults=0,inserts=0,updates=0,peak=0;
    function add(line,caption,state={}){const now=[...counts].map(pair=>[...pair]);steps.push({array:[...tokens],line,caption,variables:`tokens processed=${processed}/${tokens.length}, distinct keys=${counts.size}${state.previous===undefined?'':`, previous count=${state.previous}`}`,entries:now.map(pair=>[...pair]),processed,lookups,hits,defaults,inserts,updates,peak,result:state.finished?now.map(pair=>[...pair]):undefined,finished:Boolean(state.finished),metrics:{'Tokens examined':processed,'Get calls':lookups,'Existing / default reads':`${hits} / ${defaults}`,'New / updated keys':`${inserts} / ${updates}`,'Peak live keys':peak},lanes:[mapLane(now,state),{label:'Original token stream · first appearance determines key order',values:[...tokens],labels:tokens.map((_,i)=>`token ${i+1}`),checking:processed<tokens.length?[processed]:[],done:Array.from({length:processed},(_,i)=>i),emptyMessage:'[] · no input tokens'}]});}
    add(2,'Start an empty output dictionary; no default reads have inserted anything.');
    for(const token of tokens){add(3,`Process token '${token}'.`);const present=counts.has(token),previous=present?counts.get(token):0;lookups++;if(present)hits++;else defaults++;add(4,`get('${token}', 0) returns ${previous} without changing the dictionary.`,{previous,checking:present?[[...counts.keys()].indexOf(token)]:[]});counts.set(token,previous+1);if(present)updates++;else inserts++;processed++;peak=Math.max(peak,counts.size);add(5,`Assign ${previous+1} to '${token}'; ${present?'keep its original position':'append this new key to iteration order'}.`,{changing:[[...counts.keys()].indexOf(token)]});}
    add(6,'Return the counts dictionary in first-seen key order.',{finished:true,done:[...counts].map((_,i)=>i)});return steps;
  }

  const solutions = [
  {
    "title": "Two Sum",
    "difficulty": "Easy",
    "slug": "two-sum",
    "problem": "Return two distinct indices whose integer values add to target. The official problem guarantees one answer; this complete function also returns None if no answer exists, and accepts any valid pair when several exist.",
    "hints": [
      "For the current value, which earlier value would complete the target?",
      "Check before storing the current index so one element cannot pair with itself."
    ],
    "brute": "Test every pair of distinct indices i < j. This directly checks the contract, but repeats the search for a complement.",
    "bruteCode": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return None",
    "bruteCost": "O(n²) worst-case time, O(1) auxiliary space, and a constant-size pair or None output. Input is unchanged.",
    "optimal": "Map each earlier value to an index. Query target-value first, then store the current value/index if no pair was found; equal values at different indices remain valid.",
    "optimalCode": "def two_sum(nums, target):\n    seen = {}\n    for index, value in enumerate(nums):\n        complement = target - value\n        if complement in seen:\n            return [seen[complement], index]\n        seen[value] = index\n    return None",
    "optimalCost": "Expected O(n) time and O(n) auxiliary dictionary space with fixed-size integers; worst-case hash degradation can make time O(n²). Output is a constant-size pair or None; dictionary position order is not used.",
    "trace": [
      [
        "nums=[3,3], target=6",
        "First 3: no earlier complement; store 3→0",
        "No pair yet"
      ],
      [
        "Second 3",
        "Complement 3 exists at index 0",
        "Return [0,1]"
      ],
      [
        "nums=[3], target=6",
        "Check before insertion prevents self-pairing",
        "None"
      ]
    ],
    "edges": "Empty, one element, duplicates, zero, negatives, absent answer, and multiple valid pairs. Dictionary index 0 is valid data; use membership rather than a truthiness check on the stored index.",
    "follow": "Why may a later duplicate overwrite an earlier index? If a complement is found later, either retained index is earlier and distinct; uniqueness of returned indices matters, not keeping every occurrence."
  },
  {
    "title": "Isomorphic Strings",
    "difficulty": "Easy",
    "slug": "isomorphic-strings",
    "problem": "Decide whether characters in s can be replaced consistently to form t with a one-to-one mapping. Lengths must match; compare Python code points exactly, without case folding or normalization.",
    "hints": [
      "Equal source characters must correspond to equal target characters.",
      "A forward map alone can accidentally allow two source characters to share one target."
    ],
    "brute": "Compare every pair of positions: equality in the source must agree with equality in the target. This checks the one-to-one pattern without any maps.",
    "bruteCode": "def isomorphic(s, t):\n    if len(s) != len(t):\n        return False\n    for i in range(len(s)):\n        for j in range(i):\n            if (s[i] == s[j]) != (t[i] == t[j]):\n                return False\n    return True",
    "bruteCost": "O(n²) worst-case time and O(1) auxiliary space, with one boolean output for equal-length inputs. A length mismatch returns immediately.",
    "optimal": "Keep both source→target and target→source dictionaries. Reject a conflicting association in either direction, then record the pair; this enforces a bijection, meaning a consistent one-to-one correspondence.",
    "optimalCode": "def isomorphic(s, t):\n    if len(s) != len(t):\n        return False\n    forward, reverse = {}, {}\n    for left, right in zip(s, t):\n        if left in forward and forward[left] != right:\n            return False\n        if right in reverse and reverse[right] != left:\n            return False\n        forward[left] = right\n        reverse[right] = left\n    return True",
    "optimalCost": "Expected O(n) time and O(u+v) auxiliary entries for distinct source/target code points, bounded by O(n); worst-case hash behavior can make time O(n²). One boolean output; no input mutation.",
    "trace": [
      [
        "\"egg\" → \"add\"",
        "Record e→a and a→e, then g→d and d→g",
        "Consistent"
      ],
      [
        "Last g→d",
        "Both existing associations agree",
        "True"
      ],
      [
        "\"ab\" → \"aa\"",
        "After a→a, reverse[a] is already a",
        "Reject b→a; False"
      ]
    ],
    "edges": "Empty strings, different lengths, repeated characters, space/digit characters, Unicode code points, and a many-to-one mapping attempt. Two maps are necessary for the stated bijection, not just consistency in one direction.",
    "follow": "A last-seen-position signature can solve the same pattern check. State what equality the key represents rather than confusing dictionary insertion order with the character pattern."
  },
  {
    "title": "Subarray Sum Equals K",
    "difficulty": "Medium",
    "slug": "subarray-sum-equals-k",
    "problem": "Count all nonempty contiguous subarrays of an integer list whose sum equals k. Values may be negative or zero; return an integer count without changing nums.",
    "hints": [
      "If the current prefix sum is p, a prior prefix p-k starts a valid interval.",
      "Several earlier prefixes may have the same sum, so store counts rather than membership."
    ],
    "brute": "Choose each start, extend its end, and update a running sum. Count every matching end; do not stop after the first because later values may add zero or cancel.",
    "bruteCode": "def subarray_sum(nums, k):\n    answer = 0\n    for start in range(len(nums)):\n        total = 0\n        for end in range(start, len(nums)):\n            total += nums[end]\n            if total == k:\n                answer += 1\n    return answer",
    "bruteCost": "O(n²) time and O(1) auxiliary space, with one integer output. Running sums avoid copying each candidate slice.",
    "optimal": "Start prefix frequencies with {0:1} for the empty prefix before the list. Add the current value, query how many earlier prefixes equal prefix-k, and only then record the current prefix.",
    "optimalCode": "def subarray_sum(nums, k):\n    frequency = {0: 1}\n    prefix = answer = 0\n    for value in nums:\n        prefix += value\n        answer += frequency.get(prefix - k, 0)\n        frequency[prefix] = frequency.get(prefix, 0) + 1\n    return answer",
    "optimalCost": "Expected O(n) time, O(n) auxiliary prefix-count entries, and one integer output; worst-case dictionary degradation can make time O(n²). The count can reach n(n+1)/2, and costs assume fixed-size arithmetic.",
    "trace": [
      [
        "nums=[1,-1,0], k=0",
        "Begin frequency {0:1}",
        "answer=0"
      ],
      [
        "Read 1",
        "prefix 1 has no earlier matching prefix",
        "answer=0"
      ],
      [
        "Read -1",
        "prefix 0 matches one earlier 0; then record current 0",
        "answer=1"
      ],
      [
        "Read 0",
        "prefix 0 matches two earlier 0 prefixes",
        "answer=3"
      ]
    ],
    "edges": "Empty, all zeros, negative values, repeated prefix sums, and intervals starting at index zero. Query before incrementing, especially for k=0, to avoid counting an empty interval.",
    "follow": "A positive-only sliding-window argument fails with negatives. A set also loses how many earlier starts share the same prefix sum; the value must be a frequency."
  },
  {
    "title": "Sort Characters By Frequency",
    "difficulty": "Medium",
    "slug": "sort-characters-by-frequency",
    "problem": "Return the characters of s grouped by decreasing occurrence count. The official problem permits any tie order; here equal-frequency groups follow each character’s first appearance in s, comparing exact Python code points.",
    "hints": [
      "First count each distinct character once, instead of rescanning s for every character.",
      "Frequencies are integers from 1 to len(s), so groups can be indexed by their frequency."
    ],
    "brute": "Sort all characters using a key that rescans s for the character’s count and first position. The tuple key enforces the chosen tie policy, but recomputing counts repeats linear work.",
    "bruteCode": "def frequency_sort(s):\n    return \"\".join(sorted(s, key=lambda char: (-s.count(char), s.index(char))))",
    "bruteCost": "O(n²) worst-case time: count/index work is O(n) for each of n sort keys, plus sorting. O(n) auxiliary character/key storage and O(n) returned text; input is unchanged.",
    "optimal": "Count with a dictionary in first-seen order, then append each character to the list indexed by its frequency. Walk frequencies from high to low, expanding each character group once; those lists are frequency buckets, not hash-collision buckets.",
    "optimalCode": "def frequency_sort(s):\n    counts = {}\n    for char in s:\n        counts[char] = counts.get(char, 0) + 1\n    buckets = [[] for _ in range(len(s) + 1)]\n    for char, count in counts.items():\n        buckets[count].append(char)\n    pieces = []\n    for count in range(len(s), 0, -1):\n        for char in buckets[count]:\n            pieces.append(char * count)\n    return \"\".join(pieces)",
    "optimalCost": "Expected O(n) time: counting, bucket initialization/scan, and expansion/join each do linear total work. Auxiliary buckets/maps/pieces use O(n+u) space for u distinct characters, with O(n) output; poor hashing can degrade counting to O(n²). Pieces and the joined output coexist at peak.",
    "trace": [
      [
        "s=\"tree\"",
        "Counts in first-seen order: t:1, r:1, e:2",
        "Three associations"
      ],
      [
        "Frequency buckets",
        "bucket 2=[e]; bucket 1=[t,r]",
        "Preserve first-seen ties"
      ],
      [
        "Expand high to low",
        "\"ee\" + \"t\" + \"r\"",
        "\"eetr\""
      ]
    ],
    "edges": "Empty, one character, all equal, all different, repeated ties, and Unicode code points. Dictionary order is not frequency order; the bucket scan supplies the ranking.",
    "follow": "Sorting only the u distinct keys by frequency is an O(n+u log u) expected-time alternative that avoids n bucket headers. First-seen tie order is this solution’s explicit policy, not a universal map guarantee."
  },
  {
    "title": "Substring with Concatenation of All Words",
    "difficulty": "Hard",
    "slug": "substring-with-concatenation-of-all-words",
    "problem": "Return all starting indices where a substring of s is a concatenation of every word exactly once, in any order, including duplicate words. Words have equal positive code-point length; an empty word list returns [], invalid lengths raise ValueError, and output index order may be arbitrary.",
    "hints": [
      "Equal word length lets you scan aligned tokens rather than arbitrary characters.",
      "Track required and current token counts, shrinking when the new token is overrepresented.",
      "Scan every offset from 0 through word length minus one."
    ],
    "brute": "At every possible starting index, split the candidate into word-sized pieces and compare its Counter with the required Counter. This independently checks multiplicities but recounts overlapping candidates.",
    "bruteCode": "from collections import Counter\n\ndef concatenation_starts(s, words):\n    if not words:\n        return []\n    width = len(words[0])\n    if width == 0 or any(len(word) != width for word in words):\n        raise ValueError(\"words must have equal positive length\")\n    total = width * len(words)\n    if total > len(s):\n        return []\n    need = Counter(words)\n    answer = []\n    for start in range(len(s) - total + 1):\n        pieces = [s[pos:pos + width] for pos in range(start, start + total, width)]\n        if Counter(pieces) == need:\n            answer.append(start)\n    return answer",
    "bruteCost": "For text length n, q words of length L: expected O((n+1)qL) time with ordinary hashing, including copied token slices and comparisons. O(qL+d) auxiliary candidate/count storage for d distinct words, plus O(a) output indices; hash degradation adds dictionary costs.",
    "optimal": "For each offset, advance by whole words. Reset on an unrecognized word; otherwise add its count and move left until no token exceeds its requirement. When the live token count equals the word-list length, record the start and drop one left token so overlapping answers remain possible.",
    "optimalCode": "from collections import Counter\n\ndef concatenation_starts(s, words):\n    if not words:\n        return []\n    width = len(words[0])\n    if width == 0 or any(len(word) != width for word in words):\n        raise ValueError(\"words must have equal positive length\")\n    total = width * len(words)\n    if total > len(s):\n        return []\n    need = Counter(words)\n    answer = []\n    for offset in range(width):\n        left, live = offset, 0\n        have = {}\n        for right in range(offset, len(s) - width + 1, width):\n            word = s[right:right + width]\n            if word not in need:\n                have.clear()\n                live = 0\n                left = right + width\n                continue\n            have[word] = have.get(word, 0) + 1\n            live += 1\n            while have[word] > need[word]:\n                old = s[left:left + width]\n                have[old] -= 1\n                left += width\n                live -= 1\n            if live == len(words):\n                answer.append(left)\n                old = s[left:left + width]\n                have[old] -= 1\n                left += width\n                live -= 1\n    return answer",
    "optimalCost": "Expected O((n+q)L) time for Python slicing/hashing/comparing L-character tokens; it is not generally O(n) when L varies. Across offsets, right-token positions and left advances are O(n); clears are charged to entries added since the previous reset. O(dL+d) auxiliary retained token/count storage and O(a) output indices; adverse hashing can raise map work to O((n+q)(d+1)L).",
    "trace": [
      [
        "s=\"barfoothefoobarman\", words=[foo,bar]",
        "Width 3; scan offset 0",
        "need {foo:1,bar:1}"
      ],
      [
        "Read bar, then foo",
        "Two valid tokens cover every requirement",
        "Record index 0; drop left bar"
      ],
      [
        "Read the",
        "Unrecognized token: reset the current counts",
        "Next left index 9"
      ],
      [
        "Read foo, then bar",
        "Requirements satisfied again",
        "Record index 9"
      ]
    ],
    "edges": "Duplicate words, overlapping matches, invalid zero/mixed word lengths, words longer than the text, empty words list, offset-dependent matches, and Unicode code points. Visit every alignment; output may appear in offset order rather than sorted order.",
    "follow": "A set loses duplicate requirements, and character-level counts lose word boundaries. If tokens were precomputed/interned, the token-operation model could be linear; account separately for creating that representation."
  }
];
  const practice = [["Two Sum", "Easy", "two-sum", "Value → earlier index"], ["Isomorphic Strings", "Easy", "isomorphic-strings", "Enforce both mapping directions"], ["Word Pattern", "Easy", "word-pattern", "One-to-one token associations"], ["Ransom Note", "Easy", "ransom-note", "Available occurrence counts"], ["Subarray Sum Equals K", "Medium", "subarray-sum-equals-k", "Prior prefix → number of starts"], ["Sort Characters By Frequency", "Medium", "sort-characters-by-frequency", "Count before ranking"], ["Find All Anagrams in a String", "Medium", "find-all-anagrams-in-a-string", "Sliding multiplicities"], ["Continuous Subarray Sum", "Medium", "continuous-subarray-sum", "Remainder → suitable earlier index"], ["Substring with Concatenation of All Words", "Hard", "substring-with-concatenation-of-all-words", "Aligned token counts"], ["Max Points on a Line", "Hard", "max-points-on-a-line", "Stretch: normalized direction keys"]];
  const quiz = [{"question": "What does d.get('plum', 7) do if plum is missing?", "options": ["Inserts plum with value 7", "Returns 7 without inserting plum", "Raises KeyError"], "correct": 1, "why": "get reads with a fallback. Use membership to check whether a key exists; setdefault is the operation here that can insert a missing default."}, {"question": "If d={'pear': None}, what does d.setdefault('pear', 9) return?", "options": ["None; the existing association is preserved", "9; None means the key is missing", "A KeyError"], "correct": 0, "why": "Membership is separate from the stored value. An existing None is data, so setdefault returns it without replacing or moving the key."}, {"question": "In Python 3.7+, what happens to iteration order after updating a key, then deleting and reinserting it?", "options": ["Both updates and reinsertion sort the keys", "Updating always moves the key to the front", "Update keeps its position; reinsertion joins at the end"], "correct": 2, "why": "Python dict preserves insertion order. Replacing a value does not insert a new key; deleting removes that position, and a later new insertion joins at the end."}, {"question": "For d={'pear': 0}, which expression tests for the key?", "options": ["0 in d", "'pear' in d", "bool(d['pear'])"], "correct": 1, "why": "Dictionary membership tests keys. A stored zero is falsey, so its truthiness cannot prove whether the key exists."}, {"question": "Why query prefix-k before recording the current prefix in Subarray Sum Equals K?", "options": ["To sort prefix sums", "To avoid creating a dictionary", "To use only earlier starts and avoid an empty interval"], "correct": 2, "why": "The map stores prefixes strictly before the current end. Recording first would let the current prefix match itself when k=0, incorrectly counting an empty interval."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('maps-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('maps-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-maps-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('maps-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`maps-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('maps-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain dictionary defaults!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="maps-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="maps-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('maps-quiz-saved').textContent = store.write('dsa-maps-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('maps-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-maps-quiz-v1', answers); render();
      document.getElementById('maps-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('maps-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot() {
    const form=document.getElementById('maps-form'),mode=document.getElementById('maps-mode'),pairs=document.getElementById('maps-pairs'),commands=document.getElementById('maps-commands'),tokens=document.getElementById('maps-tokens'),error=document.getElementById('maps-error');
    class MapPlayer extends window.DSAAnimator {render(){super.render();const active=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');if(active&&panel){const row=active.getBoundingClientRect(),box=panel.getBoundingClientRect();if(row.top<box.top+30||row.bottom>box.bottom-8)panel.scrollTop+=row.top-box.top-40;}}}
    const player=new MapPlayer(document.getElementById('maps-player')),inputs=[pairs,commands,tokens];
    function fields(){[['maps-pair-field',mode.value==='operations'],['maps-command-field',mode.value==='operations'],['maps-token-field',mode.value==='frequency']].forEach(([id,show])=>{const holder=document.getElementById(id);holder.hidden=!show;holder.querySelectorAll('input,textarea').forEach(input=>input.disabled=!show);});document.getElementById('maps-full-code').textContent=codes[mode.value].join('\n');}
    function clear(){player.load([],codes[mode.value]);error.textContent='';inputs.forEach(input=>input.removeAttribute('aria-invalid'));}
    function build(event){event?.preventDefault();clear();let source=pairs;try{let steps;if(mode.value==='operations'){const initial=parsePairs(pairs.value);source=commands;steps=recordCommands(initial,parseCommands(commands.value));}else{source=tokens;steps=recordFrequency(parseTokens(tokens.value));}player.load(steps,codes[mode.value]);}catch(failure){source.setAttribute('aria-invalid','true');error.textContent=failure.message;}}
    form.addEventListener('submit',build);inputs.forEach(input=>input.addEventListener('input',clear));mode.addEventListener('change',()=>{fields();clear();});
    document.getElementById('maps-none-example').addEventListener('click',()=>{mode.value='operations';pairs.value='empty:None,zero:0';commands.value='get empty 7; get absent 7; contains empty; contains absent; setdefault empty 9; get empty; setdefault absent; contains absent; read absent; pop empty 4; contains empty';fields();build();});
    document.getElementById('maps-order-example').addEventListener('click',()=>{mode.value='operations';pairs.value='pear:1,apple:2';commands.value='set pear 3; keys; delete pear; set pear 4; keys; popitem; items';fields();build();});
    document.getElementById('maps-errors-example').addEventListener('click',()=>{mode.value='operations';pairs.value='[]';commands.value='read lost; delete lost; pop lost; pop lost 0; popitem; set None None; read None; clear; size';fields();build();});
    document.getElementById('maps-frequency-example').addEventListener('click',()=>{mode.value='frequency';tokens.value='pear apple apple pear plum apple';fields();build();});
    fields();build();renderSolutions();setupQuiz();
  }
  window.MapLesson={codes,parseValue,parsePairs,parseCommands,parseTokens,validatePairs,validateCommands,validateRun,validateTokens,recordCommands,recordFrequency,solutions,practice,quiz};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
