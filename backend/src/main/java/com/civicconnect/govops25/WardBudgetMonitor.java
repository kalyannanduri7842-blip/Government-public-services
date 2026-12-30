package com.civicconnect.govops25;

public final class WardBudgetMonitor {
    public record BudgetHealth(double utilizationPct, String flag) {}

    public BudgetHealth check(double allocatedAmount, double spentPlusCommitted, double fiscalYearElapsedPct) {
        if (allocatedAmount <= 0 || spentPlusCommitted < 0 || fiscalYearElapsedPct < 0 || fiscalYearElapsedPct > 100) {
            throw new IllegalArgumentException("Invalid budget figures");
        }
        double pct = Math.round((spentPlusCommitted / allocatedAmount) * 10000.0) / 100.0;
        String flag = pct > 100.0 ? "OVERRUN_FREEZE" : (fiscalYearElapsedPct >= 75.0 && pct < 40.0) ? "UNDER_UTILIZED" : "ON_PACE";
        return new BudgetHealth(pct, flag);
    }
}
