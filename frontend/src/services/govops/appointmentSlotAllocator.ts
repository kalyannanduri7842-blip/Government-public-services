export interface SlotAvailabilityParams {
  readonly totalCapacity: number;
  readonly generalBooked: number;
  readonly priorityBooked: number;
  readonly priorityReserve: number;
  readonly priorityCitizen: boolean;
  readonly hoursUntilSlot: number;
}

export interface SlotDecision {
  readonly bookable: boolean;
  readonly queuePool: 'PRIORITY_RESERVE' | 'GENERAL_OVERFLOW' | 'GENERAL' | 'RELEASED_RESERVE' | 'PRIORITY_HELD' | 'FULL';
}

/**
 * Checks whether a counter appointment slot can be reserved while protecting PWD/senior quotas.
 */
export function checkAppointmentSlot(p: SlotAvailabilityParams): SlotDecision {
  if (p.totalCapacity <= 0 || p.priorityReserve < 0 || p.priorityReserve > p.totalCapacity) {
    throw new Error('Invalid slot capacity or reserve configuration');
  }
  const totalBooked = p.generalBooked + p.priorityBooked;
  if (totalBooked >= p.totalCapacity) {
    return { bookable: false, queuePool: 'FULL' };
  }
  const generalCap = p.totalCapacity - p.priorityReserve;
  const generalLeft = Math.max(0, generalCap - p.generalBooked);
  const priorityLeft = Math.max(0, p.priorityReserve - p.priorityBooked);

  if (p.priorityCitizen) {
    if (priorityLeft > 0) return { bookable: true, queuePool: 'PRIORITY_RESERVE' };
    if (generalLeft > 0) return { bookable: true, queuePool: 'GENERAL_OVERFLOW' };
    return { bookable: false, queuePool: 'FULL' };
  }
  if (generalLeft > 0) return { bookable: true, queuePool: 'GENERAL' };
  if (p.hoursUntilSlot <= 2) return { bookable: true, queuePool: 'RELEASED_RESERVE' };
  return { bookable: false, queuePool: 'PRIORITY_HELD' };
}
