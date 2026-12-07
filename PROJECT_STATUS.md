# Project status

Updated: 2026-12-07. Development rules and lesson requirements are in [AGENTS.md](AGENTS.md); the full syllabus/order is in `topics.js`.

## Current position

**45 of 99 lessons complete; 54 remain. Next curriculum lesson: Floyd-Warshall.**

| Completed lesson | Implemented content |
| --- | --- |
| `arrays.html` / `arrays.js` | Indexed operations, search, shifts; fixed-array/Python-list memory distinction |
| `big-o.html` / `big-o.js` | Six operation-count demos, growth comparison, space reasoning |
| `amortized-analysis.html` / `amortized-analysis.js` | Doubling array, counter, two-stack queue; ledger; aggregate/accounting/potential proofs |
| `recursion.html` / `recursion.js` | Factorial, sum, Fibonacci; frames, termination, unwinding, time versus depth |
| `problem-solving.html` / `problem-solving.js` | Pair search and maximum subarray; contracts, invariants, independent oracles |
| `dynamic-arrays.html` / `dynamic-arrays.js` | Capacity, growth, shifts, reference clearing, quarter-full shrinking |
| `strings.html` / `strings.js` | Index, slice, replacement, palindrome, naive search; Unicode, immutability, copy/join costs |
| `linked-lists.html` / `linked-lists.js` | Singly/doubly/circular object links; endpoints, edits, search, traversal, reversal, bounded rings |
| `stacks.html` / `stacks.js` | LIFO commands with Python-list/linked representations, bracket matching, exact postfix evaluation, underflow recovery |
| `queues.html` / `queues.js` | FIFO commands with list/deque/linked representations, front-shift costs, recent-request windows, rotating service turns |
| `circular-queue.html` / `circular-queue.js` | Fixed-array FIFO, head/count invariants, full/empty checks, index wraparound, explicit recent-sample eviction |
| `deque.html` / `deque.js` | Four endpoint operations with standard-library and bounded ring representations, backward wraparound, numeric palindrome comparison |
| `hash-tables.html` / `hash-tables.js` | Chaining and linear probing, equality/update rules, bounded probes, tombstones, load factors, explicit rehashing with retained old storage |
| `maps.html` / `maps.js` | Native dict APIs, absence versus None/zero, defaults, insertion order, independent result lists, first-seen frequency counting |
| `sets.html` / `sets.js` | Unique membership, native set APIs and algebra, mutation versus returned results, first-seen deduplication, unspecified iteration order |
| `linear-search.html` / `linear-search.js` | First, last, all-match, and first-threshold searches; exact comparison work on unsorted input |
| `binary-search.html` / `binary-search.js` | Inclusive exact search, half-open lower/upper bounds, duplicate boundaries, sorted-input validation |
| `binary-search-answer.html` / `binary-search-answer.js` | Last-true integer square root, first-feasible work speed, monotone predicates, candidate probes versus predicate work |
| `bubble-sort.html` / `bubble-sort.js` | Shrinking suffix, early exit versus fixed passes, stable equal-value identities, swaps versus inversions |
| `selection-sort.html` / `selection-sort.js` | Whole-suffix minimum selection, final prefix, few exchanges, unstable swaps versus stable block shifting |
| `insertion-sort.html` / `insertion-sort.js` | Sorted prefix, saved key, linear versus binary upper-bound placement, stable shifts, comparison/movement distinction |
| `merge-sort.html` / `merge-sort.js` | Stable run-front merging, reusable scratch buffer, half-open ranges, top-down versus bottom-up scheduling |
| `quick-sort.html` / `quick-sort.js` | Lomuto versus three-way partitioning, saved pivot value, equal blocks, deterministic bad cases, recursion/pivot assumptions |
| `heap-sort.html` / `heap-sort.js` | Array max heap, bottom-up versus insertion construction, iterative repairs, active size and finished suffix |
| `counting-sort.html` / `counting-sort.js` | Stable records versus rebuilt keys, signed offsets, range costs, cumulative ends and reverse placement |
| `radix-sort.html` / `radix-sort.js` | Stable decimal/binary LSD passes, signed minimum translation, base/place work and record identities |
| `bucket-sort.html` / `bucket-sort.js` | Ordered integer ranges, stable insertion versus ordinary selection within buckets, occupancy/distribution costs |
| `quickselect.html` / `quickselect.js` | Kth occurrence, Lomuto/three-way partitions, iterative one-side narrowing, partial order and pivot assumptions |
| `binary-trees.html` / `binary-trees.js` | Real child links, compact level-order validation, preorder/inorder/postorder DFS and FIFO level order, linked diagram with active-node following |
| `bst.html` / `bst.js` | Strict ordered-set search/insert/delete, successor replacement, inorder/ranges, skew versus balance |
| `avl.html` / `avl.js` | Cached heights, single/double rotations, insertion and cascading deletion repairs |
| `red-black.html` / `red-black.js` | Complete left-leaning Red-Black insert/delete, rotations/color flips, black-height and root rules |
| `b-trees.html` / `b-trees.js` | B-tree records versus B+ routing copies, splits/borrows/merges, root contraction, linked-leaf range scans |
| `heaps.html` / `heaps.js` | Min/max array priority heaps, bottom-up heapify, push/pop/peek, replace versus pushpop, stable payload tie-breakers |
| `tries.html` / `tries.js` | Character links, terminal versus prefix, empty word and safe suffix pruning |
| `segment-tree.html` / `segment-tree.js` | Padded sum/min aggregates, point assignment and half-open queries |
| `fenwick-tree.html` / `fenwick-tree.js` | One-based lowbit blocks, linear build, delta/assignment edits and prefix differences |
| `graph-representations.html` / `graph-representations.js` | Directed/undirected lists/matrices, simple-edge edits, loops, isolated vertices and snapshot outputs |
| `bfs.html` / `bfs.js` | FIFO discovery, minimum edge distances, parents, reachable traversal and target reconstruction |
| `dfs.html` / `dfs.js` | Recursive/resumable traversal, full forest or source scope, parents and entry/exit timestamps |
| `cycle-detection.html` / `cycle-detection.js` | Active versus finished states, undirected parent skip, closed cycle witnesses across components |
| `topological-sort.html` / `topological-sort.js` | Kahn ready queue versus reverse DFS finish, cycle rejection and residual semantics |
| `bipartite.html` / `bipartite.js` | FIFO/LIFO two-label constraints, full partitions or closed odd-cycle certificates |
| `dijkstra.html` / `dijkstra.js` | Heap/scan minimum selection, strict weighted relaxation, stale entries, zero weights and shortest parents |
| `bellman-ford.html` / `bellman-ford.js` | Signed in-place/frozen-row passes, early exit, reachable negative-cycle detection, forward unbounded propagation and finite parents/paths |

