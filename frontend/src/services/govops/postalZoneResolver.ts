export interface ZoneResolution {
  readonly pinCode: string;
  readonly valid: boolean;
  readonly zoneCode: string;
  readonly urbanCore: boolean;
}

const REGION_ZONES: Record<string, string> = {
  '1': 'ZONE_NORTH',
  '2': 'ZONE_NORTH_CENTRAL',
  '3': 'ZONE_WEST',
  '4': 'ZONE_WEST_CENTRAL',
  '5': 'ZONE_SOUTH',
  '6': 'ZONE_SOUTH_COAST',
  '7': 'ZONE_EAST',
  '8': 'ZONE_EAST_CENTRAL',
  '9': 'ZONE_SPECIAL_GOV',
};

/**
 * Validates a 6-digit postal PIN code and identifies its municipal administrative zone.
 */
export function resolvePostalZone(rawPin: string): ZoneResolution {
  const trimmed = rawPin.trim();
  if (!/^[1-9][0-9]{5}$/.test(trimmed)) {
    return { pinCode: trimmed, valid: false, zoneCode: 'INVALID', urbanCore: false };
  }
  const zoneCode = REGION_ZONES[trimmed[0]] ?? 'INVALID';
  const subDistrict = Number(trimmed.slice(1, 3));
  return {
    pinCode: trimmed,
    valid: true,
    zoneCode,
    urbanCore: subDistrict <= 25,
  };
}
