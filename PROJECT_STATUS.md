# Project status

Updated: 2026-12-09. Lasting development standards are in [AGENTS.md](AGENTS.md). `topics.js` remains the curriculum and navigation source of truth.

## Current position

**All 99 of 99 syllabus lessons are implemented; no curriculum topics remain.** Availability does not mark a learner’s completion or quiz results. The explicit request to finish every remaining topic overrides the usual one-topic “next” rule for this batch.

The final 24 lesson pairs are complete and authorized for publication to `main`. Git history and `origin/main` record the batch’s publication status. Home now shows99 available lessons, links the master cheat sheet and features the final twelve-week planner. The final lesson’s next link returns to the roadmap.

| New lesson ID | Implemented focus |
| --- | --- |
| `manacher` | Odd/even code-point radii, mirrored clipping, exact expansion and earliest-longest interval |
| `two-pointers` | Sorted target pair, distinct indices and endpoint elimination proof |
| `sliding-window` | Longest unique substring, last positions and monotone left boundary |
| `fast-slow` | Actual successor references, reachable cycle detection and entry reset |
| `prefix-sum` | N+1 exclusive boundaries, signed totals and half-open static queries |
| `merge-intervals` | Copied closed-interval union, containment and touching endpoints |
| `cyclic-sort` | Unique1..N permutation placement, home indices and settled-slot work |
| `list-reversal` | Actual node rewiring in a half-open segment, stable identities and dummy predecessor |
| `monotonic-stack` | Next strictly greater indices, unresolved candidates and aggregate pop proof |
| `monotonic-queue` | Window expiration, newer dominance, equality and native deque space |
| `top-k` | Frequency counts, bounded weakest-root heap and smaller-value tie ranking |
| `two-heaps` | Every prefix median, cross-half order and balanced sizes |
| `k-way-merge` | One live head per sorted source and deterministic source identities |
| `line-sweep` | Half-open events, departure-first ties, ignored empty duration and peak demand |
| `lru` | Key map plus real bidirectional recency chain; get/put/update/eviction |
| `lfu` | Ordered frequency buckets, local minimum repair and oldest-use tie eviction |
| `skip-list` | Real forward towers, saved predecessors, insert/search/delete and explicit heights |
| `bloom-filter` | Insert-only bits, deterministic Unicode hashes, maybe membership and deliberate false positives |
| `sparse-table` | Immutable min blocks, exact integer logs and idempotent two-overlap queries |
| `mock-interviews` | Editable pair-sum rehearsal, baseline/improved traces, phase budget and human rubric |
| `thinking-aloud` | Lower-bound proof decisions, duplicates, absence and concise narration prompts |
| `cheat-sheet` | Conditional feature matcher,24-tool cost/contract comparison and linked99-lesson index |
| `study-plan-8` | Eight-week capacity forecast,30-minute sessions, retrieval, final mocks and backlog |
| `study-plan-12` | Twelve-week forecast with the same capacity guarantees and a distinct default pace |

Every new page has the full teaching sequence, labeled picture, editable real trace, exact displayed Python, dry runs, time/space reasoning, patterns, pitfalls, interview speech, revision card, five solved entries (2 Easy/2 Medium/1 Hard), ten official practice links and a persistent five-question quiz. This adds24 modes,97 samples,120 worked entries/240 complete approaches (85 distinct problems) and240 practice entries. Prerequisite/contrast problems are identified where a structure is not the exact tool for that official contract.

## Decisions and contracts

