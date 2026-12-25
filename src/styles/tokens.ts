import type { SiteCategory } from '../types/site';

/**
 * Typed map: every SiteCategory MUST have a color token.
 * `satisfies` → adding a new category in site.ts without a color here = compile error.
 */
export const CATEGORY_COLOR_TOKEN = {
  transit_hub: '--rs-color-cat-transit-hub',
  downtown_core: '--rs-color-cat-downtown-core',
  employment_center: '--rs-color-cat-employment-center',
  retail_corridor: '--rs-color-cat-retail-corridor',
  campus: '--rs-color-cat-campus',
} as const satisfies Record<SiteCategory, `--rs-${string}`>;

export type CssToken = `--rs-${string}`;

/**
 * Resolve a CSS custom property to its actual value (e.g. "#2563eb").
 * Needed for ArcGIS renderers: map symbols are drawn by WebGL,
 * which cannot read CSS variables.
 */
export function readToken(token: CssToken, el: Element = document.documentElement): string {
  const value = getComputedStyle(el).getPropertyValue(token).trim();
  if (value === '') {
    throw new Error(`Design token ${token} is not defined`);
  }
  return value;
}
