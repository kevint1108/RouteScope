import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './RsMetricChip';

function renderChip(attributes: string): Element {
  document.body.innerHTML = `<rs-metric-chip ${attributes}></rs-metric-chip>`;
  const chip = document.querySelector('rs-metric-chip');
  if (!chip) throw new Error('Chip not found');
  return chip;
}

function shownText(chip: Element): (string | null)[] {
  const parts = chip.shadowRoot?.querySelectorAll('strong, span') ?? [];
  return [...parts].map((part) => part.textContent);
}

function valueColor(chip: Element): string {
  const value = chip.shadowRoot?.querySelector('strong');
  if (!value) throw new Error('Value not found');
  return getComputedStyle(value).color;
}

describe('rs-metric-chip', () => {
  beforeEach(() => {
    const root = document.documentElement.style;
    root.setProperty('--rs-color-text-1', 'rgb(0, 0, 0)');
    root.setProperty('--rs-color-tone-positive', 'rgb(0, 128, 0)');
    root.setProperty('--rs-color-tone-warning', 'rgb(200, 100, 0)');
  });

  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('style');
  });

  it('shows the value, unit and label', () => {
    const chip = renderChip('value="18" unit="min" label="Walk to stop"');

    expect(shownText(chip)).toEqual(['18', 'min', 'Walk to stop']);
  });

  it.each(['value', 'unit', 'label'])('updates when %s changes', (name) => {
    const chip = renderChip('value="18" unit="min" label="Walk to stop"');

    chip.setAttribute(name, 'new');

    expect(shownText(chip)).toContain('new');
  });

  it('gives screen readers one sentence', () => {
    const attachInternals = vi.spyOn(HTMLElement.prototype, 'attachInternals');
    renderChip('value="4" label="DC fast ports"');

    expect(attachInternals.mock.results[0]?.value).toMatchObject({
      role: 'img',
      ariaLabel: 'DC fast ports: 4',
    });
  });

  it.each([
    ['positive', 'rgb(0, 128, 0)'],
    ['warning', 'rgb(200, 100, 0)'],
    ['neutral', 'rgb(0, 0, 0)'],
    ['banana', 'rgb(0, 0, 0)'],
  ])('colors the value for tone "%s"', (tone, color) => {
    const chip = renderChip(`value="4" label="DC fast ports" tone="${tone}"`);

    expect(valueColor(chip)).toBe(color);
  });
});
