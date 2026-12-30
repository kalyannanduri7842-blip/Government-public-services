package com.civicconnect.govops25;

public final class EProcurementBidGate {
    public boolean canAcceptBid(long submissionEpochSec, long closingEpochSec, boolean bidDocumentSigned) {
        return bidDocumentSigned && submissionEpochSec > 0 && submissionEpochSec <= closingEpochSec;
    }
}
