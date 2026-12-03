import { describe, it, expect } from 'vitest';
import { buildRooms } from '@/data/campus';

const NOW = new Date('2026-10-19T10:00:00');

describe('room catalog', () => {
  it('provides at least four rooms with unique IDs', () => {
    const rooms = buildRooms(NOW);
    expect(rooms.length).toBeGreaterThanOrEqual(4);
    expect(new Set(rooms.map((r) => r.id)).size).toBe(rooms.length);
  });

  it('gives every room its own booking list', () => {
    const first = buildRooms(NOW);
    const second = buildRooms(NOW);
    expect(first[0].bookings).not.toBe(second[0].bookings);
    expect(first[0].bookings).not.toBe(first[1].bookings);
  });

  it('keeps bookings inside each room list only', () => {
    const rooms = buildRooms(NOW);
    const a101Ids = rooms.find((r) => r.id === 'A101')!.bookings.map((b) => b.id);
    const b202Ids = rooms.find((r) => r.id === 'B202')!.bookings.map((b) => b.id);
    expect(a101Ids.some((id) => b202Ids.includes(id))).toBe(false);
  });
});
