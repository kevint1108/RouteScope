import { describe, expect, it } from 'vitest';
import { threeCityCollection } from '../../test/fixtures/sites';
import { filterSites } from './filterSites';
import { mapFeatureCollection } from './siteMapper';

const { sites } = mapFeatureCollection(threeCityCollection);
const ids = (list: readonly { id: string }[]): string[] => list.map((site) => site.id);

describe('filterSites', () => {
  it('returns every site for an empty query', () => {
    expect(filterSites(sites)).toHaveLength(3);
    expect(filterSites(sites, {})).toHaveLength(3);
  });

  it('treats empty arrays as "no filter"', () => {
    expect(filterSites(sites, { cities: [], categories: [] })).toHaveLength(3);
  });

  it('filters by city', () => {
    expect(ids(filterSites(sites, { cities: ['Riverside', 'Redlands'] }))).toEqual([
      'RS-RED-001',
      'RS-RIV-002',
    ]);
  });

  it('filters by category', () => {
    expect(ids(filterSites(sites, { categories: ['campus'] }))).toEqual(['RS-RIV-002']);
  });

  it('filters by minimum DC fast ports (inclusive)', () => {
    expect(ids(filterSites(sites, { minDcFastPorts: 2 }))).toEqual(['RS-RED-001', 'RS-SB-001']);
  });

  it('filters by maximum walk minutes (inclusive)', () => {
    expect(ids(filterSites(sites, { maxWalkMinutes: 2 }))).toEqual(['RS-RED-001', 'RS-SB-001']);
  });

  it('combines criteria with AND', () => {
    expect(
      ids(
        filterSites(sites, { categories: ['transit_hub'], minDcFastPorts: 3, maxWalkMinutes: 5 }),
      ),
    ).toEqual(['RS-SB-001']);
  });

  it('does not mutate the input array', () => {
    const before = [...sites];
    filterSites(sites, { cities: ['Riverside'] });
    expect(sites).toEqual(before);
  });
});
