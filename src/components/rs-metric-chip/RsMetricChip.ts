const STYLES = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--rs-space-2);
    padding: var(--rs-space-1) var(--rs-space-3);
    font-family: var(--rs-font-family);
    line-height: var(--rs-line-height);
    background-color: var(--rs-color-surface);
    border: 1px solid var(--rs-color-border);
    border-radius: var(--rs-radius-pill);
  }

  strong {
    font-size: var(--rs-font-size-md);
    font-weight: 600;
    color: var(--rs-color-text-1);
  }

  span {
    font-size: var(--rs-font-size-sm);
    color: var(--rs-color-text-2);
  }

  span:empty {
    display: none;
  }

  :host([tone='positive']) strong {
    color: var(--rs-color-tone-positive);
  }

  :host([tone='warning']) strong {
    color: var(--rs-color-tone-warning);
  }
`;

/** A small pill that shows one metric, for example "4 DC fast ports". */
export class RsMetricChip extends HTMLElement {
  static readonly observedAttributes = ['value', 'unit', 'label'];

  readonly #value = document.createElement('strong');
  readonly #unit = document.createElement('span');
  readonly #label = document.createElement('span');
  readonly #internals = this.attachInternals();

  constructor() {
    super();
    const style = document.createElement('style');
    style.textContent = STYLES;
    this.attachShadow({ mode: 'open' }).append(style, this.#value, this.#unit, this.#label);
    this.#internals.role = 'img';
  }

  attributeChangedCallback(): void {
    const value = this.getAttribute('value') ?? '';
    const unit = this.getAttribute('unit') ?? '';
    const label = this.getAttribute('label') ?? '';

    this.#value.textContent = value;
    this.#unit.textContent = unit;
    this.#label.textContent = label;
    this.#internals.ariaLabel = `${label}: ${value} ${unit}`.trim();
  }
}

customElements.define('rs-metric-chip', RsMetricChip);
