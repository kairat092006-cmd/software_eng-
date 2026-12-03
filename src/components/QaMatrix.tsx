import { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { QA_SCENARIOS, type QaScenario } from '@/lib/qaScenarios';
import { runQaScenario, type QaRowState } from '@/lib/qaRunner';

const PASS_BADGE = 'bg-emerald-100 text-emerald-800';
const FAIL_BADGE = 'bg-rose-100 text-rose-800';
const IDLE_BADGE = 'bg-slate-100 text-slate-600';

function Badge({ state }: { state: QaRowState['state'] }) {
  const cls = state === 'pass' ? PASS_BADGE : state === 'fail' ? FAIL_BADGE : IDLE_BADGE;
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {state === 'pass' ? 'Pass' : state === 'fail' ? 'Fail' : 'Not run'}
    </span>
  );
}

function ScenarioRow({
  scenario,
  state,
  onRun,
}: {
  scenario: QaScenario;
  state: QaRowState;
  onRun: (s: QaScenario) => void;
}) {
  return (
    <tr className="border-t border-slate-200 align-top">
      <td className="px-3 py-3 text-sm font-semibold text-slate-700">{scenario.id}</td>
      <td className="px-3 py-3 text-sm">
        <p className="font-medium text-slate-800">{scenario.name}</p>
        <p className="mt-1 text-xs text-slate-500">
          <span className="font-medium">Input:</span> {scenario.input}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          <span className="font-medium">Expected:</span> {scenario.expected}
        </p>
      </td>
      <td className="px-3 py-3 text-xs text-slate-600">
        {state.observed ? (
          <>
            <p>
              <span className="font-medium">Observed:</span> {state.observed}
            </p>
            <p className={`mt-1 font-medium ${state.decisionUnchanged ? 'text-emerald-700' : 'text-rose-700'}`}>
              {state.decisionUnchanged
                ? 'Decision unchanged: checker re-run gave the identical verdict.'
                : 'Decision changed: REGRESSION.'}
            </p>
          </>
        ) : (
          <span className="text-slate-400">Run the scenario to see the observed outcome.</span>
        )}
      </td>
      <td className="px-3 py-3">
        <div className="flex flex-col items-start gap-2">
          <Badge state={state.state} />
          <button
            type="button"
            onClick={() => onRun(scenario)}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          >
            Run
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function QaMatrix() {
  const [open, setOpen] = useState(false);
  const [states, setStates] = useState<Record<number, QaRowState>>({});

  const runOne = (scenario: QaScenario) => {
    setStates((prev) => ({ ...prev, [scenario.id]: { state: 'running', observed: 'Running…', decisionUnchanged: true } }));
    runQaScenario(scenario).then((row) => {
      setStates((prev) => ({ ...prev, [scenario.id]: row }));
    });
  };

  const runAll = () => {
    QA_SCENARIOS.forEach((s) => runOne(s));
  };

  const total = QA_SCENARIOS.length;
  const done = QA_SCENARIOS.filter((s) => states[s.id]?.state === 'pass' || states[s.id]?.state === 'fail').length;
  const passed = QA_SCENARIOS.filter((s) => states[s.id]?.state === 'pass').length;

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left transition hover:bg-slate-50"
      >
        <span className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <span>
            <span className="block text-sm font-semibold text-slate-900">Test Cases / QA Matrix</span>
            <span className="block text-xs text-slate-500">
              8 scenarios · Expected vs Observed · verifies the explanation layer never changes the availability decision
            </span>
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-5 w-5 text-slate-400" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-400" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="border-t border-slate-200 px-5 pb-5 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {done === 0 ? 'No scenario run yet.' : `${passed}/${total} scenarios passing (${done} run).`}
            </p>
            <button
              type="button"
              onClick={runAll}
              className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Run all scenarios
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Scenario</th>
                  <th className="px-3 py-2 font-semibold">Observed</th>
                  <th className="px-3 py-2 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {QA_SCENARIOS.map((s) => (
                  <ScenarioRow
                    key={s.id}
                    scenario={s}
                    state={states[s.id] ?? { state: 'idle', observed: '', decisionUnchanged: true }}
                    onRun={runOne}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
