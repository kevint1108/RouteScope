import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MapLegend } from './MapLegend';

describe('MapLegend', () => {
  afterEach(cleanup);

  it('lists every site category', () => {
    render(<MapLegend />);

    const labels = screen.getAllByRole('listitem').map((item) => item.textContent);

    expect(labels).toEqual([
      'Transit hub',
      'Downtown core',
      'Employment center',
      'Retail corridor',
      'Campus',
    ]);
  });
});
