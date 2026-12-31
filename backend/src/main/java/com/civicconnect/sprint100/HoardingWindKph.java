package com.civicconnect.sprint100;

/**
 * Prevents monsoon billboard structural collapses.
 */
public final class HoardingWindKph {
    public record QuotaDecision(boolean permitted, double remainingUnits, String unit) {}

    public QuotaDecision checkQuota(double alreadyUsed, double requestedDelta) {
        if (!Double.isFinite(alreadyUsed) || alreadyUsed < 0 || !Double.isFinite(requestedDelta) || requestedDelta < 0) {
            throw new IllegalArgumentException("Negative quota arguments rejected");
        }
        double projected = alreadyUsed + requestedDelta;
        boolean ok = projected >= 140 && projected <= 260;
        double rem = Math.round(Math.max(0.0, 260 - projected) * 100.0) / 100.0;
        return new QuotaDecision(ok, rem, "km_h");
    }
}
