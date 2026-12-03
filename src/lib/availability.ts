import type { Room } from '@/data/campus';
import { formatRange, parseLocalInputValue } from '@/lib/time';

export const MAX_DURATION_MINUTES = 120;

export type CheckInput = {
  room: Room | null;
  start: Date | null;
  end: Date | null;
  now: Date;
};

export type FormCheckInput = {
  room: Room | null;
  startValue: string;
  endValue: string;
  now: Date;
};

export type CheckResult =
  | { status: 'available'; message: string }
  | { status: 'unavailable'; message: string }
  | { status: 'invalid'; message: string };

const MINUTE = 60 * 1000;

export function checkAvailability(input: CheckInput): CheckResult {
  const { room, start, end, now } = input;

  if (!room) {
    return { status: 'invalid', message: 'Please select a room to check.' };
  }
  if (!start || !end) {
    return { status: 'invalid', message: 'Please choose both a start and an end time.' };
  }
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { status: 'invalid', message: 'The selected times could not be read. Please re-enter them.' };
  }

  if (end.getTime() <= start.getTime()) {
    return { status: 'invalid', message: 'End time must be later than the start time.' };
  }

  if (start.getTime() <= now.getTime()) {
    return {
      status: 'invalid',
      message: 'Start time must be later than the current time.',
    };
  }

  const durationMin = (end.getTime() - start.getTime()) / MINUTE;
  if (durationMin > MAX_DURATION_MINUTES) {
    return {
      status: 'invalid',
      message: `Requested duration is ${Math.round(durationMin)} minutes. The maximum allowed is ${MAX_DURATION_MINUTES} minutes.`,
    };
  }

  if (room.blocked) {
    return {
      status: 'unavailable',
      message: `${room.id} (${room.name}) is unavailable. ${room.blockedReason ?? ''}`.trim(),
    };
  }

  const conflict = room.bookings.find((b) => start < b.end && end > b.start);

  if (conflict) {
    return {
      status: 'unavailable',
      message: `Overlaps with an existing booking: "${conflict.title}" hosted by ${conflict.host}, ${formatRange(conflict.start, conflict.end)}.`,
    };
  }

  return {
    status: 'available',
    message: `${room.id} is available for the requested time. No conflicts were found in the schedule.`,
  };
}

export function checkFormAvailability(input: FormCheckInput): CheckResult {
  return checkAvailability({
    room: input.room,
    start: parseLocalInputValue(input.startValue),
    end: parseLocalInputValue(input.endValue),
    now: input.now,
  });
}
