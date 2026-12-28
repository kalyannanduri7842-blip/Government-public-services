package com.civicconnect.govops;

/**
 * Verifies complaint map coordinates fall cleanly inside the municipality operational service fence.
 */
public final class JurisdictionGeoFence {

    private static final double EARTH_RADIUS_KM = 6371.0;

    public record GeoFenceCheck(boolean validCoordinates, boolean insideJurisdiction, double distanceKm) {}

    public GeoFenceCheck check(double lat, double lng, double hubLat, double hubLng, double maxRadiusKm) {
        if (Math.abs(lat) > 90.0 || Math.abs(lng) > 180.0 || maxRadiusKm <= 0.0) {
            return new GeoFenceCheck(false, false, -1.0);
        }
        double dLat = Math.toRadians(lat - hubLat);
        double dLng = Math.toRadians(lng - hubLng);
        double a = Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0)
            + Math.cos(Math.toRadians(hubLat)) * Math.cos(Math.toRadians(lat))
            * Math.sin(dLng / 2.0) * Math.sin(dLng / 2.0);
        double c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
        double dist = Math.round(EARTH_RADIUS_KM * c * 100.0) / 100.0;
        return new GeoFenceCheck(true, dist <= maxRadiusKm, dist);
    }
}
