package com.civicconnect.sprint100;

import java.util.Objects;

/**
 * Prevents hazardous clinic waste accumulation.
 */
public final class BiomedPickupH {
    public record Evaluation(String entityId, double measured, boolean compliant, double headroom, String unit) {}

    public Evaluation assess(String entityId, double value, double adjustmentPct) {
        Objects.requireNonNull(entityId, "entityId required");
        if (entityId.isBlank() || !Double.isFinite(value) || value < 0 || adjustmentPct < -50.0) {
            throw new IllegalArgumentException("Invalid input for BiomedPickupH");
        }
        double adjusted = Math.round(value * (1.0 + adjustmentPct / 100.0) * 100.0) / 100.0;
        boolean ok = adjusted >= 1 && adjusted <= 24;
        double headroom = Math.round((24 - adjusted) * 100.0) / 100.0;
        return new Evaluation(entityId.trim(), adjusted, ok, headroom, "hours");
    }
}
