import '@arcgis/map-components/components/arcgis-map';
import '@arcgis/map-components/components/arcgis-zoom';

/** Initial view: Redlands, San Bernardino and Riverside. [lng, lat], like GeoJSON. */
const INITIAL_CENTER = [-117.27, 34.04];
const INITIAL_ZOOM = 11;

/** `arcgis/` styles come from the basemap styles service, the only one our key can use. */
const BASEMAP = 'arcgis/light-gray';

/** The ArcGIS map. Sites are added in the next slice of US-4. */
export function SiteMap() {
  return (
    <arcgis-map basemap={BASEMAP} center={INITIAL_CENTER} zoom={INITIAL_ZOOM}>
      <arcgis-zoom slot="top-left" />
    </arcgis-map>
  );
}
