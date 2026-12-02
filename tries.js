(() => {
  'use strict';const K=window.DSALesson;
  function parseWords(text){let words;try{words=JSON.parse(String(text));}catch{throw new Error('Use a JSON word list, for example ["car","cat",""]; [] means empty.');}validateWords(words);return words;}
  function validateWords(words){if(!Array.isArray(words)||words.length>8||words.some(w=>typeof w!=='string'||! /^[a-z]{0,6}$/.test(w)))throw new Error('Use up to eight lowercase a-z words, each at most six letters; "" is a valid word.');}
  function parseCommands(text){const raw=String(text).trim();if(raw==='[]')return[];if(!raw)throw new Error('Enter commands or [] for none.');const commands=raw.split(/[;\n]/).map(x=>x.trim()).filter(Boolean).map(row=>{const m=/^(insert|delete|search|prefix)\s+("[a-z]*"|[a-z]+)$/.exec(row);if(!m)throw new Error('Use insert/delete/search/prefix word; quote the empty word as "".');return[m[1],m[2].startsWith('"')?JSON.parse(m[2]):m[2]];});validateCommands(commands);return commands;}
  function validateCommands(commands){if(!Array.isArray(commands)||commands.length>16||commands.some(c=>!Array.isArray(c)||c.length!==2||!['insert','delete','search','prefix'].includes(c[0])||typeof c[1]!=='string'||! /^[a-z]{0,6}$/.test(c[1])))throw new Error('Use at most sixteen trie commands with lowercase words of length 0..6.');}
  function record(mode,words,commands){
    if(mode!=='ops')throw new Error('Choose trie operations.');validateWords(words);validateCommands(commands);
    const present=new Set(words);function capacity(field="commands"){const prefixes=new Set(['']);for(const w of present)for(let i=1;i<=w.length;i++)prefixes.add(w.slice(0,i));if(prefixes.size>36){const error=new Error('This diagram supports at most 36 live prefix nodes.');error.field=field;throw error;}}capacity('words');for(const[op,w]of commands){if(op==='insert')present.add(w);if(op==='delete')present.delete(w);capacity();}
    let created=1,pruned=0,checks=0,current='t0',context='root created';const node=id=>({id,end:false,children:new Map()}),root=node('t0'),steps=[],outputs=[];
    function nodes(){const list=[];function visit(n){list.push({id:n.id,end:n.end,children:[...n.children].map(([c,k])=>[c,k.id])});for(const k of n.children.values())visit(k);}visit(root);return list;}
    function allWords(){const list=[];function visit(n,p){if(n.end)list.push(p);for(const c of [...n.children.keys()].sort())visit(n.children.get(c),p+c);}visit(root,'');return list;}
    function view(){const list=[],edges=[];let leaf=0;function visit(n,depth,char){const children=[...n.children];const xs=children.map(([c,k])=>{edges.push({from:n.id,to:k.id,label:c});return visit(k,depth+1,c);});const x=xs.length?(xs[0]+xs.at(-1))/2:55+leaf++*94;list.push({id:n.id,text:char||'root',meta:n.end?'terminal ✓':'prefix only',x,y:40+depth*94,state:n.id===current?'checking':''});return x;}visit(root,0,'');return{title:'Actual trie links · character edges; terminal ✓ marks a stored word',nodes:list,edges,width:Math.max(280,leaf*94+16),height:Math.max(120,Math.max(...list.map(n=>n.y))+45)};}
    function emit(line,caption,changing=false,finished=false){const ns=nodes(),ws=allWords(),v=view();if(changing)for(const n of v.nodes)if(n.id===current)n.state='changing';if(finished)for(const n of v.nodes)n.state='done';const result={words:ws,nodes:ns,outputs,checks,created,pruned};K.capture(steps,codes[mode],line,{array:ws,nodes:ns,outputs,checks,created,pruned,finished,result:finished?result:undefined,caption,variables:context,view:v,metrics:{'Character lookups':checks,'Nodes ever created (root included)':created,'Nodes pruned':pruned,'Live nodes':ns.length},lanes:[{label:'Stored words · quoted so the empty word is visible',values:ws.map(w=>JSON.stringify(w)),emptyMessage:'[] · no complete word stored'},{label:'Command answers · independent snapshots',values:outputs.map(K.py),emptyMessage:'No command answered yet'}]});}
    function insert(word){let n=root;current=n.id;context='insert '+JSON.stringify(word);for(const c of word){checks++;emit('self.checks += 1  # insertion lookup','Look for the next character edge.');if(!n.children.has(c)){const child=node('t'+created++);n.children.set(c,child);current=child.id;emit('node.children[char] = child','Allocate one missing prefix node; shared prefixes stay shared.',true);}n=n.children.get(c);current=n.id;emit('node = node.children[char]  # insert descend','Follow the actual child reference.');}const fresh=!n.end;n.end=true;emit('node.end = True',fresh?'Mark this prefix as a complete word.':'Already terminal: duplicate insertion changes no membership.',true);return fresh;}
    function walk(word){let n=root;context='query '+JSON.stringify(word);current=n.id;for(const c of word){checks++;emit('self.checks += 1  # query lookup','Check a character edge, not a whole-word hash.');if(!n.children.has(c)){emit('return None','Missing edge: neither a word nor a matching prefix.');return null;}n=n.children.get(c);current=n.id;emit('node = node.children[char]  # query descend','Follow one character.');}return n;}
    function remove(word){let n=root;const path=[];context='delete '+JSON.stringify(word);current=n.id;for(const c of word){checks++;emit('self.checks += 1  # deletion lookup','Find the exact word before changing any flag or edge.');if(!n.children.has(c)){emit('return False  # missing edge','Absent word: preserve the trie.');return false;}path.push([n,c]);n=n.children.get(c);current=n.id;emit('node = node.children[char]  # delete descend','Remember the parent edge for safe bottom-up pruning.');}if(!n.end){emit('return False  # prefix is not a word','A shared prefix need not be a complete stored word.');return false;}n.end=false;emit('node.end = False','Remove only this word marker first.',true);for(const[p,c]of path.reverse()){const child=p.children.get(c);if(child.end||child.children.size)break;p.children.delete(c);pruned++;current=p.id;emit('self.pruned += 1','Prune an unused nonterminal leaf edge; keep shared or terminal prefixes.',true);}return true;}
    emit('trie, outputs = Trie(), []','Create a persistent root; its terminal flag represents the empty word.');for(const word of words)insert(word);
    for(const[op,word]of commands){let answer;if(op==='insert')answer=insert(word);else if(op==='delete')answer=remove(word);else{const n=walk(word);answer=n!==null&&(op==='prefix'||n.end);}outputs.push(answer);emit('outputs.append(result)','Save this command answer; later edits cannot rewrite it.');}
    emit('"checks": trie.checks, "created": trie.created, "pruned": trie.pruned}','Run complete. Enumeration and layout are inspection overhead.',false,true);return steps;
  }
  const codes={
  "ops": [
    "class Node:",
    "    def __init__(self, identity):",
    "        self.id, self.end, self.children = identity, False, {}",
    "",
    "class Trie:",
    "    def __init__(self):",
    "        self.created, self.pruned, self.checks = 1, 0, 0",
    "        self.root = Node(\"t0\")",
    "",
    "    def insert(self, word):",
    "        node = self.root",
    "        for char in word:",
    "            self.checks += 1  # insertion lookup",
    "            if char not in node.children:",
    "                child = Node(\"t\" + str(self.created))",
    "                self.created += 1",
    "                node.children[char] = child",
    "            node = node.children[char]  # insert descend",
    "        fresh = not node.end",
    "        node.end = True",
    "        return fresh",
    "",
    "    def walk(self, word):",
    "        node = self.root",
    "        for char in word:",
    "            self.checks += 1  # query lookup",
    "            if char not in node.children:",
    "                return None",
    "            node = node.children[char]  # query descend",
    "        return node",
    "",
    "    def delete(self, word):",
    "        node, path = self.root, []",
    "        for char in word:",
    "            self.checks += 1  # deletion lookup",
    "            if char not in node.children:",
    "                return False  # missing edge",
    "            path.append((node, char))",
    "            node = node.children[char]  # delete descend",
    "        if not node.end:",
    "            return False  # prefix is not a word",
    "        node.end = False",
    "        for parent, char in reversed(path):",
    "            child = parent.children[char]",
    "            if child.end or child.children:",
    "                break",
    "            del parent.children[char]",
    "            self.pruned += 1",
    "        return True",
    "",
    "    def words(self):",
    "        # Enumeration is for returned inspection, not part of a search.",
    "        answer = []",
    "        def visit(node, prefix):",
    "            if node.end:",
    "                answer.append(prefix)",
    "            for char in sorted(node.children):",
    "                visit(node.children[char], prefix + char)",
    "        visit(self.root, \"\")",
    "        return answer",
    "",
    "    def nodes(self):",
    "        answer = []",
    "        def visit(node):",
    "            answer.append({\"id\": node.id, \"end\": node.end,",
    "                           \"children\": [[c, n.id] for c, n in node.children.items()]})",
    "            for child in node.children.values():",
    "                visit(child)",
    "        visit(self.root)",
    "        return answer",
    "",
    "def run_trie(words, commands):",
    "    trie, outputs = Trie(), []",
    "    for word in words:",
    "        trie.insert(word)",
    "    for op, word in commands:",
    "        if op == \"insert\":",
    "            result = trie.insert(word)",
    "        elif op == \"delete\":",
    "            result = trie.delete(word)",
    "        else:",
    "            node = trie.walk(word)",
    "            result = node is not None and (op == \"prefix\" or node.end)",
    "        outputs.append(result)",
    "    return {\"words\": trie.words(), \"nodes\": trie.nodes(), \"outputs\": outputs,",
    "            \"checks\": trie.checks, \"created\": trie.created, \"pruned\": trie.pruned}"
  ]
};
  // LESSON_DATA
  const solutions=[
  {
    "title": "Longest Common Prefix",
    "difficulty": "Easy",
    "slug": "longest-common-prefix",
    "problem": "Return the longest prefix shared by every string in words. A prefix starts at index 0; [] returns an empty string.",
    "hints": [
      "A common prefix cannot exceed the shortest word.",
      "Compare each column until the first disagreement."
    ],
    "brute": "Try prefix lengths from the shortest word’s full length down to zero, checking every word. Repeated startswith checks and newly sliced prefixes redo work.",
    "bruteCode": "def common_prefix(words):\n    if not words:\n        return \"\"\n    shortest = min(words, key=len)\n    for length in range(len(shortest), -1, -1):\n        prefix = shortest[:length]\n        if all(word.startswith(prefix) for word in words):\n            return prefix",
    "bruteCost": "O(m(k + 1)²) upper-bound time for m words and shortest length k; O(k) temporary prefix storage plus up to O(k) returned text. Rechecking shorter candidates can repeat long prefix comparisons.",
    "optimal": "Read the shortest word left to right and compare that code point across all words. On the first mismatch, return the already matched prefix; no word can share a longer one.",
    "optimalCode": "def common_prefix(words):\n    if not words:\n        return \"\"\n    shortest = min(words, key=len)\n    for i, char in enumerate(shortest):\n        for word in words:\n            if word[i] != char:\n                return shortest[:i]\n    return shortest",
    "optimalCost": "O(m(k + 1)) worst-case time including the shortest-word scan, O(1) auxiliary state excluding up to O(k) returned prefix. A returned full input word may be reused because strings are immutable.",
    "trace": [
      [
        "flower, flow, flight",
        "column 0 f and column 1 l match",
        "prefix fl"
      ],
      [
        "column 2",
        "o, o, i disagree",
        "return fl"
      ]
    ],
    "edges": "An empty list or any empty word gives an empty prefix. One word returns that word; matching is case-sensitive and code-point based.",
    "follow": "For a huge stream of words, keep only the current common prefix and shorten it as each new word arrives; count any slicing copies.",
    "fn": "common_prefix"
  },
  {
    "fn": "prefix_word",
    "title": "Check If a Word Occurs As a Prefix of Any Word in a Sentence",
    "difficulty": "Easy",
    "slug": "check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence",
    "problem": "Return the first 1-based word position whose text starts with search_word, or -1. Words are separated by single spaces; the search word is nonempty.",
    "brute": "Try every character start, then verify that it begins a word.",
    "bruteCode": "def prefix_word(sentence, search_word):\n    position = 1\n    for i in range(len(sentence)):\n        if (i == 0 or sentence[i-1] == \" \") and sentence[i:i+len(search_word)] == search_word:\n            return position\n        if sentence[i] == \" \":\n            position += 1\n    return -1",
    "bruteCost": "O(NL) upper-bound time with length-L slices at word starts, O(L) temporary text.",
    "optimal": "Walk the word list once and stop at the earliest prefix match; one query does not justify building a trie.",
    "optimalCode": "def prefix_word(sentence, search_word):\n    for position, word in enumerate(sentence.split(), 1):\n        if word.startswith(search_word):\n            return position\n    return -1",
    "optimalCost": "O(N) time: tested prefix lengths across disjoint words sum to at most sentence length N. O(N) split storage.",
    "hints": [
      "Try every character start, then verify that it begins a word.",
      "Walk the word list once and stop at the earliest prefix match; one query does not justify building a trie."
    ],
    "trace": [
      [
        "i love eating burger; burg",
        "Only burger starts with burg",
        "return 4"
      ],
      [
        "No matching word",
        "Exhaust every word",
        "return -1"
      ]
    ],
    "edges": "First word, exact word, missing prefix, prefix shared by several words. Return the first index.",
    "follow": "Many queries over a fixed dictionary can justify a trie; sentence positions require extra metadata."
  },
  {
    "fn": "trie_queries",
    "title": "Implement Trie (Prefix Tree)",
    "difficulty": "Medium",
    "slug": "implement-trie-prefix-tree",
    "problem": "Process (insert/search/prefix, word) requests over lowercase words. Insert returns None, and queries return booleans; support the empty word explicitly.",
    "brute": "Keep a set of complete words and scan them all for each prefix request.",
    "bruteCode": "def trie_queries(commands):\n    words, answer = set(), []\n    for op, word in commands:\n        if op == \"insert\":\n            words.add(word)\n            answer.append(None)\n        elif op == \"search\":\n            answer.append(word in words)\n        else:\n            answer.append(word == \"\" or any(w.startswith(word) for w in words))\n    return answer",
    "bruteCost": "Insert/exact lookup expected O(L) including hashing; prefix worst O(WL) for W words. O(total distinct text) storage.",
    "optimal": "Follow a dictionary edge per character and keep an end marker distinct from outgoing edges.",
    "optimalCode": "def trie_queries(commands):\n    root, answer = {\"end\": False, \"next\": {}}, []\n    for op, word in commands:\n        node = root\n        for char in word:\n            if op == \"insert\":\n                if char not in node[\"next\"]:\n                    node[\"next\"][char] = {\"end\": False, \"next\": {}}\n            elif char not in node[\"next\"]:\n                node = None\n                break\n            node = node[\"next\"][char]\n        if op == \"insert\":\n            node[\"end\"] = True\n            answer.append(None)\n        else:\n            answer.append(node is not None and (op == \"prefix\" or node[\"end\"]))\n    return answer",
    "optimalCost": "Expected O(L) per command for length L with dictionary edges; O(P) nodes/edges for distinct prefixes, plus O(q) answers.",
    "hints": [
      "Keep a set of complete words and scan them all for each prefix request.",
      "Follow a dictionary edge per character and keep an end marker distinct from outgoing edges."
    ],
    "trace": [
      [
        "insert apple; search app",
        "app exists only as a path",
        "False"
      ],
      [
        "prefix app; insert app; search app",
        "Terminal flag changes",
        "True, None, True"
      ]
    ],
    "edges": "Empty word uses the root flag; prefix empty is always True. Duplicate insert is harmless.",
    "follow": "Add deletion with bottom-up pruning, as the main lab does; do not remove a shared prefix."
  },
  {
    "fn": "replace_words",
    "title": "Replace Words",
    "difficulty": "Medium",
    "slug": "replace-words",
    "problem": "Replace each space-separated word by the shortest dictionary root that is its prefix. Leave unmatched words unchanged and preserve word order.",
    "brute": "Test every root for every word, choosing the shortest matching root.",
    "bruteCode": "def replace_words(dictionary, sentence):\n    answer = []\n    for word in sentence.split():\n        matches = [root for root in dictionary if word.startswith(root)]\n        answer.append(min(matches, key=len) if matches else word)\n    return \" \".join(answer)",
    "bruteCost": "O(WDL + N) upper-bound time for W words, D roots, max root length L, sentence length N. O(D+N) temporary/output storage.",
    "optimal": "Build character edges once, then stop at the first terminal flag on each word path.",
    "optimalCode": "def replace_words(dictionary, sentence):\n    root, terminal = {}, object()\n    for word in dictionary:\n        node = root\n        for char in word:\n            node = node.setdefault(char, {})\n        node[terminal] = True\n    answer = []\n    for word in sentence.split():\n        node, length = root, 0\n        for char in word:\n            if terminal in node or char not in node:\n                break\n            node = node[char]\n            length += 1\n        answer.append(word[:length] if terminal in node else word)\n    return \" \".join(answer)",
    "optimalCost": "Expected O(S+N) time for total dictionary characters S and sentence length N. O(S+N) trie/split/output storage; input preserved.",
    "hints": [
      "Test every root for every word, choosing the shortest matching root.",
      "Build character edges once, then stop at the first terminal flag on each word path."
    ],
    "trace": [
      [
        "roots cat,bat,rat; the cattle was rattled",
        "First terminal on cattle is cat",
        "the cat was rat"
      ],
      [
        "cat and cattle both roots",
        "Stop at the shorter root",
        "cat"
      ]
    ],
    "edges": "Nonempty dictionary roots, exact roots, no match, duplicate roots; sentence tokenization normalizes spaces.",
    "follow": "For longest-root replacement, continue after terminal nodes and remember the deepest match."
  },
  {
    "fn": "find_words",
    "title": "Word Search II",
    "difficulty": "Hard",
    "slug": "word-search-ii",
    "problem": "Given a rectangular letter board and distinct nonempty words, return words obtainable along horizontal/vertical paths without reusing a cell in one path. Return sorted distinct results; preserve the board.",
    "brute": "Run a separate backtracking search for every candidate word.",
    "bruteCode": "def find_words(board, words):\n    if not board or not board[0]:\n        return []\n    rows, cols = len(board), len(board[0])\n    def exists(word):\n        def visit(r, c, i, used):\n            if not (0 <= r < rows and 0 <= c < cols) or (r,c) in used or board[r][c] != word[i]:\n                return False\n            if i + 1 == len(word):\n                return True\n            used.add((r,c))\n            found = any(visit(r+dr,c+dc,i+1,used) for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)])\n            used.remove((r,c))\n            return found\n        return any(visit(r,c,0,set()) for r in range(rows) for c in range(cols))\n    return sorted({w for w in words if exists(w)})",
    "bruteCost": "O(WRC·4·3^(L-1)) coarse upper bound, max word length L; O(L) path/set state plus returned words. No board mutation.",
    "optimal": "Share dictionary-prefix work in a trie; abandon any board path lacking the next edge and emit only terminal words.",
    "optimalCode": "def find_words(board, words):\n    if not board or not board[0]:\n        return []\n    root, terminal = {}, object()\n    for word in words:\n        node = root\n        for char in word:\n            node = node.setdefault(char, {})\n        node[terminal] = word\n    rows, cols, found, used = len(board), len(board[0]), set(), set()\n    def visit(r, c, node):\n        if not (0 <= r < rows and 0 <= c < cols) or (r,c) in used or board[r][c] not in node:\n            return\n        node = node[board[r][c]]\n        if terminal in node:\n            found.add(node[terminal])\n        used.add((r,c))\n        for dr,dc in [(1,0),(-1,0),(0,1),(0,-1)]:\n            visit(r+dr,c+dc,node)\n        used.remove((r,c))\n    for r in range(rows):\n        for c in range(cols):\n            visit(r,c,root)\n    return sorted(found)",
    "optimalCost": "Expected O(S+RC·4·3^(L-1)+F log F) coarse upper bound, with S dictionary characters and F found words; prefixes prune many paths but worst case stays exponential. O(S+min(L,RC)+F) extra references/state.",
    "hints": [
      "Run a separate backtracking search for every candidate word.",
      "Share dictionary-prefix work in a trie; abandon any board path lacking the next edge and emit only terminal words."
    ],
    "trace": [
      [
        "board [[a,b],[c,d]], words ab,ac,aba",
        "Shared a edge, branch to b or c",
        "ab and ac found"
      ],
      [
        "aba would revisit a",
        "Used-cell set rejects reuse",
        "Not found"
      ]
    ],
    "edges": "Empty board, one cell, shared prefixes, repeated letters, a word that is a prefix of another.",
    "follow": "This is a backtracking preview: trie pruning reduces candidate work but never makes arbitrary board search linear."
  }
];
  const practice=[
  [
    "Longest Common Prefix",
    "Easy",
    "longest-common-prefix",
    "Explain the invariant and state the input contract"
  ],
  [
    "Check If a Word Occurs As a Prefix of Any Word in a Sentence",
    "Easy",
    "check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence",
    "Explain the invariant and state the input contract"
  ],
  [
    "Count Prefixes of a Given String",
    "Easy",
    "count-prefixes-of-a-given-string",
    "Prefix matching direction matters"
  ],
  [
    "Implement Trie (Prefix Tree)",
    "Medium",
    "implement-trie-prefix-tree",
    "Explain the invariant and state the input contract"
  ],
  [
    "Replace Words",
    "Medium",
    "replace-words",
    "Explain the invariant and state the input contract"
  ],
  [
    "Design Add and Search Words Data Structure",
    "Medium",
    "design-add-and-search-words-data-structure",
    "Wildcard branching"
  ],
  [
    "Map Sum Pairs",
    "Medium",
    "map-sum-pairs",
    "Prefix aggregate updates need deltas"
  ],
  [
    "Search Suggestions System",
    "Medium",
    "search-suggestions-system",
    "Ranking and lexicographic output"
  ],
  [
    "Word Search II",
    "Hard",
    "word-search-ii",
    "Explain the invariant and state the input contract"
  ],
  [
    "Concatenated Words",
    "Hard",
    "concatenated-words",
    "Dictionary prefixes plus segmentation"
  ]
];
  const quiz=[
  {
    "question": "A path for app exists because apple is stored. Is app necessarily stored?",
    "options": [
      "Yes, every prefix is a word",
      "Only if the root is empty",
      "No; app needs its own terminal flag"
    ],
    "correct": 2,
    "why": "A path proves prefix existence; the end flag proves exact membership."
  },
  {
    "question": "When may a suffix child be pruned?",
    "options": [
      "Whenever it has one child",
      "When it is nonterminal and has no children",
      "Whenever its word is deleted"
    ],
    "correct": 1,
    "why": "Children or a terminal flag still represent stored words."
  },
  {
    "question": "What does prefix \"\" return in an empty trie?",
    "options": [
      "True",
      "False",
      "An error"
    ],
    "correct": 0,
    "why": "The root always represents the empty prefix; exact empty-word search depends on its flag."
  },
  {
    "question": "Expected lookup cost for L characters with dictionary edges?",
    "options": [
      "O(number of stored words)",
      "Always O(log L)",
      "O(L)"
    ],
    "correct": 2,
    "why": "Each character performs a bounded expected amount of dictionary work."
  },
  {
    "question": "Does deleting car delete cart?",
    "options": [
      "Only on duplicate insertions",
      "No; the r node still has a child",
      "Yes, they share a prefix"
    ],
    "correct": 1,
    "why": "Clearing a terminal does not remove descendant words."
  }
];
  const modes={
  "ops": {
    "label": "Character trie · exact/prefix/delete",
    "fields": [
      "words",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Shared-prefix deletion",
    "mode": "ops",
    "values": {
      "words": "[\"car\",\"cart\",\"cat\"]",
      "commands": "delete car; search car; search cart; prefix ca"
    }
  },
  {
    "label": "Empty word and duplicates",
    "mode": "ops",
    "values": {
      "words": "[]",
      "commands": "prefix \"\"; search \"\"; insert \"\"; insert \"\"; delete \"\"; search \"\""
    }
  },
  {
    "label": "Prune an unused suffix",
    "mode": "ops",
    "values": {
      "words": "[\"a\",\"ab\",\"abc\"]",
      "commands": "delete abc; search ab; delete ab; search a; delete a"
    }
  }
];
  window.TrieLesson={codes,record,solutions,practice,quiz,modes,samples,parseWords,validateWords,parseCommands,validateCommands};
  function boot(){K.mount({id:"tries",codes,modes,samples,solutions,practice,quiz,onRender:window.StructureView.render,build(mode,values,read){return record(mode,read("words",parseWords),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