All forty-five have the teaching contract, five solved problems, ten practice links, quiz, and independent completion control. The latest one-topic delivery adds Bellman-Ford; home features it and the registry marks it ready. Existing graph/player/lesson helpers were unchanged. Changes are local; deployment was not requested or checked.

## Decisions to preserve

- Bellman-Ford exports `BellmanFordLesson`; its separate directed signed validator accepts eight vertices/sixteen edge requests with integer weights -20..20, while Dijkstra still rejects negatives. Duplicate pairs retain their minimum in first-neighbor order. General displayed Python validates integer triples without the display caps. In-place passes reuse fresh estimates; frozen mode copies two V-slot rows per pass and reads only the old distance row. Detection freezes the post-bound estimates, seeds strict reachable improvements, then marks their outgoing descendants. Seeds need not be cycle members. Results distinguish `None` (unreachable), a finite number, and `"unbounded"` (shown as −∞); affected parents are cleared and only finite targets get paths. Current counters exclude normalization and snapshots; frozen-row copying is included. Both modes stop only after a full unchanged main pass.
- Production remains offline root HTML/CSS/classic deferred JS without installs, build, runtime fetch or remote assets. New pages load topics, animator, lesson-kit, structure-view, graph-kit, then their topic script. `graph-kit.js` supplies graph normalization, independent frames and witness helpers; topic files choose actions. New pure APIs: `DFSLesson`, `CycleLesson`, `TopologicalLesson`, `BipartiteLesson`, `DijkstraLesson`.
- The fourteen earlier graph modes share an eight-vertex/sixteen-edge-request cap. Vertices are0..n-1, loops allowed, and simple unweighted duplicates collapse while preserving neighbor input order. Weighted repeated pairs retain their minimum, mirrored for undirected inputs. Dijkstra display weights are integers0..20; native Python has separate valid-finite-nonnegative contracts and rejects negatives. Caller input and recorded snapshots are independent. Traversal counters exclude normalization; list-based duplicate checks can add construction work.
- DFS compares recursive calls with resumable [vertex,next-neighbor] frames in both directions. UI start=-1 maps to a full ascending-root forest; a concrete start visits only its reachable component. Entry/preorder and exit/postorder are distinct; parent intervals nest. Peak counts active real vertex frames, unlike the earlier binary-tree null-base convention. Recursive Python can hit interpreter depth; explicit frames handle long chains. Parent paths need not be shortest. The diagram shows all input graph edges; parent lanes define the traversal forest.
- Cycle search uses unseen/active/finished state and every component. A directed active-ancestor edge closes a real witness; a finished edge alone does not. Undirected simple graphs skip the tree-parent vertex edge, but directed parent edges must not be skipped. Parallel-edge multigraphs need edge identities. Witnesses repeat their start at the end; self-loop gives[u,u]. Early success intentionally leaves some vertices active/unseen.
- Topological Kahn uses FIFO remaining-indegree0 readiness; DFS rejects active back edges before reversing finish order. Empty DAG order=[]; cyclic order=None. Kahn emits a partial ready prefix on failure, and its positive-indegree residual can include descendants of cycles, not only cycle members. DFS emitted values are postorder until accepted. Initial ready IDs are ascending, but neither mode promises lexical minimality or a unique order.
- Bipartite labels0/1 are metadata separate from checking/changing/done highlights. FIFO and LIFO worklists mark before insertion and check every component. Conflict parents meet at a common ancestor to reconstruct a closed odd cycle; self-loop is impossible. Return complete groups only on success, groups=None on early failure. Swapping labels in a component preserves validity; even cycles are permitted.
- Dijkstra offers lazy binary heap and linear scan, both directed/undirected. Strict relaxation updates distance/parent; heap keys are(distance,vertex). A live selected minimum settles once; stale keys skip before scanning. Zero weights are valid, negative weights break the proof. Traverse all reachable vertices before optional path reconstruction; unreachable=None, source distance0. UI source=-1 only for empty graph, target=-1 disables path. Heap pushes/pops/stale/peak and scan candidate selections are semantic counters, not hidden heap comparisons. Lazy heap may use O(E) entries; time O(V+E log(E+2)) upper bound, versus scan O(V²+E). Scan still uses adjacency storage, not a matrix.
- `structure-view.js` now optionally curves opposing directed edges and offsets weighted/self-loop labels; existing option-free render paths retain prior behavior. Normalized weighted edge tables disambiguate weights. Diagrams pan/follow active vertices; labels/IDs/layout are teaching metadata rather than memory addresses. Existing algorithms, lesson-kit and animator are unchanged. Completion remains independent of quiz storage; deployment remains unverified.

