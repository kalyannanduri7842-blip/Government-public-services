import { describe, expect, it } from 'vitest';
import { classifyMapTileCacheS } from '../../services/sprint100/map-tile-cache-s';

describe('classifyMapTileCacheS', () => {
  it('flags healthy vs breach states for map_tile_cache_s', () => {
    expect(classifyMapTileCacheS('rec-1', 127.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyMapTileCacheS('rec-2', 324.5).severity).toBe('BREACH');
  });
});
