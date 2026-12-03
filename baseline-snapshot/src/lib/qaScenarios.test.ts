import { describe, it, expect } from 'vitest';
import { QA_SCENARIOS } from '@/lib/qaScenarios';

describe('QA scenarios', () => {
  it('covers all 8 required scenarios with unique ids and names', () => {
    expect(QA_SCENARIOS).toHaveLength(8);
    expect(new Set(QA_SCENARIOS.map((s) => s.id)).size).toBe(8);
  });

  for (const scenario of QA_SCENARIOS) {
    it(`scenario ${scenario.id}: ${scenario.name} passes and never changes the deterministic decision`, async () => {
      const outcome = await scenario.run();

      expect(outcome.pass).toBe(true);
      expect(outcome.decisionUnchanged).toBe(true);
    });
  }
});
