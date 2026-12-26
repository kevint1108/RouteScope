import '@arcgis/map-components/components/arcgis-map';
import '@arcgis/map-components/components/arcgis-zoom';
import '@arcgis/map-components/components/arcgis-popup';
import { useSites } from '../../sites/hooks/useSites';
import Collection from '@arcgis/core/core/Collection.js';
import { siteToGraphic } from '../SiteGraphic';

/** Initial view: Redlands, San Bernardino and Riverside. [lng, lat], like GeoJSON. */
const INITIAL_CENTER = [-117.27, 34.04];
const INITIAL_ZOOM = 11;

/** `arcgis/` styles come from the basemap styles service, the only one our key can use. */
const BASEMAP = 'arcgis/light-gray';

/** The ArcGIS map. Sites are added in the next slice of US-4. */
export function SiteMap() {
  const state = useSites();
  const site = state.status === 'success' ? state.sites : [];
  const graphics = new Collection(site.map(siteToGraphic));

  return (
    <arcgis-map basemap={BASEMAP} center={INITIAL_CENTER} zoom={INITIAL_ZOOM} graphics={graphics}>
      <arcgis-zoom slot="top-left" />
      <arcgis-popup slot="popup" />
      <div slot="top-right">
        {state.status === 'loading' && <p>Loading sites…</p>}
        {state.status === 'error' && <p>{state.error.message}</p>}
        {state.status === 'success' && <p>{state.sites.length} sites</p>}
      </div>
    </arcgis-map>
  );
}
