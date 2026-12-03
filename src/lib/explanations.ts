export const EXPLANATION_LIMITS = {
  maxRoomIdLength: 32,
  maxRoomNameLength: 80,
  maxMessageLength: 500,
  maxTimeValueLength: 32,
  maxOutputLength: 800,
  defaultDelayMs: 400,
  defaultTimeoutMs: 2000,
} as const;

export type ExplanationDecision = {
  status: 'available' | 'unavailable' | 'invalid';
  roomId: string;
  roomName: string;
  message: string;
  startValue: string;
  endValue: string;
};

export type ExplanationOptions = {
  delayMs?: number;
  timeoutMs?: number;
  failureMode?: 'none' | 'timeout' | 'error';
  malformed?: boolean;
};

export type ExplanationOutcome =
  | { kind: 'ok'; text: string }
  | { kind: 'fallback'; reason: 'invalid_input' | 'timeout' | 'adapter_error'; message: string };

const FALLBACK_MESSAGES = {
  invalid_input:
    'The result could not be explained because the request data was incomplete or too long. The availability result above is unchanged and remains the final decision.',
  timeout:
    'The explanation took too long to generate and was stopped. The availability result above is unchanged and remains the final decision.',
  adapter_error:
    'The explanation service returned something unexpected. The availability result above is unchanged and remains the final decision.',
} as const;

function validateDecision(raw: unknown): ExplanationDecision | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const d = raw as Record<string, unknown>;

  if (d.status !== 'available' && d.status !== 'unavailable' && d.status !== 'invalid') return null;
  if (typeof d.roomId !== 'string' || d.roomId.length === 0) return null;
  if (d.roomId.length > EXPLANATION_LIMITS.maxRoomIdLength) return null;
  if (typeof d.roomName !== 'string' || d.roomName.length > EXPLANATION_LIMITS.maxRoomNameLength) return null;
  if (typeof d.message !== 'string' || d.message.length === 0) return null;
  if (d.message.length > EXPLANATION_LIMITS.maxMessageLength) return null;
  if (typeof d.startValue !== 'string' || d.startValue.length > EXPLANATION_LIMITS.maxTimeValueLength) return null;
  if (typeof d.endValue !== 'string' || d.endValue.length > EXPLANATION_LIMITS.maxTimeValueLength) return null;

  return {
    status: d.status,
    roomId: d.roomId,
    roomName: d.roomName,
    message: d.message,
    startValue: d.startValue,
    endValue: d.endValue,
  };
}

function buildMockExplanation(d: ExplanationDecision): string {
  switch (d.status) {
    case 'available':
      return `${d.roomId} can host this request. ${d.message} The room is open, not blocked, the window fits the maximum duration, and no existing booking overlaps it.`;
    case 'unavailable':
      return `The room cannot host this request. ${d.message} This is usually because the room is blocked for maintenance or another booking overlaps the requested window.`;
    case 'invalid':
      return `The request could not be checked as entered. ${d.message} No scheduling rule was evaluated yet; correct the details and check again.`;
  }
}

function validateAdapterOutput(raw: unknown): ExplanationOutcome {
  if (typeof raw === 'string' && raw.length > 0 && raw.length <= EXPLANATION_LIMITS.maxOutputLength) {
    return { kind: 'ok', text: raw };
  }
  return { kind: 'fallback', reason: 'adapter_error', message: FALLBACK_MESSAGES.adapter_error };
}

export async function generateExplanation(
  decision: unknown,
  options: ExplanationOptions = {},
): Promise<ExplanationOutcome> {
  const delayMs = Math.max(0, options.delayMs ?? EXPLANATION_LIMITS.defaultDelayMs);
  const timeoutMs = Math.max(0, options.timeoutMs ?? EXPLANATION_LIMITS.defaultTimeoutMs);
  const failureMode = options.failureMode ?? 'none';

  const valid = validateDecision(decision);
  if (!valid) {
    return { kind: 'fallback', reason: 'invalid_input', message: FALLBACK_MESSAGES.invalid_input };
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let delayId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<ExplanationOutcome>((resolve) => {
    timeoutId = setTimeout(
      () => resolve({ kind: 'fallback', reason: 'timeout', message: FALLBACK_MESSAGES.timeout }),
      timeoutMs,
    );
  });

  const generated = new Promise<ExplanationOutcome>((resolve) => {
    if (failureMode === 'timeout') return;
    delayId = setTimeout(() => {
      if (failureMode === 'error') {
        resolve({ kind: 'fallback', reason: 'adapter_error', message: FALLBACK_MESSAGES.adapter_error });
        return;
      }
      const raw = options.malformed ? { text: 42, nonsense: true } : buildMockExplanation(valid);
      resolve(validateAdapterOutput(raw));
    }, delayMs);
  });

  try {
    return await Promise.race([timeout, generated]);
  } finally {
    clearTimeout(timeoutId);
    clearTimeout(delayId);
  }
}
