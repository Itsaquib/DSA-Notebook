# Project status

Updated: 2026-12-01. Development rules and lesson requirements are in [AGENTS.md](AGENTS.md); the full syllabus/order is in `topics.js`.

## Current position

**7 of 99 lessons complete; 92 remain. Next curriculum lesson: Singly, doubly & circular linked lists.**

| Completed lesson | Implemented content |
| --- | --- |
| `arrays.html` / `arrays.js` | Access, update, traversal, search, insert, delete; fixed-array/Python-list memory distinction |
| `big-o.html` / `big-o.js` | Six operation-count demos, growth comparison, space reasoning |
| `amortized-analysis.html` / `amortized-analysis.js` | Doubling array, binary counter, two-stack queue; ledger; aggregate/accounting/potential proofs |
| `recursion.html` / `recursion.js` | Factorial, index-based sum, Fibonacci; frames, termination, unwinding, time versus live depth |
| `problem-solving.html` / `problem-solving.js` | Pair-search baselines and dictionary improvement, maximum subarray; contracts, invariants, oracles |
| `dynamic-arrays.html` / `dynamic-arrays.js` | Editable append/insert/get/set/remove/pop sequences; size/capacity, growth, shifts, clearing references, quarter-full shrinking, peak buffer storage |
| `strings.html` / `strings.js` | Indexed read, slice, replacement, exact palindrome, naive substring search; immutability, Unicode units, copying/join costs |

All seven have the teaching contract, five solved problems, ten practice links, quiz, and completion control. Strings solves Valid Anagram, Longest Common Prefix, String Compression, Group Anagrams, and Minimum Window Substring. The home page features Strings; its pure API is `window.StringLesson`.

## Decisions to preserve

- Production stays offline plain HTML/CSS/JS, with no build or runtime dependencies. Optional developer checks live in `tests/`; see `tests/README.md`.
- Strings uses Unicode code points throughout; JavaScript iterates code points to match Python indexes rather than UTF-16 offsets. Inputs are not trimmed, normalized, or case-folded. Text limit is 24 code points, pattern limit 12, indexes/slice settings -50..50; blank text/pattern is meaningful. Slice blank bounds/step use None defaults, including the distinction between omitted stop and explicit -1 for a negative step. Empty patterns return 0; no match returns -1. Replacement requires one code point and leaves the original unchanged.
- String copy counters track working-list copies, not join output construction; memory explanations separate source, auxiliary storage, and returned output. Boxes are logical code points, not Python physical layout or grapheme clusters; spaces/combining marks/invisible format controls have explained display stand-ins. String Compression has a mutable character-list contract; the improved Group Anagrams key explicitly requires lowercase English letters.
- Dynamic-array model starts empty at capacity 1, doubles only when full, and halves after removal when size <= capacity/4 (minimum 1). Starting values use the same append path and their costs are included. It supports up to 12 starting integers, 20 commands, and 16 live values; values range from -99 to 99. Indexes are nonnegative and validated against size; insert also accepts size. `remove` takes an index, unlike Python's built-in value-based remove.
- Dynamic-array counters separate resize reference copies, shift writes, value writes/clears, and new-slot initialization. Peak logical buffer storage includes old + new during resizing, excluding input, results, and recording overhead. Slot dots mean None; spare slots are cleared at operation boundaries. A complete list-backed Python class and driver are displayed; the doubling/shrink policy is not CPython's policy. The long code panel follows its active line using a lesson-local player subclass; shared player behavior is unchanged.
- Problem Solving returns any valid pair of distinct original indexes, or None, extending the official one-answer guarantee. Check before storing; duplicate-value overwrites preserve validity. Maximum subarray requires a nonempty segment, returns None for empty input, and initializes from a real value. Dictionary costs are expected with worst-case degradation disclosed.
- Recursion demos cap n/list length at 10. Frame counts include displayed wrappers, exclude interpreter callers, and count only live frames for peak space. Frames wrap in reading order. Arithmetic uses a fixed-size-value model; large Python integers and recording overhead are disclosed separately.
- Amortized array starts empty at capacity 1 and doubles when full. Counter units are reference copies + new writes; initialization is excluded from that named counter. Charge 3 per append; boundary potential is `2*size - capacity + 1`.
- Binary counter starts at zero, uses fixed-width slots, wraps, and counts flips. Queue starts empty, transfers incoming only when outgoing is empty, counts stack actions, and charges 3 per push / 1 per pop. Removed-value log is output.
- `.github/workflows/static.yml` deploys the root to GitHub Pages on `main` pushes or manual dispatch. Deployment was not checked; hosting is optional for local development.

