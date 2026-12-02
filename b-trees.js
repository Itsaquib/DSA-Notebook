(() => {
  'use strict';const K=window.DSALesson,O=window.OrderedKit;
  const codes={
  "btree": [
    "from bisect import bisect_left",
    "",
    "class Page:",
    "    def __init__(self, leaf=True):",
    "        self.leaf, self.keys, self.children = leaf, [], []",
    "",
    "class Tree:",
    "    def __init__(self, degree=2):",
    "        if degree < 2:",
    "            raise ValueError(\"minimum degree must be at least two\")",
    "        self.t, self.root = degree, None",
    "        self.probes = self.splits = self.merges = self.borrows = 0",
    "",
    "    def contains(self, key):",
    "        node = self.root",
    "        while node is not None:",
    "            self.probes += 1",
    "            index = bisect_left(node.keys, key)",
    "            if index < len(node.keys) and node.keys[index] == key:",
    "                return True",
    "            node = None if node.leaf else node.children[index]",
    "        return False",
    "",
    "    def values(self):",
    "        answer = []",
    "        def visit(node):",
    "            if node is None:",
    "                return",
    "            for index, key in enumerate(node.keys):",
    "                if not node.leaf:",
    "                    visit(node.children[index])",
    "                answer.append(key)",
    "            if not node.leaf:",
    "                visit(node.children[-1])",
    "        visit(self.root)",
    "        return answer",
    "",
    "    def range(self, low, high):",
    "        # Simple full traversal baseline; a B-tree can instead prune boundary subtrees.",
    "        return [key for key in self.values() if low <= key <= high]",
    "",
    "    def split(self, parent, index):",
    "        child, t = parent.children[index], self.t",
    "        right = Page(child.leaf)",
    "        middle, right.keys = child.keys[t - 1], child.keys[t:]",
    "        child.keys = child.keys[:t - 1]",
    "        if not child.leaf:",
    "            right.children, child.children = child.children[t:], child.children[:t]",
    "        parent.keys.insert(index, middle)",
    "        parent.children.insert(index + 1, right)",
    "        self.splits += 1  # Promote one record key, splitting a full child.",
    "",
    "    def add(self, key):",
    "        if self.contains(key):",
    "            return False",
    "        if self.root is None:",
    "            self.root = Page()",
    "        if len(self.root.keys) == 2 * self.t - 1:",
    "            parent = Page(False)",
    "            parent.children = [self.root]",
    "            self.split(parent, 0)",
    "            self.root = parent",
    "        self.insert_nonfull(self.root, key)",
    "        return True",
    "",
    "    def insert_nonfull(self, node, key):",
    "        index = bisect_left(node.keys, key)",
    "        if node.leaf:",
    "            node.keys.insert(index, key)  # Insert into a nonfull leaf.",
    "            return",
    "        if len(node.children[index].keys) == 2 * self.t - 1:",
    "            self.split(node, index)",
    "            if key > node.keys[index]:",
    "                index += 1",
    "        self.insert_nonfull(node.children[index], key)",
    "",
    "    def merge(self, parent, index):",
    "        left, right = parent.children[index:index + 2]",
    "        left.keys.append(parent.keys.pop(index))",
    "        left.keys.extend(right.keys)",
    "        if not left.leaf:",
    "            left.children.extend(right.children)",
    "        parent.children.pop(index + 1)",
    "        self.merges += 1  # Merge siblings with their parent separator record.",
    "",
    "    def fill(self, parent, index):",
    "        child = parent.children[index]",
    "        if index > 0 and len(parent.children[index - 1].keys) >= self.t:",
    "            sibling = parent.children[index - 1]",
    "            child.keys.insert(0, parent.keys[index - 1])",
    "            parent.keys[index - 1] = sibling.keys.pop()",
    "            if not child.leaf:",
    "                child.children.insert(0, sibling.children.pop())",
    "            self.borrows += 1  # Borrow through the left parent separator.",
    "        elif index < len(parent.keys) and len(parent.children[index + 1].keys) >= self.t:",
    "            sibling = parent.children[index + 1]",
    "            child.keys.append(parent.keys[index])",
    "            parent.keys[index] = sibling.keys.pop(0)",
    "            if not child.leaf:",
    "                child.children.append(sibling.children.pop(0))",
    "            self.borrows += 1  # Borrow through the right parent separator.",
    "        elif index < len(parent.keys):",
    "            self.merge(parent, index)",
    "        else:",
    "            self.merge(parent, index - 1)",
    "            index -= 1",
    "        return index",
    "",
    "    def erase(self, node, key):",
    "        index = bisect_left(node.keys, key)",
    "        if index < len(node.keys) and node.keys[index] == key:",
    "            if node.leaf:",
    "                node.keys.pop(index)  # Remove a leaf record.",
    "            elif len(node.children[index].keys) >= self.t:",
    "                before = node.children[index]",
    "                while not before.leaf:",
    "                    before = before.children[-1]",
    "                node.keys[index] = before.keys[-1]",
    "                self.erase(node.children[index], node.keys[index])",
    "            elif len(node.children[index + 1].keys) >= self.t:",
    "                after = node.children[index + 1]",
    "                while not after.leaf:",
    "                    after = after.children[0]",
    "                node.keys[index] = after.keys[0]",
    "                self.erase(node.children[index + 1], node.keys[index])",
    "            else:",
    "                self.merge(node, index)",
    "                self.erase(node.children[index], key)",
    "        elif not node.leaf:",
    "            if len(node.children[index].keys) == self.t - 1:",
    "                index = self.fill(node, index)",
    "            self.erase(node.children[index], key)",
    "",
    "    def remove(self, key):",
    "        if not self.contains(key):",
    "            return False",
    "        self.erase(self.root, key)",
    "        if not self.root.keys:",
    "            self.root = None if self.root.leaf else self.root.children[0]",
    "        return True",
    "",
    "def run_tree(initial, commands, degree=2):",
    "    tree, results = Tree(degree), []",
    "    for key in initial:",
    "        tree.add(key)",
    "    for op, *args in commands:",
    "        if op == \"insert\": result = tree.add(args[0])",
    "        elif op == \"delete\": result = tree.remove(args[0])",
    "        elif op == \"contains\": result = tree.contains(args[0])",
    "        elif op == \"range\": result = tree.range(*args)",
    "        elif op == \"inorder\": result = tree.values()",
    "        elif op == \"size\": result = len(tree.values())",
    "        elif op == \"clear\": tree.root, result = None, None",
    "        else: raise ValueError(\"unknown command\")",
    "        results.append(result)",
    "    return tree, results  # Return the actual pages and command outputs."
  ],
  "bplus": [
    "from bisect import bisect_left, bisect_right",
    "",
    "class Page:",
    "    def __init__(self, leaf=True):",
    "        self.leaf, self.keys, self.children = leaf, [], []",
    "        self.next, self.minimum = None, None",
    "",
    "class Tree:",
    "    def __init__(self, degree=2):",
    "        if degree < 2:",
    "            raise ValueError(\"minimum degree must be at least two\")",
    "        self.t, self.root = degree, None",
    "        self.probes = self.splits = self.merges = self.borrows = 0",
    "",
    "    def refresh(self, node):",
    "        if node.leaf:",
    "            node.minimum = node.keys[0] if node.keys else None",
    "        else:",
    "            node.keys = [child.minimum for child in node.children[1:]]",
    "            node.minimum = node.children[0].minimum",
    "",
    "    def find_leaf(self, key):",
    "        node = self.root",
    "        while node is not None:",
    "            self.probes += 1",
    "            if node.leaf:",
    "                return node",
    "            node = node.children[bisect_right(node.keys, key)]",
    "        return None",
    "",
    "    def contains(self, key):",
    "        leaf = self.find_leaf(key)",
    "        return leaf is not None and key in leaf.keys",
    "",
    "    def values(self):",
    "        node, answer = self.root, []",
    "        while node is not None and not node.leaf:",
    "            node = node.children[0]",
    "        while node is not None:",
    "            answer.extend(node.keys)",
    "            node = node.next",
    "        return answer",
    "",
    "    def range(self, low, high):",
    "        node, answer = self.find_leaf(low), []",
    "        while node is not None:",
    "            for key in node.keys:",
    "                if key > high:",
    "                    return answer",
    "                if key >= low:",
    "                    answer.append(key)",
    "            node = node.next  # Follow the range leaf link.",
    "        return answer",
    "",
    "    def insert(self, node, key):",
    "        if node.leaf:",
    "            node.keys.insert(bisect_left(node.keys, key), key)",
    "        else:",
    "            index = bisect_right(node.keys, key)",
    "            right = self.insert(node.children[index], key)",
    "            if right is not None:",
    "                node.children.insert(index + 1, right)",
    "        self.refresh(node)  # Refresh after B+ insertion.",
    "        if (len(node.keys) <= 2 * self.t - 1 if node.leaf",
    "                else len(node.children) <= 2 * self.t):",
    "            return None",
    "        right = Page(node.leaf)",
    "        if node.leaf:",
    "            right.keys, node.keys = node.keys[self.t:], node.keys[:self.t]",
    "            right.next, node.next = node.next, right",
    "        else:",
    "            right.children, node.children = node.children[self.t:], node.children[:self.t]",
    "        self.refresh(node)",
    "        self.refresh(right)",
    "        self.splits += 1  # Copy routing separators; keep records in linked leaves.",
    "        return right",
    "",
    "    def add(self, key):",
    "        if self.contains(key):",
    "            return False",
    "        if self.root is None:",
    "            self.root = Page()",
    "        right = self.insert(self.root, key)",
    "        if right is not None:",
    "            parent = Page(False)",
    "            parent.children = [self.root, right]",
    "            self.refresh(parent)",
    "            self.root = parent",
    "        return True",
    "",
    "    def count(self, node):",
    "        return len(node.keys) if node.leaf else len(node.children)",
    "",
    "    def repair(self, parent, index):",
    "        child = parent.children[index]",
    "        if index > 0 and self.count(parent.children[index - 1]) > self.t:",
    "            left = parent.children[index - 1]",
    "            if child.leaf:",
    "                child.keys.insert(0, left.keys.pop())",
    "            else:",
    "                child.children.insert(0, left.children.pop())",
    "            self.refresh(left)",
    "            self.refresh(child)",
    "            self.borrows += 1  # B+ borrow left, then refresh routing minima.",
    "        elif index + 1 < len(parent.children) and self.count(parent.children[index + 1]) > self.t:",
    "            right = parent.children[index + 1]",
    "            if child.leaf:",
    "                child.keys.append(right.keys.pop(0))",
    "            else:",
    "                child.children.append(right.children.pop(0))",
    "            self.refresh(right)",
    "            self.refresh(child)",
    "            self.borrows += 1  # B+ borrow right, then refresh routing minima.",
    "        else:",
    "            start = index - 1 if index > 0 else index",
    "            left, right = parent.children[start:start + 2]",
    "            if child.leaf:",
    "                left.keys.extend(right.keys)",
    "                left.next = right.next",
    "            else:",
    "                left.children.extend(right.children)",
    "            parent.children.pop(start + 1)",
    "            self.refresh(left)",
    "            self.merges += 1  # Merge records/children without inserting a copied separator record.",
    "        self.refresh(parent)",
    "",
    "    def erase(self, node, key):",
    "        if node.leaf:",
    "            node.keys.remove(key)",
    "        else:",
    "            index = bisect_right(node.keys, key)",
    "            self.erase(node.children[index], key)",
    "            if self.count(node.children[index]) < self.t:",
    "                self.repair(node, index)",
    "        self.refresh(node)  # Refresh after B+ deletion.",
    "",
    "    def remove(self, key):",
    "        if not self.contains(key):",
    "            return False",
    "        self.erase(self.root, key)",
    "        if not self.root.leaf and len(self.root.children) == 1:",
    "            self.root = self.root.children[0]",
    "        if self.root.leaf and not self.root.keys:",
    "            self.root = None",
    "        return True",
    "",
    "def run_tree(initial, commands, degree=2):",
    "    tree, results = Tree(degree), []",
    "    for key in initial:",
    "        tree.add(key)",
    "    for op, *args in commands:",
    "        if op == \"insert\": result = tree.add(args[0])",
    "        elif op == \"delete\": result = tree.remove(args[0])",
    "        elif op == \"contains\": result = tree.contains(args[0])",
    "        elif op == \"range\": result = tree.range(*args)",
    "        elif op == \"inorder\": result = tree.values()",
    "        elif op == \"size\": result = len(tree.values())",
    "        elif op == \"clear\": tree.root, result = None, None",
    "        else: raise ValueError(\"unknown command\")",
    "        results.append(result)",
    "    return tree, results  # Inspect records, routing separators, and leaf links."
  ]
};
  function record(mode,values,commands,degree=2){if(!Object.hasOwn(codes,mode))throw new Error("Choose a valid mode.");return O.record(mode==="ops"?"b-trees":mode,codes[mode],values,commands,degree);}
  // LESSON_DATA
  const solutions=[
  {
    "fn": "binary_find",
    "title": "Binary Search",
    "difficulty": "Easy",
    "slug": "binary-search",
    "problem": "In a sorted nondecreasing integer list, return any index holding target or -1. Duplicates are allowed by this extension; input remains unchanged.",
    "brute": "Scan until the first equal value is found.",
    "bruteCode": "def binary_find(nums, target):\n    # Scan until the first equal value is found.\n    for index, value in enumerate(nums):\n        if value == target:\n            return index\n    return -1",
    "bruteCost": "O(n) worst-case time, O(1) auxiliary space, scalar output.",
    "optimal": "Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.",
    "optimalCode": "def binary_find(nums, target):\n    # Maintain inclusive lo/hi endpoints and discard midpoint with the half that cannot contain the target.\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary state, integer output; sorted random-access input is a precondition, not an uncounted sorting step.",
    "hints": [
      "What can be excluded after comparing the midpoint?",
      "An inclusive interval becomes empty when lo > hi."
    ],
    "trace": [
      [
        "[1,3,5,7,9], target 7",
        "mid 2 gives 5; keep indices 3..4",
        "lo=3"
      ],
      [
        "Next mid 3",
        "Value 7 matches",
        "Return 3"
      ]
    ],
    "edges": "Empty, one value, absent target, endpoints, duplicates; any matching index is valid.",
    "follow": "For first/last occurrence, continue toward a boundary instead of returning immediately."
  },
  {
    "fn": "search_insert",
    "title": "Search Insert Position",
    "difficulty": "Easy",
    "slug": "search-insert-position",
    "problem": "Return the first index whose value is >= target, or n if none exists. Input is sorted nondecreasing; duplicates extend the official contract.",
    "brute": "Scan left to right and return the first qualifying position.",
    "bruteCode": "def search_insert(nums, target):\n    # Scan left to right and return the first qualifying position.\n    for index, value in enumerate(nums):\n        if value >= target:\n            return index\n    return len(nums)",
    "bruteCost": "O(n) time and O(1) auxiliary space; scalar output may equal n.",
    "optimal": "Use a half-open interval and retain midpoint when it might be the first >= target.",
    "optimalCode": "def search_insert(nums, target):\n    # Use a half-open interval and retain midpoint when it might be the first >= target.\n    lo, hi = 0, len(nums)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo",
    "optimalCost": "O(log(n+1)) time, O(1) auxiliary space, integer output. No list insertion is performed by this function.",
    "hints": [
      "Is the answer a value or an insertion boundary?",
      "Keep midpoint when its value is already large enough."
    ],
    "trace": [
      [
        "[1,2,2,5], target 2",
        "Retain qualifying midpoints",
        "Boundary 1"
      ],
      [
        "Target 6",
        "All values are too small",
        "Return n=4"
      ]
    ],
    "edges": "Empty returns 0, target before/after all values, and repeated equal values.",
    "follow": "Actually inserting into a contiguous list afterward can shift O(n) references; finding the position is only the search cost."
  },
  {
    "fn": "search_matrix",
    "title": "Search a 2D Matrix",
    "difficulty": "Medium",
    "slug": "search-a-2d-matrix",
    "problem": "A rectangular matrix has each row sorted, and each new row begins after the prior row’s last value. Return whether target exists; preserve input. Empty matrix returns False.",
    "brute": "Scan every cell, ignoring global row-major ordering.",
    "bruteCode": "def search_matrix(matrix, target):\n    # A direct cell scan does not exploit the storage order.\n    return any(value == target for row in matrix for value in row)",
    "bruteCost": "O(rc) time for r rows and c columns, O(1) auxiliary generator state and Boolean output.",
    "optimal": "Treat the matrix as one virtual sorted array. Convert a virtual midpoint index to row/column with division and remainder, avoiding a flattened copy.",
    "optimalCode": "def search_matrix(matrix, target):\n    # Index arithmetic maps logical order to existing physical row storage.\n    if not matrix or not matrix[0]:\n        return False\n    cols = len(matrix[0])\n    low, high = 0, len(matrix) * cols - 1\n    while low <= high:\n        mid = (low + high) // 2\n        value = matrix[mid // cols][mid % cols]\n        if value == target:\n            return True\n        if value < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return False",
    "optimalCost": "O(log(rc+1)) time, O(1) auxiliary state and Boolean output under the global ordering/rectangular precondition.",
    "hints": [
      "The first key of each row must also follow the previous row’s last key.",
      "A logical ordered sequence does not require a new contiguous copy."
    ],
    "trace": [
      [
        "[[1,3,5],[7,9,11]], target=9",
        "Virtual index 4 maps to row 1, column 1",
        "Value 9"
      ],
      [
        "Binary search narrows the virtual range",
        "No flattened array is allocated",
        "True"
      ]
    ],
    "edges": "Empty, one row/column, absent target, endpoints; merely independently sorted rows are insufficient.",
    "follow": "A B+ tree similarly separates logical ordered records from the physical pages holding them."
  },
  {
    "fn": "merge_intervals",
    "title": "Merge Intervals",
    "difficulty": "Medium",
    "slug": "merge-intervals",
    "problem": "Given closed intervals [start,end] with start<=end, return sorted merged intervals covering their union. Touching endpoints overlap. Preserve the caller intervals.",
    "brute": "Insertion-sort copied intervals by their start, then sweep to extend the latest merged endpoint.",
    "bruteCode": "def merge_intervals(intervals):\n    # Sorting the starts makes overlapping groups contiguous.\n    ordered = [list(pair) for pair in intervals]\n    for i in range(1, len(ordered)):\n        key, j = ordered[i], i\n        while j > 0 and ordered[j - 1][0] > key[0]:\n            ordered[j] = ordered[j - 1]\n            j -= 1\n        ordered[j] = key\n    answer = []\n    for start, end in ordered:\n        if answer and start <= answer[-1][1]:\n            answer[-1][1] = max(answer[-1][1], end)\n        else:\n            answer.append([start, end])\n    return answer",
    "bruteCost": "O(n²) worst-case time, O(n) auxiliary copied pairs and O(n) returned intervals.",
    "optimal": "Use an O(n log n) sort before the same linear sweep. Only the last merged interval can overlap the next interval because starts are nondecreasing.",
    "optimalCode": "def merge_intervals(intervals):\n    # New output pairs avoid aliasing or mutating input intervals.\n    answer = []\n    for start, end in sorted(intervals):\n        if answer and start <= answer[-1][1]:\n            answer[-1][1] = max(answer[-1][1], end)\n        else:\n            answer.append([start, end])\n    return answer",
    "optimalCost": "O(n log n) time, O(n) auxiliary sorting references/workspace and O(n) returned pairs.",
    "hints": [
      "Once starts are sorted, can an earlier completed group overlap the next interval?",
      "Closed intervals [1,2] and [2,3] share a point."
    ],
    "trace": [
      [
        "[[1,3],[2,6],[8,10]]",
        "Start 2 <= current end 3",
        "Extend to [1,6]"
      ],
      [
        "Next start is 8 > 6",
        "Begin a new group",
        "[[1,6],[8,10]]"
      ]
    ],
    "edges": "Empty, nested intervals, repeated endpoints, zero-length closed intervals, unsorted input.",
    "follow": "For half-open intervals, decide whether touching boundaries should merge before changing <=."
  },
  {
    "fn": "smallest_range",
    "title": "Smallest Range Covering Elements from K Lists",
    "difficulty": "Hard",
    "slug": "smallest-range-covering-elements-from-k-lists",
    "problem": "Given k nonempty sorted integer lists, return the smallest closed range containing at least one value from each list. Minimize width, then lower endpoint. Reject no lists or an empty member list.",
    "brute": "Flatten (value,list-id) pairs, sort them, then slide a window until every list is represented. Shrink from the left while coverage remains complete.",
    "bruteCode": "def smallest_range(lists):\n    # Full sorted order makes covered windows consecutive.\n    if not lists or any(not row for row in lists):\n        raise ValueError(\"nonempty sorted lists required\")\n    items = sorted((value, group) for group, row in enumerate(lists) for value in row)\n    counts, covered, left = [0] * len(lists), 0, 0\n    best = (float('inf'), 0, 0)\n    for value, group in items:\n        covered += counts[group] == 0\n        counts[group] += 1\n        while covered == len(lists):\n            low, first_group = items[left]\n            best = min(best, (value - low, low, value))\n            counts[first_group] -= 1\n            covered -= counts[first_group] == 0\n            left += 1\n    return list(best[1:])",
    "bruteCost": "O(T log T) time for T total values, O(T+k) auxiliary sorted pairs/counts, two-number output.",
    "optimal": "Keep one frontier value per list in a min heap and track their maximum. Advance the list supplying the minimum: advancing any other list cannot raise the minimum or improve the current range. Stop when that list is exhausted.",
    "optimalCode": "import heapq\n\ndef smallest_range(lists):\n    # Heap holds exactly one live candidate from every list until exhaustion.\n    if not lists or any(not row for row in lists):\n        raise ValueError(\"nonempty sorted lists required\")\n    heap = [(row[0], group, 0) for group, row in enumerate(lists)]\n    heapq.heapify(heap)\n    high = max(value for value, group, index in heap)\n    best = (high - heap[0][0], heap[0][0], high)\n    while True:\n        low, group, index = heapq.heappop(heap)\n        best = min(best, (high - low, low, high))\n        index += 1\n        if index == len(lists[group]):\n            return list(best[1:])\n        value = lists[group][index]\n        high = max(high, value)\n        heapq.heappush(heap, (value, group, index))",
    "optimalCost": "O(T log(k+1)) time, O(k) auxiliary frontier heap, constant-sized output. This is a preview of multiway merge and heaps.",
    "hints": [
      "A range must retain one representative from every list.",
      "Only advancing the current minimum can improve the lower bound."
    ],
    "trace": [
      [
        "[[4,10,15,24,26],[0,9,12,20],[5,18,22,30]]",
        "Initial frontier covers [0,5]",
        "Advance the smallest frontier"
      ],
      [
        "Later frontier contains 20,22,24",
        "Width 4 beats prior candidates",
        "[20,24]"
      ]
    ],
    "edges": "One list, duplicate values, equal-width ties, negative endpoints; reject missing lists before reading row[0].",
    "follow": "If lists arrive as sorted streams, the heap frontier avoids loading the complete flattened input."
  }
];
  const practice=[
  [
    "Binary Search",
    "Easy",
    "binary-search",
    "Search ordered keys within a page"
  ],
  [
    "Search Insert Position",
    "Easy",
    "search-insert-position",
    "Choose the correct separator gap"
  ],
  [
    "Range Sum of BST",
    "Easy",
    "range-sum-of-bst",
    "Bounds prune ordered subtrees"
  ],
  [
    "Search a 2D Matrix",
    "Medium",
    "search-a-2d-matrix",
    "Logical order over separate storage blocks"
  ],
  [
    "Merge Intervals",
    "Medium",
    "merge-intervals",
    "Ordered records expose contiguous overlap groups"
  ],
  [
    "Search a 2D Matrix II",
    "Medium",
    "search-a-2d-matrix-ii",
    "Weaker storage order needs another search proof"
  ],
  [
    "My Calendar I",
    "Medium",
    "my-calendar-i",
    "Ordered interval neighbors"
  ],
  [
    "Kth Smallest Element in a Sorted Matrix",
    "Medium",
    "kth-smallest-element-in-a-sorted-matrix",
    "Merge sorted row frontiers"
  ],
  [
    "Smallest Range Covering Elements from K Lists",
    "Hard",
    "smallest-range-covering-elements-from-k-lists",
    "Maintain one frontier from each stream"
  ],
  [
    "Merge k Sorted Lists",
    "Hard",
    "merge-k-sorted-lists",
    "Merge ordered storage streams"
  ]
];
  const quiz=[
  {
    "question": "In this B+ tree, where are record keys stored?",
    "options": [
      "Only in internal pages",
      "In leaves; internal separators are routing copies",
      "Only in the root"
    ],
    "correct": 1,
    "why": "Copied separator keys must not be counted again as records."
  },
  {
    "question": "What is the B-tree nonroot key bound for minimum degree t?",
    "options": [
      "t-1 through 2t-1",
      "Exactly t",
      "Zero through n"
    ],
    "correct": 0,
    "why": "Occupancy guarantees the page-height bound."
  },
  {
    "question": "When a B+ right-child minimum changes, what may need repair?",
    "options": [
      "Only unrelated leaves",
      "No metadata ever changes",
      "Ancestor routing separators"
    ],
    "correct": 2,
    "why": "Separators copy minima and must remain consistent with the child subtrees."
  },
  {
    "question": "What supports a B+ range after locating the first relevant leaf?",
    "options": [
      "Allocation order",
      "The next-leaf chain",
      "A fresh full comparison sort"
    ],
    "correct": 1,
    "why": "Adjacent leaves already contain the next records in global key order."
  },
  {
    "question": "Does fewer page levels imply all CPU operations inside pages are free?",
    "options": [
      "No",
      "Yes",
      "Only for degree three"
    ],
    "correct": 0,
    "why": "Searching, shifting and refreshing page entries still have explicit CPU costs."
  }
];
  const modes={
  "btree": {
    "label": "B-tree · records in internal and leaf pages",
    "fields": [
      "nums",
      "commands",
      "degree"
    ]
  },
  "bplus": {
    "label": "B+ tree · leaf records and copied routing minima",
    "fields": [
      "nums",
      "commands",
      "degree"
    ]
  }
};
  const samples=[
  {
    "label": "B-tree splits and merges",
    "mode": "btree",
    "values": {
      "nums": "1,2,3,4,5,6,7,8,9",
      "commands": "delete 1; delete 2; delete 3; delete 4; inorder",
      "degree": "2"
    }
  },
  {
    "label": "B+ leaf range scan",
    "mode": "bplus",
    "values": {
      "nums": "10,20,5,6,12,30,7,17",
      "commands": "insert 15; range 6 20; delete 6; inorder",
      "degree": "2"
    }
  },
  {
    "label": "Larger page degree",
    "mode": "bplus",
    "values": {
      "nums": "1,2,3,4,5,6,7,8,9,10,11,12",
      "commands": "delete 2; delete 3; range 4 10",
      "degree": "3"
    }
  }
];
  const parseCommands=text=>O.parseCommands(text,false),parseNumbers=text=>K.numbers(text,{limit:12});
  window.BTreeLesson={codes,record,parseCommands,parseNumbers,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"b-trees",codes,modes,samples,solutions,practice,quiz,onRender:O.render,build(mode,values,read){return record(mode,read("nums",parseNumbers),read("commands",parseCommands),read("degree",text=>K.integer(text,2,3)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