- Production stays root HTML/CSS/classic deferred JavaScript: no install, build step, runtime fetch, framework or remote assets. New script order is topics, animator, lesson-kit, structure-view, pattern-kit, final-kit, then topic. Existing production helpers are unchanged; new CSS targets only final narrative lanes and planner player IDs.
- `FinalLab` supplies lexicographic heap mechanics, real linked sentinel chains, field-aware errors and linked diagrams. It also renders readable full-width reasoning records in keyboard-accessible scrolling regions, with local curves routing long next links clear of intervening nodes. Topic files own policies/algorithms; `PatternLab` still owns independent frames and table rendering. The24 new exported namespaces are listed in AGENTS; each has codes, fn, parse, validate, record, solutions, practice, quiz, modes and samples.
- Manacher boxes are inclusive, output ranges half-open, odd radii include the center and even radii center before an index. Radius assignments highlight the radius cell rather than immutable text. Matcher/string positions use code points without implicit normalization. Fast/slow ignores unreachable components and clears temporary runner colors at completion.
- Sorted pair elimination requires ordering; unique windows never move left backward. Prefix sums and list segments use half-open boundaries. Closed union merges touching intervals; half-open room demand releases before arrivals and ignores start=end. Basic cyclic placement requires a unique1..N permutation; duplicate/missing variants have their own guards.
- Next-greater is strict. Monotonic maximum candidates expire by index and newer equal values dominate older ones. Python deque live storage is O(width); JS recorder backing history/snapshots are separate. Top-K counts all U distinct values and uses frequency then smaller-value ranking. Two heaps retain all history and expose only their root boundary. K-way input sources are independently sorted and preserved.
- LRU and LFU both count successful gets and existing puts as uses; misses do nothing. LFU moves f to f+1, deletes empty buckets and evicts oldest use at minimum frequency. Expected constant-time cores exclude final metadata sorting/serialization, and hash/integer assumptions remain explicit.
- Skip-list lab is a unique-key set with explicit heights1..4 and no random guarantee. Its solved official multiset uses random geometric towers, duplicate counters and dynamic levels. Bloom teaching hashes can repeat positions or have zero step; ideal independent-hash false-positive rates are not promised. No ordinary Bloom bit-clearing deletion. Sparse-table overlap requires idempotence and immutable input; sums/mutable structures are explicit comparisons.
- Final-prep tools support actual rehearsal and planning, not automated speech scoring or mastery claims. Forecasts allocate two or three half-hour blocks per topic after a learned syllabus prefix, reserve weekly recall and a mock in each final week, preserve order/capacity, expose partial work and backlog, and never read or change completion storage. Default8-week16h/week and12-week11h/week estimates fit the modeled99-topic workload; actual learning can require more time.
- Complete Python and all lesson data are embedded in committed-layout root files. Temporary authoring/probe scripts are not dependencies. Tests use exact exported code; browser checks use real Chromium rather than a fabricated DOM.

## Verification

- `node tests/final-curriculum-check.cjs`: **2,798 recordings / 880,939 JavaScript checks** pass with independent enumeration, definitions and certificates. Exhaustive small binary strings and functional graphs complement seeded random cases. Checks include caller/snapshot independence, source lines, immutable-text/radius colors, finished runner colors, actual link endpoints, heap order, stable chain identities, legal coordinates, cache timestamp models and planner time conservation.
- Its Python subprocess: **10,832 checks and all240 worked approaches** pass, including exact trace outputs/counters and every highlighted line executing, original linked-node identities, duplicate skip-list operations, union/skyline ties, cache policies, ambiguous rank certificates, actual HTML usage and native input sizes beyond display caps. Examples include5,000 palindrome characters,3,000 successor links,2,000 reversed nodes, larger sources/streams/Bloom parameters and extended weekly budgets.
- `python3 tests/site-check.py`: **100 HTML pages /151 JavaScript-CJS files /22 Python files** pass structure, IDs, anchors, local runtime assets and syntax. A separate final audit checks untracked files and whitespace too.
- `node tests/final-curriculum-browser.cjs`: **1,693 real Chromium checks** passed over local HTTP with external requests blocked, covering every new page/mode/sample, controls/timers, validation, quizzes/storage, independent completion, search/theme/navigation, all99 ready players, denied/corrupt storage and390px/320px layouts. After presentation refinements, **87 focused checks** passed through `--presentation-only`, including curved-link clearance, full-width readable narration, keyboard-accessible backlog scrolling and fresh captures for all24 pages. Final planner formatting passed a separate14-check targeted rerun. Desktop/light and mobile/dark views were visually reviewed for all24 lessons.
- Direct `file://` attempts for all24 lessons returned managed Chromium’s **ERR_BLOCKED_BY_ADMINISTRATOR**. HTTP persistence does not prove file-origin storage. Other browser engines and hosting/deployment remain unverified.
- Earlier algorithm suites are historical unless rerun. Existing sources are unchanged; the new browser suite visits all99 ready players. Two earlier batch browser assertions now accept at least their batch readiness count, allowing later lessons. No hosting/deployment or other browser-engine verification is claimed.

Portable instructions, prerequisites and export fallback are in [tests/README.md](tests/README.md). The repository includes all earlier algorithm and browser suites; their independent fixtures preserve the prior75 lessons’ contracts. Current browser tests additionally check navigation from Z through the final page and all-ready search/roadmap behavior.

## Resume guidance

1. No unfinished syllabus topic remains. Offer retrieval practice through `cheat-sheet.html`, a study plan or review selected by the user; do not invent topic100 or automatically mark learner progress.
2. On a separate push request, inspect the working tree, commit the reviewed batch, fetch/check remote main, push without force and verify the remote commit. Preserve any later user edits.
3. Repeat direct-file navigation/storage QA in a browser permitting file:// if the managed-policy block persists. Keep HTTP, visual and file-origin evidence separate. GitHub Pages deployment remains unchecked.
