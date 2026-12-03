import { Lock, Users, CheckCircle2 } from 'lucide-react';
import type { Room } from '@/data/campus';
import { formatTime } from '@/lib/time';
import EquipmentIcon from '@/components/EquipmentIcon';

type RoomCardProps = {
  room: Room;
  selected: boolean;
  onSelect: () => void;
};

export default function RoomCard({ room, selected, onSelect }: RoomCardProps) {
  const sortedBookings = [...room.bookings].sort((a, b) => a.start.getTime() - b.start.getTime());

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-5 shadow-sm transition ${
        selected ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
      } ${room.blocked ? 'bg-slate-50' : ''}`}
    >
      <button
        type="button"
        aria-pressed={selected}
        disabled={room.blocked}
        onClick={onSelect}
        className="flex w-full items-start justify-between gap-3 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:cursor-not-allowed"
      >
        <span>
          <span className="block font-mono text-xs font-medium text-slate-500">{room.id}</span>
          <span className="mt-0.5 block text-base font-semibold text-slate-900">{room.name}</span>
          <span className="block text-xs text-slate-500">{room.building}</span>
        </span>
        {room.blocked ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Blocked
          </span>
        ) : selected ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            Selected
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            Open
          </span>
        )}
      </button>

      <div className="mt-4 flex items-center gap-1.5 text-sm font-medium text-slate-700">
        <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {room.capacity} seats
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${room.id} equipment`}>
        {room.equipment.map((item) => (
          <li
            key={item}
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
          >
            <EquipmentIcon name={item} className="h-3 w-3 text-slate-500" />
            {item}
          </li>
        ))}
      </ul>

      {room.blocked && room.blockedReason && (
        <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{room.blockedReason}</p>
      )}

      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Today</p>
        {sortedBookings.length === 0 ? (
          <p className="text-xs text-slate-400">No scheduled bookings.</p>
        ) : (
          <ul className="space-y-1.5">
            {sortedBookings.map((b) => (
              <li key={b.id} className="flex items-center gap-2 text-xs text-slate-600">
                <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                <span className="font-medium text-slate-700">
                  {formatTime(b.start)}–{formatTime(b.end)}
                </span>
                <span className="truncate">{b.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
