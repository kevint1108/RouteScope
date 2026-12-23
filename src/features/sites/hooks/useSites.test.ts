import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SiteLoadResult, SiteService } from '../../../services/sites';
import { filterSites } from '../../../services/sites/filterSites';
import { LocalGeoJsonSiteService } from '../../../services/sites/LocalGeoJsonSiteService';
import { mapFeatureCollection } from '../../../services/sites/siteMapper';
import { jsonResponse, threeCityCollection } from '../../../test/fixtures/sites';
import type { SiteQuery } from '../../../types/site';
import { useSites } from './useSites';

const okFetch = () => vi.fn<typeof fetch>(() => Promise.resolve(jsonResponse(threeCityCollection)));

const allSites = mapFeatureCollection(threeCityCollection).sites;

interface PendingCall {
  readonly query: SiteQuery;
  readonly signal: AbortSignal | undefined;
  readonly resolve: () => void;
}

/**
 * Fake SiteService: every call stays pending until the test resolves it,
 * in ANY order. It deliberately ignores the abort signal, so a stale response
 * really does arrive late — the hook alone must ignore it.
 */
function deferredService(): { service: SiteService; calls: PendingCall[] } {
  const calls: PendingCall[] = [];
  const service: SiteService = {
    getSites: (query = {}, signal) =>
      new Promise<SiteLoadResult>((resolve) => {
        calls.push({
          query,
          signal,
          resolve: () => {
            resolve({ sites: filterSites(allSites, query), issues: [] });
          },
        });
      }),
  };
  return { service, calls };
}

const cities = (state: ReturnType<typeof useSites>): string[] =>
  state.status === 'success' ? state.sites.map((site) => site.city) : [];

describe('useSites', () => {
  it('goes loading → success with the filtered sites', async () => {
    const service = new LocalGeoJsonSiteService({ url: '/t', fetchFn: okFetch() });

    const { result } = renderHook(() => useSites({ cities: ['Riverside'] }, service));

    expect(result.current.status).toBe('loading');
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    expect(cities(result.current)).toEqual(['Riverside']);
  });

  it('goes loading → error with a typed SiteServiceError', async () => {
    const service = new LocalGeoJsonSiteService({
      url: '/t',
      fetchFn: () => Promise.resolve(new Response('', { status: 500 })),
    });

    const { result } = renderHook(() => useSites({}, service));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current).toMatchObject({ error: { kind: 'http', status: 500 } });
  });

  it('shows loading again when the query changes, then the new result', async () => {
    const service = new LocalGeoJsonSiteService({ url: '/t', fetchFn: okFetch() });
    const { result, rerender } = renderHook(
      ({ query }: { query: SiteQuery }) => useSites(query, service),
      {
        initialProps: { query: { cities: ['Redlands'] } },
      },
    );
    await waitFor(() => {
      expect(cities(result.current)).toEqual(['Redlands']);
    });

    rerender({ query: { cities: ['San Bernardino'] } });

    expect(result.current.status).toBe('loading');
    await waitFor(() => {
      expect(cities(result.current)).toEqual(['San Bernardino']);
    });
  });

  it('does not refetch for a new object with the same value', async () => {
    const fetchFn = okFetch();
    const service = new LocalGeoJsonSiteService({ url: '/t', fetchFn });
    const { result, rerender } = renderHook(
      ({ query }: { query: SiteQuery }) => useSites(query, service),
      {
        initialProps: { query: { cities: ['Redlands'] } },
      },
    );
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    rerender({ query: { cities: ['Redlands'] } });

    expect(result.current.status).toBe('success');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('race: a stale response arriving LAST never overwrites the newest query', async () => {
    const { service, calls } = deferredService();
    const { result, rerender } = renderHook(
      ({ query }: { query: SiteQuery }) => useSites(query, service),
      {
        initialProps: { query: { cities: ['Riverside'] } },
      },
    );
    rerender({ query: { cities: ['San Bernardino'] } });

    calls[1]?.resolve(); // newest (San Bernardino) arrives first
    await waitFor(() => {
      expect(cities(result.current)).toEqual(['San Bernardino']);
    });
    calls[0]?.resolve(); // stale (Riverside) arrives last
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(cities(result.current)).toEqual(['San Bernardino']);
  });

  it('aborts the previous request when the query changes', () => {
    const { service, calls } = deferredService();
    const { rerender } = renderHook(({ query }: { query: SiteQuery }) => useSites(query, service), {
      initialProps: { query: { cities: ['Riverside'] } },
    });

    rerender({ query: { cities: ['Redlands'] } });

    expect(calls[0]?.signal?.aborted).toBe(true);
    expect(calls[1]?.signal?.aborted).toBe(false);
  });

  it('aborts the in-flight request on unmount', () => {
    const { service, calls } = deferredService();
    const { unmount } = renderHook(() => useSites({}, service));

    unmount();

    expect(calls[0]?.signal?.aborted).toBe(true);
  });
});
