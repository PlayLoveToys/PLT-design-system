#!/usr/bin/env node
/**
 * Generates the syncable Shopify Liquid snippets for the static design-system
 * renderers (packages/design-system/renderers/liquid/*.liquid), so a theme's
 * `sync:plt` (which copies adapters/liquid/plt-*.liquid) gets them without
 * hand-made forks. The renderer stays the single source of markup; this file
 * only adds the Shopify-facing `{% doc %}` contract and the plt- name.
 *
 *   node scripts/build-static-adapters.mjs          write adapters
 *   node scripts/build-static-adapters.mjs --check  fail when they are stale
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const renderers = fileURLToPath(new URL("../../design-system/renderers/liquid/", import.meta.url));
const adapters = `${root}adapters/liquid/`;

/** snippet → { renderer, summary, params } (params are `name|type|description`; a name in [] is optional). */
export const STATIC_ADAPTERS = {
  "plt-article-card": {
    renderer: "editorial-card",
    summary: "EditorialCard (article / blog card). Normalized text inputs are escaped.",
    params: ["title|string|Card title", "url|string|Article URL", "[image_url]|string|Cover image URL", "[image_width]|number|Intrinsic width (fallback: design media box 160)", "[image_height]|number|Intrinsic height (fallback: design media box 90)", "[image_alt]|string|Image alt (default: title)", "[meta]|string|Meta line (date, author, …)", "[excerpt]|string|Short description", "[action_label]|string|Link label (default: Read more)"],
  },
  "plt-collection-card": {
    renderer: "collection-card",
    summary: "CollectionCard (media card linking to a collection).",
    params: ["title|string|Collection title", "url|string|Collection URL", "[image_url]|string|Image URL", "[image_width]|number|Intrinsic width (fallback: design media box 100)", "[image_height]|number|Intrinsic height (fallback: design media box 100)", "[image_alt]|string|Image alt (default: title)", "[description]|string|Short description"],
  },
  "plt-swatch": {
    renderer: "swatch",
    summary: "Swatch: a colour chip or a small image.",
    params: ["[color]|string|CSS colour value", "[image_url]|string|Image URL", "[image_width]|number|Intrinsic width (fallback: design media box 32)", "[image_height]|number|Intrinsic height (fallback: design media box 32)", "[image_alt]|string|Image alt (default: label)", "[label]|string|Accessible name", "[size]|string|sm or md (default)", "[shape]|string|circle or square; omit to retain the theme selector radius", "[image_focal_x]|number|Normalized horizontal focal point percentage (0–100)", "[image_focal_y]|number|Normalized vertical focal point percentage (0–100)"],
  },
  "plt-buy-bar": {
    renderer: "sticky-add-to-cart",
    summary: "StickyAddToCart (the `plt-buy-bar` hook). Price and add-to-cart markup come in as `content`; scroll visibility stays in the theme.",
    params: ["content|string|Trusted, pre-rendered HTML (price + add-to-cart)", "[visible]|boolean|Renders data-visible=\"true\""],
  },
  "plt-prose": {
    renderer: "rich-text",
    summary: "RichText wrapper. `body` is pre-sanitized HTML from the theme and is not escaped.",
    params: ["body|string|Trusted, pre-sanitized HTML"],
  },
  "plt-market-selector": {
    renderer: "market-selector",
    summary: "MarketSelector. Each control accepts either links or trusted pre-rendered list items.",
    params: [
      "[countries]|object[]|[{ label, url, current? }]",
      "[languages]|object[]|[{ label, url, current? }]",
      "[country_options]|string|Trusted HTML list items for the country menu",
      "[language_options]|string|Trusted HTML list items for the language menu",
      "[current_country_label]|string|Visible current country",
      "[current_language_label]|string|Visible current language",
      "[country_aria_label]|string|Accessible country selector label",
      "[language_aria_label]|string|Accessible language selector label",
      "[placement]|string|top-start for a footer; defaults to bottom-end",
      "[group_name]|string|Unique native details group name",
    ],
  },
  "plt-trust-bar": {
    renderer: "trust-bar",
    summary: "TrustBar: a row of reassurance items. `icon` is pre-sanitized HTML.",
    params: ["items|object[]|[{ icon?, label, body? }]", "[heading]|string|Section heading"],
  },
  "plt-link-grid": {
    renderer: "link-grid",
    summary: "LinkGrid: link columns.",
    params: ["columns|object[]|[{ title?, links: [{ label, url }] }]", "[heading]|string|Section heading"],
  },
  "plt-chip-pills": {
    renderer: "chip-pills",
    summary: "ChipPills: a nav of badge links.",
    params: ["items|object[]|[{ label, url, current? }]"],
  },
  "plt-location-card": {
    renderer: "location-card",
    summary: "LocationCard (media card; not a CollectionCard).",
    params: ["title|string|Location name", "url|string|Location URL", "[image_url]|string|Image URL", "[image_width]|number|Intrinsic width (fallback: design media box 100)", "[image_height]|number|Intrinsic height (fallback: design media box 100)", "[image_alt]|string|Image alt (default: title)", "[meta]|string|Meta line", "[description]|string|Short description"],
  },
  "plt-newsletter": {
    renderer: "newsletter",
    summary: "Newsletter signup card. The theme supplies the form action (for example a Shopify customer form) and any hidden fields through `form_action`.",
    params: ["heading|string|Card heading", "[body]|string|Supporting text", "[form_action]|string|Form action (default: #)", "[method]|string|Form method (default: post)", "[input_name]|string|Email field name (default: email)", "[input_placeholder]|string|Placeholder (default: Email address)", "[action_label]|string|Submit label (default: Subscribe)"],
  },
  "plt-footer": {
    renderer: "footer",
    summary: "Footer. `newsletter` and `legal` are trusted, pre-rendered HTML blocks (for example another plt-* snippet captured by the theme).",
    params: ["site_name|string|Brand / store name", "[home_url]|string|Logo link (default: /)", "[logo_url]|string|Logo image URL", "[logo_width]|number|Intrinsic width (fallback: design media box 300)", "[logo_height]|number|Intrinsic height (fallback: design media box 200)", "[logo_alt]|string|Logo alt (default: site_name)", "[tagline]|string|Short brand line", "[social]|object[]|[{ label, url }]", "[columns]|object[]|[{ title, links: [{ label, url }] }]", "[newsletter]|string|Trusted HTML for the newsletter slot", "[legal]|string|Trusted HTML for the legal row", "[copyright]|string|Copyright line (default: site_name)"],
  },
};

