// Hero banner variants of the playlovetoys theme, in real Chromium.
// Plan: tests/visual/hero-variants.plan.json.
import { mkdirSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compile } from "../fixtures/dawn-legacy/probe.mjs";

const ds = `@import "@playlovetoys/design-system/themes/playlovetoys";
@import "@playlovetoys/design-system/patterns";`;

const SETUPS = {
  // The PLT-liquid-theme composition: no preflight, and patterns.css again after the theme.
  none: `@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
@source "../../browser/hero.test.ts";
${ds}`,
  preflight: `@import "tailwindcss";\n@source "../../browser/hero.test.ts";\n${ds}`,
};

const img = (width: number, height: number, fill = "#3a6ea5") =>
  `<img alt="Photo" width="${width}" height="${height}" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${fill}"/></svg>`)}">`;

const COPY = `<span class="d-badge d-badge-secondary">New</span><h2 class="theme-headline-lg">Heading</h2><div class="theme-body-lg">Body <a href="#">link</a></div>
  <div class="plt-hero__actions"><a class="d-btn d-btn-primary" href="#">Go</a><a class="d-btn d-btn-outline" href="#">More</a></div>`;

interface Options { cls?: string; attrs?: string; media?: string; mediaClass?: string; copy?: string; copyAttrs?: string; copyClass?: string }
const hero = (id: string, { cls = "", attrs = "", media = img(1600, 800), mediaClass = "", copy = COPY, copyAttrs = "", copyClass = "" }: Options = {}) => `
  <section id="${id}" class="d-hero plt-hero plt-hero--media ${cls}" ${attrs}>
    <div class="plt-hero__media ${mediaClass}">${media}</div>
    ${copy && `<div class="d-hero-overlay plt-hero__overlay" aria-hidden="true"></div>
    <div class="d-hero-content plt-hero__content"><div class="plt-hero__copy ${copyClass}" ${copyAttrs}>${copy}</div></div>`}
  </section>`;

const POSITIONS = ["top", "middle", "bottom"].flatMap((y) => ["start", "center", "end"].map((x) => `${y}-${x}`));
const two = img(1600, 800) + img(1600, 800, "#a53a6e");
const box = { copyClass: "plt-hero__copy--box", copyAttrs: 'data-plt-surface="base"' };

const MARKUP = `
  ${hero("plain")}
  ${["sm", "md", "lg"].map((size) => hero(size, { cls: `plt-hero--${size}`, copy: "<h2>Hi</h2>" })).join("")}
  ${hero("adapt", { cls: "plt-hero--adapt", media: img(1600, 1600), copy: "<h2>Hi</h2>" })}
  ${hero("adapt-tall-copy", { cls: "plt-hero--adapt", media: img(1600, 100) })}
  ${hero("logo", { cls: "plt-hero--adapt", media: img(1600, 400), copy: "" })}
  ${POSITIONS.map((position) => hero(position, { cls: "plt-hero--lg", attrs: `data-plt-position="${position}"`, copy: "<h2>Hi</h2>" })).join("")}
  ${hero("align", { attrs: 'data-plt-align="end" data-plt-align-mobile="center"' })}
  ${hero("box", { ...box, cls: "plt-hero--md" })}
  <div data-plt-surface="base">${hero("wrapped")}</div>
  ${hero("overlay", { attrs: 'style="--plt-hero-overlay: 0%"' })}
  ${hero("below", { ...box, cls: "plt-hero--adapt plt-hero--below", media: img(1600, 1200) })}
  ${hero("below-md", { cls: "plt-hero--md plt-hero--below" })}
  ${hero("split", { cls: "plt-hero--md", media: two, mediaClass: "plt-hero__media--split" })}
  ${hero("stack", { cls: "plt-hero--md", media: two, mediaClass: "plt-hero__media--split plt-hero__media--stack" })}
  ${hero("stack-adapt", { cls: "plt-hero--adapt", media: img(1600, 1200) + img(1600, 1600, "#a53a6e"), mediaClass: "plt-hero__media--split plt-hero__media--stack" })}
  ${hero("long-word", { cls: "plt-hero--sm", attrs: 'data-plt-align="center"', copy: `<h2 class="theme-headline-3xl">${"Donaudampfschiff".repeat(4)}</h2>` })}`;

let browser: Browser;
const sheets: Record<string, string> = {};

beforeAll(async () => {
  for (const [name, css] of Object.entries(SETUPS)) sheets[name] = compile(`hero-${name}`, css);
  browser = await chromium.launch({ executablePath: process.env.PLT_CHROME_PATH || undefined });
}, 120_000);
afterAll(() => browser?.close());

async function open(setup: string, width: number): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.setContent(`<!doctype html><html><head><style>${sheets[setup]}</style><style>*{transition:none!important}</style></head><body style="margin:0">${MARKUP}</body></html>`);
  if (process.env.PLT_SCREENSHOT_DIR) {
    mkdirSync(process.env.PLT_SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({ path: `${process.env.PLT_SCREENSHOT_DIR}/hero-variants-${setup}-${width}.png`, fullPage: true });
  }
  return page;
}

const rect = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const { x, y, width, height, right, bottom } = document.querySelector(s)!.getBoundingClientRect();
    return { x, y, width, height, right, bottom };
  }, selector);
/** Border box without the section rule under the Hero. */
const heroHeight = (page: Page, id: string) => page.evaluate((s) => document.getElementById(s)!.clientHeight, id);
const style = (page: Page, selector: string, prop: string) =>
  page.evaluate(([s, p]) => getComputedStyle(document.querySelector(s)!).getPropertyValue(p), [selector, prop]);
