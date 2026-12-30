export function metEmergencyResponseSla(responseMinutes: number, urbanZone: boolean): boolean {
  if (responseMinutes < 0) throw new Error('responseMinutes must be non-negative');
  return responseMinutes <= (urbanZone ? 8 : 18);
}
