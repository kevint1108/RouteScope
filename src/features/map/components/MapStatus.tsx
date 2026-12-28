import type { SitesState } from '../../sites/hooks/useSites';

interface MapStatusProps {
  readonly state: SitesState;
}

/** Tells the user whether the sites are loading, failed or ready. */
export function MapStatus({ state }: MapStatusProps) {
  switch (state.status) {
    case 'loading':
      return (
        <calcite-notice open icon="clock">
          <div slot="message">Loading sites...</div>
        </calcite-notice>
      );
    case 'error':
      return (
        <calcite-notice open kind="danger" icon="exclamation-mark-triangle">
          <div slot="title">The sites could not be loaded</div>
          <div slot="message">{state.error.message}</div>
        </calcite-notice>
      );
    case 'success':
      return (
        <calcite-notice open icon="pin">
          <div slot="message">{state.sites.length} sites</div>
        </calcite-notice>
      );
  }
}
