package com.civicconnect.govops;

import java.util.Map;

/**
 * Validates citizen postal PIN codes and maps numeric ranges to municipal administrative zones.
 */
public final class PostalZoneResolver {

    private static final Map<Character, String> REGION_ZONES = Map.of(
        '1', "ZONE_NORTH",
        '2', "ZONE_NORTH_CENTRAL",
        '3', "ZONE_WEST",
        '4', "ZONE_WEST_CENTRAL",
        '5', "ZONE_SOUTH",
        '6', "ZONE_SOUTH_COAST",
        '7', "ZONE_EAST",
        '8', "ZONE_EAST_CENTRAL",
        '9', "ZONE_SPECIAL_GOV"
    );

    public record ZoneResolution(String pinCode, boolean valid, String zoneCode, boolean urbanCore) {}

    public ZoneResolution resolve(String rawPin) {
        if (rawPin == null) {
            return new ZoneResolution("", false, "INVALID", false);
        }
        String trimmed = rawPin.trim();
        if (trimmed.length() != 6 || trimmed.charAt(0) < '1' || trimmed.charAt(0) > '9') {
            return new ZoneResolution(trimmed, false, "INVALID", false);
        }
        for (int i = 0; i < trimmed.length(); i++) {
            if (!Character.isDigit(trimmed.charAt(i))) {
                return new ZoneResolution(trimmed, false, "INVALID", false);
            }
        }
        String zone = REGION_ZONES.getOrDefault(trimmed.charAt(0), "INVALID");
        int subDistrict = Integer.parseInt(trimmed.substring(1, 3));
        boolean urbanCore = subDistrict <= 25;
        return new ZoneResolution(trimmed, true, zone, urbanCore);
    }
}
