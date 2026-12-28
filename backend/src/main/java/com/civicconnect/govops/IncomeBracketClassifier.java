package com.civicconnect.govops;

/**
 * Classifies household annual earnings for Income & EWS certificate issuance.
 */
public final class IncomeBracketClassifier {

    public record IncomeAssessment(double totalAnnualIncome, String bracket, int validityMonths, boolean ewsEligible) {}

    public IncomeAssessment assess(double salary, double agriculture, double pension, double rental) {
        if (salary < 0 || agriculture < 0 || pension < 0 || rental < 0) {
            throw new IllegalArgumentException("Income components cannot be negative");
        }
        double total = Math.round((salary + agriculture + pension + rental) * 100.0) / 100.0;
        if (total <= 120000.0) {
            return new IncomeAssessment(total, "BPL_PRIORITY", 12, true);
        }
        if (total <= 800000.0) {
            return new IncomeAssessment(total, "EWS_ELIGIBLE", 12, true);
        }
        if (total <= 1800000.0) {
            return new IncomeAssessment(total, "MIDDLE_INCOME", 12, false);
        }
        return new IncomeAssessment(total, "STANDARD", 24, false);
    }
}
