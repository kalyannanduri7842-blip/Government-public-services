package com.civicconnect.govops;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Objects;
import java.util.Set;

/**
 * Computes expected service disposal dates while skipping weekends and gazetted holidays.
 */
public final class BusinessDaySlaCalculator {

    public LocalDate addBusinessDays(LocalDate startDate, int workingDays, Set<LocalDate> holidays) {
        Objects.requireNonNull(startDate, "startDate is required");
        if (workingDays < 0 || workingDays > 365) {
            throw new IllegalArgumentException("workingDays must be between 0 and 365");
        }
        Set<LocalDate> holidaySet = holidays == null ? Set.of() : holidays;
        LocalDate cursor = startDate;
        int remaining = workingDays;
        while (remaining > 0) {
            cursor = cursor.plusDays(1);
            DayOfWeek dow = cursor.getDayOfWeek();
            if (dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY && !holidaySet.contains(cursor)) {
                remaining--;
            }
        }
        return cursor;
    }
}
