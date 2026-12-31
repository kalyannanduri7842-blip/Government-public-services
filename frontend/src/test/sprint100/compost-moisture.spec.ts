import { describe, expect, it } from 'vitest';
import { auditCompostMoistureBatch } from '../../services/sprint100/compost-moisture';

describe('auditCompostMoistureBatch', () => {
  it('computes mean batch value and verifies [45, 60] target', () => {
    expect(auditCompostMoistureBatch([52.5, 52.5]).withinTarget).toBe(true);
    expect(auditCompostMoistureBatch([65.5, 65.5]).withinTarget).toBe(false);
  });
});
