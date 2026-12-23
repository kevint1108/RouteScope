import { describe, expect, it } from 'vitest';
import { makeCollection, makeFeature } from '../../test/fixtures/sites';
import { mapFeatureCollection, mapFeatureToSite } from './siteMapper';
import { SiteServiceError } from './SiteServiceError';

describe('mapFeatureToSite', () => {
  it('maps a valid feature to a domain Site', () => {
    const result = mapFeatureToSite(makeFeature());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.site).toMatchObject({
      id: 'RS-RED-001',
      city: 'Redlands',
      category: 'transit_hub',
      location: [-117.1826, 34.0553],
      transit: { modes: ['commuter_rail', 'local_bus'], routes: ['Arrow', 'Omnitrans 8'] },
      ev: { dcFastPorts: 2 },
      demographics: { population1Mile: 14200 },
    });
  });

  it('trims CSV values and ignores empty segments', () => {
    const result = mapFeatureToSite(
      makeFeature({ transit_modes: ' brt , ,local_bus ', transit_routes: 'sbX,, 15 ' }),
    );

    expect(result.ok && result.site.transit.modes).toEqual(['brt', 'local_bus']);
    expect(result.ok && result.site.transit.routes).toEqual(['sbX', '15']);
  });

  it.each([
    ['a missing field', { name: undefined }, 'field "name"'],
    ['a wrong field type', { pop_1mi: 'many' }, 'field "pop_1mi"'],
    ['a non-finite number', { median_age: Number.NaN }, 'field "median_age"'],
    ['an unknown city', { city: 'Los Angeles' }, 'unknown city'],
    ['an unknown category', { category: 'stadium' }, 'unknown category'],
    [
      'an unknown transit mode',
      { transit_modes: 'local_bus,ferry' },
      'unknown transit mode "ferry"',
    ],
    ['an invalid site_id format', { site_id: 'site-1' }, 'invalid format'],
  ])('rejects %s with a readable reason', (_label, override, expectedReason) => {
    const result = mapFeatureToSite(makeFeature(override));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toContain(expectedReason);
  });

  it.each([
    ['out-of-range latitude', [-117, 95]],
    ['non-numeric coordinates', ['a', 'b']],
    ['missing coordinates', []],
  ])('rejects %s', (_label, coordinates) => {
    const result = mapFeatureToSite(makeFeature({}, coordinates));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toContain('geometry');
  });

  it('rejects a feature without a properties object', () => {
    expect(mapFeatureToSite({ type: 'Feature', geometry: null })).toMatchObject({
      ok: false,
      siteId: undefined,
    });
  });
});

describe('mapFeatureCollection', () => {
  it('reports invalid features in `issues` instead of dropping them silently', () => {
    const json = makeCollection([makeFeature(), makeFeature({ city: 'Nowhere' }), null]);

    const { sites, issues } = mapFeatureCollection(json);

    expect(sites).toHaveLength(1);
    expect(issues).toEqual([
      { index: 1, siteId: 'RS-RED-001', reason: 'unknown city "Nowhere"' },
      { index: 2, siteId: undefined, reason: 'feature has no properties object' },
    ]);
  });

  it.each([
    ['null', null],
    ['an array', []],
    ['a Feature instead of a FeatureCollection', makeFeature()],
    ['a collection without features', { type: 'FeatureCollection' }],
  ])('throws a parse SiteServiceError for %s', (_label, json) => {
    expect(() => mapFeatureCollection(json)).toThrow(SiteServiceError);
    expect(() => mapFeatureCollection(json)).toThrow(/not a GeoJSON FeatureCollection/);
  });
});
