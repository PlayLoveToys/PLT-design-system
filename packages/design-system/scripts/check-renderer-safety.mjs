import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const errors = [];

const index = await readFile(join(root, "src/index.css"), "utf8");
if (!index.includes('@source "../renderers"')) {
  errors.push("src/index.css must register packaged renderers with Tailwind @source");
}

const requiredEscapes = {
  "renderers/liquid/product-card.liquid": [
    "{{ url | escape }}",
    "{{ image_url | escape }}",
    "{{ title | escape }}",
    "{{ badge | escape }}",
    "{{ vendor | escape }}",
    "{{ price | escape }}",
    "{{ compare_at_price | escape }}",
    "{{ action_label | escape }}",
  ],
  "renderers/liquid/collection-card.liquid": [
    "{{ url | escape }}",
    "{{ image_url | escape }}",
    "{{ title | escape }}",
    "{{ description | escape }}",
  ],
  "renderers/liquid/hero.liquid": [
    "{{ image_url | escape }}",
    "{{ eyebrow | escape }}",
    "{{ heading | escape }}",
    "{{ body | escape }}",
    "{{ primary_url | escape }}",
    "{{ primary_label | escape }}",
    "{{ secondary_url | escape }}",
    "{{ secondary_label | escape }}",
  ],
  "renderers/liquid/promo-strip.liquid": [
    "{{ heading | escape }}",
    "{{ body | escape }}",
    "{{ action_url | escape }}",
    "{{ action_label | escape }}",
  ],
  "renderers/liquid/newsletter.liquid": [
    "{{ heading | escape }}",
    "{{ body | escape }}",
  ],
  "renderers/liquid/section-header.liquid": [
    "{{ title | escape }}",
  ],
  "renderers/liquid/faq.liquid": [
    "{{ item.question | escape }}",
  ],
  "renderers/liquid/editorial-card.liquid": [
    "{{ url | escape }}",
    "{{ title | escape }}",
  ],
  "renderers/liquid/split-cta.liquid": [
    "{{ heading | escape }}",
  ],
  "renderers/liquid/breadcrumbs.liquid": [
    "{{ item.label | escape }}",
  ],
  "renderers/liquid/navbar.liquid": [
    "{{ site_name | escape }}",
  ],
  "renderers/liquid/megamenu.liquid": [
    "{{ id | escape }}",
    "{{ label | escape }}",
    "{{ column.title | escape }}",
    "{{ child.label | escape }}",
    "{{ child.url | escape }}",
  ],
  "renderers/liquid/market-selector.liquid": [
    "{{ country.url | escape }}",
    "{{ country.label | escape }}",
    "{{ language.url | escape }}",
    "{{ language.label | escape }}",
  ],
  "renderers/liquid/footer.liquid": [
    "{{ site_name | escape }}",
  ],
  "renderers/liquid/cart-line.liquid": [
    "{{ title | escape }}",
    "{{ price | escape }}",
  ],
  "renderers/liquid/product-detail.liquid": [
    "{{ title | escape }}",
    "{{ price | escape }}",
  ],
  "renderers/liquid/empty-state.liquid": [
    "{{ heading | escape }}",
  ],
  "renderers/liquid/chip-pills.liquid": [
    "{{ item.url | escape }}",
    "{{ item.label | escape }}",
  ],
  "renderers/liquid/location-card.liquid": [
    "{{ url | escape }}",
    "{{ title | escape }}",
  ],
  "renderers/liquid/carousel.liquid": [
    "{{ prev_label | default: 'Previous' | escape }}",
    "{{ next_label | default: 'Next' | escape }}",
  ],
  "renderers/liquid/trust-bar.liquid": [
    "{{ item.label | escape }}",
  ],
  "renderers/liquid/link-grid.liquid": [
    "{{ link.url | escape }}",
    "{{ link.label | escape }}",
  ],
  "renderers/liquid/swatch.liquid": [
    "{{ image_url | escape }}",
  ],
  "renderers/liquid/search-field.liquid": [
    "{{ placeholder | default: 'Search products' | escape }}",
  ],
  "renderers/liquid/cart-summary.liquid": [
    "{{ subtotal | escape }}",
  ],
  "renderers/liquid/editorial-shell.liquid": [
    "{{ toggle_label | escape }}",
    "{{ close_label | escape }}",
    "{{ aside_label | escape }}",
  ],
  "renderers/liquid/nav-tree.liquid": [
    "{{ group.label | escape }}",
    "{{ item_href | escape }}",
    "{{ item_title | escape }}",
  ],
  "renderers/liquid/page-outline.liquid": [
    "{{ item.slug | escape }}",
    "{{ item.text | escape }}",
    "{{ label | default: 'On this page' | escape }}",
  ],
  "renderers/liquid/comparison-table.liquid": [
    "{{ heading | escape }}",
    "{{ col.label | escape }}",
    "{{ row.label | escape }}",
    "{{ cell_val | escape }}",
  ],
};