Earlier lesson policies below remain relevant when touching their sources; their complete limits/examples and portable tests live with each lesson.

| Lesson | Policies to preserve |
| --- | --- |
| Tries | Lowercase dictionary edges, terminal flag distinct from prefix path; root stores empty prefix/optional empty word. Delete flag first, prune only unused nonterminal suffixes. Expected O(L) commands; inspection/text copies separate. Caps: eight initial words, length0..6, sixteen commands, 36 live prefix nodes; capacity errors identify words versus commands. |
| Segment tree | Pad to a power of two with sum0/min∞ identity; slot0 unused, leaves start at size. Bounds use real n and half-open ranges; empty sum0/minNone. Point assignment repairs ancestors. Combines include build/repair/query; writes exclude identity allocation. <=12 initial integers and16 commands. |
| Fenwick | bit[i] covers external [i-lowbit(i),i); bit0 unused. Query subtracts lowbit, updates add it, set derives delta from retained values. Linear build forwards each block once. Signed sums work, arbitrary min is not subtractable, monotone rank search needs extra assumptions. Read/write counters exclude unrelated bookkeeping; accumulated values can exceed initial range. |
| Graph representations | Explicit vertex inventory includes isolated vertices; simple unweighted edges suppress duplicates, allow loops, mirror only undirected non-loops. count means unique adjacent vertices, not graph-theoretic degree. Lists preserve insertion order, matrices enumerate ascending IDs with FROM rows/TO columns. Neighbor answers are copies; probes/entry writes exclude shifts/mirror searches/allocation. |
| BFS | Mark distance/parent before enqueue, Python deque/JS head index, input-order neighbors; traverse full source-reachable component. Unreachable=None, source distance0, source-to-itself path[source], optional target=-1. Empty UI source=target=-1. Traversal O(V+E) excludes duplicate-checked construction. |
| Ordered lab limits | Twelve initial -99..99 integers, twenty commands; fifteen distinct tree keys or sixteen heap values. Display B/B+ t2/3 is separate from general Python. Initial arrays and earlier query snapshots stay independent. |
| BST / AVL | Strict sets ignore duplicate insertion/missing deletion, inclusive ranges; size materializes values(), O(n). BST successor copying changes a key without changing the receiving teaching ID. AVL null height0/leaf1; update old root before new root, repair every affected deletion ancestor. |
| Red-Black | Complete left-leaning 2–3 variant: black root, no right-red/red-red, equal black height at boundaries. Top-down delete red-root preparation/move-left/right; do not mix parent-pointer cases or classic constant-rotation claims into this variant. |
| B/B+ | B nonroot records t-1..2t-1, internal children keys+1; split/fill before descent and contract root. B+ records in linked leaves t..2t-1, nonroot internal children t..2t, cached subtree minima and exact right-child-minimum separators, bottom-up repairs. B range scans all records; B+ seeks then scans. CPU/page levels differ from real disk latency. |
| Ordered views / heaps | Local repairs may be transient/unattached; only whole boundaries promise all invariants. B+ may show two actual pending split siblings; RED/BLACK metadata differs from highlights. Heapify O(n), one-path repair O(log n) separate from list allocation amortization; replace needs a root, empty pushpop returns its input without retaining it. Underflow is an error, arrays are not sorted, stable payloads need serial ties. |
| Counting sort | At most sixteen input values, R<=32. Translate signed keys by minimum and allocate every range slot. Stable prefix ends plus reverse placement retain record identities; rebuilding drops them. O(n+R) includes initialization; distinguish counts, output, copied input and snapshots. |
| Radix sort | Stable base-10/base-2 LSD on value-minimum keys retains identities; equal/empty needs zero passes. O(n+d(n+B)); arbitrary-precision arithmetic is not generally constant. Per pass: 2n digit extractions, n tallies/placements, B-1 prefixes. Python nums=answer aliases rather than copies. |
| Bucket sort | B in 1..8, floor((value-low)*B/span). Stable distribution/local insertion versus unstable selection; O(n+B+sum(s_i²)), expected O(n+B+n²/B) only with independent uniform bucket probabilities. Linear needs B scaling with n; negative floor division matters. |
| Quickselect | Nonempty, k in 1..n, duplicates count as occurrences. Keep only target-containing side; leftover array need not be sorted. Deterministic last-pivot modes have quadratic worst case; randomized model supplies expected linear time. Self-swaps count two writes; iterative local state excludes copied input. |
| Binary trees | Real child references and stable IDs; compact queue-based level order consumes tokens only for queued parents, accepts trailing nulls, rejects orphans. <=15 nodes/31 tokens; []/[null] empty. DFS peak includes null bases h+1, BFS pending can mix levels and differ from width. Traversal preserves links; no BST ordering implied. |
| Selection sort | Exact n(n-1)/2 comparisons, <=n-1 ordinary exchanges; self-exchanges skipped. Long swaps are unstable. Stable mode takes the first minimum and shifts a block, potentially quadratic writes. |
| Insertion sort | Hold the key while shifts temporarily duplicate values. Stop at predecessor <= key or use upper bound to insert after equals. Stable; writes=inversions+max(n-1,0). Binary placement reduces comparisons, not worst-case shifting. |
| Merge sort | Half-open sorted runs, choose left on ties, one reusable buffer, separate scratch/copy-back writes. These always-merge modes take Theta(n log n); top-down peak counts sort calls including bases, bottom-up doubles widths iteratively. Sorted runs are not final positions. |
| Quicksort | Deterministic last pivot, strict Lomuto region or three-way equal block; saved pivot value survives its original cell moving. Skip unknown swapped-in values only after checking them. Both unstable, quadratic worst case/linear recursion; randomized model supplies expected O(n log n). Self-swaps count two writes. |
| Heap sort | Array max heap, larger-child sift, active size excludes extracted suffix. Bottom-up construction O(n); repeated insertion O(n log n) worst. Whole sort O(n log n) worst, O(1) iterative state beyond output; unstable. All-equal early-stop sifts can give linear work. |
| Sets | Unspecified native order; sorted display copies add O(r log r) time and O(r) output. Starts <=8 values per operand, commands <=20, A <=16 live values. remove errors are caught; discard is a no-op. Algebra queries preserve A, update variants mutate A, B stays unchanged. Native pop has property-based output; dedup output preserves first appearance separately from its seen set. |
| Linear search | First/last index or -1, all index list, threshold first position >= target; no sorted-input requirement. Green means search work done, not necessarily a matching value. A first-at-zero trace can finish in one tick; timer QA uses all matches. |
| Binary search | Reject unsorted input; O(n) validation is separate from logarithmic search. Inclusive exact returns any duplicate match; half-open lower/upper return boundaries in 0..n. Probes differ from value comparisons; exact may use two per probe. |
| Binary answer | Monotone predicates; integer root 0..10000 is last-true with upward midpoint. Speed uses <=8 positive piles 1..99 and hours 1..1000; empty returns 0, hours<pile count returns None with no fake bounds. Count each pile check separately from candidate probes. Shipping/split assumptions and setup costs remain explicit. |
| Bubble sort | Strict adjacent swaps preserve stability and total swaps equal inversions. Optimized exit requires a whole no-swap pass; plain makes n(n-1)/2 comparisons. Input is copied. Average quadratic claim assumes uniform distinct permutations; Reverse Pairs is a different threshold problem. |
| Maps | Python 3.7+ ordered dict semantics for bounded string keys and integer/None values, abstract Map rather than physical slots. Updates keep position; reinsertion moves last; popitem is last-in. get defaults never insert; setdefault inserts only if absent, preserving None/zero. Strict missing errors are caught. Snapshot lists are independent, native views live, copies shallow. Frequency preserves first-seen order with one get/assignment per token; semantic counters never pretend to count hidden probes. Retained capacity may reflect historical peak. Tuple/hashability and 1/True examples execute separately; hard word-window costs include variable word length. |
| Hash tables | Integer teaching h(key)=key, not Python hash/dict internals; chaining uses list buckets, and probing is bounded to one lap with a distinct DELETED marker. Search past the first marker before reuse, allow existing-key updates when full, and preserve state on failed shrink. Rehash is explicit; old/new tables coexist and markers are dropped. Expected costs need distribution/load assumptions; live load differs from used occupancy. The solved HashMap doubles above 3/4 load with direct redistribution, never shrinking, so capacity may reflect historical peak. |
| Deque | Four endpoints, standard wrapper without maxlen (full helper always False), bounded head/count ring rejects full insertion, clears removals, normalizes backward indices. Native maxlen appends evict oppositely; extendleft reverses iteration order. Numeric palindrome compares exact integers and copies input before checking. Standard live display cap is separate from algorithm overflow. |
| Circular queue | All C fixed slots usable with head/count; next=(head+count)%C, back=(head+count-1)%C. Clear removals, preserve empty head if nonzero, reject full insertion before mutation. Recent-sample eviction is an explicit application choice; scheduling circles are not circular memory. Capacity-one wraps count. |
| Queues | Same FIFO API for explicit list shifts, abstract deque endpoints, and real linked references. Underflow raises/catches IndexError, not a data sentinel; clear both linked endpoints after last removal. Recent timestamps strictly increase and include the left boundary; peak includes arrival before expiration. Zero-work jobs finish at time zero; scheduling cost O(n+total work). |
| Stacks | LIFO list-right/linked-head contract; underflow recovery. Brackets allow only ()[]{}; postfix uses JS BigInt and exported decimal text, Python int, and division truncated toward zero. Invalid structure/zero division clears the recording. Min Stack list updates are amortized; histogram ordering is an additional pattern. |
| Linked Lists | Stable teaching IDs are not addresses; next/prev defines order, cards stay in allocation order. Rings traverse exactly size nodes. Detached-node inventory is visualization overhead, separate from live algorithm storage; counters distinguish link writes, traversal advances, allocations, and size. |
| Strings | Code points, not UTF-16 units/graphemes; no implicit normalization/trimming. Blank slice bounds/step mean None, including omitted versus explicit -1 for reverse slices. Empty pattern returns 0; no match -1. Working-copy counts exclude joined output. |
| Dynamic Arrays | Empty capacity 1, double when full, halve at <= quarter full after removal; minimum 1. Indexes use size; clear references; separate copies/shifts/writes, initialization, and old+new peak slots. This is a teaching policy, not CPython's allocator. |
| Problem Solving / Recursion | Pair search accepts any distinct-index answer or None; check before storing. Maximum subarray is nonempty or None on empty. Recursion caps n/length at 10, counts displayed wrappers and peak live frames, and excludes interpreter callers. |
| Amortized Analysis | Doubling-array charge 3/append, potential 2*size-capacity+1. Fixed-width counter counts flips. Two-stack queue transfers only when outgoing is empty; charge 3/push and 1/pop, with removal log counted as output. |

