/// <reference types="@arcgis/map-components/types/react" />
/// <reference types="@esri/calcite-components/types/react" />

/**
 * Typed environment variables (augments Vite's ImportMetaEnv).
 * Only variables prefixed with VITE_ are exposed to browser code — and they end up
 * in the public JS bundle, so they must never hold real secrets.
 */
interface ImportMetaEnv {
  /**
   * ArcGIS Location Platform API key.
   * Scope it to "Basemap styles service" only and restrict referrers.
   * Optional: when missing, the app shows a setup message instead of a broken map.
   */
  readonly VITE_ARCGIS_API_KEY?: string;
}
