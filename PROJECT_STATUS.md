# Project status

Updated: 2026-12-02. Development rules and lesson requirements are in [AGENTS.md](AGENTS.md); the full syllabus/order is in `topics.js`.

## Current position

**34 of 99 lessons complete; 65 remain. Next curriculum lesson: Tries.**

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

All thirty-four have the teaching contract, five solved problems, ten practice links, quiz, and independent completion control. This delivery follows the user's explicit five-topic request; the normal one-topic “next” rule remains. Home features Heaps & priority queues. The main-branch delivery includes all pending lessons from Stacks through Heaps, supporting helpers, tests, and handoff files.

## Decisions to preserve

- Production stays offline plain HTML/CSS/JS, with no build/runtime dependencies. Scripts are classic deferred IIFEs. Architecture and the full teaching contract remain in `AGENTS.md`; optional checks are documented in `tests/README.md`.
- Lessons from Sets onward use offline `lesson-kit.js` for forms, code following, problems, quizzes, independent `capture` snapshots, and optional `onRender(player, step)`. The new `ordered-kit.js`, loaded after it, owns actual BST/AVL/LLRB, B/B+, and heap models plus a shared diagram. Topic files own complete Python and teaching data; pure APIs are `BSTLesson`, `AVLLesson`, `RedBlackLesson`, `BTreeLesson`, and `HeapLesson`. Earlier helpers/engines, including `animator.js`, are unchanged this batch.
- Ordered labs accept at most twelve initial integers -99..99 and twenty semicolon/newline commands. [] means empty; blank is invalid. Trees are unique-key sets with at most fifteen live keys; heaps retain duplicates with at most sixteen live values. Preflight checks capacity before mutation and associates command errors with that field. Displayed page degrees are 2 or 3; general Python supports larger inputs/degrees. Caller arrays/commands and prior query outputs remain independent.
- Tree commands are insert/delete/contains, inclusive range low high, inorder, size, clear. Duplicate inserts/missing deletes return False. The displayed size materializes values(), so it costs O(n); clear includes reclamation considerations. Heap commands are push/pop/peek/replace/pushpop/size/clear. Empty peek/pop/replace raise caught IndexError, never a numeric sentinel; pushpop on empty returns its argument and retains nothing.
- BST costs follow actual height h, possibly n. Two-child deletion copies the successor key into the receiving node, then removes the successor; stable teaching identity is not immutable key identity. AVL uses null height 0/leaf 1, updates the old root before the new root in rotations, and repairs every affected ancestor after deletion. One insertion may need one single or double rotation; deletion may cascade.
- Red-Black uses a complete left-leaning (2–3 representation) variant: black root at boundaries, no red right links/red-red adjacency, equal black height through conceptual black null leaves. Insertion rotates/flips on unwind; deletion prepares a red root when needed and uses move-left/move-right plus fix-up. Do not mix classic parent-pointer deletion cases or constant-rotation claims into this LLRB implementation; update repair can span O(log n) levels.
- B-tree minimum degree t means nonroot pages hold t-1..2t-1 records, with keys+1 children internally and equal leaf depth. Insertion splits full children before descent; deletion borrows through a parent key or merges before descending, replaces internal records by predecessor/successor when appropriate, and contracts an empty root. Its range implementation deliberately traverses all records before filtering, O(n).
- B+ stores all records in linked leaves (nonroot t..2t-1), and nonroot internals have t..2t children. Separators copy exact right-child minima; equality routes right. Cached subtree minima keep refresh O(t), overflow splits bottom-up, and deletion borrows/merges then refreshes ancestor separators and contracts the root. Range seeks one leaf then follows next, O(t log_t n+r) CPU for this array-page model. Distinguish per-page O(t) CPU work, O(log_t n) search page levels, and actual database I/O/cache/transaction behavior; probe counters count modeled descents, not all comparisons or scan hops.
- Priority heaps are complete binary trees stored in arrays, using strict min/max comparisons. Bottom-up heapify is O(n); updates repair one path, O(log n), separately from amortized Python list growth and occasional O(n) relocation. replace always removes a required root before retaining the incoming item; pushpop can return the incoming item without a change. The backing array is heap-ordered, not fully sorted; numeric ties have no stability guarantee. Stable payload examples use (priority, serial, payload) tuples.
- Local repair snapshots show actual subtrees, which may be transient or not yet reattached by the recursive caller. Only whole-operation boundaries promise every family invariant. B+ split frames can show two real pending sibling roots and their next link. Independently scrollable diagrams draw actual child/leaf links and follow active nodes; IDs/layout are metadata, not physical addresses, and heap IDs are logical array slots. RED/BLACK badges show stored metadata separately from checking/changing/done highlights. The render hook handles undefined steps on invalidation.
- Readiness and home availability stay registry-consistent; completion is independent of versioned quiz keys. Code following remains lesson-local and shared `animator.js` is unchanged. `.github/workflows/static.yml` optionally deploys on main pushes/manual dispatch; deployment has not been verified.