## Validation and known gaps

- Latest Bellman-Ford checks: **968 traces / 1,085,274 JavaScript invariants / 3,453 Python checks** passed (`tests/bellman-ford-check.cjs`, `tests/bellman-ford-python.py`). Independent all-pairs signed answers check finite/unreachable/unbounded classes, parent routes and negative descendants; exact Python results/counters/lines, all ten solved approaches and static usage also pass. Frozen rows match bounded-edge DP at every boundary. The separate Dijkstra contract is retained.
- **88 controller/SVG-DOM checks passed** (`node tests/bellman-ford-dom.cjs`), using the portable `tests/dom-harness.cjs`. These exercise actual renderer/handlers, controls, samples, invalidation, signed loops, safe/affected targets, quizzes, saved-state logic, navigation and Dijkstra compatibility. Geometry is synthetic and storage is an in-memory mock: this is not a real browser/layout/file-origin test.
- All46 HTML pages passed nesting, IDs, anchors and local/offline dependency checks; CSS brace/offline checks passed. Changed/new JavaScript and Python syntax checks are part of the finishing verification.
- Real-browser QA for Bellman-Ford is **unrun**: Playwright is unavailable in this Windows environment. Earlier Chromium evidence below was not rerun for this delivery. Node-to-Python spawning is sandbox-blocked; an outside-sandbox retry was declined. The same checks passed entirely inside the sandbox using `node tests/bellman-ford-check.cjs --export | <python> tests/bellman-ford-python.py`; README documents interpreter selection and this fallback.

