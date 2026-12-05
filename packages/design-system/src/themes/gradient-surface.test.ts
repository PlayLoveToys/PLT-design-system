// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../themes/playlovetoys.css', import.meta.url), 'utf8');

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe('playlovetoys gradient surface', () => {
  it('keeps white text at AA on every gradient stop', () => {
    const gradient = css.match(/--plt-gradient-surface:\s*([^;]+);/)?.[1] ?? '';
    const stops = gradient.match(/#[0-9a-f]{6}/g) ?? [];
    expect(stops).toHaveLength(3);
    for (const stop of stops) {
      expect(1.05 / (luminance(stop) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
