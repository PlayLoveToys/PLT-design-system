import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "../../src/navigation/define";
import { countryCodeToFlag } from "../../src/navigation/plt-market-selector";

describe("MarketSelector custom element", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <plt-market-selector>
        <input type="search" data-plt-market-filter aria-label="Search countries" />
        <ul>
          <li data-plt-market-option data-search="Canada CA $ CAD">
            <span data-plt-country-flag data-country-code="CA" aria-hidden="true"></span>
            <span>Canada</span>
          </li>
          <li data-plt-market-option data-search="United States US $ USD">
            <span data-plt-country-flag data-country-code="US" aria-hidden="true"></span>
            <span>United States</span>
          </li>
          <li data-plt-market-option data-search="Côte d'Ivoire CI XOF">
            <span data-plt-country-flag data-country-code="CI" aria-hidden="true"></span>
            <span>Côte d'Ivoire</span>
          </li>
          <li data-plt-market-empty role="status" hidden>No countries found</li>
        </ul>
        <ul data-language-options><li>English</li><li>Français</li></ul>
      </plt-market-selector>`;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("converts valid ISO country codes to flags and rejects invalid codes", () => {
    expect(countryCodeToFlag("ca")).toBe("🇨🇦");
    expect(countryCodeToFlag("US")).toBe("🇺🇸");
    expect(countryCodeToFlag("GB")).toBe("🇬🇧");
    expect(countryCodeToFlag("CAN")).toBe("");
    expect(countryCodeToFlag("1A")).toBe("");
    expect(countryCodeToFlag(undefined)).toBe("");
  });

  it("hydrates flags from the ISO code without changing localization data", () => {
    const flags = [...document.querySelectorAll<HTMLElement>("[data-plt-country-flag]")];
    expect(flags.map((flag) => flag.textContent)).toEqual(["🇨🇦", "🇺🇸", "🇨🇮"]);
    expect(flags.every((flag) => flag.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(document.querySelector("[data-language-options]")?.textContent).toContain("Français");
  });

  it("filters country options by name, ISO code and currency and restores them when cleared", () => {
    const selector = document.querySelector("plt-market-selector")!;
    const options = [...selector.querySelectorAll<HTMLElement>("[data-plt-market-option]")];
    const input = selector.querySelector<HTMLInputElement>("[data-plt-market-filter]")!;
    const empty = selector.querySelector<HTMLElement>("[data-plt-market-empty]")!;

    input.value = "cad";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(options.map((option) => option.hidden)).toEqual([false, true, true]);
    expect(empty.hidden).toBe(true);

    input.value = "united states";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(options.map((option) => option.hidden)).toEqual([true, false, true]);

    input.value = "cote";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(options.map((option) => option.hidden)).toEqual([true, true, false]);

    input.value = "not-a-country";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(options.every((option) => option.hidden)).toBe(true);
    expect(empty.hidden).toBe(false);

    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(options.every((option) => !option.hidden)).toBe(true);
    expect(empty.hidden).toBe(true);
  });

  it("does not alter country options after the element disconnects", () => {
    const selector = document.querySelector("plt-market-selector")!;
    const input = selector.querySelector<HTMLInputElement>("[data-plt-market-filter]")!;
    const options = [...selector.querySelectorAll<HTMLElement>("[data-plt-market-option]")];
    selector.remove();
    input.value = "canada";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(options.every((option) => !option.hidden)).toBe(true);
  });
});