Earlier graph-batch evidence (historical, not a fresh run):

- `node tests/graph-five-check.cjs`: **4,150 graph traces**, **692,699 JavaScript invariants**, **14,877 independent Python checks** passed across fourteen modes. Exact displayed Python matches results/work, and tracing proves every highlighted line actually ran. Independent reachability/connectivity, assignments and all-pairs weighted distances check DFS intervals/orders, valid cycle/odd witnesses, complete topological orders/partitions, shortest parent paths, heap order and stale accounting. Explicit models handle1,500-vertex chains. All fifty solved approaches/static usage examples execute, including identity-sensitive clones/lists, ticket/permutation oracles, grouped contiguity and independent grid routes.
- `node tests/graph-five-browser.cjs`: **516 Chromium checks** passed over local HTTP with external requests blocked. Covers modes/samples, validation/invalidation, controls/timers/code following, source/forest scope, active/finished cycle distinctions, parent skips/loops, Kahn residuals/witnesses, complete/failed partitions, weighted relaxation/stale entries/zero/minimum duplicates/curves, empty graphs, quizzes/storage/completion/theme/search/navigation, all44 players and390px/320px layouts. Active nodes remain within their own viewport. Light desktop/dark mobile diagrams reviewed for all five lessons.
- `node tests/prefix-graph-browser.cjs`: **461 regression checks passed this delivery** across Tries/Segment/Fenwick/Graph representations/BFS, including all44 players and shared renderer behavior. Earlier core evidence is below.
- **Direct file:// QA remains unverified:** retried for the new five and preceding five; managed Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR. HTTP persistence does not establish cross-file localStorage behavior. Repeat in a browser permitting local files; other browser engines and complete visual QA of all older lessons remain unrun.

