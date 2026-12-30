package com.civicconnect.govops25;

public final class TradeLicensePenalty {
    public double totalDue(double baseAnnualFee, int daysPastExpiry) {
        if (baseAnnualFee < 0 || daysPastExpiry < 0) throw new IllegalArgumentException("Invalid fee args");
        double pct = daysPastExpiry <= 30 ? 0.0 : daysPastExpiry <= 90 ? 0.15 : 0.35;
        return Math.round(baseAnnualFee * (1.0 + pct) * 100.0) / 100.0;
    }
}
