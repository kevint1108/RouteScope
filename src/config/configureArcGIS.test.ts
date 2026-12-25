import { beforeEach, describe, expect, it, vi } from 'vitest';

// Replace the real SDK config with a plain object we can inspect.
const fakeConfig = vi.hoisted(() => ({
  applicationName: '',
  apiKeys: {},
  request: { useIdentity: true },
}));
vi.mock('@arcgis/core/config.js', () => ({ default: fakeConfig }));

const { configureArcGIS } = await import('./configureArcGIS');

const REAL_LOOKING_KEY = 'AAPTxy8BH1VEsoebNVZXo8HurAbCdEfGhIjKlMnOpQrStUvWxYz0123456789';

describe('configureArcGIS', () => {
  beforeEach(() => {
    fakeConfig.applicationName = '';
    fakeConfig.apiKeys = {};
    fakeConfig.request.useIdentity = true;
  });

  it('applies a valid key to basemapStyles only and returns "ok"', () => {
    const result = configureArcGIS(REAL_LOOKING_KEY);

    expect(result.status).toBe('ok');
    expect(fakeConfig.apiKeys).toEqual({ basemapStyles: REAL_LOOKING_KEY });
    expect(fakeConfig.applicationName).toBe('RouteScope');
  });

  it('does not touch the key when it is missing', () => {
    const result = configureArcGIS('');

    expect(result.status).toBe('missing');
    expect(fakeConfig.apiKeys).toEqual({});
  });

  it('turns off the ArcGIS sign-in dialog, because the app is public', () => {
    configureArcGIS(REAL_LOOKING_KEY);

    expect(fakeConfig.request.useIdentity).toBe(false);
  });
});
