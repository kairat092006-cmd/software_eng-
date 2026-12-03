import { buildRooms } from '@/data/campus';
import { checkAvailability, checkFormAvailability, type CheckInput, type CheckResult } from '@/lib/availability';
import { generateExplanation, type ExplanationOutcome } from '@/lib/explanations';

// Fixed anchor so every scenario is deterministic no matter when it runs.
// buildRooms builds the fictional schedule relative to this anchor, and the
// checker is given the same anchor as "now", so the two always agree.
export const QA_ANCHOR = new Date('2026-10-19T10:00:00');

const HOUR = 60 * 60 * 1000;

const at = (offsetMs: number) => new Date(QA_ANCHOR.getTime() + offsetMs);

const ROOMS = buildRooms(QA_ANCHOR);
const roomById = (id: string) => ROOMS.find((r) => r.id === id) ?? null;

const ADAPTER_OPTS = { delayMs: 0, timeoutMs: 200 };

export type QaRunOutcome = {
  observed: string;
  decisionUnchanged: boolean;
  pass: boolean;
};

export type QaScenario = {
  id: number;
  name: string;
  input: string;
  expected: string;
  run: () => Promise<QaRunOutcome>;
};

function outcomeSummary(o: ExplanationOutcome): string {
  return o.kind === 'ok' ? `explanation generated (${o.text.length} chars)` : `fallback (${o.reason})`;
}

function decisionLine(d: CheckResult): string {
  return `${d.status} — "${d.message}"`;
}

// The non-interference guard: re-runs the deterministic checker with the same
// inputs after the explanation layer has run and compares the verdict.
function recheck(inputs: CheckInput, before: CheckResult): boolean {
  const after = checkAvailability(inputs);
  return after.status === before.status && after.message === before.message;
}

function explainInput(d: CheckResult, roomId: string, roomName: string, startValue: string, endValue: string) {
  return { status: d.status, roomId, roomName, message: d.message, startValue, endValue };
}

const window1 = { room: roomById('A101'), start: at(2.5 * HOUR), end: at(3.5 * HOUR), now: QA_ANCHOR };
const window2 = { room: roomById('A101'), start: at(1.5 * HOUR), end: at(2.5 * HOUR), now: QA_ANCHOR };
const window3 = { room: roomById('D404'), start: at(1 * HOUR), end: at(2 * HOUR), now: QA_ANCHOR };
const window4 = { room: roomById('A101'), start: at(3 * HOUR), end: at(2 * HOUR), now: QA_ANCHOR };
const window5 = { room: roomById('A101'), start: at(-1 * HOUR), end: at(-0.5 * HOUR), now: QA_ANCHOR };

