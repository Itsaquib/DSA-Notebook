/* DP: trees: real input-driven traces, full Python and complete lesson data. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const codes={
  "independent-set": [
    "def tree_independent_set(parents, weights):",
    "    # One rooted tree: parents[0]=-1, 0<=parents[v]<v; [] is an empty tree.",
    "    n = len(parents)",
    "    children = [[] for _ in range(n)]",
    "    for v in range(1, n):",
    "        children[parents[v]].append(v)",
    "    take, skip, postorder = [0] * n, [0] * n, []",
    "    stack = [(0, False)] if n else []",
    "    while stack:",
    "        u, leaving = stack.pop()",
    "        if not leaving:",
    "            stack.append((u, True))",
    "            for v in reversed(children[u]):",
    "                stack.append((v, False))",
    "        else:",
    "            take[u] = weights[u] + sum(skip[v] for v in children[u])",
    "            skip[u] = sum(max(take[v], skip[v]) for v in children[u])",
    "            postorder.append(u)",
    "    selected, stack = [], [(0, False)] if n else []",
    "    while stack:",
    "        u, parent_taken = stack.pop()",
    "        chosen = not parent_taken and take[u] > skip[u]",
    "        if chosen:",
    "            selected.append(u)",
    "        for v in reversed(children[u]):",
    "            stack.append((v, chosen))",
    "    return {\"value\": max(take[0], skip[0]) if n else 0, \"selected\": selected,",
    "            \"take\": take, \"skip\": skip, \"postorder\": postorder}"
  ]
};
  function validate(p,w){K.validateNumbers(p,{limit:10,min:-1,max:9});K.validateNumbers(w,{limit:10,min:-20,max:30});if(p.length!==w.length)throw new Error('Use one weight per vertex.');if(p.some((x,v)=>v===0?x!==-1:x<0||x>=v))throw new Error('Root parent is-1; every later parent must be an earlier vertex.');}
  function record(mode,parents,weights){const t=P.recorder(codes,mode);validate(parents,weights);const n=parents.length,children=Array.from({length:n},()=>[]);for(let v=1;v<n;v++)children[parents[v]].push(v);const take=Array(n).fill(0),skip=Array(n).fill(0),postorder=[],selected=[],stack=n?[[0,false]]:[];
    const emit=(line,caption,current=null,extra={})=>t.emit(line,caption,{take,skip,postorder,stack,selected,lanes:[P.lane('Vertex weights',weights),P.lane('Take u · children must skip',take),P.lane('Skip u · children choose their best',skip),P.lane('Postorder',postorder),P.lane('Selected vertices',selected)],view:window.StructureView.graphView(n,parents.flatMap((p,v)=>p<0?[]:[[p,v]]),true,weights.map((w,i)=>`w:${w} take:${take[i]} skip:${skip[i]}`),weights.map((_,i)=>i===current?'changing':postorder.includes(i)?'done':''),'Rooted tree · actual parent links'),...extra});
    emit('stack = [(0, False)] if n else []','Enter/leave frames guarantee every child state exists before its parent combines.');while(stack.length){const[u,leaving]=stack.pop();if(!leaving){stack.push([u,true]);for(const v of children[u].slice().reverse())stack.push([v,false]);emit('stack.append((u, True))','Suspend this parent until its children have finished.',u);}else{take[u]=weights[u]+children[u].reduce((s,v)=>s+skip[v],0);skip[u]=children[u].reduce((s,v)=>s+Math.max(take[v],skip[v]),0);postorder.push(u);emit('postorder.append(u)','Combine child take/skip states; adjacent selected vertices are forbidden.',u);}}
    if(n)stack.push([0,false]);while(stack.length){const[u,pt]=stack.pop(),chosen=!pt&&take[u]>skip[u];if(chosen){selected.push(u);emit('selected.append(u)','Take this vertex only if its parent was skipped and take beats skip.',u);}for(const v of children[u].slice().reverse())stack.push([v,chosen]);}
    const result={value:n?Math.max(take[0],skip[0]):0,selected,take,skip,postorder};emit('return {"value": max(take[0], skip[0]) if n else 0, "selected": selected,','One maximum-weight independent set is complete; ties skip the current vertex.',null,{finished:true,result,metrics:{'Maximum value':result.value}});return t.steps;
  }
  const solutions=[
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
    "slug": "diameter-of-binary-tree",
    "title": "Diameter of Binary Tree",
    "difficulty": "Easy",
    "fn": "diameter",
    "problem": "Return the largest number of edges on a path between any two tree nodes.",
    "brute": "At each node, recompute both subtree heights and compare the path crossing that node.",
    "bruteCode": "def diameter(root):\n    def height(node):return 0 if node is None else 1+max(height(node.left),height(node.right))\n    def visit(node):\n        if node is None:return 0\n        return max(height(node.left)+height(node.right),visit(node.left),visit(node.right))\n    return visit(root)",
    "bruteCost": "O(N²) worst-case time on a chain, O(H) live recursion and scalar output.",
    "optimal": "A postorder call returns height and updates the best two-arm path once.",
    "optimalCode": "def diameter(root):\n    best=0\n    def height(node):\n        nonlocal best\n        if node is None:return 0\n        left,right=height(node.left),height(node.right)\n        best=max(best,left+right)\n        return 1+max(left,right)\n    height(root)\n    return best",
    "optimalCost": "O(N) time, O(H) live recursion and scalar output; recursion depth is a separate interpreter limit.",
    "hints": [
      "A longest path has a highest node where two downward arms meet.",
      "Return height upward, not the complete diameter."
    ],
    "trace": [
      [
        "Root with a two-edge left arm and one-edge right arm",
        "Cross through root",
        "Diameter3"
      ],
      [
        "One node",
        "No edge traversed",
        "0"
      ]
    ],
    "edges": "Empty tree, skewed chains and an optimum below the root.",
    "follow": "Return the endpoint nodes or an actual longest path."
  },
  {
    "slug": "house-robber-iii",
    "title": "House Robber III",
    "difficulty": "Medium",
    "fn": "rob_tree",
    "problem": "Select maximum-value binary-tree nodes without selecting both endpoints of any parent-child edge.",
    "brute": "For every node, recompute skipping children or taking grandchildren.",
    "bruteCode": "def rob_tree(root):\n    if root is None:return 0\n    take=root.val\n    if root.left:take+=rob_tree(root.left.left)+rob_tree(root.left.right)\n    if root.right:take+=rob_tree(root.right.left)+rob_tree(root.right.right)\n    return max(take,rob_tree(root.left)+rob_tree(root.right))",
    "bruteCost": "Exponential repeated-subtree work in the worst case, O(H) live recursion and scalar output.",
    "optimal": "Return take/skip states from each child once.",
    "optimalCode": "def rob_tree(root):\n    def visit(node):\n        if node is None:return 0,0\n        lt,ls=visit(node.left);rt,rs=visit(node.right)\n        return node.val+ls+rs,max(lt,ls)+max(rt,rs)\n    return max(visit(root))",
    "optimalCost": "O(N) time, O(H) recursion and scalar output.",
    "hints": [
      "The parent only needs to know whether the child root is taken.",
      "Taking u forces every child root to be skipped."
    ],
    "trace": [
      [
        "[3,2,3,None,3,None,1]",
        "Take root and grandchildren3,1",
        "7"
      ],
      [
        "Skip root alternative",
        "Best child-root choices total6",
        "Choose7"
      ]
    ],
    "edges": "Empty tree, one node and skewed trees.",
    "follow": "Recover the selected nodes or generalize to an arbitrary rooted tree."
  },
  {
    "slug": "longest-zigzag-path-in-a-binary-tree",
    "title": "Longest ZigZag Path in a Binary Tree",
    "difficulty": "Medium",
    "fn": "zigzag",
    "problem": "Return the largest edge count of a downward path alternating left and right child steps.",
    "brute": "Start an alternating walk at every node in both directions.",
    "bruteCode": "def zigzag(root):\n    def walk(node,left):\n        if node is None:return -1\n        return 1+walk(node.left if left else node.right,not left)\n    def visit(node):\n        if node is None:return 0\n        return max(walk(node,True),walk(node,False),visit(node.left),visit(node.right))\n    return visit(root)",
    "bruteCost": "O(N²) worst-case repeated walks, O(H) recursion and scalar output.",
    "optimal": "A node returns the best path starting with left and starting with right, taking the opposite state from its child.",
    "optimalCode": "def zigzag(root):\n    best=0\n    def visit(node):\n        nonlocal best\n        if node is None:return 0,0\n        left,right=visit(node.left),visit(node.right)\n        go_left=1+left[1] if node.left else 0\n        go_right=1+right[0] if node.right else 0\n        best=max(best,go_left,go_right)\n        return go_left,go_right\n    visit(root)\n    return best",
    "optimalCost": "O(N) time, O(H) recursion and scalar output.",
    "hints": [
      "The next edge direction is part of the state.",
      "A left edge needs the child’s right-starting answer."
    ],
    "trace": [
      [
        "Chain left→right→left",
        "Directions alternate",
        "Length3"
      ],
      [
        "Chain only left edges",
        "Only one edge can be used consecutively",
        "1"
      ]
    ],
    "edges": "Empty/singleton trees, skewed paths and an optimum starting below the root.",
    "follow": "How would you store the actual alternating path?"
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
    "Maximum Depth of Binary Tree",
    "Easy",
    "maximum-depth-of-binary-tree",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Diameter of Binary Tree",
    "Easy",
    "diameter-of-binary-tree",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Balanced Binary Tree",
    "Easy",
    "balanced-binary-tree",
    "Height summary"
  ],
  [
    "Count Complete Tree Nodes",
    "Easy",
    "count-complete-tree-nodes",
    "Tree contract matters"
  ],
  [
    "House Robber III",
    "Medium",
    "house-robber-iii",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Longest ZigZag Path in a Binary Tree",
    "Medium",
    "longest-zigzag-path-in-a-binary-tree",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Binary Tree Level Order Traversal",
    "Medium",
    "binary-tree-level-order-traversal",
    "Traversal prerequisite"
  ],
  [
    "Longest Univalue Path",
    "Medium",
    "longest-univalue-path",
    "Returned arm versus global path"
  ],
  [
    "Binary Tree Maximum Path Sum",
    "Hard",
    "binary-tree-maximum-path-sum",
    "Worked above; explain its state or safe-choice proof"
  ],
  [
    "Maximum Sum BST in Binary Tree",
    "Hard",
    "maximum-sum-bst-in-binary-tree",
    "Validity plus boundary summaries"
  ]
];
  const quiz=[
  {
    "question": "Taking u forces what at a child root?",
    "options": [
      "Skip",
      "Take",
      "An arbitrary negative value"
    ],
    "correct": 0,
    "why": "Adjacent vertices cannot both be selected."
  },
  {
    "question": "Skipping u means what for each child?",
    "options": [
      "Always take it",
      "Choose its better state",
      "Always skip its descendants"
    ],
    "correct": 1,
    "why": "The child has no remaining restriction from this parent."
  },
  {
    "question": "When does u combine?",
    "options": [
      "On first discovery",
      "Before any leaf",
      "After every child finishes"
    ],
    "correct": 2,
    "why": "The recurrence reads child take/skip values."
  },
  {
    "question": "Why does the tree condition matter?",
    "options": [
      "No cross edges couple sibling subproblems",
      "All weights must be positive",
      "Every tree is balanced"
    ],
    "correct": 0,
    "why": "An extra edge between subtrees can invalidate independent choices."
  },
  {
    "question": "What is the optimal all-negative value?",
    "options": [
      "The most negative sum",
      "Zero by selecting nothing",
      "Always the root value"
    ],
    "correct": 1,
    "why": "The empty independent set is allowed."
  }
];
  const modes={
  "independent-set": {
    "label": "Postorder take/skip tree DP",
    "fields": [
      "parents",
      "weights"
    ]
  }
};
  const samples=[
  {
    "label": "Children versus grandchildren",
    "mode": "independent-set",
    "values": {
      "parents": "-1,0,0,1,1",
      "weights": "3,2,3,3,1"
    }
  },
  {
    "label": "All negative: skip all",
    "mode": "independent-set",
    "values": {
      "parents": "-1,0,1",
      "weights": "-5,-2,-7"
    }
  },
  {
    "label": "Deep path",
    "mode": "independent-set",
    "values": {
      "parents": "-1,0,1,2,3,4",
      "weights": "2,7,9,3,1,5"
    }
  },
  {
    "label": "Empty tree",
    "mode": "independent-set",
    "values": {
      "parents": "[]",
      "weights": "[]"
    }
  }
];
  window.TreeDPLesson={codes,record,validate,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"dp-tree",codes,modes,samples,solutions,practice,quiz,onRender:P.render,build(mode,values,read){const p=read('parents',t=>{const a=K.numbers(t,{limit:10,min:-1,max:9});if(a.some((x,v)=>v===0?x!==-1:x<0||x>=v))throw new Error('Root parent is-1; later parents are earlier IDs.');return a;}),w=read('weights',t=>{const a=K.numbers(t,{limit:10,min:-20,max:30});if(a.length!==p.length)throw new Error('Use one weight per vertex.');return a;});return record(mode,p,w);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
