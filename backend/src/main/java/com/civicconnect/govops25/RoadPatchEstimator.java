package com.civicconnect.govops25;

public final class RoadPatchEstimator {
    public double estimateMetricTons(double lengthM, double widthM, double depthCm) {
        if (lengthM <= 0 || widthM <= 0 || depthCm <= 0) throw new IllegalArgumentException("Invalid patch dimensions");
        double cubicMeters = lengthM * widthM * (depthCm / 100.0);
        return Math.round((cubicMeters * 2.4) * 1000.0) / 1000.0;
    }
}
