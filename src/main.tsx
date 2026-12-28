import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './index.css';
import './components/rs-metric-chip/RsMetricChip';
import App from './App';
import { configureArcGIS } from './config/configureArcGIS';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element #root not found in index.html');

// Must run before the first render: the SDK reads the key on its first request.
const arcgis = configureArcGIS();

createRoot(rootEl).render(
  <StrictMode>
    <App arcgis={arcgis} />
  </StrictMode>,
);
