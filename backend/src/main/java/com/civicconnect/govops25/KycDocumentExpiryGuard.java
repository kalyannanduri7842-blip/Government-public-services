package com.civicconnect.govops25;

import java.time.LocalDate;

public final class KycDocumentExpiryGuard {
    public boolean isValidOnSubmission(LocalDate docExpiryDate, LocalDate submissionDate) {
        if (docExpiryDate == null || submissionDate == null) return false;
        return !docExpiryDate.isBefore(submissionDate);
    }
}
