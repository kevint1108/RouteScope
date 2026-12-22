/**
 * Public API of the sites data layer. UI/hooks import from here only.
 */
import { LocalGeoJsonSiteService } from './LocalGeoJsonSiteService';
import type { SiteService } from './SiteService';

export type { MappingIssue, SiteLoadResult, SiteService } from './SiteService';
export { SiteServiceError } from './SiteServiceError';
export type { SiteServiceErrorKind } from './SiteServiceError';

/**
 * Composition root for the data source.
 * Later: return a FeatureLayerSiteService based on config — no UI changes needed.
 */
export function createSiteService(): SiteService {
  return new LocalGeoJsonSiteService();
}

/** App-wide singleton so the service's cache is shared by every component. */
export const siteService: SiteService = createSiteService();
