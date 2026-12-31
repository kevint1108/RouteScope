import { useSites } from '../hooks/useSites';
import './SiteList.css';

/** A walk of up to 5 minutes counts as good transit access. */
const SHORT_WALK_MINUTES = 5;

/** Every site with its key metrics as chips, so sites can be compared at a glance. */
export function SiteList() {
  const state = useSites();
  if (state.status !== 'success') return null;

  return (
    <ul className="site-list">
      {state.sites.map((site) => (
        <li key={site.id} className="site-list__item">
          <h3 className="site-list__name">{site.name}</h3>
          <rs-metric-chip label="DC fast ports" value={site.ev.dcFastPorts} />
          <rs-metric-chip
            label="Walk to stop"
            value={site.transit.walkMinutesToStop}
            unit="min"
            tone={site.transit.walkMinutesToStop <= SHORT_WALK_MINUTES ? 'positive' : 'neutral'}
          />
        </li>
      ))}
    </ul>
  );
}