Earlier evidence is retained below; it is not a fresh full-suite run unless marked. Portable commands/sources are in `tests/`.

| Lesson | Core traces / Python checks | Browser evidence |
| --- | --- | --- |
| Tries / Segment / Fenwick / Graph representations / BFS | 2,184 / 10,689; 1,023,422 JS invariants, exact model/line/work and fifty solved approaches | 461, rerun this delivery |
| BST / AVL / Red-Black / B/B+ / Heaps | 3,260 / 517,081; 2,606,839 JS invariants, exact structure/repair work and fifty solved approaches | 440 (previous batch) |
| Counting / Radix / Bucket / Quickselect / Binary trees | 10,260 / 106,094; 4,091,700 JS invariants, exact work/partitions/frames, independent numeric/tree-path answers, fifty solved approaches | 440 (previous batch) |
| Selection / Insertion / Merge / Quick / Heap | 11,960 / 112,972; work, stable identities, ranks, merges, linked reuse and scheduling answers | 548 (previous batch) |
| Sets / searching / Bubble | 16,963 / 137,234; APIs, bisect/root/speed answers and solved patterns | 321 (previous batch) |
| Maps | 3,155 / 202,830; associations, order/defaults/None, snapshots, prefix/group/window answers | 138 (previous batch) |
| Hash tables | 1,002 / 73,862; collision paths, rebuild work, automatic growth, grouping/window answers | 137 |
| Deque | 5,056 / 180,184; independent endpoints, palindrome, mean/reveal/window answers | 135 |
| Circular queue | 2,092 / 76,125; exhaustive small-state minimum-flip oracle | 114 |
| Queues | 926 / 19,101; independent window, service, grid, senate and maximum-window answers | 106 |
| Stacks | 2,273 / 30,638; bracket grammar, exact postfix expression tree, exhaustive small histograms | 98 |
| Linked Lists | 389 / 12,391 | 88 |
| Strings | 1,286 plus 750 slice cases / 6,722 | 72 |
| Dynamic Arrays | 266 / 41,646 | 60 |
| Problem Solving | 492 / 11,141 | 55 |
| Recursion | 132 / 2,770 | 40 |
| Amortized Analysis | 613 / 26,856 | 149 historical DOM checks; pre-cloud Windows harness unavailable |

