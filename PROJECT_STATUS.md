# Project status

Updated: 2026-12-01. Development rules and lesson requirements are in [AGENTS.md](AGENTS.md); the full syllabus/order is in `topics.js`.

## Current position

**8 of 99 lessons complete; 91 remain. Next curriculum lesson: Stacks.**

| Completed lesson | Implemented content |
| --- | --- |
| `arrays.html` / `arrays.js` | Indexed operations, search, shifts; fixed-array/Python-list memory distinction |
| `big-o.html` / `big-o.js` | Six operation-count demos, growth comparison, space reasoning |
| `amortized-analysis.html` / `amortized-analysis.js` | Doubling array, counter, two-stack queue; ledger; aggregate/accounting/potential proofs |
| `recursion.html` / `recursion.js` | Factorial, sum, Fibonacci; frames, termination, unwinding, time versus depth |
| `problem-solving.html` / `problem-solving.js` | Pair-search and maximum-subarray traces; contracts, invariants, independent oracles |
| `dynamic-arrays.html` / `dynamic-arrays.js` | Editable operations; capacity, growth, shifts, reference clearing, quarter-full shrinking |
| `strings.html` / `strings.js` | Index, slice, replacement, palindrome, naive search; Unicode units, immutability, copy/join costs |
| `linked-lists.html` / `linked-lists.js` | Singly/doubly/circular object-link traces; endpoints, insertion/removal, find, walk/backward, reversal, bounded rings |

All eight have the teaching contract, five solved problems, ten practice links, quiz, and completion control. Linked Lists solves Reverse Linked List, Merge Two Sorted Lists, Remove Nth Node From End, Linked List Cycle II, and Reverse Nodes in k-Group. Home features Linked Lists; its pure API is `window.LinkedListLesson`.

## Decisions to preserve

- Production stays offline plain HTML/CSS/JS, with no build or runtime dependencies. Optional Node/Python and Playwright checks live in `tests/`; see `tests/README.md`.
- Linked Lists uses actual object references; stable N0/N1 IDs are teaching labels, not addresses or list indexes. Cards remain in allocation order; labelled next/prev fields and SVG arrows define the links. A lesson-local player subclass renders object cards, redraws edges on resize, and follows the long Python listing; the shared player is unchanged. Solid arrows mean next; dashed arrows mean prev; checking/changing/done retains the existing color legend.
- Linked Lists allows 8 starting integers (-99..99), 16 commands, and 10 live nodes. Commands: append/prepend, insert/remove by nonnegative position, find (first index or -1), reverse, walk; backward is doubly-only. The three selected complete Python classes match these operations. A maintained tail makes append direct; doubly removal of tail uses prev, while interior lookup starts at head. Rings use exactly size visits, including singleton self-links and empty transitions.
- Linked counters include initial construction and distinguish link assignments (excluding constructor initialization and head/tail variables), traversal-loop advances (not all reference reads), cumulative node allocations, and logical size. Snapshots retain a teaching inventory of detached nodes; this is excluded from algorithm space. Traversal results and the driver log are output. Do not claim an exact reclamation time for removed objects or confuse equal values with node identity.
- Strings uses Unicode code points, not JavaScript UTF-16 units or grapheme clusters. No automatic trimming, normalization, or case folding. Limits: text 24, pattern 12 code points; index/slice settings -50..50. Blank slice bounds/step mean None, preserving omitted-stop versus explicit -1 behavior in reverse slices. Empty pattern returns 0; no match returns -1. Replacement creates new text. Working-copy counters exclude final join output construction. Group Anagrams' 26-count improvement explicitly requires lowercase English letters; String Compression uses a mutable character-list contract.
- Dynamic array starts empty at capacity 1; grows by doubling when full; halves after removal at <= one-quarter full, minimum 1. Starting appends are included. Limits: 12 starting integers, 20 commands, 16 live values. Indexes are checked against size; remove takes an index. Counters separate resize copies, shifts, writes/clears, initialization, and old+new peak buffer slots. This is a teaching policy, not CPython's exact allocator.
- Problem Solving returns any pair of distinct original indexes or None, extending the official one-answer guarantee. Check before storing; equal-value overwrites remain valid. Maximum subarray is nonempty, initializes from a real item, and returns None on empty input. Hashing bounds are expected, with worst-case degradation disclosed.
- Recursion caps n/list length at 10. Frame counts include displayed wrappers, exclude interpreter callers, and use peak live depth. Frames wrap in reading order; scalar arithmetic uses a fixed-size-value model with large-integer/recording caveats.
- Amortized array uses capacity 1 and doubling; reference copies + writes exclude initialization from that named counter. Charge 3 per append; boundary potential is `2*size - capacity + 1`. Counter starts at zero, wraps at fixed width, and counts flips. Queue starts empty, transfers only when outgoing is empty, counts stack actions, and charges 3 per push / 1 per pop; removed-value log is output.
- `.github/workflows/static.yml` optionally deploys the root to GitHub Pages on `main` pushes or manual dispatch. Deployment was not checked; hosting is not needed for local use.

