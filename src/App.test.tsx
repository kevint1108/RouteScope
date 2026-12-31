import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// jsdom has no WebGL and cannot run the real Calcite elements, so both are replaced.
// These tests only check what App decides to show.
vi.mock('./config/calciteComponents', () => ({}));
vi.mock('./features/map/components/SiteMap', () => ({
  SiteMap: () => <div data-testid="site-map" />,
}));

vi.mock('./features/sites/components/SiteList', () => ({
  SiteList: () => <div data-testid="site-list" />,
}));

const { default: App } = await import('./App');

describe('App', () => {
  afterEach(cleanup);

  it('shows the map when the API key is configured', () => {
    render(<App arcgis={{ status: 'ok', apiKey: 'test-key' }} />);

    expect(screen.queryByTestId('site-map')).not.toBeNull();
    expect(screen.queryByText(/needs an ArcGIS API key/)).toBeNull();
  });

  it.each(['missing', 'invalid'] as const)(
    'shows the setup message instead of the map when the key is %s',
    (status) => {
      render(<App arcgis={{ status, message: 'Copy .env.example to .env.local' }} />);

      expect(screen.queryByTestId('site-map')).toBeNull();
      expect(screen.queryByText(/needs an ArcGIS API key/)).not.toBeNull();
      expect(screen.queryByText('Copy .env.example to .env.local')).not.toBeNull();
    },
  );

  it('switches between light and dark mode', () => {
    const { container } = render(<App arcgis={{ status: 'ok', apiKey: 'test-key' }} />);
    const button = container.querySelector('calcite-action');
    if (!button) throw new Error('Theme button not found');

    fireEvent.click(button);
    expect(document.documentElement.classList.contains('calcite-mode-dark')).toBe(true);

    fireEvent.click(button);
    expect(document.documentElement.classList.contains('calcite-mode-dark')).toBe(false);
  });
});
