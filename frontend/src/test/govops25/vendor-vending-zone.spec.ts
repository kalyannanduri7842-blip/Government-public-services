import { describe, expect, it } from 'vitest';
import { canIssueVendingPermit } from '../../services/govops25/vendor-vending-zone';

describe('canIssueVendingPermit', () => {
  it('enforces 50m distance from sensitive sites and blocks NO_VENDING zones', () => {
    expect(canIssueVendingPermit('GREEN_HAWKER', 80)).toBe(true);
    expect(canIssueVendingPermit('NO_VENDING', 120)).toBe(false);
    expect(canIssueVendingPermit('GREEN_HAWKER', 30)).toBe(false);
  });
});
