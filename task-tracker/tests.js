/**
 * Test cases for the Task Tracker — executable, so observed results are real.
 * Run: node tests.js  (from the task-tracker folder)
 *
 * Each case records: id, category, input, expected, observed, pass/fail.
 * The summary table is printed at the end for direct inclusion in docs/test_cases.md.
 *
 * Cases T01–T12 are browser-independent (validated against logic.js here).
 * Cases T13–T15 need a real browser DOM and are listed in docs/test_cases.md
 * as manual-verification cases; they are NOT counted as executed here.
 */
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const { validateTask, validateTitle, validatePriority, addTask } = await import(
  pathToFileURL(path.join(process.cwd(), 'logic.js')).href
);

/** @type {Array<{id:string, category:string, input:string, expected:string, observed:string, pass:boolean, layer:string}>} */
const results = [];

function record(id, category, layer, input, expected, observed, pass) {
  results.push({ id, category, layer, input, expected, observed, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id} [${category}] ${input}`);
  if (!pass) console.error(`      expected: ${expected}\n      observed: ${observed}`);
}

// --- T01 normal: valid task accepted, title trimmed (AC-1)
{
  const r = validateTask('  Buy milk ', 'High');
  record('T01', 'normal', 'code (logic.js)', '"  Buy milk " + High',
    'ok, title "Buy milk", priority High',
    JSON.stringify(r),
    r.ok && r.title === 'Buy milk' && r.priority === 'High');
}

// --- T02 normal: every allowed priority accepted (AC-1)
{
  const okAll = ['Low', 'Medium', 'High'].every((p) => validateTask('Task', p).ok);
  record('T02', 'normal', 'code (logic.js)', 'Task + each of Low/Medium/High',
    'all three accepted', okAll ? 'all three accepted' : 'some rejected', okAll);
}

// --- T03 boundary: 1-char title (AC-1)
{
  const r = validateTitle('a');
  record('T03', 'boundary', 'code (logic.js)', '"a"', 'accepted', JSON.stringify(r), r.ok);
}

// --- T04 boundary: exactly 100 chars accepted (AC-1/AC-2)
{
  const r = validateTitle('x'.repeat(100));
  record('T04', 'boundary', 'code (logic.js)', '100 × "x"', 'accepted', JSON.stringify(r), r.ok);
}

// --- T05 boundary: 101 chars rejected (AC-2)
{
  const r = validateTitle('x'.repeat(101));
  record('T05', 'boundary', 'code (logic.js)', '101 × "x"',
    'rejected: "Title must be 1–100 characters (after trimming)."',
    JSON.stringify(r), !r.ok && /1–100/.test(r.error));
}

// --- T06 invalid: empty and whitespace-only titles (AC-2)
{
  const empty = validateTask('', 'Low');
  const ws = validateTask('   ', 'Low');
  const tabNl = validateTask('\t\n', 'Low');
  const allRejected = !empty.ok && !ws.ok && !tabNl.ok;
  record('T06', 'invalid', 'code (logic.js)', '"", "   ", "\\t\\n" (each with Low)',
    'all rejected with title error', allRejected ? 'all rejected' : JSON.stringify({ empty, ws, tabNl }), allRejected);
}

// --- T07 invalid: priority not an exact choice (AC-3)
{
  const blank = validatePriority('');
  const lower = validatePriority('high');
  const foreign = validatePriority('Urgent');
  const nonString = validatePriority({});
  const allRejected = !blank.ok && !lower.ok && !foreign.ok && !nonString.ok;
  record('T07', 'invalid', 'code (logic.js)', '"", "high", "Urgent", {}',
    'all rejected with priority error',
    allRejected ? 'all rejected' : JSON.stringify({ blank, lower, foreign, nonString }), allRejected);
}

// --- T08 invalid: non-string / null inputs rejected safely, no exception (AC-5)
{
  let threw = false;
  let safe = false;
  try {
    const a = validateTask(123, 'Low');
    const b = validateTask(null, 'Low');
    const c = validateTask('Ok', {});
    safe = !a.ok && !b.ok && !c.ok;
  } catch {
    threw = true;
  }
  record('T08', 'error', 'code (logic.js)', '123/null as title; {} as priority',
    'rejected safely, no exception', threw ? 'exception thrown' : safe ? 'all rejected safely' : 'unexpected accept', !threw && safe);
}

// --- T09 repeated: identical valid submissions create 2 separate tasks (AC-4)
{
  const tasks = [];
  const a = addTask(tasks, 'Buy milk', 'Low');
  const b = addTask(tasks, 'Buy milk', 'Low');
  record('T09', 'repeated', 'code (logic.js)', 'addTask("Buy milk","Low") ×2',
    '2 entries, distinct ids, same title/priority',
    `count=${tasks.length}, ids=${a.id},${b.id}`,
    tasks.length === 2 && a.id !== b.id && a.title === b.title && a.priority === b.priority);
}

// --- T10 repeated: sequential adds keep unique increasing ids (AC-4)
{
  const tasks = [];
  const ids = [];
  for (let i = 0; i < 5; i++) ids.push(addTask(tasks, `T${i}`, 'Medium').id);
  record('T10', 'repeated', 'code (logic.js)', '5 sequential adds',
    'ids 1..5 unique', `ids=${ids.join(',')}`,
    ids.join(',') === '1,2,3,4,5');
}

// --- T10b regression: id stays unique after external mutation (post-fix F-03)
{
  const tasks = [];
  addTask(tasks, 'first', 'Low');
  tasks.pop(); // hostile/buggy external mutation removes the last task
  tasks[0] = { id: 7, title: 'ghost', priority: 'Low' }; // simulates a removed-but-once-lower id scenario
  const second = addTask(tasks, 'second', 'Low');
  record('T10b', 'repeated', 'code (logic.js)', 'add, mutate array to hold id 7, add again',
    'new id (8) is above the highest existing id, no collision',
    `id=${second.id}, tasks=${tasks.length}`,
    second.id === 8 && tasks.length === 2);
}

// --- T11 error: rejected input reports every failure together (AC-5)
{
  const r = validateTask('', 'Nope');
  record('T11', 'error', 'code (logic.js)', '"" + "Nope"',
    'ok=false, both errors reported',
    JSON.stringify(r.errors),
    !r.ok && r.errors.length === 2);
}

// --- T12 error: internal spaces preserved after trimming (normal/edge hybrid)
{
  const r = validateTask('  a   b  ', 'Low');
  record('T12', 'boundary', 'code (logic.js)', '"  a   b  "',
    'ok, title "a   b" (internal spacing kept)', JSON.stringify(r.title),
    r.ok && r.title === 'a   b');
}

// --- F-01 regression: HTML maxlength now matches the 100-char rule
{
  const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  const m = html.match(/id="title"[^>]*maxlength="(\d+)"/);
  record('F-01', 'error', 'code (index.html)', 'input#title maxlength attribute',
    'maxlength="100" (matches the title rule)', `maxlength=${m ? m[1] : 'missing'}`,
    !!m && m[1] === '100');
}
const executed = results.filter((r) => r.layer.startsWith('code'));
const failed = executed.filter((r) => !r.pass);
console.log(`\nExecuted: ${executed.length}, Passed: ${executed.length - failed.length}, Failed: ${failed.length}`);
console.log('Browser-only cases T13–T15 are documented in docs/test_cases.md and require manual execution.');
process.exit(failed.length > 0 ? 1 : 0);
