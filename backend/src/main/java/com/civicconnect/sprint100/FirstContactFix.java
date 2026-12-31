package com.civicconnect.sprint100;

import java.util.List;

/**
 * Measures municipal field crew responsiveness.
 */
public final class FirstContactFix {
    public record BatchAudit(int count, double averageValue, boolean withinTarget) {}

    public BatchAudit audit(List<Double> readings) {
        if (readings == null || readings.isEmpty()) return new BatchAudit(0, 0.0, false);
        double total = 0.0;
        for (double v : readings) {
            if (!Double.isFinite(v) || v < 0) throw new IllegalArgumentException("Invalid batch sample");
            total += v;
        }
        double avg = Math.round((total / readings.size()) * 100.0) / 100.0;
        return new BatchAudit(readings.size(), avg, avg >= 60 && avg <= 100);
    }
}