const HEADER = (name, renderer) =>
  `{% comment %} GENERATED by packages/web-components/scripts/build-static-adapters.mjs from packages/design-system/renderers/liquid/${renderer}.liquid. Edit the renderer, then run \`npm run build:adapters\`. {% endcomment %}\n`;

function doc({ summary, params }) {
  const lines = params.map((entry) => {
    const [rawName, type, description] = entry.split("|");
    const optional = rawName.startsWith("[");
    const name = rawName.replace(/[[\]]/g, "");
    return `  @param {${type}} ${optional ? `[${name}]` : name} - ${description}`;
  });
  return `{% doc %}\n  Liquid adapter for the ${summary}\n  Self-contained: it renders no other snippet and needs no\n  JavaScript (the markup is styled by @playlovetoys/design-system).\n\n${lines.join("\n")}\n{% enddoc %}\n`;
}

export async function buildAdapter(name, spec) {
  const source = await readFile(`${renderers}${spec.renderer}.liquid`, "utf8");
  const body = source.replace(/^\s*\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}\s*/, "").trimEnd();
  return `${doc(spec)}${HEADER(name, spec.renderer)}${body}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const stale = [];
  for (const [name, spec] of Object.entries(STATIC_ADAPTERS)) {
    const file = `${adapters}${name}.liquid`;
    const next = await buildAdapter(name, spec);
    if (check) {
      const current = await readFile(file, "utf8").catch(() => "");
      if (current !== next) stale.push(`${name}.liquid`);
    } else {
      await writeFile(file, next);
    }
  }
  if (stale.length) {
    console.error(`Stale static Liquid adapters (run \`npm run build:adapters\`): ${stale.join(", ")}`);
    process.exit(1);
  }
  console.log(check ? "Static Liquid adapters are up to date." : `Wrote ${Object.keys(STATIC_ADAPTERS).length} static Liquid adapters.`);
}
