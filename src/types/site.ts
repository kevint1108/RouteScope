/**
 * RouteScope — Site domain types
 *
 * Two layers of types on purpose:
 *  1. SiteAttributes (DTO)  — flat, snake_case, primitive-only.
 *     Mirrors the attribute schema of an ArcGIS FeatureLayer / GeoJSON "properties".
 *     FeatureLayer fields cannot hold nested objects or arrays, so arrays are
 *     stored as comma-separated strings here.
 *  2. Site (domain model)   — nested, camelCase, strongly typed.
 *     What React components and hooks consume. Produced by a mapper (Step 3).
 *
 * Swapping data source (local GeoJSON -> FeatureLayer REST) only touches the DTO side.
 */
import type { Feature, FeatureCollection, Point } from 'geojson';

/* ------------------------------------------------------------------ */
/* Primitive / branded types                                           */
/* ------------------------------------------------------------------ */

/** Branded ID: prevents mixing a SiteId with any random string. */
export type SiteId = string & { readonly __brand: 'SiteId' };

export const CITIES = ['Redlands', 'San Bernardino', 'Riverside'] as const;
export type City = (typeof CITIES)[number];

export const SITE_CATEGORIES = [
  'transit_hub',
  'downtown_core',
  'employment_center',
  'retail_corridor',
  'campus',
] as const;
export type SiteCategory = (typeof SITE_CATEGORIES)[number];

export const TRANSIT_MODES = ['commuter_rail', 'brt', 'local_bus', 'regional_bus'] as const;
export type TransitMode = (typeof TRANSIT_MODES)[number];

/** [longitude, latitude] in WGS84 — GeoJSON order (RFC 7946), NOT lat/lng. */
export type LngLat = readonly [lng: number, lat: number];

/* ------------------------------------------------------------------ */
/* 1. DTO — matches GeoJSON properties / FeatureLayer attributes       */
/* ------------------------------------------------------------------ */

export interface SiteAttributes {
  site_id: string;
  name: string;
  city: City;
  category: SiteCategory;
  address: string;

  // Transit access
  nearest_stop: string;
  transit_modes: string; // CSV of TransitMode, e.g. "commuter_rail,local_bus"
  transit_routes: string; // CSV of route names
  walk_min_to_stop: number;
  peak_headway_min: number;

  // EV charging (within 1 mile)
  ev_stations: number;
  ev_l2_ports: number;
  ev_dcfast_ports: number;

  // Demographics (1-mile ring)
  pop_1mi: number;
  median_hh_income: number;
  median_age: number;
  daily_commuters: number;
  pop_growth_5yr_pct: number;

  // Business density (1-mile ring)
  businesses_1mi: number;
  employees_1mi: number;
  retail_sqft_k: number;

  // Metadata
  data_vintage: string; // ISO date
  is_synthetic: boolean;
}

export type SiteFeature = Feature<Point, SiteAttributes>;
export type SiteFeatureCollection = FeatureCollection<Point, SiteAttributes>;

/* ------------------------------------------------------------------ */
/* 2. Domain model — what the UI consumes                              */
/* ------------------------------------------------------------------ */

export interface TransitAccess {
  readonly nearestStop: string;
  readonly modes: readonly TransitMode[];
  readonly routes: readonly string[];
  readonly walkMinutesToStop: number;
  readonly peakHeadwayMinutes: number;
}

export interface EvChargingSummary {
  readonly stationCount: number;
  readonly level2Ports: number;
  readonly dcFastPorts: number;
}

export interface DemographicMetrics {
  readonly population1Mile: number;
  readonly medianHouseholdIncome: number;
  readonly medianAge: number;
  readonly dailyCommuters: number;
  readonly populationGrowth5yrPct: number;
}

export interface BusinessDensityMetrics {
  readonly businessCount1Mile: number;
  readonly employees1Mile: number;
  readonly retailSqFtThousands: number;
}

export interface Site {
  readonly id: SiteId;
  readonly name: string;
  readonly city: City;
  readonly category: SiteCategory;
  readonly address: string;
  readonly location: LngLat;
  readonly transit: TransitAccess;
  readonly ev: EvChargingSummary;
  readonly demographics: DemographicMetrics;
  readonly business: BusinessDensityMetrics;
  readonly dataVintage: string;
  readonly isSynthetic: boolean;
}

/* ------------------------------------------------------------------ */
/* Query contract shared by every data service implementation          */
/* ------------------------------------------------------------------ */

export interface SiteQuery {
  readonly cities?: readonly City[];
  readonly categories?: readonly SiteCategory[];
  readonly minDcFastPorts?: number;
  readonly maxWalkMinutes?: number;
}
