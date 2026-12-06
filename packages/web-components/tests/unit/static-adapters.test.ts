// @vitest-environment node
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { STATIC_ADAPTERS, buildAdapter, isValidDocType } from "../../scripts/build-static-adapters.mjs";
import { shopifyLiquid } from "../fixtures/liquid.mjs";

const adapters = fileURLToPath(new URL("../../adapters/liquid/", import.meta.url));
const renderers = fileURLToPath(new URL("../../../design-system/renderers/liquid/", import.meta.url));
const read = (path: string) => readFile(path, "utf8");
const names = Object.keys(STATIC_ADAPTERS);

const samples: Record<string, Record<string, unknown>> = {
  "plt-article-card": { title: "Guide <1>", url: "/blogs/news/guide", image_url: "/g.jpg", meta: "May 1", excerpt: "Short", action_label: "Lire" },
  "plt-collection-card": { title: "Vibrators", url: "/collections/v", image_url: "/v.jpg", description: "All of them" },
  "plt-swatch": { color: "#ff0066", label: "Pink", size: "sm" },
  "plt-buy-bar": { content: '<button class="d-btn">Add</button>', visible: true },
  "plt-prose": { body: "<p>Hello <strong>world</strong></p>" },
  "plt-market-selector": { countries: [{ label: "Canada", url: "/en-ca", current: true }], languages: [{ label: "English", url: "/en-ca", current: true }] },
  "plt-trust-bar": { heading: "Why us", items: [{ icon: "<svg></svg>", label: "Free shipping", body: "Over $50" }, { label: "Discreet" }] },
  "plt-link-grid": { heading: "Help", columns: [{ title: "Shop", links: [{ label: "All", url: "/collections/all" }] }] },
  "plt-chip-pills": { items: [{ label: "New", url: "/new", current: true }, { label: "Sale", url: "/sale" }] },
  "plt-location-card": { title: "Montréal", url: "/pages/montreal", meta: "QC", description: "Store" },
  "plt-newsletter": { heading: "Join", body: "Deals", form_action: "/contact#newsletter", input_name: "contact[email]" },
  "plt-footer": { site_name: "PLT", tagline: "Play", social: [{ label: "Instagram", url: "https://instagram.com/plt" }], columns: [{ title: "Help", links: [{ label: "FAQ", url: "/faq" }] }], newsletter: "<div id=nl></div>", legal: "<p>Legal</p>" },
  "plt-search-field": { action: "/search", value: "vibe", placeholder: "Search catalog", submit_label: "Go" },
  "plt-section-header": { title: "Glossary <A-Z>", eyebrow: "Reference", description: "Plain text", as: "h2" },
  "plt-editorial-shell": { main: "<article>Body</article>", aside: "<nav>Side</nav>", rail: "<aside>TOC</aside>", aside_toggle_label: "Browse" },
  "plt-nav-tree": {
    current_path: "/glossary/term-a/",
    groups: [
      {
        label: "A",
        items: [
          { title: "Term A", href: "/glossary/term-a" },
          { label: "Term B", url: "/glossary/term-b" },
        ],
        children: [{ label: "Sub", items: [{ title: "Child", href: "/glossary/child", current: true }] }],
      },
    ],
  },
  "plt-page-outline": {
    items: [
      { depth: 2, slug: "intro", text: "Intro" },
      { depth: 3, slug: "details", text: "Details" },
      { depth: 2, slug: "summary", text: "Summary" },
    ],
    content: "<p>Related</p>",
  },
  "plt-comparison-table": {
    heading: "Compare",
    note: "Side by side",
    columns: [
      { label: "Model A", url: "/products/a", meta: "$79" },
      { label: "Model B", meta: "$99" },
    ],
    rows: [
      { label: "Battery", values: ["90 min", "120 min"] },
      { label: "App", values: ["Yes"] },
    ],
    footer: '<p>Sources: <a href="/sources">Lab</a></p>',
  },
};

