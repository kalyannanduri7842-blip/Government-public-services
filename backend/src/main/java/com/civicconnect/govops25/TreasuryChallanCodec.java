package com.civicconnect.govops25;

public final class TreasuryChallanCodec {
    public String format(int year, long seq) {
        if (year < 2000 || year > 2099 || seq < 1 || seq > 999999) throw new IllegalArgumentException("Invalid challan args");
        String digits = String.format("%04d%06d", year, seq);
        return String.format("CH-%04d-%06d-%c", year, seq, mod11(digits));
    }

    public boolean verify(String code) {
        if (code == null) return false;
        String norm = code.trim().toUpperCase();
        if (!norm.matches("^CH-\\d{4}-\\d{6}-[0-9X]$")) return false;
        return mod11(norm.substring(3, 7) + norm.substring(8, 14)) == norm.charAt(15);
    }

    private char mod11(String digits) {
        int s = 0;
        for (int i = 0; i < digits.length(); i++) s += (digits.charAt(i) - '0') * (11 - i);
        int rem = s % 11;
        return rem == 10 ? 'X' : (char) ('0' + rem);
    }
}
