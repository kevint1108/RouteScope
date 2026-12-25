import './config/calciteComponents';
import type { ArcgisApiKeyStatus } from './config/arcgisApiKey';
import { SiteMap } from './features/map/components/SiteMap';

interface AppProps {
  readonly arcgis: ArcgisApiKeyStatus;
}

function App({ arcgis }: AppProps) {
  return (
    <calcite-shell>
      <calcite-navigation slot="header">
        <calcite-navigation-logo
          slot="logo"
          heading="RouteScope"
          description="Redlands, San Bernardino, Riverside"
        />
      </calcite-navigation>

      {arcgis.status === 'ok' ? (
        <SiteMap />
      ) : (
        <calcite-notice open kind="warning" icon="key">
          <div slot="title">The map needs an ArcGIS API key</div>
          <div slot="message">{arcgis.message}</div>
        </calcite-notice>
      )}
    </calcite-shell>
  );
}

export default App;
