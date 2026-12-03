import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { buildRooms, type Room } from '@/data/campus';
import { checkFormAvailability, type CheckResult } from '@/lib/availability';
import { NO_ROOM_FILTERS, filterRooms, type RoomFilters } from '@/lib/roomFilters';
import { currentMinute } from '@/lib/time';

// The verdict and the room it was decided for are one atomic unit. No code
// path can update one without the other, which is what keeps the explanation
// layer from ever describing a different room than the verdict (R-02).
export type Decision = {
  result: CheckResult;
  roomId: string;
};

export type UseAvailabilityCheck = {
  now: Date;
  rooms: Room[];
  filters: RoomFilters;
  roomId: string;
  selectedRoom: Room | null;
  startValue: string;
  endValue: string;
  decision: Decision | null;
  onFiltersChange: (next: RoomFilters) => void;
  onSelectRoom: (id: string) => void;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onCheck: (e: FormEvent) => void;
  onReset: () => void;
};

export function useAvailabilityCheck(): UseAvailabilityCheck {
  const [now, setNow] = useState<Date>(currentMinute);
  const rooms = useMemo(() => buildRooms(now), [now]);

  const [filters, setFilters] = useState<RoomFilters>(NO_ROOM_FILTERS);
  const [roomId, setRoomId] = useState<string>('');
  const [startValue, setStartValue] = useState<string>('');
  const [endValue, setEndValue] = useState<string>('');
  const [decision, setDecision] = useState<Decision | null>(null);

  const selectedRoom = useMemo(() => rooms.find((r) => r.id === roomId) ?? null, [rooms, roomId]);

  const onFiltersChange = useCallback(
    (next: RoomFilters) => {
      setFilters(next);
      if (selectedRoom && filterRooms([selectedRoom], next).length === 0) {
        setRoomId('');
        setDecision(null);
      }
    },
    [selectedRoom],
  );

  const onSelectRoom = useCallback(
    (id: string) => {
      setRoomId(id);
      setDecision((current) => {
        if (!current) return current;
        const room = rooms.find((r) => r.id === id) ?? null;
        return { result: checkFormAvailability({ room, startValue, endValue, now }), roomId: id };
      });
    },
    [rooms, startValue, endValue, now],
  );

  const onStartChange = useCallback((value: string) => setStartValue(value), []);
  const onEndChange = useCallback((value: string) => setEndValue(value), []);

  const onCheck = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const checkNow = currentMinute();
      setNow(checkNow);
      const checkRoom = buildRooms(checkNow).find((r) => r.id === roomId) ?? null;
      setDecision({ result: checkFormAvailability({ room: checkRoom, startValue, endValue, now: checkNow }), roomId });
    },
    [roomId, startValue, endValue],
  );

  const onReset = useCallback(() => {
    setRoomId('');
    setStartValue('');
    setEndValue('');
    setDecision(null);
  }, []);

  return {
    now,
    rooms,
    filters,
    roomId,
    selectedRoom,
    startValue,
    endValue,
    decision,
    onFiltersChange,
    onSelectRoom,
    onStartChange,
    onEndChange,
    onCheck,
    onReset,
  };
}