describe("static Liquid adapters (DS#23)", () => {
  it("covers the static renderers", () => {
    expect(names.sort()).toEqual([
      "plt-article-card", "plt-buy-bar", "plt-chip-pills", "plt-collection-card", "plt-comparison-table",
      "plt-editorial-shell", "plt-footer", "plt-link-grid", "plt-location-card", "plt-market-selector", "plt-nav-tree",
      "plt-newsletter", "plt-page-outline", "plt-prose", "plt-search-field", "plt-section-header",
      "plt-swatch", "plt-trust-bar",
    ]);
  });

  it("validates LiquidDoc @param types and rejects {array}", () => {
    expect(isValidDocType("string")).toBe(true);
    expect(isValidDocType("object[]")).toBe(true);
    expect(isValidDocType("filter[]")).toBe(true);
    expect(isValidDocType("swatch")).toBe(true);
    expect(isValidDocType("array")).toBe(false);
    expect(isValidDocType("bogus")).toBe(false);
    expect(isValidDocType("")).toBe(false);
  });

  it.each(names)("%s is current, Shopify-valid and self-contained", async (name) => {
    const source = await read(`${adapters}${name}.liquid`);
    expect(source).toBe(await buildAdapter(name, STATIC_ADAPTERS[name as keyof typeof STATIC_ADAPTERS]));
    expect(source.startsWith("{% doc %}")).toBe(true);
    expect(source).toContain("{% enddoc %}");
    const outsideDoc = source.replace(/\{% doc %\}[\s\S]*?\{% enddoc %\}/, "");
    expect(outsideDoc).not.toMatch(/\{%-?\s*include\b/);
    expect(outsideDoc).not.toMatch(/\{%-?\s*render\b/);
    expect(outsideDoc).not.toContain("<script");
  });

  it.each(names)("%s renders the same markup as its renderer", async (name) => {
    const spec = STATIC_ADAPTERS[name as keyof typeof STATIC_ADAPTERS];
    const engine = shopifyLiquid(adapters);
    const fromAdapter = await engine.parseAndRender(await read(`${adapters}${name}.liquid`), samples[name]);
    const fromRenderer = await engine.parseAndRender(await read(`${renderers}${spec.renderer}.liquid`), samples[name]);
    expect(fromAdapter.trim()).toBe(fromRenderer.trim());
    expect(fromAdapter.trim().length).toBeGreaterThan(0);
  });

  it("renders intrinsic dimensions or a documented design-box fallback", async () => {
    const engine = shopifyLiquid(adapters);
    for (const name of ["plt-article-card", "plt-collection-card", "plt-location-card", "plt-swatch"]) {
      const html = await engine.parseAndRender(await read(`${adapters}${name}.liquid`), {...samples[name], image_url: "/image.jpg", image_width: 640, image_height: 480});
      expect(html).toContain('width="640" height="480"');
      const fallback = await engine.parseAndRender(await read(`${adapters}${name}.liquid`), {...samples[name], image_url: "/image.jpg"});
      expect(fallback).toMatch(/<img[^>]*width="[1-9]\d*" height="[1-9]\d*"/);
    }
    const footer = await engine.parseAndRender(await read(`${adapters}plt-footer.liquid`), {...samples["plt-footer"], logo_url: "/logo.png", logo_width: 300, logo_height: 120});
    expect(footer).toContain('width="300" height="120"');
  });

  it("supports explicit swatch shapes and numeric image focal points without changing defaults", async () => {
    const engine = shopifyLiquid(adapters);
    const source = await read(`${adapters}plt-swatch.liquid`);
    const render = (props: Record<string, unknown>) => engine.parseAndRender(source, props);
    const circle = await render({color:"#ff0066", shape:"circle", label:"Pink"});
    expect(circle).toContain('class="plt-swatch plt-swatch--circle"');
    expect(circle).toContain('aria-label="Pink"');
    const square = await render({shape:"square", size:"sm", image_url:"/swatch.jpg", image_width:120, image_height:80, image_focal_x:25, image_focal_y:70});
    expect(square).toContain('class="plt-swatch plt-swatch--sm plt-swatch--square"');
    expect(square).toContain('width="120" height="80"');
    expect(square).toContain('object-position: 25% 70%;');
    const edges = await render({image_url:"/swatch.jpg", image_focal_x:0, image_focal_y:150});
    expect(edges).toContain('object-position: 0% 100%;');
    const incomplete = await render({image_url:"/swatch.jpg", image_focal_x:25});
    expect(incomplete).not.toContain("object-position:");
    const fallback = await render({color:"#ff0066", shape:"invalid"});
    expect(fallback).toContain('class="plt-swatch"');
    expect(fallback).not.toContain("plt-swatch--");
  });

  it("escapes normalized text but passes trusted HTML slots through", async () => {
    const engine = shopifyLiquid(adapters);
    const card = await engine.parseAndRender(await read(`${adapters}plt-article-card.liquid`), samples["plt-article-card"]);
    expect(card).toContain("Guide &lt;1&gt;");
    expect(card).toContain(">Lire</a>");
    const prose = await engine.parseAndRender(await read(`${adapters}plt-prose.liquid`), samples["plt-prose"]);
    expect(prose).toContain("<strong>world</strong>");
    const bar = await engine.parseAndRender(await read(`${adapters}plt-buy-bar.liquid`), samples["plt-buy-bar"]);
    expect(bar).toContain('data-visible="true"');
    expect(bar).toContain('<button class="d-btn">Add</button>');
    const footer = await engine.parseAndRender(await read(`${adapters}plt-footer.liquid`), samples["plt-footer"]);
    expect(footer).toContain('<div id=nl></div>');
    expect(footer).toContain("<p>Legal</p>");
  });

  it("supports swatch size, shape, unavailable, custom class, and intrinsic dimensions", async () => {
    const engine = shopifyLiquid(adapters);
    const tpl = await read(`${adapters}plt-swatch.liquid`);
    const mdRound = await engine.parseAndRender(tpl, {
      image_url: "/swatch.jpg",
      size: "md",
      shape: "round",
      unavailable: true,
      class: 'theme-bordered "x"',
      label: 'Coral "A"',
    });
    expect(mdRound).toContain('class="plt-swatch plt-swatch--md plt-swatch--round plt-swatch--unavailable theme-bordered &#34;x&#34;"');
    expect(mdRound).toContain('width="32" height="32"');
    expect(mdRound).toContain('aria-label="Coral &#34;A&#34;"');

    const defaultSize = await engine.parseAndRender(tpl, { image_url: "/swatch.jpg", label: "Default" });
    expect(defaultSize).toContain('class="plt-swatch"');
    expect(defaultSize).toContain('width="20" height="20"');

    const smSize = await engine.parseAndRender(tpl, { image_url: "/swatch.jpg", size: "sm" });
    expect(smSize).toContain('class="plt-swatch plt-swatch--sm"');
    expect(smSize).toContain('width="16" height="16"');

    const nonPositive = await engine.parseAndRender(tpl, {
      image_url: "/swatch.jpg",
      size: "md",
      image_width: 0,
      image_height: -5,
    });
    expect(nonPositive).toContain('width="32" height="32"');

    const stringZero = await engine.parseAndRender(tpl, {
      image_url: "/swatch.jpg",
      image_width: "0",
      image_height: "-10",
    });
    expect(stringZero).toContain('width="20" height="20"');
  });

  it("hardens section-header heading tags and supports description_html", async () => {
    const engine = shopifyLiquid(adapters);
    const tpl = await read(`${adapters}plt-section-header.liquid`);
    const injected = await engine.parseAndRender(tpl, { title: "Title <x>", as: "script", description: "Plain <p>" });
    expect(injected).toContain('<h1 class="theme-headline-lg plt-section-header__title">Title &lt;x&gt;</h1>');
    expect(injected).toContain('<p class="theme-body-lg plt-section-header__description">Plain &lt;p&gt;</p>');

    const rich = await engine.parseAndRender(tpl, { title: "Heading", as: "h3", description_html: "<p>Rich <em>HTML</em></p>" });
    expect(rich).toContain('<h3 class="theme-headline-lg plt-section-header__title">Heading</h3>');
    expect(rich).toContain('<div class="plt-prose plt-section-header__description"><p>Rich <em>HTML</em></p></div>');
  });

  it("renders editorial-shell, nav-tree, page-outline, and comparison-table contracts accurately", async () => {
    const engine = shopifyLiquid(adapters);

    const shellTpl = await read(`${adapters}plt-editorial-shell.liquid`);
    const shell = await engine.parseAndRender(shellTpl, {
      main: "<p>Main</p>",
      aside: "<nav>Aside</nav>",
      rail: "<aside>Rail</aside>",
      aside_toggle_label: 'Open <"menu">',
    });
    expect(shell).toContain("plt-editorial-shell--with-aside d-drawer lg:d-drawer-open");
    expect(shell).toContain("plt-editorial-shell--with-rail");
    expect(shell).toContain('aria-label="Open &lt;&#34;menu&#34;&gt;"');
    expect(shell).toContain('<main id="main" class="plt-editorial-shell__main">');
    expect(shell).toContain('<aside class="plt-editorial-shell__rail">');

    const shellDiv = await engine.parseAndRender(shellTpl, {
      main: "<p>Nested</p>",
      rail: "<nav>Outline</nav>",
      main_id: "glossary-main",
      main_tag: "div",
      rail_aria_label: 'On this "page"',
    });
    expect(shellDiv).toContain('<div id="glossary-main" class="plt-editorial-shell__main">');
    expect(shellDiv).not.toContain("<main");
    expect(shellDiv).toContain('<aside class="plt-editorial-shell__rail" aria-label="On this &#34;page&#34;">');

    const shellInvalidTag = await engine.parseAndRender(shellTpl, {
      main: "<p>Fallback</p>",
      main_tag: "section",
    });
    expect(shellInvalidTag).toContain('<main id="main" class="plt-editorial-shell__main">');
    expect(shellInvalidTag).not.toContain("<section");

    const navTreeTpl = await read(`${adapters}plt-nav-tree.liquid`);
    expect(navTreeTpl).toContain("@param {object[]} groups - [{ label, items: [{ title|label, href|url, current? }], children? }]");
    const navTree = await engine.parseAndRender(navTreeTpl, {
      current_path: "/glossary/alpha/",
      groups: [
        {
          label: "Group <1>",
          items: [
            { title: "Alpha", href: "/glossary/alpha" },
            { title: "Beta", href: "/glossary/beta", current: false },
            { label: "Gamma", url: "/glossary/gamma/" },
          ],
          children: [{ label: "Sub", items: [{ title: "Sub1", href: "/glossary/alpha/", current: false }] }],
        },
      ],
    });
    expect(navTree).toContain("Group &lt;1&gt;");
    expect(navTree).toContain('href="/glossary/alpha"');
    expect(navTree).toContain('class="plt-text-highlight" aria-current="page"');
    expect(navTree).toMatch(/href="\/glossary\/beta"\s*>/);
    expect(navTree).toMatch(/href="\/glossary\/alpha\/"\s*>/);

    const outlineSolo = await engine.parseAndRender(await read(`${adapters}plt-page-outline.liquid`), {
      items: [{ depth: 1, slug: "skip", text: "Skip" }],
      content: "<div>Extra</div>",
    });
    expect(outlineSolo).toContain("plt-docs-toc__section--solo");
    expect(outlineSolo).not.toContain("Skip");

    const outlineTree = await engine.parseAndRender(await read(`${adapters}plt-page-outline.liquid`), samples["plt-page-outline"]);
    expect(outlineTree).toContain("<details open>");
    expect(outlineTree).toContain("plt-docs-toc__chevron");
    expect(outlineTree).toContain('href="#details"');
    expect(outlineTree).toContain('href="#summary"');

    const table = await engine.parseAndRender(await read(`${adapters}plt-comparison-table.liquid`), {
      ...samples["plt-comparison-table"],
      heading: "Compare <1>",
      empty_value: "N/A",
      rows: [
        ...samples["plt-comparison-table"].rows,
        { label: "Waterproof", values: [false, true] },
      ],
    });
    expect(table).toContain('<table class="d-table plt-comparison-table__table">');
    expect(table).toContain('<th scope="col">Specification</th>');
    expect(table).toContain('<th scope="row">App</th>');
    expect(table).toContain('<td data-label="Model B">N/A</td>');
    expect(table).toContain('<td data-label="Model A">false</td>');
    expect(table).toContain('<td data-label="Model B">true</td>');
    expect(table).toContain('<a href="/sources">Lab</a>');
    expect(table).toContain("Compare &lt;1&gt;");
  });

  it("enforces Theme Check LiquidDoc and ImgWidthAndHeight invariants on all plt-*.liquid adapters", async () => {
    const files = (await readdir(adapters)).filter((f) => /^plt-.*\.liquid$/.test(f)).sort();
    expect(files.length).toBeGreaterThanOrEqual(names.length);
    for (const file of files) {
      const source = await read(`${adapters}${file}`);
      const docMatch = source.match(/\{%-?\s*doc\s*-?%\}([\s\S]*?)\{%-?\s*enddoc\s*-?%\}/);
      if (docMatch) {
        for (const m of docMatch[1].matchAll(/@param\s+\{([^}]+)\}/g)) {
          expect(isValidDocType(m[1].trim()), `${file} has invalid @param type {${m[1]}}`).toBe(true);
        }
      }
      const cleaned = source.replace(
        /\{%-?\s*comment\s*-?%\}[\s\S]*?theme-check-disable\b[^\n%]*ImgWidthAndHeight[\s\S]*?\{%-?\s*endcomment\s*-?%\}[\s\S]*?(?:\{%-?\s*comment\s*-?%\}[\s\S]*?theme-check-enable\b[\s\S]*?\{%-?\s*endcomment\s*-?%\}|$)/g,
        "",
      );
      for (const img of cleaned.matchAll(/<img\b[^>]*>/gi)) {
        expect(img[0], `${file} missing width= on <img>`).toMatch(/\bwidth\s*=/);
        expect(img[0], `${file} missing height= on <img>`).toMatch(/\bheight\s*=/);
      }
    }
  });
});
