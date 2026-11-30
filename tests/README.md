# Lesson regression checks

Production remains plain files with no dependencies, install, or build step.

From the repository root, run `node tests/recursion-check.cjs` with Node.js and Python 3 on PATH. This executes the exact Python strings exported by the lesson, checks independent expected answers and edge cases for all five solved problems, and compares call counts, peak live frames, arithmetic counts, and relevant Python line execution with 132 recorded runs. It also checks snapshot independence, line ranges, and parser rejection cases.

Optional browser checks require Playwright available to Node and a Chromium executable. No package installation is needed for the production site. Start `python3 -m http.server 8765 --bind 127.0.0.1` from the repository root in one terminal, then run `node tests/recursion-browser.cjs` in another. Set `CHROMIUM_PATH` if the executable is not `/usr/bin/chromium`; set `DSA_SITE_URL` to use a different server URL (include the trailing slash). Screenshots are written to the operating system’s temporary directory.

Browser checks cover desktop/mobile, timers and player controls, input invalidation, empty/zero inputs, quiz retry/persistence, completion, theme, search, local anchors, unique IDs, earlier-player initialization, navigation, and blocked-storage fallback. External requests are blocked during the main browser context. The HTTP test does not prove `file://` behavior or storage sharing between local files; manually double-click `index.html` and repeat cross-page progress/quiz/theme checks in a browser allowing local files.

## Problem Solving

Run `node tests/problem-solving-check.cjs` for the new lesson’s independent Python answers, exact work-line counts, parser checks, snapshot independence, and all five solved-problem implementations. It also executes the static HTML Python example. The command requires only Node.js and Python 3.

With the same local server and optional Playwright/Chromium prerequisites above, run `node tests/problem-solving-browser.cjs`. It covers both pair-search algorithms, maximum subarray, invalid/empty/all-negative inputs, player controls, quiz/progress/theme persistence, earlier-page initialization, navigation, 390px/320px layouts, and blocked storage. It writes `problem-solving-desktop.png` and `problem-solving-mobile.png` to the operating system’s temporary directory. The main context blocks external requests; HTTP testing does not establish `file://` behavior.
