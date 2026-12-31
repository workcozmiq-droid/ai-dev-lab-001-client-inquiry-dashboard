import { expect, test } from "bun:test";

const css = await Bun.file(new URL("../../app/globals.css", import.meta.url)).text();

function token(name: string): string[] {
  const m = css.match(new RegExp(`--${name}: light-dark\\((#\\w{6}), (#\\w{6})\\)`));
  if (!m) throw new Error(`missing token ${name}`);
  return [m[1], m[2]];
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 1.4.11: control boundaries need 3:1 against adjacent backgrounds.
test.each(["surface", "surface-muted", "canvas"])("control border contrast on %s", (bg) => {
  const border = token("line-strong");
  token(bg).forEach((colour, mode) => {
    const [hi, lo] = [luminance(colour), luminance(border[mode])].sort((a, b) => b - a);
    expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(3);
  });
});
