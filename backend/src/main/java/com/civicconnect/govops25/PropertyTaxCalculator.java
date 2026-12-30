package com.civicconnect.govops25;

public final class PropertyTaxCalculator {
    public double assessTax(double plinthAreaSqft, double zoneRatePerSqft, boolean earlyPayment, boolean greenCompliant) {
        if (plinthAreaSqft <= 0 || zoneRatePerSqft < 0) throw new IllegalArgumentException("Invalid property parameters");
        double gross = plinthAreaSqft * zoneRatePerSqft;
        double rebatePct = (earlyPayment ? 5.0 : 0.0) + (greenCompliant ? 10.0 : 0.0);
        return Math.round(gross * (1.0 - rebatePct / 100.0) * 100.0) / 100.0;
    }
}
