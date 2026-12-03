import { describe, it, expect } from 'vitest';
import { filterRooms, getEquipmentOptions, NO_ROOM_FILTERS } from '@/lib/roomFilters';
import { buildRooms } from '@/data/campus';

const rooms = buildRooms(new Date('2026-10-19T10:00:00'));
const ids = (list: { id: string }[]) => list.map((r) => r.id);

describe('filterRooms', () => {
  it('keeps a room whose capacity exactly matches the minimum', () => {
    expect(ids(filterRooms(rooms, { minCapacity: 20, equipment: [] }))).toContain('B202');
  });

  it('removes rooms below the minimum capacity', () => {
    expect(ids(filterRooms(rooms, { minCapacity: 30, equipment: [] }))).toEqual(['C303', 'D404']);
  });

  it('requires every selected equipment item', () => {
    const result = filterRooms(rooms, { minCapacity: 0, equipment: ['Projector', 'Computer'] });
    expect(ids(result)).toEqual(['B202', 'D404']);
  });

  it('returns no rooms when nothing matches', () => {
    expect(filterRooms(rooms, { minCapacity: 50, equipment: [] })).toEqual([]);
    expect(filterRooms(rooms, { minCapacity: 0, equipment: ['Piano'] })).toEqual([]);
  });

  it('returns every room when no filter is set', () => {
    expect(ids(filterRooms(rooms, NO_ROOM_FILTERS))).toEqual(['A101', 'B202', 'C303', 'D404']);
  });

  it('keeps blocked rooms in the results so they can be shown as blocked', () => {
    const result = filterRooms(rooms, { minCapacity: 40, equipment: [] });
    expect(result.find((r) => r.id === 'D404')?.blocked).toBe(true);
  });
});

describe('getEquipmentOptions', () => {
  it('lists each equipment item once in alphabetical order', () => {
    expect(getEquipmentOptions(rooms)).toEqual(['Computer', 'Projector', 'Whiteboard']);
  });
});
