package com.civicconnect.govops25;

public final class BuildingFarCompliance {
    public record FarCheck(double computedFar, boolean compliant) {}

    public FarCheck verify(double totalFloorSqm, double plotSqm, double maxZoneFar, double frontSetbackM, double minSetbackM) {
        if (plotSqm <= 0 || totalFloorSqm < 0 || maxZoneFar <= 0 || frontSetbackM < 0 || minSetbackM < 0) {
            throw new IllegalArgumentException("Invalid building permit dimensions");
        }
        double far = Math.round((totalFloorSqm / plotSqm) * 100.0) / 100.0;
        return new FarCheck(far, far <= maxZoneFar && frontSetbackM >= minSetbackM);
    }
}
