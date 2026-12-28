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
`;

/** A small pill that shows one metric, for example "4 DC fast ports". */
export class RsMetricChip extends HTMLElement {
  static readonly observedAttributes = ['value', 'label'];

  readonly #value = document.createElement('strong');
  readonly #label = document.createElement('span');

  constructor() {
    super();
    const style = document.createElement('style');
    style.textContent = STYLES;
    this.attachShadow({ mode: 'open' }).append(style, this.#value, this.#label);
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'value') this.#value.textContent = newValue;
    if (name === 'label') this.#label.textContent = newValue;
  }
}

customElements.define('rs-metric-chip', RsMetricChip);
