import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const surfaces = read("src/surfaces.css");
const themes = readdirSync(resolve(process.cwd(), "themes")).filter((file) => file.endsWith(".css")).sort();

describe("section surfaces", () => {
  it.each(["muted", "inverse", "accent", "info"])("defines the %s surface", (name) => {
    expect(surfaces).toContain(`[data-plt-surface="${name}"] {`);
  });

  it("redefines the daisyUI copy of every palette token it changes", () => {
    const base = surfaces.match(/\n\[data-plt-surface\] \{([\s\S]*?)\n\}/)![1];
    const roles = [...base.matchAll(/--plt-color-([\w-]+): var\(--plt-root-/g)].map((m) => m[1]).filter((r) => r !== "meta");
    expect(roles.length).toBe(14);
    for (const role of roles) expect(base).toContain(`--color-${role}: var(--plt-color-${role});`);
  });

  // An element rule with a fixed colour would keep page ink on a solid surface.
  // The theme colour is a fallback, not a :root token, so it still resolves where
  // an app rescopes the palette (Shopify colour schemes).
  it.each(themes)("%s: heading and link element colours follow the surface", (file) => {
    const css = read(`themes/${file}`).replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!selector.split(",").every((s) => /^(h[1-6]|a)(:hover)?$/.test(s.trim()))) continue;
      const color = body.match(/(?:^|[\s;])color:\s*([^;]+);/)?.[1];
      if (color && color !== "inherit") expect(color, selector.trim()).toMatch(/^var\(--plt-color-(heading|link), /);
    }
  });
});
