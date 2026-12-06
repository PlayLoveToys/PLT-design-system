import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const themesDir = resolve(pkgDir, "themes");
const defaults = readFileSync(resolve(pkgDir, "src/tokens/colors.css"), "utf8");
const patterns = readFileSync(resolve(pkgDir, "src/patterns.css"), "utf8");

type Rgb = [number, number, number];

function token(css: string, name: string): string | undefined {
  return css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim();
}

function oklch(l: number, c: number, h: number): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lms = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((v) => v ** 3);
  const linear = [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ];
  return linear.map((v) => {
    const encoded = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.min(1, Math.max(0, encoded));
  }) as Rgb;
}

function parseColor(value: string): Rgb {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16) / 255) as Rgb;
  const lch = value.match(/^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)$/);
  if (lch) return oklch(Number(lch[1]) / 100, Number(lch[2]), Number(lch[3]));
  throw new Error(`Unsupported colour: ${value}`);
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function ruleColorDecl(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = patterns.matchAll(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`, "g"));
  for (const match of matches) {
    const colorMatch = match[1].match(/(?:^|[\s;])color:\s*([^;]+);/);
    if (colorMatch) return colorMatch[1].trim();
  }
  throw new Error(`Missing color declaration in ${selector}`);
}

function resolveCssColorOver(expr: string, themeCss: string, bg: Rgb): Rgb {
  const getToken = (name: string) => token(themeCss, name) ?? token(defaults, name)!;
  const varMatch = expr.match(/^var\(--([a-z0-9-]+)\)$/);
  if (varMatch) {
    return resolveCssColorOver(getToken(varMatch[1]), themeCss, bg);
  }
  const mixMatch = expr.match(
    /^color-mix\(in\s+\w+,\s*var\(--([a-z0-9-]+)\)\s+([\d.]+)%,\s*transparent\)$/,
  );
  if (mixMatch) {
    const fg = resolveCssColorOver(getToken(mixMatch[1]), themeCss, bg);
    const alpha = Number(mixMatch[2]) / 100;
    return fg.map((v, i) => alpha * v + (1 - alpha) * bg[i]) as Rgb;
  }
  return parseColor(expr);
}

const allThemes = readdirSync(themesDir).filter((file) => file.endsWith(".css")).sort();

const aaSemanticThemes = [
  "cheesecake.css",
  "plt.css",
  "docs.css",
  "docs-light.css",
  "unconventionals.css",
  "admin.css",
  "capricho.css",
  "konstrukt.css",
  "nocturne.css",
  "playdoh.css",
];

describe("theme semantic token contrast", () => {
  it("preserves Cheesecake secondary brand color #F4436C while meeting WCAG AA", () => {
    const css = readFileSync(resolve(themesDir, "cheesecake.css"), "utf8");
    const secondary = token(css, "plt-color-secondary") ?? token(defaults, "plt-color-secondary");
    expect(secondary?.toUpperCase()).toBe("#F4436C");
  });

  it.each(aaSemanticThemes)(
    "%s primary/secondary/accent content pairs meet WCAG AA (>= 4.5:1)",
    (file) => {
      const css = readFileSync(resolve(themesDir, file), "utf8");
      const color = (name: string) => parseColor(token(css, name) ?? token(defaults, name)!);
      for (const role of ["primary", "secondary", "accent"] as const) {
        const bg = color(`plt-color-${role}`);
        const fg = color(`plt-color-${role}-content`);
        expect(contrast(fg, bg), `${file} ${role}`).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});

describe("editorial nav-tree and outline link contrast", () => {
  const selectors = [
    ".plt-docs-nav-tree__menu a",
    ".plt-docs-toc__children a",
    ".plt-docs-toc__label",
  ];

  it.each(allThemes)("%s meets WCAG AA (>= 4.5:1) on base-100", (file) => {
    const css = readFileSync(resolve(themesDir, file), "utf8");
    const bg = parseColor(token(css, "plt-color-base-100") ?? token(defaults, "plt-color-base-100")!);
    for (const selector of selectors) {
      const colorExpr = ruleColorDecl(selector);
      const fg = resolveCssColorOver(colorExpr, css, bg);
      expect(contrast(fg, bg), `${file} ${selector}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
