package com.civicconnect.sprint100;

/**
 * Ensures smooth interactive Leaflet heatmap loads.
 */
public final class MapTileCacheS {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for MapTileCacheS");
        }
        double pct = 250 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 250)) * 10000.0) / 100.0;
        String severity = observed > 250 ? "BREACH" : (observed < 5 ? "BELOW_FLOOR" : (observed >= 188.75 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
