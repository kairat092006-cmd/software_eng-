import { Search } from 'lucide-react';
import type { Room } from '@/data/campus';
import { NO_ROOM_FILTERS, filterRooms, getEquipmentOptions, type RoomFilters } from '@/lib/roomFilters';
import RoomCard from '@/components/RoomCard';
import RoomFilterBar from '@/components/RoomFilterBar';

type RoomBrowserProps = {
  rooms: Room[];
  filters: RoomFilters;
  selectedRoomId: string;
  onFiltersChange: (next: RoomFilters) => void;
  onSelectRoom: (roomId: string) => void;
};

export default function RoomBrowser({
  rooms,
  filters,
  selectedRoomId,
  onFiltersChange,
  onSelectRoom,
}: RoomBrowserProps) {
  const visibleRooms = filterRooms(rooms, filters);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Find a room</h2>
        <p className="mt-1 text-sm text-slate-500">
          Filter by seats and equipment, then select a room to check its schedule.
        </p>
      </div>

      <RoomFilterBar
        filters={filters}
        equipmentOptions={getEquipmentOptions(rooms)}
        matchCount={visibleRooms.length}
        totalCount={rooms.length}
        onChange={onFiltersChange}
      />

      {visibleRooms.length === 0 ? (
        <EmptyRooms onClear={() => onFiltersChange(NO_ROOM_FILTERS)} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {visibleRooms.map((room) => (
            <li key={room.id}>
              <RoomCard
                room={room}
                selected={room.id === selectedRoomId}
                onSelect={() => onSelectRoom(room.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type EmptyRoomsProps = {
  onClear: () => void;
};

function EmptyRooms({ onClear }: EmptyRoomsProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">No rooms match these filters</h3>
      <p className="mt-1 text-sm text-slate-500">
        Try a smaller seat minimum or fewer required equipment items.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-5 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-emerald-400 hover:text-slate-900"
      >
        Clear filters
      </button>
    </div>
  );
}
