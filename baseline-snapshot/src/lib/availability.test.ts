import { describe, it, expect } from 'vitest';
import { checkAvailability, checkFormAvailability } from '@/lib/availability';
import { buildRooms, type Room } from '@/data/campus';

const NOW = new Date('2026-10-19T10:00:00');
const rooms = buildRooms(NOW);

const room = (id: string): Room => rooms.find((r) => r.id === id)!;
const t = (offsetMin: number) => new Date(NOW.getTime() + offsetMin * 60_000);

describe('checkAvailability', () => {
  it('reports a valid future interval in a free room as available', () => {
    const res = checkAvailability({ room: room('B202'), start: t(700), end: t(760), now: NOW });
    expect(res.status).toBe('available');
  });

  it('rejects a start time equal to the current time', () => {
    const res = checkAvailability({ room: room('A101'), start: NOW, end: t(60), now: NOW });
    expect(res.status).toBe('invalid');
  });

  it('rejects a start time before the current time', () => {
    const res = checkAvailability({ room: room('A101'), start: t(-10), end: t(60), now: NOW });
    expect(res.status).toBe('invalid');
  });

  it('allows a booking of exactly 120 minutes', () => {
    const res = checkAvailability({ room: room('A101'), start: t(700), end: t(820), now: NOW });
    expect(res.status).toBe('available');
  });

  it('rejects a booking of 121 minutes', () => {
    const res = checkAvailability({ room: room('A101'), start: t(700), end: t(821), now: NOW });
    expect(res.status).toBe('invalid');
    expect(res.message).toContain('121 minutes');
  });

  it('never reports a blocked room as available', () => {
    const res = checkAvailability({ room: room('D404'), start: t(600), end: t(660), now: NOW });
    expect(res.status).toBe('unavailable');
  });

  it('rejects an interval that overlaps an existing booking', () => {
    // A101 has a booking from 11:00 to 12:00 (t(60)..t(120)).
    const res = checkAvailability({ room: room('A101'), start: t(90), end: t(150), now: NOW });
    expect(res.status).toBe('unavailable');
    expect(res.message).toContain('Intro to Algorithms');
  });

  it('allows intervals that touch an existing booking at its endpoints', () => {
    const beforeBooking = checkAvailability({ room: room('A101'), start: t(30), end: t(60), now: NOW });
    const afterBooking = checkAvailability({ room: room('A101'), start: t(120), end: t(150), now: NOW });
    expect(beforeBooking.status).toBe('available');
    expect(afterBooking.status).toBe('available');
  });

  it('does not modify the room bookings during a check', () => {
    const fresh = buildRooms(NOW);
    const snapshot = JSON.stringify(fresh.find((r) => r.id === 'A101')!.bookings);
    checkAvailability({ room: fresh.find((r) => r.id === 'A101')!, start: t(90), end: t(150), now: NOW });
    expect(JSON.stringify(fresh.find((r) => r.id === 'A101')!.bookings)).toBe(snapshot);
  });

  it('rejects a missing room or missing times', () => {
    expect(checkAvailability({ room: null, start: t(60), end: t(90), now: NOW }).status).toBe('invalid');
    expect(checkAvailability({ room: room('A101'), start: null, end: t(90), now: NOW }).status).toBe('invalid');
  });

  it('rejects an end time that is not after the start time', () => {
    expect(checkAvailability({ room: room('A101'), start: t(120), end: t(120), now: NOW }).status).toBe('invalid');
    expect(checkAvailability({ room: room('A101'), start: t(120), end: t(60), now: NOW }).status).toBe('invalid');
  });
});

describe('checkFormAvailability', () => {
  it('parses form values and checks the given room', () => {
    const res = checkFormAvailability({
      room: room('A101'),
      startValue: '2026-10-19T11:30',
      endValue: '2026-10-19T12:30',
      now: NOW,
    });
    expect(res.status).toBe('unavailable');
  });

  it('reports invalid when a time is empty', () => {
    const res = checkFormAvailability({ room: room('A101'), startValue: '', endValue: '2026-10-19T12:30', now: NOW });
    expect(res.status).toBe('invalid');
  });
});
