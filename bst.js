(() => {
  'use strict';const K=window.DSALesson,O=window.OrderedKit;
  const codes={
  "ops": [
    "class Node:",
    "    def __init__(self, key):",
    "        self.key, self.left, self.right = key, None, None",
    "",
    "class Tree:",
    "    def __init__(self):",
    "        self.root = None",
    "        self.probes = self.rotations = self.flips = 0",
    "",
    "    def contains(self, key):",
    "        node = self.root",
    "        while node is not None:",
    "            self.probes += 1",
    "            if key == node.key:",
    "                return True",
    "            node = node.left if key < node.key else node.right",
    "        return False",
    "",
    "    def values(self):",
    "        answer = []",
    "        def visit(node):",
    "            if node is not None:",
    "                visit(node.left)",
    "                answer.append(node.key)",
    "                visit(node.right)",
    "        visit(self.root)",
    "        return answer",
    "",
    "    def range(self, low, high):",
    "        answer = []",
    "        def visit(node):",
    "            if node is None:",
    "                return",
    "            if low < node.key:",
    "                visit(node.left)",
    "            if low <= node.key <= high:",
    "                answer.append(node.key)",
    "            if node.key < high:",
    "                visit(node.right)",
    "        visit(self.root)",
    "        return answer",
    "",
    "    def add(self, key):",
    "        if self.contains(key):",
    "            return False",
    "        self.root = self._insert(self.root, key)",
    "        self._black_root()",
    "        return True",
    "",
    "    def remove(self, key):",
    "        if not self.contains(key):",
    "            return False",
    "        self._prepare_delete()",
    "        self.root = self._erase(self.root, key)",
    "        self._black_root()",
    "        return True",
    "",
    "    def _black_root(self):",
    "        pass  # Ordinary BST/AVL need no color repair.",
    "",
    "    def _prepare_delete(self):",
    "        pass  # Ordinary BST/AVL need no color preparation.",
    "",
    "    def _insert(self, node, key):",
    "        if node is None:",
    "            return Node(key)  # Allocate one new leaf.",
    "        if key < node.key:",
    "            node.left = self._insert(node.left, key)",
    "        else:",
    "            node.right = self._insert(node.right, key)",
    "        return node  # Return the updated subtree.",
    "",
    "    def _erase(self, node, key):",
    "        if key < node.key:",
    "            node.left = self._erase(node.left, key)",
    "        elif key > node.key:",
    "            node.right = self._erase(node.right, key)",
    "        else:",
    "            if node.left is None:",
    "                return node.right  # Bypass zero/one-child node.",
    "            if node.right is None:",
    "                return node.left",
    "            successor = node.right",
    "            while successor.left is not None:",
    "                successor = successor.left",
    "            node.key = successor.key  # Copy the successor key, not its node identity.",
    "            node.right = self._erase(node.right, successor.key)",
    "        return node  # Return the repaired deletion subtree.",
    "",
    "",
    "def run_tree(initial, commands):",
    "    # Set semantics: duplicate insert/missing delete return False, never a key sentinel.",
    "    tree, results = Tree(), []",
    "    for key in initial:",
    "        tree.add(key)",
    "    for command in commands:",
    "        op, *args = command",
    "        if op == \"insert\":",
    "            result = tree.add(args[0])",
    "        elif op == \"delete\":",
    "            result = tree.remove(args[0])",
    "        elif op == \"contains\":",
    "            result = tree.contains(args[0])",
    "        elif op == \"range\":",
    "            result = tree.range(*args)",
    "        elif op == \"inorder\":",
    "            result = tree.values()",
    "        elif op == \"size\":",
    "            result = len(tree.values())",
    "        elif op == \"clear\":",
    "            tree.root, result = None, None",
    "        else:",
    "            raise ValueError(\"unknown command\")",
    "        results.append(result)",
    "    return tree, results  # Inspect the actual tree plus independent query results."
  ]
};
  function record(mode,values,commands,degree=2){if(!Object.hasOwn(codes,mode))throw new Error("Choose a valid mode.");return O.record(mode==="ops"?"bst":mode,codes[mode],values,commands,degree);}
  // LESSON_DATA
  const solutions=[
  {
    "fn": "search_bst",
    "title": "Search in a Binary Search Tree",
    "difficulty": "Easy",
    "slug": "search-in-a-binary-search-tree",
    "problem": "Given a strict BST with unique integer keys, return the existing node matching target, or None. Preserve links and node identities.",
    "brute": "Search both subtrees as if the structure were an arbitrary binary tree.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef search_bst(root, target):\n    # A correct generic-tree search ignores available ordering information.\n    if root is None or root.val == target:\n        return root\n    return search_bst(root.left, target) or search_bst(root.right, target)",
    "bruteCost": "O(n) time and O(h+1) recursion, node-reference output.",
    "optimal": "At a node, compare the target with its key and follow only the child whose allowed range can contain it.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef search_bst(root, target):\n    # Every comparison discards one impossible subtree.\n    while root is not None and root.val != target:\n        root = root.left if target < root.val else root.right\n    return root",
    "optimalCost": "O(h) time and O(1) auxiliary state. Balanced height is O(log n), but an ordinary BST can have h=n.",
    "hints": [
      "What does the left subtree ordering prove about a larger target?",
      "Return the node, not merely its value."
    ],
    "trace": [
      [
        "Root 4, children 2/7; 2 has children 1/3",
        "Target 2 is smaller than 4",
        "Follow left"
      ],
      [
        "Compare at node 2",
        "Match the target",
        "Return the original node 2"
      ]
    ],
    "edges": "Empty, absent target, root match, negative keys, long chain. Strict BST ordering is a precondition.",
    "follow": "An invalid general binary tree cannot safely discard a side on one key comparison."
  },
  {
    "fn": "range_sum_bst",
    "title": "Range Sum of BST",
    "difficulty": "Easy",
    "slug": "range-sum-of-bst",
    "problem": "Return the sum of keys in inclusive [low,high] from a strict BST, preserving all links; low<=high.",
    "brute": "Visit every node, adding its key if it falls within the range.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef range_sum_bst(root, low, high):\n    # Generic traversal checks every key regardless of its allowed subtree range.\n    if root is None:\n        return 0\n    return ((root.val if low <= root.val <= high else 0)\n            + range_sum_bst(root.left, low, high)\n            + range_sum_bst(root.right, low, high))",
    "bruteCost": "O(n) time, O(h+1) recursive state and scalar output.",
    "optimal": "If the node is below low, discard its whole left side; if above high, discard its whole right side. Otherwise include it and inspect both potentially relevant sides.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef range_sum_bst(root, low, high):\n    # Pruning improves selective queries, though a full-range query still visits n nodes.\n    if root is None:\n        return 0\n    if root.val < low:\n        return range_sum_bst(root.right, low, high)\n    if root.val > high:\n        return range_sum_bst(root.left, low, high)\n    return (root.val + range_sum_bst(root.left, low, high)\n            + range_sum_bst(root.right, low, high))",
    "optimalCost": "O(h+r) time for r included keys, O(h+1) recursion and scalar output; worst case remains O(n).",
    "hints": [
      "Keys too small at a node imply what about its left descendants?",
      "Inclusive boundaries include equality."
    ],
    "trace": [
      [
        "Keys [10,5,15,3,7,null,18], range [7,15]",
        "Prune 3 and 5’s irrelevant region",
        "Keep 7,10,15"
      ],
      [
        "Sum kept keys",
        "No need to include 18",
        "32"
      ]
    ],
    "edges": "Empty, singleton boundary equality, full/empty ranges, negative sums, skewed trees.",
    "follow": "Subtree-sum augmentation can answer additional aggregate queries after maintaining metadata during edits."
  },
  {
    "fn": "kth_bst",
    "title": "Kth Smallest Element in a BST",
    "difficulty": "Medium",
    "slug": "kth-smallest-element-in-a-bst",
    "problem": "Return the kth smallest key of a strict BST, for 1<=k<=n. The helper raises ValueError for an invalid rank and preserves the tree.",
    "brute": "Collect every inorder key into a list, validate k, then index it.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef kth_bst(root, k):\n    # Full materialization is a straightforward rank baseline.\n    ordered = []\n    def visit(node):\n        if node is not None:\n            visit(node.left)\n            ordered.append(node.val)\n            visit(node.right)\n    visit(root)\n    if not 1 <= k <= len(ordered):\n        raise ValueError(\"k out of range\")\n    return ordered[k - 1]",
    "bruteCost": "O(n) time, O(n+h) auxiliary values/recursion, scalar output.",
    "optimal": "Use a pending ancestor stack and stop after emitting the kth inorder node. Do not traverse a suffix that cannot change the answer.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef kth_bst(root, k):\n    # Without subtree sizes, selection is not automatically O(log n).\n    if k < 1:\n        raise ValueError(\"k out of range\")\n    stack, node = [], root\n    while node is not None or stack:\n        while node is not None:\n            stack.append(node)\n            node = node.left\n        node = stack.pop()\n        k -= 1\n        if k == 0:\n            return node.val\n        node = node.right\n    raise ValueError(\"k out of range\")",
    "optimalCost": "O(h+k) time for a valid rank, O(h) auxiliary stack, scalar output. An augmented balanced tree with subtree sizes can support O(log n) rank selection.",
    "hints": [
      "Inorder gives sorted keys under the BST contract.",
      "Balance bounds height, but does not by itself store rank counts."
    ],
    "trace": [
      [
        "Keys [3,1,4,null,2], k=2",
        "Inorder emits 1, then 2",
        "Stop at 2"
      ],
      [
        "Unvisited keys 3,4",
        "They cannot change the second rank",
        "2"
      ]
    ],
    "edges": "k=1/n, empty/invalid ranks, chains, negative keys; duplicates are excluded by this strict BST contract.",
    "follow": "Subtree-size metadata must be updated after every rotation and deletion when adding order-statistic queries."
  },
  {
    "fn": "delete_bst",
    "title": "Delete Node in a BST",
    "difficulty": "Medium",
    "slug": "delete-node-in-a-bst",
    "problem": "Delete key from a strict BST and return its new root. Missing key is harmless. Baseline builds a fresh balanced tree; improved code mutates/reuses existing nodes.",
    "brute": "Collect all remaining sorted keys, then rebuild a fresh balanced BST using index bounds.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef delete_bst(root, key):\n    # Rebuilding is correct but discards all original node identities.\n    keys = []\n    def visit(node):\n        if node is not None:\n            visit(node.left)\n            if node.val != key:\n                keys.append(node.val)\n            visit(node.right)\n    visit(root)\n    def build(lo, hi):\n        if lo >= hi:\n            return None\n        mid = (lo + hi) // 2\n        return TreeNode(keys[mid], build(lo, mid), build(mid + 1, hi))\n    return build(0, len(keys))",
    "bruteCost": "O(n) time, O(n+h) auxiliary values/recursion plus O(n) newly returned nodes; original tree is preserved.",
    "optimal": "Search one path. Bypass a zero/one-child node; for two children copy its successor key, then delete that successor in the right subtree. Always reconnect and return the updated root.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef delete_bst(root, key):\n    # Returning a child/root is essential when deletion changes an incoming link.\n    if root is None:\n        return None\n    if key < root.val:\n        root.left = delete_bst(root.left, key)\n    elif key > root.val:\n        root.right = delete_bst(root.right, key)\n    else:\n        if root.left is None:\n            return root.right\n        if root.right is None:\n            return root.left\n        successor = root.right\n        while successor.left is not None:\n            successor = successor.left\n        root.val = successor.val\n        root.right = delete_bst(root.right, successor.val)\n    return root",
    "optimalCost": "O(h) time, O(h+1) auxiliary recursion, reuses remaining nodes. Copying a successor key is distinct from moving its node object.",
    "hints": [
      "The root reference can change too.",
      "The smallest key in the right subtree is the inorder successor."
    ],
    "trace": [
      [
        "Root 5 with children 3/6; 3 has 2/4 and 6.right=7",
        "Delete key 3 with two children",
        "Copy successor 4 into its slot"
      ],
      [
        "Remove old successor node 4",
        "Reconnect the resulting subtree",
        "Remaining keys [2,4,5,6,7]"
      ]
    ],
    "edges": "Empty, absent key, deleting root/leaf, one child, two children, successor immediately right versus deeper.",
    "follow": "In-place successor copying may change a surviving node’s key; clients must not assume identity implies an immutable key."
  },
  {
    "fn": "recover_bst",
    "title": "Recover Binary Search Tree",
    "difficulty": "Hard",
    "slug": "recover-binary-search-tree",
    "problem": "Exactly two keys of a strict BST were swapped. Restore BST order by changing values without changing structure; return None. A valid or empty helper tree is left unchanged.",
    "brute": "Collect nodes in inorder, sort their current keys, then rewrite all node keys in sorted order.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef recover_bst(root):\n    # Complete reorder repairs values but writes far more than two keys.\n    nodes = []\n    def visit(node):\n        if node is not None:\n            visit(node.left)\n            nodes.append(node)\n            visit(node.right)\n    visit(root)\n    for node, value in zip(nodes, sorted(node.val for node in nodes)):\n        node.val = value",
    "bruteCost": "O(n log(n+1)) time, O(n+h) auxiliary node/value references, in-place values and None return.",
    "optimal": "A valid inorder sequence is increasing. The first inversion identifies the first misplaced node; the last inversion identifies the second, covering adjacent and separated swapped positions.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef recover_bst(root):\n    # Find the two erroneous values with an inorder predecessor, not a full sorted copy.\n    stack, node = [], root\n    previous = first = second = None\n    while node is not None or stack:\n        while node is not None:\n            stack.append(node)\n            node = node.left\n        node = stack.pop()\n        if previous is not None and previous.val > node.val:\n            if first is None:\n                first = previous\n            second = node\n        previous = node\n        node = node.right\n    if first is not None:\n        first.val, second.val = second.val, first.val",
    "optimalCost": "O(n) time, O(h) auxiliary stack, exactly one two-key exchange when corrupted. Morris traversal can further reduce auxiliary storage with careful link restoration.",
    "hints": [
      "A separated swap can create two adjacent-order inversions.",
      "Keep the first bad predecessor and the latest bad current node."
    ],
    "trace": [
      [
        "Inorder [1,4,3,2,5]",
        "Inversions 4>3 and 3>2",
        "First=4, second=2"
      ],
      [
        "Exchange the two identified keys",
        "All structural links remain identical",
        "[1,2,3,4,5]"
      ]
    ],
    "edges": "Adjacent/nonadjacent swaps, root involved, negative keys, valid helper no-op. The repair guarantee requires exactly two swapped distinct keys.",
    "follow": "Why would swapping only the first inversion pair fail when swapped positions are separated?"
  }
];
  const practice=[
  [
    "Search in a Binary Search Tree",
    "Easy",
    "search-in-a-binary-search-tree",
    "Discard impossible key ranges"
  ],
  [
    "Range Sum of BST",
    "Easy",
    "range-sum-of-bst",
    "Prune whole irrelevant subtrees"
  ],
  [
    "Minimum Absolute Difference in BST",
    "Easy",
    "minimum-absolute-difference-in-bst",
    "Compare adjacent inorder keys"
  ],
  [
    "Validate Binary Search Tree",
    "Medium",
    "validate-binary-search-tree",
    "Carry ancestor constraints"
  ],
  [
    "Insert into a Binary Search Tree",
    "Medium",
    "insert-into-a-binary-search-tree",
    "Return and reconnect edited roots"
  ],
  [
    "Delete Node in a BST",
    "Medium",
    "delete-node-in-a-bst",
    "Bypass or copy/remove a successor"
  ],
  [
    "Kth Smallest Element in a BST",
    "Medium",
    "kth-smallest-element-in-a-bst",
    "Stop inorder at one rank"
  ],
  [
    "Convert BST to Greater Tree",
    "Medium",
    "convert-bst-to-greater-tree",
    "Reverse inorder accumulation"
  ],
  [
    "Recover Binary Search Tree",
    "Hard",
    "recover-binary-search-tree",
    "Identify two inorder inversion endpoints"
  ],
  [
    "Count of Range Sum",
    "Hard",
    "count-of-range-sum",
    "Ordered prefix-rank counting needs augmentation"
  ]
];
  const quiz=[
  {
    "question": "What controls ordinary BST operation cost?",
    "options": [
      "Height h",
      "Only the number of root children",
      "Always log n regardless of shape"
    ],
    "correct": 0,
    "why": "A lookup or edit follows a root-to-leaf path whose length can be n."
  },
  {
    "question": "What does this lab do with duplicate insertions?",
    "options": [
      "Allocates a second equal node",
      "Returns False and leaves the set unchanged",
      "Always inserts to the right"
    ],
    "correct": 1,
    "why": "The strict ordered-set contract uses unique keys."
  },
  {
    "question": "A two-child deletion copies which replacement key?",
    "options": [
      "Any key anywhere",
      "Always the root key",
      "The minimum key in the right subtree"
    ],
    "correct": 2,
    "why": "That successor fits between the remaining left and right ranges."
  },
  {
    "question": "Why return and assign the result of deletion?",
    "options": [
      "The subtree root may change",
      "To sort allocation IDs",
      "To avoid all recursion"
    ],
    "correct": 0,
    "why": "Removing a root or bypassing a node changes the incoming child reference."
  },
  {
    "question": "How does inorder behave in a valid strict BST?",
    "options": [
      "Random order",
      "Strictly increasing keys",
      "Allocation order"
    ],
    "correct": 1,
    "why": "Left keys precede the current key, followed by larger right keys."
  }
];
  const modes={
  "ops": {
    "label": "Strict BST ordered-set operations",
    "fields": [
      "nums",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Two-child deletion",
    "mode": "ops",
    "values": {
      "nums": "8,3,10,1,6,14,4,7,13",
      "commands": "delete 3; inorder; range 4 10"
    }
  },
  {
    "label": "Ordered arrivals",
    "mode": "ops",
    "values": {
      "nums": "1,2,3,4,5",
      "commands": "contains 5; insert 6; inorder"
    }
  },
  {
    "label": "Root and empty cases",
    "mode": "ops",
    "values": {
      "nums": "2,1,3",
      "commands": "delete 2; clear; delete 1; contains 1; size"
    }
  }
];
  const parseCommands=text=>O.parseCommands(text,false),parseNumbers=text=>K.numbers(text,{limit:12});
  window.BSTLesson={codes,record,parseCommands,parseNumbers,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"bst",codes,modes,samples,solutions,practice,quiz,onRender:O.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
