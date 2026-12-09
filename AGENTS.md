# Development guide

This file holds lasting project rules; [PROJECT_STATUS.md](PROJECT_STATUS.md) holds changing progress and handoff notes.

## Session continuity

- At the beginning of every new session, local or cloud, read `PROJECT_STATUS.md` before planning or changing the project.
- After completing each development task, update `PROJECT_STATUS.md` with completed work, important decisions, pending tasks, known issues, and relevant verification results.
- Keep context concise, accurate, and current. Replace stale statements rather than accumulating a session log; avoid repeating this guide or the full syllabus.
- Maintain both handoff files in the repository for continuity across local and cloud Codex sessions. Prefer repository-relative paths and identify platform-specific limitations; do not assume previous chat history, temporary files, or tools are available.

## Purpose and delivery

- Build **DSA Fieldnotes**, a beginner-to-interview DSA notebook using Python examples and simple English. Aim at common interview patterns without inventing company-specific question histories.
- On each user **“next”**, complete the first unfinished topic in `topics.js` syllabus order, then stop. Arrays was the initial requested exception. Small related topics may share a lesson if all navigation still resolves correctly.
- All 99 syllabus lessons are now implemented. Do not invent an additional syllabus topic or mark learner progress automatically; use the master cheat sheet, study plans or a user-selected review once no unfinished topic exists.
- Save complete, usable files; never leave placeholders or ask the beginner to fill gaps. End lesson deliveries with file links, testing instructions, and the next topic. If necessary, finish the current file before pausing for “continue”.

## Architecture

The production site is plain HTML/CSS/JavaScript in the repository root. It must work offline by double-clicking `index.html`: no frameworks, installs, build step, server, remote assets, or runtime `fetch` dependency. External problem/reference links may require internet.

| File | Responsibility |
| --- | --- |
| `index.html` | Home page, featured lesson, learning loop, roadmap container |
| `styles.css` | Shared responsive design, theme variables, lesson/player components |
| `topics.js` | Complete curriculum and readiness flags; sidebar/search, roadmap, theme, completion storage, previous/next navigation; exports `window.DSA` |
| `animator.js` | Recorded-step player; exports `window.DSAAnimator` |
| `lesson-kit.js` | Shared parsing, independent snapshot capture, forms, code following, problems, quizzes, and optional lesson-specific `onRender(player, step)` hook; exports `window.DSALesson` |
| `sort-lab.js` | Recording state, identity metadata, counters, and lanes for Selection through Heap sort; exports `window.SortLab` |
| `ordered-kit.js` | BST/AVL/LLRB, B/B+ and priority-heap models, validation, local-repair/whole-operation frames, and diagrams; exports `window.OrderedKit` |
| `structure-view.js` | Offline SVG/table renderer and graph-input/layout helpers; optional curved edges keep opposing weighted links distinct; exports `window.StructureView` |
| `graph-kit.js` | Bounded simple/weighted graph parsing, normalization, independent frames and cycle-witness helpers; exports `window.GraphLab`; topic files choose algorithm actions |
| `advanced-kit.js` | Signed/binary edge validation, minimum-pair normalization, heap mechanics and frame presentation for Floyd-Warshall through Backtracking; exports `window.AdvancedLab`; topic files own algorithms |
| `pattern-kit.js` | Input helpers, independent snapshots and semantic scrollable DP tables for Greedy through Z and later lessons; exports `window.PatternLab`; algorithms remain in topic files |
| `final-kit.js` | Lexicographic binary-heap mechanics, actual doubly linked chains, field-aware validation and linked diagrams for the final 24 lessons; exports `window.FinalLab`; topic files own algorithm policies |
| `<topic-id>.html` | Lesson shell and written sections |
| `<topic-id>.js` | Actual trace generators, displayed Python, solved/practice data, quiz, page initialization |

