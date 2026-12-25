import esriConfig from '@arcgis/core/config.js';
import { resolveArcgisApiKey } from './arcgisApiKey';
import type { ArcgisApiKeyStatus } from './arcgisApiKey';

/**
 * Configure the ArcGIS Maps SDK once, at startup.
 *
 * Must run BEFORE the first map renders: the SDK reads the key when it makes its
 * first request, and a key set afterwards is ignored.
 *
 * The key is applied to `apiKeys.basemapStyles` only (least privilege): it is sent
 * to the basemap styles service and nowhere else.
 */
export function configureArcGIS(
  rawKey: string | undefined = import.meta.env.VITE_ARCGIS_API_KEY,
): ArcgisApiKeyStatus {
  const result = resolveArcgisApiKey(rawKey);

  esriConfig.applicationName = 'RouteScope';
  // Public app: a rejected key must surface as an error, not as a sign-in dialog.
  esriConfig.request.useIdentity = false;
  if (result.status === 'ok') {
    esriConfig.apiKeys.basemapStyles = result.apiKey;
  }

  return result;
}
