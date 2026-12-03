import { CAPACITY_OPTIONS, NO_ROOM_FILTERS, hasActiveFilters, type RoomFilters } from '@/lib/roomFilters';
import EquipmentIcon from '@/components/EquipmentIcon';

type RoomFilterBarProps = {
  filters: RoomFilters;
  equipmentOptions: string[];
  matchCount: number;
  totalCount: number;
  onChange: (next: RoomFilters) => void;
};

export default function RoomFilterBar({
  filters,
  equipmentOptions,
  matchCount,
  totalCount,
  onChange,
}: RoomFilterBarProps) {
  function toggleEquipment(item: string) {
    const equipment = filters.equipment.includes(item)
      ? filters.equipment.filter((e) => e !== item)
      : [...filters.equipment, item];
    onChange({ ...filters, equipment });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <label htmlFor="min-capacity" className="mb-2 block text-sm font-medium text-slate-700">
            Minimum seats
          </label>
          <select
            id="min-capacity"
            value={filters.minCapacity}
            onChange={(e) => onChange({ ...filters, minCapacity: Number(e.target.value) })}
            className="rounded-xl border border-slate-300 bg-white py-2.5 pl-3 pr-8 text-sm text-slate-800 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {CAPACITY_OPTIONS.map((seats) => (
              <option key={seats} value={seats}>
                {seats === 0 ? 'Any size' : `${seats}+ seats`}
              </option>
            ))}
          </select>
        </div>
        <p className="text-sm text-slate-500" aria-live="polite">
          Showing <span className="font-semibold text-slate-800">{matchCount}</span> of {totalCount} rooms
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-medium text-slate-700">Required equipment</legend>
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map((item) => {
            const active = filters.equipment.includes(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => toggleEquipment(item)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-emerald-400 hover:text-slate-900'
                }`}
              >
                <EquipmentIcon name={item} className="h-3.5 w-3.5" />
                {item}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500">A room must have every item you select.</p>
      </fieldset>

      {hasActiveFilters(filters) && (
        <div className="mt-4 border-t border-slate-100 pt-4 text-right">
          <button
            type="button"
            onClick={() => onChange(NO_ROOM_FILTERS)}
            className="text-sm font-medium text-slate-500 transition hover:text-slate-800"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
