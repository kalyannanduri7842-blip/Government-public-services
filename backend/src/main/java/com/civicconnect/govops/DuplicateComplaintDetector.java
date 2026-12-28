package com.civicconnect.govops;

/**
 * Identifies duplicate civic complaints within close proximity and active dispatch windows.
 */
public final class DuplicateComplaintDetector {

    private static final double EARTH_RADIUS_M = 6371000.0;

    public boolean isProbableDuplicate(
        String existingCategory,
        String incomingCategory,
        double lat1,
        double lng1,
        double lat2,
        double lng2,
        double ageHours
    ) {
        if (existingCategory == null || incomingCategory == null || ageHours < 0.0 || ageHours > 72.0) {
            return false;
        }
        if (!existingCategory.trim().equalsIgnoreCase(incomingCategory.trim())) {
            return false;
        }
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0)
            + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
            * Math.sin(dLng / 2.0) * Math.sin(dLng / 2.0);
        double meters = EARTH_RADIUS_M * 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
        return meters <= 150.0;
    }
}
