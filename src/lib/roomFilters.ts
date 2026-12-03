import type { Room } from '@/data/campus';

export type RoomFilters = {
  minCapacity: number;
  equipment: string[];
};

export const NO_ROOM_FILTERS: RoomFilters = { minCapacity: 0, equipment: [] };

export const CAPACITY_OPTIONS = [0, 10, 20, 30, 40, 50] as const;

export function getEquipmentOptions(rooms: Room[]): string[] {
  const all = new Set(rooms.flatMap((room) => room.equipment));
  return [...all].sort((a, b) => a.localeCompare(b));
}

export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= filters.minCapacity &&
      filters.equipment.every((item) => room.equipment.includes(item)),
  );
}

export function hasActiveFilters(filters: RoomFilters): boolean {
  return filters.minCapacity > 0 || filters.equipment.length > 0;
}
