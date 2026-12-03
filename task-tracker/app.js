/** Browser entry point: mounts the tracker when the DOM is ready.
 * ReadyState guard: type="module" scripts are deferred, but a cached/fast
 * load can still race DOMContentLoaded in some embedding contexts — check
 * document.readyState instead of relying on the event alone. */
import { initTaskTracker } from './ui.js';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initTaskTracker(document.body));
} else {
  initTaskTracker(document.body);
}
