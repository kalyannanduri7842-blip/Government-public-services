package com.civicconnect.sprint100;

/**
 * Maintains transparent breakdown on water bills.
 */
public final class SewerChargePct {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for SewerChargePct");
        }
        double pct = 25 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 25)) * 10000.0) / 100.0;
        String severity = observed > 25 ? "BREACH" : (observed < 15 ? "BELOW_FLOOR" : (observed >= 22.5 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
