import { LitElement } from "lit";
/** Convert a two-letter ISO country code to its Unicode regional-indicator flag. */
export declare function countryCodeToFlag(value: string | null | undefined): string;
/**
 * `<plt-market-selector>` enhances the DS MarketSelector light-DOM markup.
 * It formats country flags from ISO codes and filters country options only;
 * localization forms, URLs and market resolution remain with the consumer.
 */
export declare class PltMarketSelector extends LitElement {
    private _onInput;
    createRenderRoot(): this;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Filters country options by name, ISO code or currency; returns visible count. */
    filterCountries(value: string): number;
    private _hydrateFlags;
}
declare global {
    interface HTMLElementTagNameMap {
        "plt-market-selector": PltMarketSelector;
    }
}
