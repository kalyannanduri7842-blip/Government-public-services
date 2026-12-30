export function canAcceptProcurementBid(submissionEpochSec: number, closingEpochSec: number, bidSigned: boolean): boolean {
  return bidSigned && submissionEpochSec > 0 && submissionEpochSec <= closingEpochSec;
}
