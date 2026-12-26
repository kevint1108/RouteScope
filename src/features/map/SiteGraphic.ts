import Graphic from '@arcgis/core/Graphic.js';
import { CATEGORY_COLOR_TOKEN, readToken } from '../../styles/tokens';
import type { Site } from '../../types/site';

/** Turn one Site into a point that ArcGIS can draw. */
export function siteToGraphic(site: Site): Graphic {
  const [longitude, latitude] = site.location;
  const color = readToken(CATEGORY_COLOR_TOKEN[site.category]);

  return new Graphic({
    geometry: { type: 'point', longitude, latitude },
    symbol: { type: 'simple-marker', color, size: 12 },
    attributes: {
      name: site.name,
      city: site.city,
      nearestStop: site.transit.nearestStop,
      walkMinutes: site.transit.walkMinutesToStop,
      dcFastPorts: site.ev.dcFastPorts,
    },
    popupTemplate: {
      title: '{name}',
      content: [
        {
          type: 'fields',
          fieldInfos: [
            { fieldName: 'city', label: 'City' },
            { fieldName: 'nearestStop', label: 'Nearest stop' },
            { fieldName: 'walkMinutes', label: 'Walk to stop (min)' },
            { fieldName: 'dcFastPorts', label: 'DC fast ports' },
          ],
        },
      ],
    },
  });
}
