/**
 * UI wiring for the Task Tracker. Imports pure logic from logic.js.
 * All feedback is inline text; no raw exceptions reach the user.
 */
import { validateTask, addTask } from './logic.js';

/** @param {Array<{ id: number, title: string, priority: string }>} tasks */
function renderTasks(tasks, listEl) {
  listEl.textContent = '';
  if (tasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No tasks yet.';
    listEl.appendChild(empty);
    return;
  }
  for (const task of tasks) {
    const item = document.createElement('li');
    item.className = 'task';
    item.dataset.id = String(task.id);

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const badge = document.createElement('span');
    badge.className = `badge badge-${task.priority.toLowerCase()}`;
    badge.textContent = task.priority;

    item.appendChild(title);
    item.appendChild(badge);
    listEl.appendChild(item);
  }
}

function setFeedback(feedbackEl, messages, isError) {
  feedbackEl.textContent = messages.join(' ');
  feedbackEl.classList.toggle('error', isError);
  feedbackEl.classList.toggle('success', !isError);
}

/**
 * Wire the form to the task list.
 * @param {HTMLElement} root container holding the form, list and feedback nodes
 */
function initTaskTracker(root) {
  const form = root.querySelector('#task-form');
  const titleInput = root.querySelector('#title');
  const prioritySelect = root.querySelector('#priority');
  const listEl = root.querySelector('#task-list');
  const feedbackEl = root.querySelector('#feedback');

  const tasks = [];

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = validateTask(titleInput.value, prioritySelect.value);
    if (!result.ok) {
      setFeedback(feedbackEl, result.errors, true);
      return;
    }

    const task = addTask(tasks, result.title, result.priority);
    renderTasks(tasks, listEl);
    setFeedback(feedbackEl, [`Task #${task.id} added: "${task.title}" (${task.priority}).`], false);
    form.reset();
    titleInput.focus();
  });
}

export { initTaskTracker };
