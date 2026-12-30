package com.civicconnect.govops25;

public final class SeniorPensionEligibility {
    public boolean isEligible(int age, int residencyYears, double annualIncome) {
        if (age < 0 || residencyYears < 0 || annualIncome < 0) return false;
        return age >= 60 && residencyYears >= 5 && annualIncome <= 200000.0;
    }
}
