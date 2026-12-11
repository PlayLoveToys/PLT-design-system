// MarketSelector in a consumer without preflight, on the gradient surface, in real Chromium.
// Plan: tests/visual/market-selector.plan.json.
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compile } from "../fixtures/dawn-legacy/probe.mjs";

// No preflight, and patterns.css again after the theme, as PLT-liquid-theme composes them.
const css = `@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
@source "../../browser/market-selector.test.ts";
@import "@playlovetoys/design-system/themes/playlovetoys";
@import "@playlovetoys/design-system/patterns";`;

const bundle = readFileSync(fileURLToPath(new URL("../../dist/plt-web-components.bundle.js", import.meta.url)), "utf8");

const selector = (summaryClasses: string, position: string) => `
  <plt-market-selector class="plt-market-selector">
    <details class="d-dropdown ${position}">
      <summary class="${summaryClasses} plt-market-selector__summary">USD</summary>
      <ul class="d-menu d-dropdown-content bg-base-200 rounded-box z-[110] p-2 shadow plt-surface-reset w-56 max-h-60 flex-nowrap overflow-y-auto text-sm">
        <li class="plt-market-selector__filter-item"><input class="d-input d-input-sm plt-market-selector__filter" type="search" data-plt-market-filter></li>
        <li data-plt-market-option data-search="Canada CA"><button type="button"><span class="plt-market-selector__country-flag" data-plt-country-flag data-country-code="CA"></span>Canada</button></li>
        <li data-plt-market-option data-search="Spain ES"><button type="button"><span class="plt-market-selector__country-flag" data-plt-country-flag></span>Spain</button></li>
        <li class="plt-market-selector__empty" data-plt-market-empty hidden>No countries found</li>
      </ul>
    </details>
  </plt-market-selector>`;

const MARKUP = `
  <header id="bar" class="plt-gradient-surface" style="display:flex;align-items:center;justify-content:flex-end;height:64px">
    ${selector("d-badge d-badge-ghost", "d-dropdown-end")}
  </header>
  <div class="plt-gradient-surface"><div id="panel" class="plt-surface-reset" style="padding:260px 16px 16px">
    ${selector("d-btn d-btn-outline", "d-dropdown-top d-dropdown-start")}
  </div></div>`;

let browser: Browser;
let sheet: string;

beforeAll(async () => {
  sheet = compile("market-selector", css);
  browser = await chromium.launch({ executablePath: process.env.PLT_CHROME_PATH || undefined });
}, 120_000);
afterAll(() => browser?.close());

describe.each([375, 1440])("MarketSelector without preflight at %i px", (width) => {
  it("filters, stays legible and keeps its filter inside the panel", async () => {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.setContent(`<!doctype html><html><head><style>${sheet}</style><style>*{transition:none!important}</style></head><body style="margin:0">${MARKUP}</body></html>`);
    await page.addScriptTag({ content: bundle, type: "module" });

    const ink = (scope: string) =>
      page.locator(`${scope} summary`).evaluate((el) => {
        const { color, backgroundColor, borderTopColor } = getComputedStyle(el);
        return { color, backgroundColor, borderTopColor };
      });
    const bar = await ink("#bar");
    expect([bar.color, bar.backgroundColor]).toEqual(["rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"]);
    expect((await ink("#panel")).borderTopColor).not.toBe("rgb(255, 255, 255)");

    const [row, summary] = await Promise.all([page.locator("#bar").boundingBox(), page.locator("#bar summary").boundingBox()]);
    expect(Math.abs(row!.y + row!.height / 2 - (summary!.y + summary!.height / 2))).toBeLessThan(1.5);

    for (const scope of ["#bar", "#panel"]) {
      const root = page.locator(scope);
      await root.locator("summary").click();
      const options = root.locator("[data-plt-market-option]");
      const empty = root.locator("[data-plt-market-empty]");
      expect(await empty.isVisible()).toBe(false);
      expect(await root.locator("ul").evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await options.nth(1).locator("[data-plt-country-flag]").isVisible()).toBe(false);

      await root.locator("[data-plt-market-filter]").fill("spain");
      expect([await options.nth(0).isVisible(), await options.nth(1).isVisible()]).toEqual([false, true]);
      await root.locator("[data-plt-market-filter]").fill("zzz");
      expect(await empty.isVisible()).toBe(true);
      await root.locator("[data-plt-market-filter]").fill("");
      if (process.env.PLT_SCREENSHOT_DIR) {
        mkdirSync(process.env.PLT_SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({ path: `${process.env.PLT_SCREENSHOT_DIR}/market-selector-${scope.slice(1)}-${width}.png` });
      }
      await root.locator("summary").click();
    }
    await page.close();
  });
});
