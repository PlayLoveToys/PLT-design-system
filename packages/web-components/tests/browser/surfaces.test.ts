// Section surfaces and the Hero ink of the playlovetoys theme, in real Chromium.
// Plan: tests/visual/section-surfaces.plan.json.
import { mkdirSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compile } from "../fixtures/dawn-legacy/probe.mjs";

// The PLT-liquid-theme composition: no preflight, and patterns.css again after the theme.
const css = `@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
@source "../../browser/surfaces.test.ts";
@import "@playlovetoys/design-system/themes/playlovetoys";
@import "@playlovetoys/design-system/patterns";`;

const content = `
  <h2 data-text>Heading</h2>
  <p data-text>Body <a data-text href="#">link</a></p>
  <p class="theme-meta" data-text>Meta</p>
  <a class="d-btn d-btn-primary" data-text href="#">Primary</a>
  <a class="d-btn d-btn-outline" data-text href="#">Outline</a>
  <button class="d-btn d-btn-neutral" data-text>Neutral</button>
  <span class="d-badge d-badge-secondary" data-text>Badge</span>
  <label class="d-label" data-text>Label</label>
  <input class="d-input" data-text value="Field">
  <div class="d-card bg-base-100 theme-bordered"><div class="d-card-body"><h3 data-text>Card</h3><p data-text>Text</p></div></div>`;

const hero = (id: string, media: string) => `
  <section id="${id}" class="d-hero plt-hero ${media}"><div class="d-hero-content plt-hero__content"><div class="plt-hero__copy">
    <h2 class="theme-headline-lg">Hero</h2><div class="theme-body-lg">Body</div>
    <a class="d-btn d-btn-outline theme-bordered" href="#">Outline</a>
  </div></div></section>`;

const SURFACES = ["base", "muted", "inverse", "accent", "info"];
const MARKUP = `
  <main id="page">${content}</main>
  ${SURFACES.map((name) => `<section id="${name}" data-plt-surface="${name}">${content}<div id="${name}-nested" data-plt-surface="base">${content}</div></section>`).join("")}
  <div id="scheme" style="--plt-color-neutral: rgb(250, 250, 250)"><h2>Heading in a rescoped palette</h2></div>
  ${hero("hero-media", "plt-hero--media")}${hero("hero-plain", "")}`;

let browser: Browser;
let page: Page;

beforeAll(async () => {
  const sheet = compile("surfaces", css);
  browser = await chromium.launch({ executablePath: process.env.PLT_CHROME_PATH || undefined });
  page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.setContent(`<!doctype html><html><head><style>${sheet}</style><style>*{transition:none!important}</style></head><body>${MARKUP}</body></html>`);
  if (process.env.PLT_SCREENSHOT_DIR) {
    mkdirSync(process.env.PLT_SCREENSHOT_DIR, { recursive: true });
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({ path: `${process.env.PLT_SCREENSHOT_DIR}/section-surfaces-${width}.png`, fullPage: true });
    }
  }
}, 120_000);
afterAll(() => browser?.close());

/** Contrast of every [data-text] directly on `selector` (not in a nested surface) against the ground painted behind it. */
const contrasts = (selector: string) =>
  page.evaluate((selector) => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const paint = (colors: string[]) => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 1, 1);
      for (const color of colors) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
      }
      const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const root = document.querySelector(selector)!;
    return [...root.querySelectorAll("[data-text]")]
      .filter((el) => (el.closest("[data-plt-surface]") ?? root) === root)
      .map((el) => {
        const grounds: string[] = [];
        for (let node: Element | null = el; node; node = node.parentElement) grounds.unshift(getComputedStyle(node).backgroundColor);
        const [hi, lo] = [paint(grounds), paint([...grounds, getComputedStyle(el).color])].sort((a, b) => b - a);
        return { text: el.textContent || "Field", ratio: (hi + 0.05) / (lo + 0.05) };
      });
  }, selector);

const style = (selector: string, prop: string) =>
  page.evaluate(([s, p]) => getComputedStyle(document.querySelector(s)!).getPropertyValue(p), [selector, prop]);

/** Computed colours of every element under `selector`. */
const colors = (selector: string) =>
  page.evaluate(
    (s) =>
      [...document.querySelectorAll(`${s} > *:not([data-plt-surface]), ${s} > *:not([data-plt-surface]) *`)].map((el) => {
        const c = getComputedStyle(el);
        return [el.className, el.tagName, c.color, c.backgroundColor, c.borderTopColor].join(" ");
      }),
    selector,
  );

describe("section surfaces (playlovetoys)", () => {
  it.each(["inverse", "accent", "info"])("%s keeps text, links, buttons, badges and fields at 4.5:1", async (name) => {
    const all = await contrasts(`#${name}`);
    expect(all).toHaveLength(12);
    for (const { text, ratio } of all) expect(ratio, `${name}: ${text}`).toBeGreaterThanOrEqual(4.5);
  });

  it("paints a different ground for each surface", async () => {
    const grounds = await Promise.all(SURFACES.map((name) => style(`#${name}`, "background-color")));
    expect(new Set(grounds).size).toBe(SURFACES.length);
  });

  it.each(SURFACES)("a base surface nested in %s renders like a top-level base surface", async (name) => {
    expect(await colors(`#${name}-nested`)).toEqual(await colors("#base"));
  });

  // Labels lose the daisyUI fade, and fields take the page ink instead of the browser's black (no preflight).
  it("base changes nothing but label and field ink", async () => {
    const rest = (list: string[]) => list.filter((line) => !/^d-(label|input) /.test(line));
    expect(rest(await colors("#base"))).toEqual(rest(await colors("#page")));
  });

  it.each(["inverse", "accent", "info"])("a focused field on %s has a visible ring", async (name) => {
    await page.focus(`#${name} > .d-input`);
    expect(await style(`#${name} > .d-input`, "outline-style")).toBe("solid");
    expect(await style(`#${name} > .d-input`, "outline-color")).toBe(await style(`#${name}`, "color"));
  });

  it("outside a surface, headings keep following an app-scoped --plt-color-neutral", async () => {
    expect(await style("#scheme h2", "color")).toBe("rgb(250, 250, 250)");
  });
});

describe("Hero ink (playlovetoys)", () => {
  it.each(["hero-media", "hero-plain"])("%s: heading and outline action are white like the copy", async (id) => {
    for (const part of ["h2", ".theme-body-lg", ".d-btn-outline"]) {
      expect(await style(`#${id} ${part}`, "color"), part).toBe("rgb(255, 255, 255)");
    }
  });

  it("without media the theme gradient wins over the patterns.css ground", async () => {
    expect(await style("#hero-plain", "background-image")).toContain("linear-gradient");
  });
});
