import { describe, expect, it } from 'vitest';
import { resolveArcgisApiKey } from './arcgisApiKey';

const REAL_LOOKING_KEY = 'AAPTxy8BH1VEsoebNVZXo8HurAbCdEfGhIjKlMnOpQrStUvWxYz0123456789';

describe('resolveArcgisApiKey', () => {
  it('accepts a real-looking key and trims surrounding whitespace', () => {
    expect(resolveArcgisApiKey(`  ${REAL_LOOKING_KEY}\n`)).toEqual({
      status: 'ok',
      apiKey: REAL_LOOKING_KEY,
    });
  });

  it.each([
    ['undefined', undefined],
    ['an empty string', ''],
    ['only whitespace', '   '],
  ])('reports "missing" for %s', (_label, raw) => {
    const result = resolveArcgisApiKey(raw);

    expect(result.status).toBe('missing');
    expect(result.status !== 'ok' && result.message).toContain('.env.local');
  });

  it.each([
    ['a placeholder', 'YOUR_API_KEY'],
    ['an angle-bracket placeholder', '<paste key here>'],
    ['a key that is too short', 'abc123'],
    ['a key with inner spaces', 'AAPTxy8BH1VEsoeb NVZXo8HurAbCdEfGh'],
  ])('reports "invalid" for %s', (_label, raw) => {
    expect(resolveArcgisApiKey(raw).status).toBe('invalid');
  });

  it('never echoes the key back in a message', () => {
    const result = resolveArcgisApiKey('YOUR_API_KEY');

    expect(result).not.toHaveProperty('apiKey');
    expect(JSON.stringify(result)).not.toContain('YOUR_API_KEY');
  });
});
