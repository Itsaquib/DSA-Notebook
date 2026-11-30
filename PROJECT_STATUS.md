# Project status

Updated: 2026-12-01. Development rules and lesson requirements are in [AGENTS.md](AGENTS.md); the full syllabus/order is in `topics.js`.

## Current position

**3 of 99 lessons complete; 96 remain. Next curriculum lesson: Recursion.**

Repository handoff files are established. The session-continuity policy is recorded in `AGENTS.md`; this documentation task did not change site behavior or curriculum progress.

| Completed lesson | Implemented content |
| --- | --- |
| `arrays.html` / `arrays.js` | Access, update, traversal, search, insert, delete; fixed-array/Python-list memory distinction |
| `big-o.html` / `big-o.js` | Six demos: direct read, sum, binary search, pairs, copy, sequential scans; growth comparison and space reasoning |
| `amortized-analysis.html` / `amortized-analysis.js` | Doubling array, binary counter, two-stack queue; credit ledger; aggregate/accounting/potential proofs |

All three have the full teaching contract, five solved problems, ten practice links, quiz, and completion control. The shared home, nine-chapter roadmap, search, themes, progress, and mobile navigation are implemented.

## Decisions to preserve

- Amortized array model starts empty with capacity 1 and doubles when full. Counter units are copied references + new writes; initialization is excluded and explained. Charge 3 per append; boundary potential is `2*size - capacity + 1`. This is not CPython’s exact allocation policy.
- Binary counter starts at zero, uses fixed-width slots, wraps on overflow, and counts flips. Queue starts empty, transfers incoming only when outgoing is empty, and counts internal stack actions; charges are 3 per push and 1 per pop. Its removed-value log is output, not another queue stack.
- `.github/workflows/static.yml` deploys the repository root to GitHub Pages on pushes to `main` or manual dispatch. Deployment URL/status was not checked; no hosting action is needed for normal local development.

## Validation and known gaps

- Latest implementation checks passed: all JavaScript syntax, HTML nesting/unique IDs/anchors/local dependencies, and basic CSS/offline dependency checks.
- **613 amortized traces** matched Python results, counted work, and code lines; **26,856 Python checks** covered examples and edge/random cases. Credit invariants passed JavaScript checks.
- **71 new + 78 earlier DOM/control checks** passed, including compatibility with Big-O/Arrays. The player's earlier Pause/Finished status-label bug is resolved.
- **Visual browser QA remains unverified.** Earlier browser discovery lacked an access host; native Chrome inspection stopped because tooling could not reliably verify its current URL. These were tooling limitations, not diagnosed site failures.
- Actual desktop/mobile rendering and cross-page persistence under `file://` still need real-browser verification. Storage-blocked fallback paths passed emulated checks; that is not an actual-browser persistence guarantee.
- There is no committed automated test suite or package/build configuration. These Windows scratch files are outside the repository, may disappear, and are not available by default in cloud sessions; recreate portable checks when absent:
  - `%TEMP%\dsa-big-o-qa-HohTYB\dom-check.cjs`
  - `%TEMP%\dsa-amortized-qa-4wnpHT\dom-amortized.cjs` (reuses the preceding harness)
  - `%TEMP%\dsa-amortized-qa-4wnpHT\cases.json` (exact Python/examples and trace test data)

## Resume checklist

1. On “next”, create complete `recursion.html` and `recursion.js`. Cover base cases (stopping rules), recursive calls, call frames, return unwinding, termination, and stack-space costs. Reuse labeled lanes for the call stack where suitable.
2. Then continue **How to approach a problem → Dynamic arrays → Strings**, skipping completed Arrays. Follow the remaining registry order and the finishing checklist in `AGENTS.md`.
3. Resolve the browser QA gaps when supported tooling is available. Consider moving useful temporary regression checks into a portable tracked harness without adding production dependencies.

Quick manual smoke test: double-click `index.html`. Arrays can insert/delete custom values; Big-O’s pair demo on `[2,2,7,9]` ends with 6 comparisons and 1 match. Amortized’s default eight appends end with 15 counted units and 9 credits left; its default counter takes 15 flips, and its queue sample takes 12 internal stack actions.
