package com.civicconnect.govops;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Evaluates statutory public service fee waivers based on applicant socio-economic criteria.
 */
public final class FeeWaiverPolicyService {

    public record FeeQuote(BigDecimal baseFee, int waiverPct, BigDecimal discountAmount, BigDecimal payableFee, String appliedRule) {}

    public FeeQuote evaluate(BigDecimal baseFee, boolean belowPovertyLine, int applicantAge, int disabilityPct) {
        if (baseFee == null || baseFee.signum() < 0) {
            throw new IllegalArgumentException("baseFee must be non-negative");
        }
        if (applicantAge < 0 || applicantAge > 130 || disabilityPct < 0 || disabilityPct > 100) {
            throw new IllegalArgumentException("Invalid applicant demographics");
        }

        int pct = 0;
        String rule = "STANDARD_TARIFF";
        if (belowPovertyLine) {
            pct = 100;
            rule = "BPL_FULL_WAIVER";
        } else if (disabilityPct >= 40) {
            pct = 50;
            rule = "PWD_CONCESSION";
        } else if (applicantAge >= 60) {
            pct = 50;
            rule = "SENIOR_CITIZEN_CONCESSION";
        }

        BigDecimal discount = baseFee.multiply(BigDecimal.valueOf(pct))
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal payable = baseFee.subtract(discount).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        return new FeeQuote(baseFee.setScale(2, RoundingMode.HALF_UP), pct, discount, payable, rule);
    }
}
