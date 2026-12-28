import { describe, expect, it } from 'vitest';
import { resolvePostalZone } from '../../services/govops/postalZoneResolver';

describe('resolvePostalZone', () => {
  it('resolves valid urban-core and outer PIN codes', () => {
    const urban = resolvePostalZone(' 500001 ');
    expect(urban.valid).toBe(true);
    expect(urban.zoneCode).toBe('ZONE_SOUTH');
    expect(urban.urbanCore).toBe(true);

    const outer = resolvePostalZone('440012');
    expect(outer.valid).toBe(true);
    expect(outer.zoneCode).toBe('ZONE_WEST_CENTRAL');
    expect(outer.urbanCore).toBe(false);
  });

  it('rejects leading zeros and malformed codes', () => {
    expect(resolvePostalZone('012345').valid).toBe(false);
    expect(resolvePostalZone('50001').valid).toBe(false);
    expect(resolvePostalZone('50A001').valid).toBe(false);
  });
});
