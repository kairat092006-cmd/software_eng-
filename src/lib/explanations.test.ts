import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EXPLANATION_LIMITS, generateExplanation } from '@/lib/explanations';

const baseDecision = {
  status: 'available' as const,
  roomId: 'A101',
  roomName: 'Athena Seminar Room',
  message: 'A101 is available for the requested time. No conflicts were found in the schedule.',
  startValue: '2026-10-19T12:00',
  endValue: '2026-10-19T13:00',
};

const decide = (decision: unknown, options = {}) => generateExplanation(decision, options);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('mock adapter', () => {
  it('returns an explanation after the simulated delay', async () => {
    const pending = decide(baseDecision);
    expect((await Promise.race([pending, Promise.resolve('pending')]))).toBe('pending');

    await vi.advanceTimersByTimeAsync(EXPLANATION_LIMITS.defaultDelayMs);
    const outcome = await pending;

    expect(outcome.kind).toBe('ok');
    if (outcome.kind === 'ok') expect(outcome.text).toContain('A101');
  });

  it('words the explanation for an available result', async () => {
    const pending = decide(baseDecision);
    await vi.advanceTimersByTimeAsync(EXPLANATION_LIMITS.defaultDelayMs);
    const outcome = await pending;

    expect(outcome.kind).toBe('ok');
    if (outcome.kind === 'ok') expect(outcome.text).toContain('can host this request');
  });

  it('words the explanation for an invalid result without re-deciding availability', async () => {
    const pending = decide({ ...baseDecision, status: 'invalid' as const, message: 'End time must be later than the start time.' });
    await vi.advanceTimersByTimeAsync(EXPLANATION_LIMITS.defaultDelayMs);
    const outcome = await pending;

    expect(outcome.kind).toBe('ok');
    if (outcome.kind === 'ok') expect(outcome.text).toContain('End time must be later than the start time.');
  });
});

describe('failure modes', () => {
  it('falls back when the adapter is slower than the timeout', async () => {
    const pending = decide(baseDecision, { delayMs: 5000, timeoutMs: 1000 });
    await vi.advanceTimersByTimeAsync(1000);
    const outcome = await pending;

    expect(outcome).toMatchObject({ kind: 'fallback', reason: 'timeout' });
  });

  it('falls back when the simulated timeout failure mode is used', async () => {
    const pending = decide(baseDecision, { failureMode: 'timeout' });
    await vi.advanceTimersByTimeAsync(EXPLANATION_LIMITS.defaultTimeoutMs);
    const outcome = await pending;

    expect(outcome).toMatchObject({ kind: 'fallback', reason: 'timeout' });
  });

  it('falls back on a simulated adapter failure', async () => {
    const pending = decide(baseDecision, { failureMode: 'error' });
    await vi.advanceTimersByTimeAsync(EXPLANATION_LIMITS.defaultDelayMs);
    const outcome = await pending;

    expect(outcome).toMatchObject({ kind: 'fallback', reason: 'adapter_error' });
  });

  it('falls back on malformed adapter output', async () => {
    const pending = decide(baseDecision, { malformed: true });
    await vi.advanceTimersByTimeAsync(EXPLANATION_LIMITS.defaultDelayMs);
    const outcome = await pending;

    expect(outcome).toMatchObject({ kind: 'fallback', reason: 'adapter_error' });
  });
});

describe('input validation', () => {
  const fallback = async (decision: unknown, reason: string) => {
    const pending = decide(decision, { delayMs: 0 });
    await vi.advanceTimersByTimeAsync(0);
    await expect(pending).resolves.toMatchObject({ kind: 'fallback', reason });
  };

  it('rejects an empty message', () => fallback({ ...baseDecision, message: '' }, 'invalid_input'));
  it('rejects an overly long message', () =>
    fallback({ ...baseDecision, message: 'x'.repeat(EXPLANATION_LIMITS.maxMessageLength + 1) }, 'invalid_input'));
  it('rejects an empty room id', () => fallback({ ...baseDecision, roomId: '' }, 'invalid_input'));
  it('rejects an unknown status', () => fallback({ ...baseDecision, status: 'maybe' }, 'invalid_input'));
  it('rejects a decision that is not an object', () => fallback('not a decision', 'invalid_input'));
  it('rejects missing time values of the wrong type', () => fallback({ ...baseDecision, endValue: 5 }, 'invalid_input'));
});
