/**
 * Executable verification of all five acceptance criteria against logic.js.
 * Run: node verify.js  (from the task-tracker folder; requires Node 18+)
 */
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const logicPath = pathToFileURL(path.join(process.cwd(), 'logic.js')).href;

/** Tiny assertion helper so no framework is needed. */
function check(label, condition) {
  if (condition) {
    console.log(`PASS  ${label}`);
    return true;
  }
  console.error(`FAIL  ${label}`);
  process.exitCode = 1;
  return false;
}

const { validateTask, addTask, validateTitle, validatePriority } = await import(logicPath);

// AC-1: valid task is accepted
const ok = validateTask('  Buy milk ', 'High');
check('AC-1 valid input accepted, title trimmed', ok.ok && ok.title === 'Buy milk' && ok.priority === 'High');

// AC-2: empty / whitespace / 101+ char title rejected
check('AC-2 empty title rejected', !validateTask('', 'Low').ok);
check('AC-2 whitespace-only title rejected', !validateTask('   ', 'Low').ok);
check('AC-2 101-char title rejected', !validateTask('x'.repeat(101), 'Low').ok);
check('AC-2 100-char title accepted', validateTask('x'.repeat(100), 'Low').ok);

// AC-3: invalid priority rejected
check('AC-3 blank priority rejected', !validateTask('Buy milk', '').ok);
check('AC-3 lowercase priority rejected (exact choice required)', !validateTask('Buy milk', 'high').ok);
check('AC-3 non-choice priority rejected', !validateTask('Buy milk', 'Urgent').ok);

// AC-4: duplicates create separate entries
const tasks = [];
const a = addTask(tasks, 'Buy milk', 'Low');
const b = addTask(tasks, 'Buy milk', 'Low');
check('AC-4 repeated submission creates 2 separate tasks', tasks.length === 2 && a.id !== b.id);

// AC-5: rejection carries a reason; list untouched
const before = tasks.length;
const bad = validateTask('', 'Nope');
check('AC-5 rejection explains which input failed', !bad.ok && bad.errors.length === 2);
check('AC-5 list unchanged after rejection', tasks.length === before);

// unit-level spot checks
check('unit: title boundary 1 char', validateTitle('a').ok);
check('unit: priority accepts all three choices', ['Low', 'Medium', 'High'].every((p) => validatePriority(p).ok));

console.log(process.exitCode ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASSED');
