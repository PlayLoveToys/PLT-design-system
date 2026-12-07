// Legibility on a root below 16px (PLT-liquid-theme keeps Dawn's 62.5% root), in real Chromium.
// Plan: tests/visual/small-root.plan.json.
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compile } from "../fixtures/dawn-legacy/probe.mjs";

// The PLT-liquid-theme composition: no preflight, and patterns.css again after the theme.
const css = `@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
@source "../../browser/small-root.test.ts";
@import "@playlovetoys/design-system/themes/playlovetoys";
@import "@playlovetoys/design-system/patterns";`;

const bundle = readFileSync(fileURLToPath(new URL("../../dist/plt-web-components.bundle.js", import.meta.url)), "utf8");
const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const longTitle = "Supercalifragilisticexpialidocious".repeat(4);

const MARKUP = `
  <div style="padding: 16px; min-height: 420px"><plt-predictive-search id="search"></plt-predictive-search></div>
  <p id="body" class="theme-body-lg">Body</p>
  <plt-quick-view id="quick">
    <button type="button" class="d-btn" data-quick-view-open>Open</button>
    <dialog class="d-modal"><div class="d-modal-box bg-base-100">
      <form method="dialog"><button id="close" class="d-btn d-btn-sm d-btn-circle d-btn-ghost absolute right-2 top-2" aria-label="Close" data-quick-view-close>✕</button></form>
      <p>Product</p>
    </div></dialog>
  </plt-quick-view>`;

// Root sizes measured in the theme: 8.8px on mobile, 12.1px on desktop. 16px is the design target.
const CASES = [
  { width: 375, root: 8.8 },
  { width: 1440, root: 12.1 },
  { width: 1440, root: 16 },
];

let browser: Browser;
let sheet: string;

beforeAll(async () => {
  sheet = compile("small-root", css);
  browser = await chromium.launch({ executablePath: process.env.PLT_CHROME_PATH || undefined });
}, 120_000);
afterAll(() => browser?.close());

async function open(width: number, root: number): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.setContent(`<!doctype html><html style="font-size:${root}px"><head><style>${sheet}</style><style>*{transition:none!important}</style></head><body style="margin:0">${MARKUP}</body></html>`);
  await page.addScriptTag({ content: bundle, type: "module" });
  const input = page.getByRole("combobox");
  await input.fill("lu");
  await page.evaluate(
    ({ pixel, longTitle }) => {
      (document.querySelector("#search") as HTMLElement & { results: unknown }).results = {
        groups: [{ id: "products", label: "Products", items: [
          { title: "Lumi", url: "#lumi", imageUrl: pixel, meta: "PLT Lab", price: "$29.99" },
          { title: longTitle, url: "#long", imageUrl: pixel, price: "$45.00" },
        ] }],
      };
    },
    { pixel, longTitle },
  );
  await page.getByRole("listbox").waitFor({ state: "visible" });
  return page;
}

describe.each(CASES)("root $root px at $width px", ({ width, root }) => {
  it("keeps the predictive search, body copy and quick view close at their design size", async () => {
    const page = await open(width, root);
    const result = await page.evaluate(() => {
      const search = document.querySelector("#search")!;
      const px = (selector: string) => parseFloat(getComputedStyle(search.querySelector(selector)!).fontSize);
      const image = search.querySelector("img")!.getBoundingClientRect();
      const panel = search.querySelector(".plt-predictive-search__panel")!;
      return {
        input: px("input"),
        submit: px("button[type=submit]"),
        heading: px("h3"),
        title: px("[role=option] .theme-label-bold"),
        meta: px("[role=option] .theme-meta"),
        viewAll: px(".predictive-search__footer a"),
        image: [image.width, image.height],
        underlines: [...search.querySelectorAll("a")].filter((a) => getComputedStyle(a).textDecorationLine !== "none").length,
        panelOverflow: panel.scrollWidth > panel.clientWidth,
        pageOverflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    expect(result).toEqual({
      input: 14, submit: 14, heading: 14, title: 14, meta: 14, viewAll: 14,
      image: [40, 40], underlines: 0, panelOverflow: false, pageOverflow: false,
    });
    expect(await page.locator("#body").evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    if (process.env.PLT_SCREENSHOT_DIR) {
      mkdirSync(process.env.PLT_SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: `${process.env.PLT_SCREENSHOT_DIR}/small-root-${width}-${root}.png` });
    }

    await page.keyboard.press("Escape");
    await page.locator("[data-quick-view-open]").click();
    const close = page.locator("#close");
    const box = await close.boundingBox();
    expect([box!.width, box!.height].map(Math.round)).toEqual([32, 32]);
    expect(await close.evaluate((el) => getComputedStyle(el).fontSize)).toBe("12px");
    await close.click();
    expect(await page.locator("dialog").evaluate((el) => (el as HTMLDialogElement).open)).toBe(false);
    await page.close();
  });
});
