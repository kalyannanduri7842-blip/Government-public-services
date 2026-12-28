import { describe, expect, it } from 'vitest';
import { checkAppointmentSlot } from '../../services/govops/appointmentSlotAllocator';

describe('checkAppointmentSlot', () => {
  it('holds accessible quota prior to T-2h and releases it inside 2 hours', () => {
    const held = checkAppointmentSlot({
      totalCapacity: 10,
      generalBooked: 8,
      priorityBooked: 0,
      priorityReserve: 2,
      priorityCitizen: false,
      hoursUntilSlot: 6,
    });
    expect(held.bookable).toBe(false);
    expect(held.queuePool).toBe('PRIORITY_HELD');

    const released = checkAppointmentSlot({
      totalCapacity: 10,
      generalBooked: 8,
      priorityBooked: 0,
      priorityReserve: 2,
      priorityCitizen: false,
      hoursUntilSlot: 1.5,
    });
    expect(released.bookable).toBe(true);
    expect(released.queuePool).toBe('RELEASED_RESERVE');
  });
});
