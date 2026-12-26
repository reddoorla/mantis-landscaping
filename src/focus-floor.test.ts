import { afterEach, describe, it, expect } from "vitest";
import {
  cascadeWinner,
  colourOf,
  contrast,
  groundOf,
  readColour,
  themeColour,
} from "./test-utils/theme-colors";

// Focus styling in this template is opt-in per component, and everything else
// would fall back to the UA's 1px hairline, which is invisible on a dark nav or
// over a photo hero (WCAG 2.4.7). app.css gives every interactive element a
// floor. It is measured through the compiled stylesheet's cascade, so its width,
// offset and colours are free to change while it stays visible.

const focused = { focusVisible: true, forcedColors: false };

const ELEMENTS: [string, string][] = [
  ["a link", '<a data-probe href="/x">x</a>'],
  ["a button", "<button data-probe>x</button>"],
  ["a summary", "<details><summary data-probe>x</summary></details>"],
  ["a tab stop", '<div data-probe tabindex="0">x</div>'],
];

function probe(html: string, ground = "bg-white") {
  document.body.innerHTML = `<div class="${ground}">${html}</div>`;
  return document.querySelector("[data-probe]")!;
}

const outlineStyle = (el: Element) => cascadeWinner(el, ["outline", "outline-style"], focused);
const outlineWidth = (el: Element) => cascadeWinner(el, ["outline", "outline-width"], focused);

afterEach(() => {
  document.body.innerHTML = "";
});

describe("the keyboard-focus floor", () => {
  it.each(ELEMENTS)("gives %s a visible outline on :focus-visible", (_, html) => {
    const el = probe(html);
    expect(outlineStyle(el)?.value, "outline style").toMatch(/\b(solid|double|dashed|dotted)\b/);
    // At least 2px: the UA's own hairline is what the floor replaces.
    const width = Number(/([\d.]+)px/.exec(outlineWidth(el)!.value)?.[1]);
    expect(width, "outline width").toBeGreaterThanOrEqual(2);
  });

  it.each(["bg-white", "bg-light", "bg-dark", "bg-moss", "bg-gold-deep"])(
    "the outline clears 3:1 on %s",
    (ground) => {
      const el = probe(ELEMENTS[0][1], ground);
      const w = cascadeWinner(el, ["outline", "outline-color"], focused)!;
      const colour = readColour(/(var\(.*\)|#\w+)$/.exec(w.value)![1], el, focused);
      expect(contrast(colour, groundOf(el.parentElement!))).toBeGreaterThanOrEqual(3);
    },
  );

  it("sits under an authored focus style", () => {
    const el = probe(
      '<a data-probe href="/x" class="focus-visible:outline-4 focus-visible:outline-gold">x</a>',
    );
    expect(outlineWidth(el)!.value).toContain("4px");
    expect(colourOf(el, "outline-color", focused)).toEqual(themeColour("gold"));
  });
});
