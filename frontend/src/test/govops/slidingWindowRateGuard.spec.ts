import { describe, expect, it } from 'vitest';
import { evaluateSubmissionRate } from '../../services/govops/slidingWindowRateGuard';

describe('evaluateSubmissionRate', () => {
  it('expires older submissions cleanly and reports exact retry backoff', () => {
    const ok = evaluateSubmissionRate([1000, 4700, 4800], 5000, 3);
    expect(ok.allowed).toBe(true);
    expect(ok.remaining).toBe(1);

    const blocked = evaluateSubmissionRate([4700, 4800, 4900], 5000, 3);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(3300);
  });
});
