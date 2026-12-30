package com.civicconnect.govops25;

public final class TenderEmdVerifier {
    public boolean isEmdCompliant(double estimatedTenderValue, double depositedEmd, boolean msmeExempt) {
        if (estimatedTenderValue <= 0 || depositedEmd < 0) throw new IllegalArgumentException("Invalid tender amount");
        if (msmeExempt) return true;
        return depositedEmd >= (estimatedTenderValue * 0.02);
    }
}