- Use classic deferred scripts in order: `topics.js`, `animator.js`, then `lesson-kit.js` and the appropriate `sort-lab.js`, `ordered-kit.js`, or `structure-view.js` for lessons using them, followed by `graph-kit.js`, `advanced-kit.js` or `pattern-kit.js` where needed, followed by `final-kit.js` for the final 24 lessons, then the topic script. Existing scripts use IIFEs and `DOMContentLoaded`, not ES modules.
- Match `body[data-page]` and the topic filename to its ID in `topics.js`. Keep shared containers `sidebar`, `sidebar-scrim`, `topbar`, `lesson-navigation`, `complete-lesson`, and `completion-status`.
- Registry entries are `[id, title, ready]`; only finished lessons get `true`. Links currently derive from `${id}.html`. Coming-soon entries must not produce broken links.
- Preserve versioned localStorage keys and graceful storage failures. Completion is user-controlled; quiz answers persist separately. Escape rendered strings with `DSA.escape` or use `textContent`.
- Preserve the existing Fieldnotes appearance, light/dark themes, mobile sidebar, semantic controls, keyboard access, focus styling, feedback announcements, and reduced-motion support.

## Teaching contract

Explain in this order: **why → labeled picture → animation → simple words → Python**. Use relatable stories, light humor, and small prediction challenges. Define new terms on first use; paragraphs have at most three sentences.

Every complete lesson needs:

1. A real-life hook and real-app use case.
2. Labeled diagrams, including memory when useful.
3. Interactive demonstrations of its main operations.
4. Small dry runs and step-by-step reasoning.
5. Clean, commented, complete Python.
6. Time/space table explaining why each bound holds.
7. Problem clues under “Spot the pattern”.
8. Five solved interview problems: **2 easy, 2 medium, 1 hard**; statement, hidden hints, brute force → improved approach, code, complexity, and dry run.
9. Up to ten real, well-known practice problems, sorted by difficulty, with official links.
10. Mistakes, edge cases, and likely follow-ups.
11. A speakable 30-second interview explanation.
12. One-minute revision card and memory trick.
13. Five-question quiz with immediate explanatory feedback and retry/reset.

## Animation and algorithm standards

