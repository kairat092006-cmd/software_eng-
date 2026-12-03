export type QaRowState = {
  state: 'idle' | 'running' | 'pass' | 'fail';
  observed: string;
  decisionUnchanged: boolean;
};

import type { QaScenario } from '@/lib/qaScenarios';

export async function runQaScenario(scenario: QaScenario): Promise<QaRowState> {
  try {
    const outcome = await scenario.run();
    return {
      state: outcome.pass ? 'pass' : 'fail',
      observed: outcome.observed,
      decisionUnchanged: outcome.decisionUnchanged,
    };
  } catch {
    return {
      state: 'fail',
      observed: 'The scenario could not be completed. See the browser console for details.',
      decisionUnchanged: false,
    };
  }
}
