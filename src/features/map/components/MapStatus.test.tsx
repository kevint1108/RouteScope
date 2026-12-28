import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SiteServiceError } from '../../../services/sites';
import { MapStatus } from './MapStatus';

describe('MapStatus', () => {
  afterEach(cleanup);

  it('says that the sites are loading', () => {
    render(<MapStatus state={{ status: 'loading' }} />);

    expect(screen.queryByText('Loading sites...')).not.toBeNull();
  });

  it('explains what went wrong when loading fails', () => {
    const error = new SiteServiceError('http', 'HTTP 500 while loading sites');
    render(<MapStatus state={{ status: 'error', error }} />);

    expect(screen.queryByText('The sites could not be loaded')).not.toBeNull();
    expect(screen.queryByText('HTTP 500 while loading sites')).not.toBeNull();
  });

  it('shows how many sites were loaded', () => {
    render(<MapStatus state={{ status: 'success', sites: [], issues: [] }} />);

    expect(screen.queryByText('0 sites')).not.toBeNull();
  });
});
