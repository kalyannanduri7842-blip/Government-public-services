import { describe, expect, it } from 'vitest';
import { selectWardOfficer } from '../../services/govops/wardOfficerBalancer';

describe('selectWardOfficer', () => {
  it('routes to lowest weighted backlog active inspector within capacity', () => {
    const picked = selectWardOfficer(
      [
        { officerId: 10, wardCode: 'W-04', active: true, openCount: 5, urgentCount: 2, maxCapacity: 12 },
        { officerId: 11, wardCode: 'W-04', active: true, openCount: 6, urgentCount: 0, maxCapacity: 12 },
        { officerId: 12, wardCode: 'W-04', active: false, openCount: 0, urgentCount: 0, maxCapacity: 12 },
        { officerId: 13, wardCode: 'W-07', active: true, openCount: 0, urgentCount: 0, maxCapacity: 12 },
      ],
      'W-04'
    );
    expect(picked).toBe(11);
  });

  it('returns null when every ward inspector is at capacity', () => {
    expect(
      selectWardOfficer([{ officerId: 1, wardCode: 'W-04', active: true, openCount: 8, urgentCount: 1, maxCapacity: 8 }], 'W-04')
    ).toBeNull();
  });
});
