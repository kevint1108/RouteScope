/**
 * Pure validation of the ArcGIS API key coming from the environment.
 * No SDK imports here, so it is trivial to unit-test.
 */
export type ArcgisApiKeyStatus =
  | { readonly status: 'ok'; readonly apiKey: string }
  | { readonly status: 'missing' | 'invalid'; readonly message: string };

const SETUP_HINT =
  'Copy .env.example to .env.local, paste your ArcGIS Location Platform API key into ' +
  'VITE_ARCGIS_API_KEY, then restart `npm run dev`.';

/** Values people commonly leave in by mistake. */
const PLACEHOLDER = /^(your[_-]?api[_-]?key|api[_-]?key|changeme|x+|<.*>)$/i;

/** Real keys are long opaque tokens; anything this short is a typo or a placeholder. */
const MIN_KEY_LENGTH = 20;

export function resolveArcgisApiKey(raw: string | undefined): ArcgisApiKeyStatus {
  const apiKey = raw?.trim() ?? '';

  if (apiKey === '') {
    return { status: 'missing', message: `No ArcGIS API key found. ${SETUP_HINT}` };
  }
  if (PLACEHOLDER.test(apiKey) || /\s/.test(apiKey) || apiKey.length < MIN_KEY_LENGTH) {
    return {
      status: 'invalid',
      message: `VITE_ARCGIS_API_KEY does not look like a real API key. ${SETUP_HINT}`,
    };
  }
  return { status: 'ok', apiKey };
}
