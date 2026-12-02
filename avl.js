(() => {
  'use strict';const K=window.DSALesson,O=window.OrderedKit;
  const codes={
  "ops": [
    "class Node:",
    "    def __init__(self, key):",
    "        self.key, self.left, self.right = key, None, None",
    "        self.height = 1",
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
    "    def height(self, node):",
    "        return node.height if node is not None else 0",
    "",
    "    def pull(self, node):",
    "        node.height = 1 + max(self.height(node.left), self.height(node.right))",
    "",
    "    def rotate_left(self, node):",
    "        top = node.right",
    "        node.right, top.left = top.left, node",
    "        self.pull(node)",
    "        self.pull(top)",
    "        self.rotations += 1",
    "        return top  # Completed left rotation.",
    "",
    "    def rotate_right(self, node):",
    "        top = node.left",
    "        node.left, top.right = top.right, node",
    "        self.pull(node)",
    "        self.pull(top)",
    "        self.rotations += 1",
    "        return top  # Completed right rotation.",
    "",
    "    def balance(self, node):",
    "        self.pull(node)",
    "        if self.height(node.left) - self.height(node.right) > 1:",
    "            if self.height(node.left.left) < self.height(node.left.right):",
    "                node.left = self.rotate_left(node.left)",
    "            return self.rotate_right(node)",
    "        if self.height(node.right) - self.height(node.left) > 1:",
    "            if self.height(node.right.right) < self.height(node.right.left):",
    "                node.right = self.rotate_right(node.right)",
    "            return self.rotate_left(node)",
    "        return node  # Heights and AVL balance restored.",
    "",
    "    def _insert(self, node, key):",
    "        if node is None:",
    "            return Node(key)  # Allocate one new leaf.",
    "        if key < node.key:",
    "            node.left = self._insert(node.left, key)",
    "        else:",
    "            node.right = self._insert(node.right, key)",
    "        return self.balance(node)  # Repair insertion ancestors.",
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
    "        return self.balance(node)  # Repair every deletion ancestor.",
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
  function record(mode,values,commands,degree=2){if(!Object.hasOwn(codes,mode))throw new Error("Choose a valid mode.");return O.record(mode==="ops"?"avl":mode,codes[mode],values,commands,degree);}
  // LESSON_DATA
  const solutions=[
  {
    "fn": "is_balanced",
    "title": "Balanced Binary Tree",
    "difficulty": "Easy",
    "slug": "balanced-binary-tree",
    "problem": "Return whether every node has left/right subtree heights differing by at most one. Preserve values and links; empty is balanced.",
    "brute": "At each node, recompute both child heights, check their difference, then recursively check children.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef is_balanced(root):\n    # Repeated height scans can revisit the same descendants many times.\n    def height(node):\n        return 0 if node is None else 1 + max(height(node.left), height(node.right))\n    if root is None:\n        return True\n    return (abs(height(root.left) - height(root.right)) <= 1\n            and is_balanced(root.left) and is_balanced(root.right))",
    "bruteCost": "O(n²) time upper bound from repeated height scans, O(h+1) recursive state, Boolean output.",
    "optimal": "Return height and validity together: use -1 to signal an invalid subtree, otherwise return its nonnegative height. Each node’s summary is computed once.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef is_balanced(root):\n    # -1 cannot collide with a valid empty/nonempty subtree height.\n    def check(node):\n        if node is None:\n            return 0\n        left = check(node.left)\n        if left == -1:\n            return -1\n        right = check(node.right)\n        if right == -1 or abs(left - right) > 1:\n            return -1\n        return 1 + max(left, right)\n    return check(root) != -1",
    "optimalCost": "O(n) time, O(h+1) recursive state, Boolean output.",
    "hints": [
      "A subtree can return both its height and an invalid marker.",
      "AVL checks require balance at every node, not only at the root."
    ],
    "trace": [
      [
        "Root with a three-node left chain and empty right",
        "Child heights differ by more than one",
        "Return -1 summary"
      ],
      [
        "Propagate invalidity upward",
        "No second height pass is needed",
        "False"
      ]
    ],
    "edges": "Empty, singleton, equal root heights but an unbalanced descendant, chains, repeated values unrelated to shape.",
    "follow": "Validation does not repair the tree; AVL insertion/deletion must also maintain these stored summaries after edits."
  },
  {
    "fn": "sorted_array_bst",
    "title": "Convert Sorted Array to Binary Search Tree",
    "difficulty": "Easy",
    "slug": "convert-sorted-array-to-binary-search-tree",
    "problem": "Given a strictly increasing array, return a height-balanced BST containing its keys, without changing input.",
    "brute": "Choose a middle key recursively, passing copied left/right slices into recursive calls.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef sorted_array_bst(values):\n    # Correct balanced construction, but slices copy keys at every recursion level.\n    if not values:\n        return None\n    mid = len(values) // 2\n    return TreeNode(values[mid], sorted_array_bst(values[:mid]),\n                    sorted_array_bst(values[mid + 1:]))",
    "bruteCost": "O(n log(n+1)) copying-time upper bound, O(n) peak auxiliary slice references plus O(log(n+1)) frames and O(n) output nodes.",
    "optimal": "Keep one shared input array and recurse on half-open index bounds. Each output node is created once, and halves differ in size by at most one.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef sorted_array_bst(values):\n    # Index ranges retain balanced splitting without subarray copies.\n    def build(lo, hi):\n        if lo >= hi:\n            return None\n        mid = (lo + hi) // 2\n        return TreeNode(values[mid], build(lo, mid), build(mid + 1, hi))\n    return build(0, len(values))",
    "optimalCost": "O(n) time, O(log(n+1)) auxiliary recursion plus O(n) newly returned nodes.",
    "hints": [
      "A median separates exactly the keys belonging left and right.",
      "Which costs disappear if slices become index bounds?"
    ],
    "trace": [
      [
        "[-10,-3,0,5,9]",
        "Choose 0 as root",
        "Two keys per side"
      ],
      [
        "Recursively choose middle keys",
        "Every subtree differs in child heights by at most one",
        "A balanced strict BST"
      ]
    ],
    "edges": "Empty, one/two keys, even-sized halves, negative keys; distinct sorted input is required for the strict contract.",
    "follow": "Building balanced from a fixed sorted set is different from maintaining balance under future arbitrary edits."
  },
  {
    "fn": "rebalance_bst",
    "title": "Balance a Binary Search Tree",
    "difficulty": "Medium",
    "slug": "balance-a-binary-search-tree",
    "problem": "Return a new height-balanced BST with the same strict ordered keys. Preserve the original tree and its nodes.",
    "brute": "Collect inorder keys, then recursively build from copied left/right slices around each middle.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef rebalance_bst(root):\n    # Median construction is balanced, but recursive slicing repeats copies.\n    keys = []\n    def visit(node):\n        if node is not None:\n            visit(node.left)\n            keys.append(node.val)\n            visit(node.right)\n    visit(root)\n    def build(values):\n        if not values:\n            return None\n        mid = len(values) // 2\n        return TreeNode(values[mid], build(values[:mid]), build(values[mid + 1:]))\n    return build(keys)",
    "bruteCost": "O(n log(n+1)) time upper bound, O(n+h) auxiliary collected/sliced references and recursion plus O(n) output nodes.",
    "optimal": "Read inorder once with an explicit stack, then build using array bounds. Offline rebuilding gives balanced shape without pretending future insertions automatically remain balanced.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\ndef rebalance_bst(root):\n    # Preserve the old tree; create one fresh node per collected key.\n    keys, stack, current = [], [], root\n    while current is not None or stack:\n        while current is not None:\n            stack.append(current)\n            current = current.left\n        current = stack.pop()\n        keys.append(current.val)\n        current = current.right\n    def build(lo, hi):\n        if lo >= hi:\n            return None\n        mid = (lo + hi) // 2\n        return TreeNode(keys[mid], build(lo, mid), build(mid + 1, hi))\n    return build(0, len(keys))",
    "optimalCost": "O(n) time, O(n+h) auxiliary collected keys/stack plus O(log(n+1)) construction frames and O(n) new output nodes.",
    "hints": [
      "Inorder extracts sorted keys without comparison sorting.",
      "Rebuild does not have the same identity contract as in-place rotations."
    ],
    "trace": [
      [
        "1→right 2→right 3→right 4",
        "Collect [1,2,3,4]",
        "Height four is not balanced"
      ],
      [
        "Choose medians recursively",
        "A possible new root is 3",
        "New height three; original chain remains intact"
      ]
    ],
    "edges": "Empty, already balanced, long chains, strict unique keys. Returned node identities differ from the input.",
    "follow": "AVL rotations maintain balance incrementally and can reuse nodes instead of periodically rebuilding all n nodes."
  },
  {
    "fn": "list_to_bst",
    "title": "Convert Sorted List to Binary Search Tree",
    "difficulty": "Medium",
    "slug": "convert-sorted-list-to-binary-search-tree",
    "problem": "Convert a finite sorted linked list into a height-balanced BST, preserving the list links. Duplicate values may occur; output inorder must match list order, so this problem uses a non-strict ordering contract.",
    "brute": "Copy all values to an array, then build a balanced tree with index bounds.",
    "bruteCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef list_to_bst(head):\n    # Random-access copy makes middle selection straightforward.\n    values = []\n    while head is not None:\n        values.append(head.val)\n        head = head.next\n    def build(lo, hi):\n        if lo >= hi:\n            return None\n        mid = (lo + hi) // 2\n        return TreeNode(values[mid], build(lo, mid), build(mid + 1, hi))\n    return build(0, len(values))",
    "bruteCost": "O(n) time, O(n) auxiliary values plus O(log(n+1)) frames and O(n) output nodes.",
    "optimal": "Count nodes, then simulate inorder construction: build the left subtree of a known size, consume one list node as root, and build the right subtree. Move only a private cursor, leaving list links unchanged.",
    "optimalCode": "class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef list_to_bst(head):\n    # A size-driven inorder walk avoids searching repeatedly for list middles.\n    size, current = 0, head\n    while current is not None:\n        size += 1\n        current = current.next\n    cursor = head\n    def build(count):\n        nonlocal cursor\n        if count == 0:\n            return None\n        left = build(count // 2)\n        root = TreeNode(cursor.val)\n        cursor = cursor.next\n        root.left = left\n        root.right = build(count - count // 2 - 1)\n        return root\n    return build(size)",
    "optimalCost": "O(n) time, O(log(n+1)) auxiliary construction frames plus O(n) output nodes; improves auxiliary storage, not asymptotic time.",
    "hints": [
      "Can subtree sizes determine exactly when the inorder root value is consumed?",
      "Advancing a local cursor does not mutate the linked list."
    ],
    "trace": [
      [
        "-10→-3→0→5→9",
        "Build two left nodes, then consume 0 as root",
        "Cursor then points to 5"
      ],
      [
        "Build the remaining two nodes",
        "Every list value is consumed once",
        "Balanced output with identical inorder values"
      ]
    ],
    "edges": "Empty, singleton, even/odd sizes, duplicates under the non-strict problem contract; no input next pointer changes.",
    "follow": "If a strict unique-key BST is required, define how duplicate list records are counted or grouped first."
  },
  {
    "fn": "rank_smaller",
    "title": "Count of Smaller Numbers After Self",
    "difficulty": "Hard",
    "slug": "count-of-smaller-numbers-after-self",
    "problem": "Return, for each index, the number of strictly smaller values to its right. Preserve input.",
    "brute": "Compare each item against every later item.",
    "bruteCode": "def rank_smaller(values):\n    # Independent later-index scans directly express the required relation.\n    return [sum(other < value for other in values[i + 1:])\n            for i, value in enumerate(values)]",
    "bruteCost": "O(n²) time, O(n) transient suffix slicing plus O(n) output.",
    "optimal": "Coordinate-order the keys and scan right to left using a Fenwick frequency tree. Prefix queries count strictly smaller ranks, while updates record one new occurrence; this is an explicit rank-counting alternative to augmenting a balanced BST with subtree sizes.",
    "optimalCode": "from bisect import bisect_left\n\ndef rank_smaller(values):\n    # Sorted duplicate coordinates may leave unused ranks; strict lower bound handles ties.\n    keys = sorted(values)\n    tree = [0] * (len(keys) + 1)\n    answer = [0] * len(values)\n    for i in range(len(values) - 1, -1, -1):\n        rank = bisect_left(keys, values[i]) + 1\n        query, total = rank - 1, 0\n        while query > 0:\n            total += tree[query]\n            query -= query & -query\n        answer[i] = total\n        while rank < len(tree):\n            tree[rank] += 1\n            rank += rank & -rank\n    return answer",
    "optimalCost": "O(n log(n+1)) time, O(n) auxiliary keys/frequency storage plus O(n) output. The Fenwick structure is a stretch preview; ordinary AVL balance alone does not provide rank counts.",
    "hints": [
      "A balanced shape still needs subtree counts or another rank-frequency summary.",
      "Query ranks below the current key before inserting its occurrence."
    ],
    "trace": [
      [
        "[5,2,6,1]",
        "Scan from right; insert 1, then query below 6",
        "6 has one smaller later value"
      ],
      [
        "Continue rank queries",
        "2 sees 1; 5 sees 2 and 1",
        "[2,1,1,0]"
      ]
    ],
    "edges": "Empty, negative values, all equal, duplicate coordinates, sorted/reversed input.",
    "follow": "An AVL order-statistic implementation must update both height and subtree population after every rotation."
  }
];
  const practice=[
  [
    "Balanced Binary Tree",
    "Easy",
    "balanced-binary-tree",
    "Compute height and validity together"
  ],
  [
    "Convert Sorted Array to Binary Search Tree",
    "Easy",
    "convert-sorted-array-to-binary-search-tree",
    "Build around middle keys"
  ],
  [
    "Minimum Distance Between BST Nodes",
    "Easy",
    "minimum-distance-between-bst-nodes",
    "Ordered neighbors, not allocation neighbors"
  ],
  [
    "Balance a Binary Search Tree",
    "Medium",
    "balance-a-binary-search-tree",
    "Offline rebuilding differs from online rotations"
  ],
  [
    "Convert Sorted List to Binary Search Tree",
    "Medium",
    "convert-sorted-list-to-binary-search-tree",
    "Size-driven inorder construction"
  ],
  [
    "Validate Binary Search Tree",
    "Medium",
    "validate-binary-search-tree",
    "Shape balance does not imply key validity"
  ],
  [
    "Delete Node in a BST",
    "Medium",
    "delete-node-in-a-bst",
    "Deletion can change ancestor heights"
  ],
  [
    "Kth Smallest Element in a BST",
    "Medium",
    "kth-smallest-element-in-a-bst",
    "Subtree populations are additional metadata"
  ],
  [
    "Count of Smaller Numbers After Self",
    "Hard",
    "count-of-smaller-numbers-after-self",
    "Maintain rank-frequency summaries"
  ],
  [
    "Recover Binary Search Tree",
    "Hard",
    "recover-binary-search-tree",
    "Repair values separately from tree shape"
  ]
];
  const quiz=[
  {
    "question": "Which balance factors are valid at every AVL node?",
    "options": [
      "Any value if the root looks balanced",
      "-1,0,+1",
      "Only zero"
    ],
    "correct": 1,
    "why": "Every subtree must differ in child heights by at most one."
  },
  {
    "question": "In LR repair, what happens first?",
    "options": [
      "Rotate the left child left",
      "Rotate the root left",
      "Delete the middle key"
    ],
    "correct": 0,
    "why": "Turn the inside shape into an outside shape before rotating the parent right."
  },
  {
    "question": "After rotation, whose height is updated first?",
    "options": [
      "The new root",
      "Neither root",
      "The displaced old root"
    ],
    "correct": 2,
    "why": "The new root height depends on the now-child old root."
  },
  {
    "question": "Can deletion require repairs above the first repaired node?",
    "options": [
      "Yes",
      "No",
      "Only for duplicate insertion"
    ],
    "correct": 0,
    "why": "A height decrease can propagate along multiple ancestors."
  },
  {
    "question": "Does balanced height alone make kth-rank selection logarithmic?",
    "options": [
      "Always",
      "No; maintained subtree populations are needed",
      "Only when IDs are sorted"
    ],
    "correct": 1,
    "why": "Height bounds a search path, but does not tell how many keys lie in each subtree."
  }
];
  const modes={
  "ops": {
    "label": "AVL insert/delete/search/range with cached heights",
    "fields": [
      "nums",
      "commands"
    ]
  }
};
  const samples=[
  {
    "label": "Single LL repair",
    "mode": "ops",
    "values": {
      "nums": "3,2,1",
      "commands": "inorder"
    }
  },
  {
    "label": "Double LR repair",
    "mode": "ops",
    "values": {
      "nums": "3,1,2",
      "commands": "inorder"
    }
  },
  {
    "label": "Deletion ancestors",
    "mode": "ops",
    "values": {
      "nums": "4,2,6,1,3,5,7",
      "commands": "delete 7; delete 6; delete 5; inorder"
    }
  }
];
  const parseCommands=text=>O.parseCommands(text,false),parseNumbers=text=>K.numbers(text,{limit:12});
  window.AVLLesson={codes,record,parseCommands,parseNumbers,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"avl",codes,modes,samples,solutions,practice,quiz,onRender:O.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
