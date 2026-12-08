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

const VALID_DOC_BASE_TYPES = new Set([
  "string", "number", "boolean", "object",
  "article", "blog", "cart", "collection", "color", "comment", "country",
  "currency", "customer", "filter", "filter_value", "font", "form",
  "gift_card", "image", "line_item", "link", "linklist", "location",
  "market", "media", "metafield", "metaobject", "order", "page",
  "paginate", "part", "product", "recommendations", "route", "search",
  "section", "selling_plan", "shop", "swatch", "taxonomy_category",
  "template", "transaction", "unit_price_measurement", "url", "variant", "video",
]);

export function isValidDocType(type) {
  if (!type || type === "array") return false;
  const base = type.endsWith("[]") ? type.slice(0, -2) : type;
  return VALID_DOC_BASE_TYPES.has(base);
}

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
    params: ["[color]|string|CSS colour value", "[image_url]|string|Image URL", "[image_width]|number|Intrinsic width (fallback: 16 for sm, 20 for default, 32 for md)", "[image_height]|number|Intrinsic height (fallback: 16 for sm, 20 for default, 32 for md)", "[image_alt]|string|Image alt (default: label)", "[label]|string|Accessible name", "[size]|string|sm, md, or default (omitted)", "[shape]|string|circle, round or square; omit to retain the theme selector radius", "[unavailable]|boolean|Marks swatch unavailable with accessible diagonal strike", "[class]|string|Optional extra CSS classes", "[image_focal_x]|number|Normalized horizontal focal point percentage (0–100)", "[image_focal_y]|number|Normalized vertical focal point percentage (0–100)"],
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
    requiresWebComponents: true,
    summary: "MarketSelector with ISO flags and optional country filtering; localization forms and market resolution stay in the consumer.",
    params: [
      "[countries]|object[]|[{ label, url, current?, code?, flag?, currency_symbol?, currency_code? }]",
      "[languages]|object[]|[{ label, url, current? }]",
      "[country_options]|string|Trusted HTML list items; filterable items use data-plt-market-option and data-search",
      "[language_options]|string|Trusted HTML list items for the language menu",
      "[current_country_label]|string|Visible current country",
      "[current_country_code]|string|ISO country code for the current flag",
      "[current_country_flag]|string|Optional explicit current flag glyph",
      "[current_currency_symbol]|string|Current market currency symbol",
      "[current_currency_code]|string|Current market currency code",
      "[current_language_label]|string|Visible current language",
      "[filter_countries]|boolean|Renders the country filter input",
      "[country_filter_label]|string|Accessible filter label",
      "[country_filter_placeholder]|string|Filter input placeholder",
      "[country_filter_empty_label]|string|No-results message",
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
  "plt-search-field": {
    renderer: "search-field",
    summary: "SearchField (standard GET search form).",
    params: ["[action]|string|Form action URL (default: /search)", "[method]|string|Form method (default: get)", "[input_name]|string|Query input name (default: q)", "[placeholder]|string|Placeholder and accessible label (default: Search products)", "[value]|string|Current search query value", "[submit_label]|string|Submit button label (default: Search)"],
  },
  "plt-section-header": {
    renderer: "section-header",
    summary: "SectionHeader (eyebrow, heading, and description).",
    params: ["title|string|Section heading", "[eyebrow]|string|Optional badge label above the heading", "[description]|string|Plain-text description (escaped)", "[description_html]|string|Trusted pre-sanitized HTML description (rendered in .plt-prose)", "[as]|string|Heading level: h1 (default), h2, h3, or h4"],
  },
  "plt-editorial-shell": {
    renderer: "editorial-shell",
    summary: "EditorialShell (responsive aside drawer, main region, and optional sticky rail). `main`, `aside`, and `rail` are trusted HTML.",
    params: ["main|string|Trusted pre-rendered HTML for the main landmark", "[aside]|string|Trusted pre-rendered HTML for the left navigation drawer/column", "[rail]|string|Trusted pre-rendered HTML for the sticky right rail", "[main_id]|string|Main landmark id (default: main)", "[main_tag]|string|Wrapper tag for the main region: main (default) or div (use div inside an existing <main>)", "[aside_id]|string|Base id for the aside drawer toggle (default: plt-editorial-aside)", "[aside_toggle_label]|string|Mobile drawer open button label (default: Open navigation)", "[aside_close_label]|string|Drawer close label (default: Close navigation)", "[aside_aria_label]|string|Aside landmark aria-label (default: Documentation navigation)", "[rail_aria_label]|string|Optional aria-label for the sticky rail aside landmark"],
  },
  "plt-nav-tree": {
    renderer: "nav-tree",
    summary: "NavTree (grouped editorial/glossary navigation tree with 1-level child groups).",
    params: ["groups|object[]|[{ label, items: [{ title|label, href|url, current? }], children? }]", "[current_path]|string|Active path normalized for trailing slashes when item.current is omitted", "[aria_label]|string|Navigation landmark aria-label (default: Navigation)"],
  },
  "plt-page-outline": {
    renderer: "page-outline",
    summary: "PageOutline (h2/h3 in-page outline with optional secondary navigation slot). `content` is trusted HTML.",
    params: ["items|object[]|[{ depth, slug, text }]", "[label]|string|Outline heading (default: On this page)", "[aria_label]|string|Navigation aria-label (default: Page outline and sections)", "[content]|string|Trusted pre-rendered HTML for secondary navigation below the outline"],
  },
  "plt-comparison-table": {
    renderer: "comparison-table",
    summary: "ComparisonTable (accessible responsive comparison table extending daisyUI d-table). `footer` is trusted HTML.",
    params: ["columns|object[]|[{ label, url?, meta? }]", "rows|object[]|[{ label, values: string[] }]", "[heading]|string|Optional section heading", "[note]|string|Optional intro note", "[row_heading]|string|Corner header label for the specification column (default: Specification)", "[empty_value]|string|Fallback text for blank cells (default: —)", "[footer]|string|Trusted pre-sanitized HTML for source links or disclaimers", "[aria_label]|string|Fallback accessible label when heading is omitted"],
  },
};

