// RichText (`.plt-prose`) with merchant content wider than its column, in real Chromium.
// Plan: tests/visual/prose.plan.json.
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
${ds}`,
  preflight: `@import "tailwindcss";\n${ds}`,
};

const svg = (attributes: string) => `<svg xmlns="http://www.w3.org/2000/svg" ${attributes}><rect width="100%" height="100%" fill="#3a6ea5"/></svg>`;
const image = `data:image/svg+xml,${encodeURIComponent(svg('width="1600" height="800"'))}`;
const url = `https://example.com/${"long-path-without-spaces".replaceAll("-", "").repeat(12)}`;
const cells = (tag: string) => `<tr>${Array.from({ length: 14 }, (_, i) => `<${tag}>Measurement${i}</${tag}>`).join("")}</tr>`;

const CONTENT = `
  <p data-first>First paragraph</p>
  <p><img src="${image}" alt="" width="1600" height="800"></p>
  <video width="1600" height="900"></video>
  <p><iframe title="Video" width="1600" height="315" srcdoc=""></iframe></p>
  ${svg('width="1600" height="100"')}
  <table data-wide><thead>${cells("th")}</thead><tbody>${cells("td")}</tbody></table>
  <table data-small><tbody><tr><td>S</td><td>M</td></tr></tbody></table>
  <p><a href="#">${url}</a></p>
  <p data-last>Last paragraph</p>`;

// `main-page` puts the prose in a flex column; a grid item is the other parent that its content can widen.
const MARKUP = `
  <div style="padding: 16px">
    <div id="block"><div class="plt-prose">${CONTENT}</div></div>
    <div id="flex" class="plt-section-stack"><div class="plt-prose">${CONTENT}</div></div>
    <div id="grid" style="display: grid"><div class="plt-prose">${CONTENT}</div></div>
    <div id="heading"><div class="plt-prose"><h2>Leading heading</h2><p>Copy</p></div></div>
  </div>`;

let browser: Browser;
const sheets: Record<string, string> = {};

beforeAll(async () => {
  for (const [name, css] of Object.entries(SETUPS)) sheets[name] = compile(`prose-${name}`, css);
  browser = await chromium.launch({ executablePath: process.env.PLT_CHROME_PATH || undefined });
}, 120_000);
afterAll(() => browser?.close());

async function open(setup: string, width: number): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.setContent(`<!doctype html><html><head><style>${sheets[setup]}</style></head><body style="margin:0">${MARKUP}</body></html>`);
  return page;
}

describe.each(Object.keys(SETUPS))("preflight: %s", (setup) => {
  it.each([375, 1440])("keeps merchant content inside the prose column at %i px", async (width) => {
    const page = await open(setup, width);
    for (const parent of ["block", "flex", "grid"]) {
      const result = await page.evaluate((id) => {
        const host = document.getElementById(id)!;
        const prose = host.querySelector(".plt-prose")!;
        const column = prose.getBoundingClientRect();
        const wide = prose.querySelector("[data-wide]")!;
        const img = prose.querySelector("img")!.getBoundingClientRect();
        const style = (selector: string) => getComputedStyle(prose.querySelector(selector)!);
        return {
          proseInParent: column.right <= host.getBoundingClientRect().right + 1,
          outside: [...prose.querySelectorAll("img, video, iframe, svg, table, a")]
            .filter((el) => el.getBoundingClientRect().right > column.right + 1)
            .map((el) => el.tagName),
          imageRatio: Math.round((img.width / img.height) * 10) / 10,
          tableScrolls: wide.scrollWidth > wide.clientWidth,
          columnsAligned: [...wide.querySelectorAll("th")].every((th, i) => Math.abs(th.getBoundingClientRect().left - wide.querySelectorAll("td")[i].getBoundingClientRect().left) < 1),
          smallTableFits: prose.querySelector("[data-small]")!.getBoundingClientRect().width < 100,
          firstMargin: style("[data-first]").marginTop,
          lastMargin: style("[data-last]").marginBottom,
        };
      }, parent);
      expect(result, parent).toEqual({
        proseInParent: true, outside: [], imageRatio: 2, tableScrolls: true, columnsAligned: true, smallTableFits: true,
        firstMargin: "0px", lastMargin: "0px",
      });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    const heading = await page.locator("#heading h2").evaluate((el) => parseFloat(getComputedStyle(el).marginTop) / parseFloat(getComputedStyle(el).fontSize));
    expect(heading).toBeCloseTo(1.75, 2);
    if (process.env.PLT_SCREENSHOT_DIR) {
      mkdirSync(process.env.PLT_SCREENSHOT_DIR, { recursive: true });
      await page.locator("#block").screenshot({ path: `${process.env.PLT_SCREENSHOT_DIR}/prose-${setup}-${width}.png` });
    }
    await page.close();
  });
});
