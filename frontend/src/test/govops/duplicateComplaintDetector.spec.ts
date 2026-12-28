import { describe, expect, it } from 'vitest';
import { isProbableDuplicateComplaint } from '../../services/govops/duplicateComplaintDetector';

describe('isProbableDuplicateComplaint', () => {
  it('flags same-category report within 150m and 72h', () => {
    expect(isProbableDuplicateComplaint('STREETLIGHT_OUT', 'STREETLIGHT_OUT', 17.385, 78.4867, 17.3855, 78.4869, 12)).toBe(true);
    expect(isProbableDuplicateComplaint('STREETLIGHT_OUT', 'ROAD_POTHOLE', 17.385, 78.4867, 17.3855, 78.4869, 12)).toBe(false);
    expect(isProbableDuplicateComplaint('STREETLIGHT_OUT', 'STREETLIGHT_OUT', 17.385, 78.4867, 17.3855, 78.4869, 96)).toBe(false);
  });
});
