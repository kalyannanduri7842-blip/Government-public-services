package com.civicconnect.govops;

/**
 * Generates and verifies Mod-11 check digits for CivicConnect public service reference IDs.
 */
public final class ReferenceChecksumCodec {

    public String formatReference(int year, long sequence) {
        if (year < 2000 || year > 2099) {
            throw new IllegalArgumentException("Year out of range");
        }
        if (sequence < 1 || sequence > 999999) {
            throw new IllegalArgumentException("Sequence out of range");
        }
        String core = String.format("%04d%06d", year, sequence);
        char check = computeCheckChar(core);
        return String.format("CC-%04d-%06d-%c", year, sequence, check);
    }

    public boolean verifyReference(String reference) {
        if (reference == null) {
            return false;
        }
        String normalized = reference.trim().toUpperCase();
        if (!normalized.matches("^CC-\\d{4}-\\d{6}-[0-9X]$")) {
            return false;
        }
        String digits = normalized.substring(3, 7) + normalized.substring(8, 14);
        return computeCheckChar(digits) == normalized.charAt(15);
    }

    private char computeCheckChar(String tenDigits) {
        int weightedSum = 0;
        for (int i = 0; i < tenDigits.length(); i++) {
            int digit = tenDigits.charAt(i) - '0';
            weightedSum += digit * (11 - i);
        }
        int mod = weightedSum % 11;
        return mod == 10 ? 'X' : (char) ('0' + mod);
    }
}