const near = (actual: number, expected: number, label = "") => expect(Math.abs(actual - expected), `${label} ${actual} ≈ ${expected}`).toBeLessThanOrEqual(1);

describe.each(Object.keys(SETUPS))("Hero variants, preflight: %s", (setup) => {
  describe.each([
    { width: 375, heights: { sm: 280, md: 340, lg: 390 } },
    { width: 1280, heights: { sm: 420, md: 560, lg: 720 } },
  ])("$width px", ({ width, heights }) => {
    const mobile = width < 768;
    let page: Page;
    beforeAll(async () => {
      page = await open(setup, width);
    });
    afterAll(() => page?.close());

    it("never scrolls sideways, and a long word stays inside the copy", async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect((await rect(page, "#long-word h2")).right).toBeLessThanOrEqual(width);
    });

    it("sm, md and lg set the minimum height, filled by the photo", async () => {
      for (const [id, height] of Object.entries(heights)) {
        near(await heroHeight(page, id), height, id);
        near((await rect(page, `#${id} img`)).height, height, `${id} photo`);
        expect(await style(page, `#${id} img`, "object-fit")).toBe("cover");
      }
    });

    it("adapt takes the proportions of the photo and grows with the copy", async () => {
      near(await heroHeight(page, "adapt"), width, "square photo");
      near(await heroHeight(page, "logo"), width / 4, "media only");
      const tall = await heroHeight(page, "adapt-tall-copy");
      expect(tall).toBeGreaterThan(width / 16 + 50);
      near((await rect(page, "#adapt-tall-copy img")).height, tall, "photo behind the copy");
      expect((await rect(page, "#adapt-tall-copy .plt-hero__copy")).height).toBeLessThanOrEqual(tall);
    });

    it("places the copy in nine positions from 48rem, centred below", async () => {
      for (const id of POSITIONS) {
        const [root, content, copy] = await Promise.all([`#${id}`, `#${id} .plt-hero__content`, `#${id} h2`].map((s) => rect(page, s)));
        const [y, x] = mobile ? ["middle", "center"] : id.split("-");
        const top = content.y - root.y;
        const bottom = root.y + (await heroHeight(page, id)) - content.bottom;
        if (y === "top") near(top, 0, id);
        else if (y === "bottom") near(bottom, 0, id);
        else near(top, bottom, id);
        const left = copy.x - root.x;
        const right = root.right - copy.right;
        if (x === "center") near(left, right, id);
        else expect(x === "start" ? left < right : right < left, id).toBe(true);
      }
    });

    it("aligns text, badge and actions, with a separate mobile value", async () => {
      const expected = mobile ? "center" : "end";
      expect(await style(page, "#align h2", "text-align")).toBe(expected);
      const copy = await rect(page, "#align .plt-hero__copy");
      for (const part of [".d-badge", ".plt-hero__actions"]) {
        const item = await rect(page, `#align ${part}`);
        if (mobile) near(item.x - copy.x, copy.right - item.right, part);
        else near(item.right, copy.right, part);
      }
    });

    it("the overlay strength is a variable, 30% by default", async () => {
      expect(await style(page, "#plain .plt-hero__overlay", "background-color")).toMatch(/\/ 0\.3\)$/);
      expect(await style(page, "#overlay .plt-hero__overlay", "background-color")).toMatch(/\/ 0\)$/);
    });

    it("a copy box uses the ink of its surface; a surface around the Hero does not change it", async () => {
      expect(await style(page, "#box .plt-hero__copy", "background-color")).toBe("rgb(255, 255, 255)");
      for (const part of ["h2", ".theme-body-lg", ".theme-body-lg a", ".d-btn-outline"]) {
        expect(await style(page, `#box ${part}`, "color"), part).not.toBe("rgb(255, 255, 255)");
      }
      expect(await style(page, "#box .d-btn-outline", "border-top-color")).not.toBe("rgb(255, 255, 255)");
      for (const part of ["h2", ".d-btn-outline"]) {
        expect(await style(page, `#wrapped ${part}`, "color"), part).toBe("rgb(255, 255, 255)");
      }
    });

    it("below: the copy goes under the media on mobile, without the overlay", async () => {
      for (const id of ["below", "below-md"]) {
        const media = await rect(page, `#${id} .plt-hero__media`);
        const content = await rect(page, `#${id} .plt-hero__content`);
        expect(await style(page, `#${id} .plt-hero__overlay`, "display")).toBe(mobile ? "none" : "block");
        if (mobile) {
          near(media.height, id === "below" ? width * 0.75 : heights.md, id);
          expect(content.y).toBeGreaterThanOrEqual(media.bottom - 1);
        } else {
          expect(content.y).toBeLessThan(media.bottom);
        }
      }
    });

    it("two media share the width, or stack on mobile", async () => {
      const items = (id: string) => Promise.all([1, 2].map((n) => rect(page, `#${id} img:nth-child(${n})`)));
      const [first, second] = await items("split");
      near(first.width, width / 2);
      near(second.x, width / 2);
      near(first.height, await heroHeight(page, "split"));
      for (const id of ["stack", "stack-adapt"]) {
        const [a, b] = await items(id);
        if (mobile) {
          near(a.width, width, id);
          near(b.y, a.bottom, id);
          near(a.height, id === "stack" ? heights.md : width * 0.75, id);
          near(b.height, id === "stack" ? heights.md : width, id);
          near(await heroHeight(page, id), a.height + b.height, id);
        } else {
          near(a.y, b.y, id);
          near(b.x, width / 2, id);
        }
      }
    });
  });
});
