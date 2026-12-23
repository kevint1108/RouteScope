import type { SiteAttributes } from '../../types/site';

/**
 * Test fixtures — independent of public/data/sites.geojson on purpose:
 * changing the demo data must never break unit tests.
 */
export const baseAttributes: SiteAttributes = {
  site_id: 'RS-RED-001',
  name: 'Downtown Redlands Station Area',
  city: 'Redlands',
  category: 'transit_hub',
  address: 'Orange St & Redlands Blvd, Redlands, CA',
  nearest_stop: 'Downtown Redlands (Arrow)',
  transit_modes: 'commuter_rail,local_bus',
  transit_routes: 'Arrow,Omnitrans 8',
  walk_min_to_stop: 2,
  peak_headway_min: 30,
  ev_stations: 6,
  ev_l2_ports: 18,
  ev_dcfast_ports: 2,
  pop_1mi: 14200,
  median_hh_income: 68500,
  median_age: 34.1,
  daily_commuters: 5400,
  pop_growth_5yr_pct: 4.2,
  businesses_1mi: 1180,
  employees_1mi: 12900,
  retail_sqft_k: 820,
  data_vintage: '2026-12-01',
  is_synthetic: true,
};

/** A GeoJSON Point feature; `properties` may be overridden with anything (even invalid). */
export function makeFeature(
  properties: Record<string, unknown> = {},
  coordinates: readonly unknown[] = [-117.1826, 34.0553],
): Record<string, unknown> {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates },
    properties: { ...baseAttributes, ...properties },
  };
}

export function makeCollection(features: readonly unknown[]): Record<string, unknown> {
  return { type: 'FeatureCollection', features };
}

/** Three valid sites: one per city, different categories / EV / walk times. */
export const threeCityCollection = makeCollection([
  makeFeature(),
  makeFeature({
    site_id: 'RS-SB-001',
    name: 'San Bernardino Transit Center',
    city: 'San Bernardino',
    category: 'transit_hub',
    ev_dcfast_ports: 4,
    walk_min_to_stop: 1,
  }),
  makeFeature(
    {
      site_id: 'RS-RIV-002',
      name: 'UC Riverside',
      city: 'Riverside',
      category: 'campus',
      transit_modes: 'local_bus',
      ev_dcfast_ports: 0,
      walk_min_to_stop: 8,
    },
    [-117.3281, 33.9757],
  ),
]);

export function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}
