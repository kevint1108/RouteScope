import { CITIES, SITE_CATEGORIES, TRANSIT_MODES } from '../../types/site';
import type { LngLat, Site, SiteAttributes, SiteId, TransitMode } from '../../types/site';
import type { MappingIssue } from './SiteService';
import { SiteServiceError } from './SiteServiceError';

/* ------------------------------------------------------------------ */
/* Runtime schema: one entry per SiteAttributes field.                  */
/* `satisfies Record<keyof SiteAttributes, ...>` = compile error if a   */
/* field is added to SiteAttributes but not validated here.             */
/* ------------------------------------------------------------------ */
const FIELD_KINDS = {
  site_id: 'string',
  name: 'string',
  city: 'string',
  category: 'string',
  address: 'string',
  nearest_stop: 'string',
  transit_modes: 'string',
  transit_routes: 'string',
  walk_min_to_stop: 'number',
  peak_headway_min: 'number',
  ev_stations: 'number',
  ev_l2_ports: 'number',
  ev_dcfast_ports: 'number',
  pop_1mi: 'number',
  median_hh_income: 'number',
  median_age: 'number',
  daily_commuters: 'number',
  pop_growth_5yr_pct: 'number',
  businesses_1mi: 'number',
  employees_1mi: 'number',
  retail_sqft_k: 'number',
  data_vintage: 'string',
  is_synthetic: 'boolean',
} as const satisfies Record<keyof SiteAttributes, 'string' | 'number' | 'boolean'>;

const SITE_ID_PATTERN = /^RS-[A-Z]+-\d{3}$/;

/** Shape after primitive checks, before union (enum-like) checks. */
type RawSiteAttributes = Omit<SiteAttributes, 'city' | 'category'> & {
  city: string;
  category: string;
};

export type MapResult =
  | { readonly ok: true; readonly site: Site }
  | { readonly ok: false; readonly siteId: string | undefined; readonly reason: string };

/* ------------------------------------------------------------------ */
/* Small type guards                                                    */
/* ------------------------------------------------------------------ */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isOneOf = <T extends string>(allowed: readonly T[], value: string): value is T =>
  (allowed as readonly string[]).includes(value);

const splitCsv = (csv: string): string[] =>
  csv
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

function findInvalidField(props: Record<string, unknown>): string | undefined {
  for (const [key, kind] of Object.entries(FIELD_KINDS)) {
    const value = props[key];
    const valid =
      kind === 'number'
        ? typeof value === 'number' && Number.isFinite(value)
        : typeof value === kind;
    if (!valid) return key;
  }
  return undefined;
}

function readPoint(geometry: unknown): LngLat | undefined {
  if (!isRecord(geometry) || geometry.type !== 'Point' || !Array.isArray(geometry.coordinates)) {
    return undefined;
  }
  const [lng, lat] = geometry.coordinates as unknown[];
  if (typeof lng !== 'number' || typeof lat !== 'number') return undefined;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return undefined;
  return [lng, lat];
}

/* ------------------------------------------------------------------ */
/* Public API                                                           */
/* ------------------------------------------------------------------ */

/** Map ONE untrusted GeoJSON feature to a domain Site. Never throws. */
export function mapFeatureToSite(feature: unknown): MapResult {
  if (!isRecord(feature) || !isRecord(feature.properties)) {
    return { ok: false, siteId: undefined, reason: 'feature has no properties object' };
  }
  const props = feature.properties;
  const rawId = typeof props.site_id === 'string' ? props.site_id : undefined;
  const fail = (reason: string): MapResult => ({ ok: false, siteId: rawId, reason });

  const location = readPoint(feature.geometry);
  if (!location) return fail('geometry must be a Point with valid [lng, lat]');

  const badField = findInvalidField(props);
  if (badField !== undefined) return fail(`field "${badField}" is missing or has the wrong type`);

  // Safe: every field's primitive type was checked against FIELD_KINDS above.
  // city/category are still plain strings until checked against their unions below.
  const p = props as unknown as RawSiteAttributes;

  if (!SITE_ID_PATTERN.test(p.site_id)) return fail(`site_id "${p.site_id}" has an invalid format`);
  if (!isOneOf(CITIES, p.city)) return fail(`unknown city "${p.city}"`);
  if (!isOneOf(SITE_CATEGORIES, p.category)) return fail(`unknown category "${p.category}"`);

  const rawModes = splitCsv(p.transit_modes);
  const unknownMode = rawModes.find((mode) => !isOneOf(TRANSIT_MODES, mode));
  if (unknownMode !== undefined) return fail(`unknown transit mode "${unknownMode}"`);
  const modes = rawModes.filter((mode): mode is TransitMode => isOneOf(TRANSIT_MODES, mode));

  return {
    ok: true,
    site: {
      id: p.site_id as SiteId,
      name: p.name,
      city: p.city,
      category: p.category,
      address: p.address,
      location,
      transit: {
        nearestStop: p.nearest_stop,
        modes,
        routes: splitCsv(p.transit_routes),
        walkMinutesToStop: p.walk_min_to_stop,
        peakHeadwayMinutes: p.peak_headway_min,
      },
      ev: {
        stationCount: p.ev_stations,
        level2Ports: p.ev_l2_ports,
        dcFastPorts: p.ev_dcfast_ports,
      },
      demographics: {
        population1Mile: p.pop_1mi,
        medianHouseholdIncome: p.median_hh_income,
        medianAge: p.median_age,
        dailyCommuters: p.daily_commuters,
        populationGrowth5yrPct: p.pop_growth_5yr_pct,
      },
      business: {
        businessCount1Mile: p.businesses_1mi,
        employees1Mile: p.employees_1mi,
        retailSqFtThousands: p.retail_sqft_k,
      },
      dataVintage: p.data_vintage,
      isSynthetic: p.is_synthetic,
    },
  };
}

/**
 * Map a whole (untrusted) FeatureCollection.
 * Throws SiteServiceError('parse') only if the top-level shape is wrong;
 * bad individual features are collected in `issues`, not silently dropped.
 */
export function mapFeatureCollection(json: unknown): {
  sites: Site[];
  issues: MappingIssue[];
} {
  if (!isRecord(json) || json.type !== 'FeatureCollection' || !Array.isArray(json.features)) {
    throw new SiteServiceError('parse', 'Response is not a GeoJSON FeatureCollection');
  }

  const sites: Site[] = [];
  const issues: MappingIssue[] = [];

  (json.features as unknown[]).forEach((feature, index) => {
    const result = mapFeatureToSite(feature);
    if (result.ok) {
      sites.push(result.site);
    } else {
      issues.push({ index, siteId: result.siteId, reason: result.reason });
    }
  });

  return { sites, issues };
}