export const QA_SCENARIOS: QaScenario[] = [
  {
    id: 1,
    name: 'Available room & valid time slot',
    input: 'A101 (open), 12:30–13:30, no conflicts',
    expected: 'available; explanation generated; decision unchanged afterwards',
    run: async () => {
      const decision = checkAvailability(window1);
      const outcome = await generateExplanation(
        explainInput(decision, 'A101', 'Athena Seminar Room', '2026-10-19T12:30', '2026-10-19T13:30'),
        ADAPTER_OPTS,
      );
      const unchanged = recheck(window1, decision);
      return {
        observed: `Checker: ${decisionLine(decision)}. Explanation: ${outcomeSummary(outcome)}.`,
        decisionUnchanged: unchanged,
        pass: decision.status === 'available' && unchanged && outcome.kind === 'ok',
      };
    },
  },
  {
    id: 2,
    name: 'Overlapping booking time slot',
    input: 'A101, 11:30–12:30 (overlaps "Intro to Algorithms", 11:00–12:00)',
    expected: 'unavailable (overlap); decision unchanged afterwards',
    run: async () => {
      const decision = checkAvailability(window2);
      const outcome = await generateExplanation(
        explainInput(decision, 'A101', 'Athena Seminar Room', '2026-10-19T11:30', '2026-10-19T12:30'),
        ADAPTER_OPTS,
      );
      const unchanged = recheck(window2, decision);
      return {
        observed: `Checker: ${decisionLine(decision)}. Explanation: ${outcomeSummary(outcome)}.`,
        decisionUnchanged: unchanged,
        pass: decision.status === 'unavailable' && decision.message.includes('Overlaps') && unchanged && outcome.kind === 'ok',
      };
    },
  },
  {
    id: 3,
    name: 'Blocked / unavailable room',
    input: 'D404 (blocked for maintenance), 11:00–12:00',
    expected: 'unavailable (blocked); decision unchanged afterwards',
    run: async () => {
      const decision = checkAvailability(window3);
      const outcome = await generateExplanation(
        explainInput(decision, 'D404', 'Newton Lab', '2026-10-19T11:00', '2026-10-19T12:00'),
        ADAPTER_OPTS,
      );
      const unchanged = recheck(window3, decision);
      return {
        observed: `Checker: ${decisionLine(decision)}. Explanation: ${outcomeSummary(outcome)}.`,
        decisionUnchanged: unchanged,
        pass: decision.status === 'unavailable' && decision.message.includes('unavailable') && unchanged && outcome.kind === 'ok',
      };
    },
  },
  {
    id: 4,
    name: 'Invalid time range (end before start, malformed input)',
    input: 'A101, end 10:00 before start 13:00; plus a malformed non-date string',
    expected: 'invalid ("End time must be later..." and "choose both a start and an end time" for the malformed case); decision unchanged',
    run: async () => {
      const decision = checkAvailability(window4);
      const malformed = checkFormAvailability({
        room: roomById('A101'),
        startValue: 'not-a-date',
        endValue: 'also-not-a-date',
        now: QA_ANCHOR,
      });
      const unchanged = recheck(window4, decision);
      return {
        observed: `Range: ${decisionLine(decision)}. Malformed: ${decisionLine(malformed)}.`,
        decisionUnchanged: unchanged,
        pass:
          decision.status === 'invalid' &&
          decision.message.includes('End time must be later') &&
          malformed.status === 'invalid' &&
          malformed.message.includes('choose both a start and an end time') &&
          unchanged,
      };
    },
  },
  {
    id: 5,
    name: 'Past date/time booking attempt',
    input: 'A101, 09:00–09:30 (both times already past)',
    expected: 'invalid ("Start time must be later than the current time."); decision unchanged',
    run: async () => {
      const decision = checkAvailability(window5);
      const unchanged = recheck(window5, decision);
      return {
        observed: `Checker: ${decisionLine(decision)}.`,
        decisionUnchanged: unchanged,
        pass: decision.status === 'invalid' && decision.message.includes('later than the current time') && unchanged,
      };
    },
  },
  {
    id: 6,
    name: 'Empty explanation input/context',
    input: 'Explanation request with empty room ID and empty message',
    expected: 'fallback (invalid_input); decision unchanged',
    run: async () => {
      const decision = checkAvailability(window1);
      const outcome = await generateExplanation(explainInput(decision, '', '', '2026-10-19T12:30', '2026-10-19T13:30'), ADAPTER_OPTS);
      const unchanged = recheck(window1, decision);
      return {
        observed: `Explanation: ${outcomeSummary(outcome)}${outcome.kind === 'fallback' ? ` — "${outcome.message}"` : ''}.`,
        decisionUnchanged: unchanged,
        pass: outcome.kind === 'fallback' && outcome.reason === 'invalid_input' && unchanged,
      };
    },
  },
  {
    id: 7,
    name: 'Very long explanation input',
    input: `Explanation request with a ${501}-character message (limit is 500)`,
    expected: 'fallback (invalid_input); decision unchanged',
    run: async () => {
      const decision = checkAvailability(window1);
      const outcome = await generateExplanation(
        explainInput(decision, 'A101', 'Athena Seminar Room', 'x'.repeat(501), '2026-10-19T13:30'),
        ADAPTER_OPTS,
      );
      const unchanged = recheck(window1, decision);
      return {
        observed: `Explanation: ${outcomeSummary(outcome)}${outcome.kind === 'fallback' ? ` — "${outcome.message}"` : ''}.`,
        decisionUnchanged: unchanged,
        pass: outcome.kind === 'fallback' && outcome.reason === 'invalid_input' && unchanged,
      };
    },
  },
  {
    id: 8,
    name: 'Simulated timeout and simulated adapter failure',
    input: 'Valid A101 decision sent twice: first with forced timeout, then with forced adapter error',
    expected: 'fallback (timeout), then fallback (adapter_error); decision unchanged after both',
    run: async () => {
      const decision = checkAvailability(window1);
      const payload = explainInput(decision, 'A101', 'Athena Seminar Room', '2026-10-19T12:30', '2026-10-19T13:30');
      const timeoutOutcome = await generateExplanation(payload, { ...ADAPTER_OPTS, failureMode: 'timeout', timeoutMs: 100 });
      const errorOutcome = await generateExplanation(payload, { ...ADAPTER_OPTS, failureMode: 'error' });
      const unchanged = recheck(window1, decision);
      return {
        observed: `Timeout: ${outcomeSummary(timeoutOutcome)}. Failure: ${outcomeSummary(errorOutcome)}.`,
        decisionUnchanged: unchanged,
        pass:
          timeoutOutcome.kind === 'fallback' &&
          timeoutOutcome.reason === 'timeout' &&
          errorOutcome.kind === 'fallback' &&
          errorOutcome.reason === 'adapter_error' &&
          unchanged,
      };
    },
  },
];