Earlier lesson policies below remain relevant when touching their sources; their complete limits/examples and portable tests live with each lesson.

| Lesson | Policies to preserve |
| --- | --- |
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

- Latest static checks passed: all JavaScript/CJS and Python syntax; all thirty-five HTML pages' nesting, unique IDs, anchors, local dependencies/offline assets; and `git diff --check`.
- `node tests/ordered-five-check.cjs`: **3,260 mutation/query traces**, **2,606,839 JavaScript invariants**, and **517,081 independent Python checks** passed across all seven modes, including both page degrees. Every stable boundary checks strict ordering, AVL height/balance, LLRB root/color/black-height/left-leaning rules, B/B+ occupancy/equal leaf depths, B+ exact cached minima/leaf chains, or heap order. Independent set/multiset answers and exact displayed Python agree on final structure, query outputs, and counted work. Repair coverage includes 1,776 rotations, 576 flips, 794 splits, 116 merges and 70 borrows. General Python B/B+ stress uses sixty keys and degrees 2/3/5; all fifty solved approaches and static examples execute.
- `node tests/ordered-five-browser.cjs`: **425 Chromium checks** passed over local HTTP with external requests blocked. Covers all modes/samples, actual local versus whole diagrams, four AVL cases, stored Red-Black badges, B/B+ separators/next links/pending sibling splits/root contraction, heap underflow and update variants, independent query snapshots, capacity-field errors, validation/invalidation, timers/code following, quiz retry/storage, independent completion, theme/search/navigation, storage failures, all thirty-four players, and 390px/320px layouts. Deep heap active nodes stay within the scrollable panel without page overflow. Light desktop/dark mobile screenshots inspected for all five new lessons.
- `node tests/distribution-tree-browser.cjs`: **440 regression checks passed this delivery** across Counting/Radix/Bucket/Quickselect/Binary trees, including controls, metadata/work, edge cases, storage/navigation, all thirty-four players, and narrow/wide/deep layouts. Previous core evidence is retained below; earlier helpers and algorithm engines were not changed in this batch.
- **Direct `file://` QA remains unverified:** retried for the five new lessons and preceding five lessons; managed Chromium returned `ERR_BLOCKED_BY_ADMINISTRATOR`. HTTP persistence does not establish cross-file localStorage behavior. Repeat in a browser permitting local files; other engines and complete visual QA of every older lesson remain unrun.

Earlier results below are retained evidence, not fresh full-suite runs unless marked above. Portable sources are in `tests/`; prior desktop/mobile screenshots were inspected for the recent linear-structure lessons.

| Lesson | Core traces / Python checks | Browser evidence |
| --- | --- | --- |
| Counting / Radix / Bucket / Quickselect / Binary trees | 10,260 / 106,094; 4,091,700 JS invariants, exact work/partitions/frames, independent numeric/tree-path answers, fifty solved approaches | 440, rerun above |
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

1. On “next”, build the complete **Tries** lesson (`tries.html` / `tries.js`): explicit character/key and empty-string contracts, terminal flags versus prefixes, search/insert/prefix lookup/delete with safe pruning, and time/space costs in key length. Draw actual character edges and distinguish shared prefixes from complete stored words.
2. Then continue **Segment tree**, followed by **Fenwick tree**, in registry order. Complete one topic unless the user explicitly requests another batch.
3. Verify direct local-file behavior in a browser permitting `file://`. Extend portable checks when changing earlier lessons or shared behavior.

Quick smoke tests: BST initial [2,1,3], insert 4 then delete 2 leaves [1,3,4] and receiving node n0 now holds 3. AVL [3,2,1] needs one rotation; [3,1,2] needs two; both finish at root 2, height 2. Red-Black ascending insertions/deletions restore a black root and equal black height. At t=2, inserting 1..4 gives B-tree root record 2, versus B+ routing copy 3 with all four records retained in linked leaves; delete 1..11 from 1..12 to contract to leaf [12]. Heap initial [5,3,8,1,4], commands peek;push 2;pop;replace 6;pushpop 0;size yield [1,None,1,2,0,5] in min mode and [8,None,8,5,6,5] in max mode. Empty peek/pop/replace report errors; empty pushpop 4 returns 4 with size still zero. Edit invalidates, Reset rewinds, quiz reset is independent of completion.
