import type { SiteQuery } from '../../types/site';
import { filterSites } from './filterSites';
import { mapFeatureCollection } from './siteMapper';
import type { SiteLoadResult, SiteService } from './SiteService';
import { SiteServiceError } from './SiteServiceError';

export interface LocalGeoJsonSiteServiceOptions {
  /** Defaults to `${BASE_URL}data/sites.geojson` (works under a sub-path deploy). */
  readonly url?: string;
  /** Injected in tests; defaults to the browser's fetch. */
  readonly fetchFn?: typeof fetch;
}

/**
 * Loads sites from a static GeoJSON file over HTTP — same async shape as a REST
 * endpoint, so swapping to an ArcGIS FeatureLayer touches only this layer.
 */
export class LocalGeoJsonSiteService implements SiteService {
  readonly #url: string;
  readonly #fetch: typeof fetch;

  constructor(options: LocalGeoJsonSiteServiceOptions = {}) {
    this.#url = options.url ?? `${import.meta.env.BASE_URL}data/sites.geojson`;
    this.#fetch = options.fetchFn ?? globalThis.fetch.bind(globalThis);
  }

  async getSites(query: SiteQuery = {}, signal?: AbortSignal): Promise<SiteLoadResult> {
    const json = await this.#fetchJson(signal);
    const { sites, issues } = mapFeatureCollection(json);
    return { sites: filterSites(sites, query), issues };
  }

  async #fetchJson(signal: AbortSignal | undefined): Promise<unknown> {
    let response: Response;
    try {
      // RequestInit.signal is `AbortSignal | null`; with exactOptionalPropertyTypes
      // we may not pass `undefined`, so map it to `null`.
      response = await this.#fetch(this.#url, { signal: signal ?? null });
    } catch (error) {
      if (signal?.aborted === true) {
        throw new SiteServiceError('aborted', 'Site request was aborted', { cause: error });
      }
      throw new SiteServiceError('network', `Network error while loading ${this.#url}`, {
        cause: error,
      });
    }

    // fetch does NOT reject on 404/500 — we must check `ok` ourselves.
    if (!response.ok) {
      throw new SiteServiceError(
        'http',
        `HTTP ${String(response.status)} while loading ${this.#url}`,
        { status: response.status },
      );
    }

    try {
      return (await response.json()) as unknown;
    } catch (error) {
      throw new SiteServiceError('parse', 'Response body is not valid JSON', { cause: error });
    }
  }
}
