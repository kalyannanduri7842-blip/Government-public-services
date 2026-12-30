import { describe, expect, it } from 'vitest';
import { routeVitalEventApproval } from '../../services/govops25/vital-event-tier';

describe('routeVitalEventApproval', () => {
  it('enforces statutory registration approval tiers by delay days', () => {
    expect(routeVitalEventApproval(10)).toBe('STATUTORY_FREE_REGISTRAR');
    expect(routeVitalEventApproval(90)).toBe('DELAYED_REGISTRAR_WITH_FEE');
    expect(routeVitalEventApproval(420)).toBe('MAGISTRATE_ORDER_REQUIRED');
  });
});
