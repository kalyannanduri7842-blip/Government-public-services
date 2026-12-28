import { describe, expect, it } from 'vitest';
import { scoreGrievancePriority } from '../../services/govops/grievancePriority';

describe('scoreGrievancePriority', () => {
  it('marks sensitive-zone high hazards with upvotes as CRITICAL capped at 100', () => {
    const res = scoreGrievancePriority('OPEN_MANHOLE', true, 15);
    expect(res.score).toBe(100);
    expect(res.priorityTier).toBe('CRITICAL');
  });

  it('assigns LOW tier to minor unconfirmed road issues away from schools/hospitals', () => {
    const res = scoreGrievancePriority('ROAD_POTHOLE', false, 3);
    expect(res.score).toBe(31);
    expect(res.priorityTier).toBe('LOW');
  });
});
