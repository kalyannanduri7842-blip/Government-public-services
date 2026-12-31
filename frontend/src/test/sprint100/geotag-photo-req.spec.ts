import { describe, expect, it } from 'vitest';
import { auditGeotagPhotoReqBatch } from '../../services/sprint100/geotag-photo-req';

describe('auditGeotagPhotoReqBatch', () => {
  it('computes mean batch value and verifies [100, 100] target', () => {
    expect(auditGeotagPhotoReqBatch([100.0, 100.0]).withinTarget).toBe(true);
    expect(auditGeotagPhotoReqBatch([103.0, 103.0]).withinTarget).toBe(false);
  });
});