- Run the actual algorithm on validated user input. Record independent snapshots; never substitute a fixed demonstration or share mutable arrays between steps.
- Keep Play, Pause, Next, Back, Reset, speed slider, and editable input. Highlight the matching **1-based Python code line** and give a short caption for each step.
- Use one legend everywhere: **yellow = checking, red = changing, green = done**. Explain special interpretations such as a ruled-out search region. Handle blank, empty, invalid, and boundary inputs kindly.
- Editing input invalidates the old run; Reset rewinds the current recording. Pause when the document becomes hidden.
- A basic step has `array`, `line`, `caption`, optional `variables`, and index lists `checking`, `changing`, `done`. Optional `metrics` maps labels to values.
- For multiple memory regions, use `lanes`: each has `label`, `values`, optional `labels`, state index lists, and `emptyMessage`. Optional `ledger` entries have `operation`, `actual`, `charged`, `total`, `bank`.
- Player roots need `data-stage`, `data-caption`, `data-variables`, `data-code`, `data-counter`, action buttons, `data-speed`, and `data-speed-label`; `data-metrics` and `data-ledger` are optional. Preserve compatibility with earlier lessons when extending the player.
- Keep pure generators/parsers accessible through the topic's exported namespace for testing. Current exports: `ArrayLesson`, `BigOLesson`, `AmortizedLesson`, `RecursionLesson`, `ProblemSolvingLesson`, `DynamicArrayLesson`, `StringLesson`, `LinkedListLesson`, `StackLesson`, `QueueLesson`, `CircularQueueLesson`, `DequeLesson`, `HashTableLesson`, `MapLesson`, `SetLesson`, `LinearSearchLesson`, `BinarySearchLesson`, `BinaryAnswerLesson`, `BubbleSortLesson`, `SelectionSortLesson`, `InsertionSortLesson`, `MergeSortLesson`, `QuickSortLesson`, `HeapSortLesson`, `CountingSortLesson`, `RadixSortLesson`, `BucketSortLesson`, `QuickselectLesson`, `BinaryTreeLesson`, `BSTLesson`, `AVLLesson`, `RedBlackLesson`, `BTreeLesson`, `HeapLesson`, `TrieLesson`, `SegmentTreeLesson`, `FenwickLesson`, `GraphRepresentationLesson`, `BFSLesson`, `DFSLesson`, `CycleLesson`, `TopologicalLesson`, `BipartiteLesson`, `DijkstraLesson`, `BellmanFordLesson`, `FloydWarshallLesson`, `ZeroOneBFSLesson`, `AStarLesson`, `UnionFindLesson`, `KruskalLesson`, `PrimLesson`, `SCCLesson`, `BridgesLesson`, `DivideConquerLesson`, `BacktrackingLesson`, `GreedyLesson`, `DP1DLesson`, `GridDPLesson`, `KnapsackLesson`, `LCSLesson`, `EditDistanceLesson`, `LISLesson`, `IntervalDPLesson`, `TreeDPLesson`, `BitmaskDPLesson`, `DigitDPLesson`, `BitManipulationLesson`, `GCDLesson`, `SieveLesson`, `ModularLesson`, `FastPowerLesson`, `CombinatoricsLesson`, `KMPLesson`, `RabinKarpLesson`, `ZLesson`, `ManacherLesson`, `TwoPointersLesson`, `SlidingWindowLesson`, `FastSlowLesson`, `PrefixSumLesson`, `MergeIntervalsLesson`, `CyclicSortLesson`, `ListReversalLesson`, `MonotonicStackLesson`, `MonotonicQueueLesson`, `TopKLesson`, `TwoHeapsLesson`, `KWayMergeLesson`, `LineSweepLesson`, `LRULesson`, `LFULesson`, `SkipListLesson`, `BloomFilterLesson`, `SparseTableLesson`, `MockInterviewsLesson`, `ThinkingAloudLesson`, `CheatSheetLesson`, `StudyPlan8Lesson`, `StudyPlan12Lesson`.
- Tree node IDs are teaching identities, not addresses. Use actual child references to draw edges, distinguish compact queue-based level-order input from complete-tree array indices, and preserve arbitrary-tree versus BST contracts. Optional `onRender` must handle an undefined step when edits clear the recording.
- `BellmanFordLesson` exposes signed directed normalization and in-place/frozen-row recordings. Keep its signed validator separate from `GraphLab`/Dijkstra's nonnegative contract. Final `None`, numeric distance, and `"unbounded"` are distinct; clear affected parents and reconstruct only finite paths. Never call an in-place pass an exact one-edge budget.
- Advanced graph contracts stay explicit: Floyd-Warshall classifies each pair by reachability into and out of a negative diagonal, and reconstructs only finite pairs. 0-1 BFS accepts exactly binary weights and skips stale distance keys. A* uses four orthogonal unit moves with consistent Manhattan or zero h; success settles the goal, not every diagnostic g value. Kruskal/Prim accept signed undirected weights and return forests across every component; the empty graph is vacuously connected in these labs.
- `BridgesLesson` preserves edge IDs, including parallel edges and loops; skip only the incoming edge ID. Its recursive Python has the interpreter depth limit. `SCCLesson` uses iterative Kosaraju and explicitly displays original versus transpose arrows; component IDs are arbitrary labels. Union-Find stores sizes only at roots and supports no ordinary deletion. Maximum-subarray ranges are half-open with deterministic ties; backtracking requires distinct values and copies saved paths. Returned enumeration output and recorded history are separate from live auxiliary memory.
- Player `variables` is text, not an object. Keep text-shaped notes and exact unique source-line highlights in recorded frames. `tests/advanced-ten-check.cjs`, `tests/advanced-ten-python.py`, `tests/advanced-ten-browser.cjs` and `tests/site-check.py` provide portable batch/offline checks.
- Greedy interval selection maximizes unweighted compatible count on valid half-open intervals, preserving original IDs; weighted profit changes the proof. DP state definitions stay explicit: stairs has one empty route, selection allows zero profit, signed right/down grid costs form a DAG with null walls/None unreachable results, and positive knapsack weights keep current-row unbounded transitions acyclic. 0/1 take reads the previous row; unbounded take reads the current row.
- Pattern tables use `matrix` with rows/labels and checked/changed coordinates; changing cells take scrolling priority inside their own keyboard-accessible viewport. `PatternLab.recorder` clears transient lane highlights on finished frames and marks visible lane values done. Retained DP/reconstruction tables, returned output and snapshot history are separate space categories. Strict LIS uses lower bound and real predecessor routes, not the tails summary as an asserted sequence. Tree DP requires a real rooted tree; TSP stores mask plus endpoint and defines empty/singleton tours at cost0. Digit-sum DP includes integer0 exactly for sum0, using leading zeros only as unique padding.
- Bit operations use an unsigned width contract, not an assertion about Python's storage. GCD is nonnegative with sign-correct Bézout coefficients and gcd(0,0)=0; sieve bounds are inclusive in the lab. Modular inverse/division returns None unless gcd(a,m)=1. Binary power accepts nonnegative exponents and positive modulus, with the empty-product convention. Exact combinatorial counts have growing integer bit costs; descending Pascal updates preserve the previous row.
- KMP/Rabin-Karp/Z return every overlapping match with code-point indices and no Unicode normalization; empty patterns visibly return all N+1 boundaries. Rabin-Karp verifies every equal hash, tracks its displayed window start correctly after shifting, and claims no unconditional linear bound with fixed hash parameters. Z uses a typed None separator and half-open prefix boxes. New checks are `tests/pattern-twenty-check.cjs`, `tests/pattern-twenty-python.py` and `tests/pattern-twenty-browser.cjs`.
- Manacher uses separate odd/even code-point radii, inclusive proved boxes and half-open output intervals. Clip mirrored radii before expansion; radius computation is linear but enumerating all substring contents is not. Two-pointer pair elimination requires sorted input and distinct positions. Unique windows never move left backward; fast/slow follows only the component reachable from head0.
- Prefix sums use N+1 exclusive boundaries and half-open queries. Closed union merges touching intervals, while half-open meeting sweeps release before arrivals and ignore zero duration. Cyclic-sort lab input is a unique permutation1..N; missing/duplicate variants need explicit home guards. List reversal rewires real references and preserves node IDs; its standalone input builder/output costs are separate from pointer auxiliary state.
- Monotonic stack strictness and deque expiration/dominance are explicit. Native deques use O(width) candidates; the JS recorder may retain a head-indexed history buffer. Top-K frequency ties prefer smaller values and a weakest-root heap; counting still needs O(U) entries. Two heaps preserve both cross-half order and balanced sizes. K-way merging keeps only one head per live source and never compares arbitrary node objects.
- LRU touches successful gets/updates; LFU raises frequency on them and evicts oldest use within minimum frequency. Keep maps and real chains consistent and delete empty frequency buckets. Expected constant-time core operations exclude final diagnostic sorting/serialization. Skip-list lab heights are explicit with four levels and no random balance guarantee; the solved multiset has random geometric towers and duplicate counts. Bloom True means maybe, deletion by bit clearing is unsupported, and correlated teaching hashes do not inherit ideal independent-hash error rates. Sparse-table two-block overlap requires idempotence and immutable data.
- Final narration/forecast records may use `proseLanes` indices; `FinalLab.render` calls `PatternLab.render`, then gives those records full-width cells and their own keyboard-accessible scroll region. Keep new CSS scoped to those classes/player IDs, and route long/reversed next arrows clear of unrelated nodes.
- Final preparation is functional but not automatically graded: mock rehearsal compares actual algorithms and budgets phases; thinking-aloud logs proof decisions; the master checklist suggests conditional alternatives. Eight/twelve-week forecasts allocate30-minute blocks in syllabus order, reserve retrieval and final mock reviews, expose partial topics/backlog and never change learner completion. Estimated scheduled completion is not evidence of mastery. Pure final APIs expose parse, validate, record, codes, fn and complete lesson data; tests are `final-curriculum-check.cjs`, `final-curriculum-python.py` and `final-curriculum-browser.cjs`.
- Distinguish worst-case, expected, and amortized costs; state initial conditions and input sizes. Count auxiliary space, returned output, and peak live storage explicitly. Separate teaching snapshots from algorithm complexity and simplified models from CPython internals.

## Finishing a lesson

- Check changed JavaScript with `node --check`. Check HTML nesting, IDs, anchors, local dependencies, and offline operation.
- Execute the exact displayed Python against independent answers and edge cases. Compare recorded results, counted work, and code lines with Python execution where applicable.
- Exercise player controls/timers, validation, quiz retry/persistence, progress, search, theme, and navigation. Recheck affected existing lessons after shared changes. DOM emulation is useful but does not prove browser layout or `file://` storage behavior.
- Inspect desktop/mobile appearance in a real browser when supported. Report unavailable browser QA honestly; do not claim a visual pass from syntax or DOM tests.
- Mark the registry entry ready and update home-page availability/featured copy as appropriate. Keep unrelated user edits intact. GitHub Pages configuration is optional hosting; local-file support remains mandatory.
