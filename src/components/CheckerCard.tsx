import type { FormEvent } from 'react';
import { Hourglass, Lightbulb } from 'lucide-react';
import type { Room } from '@/data/campus';
import { MAX_DURATION_MINUTES, type CheckResult } from '@/lib/availability';
import { toLocalInputValue } from '@/lib/time';
import type { ExplanationOutcome } from '@/lib/explanations';
import ResultBanner from '@/components/ResultBanner';

type CheckerCardProps = {
  selectedRoom: Room | null;
  startValue: string;
  endValue: string;
  now: Date;
  result: CheckResult | null;
  explanationsOn: boolean;
  explanation: ExplanationOutcome | null;
  explanationLoading: boolean;
  onToggleExplanations: () => void;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onReset: () => void;
};

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30';

export default function CheckerCard({
  selectedRoom,
  startValue,
  endValue,
  now,
  result,
  explanationsOn,
  explanation,
  explanationLoading,
  onToggleExplanations,
  onStartChange,
  onEndChange,
  onSubmit,
  onReset,
}: CheckerCardProps) {
  const minStart = toLocalInputValue(now);

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-lg font-semibold text-slate-900">Check a time</h2>
      <p className="mt-1 text-sm text-slate-500">
        Bookings can last up to {MAX_DURATION_MINUTES} minutes and must start in the future.
      </p>

      <div
        className={`mt-6 rounded-xl border p-4 text-sm ${
          selectedRoom ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-600'
        }`}
      >
        {selectedRoom ? (
          <>
            <span className="block text-xs font-medium uppercase tracking-wide opacity-80">Selected room</span>
            <span className="mt-0.5 block font-semibold">
              {selectedRoom.id} · {selectedRoom.name}
            </span>
          </>
        ) : (
          'Select a room from the list to begin.'
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="start" className="mb-2 block text-sm font-medium text-slate-700">
            Start time
          </label>
          <input
            id="start"
            type="datetime-local"
            value={startValue}
            min={minStart}
            onChange={(e) => onStartChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="end" className="mb-2 block text-sm font-medium text-slate-700">
            End time
          </label>
          <input
            id="end"
            type="datetime-local"
            value={endValue}
            min={startValue || minStart}
            onChange={(e) => onEndChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onReset}
          className="text-sm font-medium text-slate-500 transition hover:text-slate-800"
        >
          Clear
        </button>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 active:scale-[0.99]"
        >
          <Hourglass className="h-4 w-4" aria-hidden="true" />
          Check Availability
        </button>
      </div>

      <div className="mt-7 flex items-center justify-between gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
          <input
            type="checkbox"
            checked={explanationsOn}
            onChange={onToggleExplanations}
            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-2 focus:ring-emerald-500/30"
          />
          <Lightbulb className="h-4 w-4 text-amber-500" aria-hidden="true" />
          Explain this result
        </label>
      </div>

      {result && <ResultBanner result={result} />}

      {result && explanationsOn && (
        <div
          role="note"
          aria-label="Result explanation"
          className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Explanation (non-authoritative)
          </p>
          {explanationLoading ? (
            <p className="mt-1 text-slate-500">Generating explanation…</p>
          ) : explanation?.kind === 'ok' ? (
            <p className="mt-1">{explanation.text}</p>
          ) : explanation ? (
            <p className="mt-1 text-amber-700">{explanation.message}</p>
          ) : null}
        </div>
      )}
    </form>
  );
}
