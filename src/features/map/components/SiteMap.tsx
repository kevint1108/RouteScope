import '@arcgis/map-components/components/arcgis-map';
import '@arcgis/map-components/components/arcgis-zoom';
import '@arcgis/map-components/components/arcgis-popup';
import { useSites } from '../../sites/hooks/useSites';
import Collection from '@arcgis/core/core/Collection.js';
import { siteToGraphic } from '../SiteGraphic';
import { MapStatus } from './MapStatus';
import { MapLegend } from './MapLegend';

/** Initial view: Redlands, San Bernardino and Riverside. [lng, lat], like GeoJSON. */
const INITIAL_CENTER = [-117.27, 34.04];
const INITIAL_ZOOM = 11;

/** `arcgis/` styles come from the basemap styles service, the only one our key can use. */
const LIGHT_BASEMAP = 'arcgis/light-gray';
const DARK_BASEMAP = 'arcgis/dark-gray';

interface SiteMapProps {
  readonly isDark: boolean;
}

/** The ArcGIS map. Sites are added in the next slice of US-4. */
export function SiteMap({ isDark }: SiteMapProps) {
  const state = useSites();
  const site = state.status === 'success' ? state.sites : [];
  const graphics = new Collection(site.map(siteToGraphic));

  return (
    <arcgis-map
      basemap={isDark ? DARK_BASEMAP : LIGHT_BASEMAP}
      center={INITIAL_CENTER}
      zoom={INITIAL_ZOOM}
      graphics={graphics}
    >
      <arcgis-zoom slot="top-left" />
      <arcgis-popup slot="popup" />
      <div slot="top-right">
        <MapStatus state={state} />
      </div>
      <div slot="bottom-left">
        <MapLegend />
      </div>
    </arcgis-map>
  );
}
