/**
 * Pure task-tracker logic and validation — no DOM access here.
 * ES module so it works natively in the browser; Node tests load it with a tiny loader.
 */
const PRIORITIES = ['Low', 'Medium', 'High'];
const MIN_TITLE = 1;
const MAX_TITLE = 100;

/**
 * Validate a raw title.
 * @param {string} rawTitle
 * @returns {{ ok: true, title: string } | { ok: false, error: string }}
 */
function validateTitle(rawTitle) {
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
  if (title.length < MIN_TITLE || title.length > MAX_TITLE) {
    return { ok: false, error: 'Title must be 1–100 characters (after trimming).' };
  }
  return { ok: true, title };
}

/**
 * Validate a raw priority.
 * @param {string} rawPriority
 * @returns {{ ok: true, priority: string } | { ok: false, error: string }}
 */
function validatePriority(rawPriority) {
  const priority = typeof rawPriority === 'string' ? rawPriority.trim() : '';
  if (!PRIORITIES.includes(priority)) {
    return { ok: false, error: 'Priority must be Low, Medium, or High.' };
  }
  return { ok: true, priority };
}

/**
 * Validate both inputs together.
 * @returns {{ ok: true, title: string, priority: string } | { ok: false, errors: string[] }}
 */
function validateTask(rawTitle, rawPriority) {
  const titleResult = validateTitle(rawTitle);
  const priorityResult = validatePriority(rawPriority);
  const errors = [];
  if (!titleResult.ok) errors.push(titleResult.error);
  if (!priorityResult.ok) errors.push(priorityResult.error);
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, title: titleResult.title, priority: priorityResult.priority };
}

/**
 * Create a task object and append it to the task list.
 * Repeated calls with identical input create separate entries.
 * The id is derived from the current contents of `tasks`, so it stays unique
 * even if the array was mutated externally between calls.
 * @param {Array<{ id: number, title: string, priority: string }>} tasks
 * @param {string} title  pre-validated
 * @param {string} priority  pre-validated
 */
function addTask(tasks, title, priority) {
  const maxId = tasks.reduce((max, t) => Math.max(max, t.id), 0);
  const task = {
    id: maxId + 1,
    title,
    priority,
  };
  tasks.push(task);
  return task;
}

export { PRIORITIES, MIN_TITLE, MAX_TITLE, validateTitle, validatePriority, validateTask, addTask };
