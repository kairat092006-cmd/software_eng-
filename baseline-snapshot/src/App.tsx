import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { buildRooms } from '@/data/campus';
import { checkFormAvailability, type CheckResult } from '@/lib/availability';
import { NO_ROOM_FILTERS, filterRooms, type RoomFilters } from '@/lib/roomFilters';
import { currentMinute } from '@/lib/time';
import { generateExplanation, type ExplanationOutcome } from '@/lib/explanations';
import Header from '@/components/Header';
import RoomBrowser from '@/components/RoomBrowser';
import CheckerCard from '@/components/CheckerCard';
import QaMatrix from '@/components/QaMatrix';

function App() {
  const [now, setNow] = useState<Date>(currentMinute);
  const rooms = useMemo(() => buildRooms(now), [now]);

  const [filters, setFilters] = useState<RoomFilters>(NO_ROOM_FILTERS);
  const [roomId, setRoomId] = useState<string>('');
  const [startValue, setStartValue] = useState<string>('');
  const [endValue, setEndValue] = useState<string>('');
  const [result, setResult] = useState<CheckResult | null>(null);

  const [explanationsOn, setExplanationsOn] = useState(false);
  const [explanation, setExplanation] = useState<ExplanationOutcome | null>(null);
  const [explanationLoading, setExplanationLoading] = useState(false);

  // Snapshot of which room the current result was decided for, so the
  // explanation can never describe a different room than the verdict.
  const [resultRoomId, setResultRoomId] = useState<string | null>(null);

  const selectedRoom = useMemo(() => rooms.find((r) => r.id === roomId) ?? null, [rooms, roomId]);

  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    if (!explanationsOn || !result) {
      setExplanation(null);
      setExplanationLoading(false);
      return;
    }

    setRequestId((n) => n + 1);
  }, [explanationsOn, result]);

  useEffect(() => {
    if (requestId === 0 || !result) return;

    let cancelled = false;
    setExplanationLoading(true);

    // Test hook: lets UI tests force adapter failure modes and timing without
    // mocking internals. Compiled out of non-test builds so it is unreachable
    // in production.
    const isTest = import.meta.env.MODE === 'test';
    const hook = window as unknown as {
      __explanationOptions?: { failureMode?: 'timeout' | 'error'; timeoutMs?: number };
    };
    const checked = result;
    const room = resultRoomId ? rooms.find((r) => r.id === resultRoomId) ?? null : null;

    generateExplanation(
      {
        status: checked.status,
        roomId: room?.id ?? '',
        roomName: room?.name ?? '',
        message: checked.message,
        startValue,
        endValue,
      },
      isTest ? hook.__explanationOptions ?? {} : {},
    ).then((outcome) => {
      if (!cancelled) {
        setExplanation(outcome);
        setExplanationLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  function handleSelectRoom(id: string) {
    setRoomId(id);
    if (result) {
      const room = rooms.find((r) => r.id === id) ?? null;
      setResult(checkFormAvailability({ room, startValue, endValue, now }));
      setResultRoomId(id);
    }
  }

  function handleFiltersChange(next: RoomFilters) {
    setFilters(next);
    if (selectedRoom && filterRooms([selectedRoom], next).length === 0) {
      setRoomId('');
      setResult(null);
      setResultRoomId(null);
    }
  }

  function handleCheck(e: FormEvent) {
    e.preventDefault();
    const checkNow = currentMinute();
    setNow(checkNow);
    const checkRoom = buildRooms(checkNow).find((r) => r.id === roomId) ?? null;
    setResult(checkFormAvailability({ room: checkRoom, startValue, endValue, now: checkNow }));
    setResultRoomId(roomId);
  }

  function handleReset() {
    setRoomId('');
    setStartValue('');
    setEndValue('');
    setResult(null);
    setResultRoomId(null);
    setExplanation(null);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header now={now} />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="lg:col-span-7">
            <RoomBrowser
              rooms={rooms}
              filters={filters}
              selectedRoomId={roomId}
              onFiltersChange={handleFiltersChange}
              onSelectRoom={handleSelectRoom}
            />
          </section>

          <aside className="lg:sticky lg:top-8 lg:col-span-5 lg:self-start">
            <CheckerCard
              selectedRoom={selectedRoom}
              startValue={startValue}
              endValue={endValue}
              now={now}
              result={result}
              explanationsOn={explanationsOn}
              explanation={explanation}
              explanationLoading={explanationLoading}
              onToggleExplanations={() => setExplanationsOn((v) => !v)}
              onStartChange={setStartValue}
              onEndChange={setEndValue}
              onSubmit={handleCheck}
              onReset={handleReset}
            />
          </aside>
        </div>

        <QaMatrix />

        <p className="mt-10 text-center text-sm text-slate-400">
          Prototype only · No bookings are created or stored · Fictional schedule
        </p>
      </main>
    </div>
  );
}

export default App;
