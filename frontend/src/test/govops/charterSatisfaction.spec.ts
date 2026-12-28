import { describe, expect, it } from 'vitest';
import { summarizeCharterRatings } from '../../services/govops/charterSatisfaction';

describe('summarizeCharterRatings', () => {
  it('computes mean rating and NPS accurately', () => {
    const res = summarizeCharterRatings([5, 5, 4, 3, 1]);
    expect(res.sampleSize).toBe(5);
    expect(res.avgRating).toBe(3.6);
    expect(res.npsScore).toBe(40);
  });

  it('handles empty feedback arrays cleanly', () => {
    expect(summarizeCharterRatings([])).toEqual({ sampleSize: 0, avgRating: 0, npsScore: 0 });
  });
});
