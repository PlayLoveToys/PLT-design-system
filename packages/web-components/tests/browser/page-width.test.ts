// Global PlayLoveToys page width; compare independent page fixtures using the same token.
import { mkdirSync } from "node:fs";
import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compile } from "../fixtures/dawn-legacy/probe.mjs";

const css = `@import "tailwindcss";
@import "@playlovetoys/design-system/themes/playlovetoys";`;
let browser: Browser;
let sheet: string;
beforeAll(async () => {
  sheet = compile("page-width", css);
  browser = await chromium.launch({ executablePath: process.env.PLT_CHROME_PATH || undefined });
}, 120_000);
afterAll(() => browser?.close());
describe("PlayLoveToys global width", () => {
  it.each([375, 768, 1440, 1920, 2560])("aligns normal containers and preserves reading widths at %i px", async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    try {
      await page.setContent(`<!doctype html><html style="font-size:16px"><head><style>${sheet}</style></head><body style="margin:0">
        <header class="plt-container" data-testid="header">Header</header>
        <main>
          <section class="plt-container" data-testid="home">Home content</section>
          <section class="plt-container" data-testid="glossary">Glossary content</section>
          <section class="plt-container plt-container--content" data-testid="content">Content</section>
          <section class="plt-container plt-container--narrow" data-testid="narrow">Reading</section>
          <section data-testid="bleed" style="width:100%">Full bleed</section>
        </main>
        <footer class="plt-container" data-testid="footer">Footer</footer>
      </body></html>`);
      const boxes = await page.evaluate(() => {
        const box = (id: string) => {
          const r = document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect();
          return { width: r.width, x: r.x };
        };
        const gutter = Math.min(48, Math.max(24, 24 + (innerWidth - 320) * 24 / 960));
        return { home: box("home"), glossary: box("glossary"), header: box("header"), footer: box("footer"), content: box("content"), narrow: box("narrow"), bleed: box("bleed"), gutter, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      const expected = Math.min(width - boxes.gutter * 2, 2288);
      expect(boxes.home.width).toBeCloseTo(expected, 0);
      expect(boxes.home.x).toBeCloseTo((width - expected) / 2, 0);
      expect(boxes.glossary).toEqual(boxes.home);
      expect(boxes.header).toEqual(boxes.home);
      expect(boxes.footer).toEqual(boxes.home);
      expect(boxes.content.width).toBeCloseTo(Math.min(expected, 1152), 0);
      expect(boxes.narrow.width).toBeCloseTo(Math.min(expected, 768), 0);
      expect(boxes.bleed.width).toBe(width);
      expect(boxes.overflow).toBe(false);
      if (process.env.PLT_SCREENSHOT_DIR) {
        mkdirSync(process.env.PLT_SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({ path: `${process.env.PLT_SCREENSHOT_DIR}/page-width-${width}.png` });
      }
    } finally {
      await page.close();
    }
  });
});
