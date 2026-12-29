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

const STYLE = /(?<!\S)(solid|double|dashed|dotted)(?!\S)/;
const LENGTH = /(?<!\S)([\d.]+)(px|rem)(?!\S)/;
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
    expect(outlineStyle(el)?.value, "outline style").toMatch(STYLE);
    // At least 2px: the UA's own hairline is what the floor replaces.
    const value = outlineWidth(el)!.value;
    const [, n, unit] = LENGTH.exec(value) ?? [];
    expect(n, `a width in px or rem in "${value}"`).toBeDefined();
    const width = Number(n) * (unit === "rem" ? 16 : 1);
    expect(width, "outline width").toBeGreaterThanOrEqual(2);
  });

  it.each(["bg-white", "bg-light", "bg-dark", "bg-moss", "bg-gold-deep"])(
    "the outline clears 3:1 on %s",
    (ground) => {
      for (const [name, html] of ELEMENTS) {
        const el = probe(html, ground);
        const { value } = cascadeWinner(el, ["outline", "outline-color"], focused)!;
        // The shorthand without its style and width is its colour, however it is written.
        const ink = value.replace(STYLE, "").replace(LENGTH, "").trim() || "currentcolor";
        const ratio = contrast(readColour(ink, el, focused), groundOf(el.parentElement!));
        expect(ratio, name).toBeGreaterThanOrEqual(3);
      }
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
