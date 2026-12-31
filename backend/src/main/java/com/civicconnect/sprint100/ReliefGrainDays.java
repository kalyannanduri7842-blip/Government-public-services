package com.civicconnect.sprint100;

/**
 * Prepares district depots for cyclone/flood relief.
 */
public final class ReliefGrainDays {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for ReliefGrainDays");
        }
        double pct = 180 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 180)) * 10000.0) / 100.0;
        String severity = observed > 180 ? "BREACH" : (observed < 30 ? "BELOW_FLOOR" : (observed >= 142.5 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
