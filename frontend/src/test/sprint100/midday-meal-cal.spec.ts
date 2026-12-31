import { describe, expect, it } from 'vitest';
import { assessMiddayMealCal } from '../../services/sprint100/midday-meal-cal';

describe('assessMiddayMealCal', () => {
  it('verifies midday_meal_cal compliance inside [450, 900] kcal', () => {
    const ok = assessMiddayMealCal({ entityId: 'welfare-01', measured: 675.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessMiddayMealCal({ entityId: 'welfare-02', measured: 1036.0 }).compliant).toBe(false);
  });
});
