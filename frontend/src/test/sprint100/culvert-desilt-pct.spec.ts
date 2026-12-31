import { describe, expect, it } from 'vitest';
import { auditCulvertDesiltPctBatch } from '../../services/sprint100/culvert-desilt-pct';

describe('auditCulvertDesiltPctBatch', () => {
  it('computes mean batch value and verifies [95, 100] target', () => {
    expect(auditCulvertDesiltPctBatch([97.5, 97.5]).withinTarget).toBe(true);
    expect(auditCulvertDesiltPctBatch([103.0, 103.0]).withinTarget).toBe(false);
  });
});
