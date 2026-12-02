(() => {
  'use strict';const K=window.DSALesson;
  function validateLevel(level){
    if(!Array.isArray(level)||level.length>31||level.some(v=>v!==null&&(!Number.isInteger(v)||v< -99||v>99))||level.filter(v=>v!==null).length>15)throw new Error('Use at most 31 level-order tokens, 15 actual nodes, and integers -99..99 or null.');
    let slots=level.length&&level[0]!==null?1:0,index=1;
    while(slots&&index<level.length){slots--;for(let side=0;side<2&&index<level.length;side++,index++)if(level[index]!==null)slots++;}
    if(level.slice(index).some(v=>v!==null))throw new Error('A value has no parent. Child tokens are consumed only for real queued parents; null parents do not consume child slots.');
  }
  function parseLevel(text){
    const raw=String(text).trim();if(raw==='[]')return[];
    const body=raw.startsWith('[')&&raw.endsWith(']')?raw.slice(1,-1).trim():raw;
    if(!body)throw new Error('Enter a level-order list, or [] for an empty tree; blank is invalid.');
    const parts=body.split(',').map(v=>v.trim());
    if(parts.some(v=>! /^(?:null|-?\d+)$/.test(v)))throw new Error('Separate integer values and null child markers with commas.');
    const level=parts.map(v=>v==='null'?null:Number(v));validateLevel(level);return level;
  }
  function build(level){
    validateLevel(level);if(!level.length||level[0]===null)return[];
    const nodes=[{id:'n0',value:level[0],left:null,right:null,depth:0}],queue=[nodes[0]];let index=1,head=0;
    while(head<queue.length&&index<level.length){const parent=queue[head++];for(const side of ['left','right']){
      if(index>=level.length)break;const value=level[index++];if(value!==null){const node={id:'n'+nodes.length,value,left:null,right:null,depth:parent.depth+1};parent[side]=node.id;nodes.push(node);queue.push(node);}
    }}return nodes;
  }
  const builder=`from collections import deque

class TreeNode:
    def __init__(self, value, left=None, right=None):
        self.val, self.left, self.right = value, left, right

def build(level):
    # Queue-based level order: only real parents consume child tokens.
    if not level:
        return None
    if level[0] is None:
        if any(value is not None for value in level[1:]):
            raise ValueError("value has no parent")
        return None
    root = TreeNode(level[0])
    queue, index = deque([root]), 1
    while queue and index < len(level):
        parent = queue.popleft()
        if level[index] is not None:
            parent.left = TreeNode(level[index])
            queue.append(parent.left)
        index += 1
        if index < len(level):
            if level[index] is not None:
                parent.right = TreeNode(level[index])
                queue.append(parent.right)
            index += 1
    if any(value is not None for value in level[index:]):
        raise ValueError("value has no parent")
    return root
`;
  function dfsPython(mode){const lines={preorder:['answer.append(node.val)','visit(node.left)','visit(node.right)'],inorder:['visit(node.left)','answer.append(node.val)','visit(node.right)'],postorder:['visit(node.left)','visit(node.right)','answer.append(node.val)']}[mode];return(builder+`
def traverse(level):
    root = build(level)
    answer = []
    def visit(node):
        if node is None:
            return
${lines.map(text=>'        '+text).join('\n')}
    visit(root)
    return answer`).split('\n');}
  const codes={preorder:dfsPython('preorder'),inorder:dfsPython('inorder'),postorder:dfsPython('postorder'),levelorder:(builder+`
def traverse(level):
    root = build(level)
    if root is None:
        return []
    answer = []
    queue = deque([root])
    while queue:
        node = queue.popleft()
        answer.append(node.val)
        if node.left is not None:
            queue.append(node.left)
        if node.right is not None:
            queue.append(node.right)
    return answer`).split('\n')};
  function record(mode,level){
    if(!Object.hasOwn(codes,mode))throw new Error('Choose a traversal.');const nodes=build(level),byId=new Map(nodes.map(n=>[n.id,n])),steps=[],answer=[],order=[],frames=[],queue=[];
    let entered=0,peakFrames=0,peakQueue=0,current=null,context='';
    function emit(text,caption,finished=false){
      const pending=mode==='levelorder'?queue:frames;
      K.capture(steps,codes[mode],text,{array:answer,result:finished?answer:undefined,order,nodes,frames,queue,entered,peakFrames,peakQueue,current,finished,caption,variables:`root=${nodes.length?'n0':'null'}; ${context}`,
        metrics:{'Nodes entered':entered,'Output visits':answer.length,'Peak DFS frames (including null bases)':peakFrames,'Peak BFS pending nodes':peakQueue},lanes:[
          {label:'Linked binary tree · n IDs distinguish equal values; L/R edges are child references',values:nodes.map(n=>n.value),labels:nodes.map(n=>n.id),checking:nodes.flatMap((n,i)=>n.id===current?[i]:[]),done:nodes.flatMap((n,i)=>order.includes(n.id)?[i]:[]),emptyMessage:'Empty tree · no root node'},
          {label:mode==='levelorder'?'Pending queue · front at left':'Recursive visit frames · newest at right, including null base calls',values:pending.map(id=>id===null?'null':`${id}: ${byId.get(id).value}`),changing:text.startsWith('queue.append(')||text==='queue = deque([root])'||text==='if node is None:'?[pending.length-1]:[],emptyMessage:'No pending work'},
          {label:'Visit output · a visit emits a node value once',values:answer,labels:order,changing:text==='answer.append(node.val)'?[answer.length-1]:[],done:finished?answer.map((_,i)=>i):[],emptyMessage:'[] · no value emitted yet'}]});
    }
    emit('root = build(level)','Build explicit left/right links from compact level-order input. Construction is separate from traversal counters.');
    function output(node){answer.push(node.value);order.push(node.id);current=node.id;context=`emit ${node.id}`;emit('answer.append(node.val)','Emit this node now, at the position prescribed by the selected traversal.');}
    if(mode==='levelorder'){
      if(!nodes.length){emit('return []','An empty tree has an empty traversal.',true);return steps;}
      queue.push('n0');peakQueue=1;emit('queue = deque([root])','Queue the root. Breadth-first traversal processes earlier levels first.');
      while(queue.length){const node=byId.get(queue.shift());entered++;current=node.id;context=`remove front ${node.id}`;emit('node = queue.popleft()','Remove the next pending node from the queue front.');output(node);
        for(const side of ['left','right'])if(node[side]!==null){queue.push(node[side]);peakQueue=Math.max(peakQueue,queue.length);context=`queue ${side} child ${node[side]}`;emit(`queue.append(node.${side})`,`Queue the ${side} child after nodes already waiting.`);}
      }
    }else{
      function visit(id){frames.push(id);peakFrames=Math.max(peakFrames,frames.length);current=id;if(id!==null)entered++;context=`visit ${id===null?'null':id}`;emit('if node is None:',id===null?'A missing child is a base case, not an allocated tree node.':'Enter this node’s recursive call; entry and output visit may happen at different times.');
        if(id===null){emit('return','Return immediately from the missing-child base case.');frames.pop();return;}
        const node=byId.get(id);
        if(mode==='preorder')output(node);
        current=id;context=`${id} calls left child ${node.left}`;emit('visit(node.left)','Explore the left child while keeping this parent frame pending.');visit(node.left);
        if(mode==='inorder')output(node);
        current=id;context=`${id} calls right child ${node.right}`;emit('visit(node.right)','Explore the right child; return here when that subtree is complete.');visit(node.right);
        if(mode==='postorder')output(node);frames.pop();
      }
      visit(nodes.length?'n0':null);
    }
    current=null;context='Traversal complete; child links are unchanged';emit('return answer','Return values in visit order. A general binary tree is not necessarily a search tree.',true);return steps;
  }
  function renderTree(player,step){
    if(!step?.nodes.length){player.treeScroll=null;return;}
    const row=player.stage.querySelector('.animation-lane .array-stage'),nodes=step.nodes,byId=new Map(nodes.map(n=>[n.id,n]));
    const ranks=new Map();function assign(id){if(id===null)return;const n=byId.get(id);assign(n.left);ranks.set(id,ranks.size);assign(n.right);}assign('n0');
    const width=Math.max(280,nodes.length*76),height=(Math.max(...nodes.map(n=>n.depth))+1)*100+20;
    const viewport=document.createElement('div');viewport.className='tree-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','Scrollable tree diagram with labeled child references');
    const board=document.createElement('div');board.className='tree-board';board.style.width=width+'px';board.style.height=height+'px';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width',width);svg.setAttribute('height',height);svg.setAttribute('aria-hidden','true');board.append(svg);
    const position=n=>({x:(ranks.get(n.id)+.5)*76+(width-nodes.length*76)/2,y:n.depth*100+36});
    for(const n of nodes){const a=position(n);for(const side of ['left','right'])if(n[side]!==null){const b=position(byId.get(n[side]));const edge=document.createElementNS(svg.namespaceURI,'line');edge.setAttribute('x1',a.x);edge.setAttribute('y1',a.y+25);edge.setAttribute('x2',b.x);edge.setAttribute('y2',b.y-25);svg.append(edge);const label=document.createElementNS(svg.namespaceURI,'text');label.setAttribute('x',(a.x+b.x)/2+6);label.setAttribute('y',(a.y+b.y)/2);label.textContent=side==='left'?'L':'R';svg.append(label);}
      const card=document.createElement('div');card.className='tree-node'+(step.order.includes(n.id)?' done':'')+(step.current===n.id?' checking':'');card.dataset.nodeId=n.id;card.style.left=(a.x-30)+'px';card.style.top=(a.y-25)+'px';card.setAttribute('role','group');card.setAttribute('aria-label',`${n.id}, value ${n.value}, left ${n.left??'null'}, right ${n.right??'null'}`);
      const id=document.createElement('small');id.textContent=n.id;const value=document.createElement('b');value.textContent=n.value;card.append(id,value);board.append(card);
    }
    viewport.append(board);row.replaceChildren(viewport);
    const prior=player.treeScroll,focus=byId.get(step.current)||(!prior?byId.get('n0'):null);
    if(focus){const point=position(focus);viewport.scrollLeft=Math.max(0,point.x-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,point.y-viewport.clientHeight/2);}
    else if(prior){viewport.scrollLeft=prior.left;viewport.scrollTop=prior.top;}
    player.treeScroll={left:viewport.scrollLeft,top:viewport.scrollTop};
    viewport.addEventListener('scroll',()=>{player.treeScroll={left:viewport.scrollLeft,top:viewport.scrollTop};});
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "tree_inorder",
    "title": "Binary Tree Inorder Traversal",
    "difficulty": "Easy",
    "slug": "binary-tree-inorder-traversal",
    "problem": "Return left-subtree, node, right-subtree values of a finite acyclic binary tree. Preserve every child link; values may repeat.",
    "brute": "Recursively build and concatenate the left result, current value, and right result. Repeated list copying makes this baseline more expensive than a shared append-only result.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_inorder(root):\n    # Concatenation repeatedly copies already produced subtree results.\n    if root is None:\n        return []\n    return tree_inorder(root.left) + [root.val] + tree_inorder(root.right)",
    "bruteCost": "O(nh) worst-case time for n nodes and height h, reaching O(n²) on a chain. O(n+h) peak temporary/recursive storage plus O(n) output.",
    "optimal": "Use an explicit stack: push a left spine, pop and emit its top node, then enter its right subtree. Append each output once rather than copying subtree lists.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_inorder(root):\n    # A pending stack contains ancestors waiting for their own inorder visit.\n    answer, stack, node = [], [], root\n    while node is not None or stack:\n        while node is not None:\n            stack.append(node)\n            node = node.left\n        node = stack.pop()\n        answer.append(node.val)\n        node = node.right\n    return answer",
    "optimalCost": "O(n) time, O(h) auxiliary stack plus O(n) returned values; input links remain unchanged.",
    "hints": [
      "Which ancestors are waiting while you descend their left subtree?",
      "Appending once avoids repeatedly copying lists on return."
    ],
    "trace": [
      [
        "Root 1 with right child 2, and 2.left=3",
        "Visit 1 after its empty left; then descend 2.left",
        "Output starts [1,3]"
      ],
      [
        "Return to pending 2",
        "Emit 2 after its left subtree",
        "[1,3,2]"
      ]
    ],
    "edges": "Empty, singleton, chains, repeated values, arbitrary value ordering. Inorder is sorted only when the tree satisfies a suitable BST contract.",
    "follow": "Morris traversal can reduce auxiliary space by temporarily threading links, but restoring the exact original tree is essential."
  },
  {
    "fn": "tree_depth",
    "title": "Maximum Depth of Binary Tree",
    "difficulty": "Easy",
    "slug": "maximum-depth-of-binary-tree",
    "problem": "Return the number of nodes on the longest root-to-leaf path. Empty depth is zero; preserve all links.",
    "brute": "Carry a copied root-to-current value path for each pending node, then retain the largest path length.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_depth(root):\n    # Retaining full path copies does more work than computing a length needs.\n    if root is None:\n        return 0\n    stack, best = [(root, [])], 0\n    while stack:\n        node, path = stack.pop()\n        path = path + [node.val]\n        best = max(best, len(path))\n        if node.left is not None:\n            stack.append((node.left, path))\n        if node.right is not None:\n            stack.append((node.right, path))\n    return best",
    "bruteCost": "O(nh) time upper bound due to path copies; O(nh) auxiliary upper bound for pending copied paths, with tighter storage depending on shape; scalar output.",
    "optimal": "Compute one plus the larger child height. Each child result is just a number; no root-to-node path list is needed.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_depth(root):\n    # The empty-child base case makes a leaf height exactly one.\n    if root is None:\n        return 0\n    return 1 + max(tree_depth(root.left), tree_depth(root.right))",
    "optimalCost": "O(n) time, O(h+1) recursive state and scalar output. Very deep trees may need an explicit stack to avoid Python recursion limits.",
    "hints": [
      "Does the answer need path values or only a path length?",
      "What height should a missing child contribute?"
    ],
    "trace": [
      [
        "[3,9,20,null,null,15,7]",
        "Leaves 9,15,7 have height 1",
        "Node 20 has height 2"
      ],
      [
        "Root height",
        "1+max(1,2)",
        "3"
      ]
    ],
    "edges": "Empty depth zero, singleton one, all-left/all-right chains, duplicates unrelated to depth.",
    "follow": "State whether depth counts nodes or edges; this helper follows the official node-count convention."
  },
  {
    "fn": "tree_levels",
    "title": "Binary Tree Level Order Traversal",
    "difficulty": "Medium",
    "slug": "binary-tree-level-order-traversal",
    "problem": "Return a list of value lists, one per depth, left to right within each level. Preserve links; empty returns [].",
    "brute": "Compute height, then repeatedly traverse from the root to collect nodes at each target depth.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef tree_levels(root):\n    # Repeating a root search for each depth can revisit long prefixes.\n    def height(node):\n        return 0 if node is None else 1 + max(height(node.left), height(node.right))\n    def collect(node, depth, row):\n        if node is None:\n            return\n        if depth == 0:\n            row.append(node.val)\n        else:\n            collect(node.left, depth - 1, row)\n            collect(node.right, depth - 1, row)\n    answer = []\n    for depth in range(height(root)):\n        row = []\n        collect(root, depth, row)\n        answer.append(row)\n    return answer",
    "bruteCost": "O(nh) worst-case time (quadratic on a chain), O(h+1) auxiliary recursion plus O(n) returned level values.",
    "optimal": "Use a FIFO queue. At the start of each level, freeze the current queue length and remove exactly that many nodes, appending their children for the next level.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\nfrom collections import deque\n\ndef tree_levels(root):\n    # Snapshot the frontier size before adding children for the next level.\n    if root is None:\n        return []\n    queue, answer = deque([root]), []\n    while queue:\n        row = []\n        for _ in range(len(queue)):\n            node = queue.popleft()\n            row.append(node.val)\n            if node.left is not None:\n                queue.append(node.left)\n            if node.right is not None:\n                queue.append(node.right)\n        answer.append(row)\n    return answer",
    "optimalCost": "O(n) time, O(w) auxiliary pending queue for maximum level width w, plus O(n) output. A queue may temporarily mix two adjacent levels, still O(w).",
    "hints": [
      "A growing queue does not mean the current level is growing.",
      "Freeze the frontier size before enqueuing any children."
    ],
    "trace": [
      [
        "[3,9,20,null,null,15,7]",
        "Queue size 1 gives first row",
        "[3]"
      ],
      [
        "Next frontiers have sizes 2 and 2",
        "Separate levels using the frozen size",
        "[[3],[9,20],[15,7]]"
      ]
    ],
    "edges": "Empty, singleton, wide balanced tree, sparse levels, long chain.",
    "follow": "Return rightmost values or zigzag rows by changing output handling while retaining the level boundary."
  },
  {
    "fn": "valid_bst",
    "title": "Validate Binary Search Tree",
    "difficulty": "Medium",
    "slug": "validate-binary-search-tree",
    "problem": "Return whether every left subtree value is strictly less than its node and every right subtree value strictly greater. This BST contract forbids duplicate keys; preserve links.",
    "brute": "Collect inorder values, then check that consecutive values are strictly increasing.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef valid_bst(root):\n    # Entire inorder order captures ancestor constraints, not only parent comparisons.\n    ordered = []\n    def visit(node):\n        if node is not None:\n            visit(node.left)\n            ordered.append(node.val)\n            visit(node.right)\n    visit(root)\n    return all(ordered[i - 1] < ordered[i] for i in range(1, len(ordered)))",
    "bruteCost": "O(n) time, O(n) auxiliary collected values plus O(h+1) recursion, Boolean output.",
    "optimal": "Carry an open allowed interval down the tree. The left child inherits an upper bound from its parent; the right inherits a lower bound, while ancestor bounds remain in force.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef valid_bst(root):\n    # Bounds apply to every descendant, so local child comparisons are insufficient.\n    def check(node, low, high):\n        if node is None:\n            return True\n        return (low < node.val < high\n                and check(node.left, low, node.val)\n                and check(node.right, node.val, high))\n    return check(root, float('-inf'), float('inf'))",
    "optimalCost": "O(n) worst-case time and O(h+1) auxiliary recursive bounds; Boolean output. This improves stored values rather than worst-case time.",
    "hints": [
      "A node must satisfy ancestor constraints too.",
      "Strict bounds decide how duplicate keys are handled."
    ],
    "trace": [
      [
        "[5,1,4,null,null,3,6]",
        "Node 4 lies in root 5’s right subtree",
        "It must be >5, but is 4"
      ],
      [
        "Local comparisons are insufficient",
        "Even 3<4<6 cannot repair the ancestor violation",
        "False"
      ]
    ],
    "edges": "Empty is valid, duplicates invalid, extreme integer keys, a deep descendant violating only an ancestor bound.",
    "follow": "The next BST lesson will build on this ordering contract; arbitrary binary trees do not automatically satisfy it."
  },
  {
    "fn": "max_tree_path",
    "title": "Binary Tree Maximum Path Sum",
    "difficulty": "Hard",
    "slug": "binary-tree-maximum-path-sum",
    "problem": "Return the largest sum on a nonempty simple path in a binary tree. A path may start and end anywhere, follows parent-child edges, and cannot revisit a node. Empty helper input returns None; preserve links.",
    "brute": "Build undirected adjacency, then enumerate all simple paths starting at every node and keep the largest sum.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef max_tree_path(root):\n    # On a tree, avoiding the previous node is enough to avoid revisiting nodes.\n    if root is None:\n        return None\n    graph, pending = {}, [root]\n    while pending:\n        node = pending.pop()\n        graph.setdefault(node, [])\n        for child in (node.left, node.right):\n            if child is not None:\n                graph[node].append(child)\n                graph.setdefault(child, []).append(node)\n                pending.append(child)\n    best = root.val\n    for start in graph:\n        stack = [(start, None, start.val)]\n        while stack:\n            node, previous, total = stack.pop()\n            best = max(best, total)\n            for neighbor in graph[node]:\n                if neighbor is not previous:\n                    stack.append((neighbor, node, total + neighbor.val))\n    return best",
    "bruteCost": "O(n²) time, O(n) auxiliary adjacency/path stack, scalar output.",
    "optimal": "A node can return only one downward arm to its parent, but a complete path may join a left arm and right arm through that node. Discard negative child gains, update the global best with both arms, and return only the larger arm upward.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef max_tree_path(root):\n    # Returning both arms to a parent would branch and violate a simple path.\n    if root is None:\n        return None\n    best = float('-inf')\n    def gain(node):\n        nonlocal best\n        if node is None:\n            return 0\n        left = max(0, gain(node.left))\n        right = max(0, gain(node.right))\n        best = max(best, node.val + left + right)\n        return node.val + max(left, right)\n    gain(root)\n    return best",
    "optimalCost": "O(n) time and O(h+1) auxiliary recursion, scalar output. The chosen path remains nonempty even when all values are negative.",
    "hints": [
      "A path returned upward cannot include two children and then a parent.",
      "A completed answer may use both children without continuing upward."
    ],
    "trace": [
      [
        "[-10,9,20,null,null,15,7]",
        "At node 20, join positive arms 15 and 7",
        "Path sum 42"
      ],
      [
        "Upward arm from 20 is only 20+15",
        "Root -10 cannot improve the completed path",
        "42"
      ]
    ],
    "edges": "Empty helper, one negative node, all negative values, path entirely below the root, highly skewed tree.",
    "follow": "To return the actual path, retain endpoint/parent choices as well as numeric gains."
  }
];
  const practice=[
  [
    "Binary Tree Inorder Traversal",
    "Easy",
    "binary-tree-inorder-traversal",
    "Pending ancestors form a left spine"
  ],
  [
    "Maximum Depth of Binary Tree",
    "Easy",
    "maximum-depth-of-binary-tree",
    "Return one subtree height"
  ],
  [
    "Same Tree",
    "Easy",
    "same-tree",
    "Compare shape and values together"
  ],
  [
    "Invert Binary Tree",
    "Easy",
    "invert-binary-tree",
    "Swap references after saving child work"
  ],
  [
    "Binary Tree Level Order Traversal",
    "Medium",
    "binary-tree-level-order-traversal",
    "Freeze each frontier size"
  ],
  [
    "Validate Binary Search Tree",
    "Medium",
    "validate-binary-search-tree",
    "Carry ancestor bounds"
  ],
  [
    "Binary Tree Zigzag Level Order Traversal",
    "Medium",
    "binary-tree-zigzag-level-order-traversal",
    "Change row output order, keep FIFO frontier"
  ],
  [
    "Binary Tree Right Side View",
    "Medium",
    "binary-tree-right-side-view",
    "Select the last node of each level"
  ],
  [
    "Binary Tree Maximum Path Sum",
    "Hard",
    "binary-tree-maximum-path-sum",
    "Return one arm, complete a path with two"
  ],
  [
    "Serialize and Deserialize Binary Tree",
    "Hard",
    "serialize-and-deserialize-binary-tree",
    "Preserve null positions and shape"
  ]
];
  const quiz=[
  {
    "question": "Which facts define a node’s children?",
    "options": [
      "Its numeric rank",
      "Its left/right references",
      "Its allocation index only"
    ],
    "correct": 1,
    "why": "Actual references define shape; value order is a separate optional contract."
  },
  {
    "question": "When does inorder emit the current node?",
    "options": [
      "Before both subtrees",
      "After both subtrees",
      "Between left and right subtrees"
    ],
    "correct": 2,
    "why": "The order is left, node, right."
  },
  {
    "question": "Which structure supports level-order traversal?",
    "options": [
      "A FIFO queue",
      "A max heap only",
      "A sorted set"
    ],
    "correct": 0,
    "why": "Pending earlier-level nodes are removed before newly appended children."
  },
  {
    "question": "Is inorder always sorted for a binary tree?",
    "options": [
      "Yes",
      "No; it needs a compatible BST ordering contract",
      "Only if the tree has duplicates"
    ],
    "correct": 1,
    "why": "A general binary tree imposes no value ordering."
  },
  {
    "question": "What can DFS recursive storage be on a chain of n nodes?",
    "options": [
      "Always O(log n)",
      "Always O(1)",
      "O(n)"
    ],
    "correct": 2,
    "why": "Tree shape controls height; a chain has linear height."
  }
];
  const modes={
  "preorder": {
    "label": "Preorder DFS · node, left, right",
    "fields": [
      "nums"
    ]
  },
  "inorder": {
    "label": "Inorder DFS · left, node, right",
    "fields": [
      "nums"
    ]
  },
  "postorder": {
    "label": "Postorder DFS · left, right, node",
    "fields": [
      "nums"
    ]
  },
  "levelorder": {
    "label": "Level order BFS · FIFO frontier",
    "fields": [
      "nums"
    ]
  }
};
  const samples=[
  {
    "label": "Sparse inorder",
    "mode": "inorder",
    "values": {
      "nums": "1,2,3,null,4"
    }
  },
  {
    "label": "Equal values, distinct nodes",
    "mode": "preorder",
    "values": {
      "nums": "2,2,2,null,2"
    }
  },
  {
    "label": "Breadth-first frontier",
    "mode": "levelorder",
    "values": {
      "nums": "1,2,3,4,5,6,7"
    }
  }
];
  window.BinaryTreeLesson={codes,parseNumbers:parseLevel,record,solutions,practice,quiz,modes,samples,parseLevel,validateLevel,build};
  function boot(){K.mount({id:"binary-trees",codes,modes,samples,solutions,practice,quiz,onRender:renderTree,build(mode,values,read){return record(mode,read("nums",parseLevel));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