const HEADER = (name, renderer) =>
  `{% comment %} GENERATED by packages/web-components/scripts/build-static-adapters.mjs from packages/design-system/renderers/liquid/${renderer}.liquid. Edit the renderer, then run \`npm run build:adapters\`. {% endcomment %}\n`;

function doc({ summary, params, requiresWebComponents = false }, adapterName = "adapter") {
  const lines = params.map((entry) => {
    const [rawName, type, ...rest] = entry.split("|");
    const description = rest.join("|");
    if (!isValidDocType(type)) {
      throw new Error(`Invalid LiquidDoc @param type "${type}" for "${rawName}" in ${adapterName}`);
    }
    const optional = rawName.startsWith("[");
    const name = rawName.replace(/[[\]]/g, "");
    return `  @param {${type}} ${optional ? `[${name}]` : name}${description ? ` - ${description}` : ""}`;
  });
  const runtime = requiresWebComponents
    ? "Requires the @playlovetoys/web-components bundle for flag hydration and country filtering; localization forms and market resolution stay in the consumer."
    : "Self-contained: it renders no other snippet and needs no\n  JavaScript (the markup is styled by @playlovetoys/design-system).";
  return `{% doc %}\n  Liquid adapter for the ${summary}\n  ${runtime}\n\n${lines.join("\n")}\n{% enddoc %}\n`;
}

export async function buildAdapter(name, spec) {
  const source = await readFile(`${renderers}${spec.renderer}.liquid`, "utf8");
  const body = source.replace(/^\s*\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}\s*/, "").trimEnd();
  return `${doc(spec, name)}${HEADER(name, spec.renderer)}${body}\n`;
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
