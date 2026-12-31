package com.civicconnect.sprint100;

/**
 * Protects accessible barrier-free urban walkways.
 */
public final class FootpathWidthM {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for FootpathWidthM");
        }
        double pct = 10.0 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 10.0)) * 10000.0) / 100.0;
        String severity = observed > 10.0 ? "BREACH" : (observed < 1.8 ? "BELOW_FLOOR" : (observed >= 7.95 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
