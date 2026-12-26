import { beforeEach, describe, expect, it } from 'vitest';
import { mapFeatureCollection } from '../../services/sites/siteMapper';
import { threeCityCollection } from '../../test/fixtures/sites';
import { siteToGraphic } from './SiteGraphic';

const { sites } = mapFeatureCollection(threeCityCollection);

describe('siteToGraphic', () => {
  beforeEach(() => {
    const { style } = document.documentElement;
    style.setProperty('--rs-color-cat-transit-hub', '#2563eb');
    style.setProperty('--rs-color-cat-campus', '#059669');
  });

  it('puts every popup field into the attributes', () => {
    const [redlands] = sites.map(siteToGraphic);

    expect(redlands?.attributes).toEqual({
      name: 'Downtown Redlands Station Area',
      city: 'Redlands',
      nearestStop: 'Downtown Redlands (Arrow)',
      walkMinutes: 2,
      dcFastPorts: 2,
    });
  });

  it('colors the point by category', () => {
    const colors = sites.map(siteToGraphic).map((graphic) => graphic.symbol?.color?.toHex());

    expect(colors).toEqual(['#2563eb', '#2563eb', '#059669']);
  });
});
