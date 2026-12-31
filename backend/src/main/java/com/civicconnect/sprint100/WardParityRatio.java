package com.civicconnect.sprint100;

/**
 * Surfaces underserved peripheral wards early.
 */
public final class WardParityRatio {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for WardParityRatio");
        }
        double pct = 20 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 20)) * 10000.0) / 100.0;
        String severity = observed > 20 ? "BREACH" : (observed < 0 ? "BELOW_FLOOR" : (observed >= 15.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