## Validation and known gaps

- Latest checks passed: JavaScript syntax; all nine HTML pages' nesting, unique IDs, anchors, and local dependencies; `git diff --check`.
- `node tests/linked-lists-check.cjs`: **389 traces**, **1,186,400 JavaScript invariants**, parser/state rejection checks, and **12,391 Python checks** passed. Exact displayed classes match independent list-operation answers, all node identities/fields/endpoints, boundary reachability, output logs, link/traversal counts, and mutation lines. Both approaches for five solved problems cover identity reuse, unchanged values, cycles, invalid arguments, and partial k-groups. Static usage executes under all three classes; nested snapshots are independent.
- `node tests/linked-lists-browser.cjs`: **88 Chromium checks** passed through local HTTP with main-context external requests blocked. Includes actual node/link fields and SVG edges, singleton/empty rings, all three variants, backward/reversal results, code listing/following, controls/timers, visibility-pause handler, input invalidation, quiz retry/persistence, completion, theme, search, navigation, blocked storage, all eight players' initialization, and 390px/320px layout checks. Desktop/mobile diagrams inspected, including light/dark desktop states.
- Strings browser regression now derives home availability from the registry and expects a real next-lesson Linked Lists link rather than Coming soon. Previous core results remain: Strings **1,286 traces / 750 slice cases / 6,722 Python checks**; Dynamic Arrays **266 traces / 41,646 Python checks**; Problem Solving **492 traces / 11,141 Python checks**; Recursion **132 traces / 2,770 Python checks**. Portable sources remain in `tests/`.
- Strings browser suite was **rerun in this session: 72 checks passed** after updating its next-lesson link and availability expectation. Other historical browser results remain Dynamic Arrays **60**, Problem Solving **55**, and Recursion **40** checks passed.
- **Direct `file://` QA remains unverified:** earlier managed Chromium rejected local-file navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. HTTP persistence does not establish cross-file localStorage behavior. Repeat in a browser permitting local files; other browser engines and older lessons' complete visual QA remain unrun.
- Historical pre-cloud checks: 613 amortized traces, 26,856 Python checks, 149 DOM checks passed; Windows temporary harnesses are unavailable here. The earlier Pause/Finished label defect is resolved.

## Resume checklist

1. On “next”, build the complete **Stacks** lesson (`stacks.html` / `stacks.js`) with LIFO, push/pop/peek, empty behavior, memory representation, and editable traces. Reuse the finished dynamic-array/linked-list explanations where useful without confusing representation with the stack interface.
2. Then continue **Queues**, following registry order.
3. Verify direct local-file behavior in a browser permitting `file://`. Extend portable checks when changing earlier lessons or shared behavior.

Quick Linked Lists smoke test: open `index.html` and the featured lesson. Default singly run ends at head N2/tail N0, values [1,7,4], results [None,8,2,None,[1,7,4]]. Doubly example ends at head N1/tail N0 with walk [8,7,4] and backward [4,7,8]. Ring example finishes empty with both endpoints None; a singleton ring has N0.next = N0. Editing clears a run; Reset rewinds it. Cards retain node IDs during reversal; values are not swapped.
