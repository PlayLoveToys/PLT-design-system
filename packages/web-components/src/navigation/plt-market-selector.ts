import { LitElement } from "lit";

const FILTER = "[data-plt-market-filter]";
const OPTION = "[data-plt-market-option]";
const EMPTY = "[data-plt-market-empty]";
const FLAG = "[data-plt-country-flag]";

/** Convert a two-letter ISO country code to its Unicode regional-indicator flag. */
export function countryCodeToFlag(value: string | null | undefined): string {
  const code = value?.trim().toUpperCase() ?? "";
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return [...code]
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join("");
}

function normalizeText(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}

/**
 * `<plt-market-selector>` enhances the DS MarketSelector light-DOM markup.
 * It formats country flags from ISO codes and filters country options only;
 * localization forms, URLs and market resolution remain with the consumer.
 */
export class PltMarketSelector extends LitElement {
  private _onInput = (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches(FILTER)) return;
    this.filterCountries(target.value);
  };

  override createRenderRoot() {
    return this;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener("input", this._onInput);
    this._hydrateFlags();
  }

  override disconnectedCallback() {
    this.removeEventListener("input", this._onInput);
    super.disconnectedCallback();
  }

  /** Filters country options by name, ISO code or currency; returns visible count. */
  filterCountries(value: string): number {
    const query = normalizeText(value);
    const options = [...this.querySelectorAll<HTMLElement>(OPTION)];
    let visible = 0;

    options.forEach((option) => {
      const haystack = normalizeText(option.dataset.search ?? option.textContent ?? "");
      const matches = !query || haystack.includes(query);
      option.hidden = !matches;
      if (matches) visible += 1;
    });

    const empty = this.querySelector<HTMLElement>(EMPTY);
    if (empty) empty.hidden = !query || visible > 0;
    return visible;
  }

  private _hydrateFlags() {
    this.querySelectorAll<HTMLElement>(FLAG).forEach((element) => {
      const explicit = element.dataset.flag?.trim() || element.textContent?.trim();
      const flag = explicit || countryCodeToFlag(element.dataset.countryCode);
      if (flag) {
        element.textContent = flag;
        element.hidden = false;
      } else {
        element.hidden = true;
      }
      element.setAttribute("aria-hidden", "true");
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "plt-market-selector": PltMarketSelector;
  }
}