## Validation and known gaps

- Latest checks passed: JavaScript syntax; all eight HTML pages' nesting, unique IDs, anchors, and local dependencies; `git diff --check`.
- `node tests/strings-check.cjs`: **1,286 traces**, **750 slice-normalization cases**, **100,992 JavaScript invariants**, invalid-input checks, and **6,722 Python checks** passed. Exact displayed algorithms match Python code-point results and operation counts; all five solved problems and static Python examples execute against independent oracles, including Unicode, repeated target letters, compression digit boundaries, and exhaustive small windows.
- `node tests/strings-browser.cjs`: **72 Chromium checks** passed through local HTTP with external requests blocked in the main context. Includes all five operations, emoji/combining-mark results, empty/invalid bounds, input invalidation, controls/timers, quiz retry/persistence, completion, theme, search, navigation, escaped text, all seven players' initialization, and 390px/320px layouts. Light/dark desktop and mobile screenshots inspected.
- `node tests/dynamic-arrays-check.cjs`: **266 traces**, **298,579 JavaScript invariants**, parser/state validation, and **41,646 Python checks** passed. Exact displayed class matches independent list operations, final buffers/results, copy/shift/write counts, initialized slots, logical peak storage, and mutation-line sequence. Invalid Python operations preserve the empty state. Both approaches for all five solved problems and the HTML usage example execute against independent answers.
- `node tests/dynamic-arrays-browser.cjs`: **60 Chromium checks** passed via local HTTP with external requests blocked in the main context. Rerun after Strings became ready, including the new next-lesson link and registry-based home count. Includes buffer thresholds, all six operations, controls/timers, input invalidation, auto-following Python panel, quiz retry/persistence, completion, theme, search, navigation, blocked storage, earlier-player initialization, and 390px/320px layout checks. Desktop/mobile screenshots inspected in light/dark themes. Textarea has explicit keyboard focus styling; new layout rules are scoped to the buffer lab.
- Existing Problem Solving and Dynamic Arrays browser checks derive home availability from the registry. Dynamic Arrays now expects a working next-lesson Strings link, replacing its stale Coming soon assertion. Prior core results remain: Problem Solving **492 traces / 61,781 JS invariants / 11,141 Python checks**; Recursion **132 traces / 14,012 JS invariants / 2,770 Python checks**. Problem Solving's **55 browser checks were rerun and passed** after this registry update; Recursion's earlier **40 browser checks** remain historical results. Their portable sources remain in `tests/`.
- **Direct `file://` QA remains unverified:** managed Chromium rejected local-file navigation with `ERR_BLOCKED_BY_ADMINISTRATOR` in the earlier session. HTTP persistence tests do not establish cross-file localStorage behavior. Repeat manually in a browser permitting local files; other browser engines and older lessons' full visual QA remain unrun.
- Historical pre-cloud results: 613 amortized traces, 26,856 Python checks, and 149 DOM checks passed. Those Windows temporary harnesses are unavailable here; the earlier Pause/Finished label defect is resolved.

## Resume checklist

1. On “next”, build the complete **Singly, doubly & circular linked lists** lesson (`linked-lists.html` / `linked-lists.js`), with actual node/link traces, memory diagrams, head/tail updates, and empty/single-node/circular boundary cases.
2. Then continue **Stacks**, following registry order.
3. Verify direct local-file behavior in a browser permitting `file://`. Extend portable checks when changing earlier lessons or shared behavior.

Quick Strings smoke test: open `index.html` and its featured lesson. Read index 1 of a😊b → 😊; replace it with x → axb while the source stays a😊b. Slice hello[1:4] → ell; blank bounds with step -1 reverse code points, while explicit stop -1 with step -1 gives an empty result. Search a😊b😊 for 😊b → index 1 after 3 comparisons. Empty pattern → 0; exact palindrome on empty text → True. Editing clears a run; Reset rewinds it.

Dynamic Arrays smoke test: open `index.html` and the featured lesson. The growth example ends with logical values [-3,8,1,6], size 4/capacity 8, results [None,None,8,None,7,9], 7 copies, 8 shifts, 9 writes/clears, 15 initialized slots, and peak 12 buffer slots. The shrink-to-empty example ends at size 0/capacity 1, with 10 total copies and 22 initialized slots. Editing either input clears a run; Reset rewinds it.
