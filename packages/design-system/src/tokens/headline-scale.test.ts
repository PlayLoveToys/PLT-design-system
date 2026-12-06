import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// The five-size headline scale (contracts § Headline scale) must grow strictly
// from sm to 3xl at both ends of the fluid range, and each clamp() must reach its
// own min at a 20rem viewport and its max at 80rem, like the rest of the scale.

const tokens = readFileSync(resolve(process.cwd(), "src/tokens/typography.css"), "utf8");
const classes = readFileSync(resolve(process.cwd(), "src/typography.css"), "utf8");
const patterns = readFileSync(resolve(process.cwd(), "src/patterns.css"), "utf8");

const SCALE = [
  ["sm", "text-heading"],
  ["lg", "text-display"],
  ["xl", "text-display-xl"],
  ["2xl", "text-display-2xl"],
  ["3xl", "text-display-3xl"],
] as const;

function clampOf(name: string) {
  const m = tokens.match(
    new RegExp(`--plt-${name}:\\s*clamp\\(([\\d.]+)rem,\\s*calc\\(([\\d.]+)rem \\+ ([\\d.]+)vw\\),\\s*([\\d.]+)rem\\)`),
  );
  if (!m) throw new Error(`--plt-${name} is not a rem/vw clamp()`);
  const [min, base, vw, max] = m.slice(1).map(Number);
  // Size in rem at a viewport of `viewport` rem (1vw = viewport / 100).
  return (viewport: number) => Math.min(max, Math.max(min, base + (vw * viewport) / 100));
}

describe("headline scale", () => {
  it.each(SCALE)("%s meets its min at 20rem and its max at 80rem", (_, name) => {
    const m = tokens.match(new RegExp(`--plt-${name}:\\s*clamp\\(([\\d.]+)rem,[^,]+,\\s*([\\d.]+)rem\\)`))!;
    const size = clampOf(name);
    expect(size(20)).toBeCloseTo(Number(m[1]), 2);
    expect(size(80)).toBeCloseTo(Number(m[2]), 2);
  });

  it.each([20, 50, 80])("grows strictly from sm to 3xl at a %srem viewport", (viewport) => {
    const sizes = SCALE.map(([, name]) => clampOf(name)(viewport));
    sizes.slice(1).forEach((size, i) => expect(size).toBeGreaterThan(sizes[i]));
  });

  it.each(SCALE)("defines .theme-headline-%s", (step, name) => {
    expect(classes).toContain(`.theme-headline-${step}`);
    if (step !== "sm" && step !== "lg") {
      expect(classes).toContain(`.theme-headline-${step} { font-size: var(--plt-${name}); }`);
    }
  });
});

describe("carousel grid-lg modifier", () => {
  const block = patterns.match(/@media \(min-width: 64rem\) \{\s*\.plt-carousel--grid-lg[\s\S]*?\n\}/)?.[0] ?? "";

  it("turns the track into a grid of --plt-carousel-columns from 64rem", () => {
    expect(block).toMatch(/\.plt-carousel--grid-lg \.plt-carousel__track \{[^}]*display: grid/);
    expect(block).toContain("var(--plt-carousel-columns, 3)");
  });

  it("hides the controls from 64rem", () => {
    expect(block).toMatch(/\.plt-carousel--grid-lg \.plt-carousel__nav \{ display: none; \}/);
  });
});
