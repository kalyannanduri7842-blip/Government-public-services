package com.civicconnect.govops25;

public final class StampDutyEstimator {
    public double estimateDuty(double circleOrSaleValue, boolean soleFemaleGrantee) {
        if (circleOrSaleValue <= 0) throw new IllegalArgumentException("Property value must be positive");
        double rate = soleFemaleGrantee ? 0.05 : 0.06;
        return Math.round(circleOrSaleValue * rate * 100.0) / 100.0;
    }
}
