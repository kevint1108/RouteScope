/**
 * One error type for every SiteService implementation.
 * The UI switches on `kind`, never on raw fetch / ArcGIS error shapes.
 */
export type SiteServiceErrorKind = 'http' | 'network' | 'parse' | 'aborted';

export interface SiteServiceErrorOptions {
  readonly status?: number;
  readonly cause?: unknown;
}

export class SiteServiceError extends Error {
  readonly kind: SiteServiceErrorKind;
  readonly status: number | undefined;

  constructor(kind: SiteServiceErrorKind, message: string, options: SiteServiceErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'SiteServiceError';
    this.kind = kind;
    this.status = options.status;
  }
}
