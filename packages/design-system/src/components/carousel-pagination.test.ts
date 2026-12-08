import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const patterns = read("src/patterns.css");
const liquid = read("renderers/liquid/carousel.liquid");
const astro = read("renderers/astro/ui/Carousel.astro");
const contract = read("contracts/components.md");

describe("Carousel pagination contract", () => {
  it.each(["dots", "counter", "numbers"])("supports the %s pagination style in Liquid and Astro", (style) => {
    expect(liquid).toContain(`pagination_kind == '${style}'`);
    expect(astro).toContain(`paginationStyle === "${style}"`);
    expect(patterns).toContain(`.plt-carousel__pagination--${style}`);
  });

  it("exposes page controls and live counter hooks to consumers", () => {
    for (const hook of [
      "data-plt-carousel-pagination",
      "data-plt-carousel-current",
      "data-plt-carousel-total",
      "data-plt-carousel-page",
    ]) {
      expect(liquid).toContain(hook);
      expect(astro).toContain(hook);
      expect(contract).toContain(hook);
    }
  });

  it("styles current pages and keeps the indicator keyboard visible", () => {
    expect(patterns).toContain('.plt-carousel__page[aria-current="page"]');
    expect(patterns).toContain(".plt-carousel__page:focus-visible");
    expect(liquid).toContain('aria-live="polite"');
    expect(astro).toContain('aria-live="polite"');
  });
});
