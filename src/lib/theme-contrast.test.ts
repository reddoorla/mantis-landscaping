import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { contrast, themeColour } from "../test-utils/theme-colors";

/**
 * The palette a site sets in `app.css` has to be legible where the TEMPLATE
 * already spends it, and nothing checked that.
 *
 * What went wrong, on roalson-interests 2026-09-17: the brand's secondary
 * colour is a light warm grey, it was assigned to `--color-secondary`, and that
 * token is a TEXT role in eight places the site never touched — the footer
 * copyright, `Field.svelte`'s description, the eyebrows on LeadText,
 * TextColumns and Testimonial, the testimonial role line, the contact intro and
 * a dev fixture. So one token assignment failed axe on every page that renders
 * a footer, at 1.97:1. It was caught by the a11y gate, which is late: the gate
 * needs a built site and a browser, it names one node rather than the class,
 * and on a fresh clone it is pointed at fixtures and would not have run on a
 * real page at all.
 *
 * The naming is what makes this a trap. `--color-secondary` asserts that the
 * token is text-capable, and a brand's "secondary colour" very often is not.
 *
 * So this is a unit test, and it fails in milliseconds with no browser. It
 * encodes the pairs the template's own markup composes; a site that changes the
 * palette runs it unchanged and learns immediately.
 */

const AA_NORMAL_TEXT = 4.5;

/** Tokens the template renders as text on a LIGHT ground. */
const LIGHT_GROUND_TEXT = ["secondary", "primary", "dark", "black", "gold-deep", "olive"] as const;
/** The light grounds those land on. */
const LIGHT_GROUNDS = ["background", "white", "light"] as const;

/** Tokens the template renders as text on a DARK ground. */
const DARK_GROUND_TEXT = ["white", "gold", "accent"] as const;
/** The dark grounds those land on. */
const DARK_GROUNDS = ["primary", "dark", "black", "moss"] as const;

/**
 * The starter kept `light` out of LIGHT_GROUNDS because no component put text
 * on it. Mantis does (Steps, CaseStudies and the contact band sit on
 * `bg-light`), so it is in the list above and this constant only records that
 * the starter's caveat was resolved by adding it, not by ignoring it.
 */
const KNOWN_UNCOMPOSED_GROUND = "light";

/**
 * Pairs this site composes that the token lists above cannot express: white
 * type on the darkened gold fill (OD 62a), and the brand gold as text only on
 * the dark bands. `#dfb726` under white text measured 1.91:1 on the Blux site.
 */
const COMPOSED_PAIRS = [
  { text: "white", ground: "gold-deep" },
  { text: "gold-deep", ground: "light" },
  { text: "gold", ground: "dark" },
  { text: "gold", ground: "moss" },
  { text: "accent", ground: "dark" },
  { text: "primary", ground: "gold" },
  { text: "primary", ground: "light" },
  { text: "olive", ground: "footer" },
] as const;

// cwd-relative, not `import.meta.url`: every suite here runs under jsdom (see
// vite.config.ts), where import.meta.url is not a file: URL and readFileSync
// throws "The URL must be of scheme file". Vitest's cwd is the repo root.
const REPO_ROOT = process.cwd();
const css = readFileSync(resolve(REPO_ROOT, "src/app.css"), "utf8");
/** The token names app.css sets. Their values are read by `themeColour`, from the
 *  stylesheet the build emits. */
const themeTokenNames = [...new Set([...css.matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]))];

/** Every .svelte file under src/. A plain walk rather than fs.globSync, which
 *  needs Node 22 while package.json#engines allows 20. */
function svelteFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) svelteFiles(full, acc);
    else if (entry.name.endsWith(".svelte")) acc.push(full);
  }
  return acc;
}

