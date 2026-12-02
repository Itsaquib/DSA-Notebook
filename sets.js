(() => {
  'use strict';const K=window.DSALesson;
  const codes={operations:`def run_sets(values, other, commands):
    a, b = set(values), set(other)
    results = []
    for op, *args in commands:
        try:
            if op == "add":
                a.add(args[0])
                result = None
            elif op == "remove":
                a.remove(args[0])
                result = None
            elif op == "discard":
                a.discard(args[0])
                result = None
            elif op == "contains":
                result = args[0] in a
            elif op == "union":
                result = sorted(a | b)
            elif op == "intersection":
                result = sorted(a & b)
            elif op == "difference":
                result = sorted(a - b)
            elif op == "symmetric":
                result = sorted(a ^ b)
            elif op == "subset":
                result = a <= b
            elif op == "superset":
                result = a >= b
            elif op == "disjoint":
                result = a.isdisjoint(b)
            elif op == "update":
                a.update(b)
                result = None
            elif op == "intersection_update":
                a.intersection_update(b)
                result = None
            elif op == "difference_update":
                a.difference_update(b)
                result = None
            elif op == "symmetric_update":
                a.symmetric_difference_update(b)
                result = None
            elif op == "clear":
                a.clear()
                result = None
            elif op == "size":
                result = len(a)
            else:
                raise ValueError("unknown operation")
            results.append(result)
        except KeyError as error:
            results.append({"error": "KeyError: " + str(error)})
    return sorted(a), results  # Sorting is presentation, not native set order.`.split('\n'),unique:`def unique_first(values):
    seen = set()
    result = []
    for value in values:
        if value not in seen:
            seen.add(value)
            result.append(value)
    return result`.split('\n')};
  const names={add:1,remove:1,discard:1,contains:1,union:0,intersection:0,difference:0,symmetric:0,subset:0,superset:0,disjoint:0,update:0,intersection_update:0,difference_update:0,symmetric_update:0,clear:0,size:0};
  const sorted=set=>[...set].sort((a,b)=>a-b);
  function parseCommands(text){if(String(text).trim()==='[]')return[];const rows=String(text).trim().split(/[;\n]/).map(s=>s.trim()).filter(Boolean);if(!rows.length||rows.length>20)throw new Error('Use 1..20 commands, or [] for none.');const out=rows.map(row=>{const[name,...args]=row.split(/\s+/);if(!Object.hasOwn(names,name)||args.length!==names[name]||args.some(v=>! /^-?\d+$/.test(v)))throw new Error('Check the set operation and integer argument.');return[name,...args.map(Number)];});validateCommands(out);return out;}
  function validateCommands(commands){if(!Array.isArray(commands)||commands.length>20||commands.some(c=>!Array.isArray(c)||!Object.hasOwn(names,c[0])||c.length!==names[c[0]]+1||c.slice(1).some(v=>!Number.isInteger(v)||Math.abs(v)>99)))throw new Error('Use up to 20 valid set commands, values -99..99.');}
  function combine(a,b,op){if(op==='union'||op==='update')return new Set([...a,...b]);if(op==='intersection'||op==='intersection_update')return new Set([...a].filter(v=>b.has(v)));if(op==='difference'||op==='difference_update')return new Set([...a].filter(v=>!b.has(v)));return new Set([...a,...b].filter(v=>a.has(v)!==b.has(v)));}
  function recordOperations(values,other,commands){K.validateNumbers(values,{limit:8});K.validateNumbers(other,{limit:8});validateCommands(commands);let a=new Set(values);const b=new Set(other),steps=[],outputs=[];let changes=0,checks=0,algebra=0,errors=0,peak=a.size;let deltaAdded=[],deltaRemoved=[],currentOp='',currentValue;const code=codes.operations;
    function add(text,caption,finished=false){const now=sorted(a);steps.push({array:now,line:K.line(code,text),caption,variables:`|A|=${a.size}, |B|=${b.size} · display order is sorted only`,a:[...now],b:sorted(b),deltaAdded:[...deltaAdded],deltaRemoved:[...deltaRemoved],outputs:K.clone(outputs),changes,checks,algebra,errors,peak,finished,result:finished?[...now]:undefined,metrics:{'Membership queries':checks,'Algebra calls':algebra,'Membership changes':changes,'KeyErrors caught':errors,'Peak live A values':peak},lanes:[{label:'A · sorted display copy; native set order is unspecified',values:[...now],labels:now.map(()=>'member'),checking:!finished&&currentOp==='contains'?now.map((v,i)=>v===currentValue?i:-1).filter(i=>i>=0):[],changing:finished?[]:now.map((v,i)=>deltaAdded.includes(v)?i:-1).filter(i=>i>=0),done:finished?now.map((_,i)=>i):[],emptyMessage:'set() · empty set'},{label:'B · unchanged operand, sorted for display',values:sorted(b),labels:sorted(b).map(()=>'member'),emptyMessage:'set()'},{label:'Command results · set results are returned as sorted lists',values:outputs.map(v=>v&&typeof v==='object'&&!Array.isArray(v)?v.error:K.py(v)),changing:!finished&&text.trim().startsWith('results.append')&&outputs.length?[outputs.length-1]:[],emptyMessage:'No results yet'},{label:'Last operation membership changes · recording metadata',values:[...deltaAdded.map(v=>'added '+v),...deltaRemoved.map(v=>'removed '+v)],changing:finished?[]:Array.from({length:deltaAdded.length+deltaRemoved.length},(_,i)=>i),done:finished?Array.from({length:deltaAdded.length+deltaRemoved.length},(_,i)=>i):[],emptyMessage:'No memberships changed'}]});}
    add('    a, b = set(values), set(other)','Build unique memberships; duplicate inputs disappear.');
    commands.forEach(([op,v])=>{let result=null;const before=new Set(a);let text;currentOp=op;currentValue=v;deltaAdded=[];deltaRemoved=[];
      if(op==='remove'&&!a.has(v)){errors++;outputs.push({error:`KeyError: ${v}`});add('            results.append({"error": "KeyError: " + str(error)})',`remove ${v} fails without mutation; the driver continues.`);return;}
      if(op==='add'){a.add(v);text='                a.add(args[0])';}else if(op==='remove'||op==='discard'){a.delete(v);text=`                a.${op}(args[0])`;}else if(op==='contains'){checks++;result=a.has(v);text='                result = args[0] in a';}
      else if(['union','intersection','difference','symmetric','update','intersection_update','difference_update','symmetric_update'].includes(op)){algebra++;const next=combine(a,b,op);if(op.endsWith('update')){a=next;text=op==='symmetric_update'?'                a.symmetric_difference_update(b)':`                a.${op==='update'?'update':op}(b)`;}else{result=sorted(next);const symbol={union:'|',intersection:'&',difference:'-',symmetric:'^'}[op];text=`                result = sorted(a ${symbol} b)`;}}
      else if(op==='subset'||op==='superset'||op==='disjoint'){algebra++;result=op==='subset'?[...a].every(v=>b.has(v)):op==='superset'?[...b].every(v=>a.has(v)):[...a].every(v=>!b.has(v));text=op==='disjoint'?'                result = a.isdisjoint(b)':`                result = a ${op==='subset'?'<=':'>='} b`;}
      else if(op==='clear'){a.clear();text='                a.clear()';}else{result=a.size;text='                result = len(a)';}
      if(a.size>16)throw new Error('The playground supports at most 16 live values in A.');deltaRemoved=[...before].filter(v=>!a.has(v));deltaAdded=[...a].filter(v=>!before.has(v));changes+=deltaRemoved.length+deltaAdded.length;peak=Math.max(peak,a.size);add(text,`${op}: ${K.py(result)}; ${op.endsWith('update')||['add','remove','discard','clear'].includes(op)?'A may change':'A is preserved'}.`);outputs.push(K.clone(result));add('            results.append(result)','Save this independent result snapshot.');
    });add('    return sorted(a), results  # Sorting is presentation, not native set order.','Return sorted display membership and command results.',true);return steps;
  }
  function recordUnique(values){K.validateNumbers(values);const seen=new Set(),result=[],steps=[];let checks=0;function add(line,caption,checking=[],finished=false){const now=sorted(seen);steps.push({array:[...values],line,caption,variables:`examined=${checks}, unique=${seen.size}`,seen:now,result:[...result],checks,finished,metrics:{'Membership checks':checks,'Unique values':seen.size},lanes:[{label:'Original input',values:[...values],checking,done:finished?values.map((_,i)=>i):Array.from({length:Math.max(0,checks-1)},(_,i)=>i),emptyMessage:'[]'},{label:'Seen set · sorted display only',values:now,labels:now.map(()=>'member'),changing:line===6?[now.indexOf(values[checking[0]])].filter(i=>i>=0):[],done:finished?now.map((_,i)=>i):[],emptyMessage:'set()'},{label:'Output · first-appearance order maintained explicitly',values:[...result],changing:line===7?[result.length-1]:[],done:finished?result.map((_,i)=>i):[],emptyMessage:'[]'}]});}add(2,'Create an empty membership set.');add(3,'Create the separate ordered output.');values.forEach((v,i)=>{checks++;add(5,`Is ${v} new?`,[i]);if(!seen.has(v)){seen.add(v);add(6,`Remember ${v}.`,[i]);result.push(v);add(7,'Append to output because this is its first appearance.',[i]);}});add(8,'Return first-seen unique values.',[],true);return steps;}
  const solutions=[
  {
    "fn": "intersection",
    "title": "Intersection of Two Arrays",
    "difficulty": "Easy",
    "slug": "intersection-of-two-arrays",
    "problem": "Return each integer shared by two lists exactly once; output order may be arbitrary, and inputs stay unchanged.",
    "brute": "Scan the second list for every first-list value, and scan the output to avoid duplicates.",
    "bruteCode": "def intersection(left, right):\n    # Scan the second list for every first-list value, and scan the output to avoid duplicates.\n    result = []\n    for value in left:\n        if value in right and value not in result:\n            result.append(value)\n    return result",
    "bruteCost": "O(nm+n²) worst-case time for list membership scans; O(r) returned values and O(1) additional working state.",
    "optimal": "Convert each input to a set and intersect memberships; equal values occur only once in the result.",
    "optimalCode": "def intersection(left, right):\n    # Convert each input to a set and intersect memberships; equal values occur only once in the result.\n    a, b = set(left), set(right)\n    return list(a & b)  # No order guarantee is needed.",
    "optimalCost": "Expected O(n+m) time, O(u+v) auxiliary unique-value storage, and O(r) output. Hash degradation can make building/searching quadratic; keys are fixed-size integers.",
    "hints": [
      "Do duplicate occurrences belong in this answer?",
      "Use membership to avoid scanning the full opposite list repeatedly."
    ],
    "trace": [
      [
        "[1,2,2] and [2,2,3]",
        "Unique memberships share only 2",
        "[2]"
      ],
      [
        "Empty left list",
        "No shared value",
        "[]"
      ]
    ],
    "edges": "Empty, duplicates, zeros and negatives. Compare answer membership, not native set iteration order.",
    "follow": "A multiset intersection would retain minimum occurrence counts and needs counts, not just sets."
  },
  {
    "fn": "happy",
    "title": "Happy Number",
    "difficulty": "Easy",
    "slug": "happy-number",
    "problem": "For a positive integer n, repeatedly replace it with the sum of squared decimal digits; return whether it reaches 1. Reject nonpositive input.",
    "brute": "Keep earlier states in a list and scan that list before each transition; a repeated state proves a loop.",
    "bruteCode": "def happy(n):\n    # Keep earlier states in a list and scan that list before each transition; a repeated state proves a loop.\n    if type(n) is not int or n < 1:\n        raise ValueError(\"n must be a positive integer\")\n    seen = []\n    while n != 1:\n        if n in seen:\n            return False\n        seen.append(n)\n        n = sum(int(char) ** 2 for char in str(n))\n    return True",
    "bruteCost": "For T visited states and at most D digits per state: O(T²+TD) time, O(T+D) auxiliary state/digit storage, boolean output.",
    "optimal": "Use a set for earlier states; check before adding, and stop at 1 or the first repeat.",
    "optimalCode": "def happy(n):\n    # Use a set for earlier states; check before adding, and stop at 1 or the first repeat.\n    if type(n) is not int or n < 1:\n        raise ValueError(\"n must be a positive integer\")\n    seen = set()\n    while n != 1:\n        if n in seen:\n            return False\n        seen.add(n)\n        n = sum(int(char) ** 2 for char in str(n))\n    return True",
    "optimalCost": "Expected O(TD+T) time, O(T+D) auxiliary storage, and one boolean output; hashing may degrade. The state sequence eventually repeats because digit-square sums enter a finite bounded region.",
    "hints": [
      "What does revisiting an identical state imply?",
      "Membership, rather than the order of prior states, is enough."
    ],
    "trace": [
      [
        "19",
        "82 → 68 → 100 → 1",
        "True"
      ],
      [
        "2",
        "Eventually revisits 4",
        "False"
      ]
    ],
    "edges": "n=1, a cycle, and a large starting integer. Decimal conversion/arithmetic cost depends on digit length.",
    "follow": "Floyd cycle detection can trade the stored-state set for repeated transitions and O(1) state slots."
  },
  {
    "fn": "longest_unique",
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "slug": "longest-substring-without-repeating-characters",
    "problem": "Return the maximum length of a contiguous substring with no repeated Python code point; no normalization or case folding.",
    "brute": "Try every start and extend until a repeated character is found, maintaining a list of the current characters.",
    "bruteCode": "def longest_unique(text):\n    # Try every start and extend until a repeated character is found, maintaining a list of the current characters.\n    best = 0\n    for start in range(len(text)):\n        current = []\n        for char in text[start:]:\n            if char in current:\n                break\n            current.append(char)\n            best = max(best, len(current))\n    return best",
    "bruteCost": "O(n³) upper time bound with repeated list membership; O(n) auxiliary substring/list storage, integer output.",
    "optimal": "Maintain a window set; remove left characters until the next character is absent, then insert it.",
    "optimalCode": "def longest_unique(text):\n    # Maintain a window set; remove left characters until the next character is absent, then insert it.\n    live = set()\n    left = best = 0\n    for right, char in enumerate(text):\n        while char in live:\n            live.remove(text[left])\n            left += 1\n        live.add(char)\n        best = max(best, right - left + 1)\n    return best",
    "optimalCost": "Expected O(n) total time: each position enters/leaves once. O(u) auxiliary window membership, integer output; worst hash behavior can yield O(n²).",
    "hints": [
      "A repeated character invalidates which part of the current window?",
      "Every removed left position stays removed, so count total pointer moves."
    ],
    "trace": [
      [
        "abba",
        "ab grows to length 2",
        "best=2"
      ],
      [
        "Second b",
        "Remove a then old b before inserting new b",
        "Window b"
      ],
      [
        "Final a",
        "Window ba",
        "2"
      ]
    ],
    "edges": "Empty, all equal, repeated characters separated by a gap, emoji and combining code points.",
    "follow": "A last-seen-index map can jump the left boundary; never move left backward."
  },
  {
    "fn": "valid_sudoku",
    "title": "Valid Sudoku",
    "difficulty": "Medium",
    "slug": "valid-sudoku",
    "problem": "Given a 9×9 board of digits 1..9 or dot blanks, decide whether filled cells violate any row, column, or 3×3 box rule. This checks validity, not solvability.",
    "brute": "For each filled cell, scan its complete row, column and box for another copy.",
    "bruteCode": "def valid_sudoku(board):\n    # For each filled cell, scan its complete row, column and box for another copy.\n    if len(board) != 9 or any(len(row) != 9 for row in board):\n        raise ValueError(\"board must be 9 by 9\")\n    if any(len(char) != 1 or char not in \".123456789\" for row in board for char in row):\n        raise ValueError(\"invalid cell\")\n    for r in range(9):\n        for c in range(9):\n            value = board[r][c]\n            if value == \".\":\n                continue\n            if any(board[r][j] == value for j in range(9) if j != c):\n                return False\n            if any(board[i][c] == value for i in range(9) if i != r):\n                return False\n            for i in range(r // 3 * 3, r // 3 * 3 + 3):\n                for j in range(c // 3 * 3, c // 3 * 3 + 3):\n                    if (i, j) != (r, c) and board[i][j] == value:\n                        return False\n    return True",
    "bruteCost": "For a generalized N×N board, O(N³) time and O(1) extra working state. Fixed 9×9 dimensions make the official input bound constant.",
    "optimal": "Give each row, column, and box a set; reject a value already in any applicable set before recording it.",
    "optimalCode": "def valid_sudoku(board):\n    # Give each row, column, and box a set; reject a value already in any applicable set before recording it.\n    if len(board) != 9 or any(len(row) != 9 for row in board):\n        raise ValueError(\"board must be 9 by 9\")\n    if any(len(char) != 1 or char not in \".123456789\" for row in board for char in row):\n        raise ValueError(\"invalid cell\")\n    rows = [set() for _ in range(9)]\n    cols = [set() for _ in range(9)]\n    boxes = [set() for _ in range(9)]\n    for r in range(9):\n        for c in range(9):\n            value = board[r][c]\n            if value == \".\":\n                continue\n            box = r // 3 * 3 + c // 3\n            if value in rows[r] or value in cols[c] or value in boxes[box]:\n                return False\n            rows[r].add(value)\n            cols[c].add(value)\n            boxes[box].add(value)\n    return True",
    "optimalCost": "Expected O(N²) time and O(N²) auxiliary membership for generalized board size; official 9×9 bounds are constant. Poor hashing can add lookup work.",
    "hints": [
      "Which three scopes must keep each digit unique?",
      "A box index combines row-group and column-group indices."
    ],
    "trace": [
      [
        "Digit 5 at (0,0)",
        "Record 5 in row 0, col 0, box 0",
        "Valid so far"
      ],
      [
        "Another 5 at (1,1)",
        "Box 0 already contains 5",
        "False"
      ]
    ],
    "edges": "All blank, row-only/column-only/box-only conflicts, malformed dimensions, and invalid symbols. Input is preserved.",
    "follow": "Three repeated references such as [set()] * 9 would share one set; allocate independent sets."
  },
  {
    "fn": "queens",
    "title": "N-Queens",
    "difficulty": "Hard",
    "slug": "n-queens",
    "problem": "Return every n×n placement of n queens with no shared row, column, or diagonal. Use nonnegative integer n; n=0 returns one empty placement, [[]].",
    "brute": "Enumerate permutations of columns (one queen per row/column), then test all queen pairs for diagonal conflicts.",
    "bruteCode": "from itertools import permutations\n\ndef queens(n):\n    # Enumerate permutations of columns (one queen per row/column), then test all queen pairs for diagonal conflicts.\n    if type(n) is not int or n < 0:\n        raise ValueError(\"n must be nonnegative\")\n    result = []\n    for cols in permutations(range(n)):\n        if all(abs(cols[r] - cols[s]) != s - r for r in range(n) for s in range(r + 1, n)):\n            result.append([\".\" * c + \"Q\" + \".\" * (n - c - 1) for c in cols])\n    return result",
    "bruteCost": "O(n²·n! + S n²) upper time for S outputs, O(n) working permutation state plus temporary output construction, O(S n²) returned text.",
    "optimal": "Backtrack row by row, using sets for occupied columns and diagonal labels row-col and row+col. Undo each insertion after exploring that placement.",
    "optimalCode": "def queens(n):\n    # Backtrack row by row, using sets for occupied columns and diagonal labels row-col and row+col.\n    if type(n) is not int or n < 0:\n        raise ValueError(\"n must be nonnegative\")\n    cols, down, up = set(), set(), set()\n    placement, result = [], []\n    def visit(row):\n        if row == n:\n            result.append([\".\" * c + \"Q\" + \".\" * (n - c - 1) for c in placement])\n            return\n        for col in range(n):\n            if col in cols or row - col in down or row + col in up:\n                continue\n            cols.add(col); down.add(row - col); up.add(row + col)\n            placement.append(col)\n            visit(row + 1)\n            placement.pop()\n            cols.remove(col); down.remove(row - col); up.remove(row + col)\n    visit(0)\n    return result",
    "optimalCost": "With constant-cost membership, O(n·n! + S n²) is an upper bound; diagonal pruning often reduces the search. O(n) sets/placement/recursion beyond O(S n²) output; no shared mutable boards. Hash degradation adds membership cost.",
    "hints": [
      "What stays equal for two cells on the same diagonal?",
      "Undo membership changes when returning from a branch."
    ],
    "trace": [
      [
        "n=4; choose column 1 in row 0",
        "Block col 1 and diagonals ±1",
        "Try later rows"
      ],
      [
        "Complete columns [1,3,0,2]",
        "All scopes remain unique",
        "One of two solutions"
      ]
    ],
    "edges": "n=0/1, no solutions at n=2/3, and independent returned boards. This is a backtracking stretch, not a set-order exercise.",
    "follow": "Bit masks can represent the same occupied scopes; the Backtracking lesson develops the search strategy."
  }
];
  const practice=[["Intersection of Two Arrays", "Easy", "intersection-of-two-arrays", "Unique membership, not multiplicity"], ["Happy Number", "Easy", "happy-number", "Recognize a repeated state"], ["Contains Duplicate", "Easy", "contains-duplicate", "Remember earlier values"], ["Intersection of Two Arrays II", "Easy", "intersection-of-two-arrays-ii", "Counts matter when duplicates survive"], ["Longest Substring Without Repeating Characters", "Medium", "longest-substring-without-repeating-characters", "Maintain a duplicate-free window"], ["Valid Sudoku", "Medium", "valid-sudoku", "Row, column and box uniqueness"], ["Longest Consecutive Sequence", "Medium", "longest-consecutive-sequence", "Walk only unique run starts"], ["N-Queens", "Hard", "n-queens", "Column and diagonal occupancy"], ["Word Ladder", "Hard", "word-ladder", "Stretch: visited frontier words"], ["Longest Duplicate Substring", "Hard", "longest-duplicate-substring", "Stretch: length search with verified hashes"]];
  const quiz=[{"question": "What does adding an existing set member do?", "options": ["Creates another copy", "Keeps the same membership", "Moves it to a guaranteed last position"], "correct": 1, "why": "A set keeps unique membership, not occurrence counts or an insertion-order contract."}, {"question": "Which empty expression makes a set?", "options": ["set()", "{}", "[]"], "correct": 0, "why": "{} creates an empty dictionary; set() constructs an empty set."}, {"question": "A={1,2}, B={2,3}: what is A-B?", "options": ["{3}", "{1,2,3}", "{1}"], "correct": 2, "why": "Difference keeps A members absent from B; direction matters."}, {"question": "Missing value: which method does not raise?", "options": ["remove", "discard", "index"], "correct": 1, "why": "discard is a no-op for an absent member; remove raises KeyError."}, {"question": "Why are display memberships sorted?", "options": ["Python sets always sort themselves", "To change the set hash function", "For deterministic presentation, with extra sorting cost"], "correct": 2, "why": "Sorted copies are a display policy, not native set iteration order."}];
  const modes={"operations": {"label": "Set operations and algebra", "fields": ["a", "b", "commands"]}, "unique": {"label": "First-seen unique output", "fields": ["a"]}};
  const samples=[{"label": "Empty operands", "mode": "operations", "values": {"a": "[]", "b": "[]", "commands": "union; intersection; subset; disjoint; remove 0; discard 0; size"}}, {"label": "Directional algebra", "mode": "operations", "values": {"a": "1,2,3", "b": "2,3,4", "commands": "difference; symmetric; intersection; union; size"}}, {"label": "Preserve first appearances", "mode": "unique", "values": {"a": "2,1,2,0,1"}}];
  Object.values(codes).forEach(code=>{code[0]+="  # Unique memberships; display sorting is explicit.";});
  window.SetLesson={codes,parseNumbers:K.numbers,recordOperations,recordUnique,parseCommands,validateCommands,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"sets",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){const a=read('a',s=>K.numbers(s,{limit:mode==='operations'?8:16}));if(mode==='unique')return recordUnique(a);const b=read('b',s=>K.numbers(s,{limit:8}));return read('commands',s=>recordOperations(a,b,parseCommands(s)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
