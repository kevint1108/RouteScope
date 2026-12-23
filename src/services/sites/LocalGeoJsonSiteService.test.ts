import { describe, expect, it, vi } from 'vitest';
import { jsonResponse, threeCityCollection } from '../../test/fixtures/sites';
import { LocalGeoJsonSiteService } from './LocalGeoJsonSiteService';
import { SiteServiceError } from './SiteServiceError';

const okFetch = () => vi.fn<typeof fetch>(() => Promise.resolve(jsonResponse(threeCityCollection)));

/** A fetch that never settles until `release()` is called. */
function gatedFetch() {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const fetchFn = vi.fn<typeof fetch>(async () => {
    await gate;
    return jsonResponse(threeCityCollection);
  });
  return {
    fetchFn,
    release: () => {
      release();
    },
  };
}

describe('LocalGeoJsonSiteService', () => {
  describe('success path', () => {
    it('loads, maps and returns all sites with no issues', async () => {
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn: okFetch() });

      const result = await service.getSites();

      expect(result.sites).toHaveLength(3);
      expect(result.issues).toEqual([]);
    });

    it('applies the SiteQuery filter', async () => {
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn: okFetch() });

      const { sites } = await service.getSites({ cities: ['San Bernardino'] });

      expect(sites.map((site) => site.id)).toEqual(['RS-SB-001']);
    });

    it('defaults to `${BASE_URL}data/sites.geojson`', async () => {
      const fetchFn = okFetch();
      await new LocalGeoJsonSiteService({ fetchFn }).getSites();

      expect(fetchFn).toHaveBeenCalledWith('/data/sites.geojson');
    });
  });

  describe('error path', () => {
    it('rejects with kind "http" and the status when the server returns 500', async () => {
      const service = new LocalGeoJsonSiteService({
        url: '/test.geojson',
        fetchFn: () => Promise.resolve(new Response('boom', { status: 500 })),
      });

      await expect(service.getSites()).rejects.toMatchObject({ kind: 'http', status: 500 });
    });

    it('rejects with kind "network" when fetch itself fails', async () => {
      const service = new LocalGeoJsonSiteService({
        url: '/test.geojson',
        fetchFn: () => Promise.reject(new TypeError('Failed to fetch')),
      });

      const error: unknown = await service.getSites().catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(SiteServiceError);
      expect(error).toMatchObject({ kind: 'network' });
      expect((error as SiteServiceError).cause).toBeInstanceOf(TypeError);
    });

    it('rejects with kind "parse" when the body is not JSON', async () => {
      const service = new LocalGeoJsonSiteService({
        url: '/test.geojson',
        fetchFn: () => Promise.resolve(new Response('{not json')),
      });

      await expect(service.getSites()).rejects.toMatchObject({ kind: 'parse' });
    });
  });

  describe('caching', () => {
    it('fetches the file once and re-filters for later queries', async () => {
      const fetchFn = okFetch();
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn });

      await service.getSites({ cities: ['Redlands'] });
      await service.getSites({ cities: ['Riverside'] });
      await service.getSites();

      expect(fetchFn).toHaveBeenCalledTimes(1);
    });

    it('does not cache failures, so the next call retries', async () => {
      const fetchFn = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(new Response('', { status: 503 }))
        .mockResolvedValueOnce(jsonResponse(threeCityCollection));
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn });

      await expect(service.getSites()).rejects.toMatchObject({ kind: 'http', status: 503 });
      await expect(service.getSites()).resolves.toMatchObject({ issues: [] });
      expect(fetchFn).toHaveBeenCalledTimes(2);
    });

    it('re-downloads after invalidate()', async () => {
      const fetchFn = okFetch();
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn });

      await service.getSites();
      service.invalidate();
      await service.getSites();

      expect(fetchFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('cancellation', () => {
    it('rejects immediately with kind "aborted" for an already-aborted signal', async () => {
      const controller = new AbortController();
      controller.abort();
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn: okFetch() });

      await expect(service.getSites({}, controller.signal)).rejects.toMatchObject({
        kind: 'aborted',
      });
    });

    it('rejects with kind "aborted" when aborted mid-request', async () => {
      const { fetchFn, release } = gatedFetch();
      const controller = new AbortController();
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn });

      const pending = service.getSites({}, controller.signal);
      controller.abort();
      release();

      await expect(pending).rejects.toMatchObject({ kind: 'aborted' });
    });

    it("one caller's abort does not poison the shared cache for others", async () => {
      const { fetchFn, release } = gatedFetch();
      const service = new LocalGeoJsonSiteService({ url: '/test.geojson', fetchFn });
      const unmounting = new AbortController();

      const aborted = service.getSites({}, unmounting.signal);
      const stillWaiting = service.getSites({ cities: ['Riverside'] });
      unmounting.abort();
      release();

      await expect(aborted).rejects.toMatchObject({ kind: 'aborted' });
      await expect(stillWaiting).resolves.toMatchObject({ sites: [{ id: 'RS-RIV-002' }] });
      expect(fetchFn).toHaveBeenCalledTimes(1);
    });
  });
});
