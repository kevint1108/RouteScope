import type { Site, SiteQuery } from '../../types/site';

/** A feature that could not be turned into a Site, kept for reporting. */
export interface MappingIssue {
  readonly index: number;
  readonly siteId: string | undefined;
  readonly reason: string;
}

export interface SiteLoadResult {
  /** Sites that passed validation AND match the query. */
  readonly sites: readonly Site[];
  /** Features rejected by validation across the WHOLE dataset (not affected by the query). */
  readonly issues: readonly MappingIssue[];
}

/**
 * The contract the UI depends on.
 * Implementations: LocalGeoJsonSiteService (now), FeatureLayerSiteService (later).
 */
export interface SiteService {
  getSites(query?: SiteQuery, signal?: AbortSignal): Promise<SiteLoadResult>;
}
