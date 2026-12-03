import { useEffect, useState } from 'react';
import type { Room } from '@/data/campus';
import { generateExplanation, type ExplanationOutcome } from '@/lib/explanations';
import type { Decision } from '@/hooks/useAvailabilityCheck';

type UseExplanationArgs = {
  explanationsOn: boolean;
  decision: Decision | null;
  rooms: Room[];
  startValue: string;
  endValue: string;
};

export type UseExplanation = {
  explanation: ExplanationOutcome | null;
  explanationLoading: boolean;
};

// Runs strictly downstream of the deterministic verdict. It reads a snapshot
// of the decision and can never alter it; every failure resolves to a
// clearly-labelled fallback.
export function useExplanation({ explanationsOn, decision, rooms, startValue, endValue }: UseExplanationArgs): UseExplanation {
  const [explanation, setExplanation] = useState<ExplanationOutcome | null>(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    if (!explanationsOn || !decision) {
      setExplanation(null);
      setExplanationLoading(false);
      return;
    }

    setRequestId((n) => n + 1);
  }, [explanationsOn, decision]);

  useEffect(() => {
    if (requestId === 0 || !decision) return;

    let cancelled = false;
    setExplanationLoading(true);

    // Test hook: lets UI tests force adapter failure modes and timing without
    // mocking internals. Compiled out of non-test builds so it is unreachable
    // in production.
    const isTest = import.meta.env.MODE === 'test';
    const hook = window as unknown as {
      __explanationOptions?: { failureMode?: 'timeout' | 'error'; timeoutMs?: number };
    };
    const { result, roomId } = decision;
    const room = rooms.find((r) => r.id === roomId) ?? null;

    generateExplanation(
      {
        status: result.status,
        roomId: room?.id ?? '',
        roomName: room?.name ?? '',
        message: result.message,
        startValue,
        endValue,
      },
      isTest ? hook.__explanationOptions ?? {} : {},
    ).then((outcome) => {
      if (!cancelled) {
        setExplanation(outcome);
        setExplanationLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [requestId, decision, rooms, startValue, endValue]);

  return { explanation, explanationLoading };
}