The earlier Pause/Finished label defect is resolved. GitHub Pages deployment has not been verified; local-file support remains the production requirement.

## Resume checklist

1. On “next”, build **Floyd-Warshall** (`floyd-warshall.html` / `floyd-warshall.js`): all-pairs signed routes, zero diagonals/negative self-loops, minimum repeated edges, guarded intermediate-vertex relaxation, O(V³) work and O(V²) matrices. Distinguish the allowed-intermediate set from a hop budget. Classify each unbounded pair only when it can reach and leave a negative diagonal; reconstruct only finite routes.
2. Then continue **0-1 BFS**, **A* search**, **Union-Find** in registry order. Complete one topic unless the user explicitly requests another batch.
3. Verify local-file storage behavior in a browser permitting file://; extend portable checks for changed earlier/shared behavior.

Quick smoke tests: Bellman-Ford default gives distance[0,4,1,3,4,None], path[0,1,2,3,4], in-place passes2/main scans12/improvements6; frozen mode uses passes5/scans30/copied slots60. Reachable-cycle sample marks1,2,3 unbounded but leaves target4 finite at7 with path[0,4]; target3 has no finite path. A disconnected negative component stays unreachable. One negative source self-loop is unbounded even with zero main passes. Dijkstra default still gives[0,3,2,5,5,None]. Edits invalidate, Reset rewinds, and quiz reset is independent of completion.
