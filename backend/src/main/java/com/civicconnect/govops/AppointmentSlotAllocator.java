package com.civicconnect.govops;

/**
 * Allocates Citizen Seva counter appointments while protecting accessible priority quotas.
 */
public final class AppointmentSlotAllocator {

    public record SlotDecision(boolean bookable, String queuePool, int remainingGeneral, int remainingPriority) {}

    public SlotDecision checkAvailability(
        int totalCapacity,
        int generalBooked,
        int priorityBooked,
        int priorityReserve,
        boolean priorityCitizen,
        double hoursUntilSlot
    ) {
        if (totalCapacity <= 0 || priorityReserve < 0 || priorityReserve > totalCapacity) {
            throw new IllegalArgumentException("Invalid slot quota bounds");
        }
        int totalBooked = generalBooked + priorityBooked;
        if (totalBooked >= totalCapacity) {
            return new SlotDecision(false, "FULL", 0, 0);
        }
        int generalCap = totalCapacity - priorityReserve;
        int unreservedLeft = Math.max(0, generalCap - generalBooked);
        int priorityLeft = Math.max(0, priorityReserve - priorityBooked);

        if (priorityCitizen) {
            if (priorityLeft > 0) {
                return new SlotDecision(true, "PRIORITY_RESERVE", unreservedLeft, priorityLeft - 1);
            }
            if (unreservedLeft > 0) {
                return new SlotDecision(true, "GENERAL_OVERFLOW", unreservedLeft - 1, 0);
            }
            return new SlotDecision(false, "FULL", 0, 0);
        }

        if (unreservedLeft > 0) {
            return new SlotDecision(true, "GENERAL", unreservedLeft - 1, priorityLeft);
        }
        if (hoursUntilSlot <= 2.0 && totalCapacity - totalBooked > 0) {
            return new SlotDecision(true, "RELEASED_RESERVE", 0, priorityLeft - 1);
        }
        return new SlotDecision(false, "PRIORITY_HELD", 0, priorityLeft);
    }
}
