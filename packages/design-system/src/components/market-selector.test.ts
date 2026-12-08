import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const liquid = read("renderers/liquid/market-selector.liquid");
const astro = read("renderers/astro/navigation/MarketSelector.astro");
const patterns = read("src/patterns.css");
const contract = read("contracts/components.md");

describe("MarketSelector country metadata and filtering", () => {
  it("renders country flags, currency metadata and searchable option hooks in Liquid and Astro", () => {
    for (const hook of ["data-plt-country-flag", "data-plt-market-option", "data-search"]) {
      expect(liquid).toContain(hook);
      expect(astro).toContain(hook);
      expect(contract).toContain(hook);
    }
    expect(liquid).toContain("country.currency.symbol");
    expect(liquid).toContain("country.currency.iso_code");
    expect(astro).toContain("currencySymbol");
    expect(astro).toContain("currencyCode");
  });

  it("renders the optional country filter and a live no-results message", () => {
    for (const hook of ["data-plt-market-filter", "data-plt-market-empty", "aria-live=\"polite\""]) {
      expect(liquid).toContain(hook);
      expect(astro).toContain(hook);
    }
  });

  it("styles the flag, currency, filter input and empty state", () => {
    for (const selector of [
      ".plt-market-selector__country-flag",
      ".plt-market-selector__country-currency",
      ".plt-market-selector__filter",
      ".plt-market-selector__empty",
    ]) {
      expect(patterns).toContain(selector);
    }
  });
});
