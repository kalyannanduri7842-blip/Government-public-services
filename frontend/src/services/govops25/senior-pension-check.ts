export function isSeniorPensionEligible(age: number, residencyYears: number, annualIncome: number): boolean {
  if (age < 0 || residencyYears < 0 || annualIncome < 0) return false;
  return age >= 60 && residencyYears >= 5 && annualIncome <= 200000;
}
