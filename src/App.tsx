import { useState } from 'react';
import './config/calciteComponents';
import type { ArcgisApiKeyStatus } from './config/arcgisApiKey';
import { SiteMap } from './features/map/components/SiteMap';
import { SiteList } from './features/sites/components/SiteList';

interface AppProps {
  readonly arcgis: ArcgisApiKeyStatus;
}

function App({ arcgis }: AppProps) {
  const [isDark, setIsDark] = useState(false);

  function toggleTheme() {
    const next = !isDark;
    document.documentElement.classList.toggle('calcite-mode-dark', next);
    setIsDark(next);
  }

  return (
    <calcite-shell>
      <calcite-navigation slot="header">
        <calcite-navigation-logo
          slot="logo"
          heading="RouteScope"
          description="Redlands, San Bernardino, Riverside"
        />
        <calcite-action
          slot="content-end"
          icon={isDark ? 'brightness' : 'moon'}
          text={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
        />
      </calcite-navigation>
      <calcite-shell-panel slot="panel-end">
        <calcite-panel heading="Sites">
          <SiteList />
        </calcite-panel>
      </calcite-shell-panel>

      {arcgis.status === 'ok' ? (
        <SiteMap isDark={isDark} />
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
