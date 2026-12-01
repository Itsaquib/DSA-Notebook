# Lesson regression checks

Production remains plain files with no dependencies, install, or build step.

From the repository root, run `node tests/recursion-check.cjs` with Node.js and Python 3 on PATH. This executes the exact Python strings exported by the lesson, checks independent expected answers and edge cases for all five solved problems, and compares call counts, peak live frames, arithmetic counts, and relevant Python line execution with 132 recorded runs. It also checks snapshot independence, line ranges, and parser rejection cases.

Optional browser checks require Playwright available to Node and a Chromium executable. No package installation is needed for the production site. Start `python3 -m http.server 8765 --bind 127.0.0.1` from the repository root in one terminal, then run `node tests/recursion-browser.cjs` in another. Set `CHROMIUM_PATH` if the executable is not `/usr/bin/chromium`; set `DSA_SITE_URL` to use a different server URL (include the trailing slash). Screenshots are written to the operating system’s temporary directory.

Browser checks cover desktop/mobile, timers and player controls, input invalidation, empty/zero inputs, quiz retry/persistence, completion, theme, search, local anchors, unique IDs, earlier-player initialization, navigation, and blocked-storage fallback. External requests are blocked during the main browser context. The HTTP test does not prove `file://` behavior or storage sharing between local files; manually double-click `index.html` and repeat cross-page progress/quiz/theme checks in a browser allowing local files.

## Problem Solving

Run `node tests/problem-solving-check.cjs` for the new lesson’s independent Python answers, exact work-line counts, parser checks, snapshot independence, and all five solved-problem implementations. It also executes the static HTML Python example. The command requires only Node.js and Python 3.

With the same local server and optional Playwright/Chromium prerequisites above, run `node tests/problem-solving-browser.cjs`. It covers both pair-search algorithms, maximum subarray, invalid/empty/all-negative inputs, player controls, quiz/progress/theme persistence, earlier-page initialization, navigation, 390px/320px layouts, and blocked storage. It writes `problem-solving-desktop.png` and `problem-solving-mobile.png` to the operating system’s temporary directory. The main context blocks external requests; HTTP testing does not establish `file://` behavior.

## Dynamic Arrays

Run `node tests/dynamic-arrays-check.cjs` with Node.js and Python 3. It checks 266 sequences against the exact displayed Python class and independent list operations, including outputs, spare slots, shrink thresholds, copies, shifts, writes, allocated slots, peak buffer storage, and mutation code lines. All five solved problems and the HTML usage example also execute against independent answers; invalid indexes and empty pops must fail without mutation.

Using the same local server and Playwright/Chromium prerequisites above, run `node tests/dynamic-arrays-browser.cjs`. It covers all six operations, growth/shrink samples, empty/invalid commands, player controls/timers, the auto-following Python panel, quiz/progress/theme persistence, navigation, previous-player startup, 390px/320px layouts, textarea focus styling, and blocked storage. Screenshots named `dynamic-arrays-desktop.png`, `dynamic-arrays-desktop-player.png`, and `dynamic-arrays-mobile.png` go to the operating system’s temporary directory. External requests are blocked in its main context; direct local-file behavior still needs a browser permitting `file://`.

## Strings

Run `node tests/strings-check.cjs` with Node.js and Python 3. It compares the five exported algorithms with exact displayed Python and independent built-in results, including code-point indexes, negative/default slice bounds, comparison/copy/replacement counts, emoji, combining marks, empty input, and invalid arguments. Both approaches for all five solved problems and the static Python examples execute against independent answers.

Using the same server and Playwright/Chromium prerequisites above, run `node tests/strings-browser.cjs`. It covers all five operations, Unicode results, empty/invalid fields, input invalidation, controls/timers, quiz/progress/theme persistence, navigation, prior-player startup, 390px/320px layouts, text escaping, and blocked storage. Screenshots named `strings-desktop.png`, `strings-desktop-player.png`, and `strings-mobile.png` go to the operating system’s temporary directory. External requests are blocked in its main context; direct `file://` behavior remains a separate manual check.

## Linked Lists

Run `node tests/linked-lists-check.cjs` with Node.js and Python 3. It verifies all three exact displayed implementations against independent list-operation answers, node identities, endpoints, next/prev fields, bounded ring traversal, detached nodes, link-write/traversal counts, and mutation line sequences. It also runs both approaches for all five solved problems, testing identity-sensitive reuse, cycles, invalid arguments, complete k-groups, and the static usage example under all three classes. Node and nested result snapshots must be independent.

With the same local server and optional Playwright/Chromium prerequisites above, run `node tests/linked-lists-browser.cjs`. It covers editable operations, all three structures, actual rendered node/link fields and SVG edges, singleton/empty rings, reverse/backward traversal, invalid input, selected copyable code, code-panel following, controls/timers, the visibility-pause handler, quiz/progress/theme persistence, navigation, prior-player startup, 390px/320px layouts, and blocked storage. Screenshots named `linked-lists-desktop.png`, `linked-lists-desktop-player.png`, and `linked-lists-mobile.png` go to the operating system’s temporary directory. Main-context external requests are blocked; direct `file://` behavior still needs a browser permitting local files.
