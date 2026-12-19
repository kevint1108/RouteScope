import type { Site, SiteQuery } from '../../types/site';

/**
 * Pure, synchronous filter. Lives outside the service so it can be
 * unit-tested without fetch and reused by any SiteService implementation.
 * (A FeatureLayer implementation will translate SiteQuery to a SQL `where` instead.)
 */
export function filterSites(sites: readonly Site[], query: SiteQuery = {}): Site[] {
  const { cities, categories, minDcFastPorts, maxWalkMinutes } = query;

  return sites.filter(
    (site) =>
      (cities === undefined || cities.length === 0 || cities.includes(site.city)) &&
      (categories === undefined || categories.length === 0 || categories.includes(site.category)) &&
      (minDcFastPorts === undefined || site.ev.dcFastPorts >= minDcFastPorts) &&
      (maxWalkMinutes === undefined || site.transit.walkMinutesToStop <= maxWalkMinutes),
  );
}
