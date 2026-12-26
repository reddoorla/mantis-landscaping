import { afterEach, describe, it, expect, vi } from "vitest";
import { animateIn } from "./lib/actions/animateIn";
import { computed } from "./test-utils/theme-colors";

// The scroll reveal's hidden state has to agree in two places:
//
//   1. app.css hides `[data-reveal]` under `prefers-reduced-motion:
//      no-preference`, so server-rendered markup is hidden at FIRST PAINT
//      rather than yanked to opacity 0 at hydration.
//   2. animateIn's inline write has to say the same as (1), or hydration is a
//      visible state change instead of the no-op it is meant to be.
//
// The third part, app.html's <noscript> escape, is checked in a browser with
// scripting off (tests/interaction/reveal-no-js.spec.ts).

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

function markup() {
  document.body.innerHTML = '<div data-reveal data-probe class="p-6">x</div>';
  return document.querySelector<HTMLElement>("[data-probe]")!;
}

describe("the scroll reveal's first-paint hidden state", () => {
  it("app.css hides [data-reveal] exactly as the action's default does", () => {
    const shipped = markup();
    const fromCss = ["opacity", "transform"].map((prop) =>
      computed(shipped, prop, { reducedMotion: false }),
    );
    expect(fromCss[0], "hidden at first paint").toBe("0");

    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }));
    const hydrated = document.createElement("div");
    animateIn(hydrated, false);
    expect([hydrated.style.opacity, hydrated.style.transform]).toEqual(fromCss);

    // Its curve is a theme variable, and one app.css does not set would drop the whole transition.
    for (const [, name] of hydrated.style.cssText.matchAll(/var\((--[\w-]+)/g)) {
      // A class that uses it, because Tailwind emits only the variables something uses.
      document.body.innerHTML = `<i class="ease-(${name})">x</i>`;
      expect(computed(document.querySelector("i")!, name), name).toBeTruthy();
    }
  });

  it("leaves it visible for a visitor who asks for reduced motion", () => {
    const el = markup();
    expect(computed(el, "opacity", { reducedMotion: true })).toBeUndefined();
    expect(computed(el, "transform", { reducedMotion: true })).toBeUndefined();
  });
});
