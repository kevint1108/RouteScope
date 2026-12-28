import { CATEGORY_COLOR_TOKEN } from '../../../styles/tokens';
import { SITE_CATEGORIES, type SiteCategory } from '../../../types/site';
import './MapLegend.css';

const CATEGORY_LABEL: Record<SiteCategory, string> = {
  transit_hub: 'Transit hub',
  downtown_core: 'Downtown core',
  employment_center: 'Employment center',
  retail_corridor: 'Retail corridor',
  campus: 'Campus',
};

/** Explains what each point color on the map means. */
export function MapLegend() {
  return (
    <ul className="map-legend" aria-label="Site categories">
      {SITE_CATEGORIES.map((category) => (
        <li key={category} className="map-legend__item">
          <span
            className="map-legend__dot"
            style={{ backgroundColor: `var(${CATEGORY_COLOR_TOKEN[category]})` }}
          />
          {CATEGORY_LABEL[category]}
        </li>
      ))}
    </ul>
  );
}
