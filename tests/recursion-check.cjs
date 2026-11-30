/* Run from any directory: node tests/recursion-check.cjs. Requires Python 3, no npm install. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const assert = require('node:assert/strict'), { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const sandbox = { window: {}, document: { readyState: 'loading', addEventListener() {} } };
vm.runInNewContext(fs.readFileSync(path.join(root, 'recursion.js'), 'utf8'), sandbox);
const lesson = sandbox.window.RecursionLesson;
let checks = 0;
function check(value) { assert.ok(value); checks++; }
for (const invalid of ['', '-1', '1.2', '11', 'NaN', '1e1']) assert.throws(() => lesson.parseInteger(invalid));
for (const invalid of ['', '1,,', '[1', '100', '1.5', '[] x']) assert.throws(() => lesson.parseArray(invalid));
assert.deepEqual(Array.from(lesson.parseArray('[]')), []);
assert.deepEqual(Array.from(lesson.parseArray('[3, -2, 5]')), [3,-2,5]);
let seed = 42;
function random(n) { seed = (1664525 * seed + 1013904223) >>> 0; return seed % n; }
const cases = [];
for (const name of ['factorial', 'fibonacci']) for (let n = 0; n <= 10; n++) cases.push([name, n]);
for (let n = 0; n <= 10; n++) for (let r = 0; r < 10; r++) cases.push(['sum', Array.from({length:n}, () => random(199)-99)]);
const traces = cases.map(([name, input]) => {
  const algorithm = lesson.algorithms[name], steps = algorithm.record(input);
  check(steps.length > 0);
  for (const step of steps) {
    check(step.line >= 1 && step.line <= algorithm.code.length);
    check(step.lanes[1].values.length <= step.peak);
  }
  const last = steps.at(-1);
  check(last.lanes[1].values.length === 0);
  // Every snapshot must survive edits to another snapshot without sharing state.
  if (steps.length > 1) {
    const before = JSON.stringify(steps[1]);
    steps[0].lanes[1].values.push('test mutation');
    check(JSON.stringify(steps[1]) === before);
  }
  return { name, input, result:last.result, calls:last.calls, peak:last.peak, work:last.work };
});
const payload = JSON.stringify({ traces, solutions: lesson.solutions, algorithms: Object.fromEntries(Object.entries(lesson.algorithms).map(([k,v]) => [k,v.code.join('\n')])) });
const python = spawnSync('python3', [path.join(__dirname, 'recursion-python.py')], { input:payload, encoding:'utf8' });
process.stdout.write(python.stdout); process.stderr.write(python.stderr);
assert.equal(python.status, 0, 'Displayed Python checks failed');
console.log(`${traces.length} traces and ${checks} JavaScript invariants passed; parser rejection cases passed.`);
