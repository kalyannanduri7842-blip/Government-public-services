/**
 * Ensures smooth interactive Leaflet heatmap loads.
 */
export function classifyMapTileCacheS(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid map_tile_cache_s observation');
  }
  const pct = Number(((observed / Math.max(1, 250)) * 100).toFixed(2));
  const severity =
    observed > 250 ? 'BREACH' : observed < 5 ? 'BELOW_FLOOR' : observed >= 188.75 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
