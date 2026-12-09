/* The single source of truth for the roadmap. Add each finished lesson here. */
(() => {
  'use strict';
  const groups = [
    { name: 'Basics', note: 'Learn how to think about a problem.', topics: [
      ['big-o', 'Time & space complexity (Big-O)', true], ['amortized-analysis', 'Amortized analysis', true],
      ['recursion', 'Recursion', true], ['problem-solving', 'How to approach a problem', true]
    ] },
    { name: 'Linear structures', note: 'Put data in order. Find your footing.', topics: [
      ['arrays', 'Arrays', true], ['dynamic-arrays', 'Dynamic arrays', true], ['strings', 'Strings', true],
      ['linked-lists', 'Singly, doubly & circular linked lists', true], ['stacks', 'Stacks', true],
      ['queues', 'Queues', true], ['circular-queue', 'Circular queue', true], ['deque', 'Deque', true]
    ] },
    { name: 'Hashing', note: 'Find things without checking every drawer.', topics: [
      ['hash-tables', 'Hash tables & collision handling', true], ['maps', 'Maps', true], ['sets', 'Sets', true]
    ] },
    { name: 'Searching & sorting', note: 'Find the needle. Organize the haystack.', topics: [
      ['linear-search', 'Linear search', true], ['binary-search', 'Binary search', true],
      ['binary-search-answer', 'Binary search on the answer', true], ['bubble-sort', 'Bubble sort', true],
      ['selection-sort', 'Selection sort', true], ['insertion-sort', 'Insertion sort', true],
      ['merge-sort', 'Merge sort', true], ['quick-sort', 'Quicksort', true], ['heap-sort', 'Heapsort', true],
      ['counting-sort', 'Counting sort', true], ['radix-sort', 'Radix sort', true], ['bucket-sort', 'Bucket sort', true],
      ['quickselect', 'Quickselect', true]
    ] },
    { name: 'Trees', note: 'Meet data with branches.', topics: [
      ['binary-trees', 'Binary trees & traversals', true], ['bst', 'Binary search trees', true],
      ['avl', 'AVL trees', true], ['red-black', 'Red-Black trees', true], ['b-trees', 'B & B+ trees', true],
      ['heaps', 'Heaps & priority queues', true], ['tries', 'Tries', true],
      ['segment-tree', 'Segment tree', true], ['fenwick-tree', 'Fenwick tree', true]
    ] },
    { name: 'Graphs', note: 'Connect cities, friends, and ideas.', topics: [
      ['graph-representations', 'Graph representations', true], ['bfs', 'Breadth-first search (BFS)', true],
      ['dfs', 'Depth-first search (DFS)', true], ['cycle-detection', 'Cycle detection', true],
      ['topological-sort', 'Topological sort', true], ['bipartite', 'Bipartite check', true],
      ['dijkstra', 'Dijkstra', true], ['bellman-ford', 'Bellman-Ford', true], ['floyd-warshall', 'Floyd-Warshall', true],
      ['zero-one-bfs', '0-1 BFS', true], ['a-star', 'A* search', true], ['union-find', 'Union-Find', true],
      ['kruskal', 'Kruskal', true], ['prim', 'Prim', true], ['scc', 'Strongly connected components', true],
      ['bridges', 'Bridges & articulation points', true]
    ] },
    { name: 'Problem-solving techniques', note: 'Build a toolkit for unfamiliar questions.', topics: [
      ['divide-conquer', 'Divide and conquer', true], ['backtracking', 'Backtracking', true], ['greedy', 'Greedy', true],
      ['dp-1d', 'Dynamic programming: 1D', true], ['dp-grid', 'DP: grids', true], ['dp-knapsack', 'DP: knapsack', true],
      ['dp-lcs', 'DP: longest common subsequence', true], ['dp-edit-distance', 'DP: edit distance', true],
      ['dp-lis', 'DP: longest increasing subsequence', true], ['dp-interval', 'DP: intervals', true],
      ['dp-tree', 'DP: trees', true], ['dp-bitmask', 'DP: bitmasks', true], ['dp-digit', 'DP: digits', true],
      ['bit-manipulation', 'Bit manipulation', true], ['math-gcd', 'Math: GCD', true], ['math-sieve', 'Math: sieve', true],
      ['math-modular', 'Math: modular arithmetic', true], ['math-fast-power', 'Math: fast power', true],
      ['math-combinatorics', 'Math: combinatorics', true], ['kmp', 'String matching: KMP', true],
      ['rabin-karp', 'String matching: Rabin-Karp', true], ['z-algorithm', 'String matching: Z-algorithm', true],
      ['manacher', 'String matching: Manacher', true]
    ] },
    { name: 'Interview patterns', note: 'Recognize the shape of a solution.', topics: [
      ['two-pointers', 'Two pointers', true], ['sliding-window', 'Sliding window', true],
      ['fast-slow', 'Fast & slow pointers', true], ['prefix-sum', 'Prefix sum', true],
      ['merge-intervals', 'Merge intervals', true], ['cyclic-sort', 'Cyclic sort', true],
      ['list-reversal', 'Linked list reversal', true], ['monotonic-stack', 'Monotonic stack', true],
      ['monotonic-queue', 'Monotonic queue', true], ['top-k', 'Top-K', true], ['two-heaps', 'Two heaps', true],
      ['k-way-merge', 'K-way merge', true], ['line-sweep', 'Line sweep', true]
    ] },
    { name: 'Advanced & final prep', note: 'Connect the pieces. Practice speaking clearly.', topics: [
      ['lru', 'LRU cache', true], ['lfu', 'LFU cache', true], ['skip-list', 'Skip list', true],
      ['bloom-filter', 'Bloom filter', true], ['sparse-table', 'Sparse table', true],
      ['mock-interviews', 'Mock interviews', true], ['thinking-aloud', 'Thinking out loud', true],
      ['cheat-sheet', 'Master cheat sheet', true], ['study-plan-8', '8-week study plan', true],
      ['study-plan-12', '12-week study plan', true]
    ] }
  ];
  const topics = groups.flatMap((group, groupIndex) => group.topics.map(([id, title, ready = false]) =>
    ({ id, title, ready, group: group.name, groupIndex })));
  const escape = (value) => String(value).replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const storage = {
    read(key, fallback) { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
    write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
  };
  let stored = storage.read('dsa-progress-v1', {});
  let progress = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  const isDone = id => progress[id] === true;
  window.DSA = { groups, topics, escape, storage, isDone };

  function topicItem(topic) {
    return topic.ready
      ? `<a class="topic-link ${topic.id === document.body.dataset.page ? 'active' : ''}" href="${topic.id}.html" ${topic.id === document.body.dataset.page ? 'aria-current="page"' : ''}><span class="topic-icon">${isDone(topic.id) ? '✓' : '◇'}</span><span>${escape(topic.title)}</span><span class="ready-mark">Ready</span></a>`
      : `<div class="topic-link unavailable" aria-disabled="true"><span class="topic-icon">·</span><span>${escape(topic.title)}</span><span class="soon-label">Coming soon</span></div>`;
  }

  function renderSidebar(query = '') {
    const container = document.getElementById('topic-list');
    if (!container) return;
    const term = query.toLowerCase().trim();
    const current = topics.find(topic => topic.id === document.body.dataset.page);
    let matches = 0;
    container.innerHTML = groups.map((group, index) => {
      const filtered = topics.filter(topic => topic.groupIndex === index &&
        `${topic.title} ${group.name}`.toLowerCase().includes(term));
      matches += filtered.length;
      if (!filtered.length) return '';
      const open = term || current?.groupIndex === index || (!current && index < 2);
      return `<details class="nav-group" ${open ? 'open' : ''}><summary>${escape(group.name)}<span>${filtered.length}</span></summary>${filtered.map(topicItem).join('')}</details>`;
    }).join('') || '<p class="search-empty">No topics found. Try “tree” or “search”.</p>';
    document.getElementById('search-status').textContent = term ? `${matches} matching topics` : '';
  }

  function renderProgress() {
    const completed = topics.filter(topic => topic.ready && isDone(topic.id)).length;
    const percent = Math.round(completed / topics.length * 100);
    document.querySelectorAll('[data-progress-label]').forEach(node => node.textContent = `${completed} / ${topics.length} lessons`);
    document.querySelectorAll('[data-progress-bar]').forEach(node => { node.style.width = `${percent}%`; });
    document.querySelectorAll('[data-ready-count]').forEach(node => node.textContent = topics.filter(topic => topic.ready).length);
    document.querySelectorAll('[data-topic-count]').forEach(node => node.textContent = topics.length);
    const button = document.getElementById('complete-lesson');
    if (button) {
      const done = isDone(document.body.dataset.page);
      button.textContent = done ? '✓ Completed · mark unfinished' : 'Mark lesson complete';
      button.setAttribute('aria-pressed', String(done));
    }
    document.querySelectorAll('[data-roadmap-status]').forEach(node => {
      node.textContent = isDone(node.dataset.roadmapStatus) ? 'Completed' : 'Start lesson';
    });
  }

  function renderRoadmap() {
    const roadmap = document.getElementById('roadmap-grid');
    if (!roadmap) return;
    roadmap.innerHTML = groups.map((group, index) => {
      const lessons = topics.filter(topic => topic.groupIndex === index);
      return `<article class="roadmap-card" style="--chapter-hue:${[256,174,34,340,208,274,148,24,224][index]}"><div class="roadmap-top"><span class="chapter-number">${String(index + 1).padStart(2, '0')}</span><span class="eyebrow">${lessons.length} lessons</span></div><h3>${escape(group.name)}</h3><p>${escape(group.note)}</p><details ${index === 1 ? 'open' : ''}><summary>Explore topics</summary><ul class="roadmap-topics">${lessons.map(topic => `<li>${topic.ready ? `<a href="${topic.id}.html">${escape(topic.title)}<span class="badge ready" data-roadmap-status="${topic.id}">${isDone(topic.id) ? 'Completed' : 'Start lesson'}</span></a>` : `<span>${escape(topic.title)} <small>Coming soon</small></span>`}</li>`).join('')}</ul></details></article>`;
    }).join('');
  }

  function renderLessonNav() {
    const holder = document.getElementById('lesson-navigation');
    const index = topics.findIndex(topic => topic.id === document.body.dataset.page);
    if (!holder || index < 0) return;
    function item(topic, label) {
      if (!topic) return `<a class="lesson-nav-item" href="index.html"><small>${label}</small><strong>Learning roadmap</strong></a>`;
      return topic.ready
        ? `<a class="lesson-nav-item" href="${topic.id}.html"><small>${label}</small><strong>${escape(topic.title)}</strong></a>`
        : `<div class="lesson-nav-item unavailable" aria-disabled="true"><small>${label} · Coming soon</small><strong>${escape(topic.title)}</strong></div>`;
    }
    holder.innerHTML = item(topics[index - 1], 'Previous in syllabus') + item(topics[index + 1], 'Next in syllabus');
  }

  function boot() {
    const page = document.body.dataset.page;
    document.getElementById('sidebar').innerHTML = `<a href="index.html" class="brand" aria-label="DSA Fieldnotes home"><span class="brand-symbol">d.</span><span>DSA<span class="brand-light"> / fieldnotes</span></span></a><div class="sidebar-progress"><div class="progress-heading"><span>Your journey</span><span data-progress-label></span></div><div class="progress-track"><span data-progress-bar></span></div><p>One small win at a time.</p></div><label class="search-label" for="topic-search">Find a topic</label><div class="search-box"><span aria-hidden="true">⌕</span><input id="topic-search" type="search" placeholder="Search the syllabus…" autocomplete="off"></div><p id="search-status" class="sr-only" role="status"></p><a href="index.html" class="home-link ${page === 'home' ? 'active' : ''}">▦ &nbsp; Learning roadmap</a><nav id="topic-list" aria-label="Syllabus"></nav><div class="sidebar-footer">BUILT FOR YOUR NEXT “AHA!”<br><span>Python · Beginner friendly</span></div>`;
    document.getElementById('topbar').innerHTML = `<button class="icon-button menu-toggle" id="menu-toggle" aria-label="Open syllabus" aria-controls="sidebar" aria-expanded="false">☰</button><div class="breadcrumb"><a href="index.html">Your learning space</a><span>/</span><strong>${page === 'home' ? 'Overview' : topics.find(topic => topic.id === page)?.title || 'Lesson'}</strong></div><div class="topbar-end"><span class="python-label"><span aria-hidden="true">◈</span> Python edition</span><button class="icon-button" id="theme-toggle" aria-label="Switch color theme"></button></div>`;
    const initialTheme = storage.read('dsa-theme-v1', null);
    const theme = initialTheme === 'light' || initialTheme === 'dark' ? initialTheme : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    function setTheme(value) {
      document.documentElement.dataset.theme = value;
      const button = document.getElementById('theme-toggle');
      button.textContent = value === 'dark' ? '☀' : '☾';
      button.setAttribute('aria-label', `Switch to ${value === 'dark' ? 'light' : 'dark'} mode`);
    }
    setTheme(theme);
    document.getElementById('theme-toggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(next); storage.write('dsa-theme-v1', next);
    });
    const menu = document.getElementById('menu-toggle');
    const closeMenu = () => { document.body.classList.remove('menu-open'); menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open'); menu.setAttribute('aria-expanded', String(open));
      if (open) document.getElementById('topic-search').focus();
    });
    document.getElementById('sidebar-scrim').addEventListener('click', closeMenu);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); menu.focus(); } });
    document.getElementById('topic-search').addEventListener('input', event => renderSidebar(event.target.value));
    document.getElementById('complete-lesson')?.addEventListener('click', () => {
      progress[page] = !isDone(page);
      const saved = storage.write('dsa-progress-v1', progress);
      document.getElementById('completion-status').textContent = saved
        ? (isDone(page) ? 'Nice work! Your progress is saved in this browser.' : 'Marked unfinished. You can revisit any time.')
        : 'Updated for this visit. This browser blocked saving; try allowing local storage.';
      renderProgress(); renderSidebar(document.getElementById('topic-search').value);
    });
    renderSidebar(); renderRoadmap(); renderProgress(); renderLessonNav();
    window.addEventListener('storage', event => {
      if (event.key === 'dsa-progress-v1') {
        stored = storage.read('dsa-progress-v1', {});
        progress = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
        renderProgress(); renderSidebar(document.getElementById('topic-search').value);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
