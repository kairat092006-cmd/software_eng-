import { useState } from 'react';
import { useAvailabilityCheck } from '@/hooks/useAvailabilityCheck';
import { useExplanation } from '@/hooks/useExplanation';
import Header from '@/components/Header';
import RoomBrowser from '@/components/RoomBrowser';
import CheckerCard from '@/components/CheckerCard';
import QaMatrix from '@/components/QaMatrix';

function App() {
  const {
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
  } = useAvailabilityCheck();

  const [explanationsOn, setExplanationsOn] = useState(false);
  const { explanation, explanationLoading } = useExplanation({
    explanationsOn,
    decision,
    rooms,
    startValue,
    endValue,
  });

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
              onFiltersChange={onFiltersChange}
              onSelectRoom={onSelectRoom}
            />
          </section>

          <aside className="lg:sticky lg:top-8 lg:col-span-5 lg:self-start">
            <CheckerCard
              selectedRoom={selectedRoom}
              startValue={startValue}
              endValue={endValue}
              now={now}
              result={decision?.result ?? null}
              explanationsOn={explanationsOn}
              explanation={explanation}
              explanationLoading={explanationLoading}
              onToggleExplanations={() => setExplanationsOn((v) => !v)}
              onStartChange={onStartChange}
              onEndChange={onEndChange}
              onSubmit={onCheck}
              onReset={onReset}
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
