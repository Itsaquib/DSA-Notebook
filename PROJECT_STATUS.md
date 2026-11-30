# Project status

Updated: 2026-12-01. Development rules and lesson requirements are in [AGENTS.md](AGENTS.md); the full syllabus/order is in `topics.js`.

## Current position

**5 of 99 lessons complete; 94 remain. Next curriculum lesson: Dynamic arrays.**

| Completed lesson | Implemented content |
| --- | --- |
| `arrays.html` / `arrays.js` | Access, update, traversal, search, insert, delete; fixed-array/Python-list memory distinction |
| `big-o.html` / `big-o.js` | Six operation-count demos, growth comparison, space reasoning |
| `amortized-analysis.html` / `amortized-analysis.js` | Doubling array, binary counter, two-stack queue; ledger; aggregate/accounting/potential proofs |
| `recursion.html` / `recursion.js` | Factorial, index-based list sum, branching Fibonacci; call frames, base cases, termination, unwinding, time versus live depth |
| `problem-solving.html` / `problem-solving.js` | Brute-force / dictionary Two Sum and maximum-subarray traces; clarify → example → baseline → bottleneck → improve/prove → test |

All five have the teaching contract, five solved problems, ten practice links, quiz, and completion control. Problem Solving covers contracts, examples, baselines, bottlenecks, invariants, termination, independent oracles, and testing properties. Its solved problems are Two Sum, Stock Profit, Longest Unique Substring, Product Except Self, and Trapping Rain Water. Home availability and featured lesson now include Problem Solving; its pure API is `window.ProblemSolvingLesson`.

## Decisions to preserve

- Production stays offline plain HTML/CSS/JS, with no build or runtime dependencies. Optional developer checks live in `tests/`; see `tests/README.md`.
- Problem Solving accepts up to 12 integers from -99 to 99; targets range from -198 to 198. Two Sum returns any pair of distinct original indexes, or None (an extension beyond the official one-solution guarantee). Check before storing to prevent index reuse; duplicate-value overwrites preserve validity. Maximum subarray requires a nonempty segment, returns None for empty input, and initializes from the first item. Dictionary cost is expected, with worst-case degradation disclosed; operation counters count different named units, not runtime.
- Recursion demos cap integer n and list length at 10. Frame counts include displayed wrappers, exclude interpreter callers, and count only live calls for peak space. Scalar arithmetic uses a fixed-size-value model; Python large-integer costs and animation recording overhead are disclosed. Frames wrap in reading order; CSS changes are scoped to Recursion.
- Amortized array starts empty with capacity 1 and doubles when full. Counter units are copied references + new writes; initialization is excluded. Charge 3 per append; boundary potential is `2*size - capacity + 1`. This is not CPython’s allocation policy.
- Binary counter starts at zero, uses fixed-width slots, wraps on overflow, and counts flips. Queue starts empty, transfers incoming only when outgoing is empty, counts internal stack actions, and charges 3 per push / 1 per pop. Removed-value log is output.
- `.github/workflows/static.yml` deploys the repository root to GitHub Pages on `main` pushes or manual dispatch. Deployment was not checked; no hosting action is needed for local development.

## Validation and known gaps

- Current checks passed: all JavaScript syntax, HTML nesting/unique IDs/anchors/local dependencies, and `git diff --check`.
- `node tests/problem-solving-check.cjs`: **492 traces**, **61,781 JavaScript invariants**, parser rejection checks, and **11,141 independent Python checks** passed. Executes exact displayed Python, compares counted Python lines and independent brute-force/level-fill oracles, and checks all five solved problems including exhaustive small unique-substring cases. The static HTML Python example is also executed.
- `node tests/problem-solving-browser.cjs`: **55 Chromium checks** passed with external requests blocked in the main context, including all six pages’ local anchors/IDs, all five players’ initialization, home count, duplicate-index handling, no-answer/empty/all-negative inputs, controls/timers, quiz retry/persistence, completion, theme, search, navigation, mobile sidebar, 390px/320px overflow checks, and blocked-storage fallback. Desktop and mobile screenshots inspected.
- `node tests/recursion-check.cjs`: **132 traces**, **14,012 JavaScript invariants**, parser rejection checks, and **2,770 independent Python checks** passed. Exact exported Python is executed against independent answers, call/peak counts, and arithmetic line counts. Both approaches for each solved problem cover edge cases; N-Queens covers n = 1..6.
- `node tests/recursion-browser.cjs`: **40 Chromium checks** passed through a local HTTP server with external requests blocked. Covers desktop/mobile, controls/timers, input invalidation, quiz retry/persistence, completion, theme, search, navigation, previous-player initialization, and blocked-storage fallback. No page JavaScript errors. Desktop (1440px) and mobile (390px) screenshots inspected; mobile diagram overflow was fixed with scoped CSS.
- **Direct `file://` QA remains unverified:** managed Chromium rejects local-file navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. HTTP persistence tests do not establish cross-file localStorage behavior. Repeat manual local-file checks in a browser permitting local files. Other browser engines and older lessons’ full visual QA remain unrun.
- Historical checks from the previous session: 613 amortized traces, 26,856 Python checks, and 149 DOM checks passed; those temporary Windows harnesses are unavailable here. The earlier Pause/Finished label defect is resolved. New Recursion checks are retained in the repository as portable source files, without production dependencies.

## Resume checklist

1. On “next”, build the complete **Dynamic arrays** lesson (`dynamic-arrays.html` / `dynamic-arrays.js`), building on Arrays and the amortized doubling model without conflating it with CPython allocation policy.
2. Then continue **Strings**, following registry order.
3. Manually verify local-file behavior and cross-page storage in a browser that allows `file://`. Extend portable regression coverage when changing earlier lessons or shared behavior.

Quick Problem Solving smoke test: open `index.html` and its featured lesson. Both Two Sum methods return [0,1] on [3,3], target 6, and None on [3]. On [1,2,3,4], target 20, brute force counts 6 pair checks; dictionary counts 4 membership checks. Maximum subarray on [-5,-2] returns -2 and on [] returns None. Editing clears a run; Reset rewinds it.

Recursion smoke test: open Recursion, and run factorial(4): result 24, 5 calls, 5 peak frames, 4 multiplications. Sum `[3,-2,5]`: result 6, 5 calls/peak frames (including wrapper), 3 additions. Fibonacci(4): result 3, 9 calls, 4 peak frames, 4 additions. Confirm editing clears a run and Reset rewinds it.