describe("theme contrast", () => {
  it.each(LIGHT_GROUND_TEXT.flatMap((text) => LIGHT_GROUNDS.map((ground) => ({ text, ground }))))(
    "text-$text on bg-$ground meets AA",
    ({ text, ground }) => {
      const ratio = contrast(text, ground);
      expect(
        ratio,
        `--color-${text} on --color-${ground} is ${ratio.toFixed(2)}:1, below AA ` +
          `(${AA_NORMAL_TEXT}:1). The template renders text-${text} on this ground, so ` +
          `this fails on every page that does. Either darken --color-${text}, or — if the ` +
          `brand colour must stay as it is — give it a fill-only token of its own and set ` +
          `--color-${text} to an AA-safe value. Do not silence this by changing the pair.`,
      ).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
    },
  );

  it.each(DARK_GROUND_TEXT.flatMap((text) => DARK_GROUNDS.map((ground) => ({ text, ground }))))(
    "text-$text on bg-$ground meets AA",
    ({ text, ground }) => {
      const ratio = contrast(text, ground);
      expect(
        ratio,
        `--color-${text} on --color-${ground} is ${ratio.toFixed(2)}:1, below AA.`,
      ).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
    },
  );

  /**
   * The none-hued Tailwind tokens app.css overrides with a 0 hue (#152) are
   * in this @theme block, so a `text-neutral-*` in src is classified here
   * like any other token, and this guard has to be able to measure it. These
   * are Tailwind's own sRGB values for the same greys.
   */
  it("measures the none-hued palette overrides, and refuses a none hue", () => {
    const overrides = themeTokenNames.filter((t) => /^(neutral-\d+|zinc-50|mauve-50)$/.test(t));
    expect(overrides.length).toBeGreaterThan(0);
    expect(overrides).toContain("neutral-900");
    const grey = (token: string) => {
      const { r, g, b, a } = themeColour(token);
      return [r, g, b].map(Math.round).concat(a);
    };
    for (const token of overrides) expect(() => themeColour(token), token).not.toThrow();
    expect(grey("neutral-50")).toEqual([250, 250, 250, 1]);
    expect(grey("neutral-600")).toEqual([82, 82, 82, 1]);
    expect(grey("neutral-900")).toEqual([23, 23, 23, 1]);
    expect(grey("neutral-950")).toEqual([10, 10, 10, 1]);
    expect(() => themeColour("oklch(20.5% 0 none)")).toThrow(/cannot read/);
  });

  /**
   * Completeness, so the lists above cannot quietly fall behind the markup.
   * A new `text-<token>` class is a new claim that the token is legible
   * somewhere; this fails until someone says which ground it lands on.
   */
  it("every text-<theme token> in src is classified by ground", () => {
    const files = svelteFiles(resolve(REPO_ROOT, "src"));
    const known = new Set<string>([...LIGHT_GROUND_TEXT, ...DARK_GROUND_TEXT]);
    const themeTokens = themeTokenNames.filter((t) => !["transparent", "current"].includes(t));
    const found = new Set<string>();
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/\btext-([a-z0-9-]+)\b/g)) {
        if (themeTokens.includes(m[1])) found.add(m[1]);
      }
    }
    const unclassified = [...found].filter((t) => !known.has(t));
    expect(
      unclassified,
      `These tokens are used as text but are not in LIGHT_GROUND_TEXT or ` +
        `DARK_GROUND_TEXT, so their contrast is unmeasured: ${unclassified.join(", ")}. ` +
        `Add each to the list matching the ground it renders on.`,
    ).toEqual([]);
    // Guard the guard: if this found nothing at all, the scan is broken.
    expect(found.size).toBeGreaterThan(0);
    expect(KNOWN_UNCOMPOSED_GROUND).toBe("light");
  });

  it.each(COMPOSED_PAIRS)("text-$text on bg-$ground meets AA", ({ text, ground }) => {
    const ratio = contrast(text, ground);
    expect(
      ratio,
      `--color-${text} on --color-${ground} is ${ratio.toFixed(2)}:1, below AA.`,
    ).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
  });

  /**
   * A class string that sets both a ground and a text colour is a pair the
   * markup composes directly, whatever the lists above say. Hover and focus
   * variants are skipped; they are states, not the resting pair. It only sees
   * pairs written in ONE string: a ground on a parent and a colour on a child,
   * or a class held in a variable, is invisible to it, which is what
   * COMPOSED_PAIRS above is for.
   */
  it("every bg-<token> text-<token> pair written in one class string meets AA", () => {
    const themeTokens = new Set(
      themeTokenNames.filter((t) => !["transparent", "current"].includes(t)),
    );
    const failures: string[] = [];
    let measured = 0;
    for (const file of svelteFiles(resolve(REPO_ROOT, "src"))) {
      const src = readFileSync(file, "utf8");
      const literals = [
        ...[...src.matchAll(/"([^"]*)"/g)].map((m) => m[1].replace(/\{[^}]*\}/g, " ")),
        ...[...src.matchAll(/'([^'\n]*)'/g)].map((m) => m[1]),
        ...[...src.matchAll(/`([^`]*)`/g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, " ")),
      ];
      for (const literal of literals) {
        const classes = literal.split(/\s+/).filter((c) => c && !c.includes(":"));
        const grounds = classes
          .map((c) => /^bg-([a-z0-9-]+)$/.exec(c)?.[1])
          .filter((t): t is string => !!t && themeTokens.has(t));
        const texts = classes
          .map((c) => /^text-([a-z0-9-]+)$/.exec(c)?.[1])
          .filter((t): t is string => !!t && themeTokens.has(t));
        for (const ground of grounds) {
          for (const text of texts) {
            measured++;
            const ratio = contrast(text, ground);
            if (ratio < AA_NORMAL_TEXT) {
              failures.push(
                `${file.replace(REPO_ROOT, "")}: text-${text} on bg-${ground} ${ratio.toFixed(2)}:1`,
              );
            }
          }
        }
      }
    }
    expect(failures).toEqual([]);
    expect(measured).toBeGreaterThan(5);
  });
});