for (const [path, snippets] of Object.entries(requiredEscapes)) {
  const text = await readFile(join(root, path), "utf8");
  for (const snippet of snippets) {
    if (!text.includes(snippet)) errors.push(`${path} is missing escaped output ${snippet}`);
  }
}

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

function isValidDocType(type) {
  if (!type || type === "array") return false;
  const base = type.endsWith("[]") ? type.slice(0, -2) : type;
  return VALID_DOC_BASE_TYPES.has(base);
}

function checkLiquidThemeSafety(label, source) {
  const docMatch = source.match(/\{%-?\s*doc\s*-?%\}([\s\S]*?)\{%-?\s*enddoc\s*-?%\}/);
  if (docMatch) {
    for (const match of docMatch[1].matchAll(/@param\s+\{([^}]+)\}/g)) {
      const paramType = match[1].trim();
      if (!isValidDocType(paramType)) {
        errors.push(`${label} uses invalid LiquidDoc @param type {${paramType}} (use {object[]} instead of {array})`);
      }
    }
  }

  const withoutDisabled = source.replace(
    /\{%-?\s*comment\s*-?%\}[\s\S]*?theme-check-disable\b[^\n%]*ImgWidthAndHeight[\s\S]*?\{%-?\s*endcomment\s*-?%\}[\s\S]*?(?:\{%-?\s*comment\s*-?%\}[\s\S]*?theme-check-enable\b[\s\S]*?\{%-?\s*endcomment\s*-?%\}|$)/g,
    "",
  );
  for (const imgMatch of withoutDisabled.matchAll(/<img\b[^>]*>/gi)) {
    const tag = imgMatch[0];
    if (!/\bwidth\s*=/.test(tag) || !/\bheight\s*=/.test(tag)) {
      errors.push(`${label} has <img> without explicit width= and height= attributes: ${tag}`);
    }
  }
}

const staticAdaptersScript = join(root, "../web-components/scripts/build-static-adapters.mjs");
if (existsSync(staticAdaptersScript)) {
  const { STATIC_ADAPTERS } = await import(staticAdaptersScript);
  for (const spec of Object.values(STATIC_ADAPTERS)) {
    const relPath = `renderers/liquid/${spec.renderer}.liquid`;
    checkLiquidThemeSafety(relPath, await readFile(join(root, relPath), "utf8"));
  }
}

const adaptersDir = join(root, "../web-components/adapters/liquid");
if (existsSync(adaptersDir)) {
  const adapterFiles = (await readdir(adaptersDir)).filter((f) => /^plt-.*\.liquid$/.test(f)).sort();
  for (const file of adapterFiles) {
    checkLiquidThemeSafety(`../web-components/adapters/liquid/${file}`, await readFile(join(adaptersDir, file), "utf8"));
  }
}

if (errors.length) {
  console.error("renderer safety check failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("renderer safety check passed.");
