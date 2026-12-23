import { useEffect, useState } from 'react';
import { siteService, SiteServiceError } from '../../../services/sites';
import type { MappingIssue, SiteService } from '../../../services/sites';
import type { Site, SiteQuery } from '../../../types/site';

/** Discriminated union: `sites` only exists when status is 'success'. */
export type SitesState =
  | { readonly status: 'loading' }
  | {
      readonly status: 'success';
      readonly sites: readonly Site[];
      readonly issues: readonly MappingIssue[];
    }
  | { readonly status: 'error'; readonly error: SiteServiceError };

type SettledState = Exclude<SitesState, { status: 'loading' }>;

function toSiteServiceError(error: unknown): SiteServiceError {
  return error instanceof SiteServiceError
    ? error
    : new SiteServiceError('network', 'Unexpected error while loading sites', { cause: error });
}

/**
 * Load sites for a query.
 *
 * - `query` is compared by VALUE (serialized key), so callers may pass inline objects.
 * - 'loading' is DERIVED (settled result belongs to an older key) — no setState in the
 *   effect body, no flash of stale data.
 * - Changing the query or unmounting aborts the in-flight request; aborts are ignored.
 */
export function useSites(query: SiteQuery = {}, service: SiteService = siteService): SitesState {
  const queryKey = JSON.stringify(query);
  const [settled, setSettled] = useState<{ key: string; state: SettledState } | undefined>();

  useEffect(() => {
    const controller = new AbortController();
    // Safe: queryKey is our own JSON.stringify(SiteQuery) from this render.
    const currentQuery = JSON.parse(queryKey) as SiteQuery;

    service
      .getSites(currentQuery, controller.signal)
      .then(({ sites, issues }) => {
        if (controller.signal.aborted) return;
        setSettled({ key: queryKey, state: { status: 'success', sites, issues } });
      })
      .catch((error: unknown) => {
        const serviceError = toSiteServiceError(error);
        if (controller.signal.aborted || serviceError.kind === 'aborted') return;
        setSettled({ key: queryKey, state: { status: 'error', error: serviceError } });
      });

    return () => {
      controller.abort();
    };
  }, [queryKey, service]);

  return settled?.key === queryKey ? settled.state : { status: 'loading' };
}
