import { LitElement } from "lit";
const FILTER = "[data-plt-market-filter]";
const OPTION = "[data-plt-market-option]";
const EMPTY = "[data-plt-market-empty]";
const FLAG = "[data-plt-country-flag]";
function countryCodeToFlag(value) {
  const code = value?.trim().toUpperCase() ?? "";
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return [...code].map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0))).join("");
}
function normalizeText(value) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}
class PltMarketSelector extends LitElement {
  constructor() {
    super(...arguments);
    this._onInput = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || !target.matches(FILTER)) return;
      this.filterCountries(target.value);
    };
  }
  createRenderRoot() {
    return this;
  }
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("input", this._onInput);
    this._hydrateFlags();
  }
  disconnectedCallback() {
    this.removeEventListener("input", this._onInput);
    super.disconnectedCallback();
  }
  /** Filters country options by name, ISO code or currency; returns visible count. */
  filterCountries(value) {
    const query = normalizeText(value);
    const options = [...this.querySelectorAll(OPTION)];
    let visible = 0;
    options.forEach((option) => {
      const haystack = normalizeText(option.dataset.search ?? option.textContent ?? "");
      const matches = !query || haystack.includes(query);
      option.hidden = !matches;
      if (matches) visible += 1;
    });
    const empty = this.querySelector(EMPTY);
    if (empty) empty.hidden = !query || visible > 0;
    return visible;
  }
  _hydrateFlags() {
    this.querySelectorAll(FLAG).forEach((element) => {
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
export {
  PltMarketSelector,
  countryCodeToFlag
};
