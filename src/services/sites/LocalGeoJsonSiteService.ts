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

/** Reject as soon as `signal` aborts, otherwise settle with `promise`. */
function raceWithAbort<T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(new SiteServiceError('aborted', 'Site request was aborted'));
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => {
      reject(new SiteServiceError('aborted', 'Site request was aborted'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(resolve, reject).finally(() => {
      signal.removeEventListener('abort', onAbort);
    });
  });
}

/**
 * Loads sites from a static GeoJSON file over HTTP — same async shape as a REST
 * endpoint, so swapping to an ArcGIS FeatureLayer touches only this layer.
 *
 * The file is fetched and mapped ONCE, then cached; each getSites() call only
 * re-filters. A caller's AbortSignal cancels *that caller's wait*, not the shared
 * download, so one unmounting component can't poison the cache for everyone else.
 */
export class LocalGeoJsonSiteService implements SiteService {
  readonly #url: string;
  readonly #fetch: typeof fetch;
  #cache: Promise<SiteLoadResult> | undefined;

  constructor(options: LocalGeoJsonSiteServiceOptions = {}) {
    this.#url = options.url ?? `${import.meta.env.BASE_URL}data/sites.geojson`;
    this.#fetch = options.fetchFn ?? globalThis.fetch.bind(globalThis);
  }

  async getSites(query: SiteQuery = {}, signal?: AbortSignal): Promise<SiteLoadResult> {
    const { sites, issues } = await raceWithAbort(this.#loadAll(), signal);
    return { sites: filterSites(sites, query), issues };
  }

  /** Drop the cache so the next call re-downloads (e.g. a "Retry" button). */
  invalidate(): void {
    this.#cache = undefined;
  }

  #loadAll(): Promise<SiteLoadResult> {
    this.#cache ??= this.#fetchJson()
      .then(mapFeatureCollection)
      .catch((error: unknown) => {
        this.#cache = undefined; // never cache a failure — allow retry
        throw error;
      });
    return this.#cache;
  }

  async #fetchJson(): Promise<unknown> {
    let response: Response;
    try {
      response = await this.#fetch(this.#url);
    } catch (error) {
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
