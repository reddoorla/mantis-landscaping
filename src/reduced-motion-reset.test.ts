import { afterEach, describe, it, expect } from "vitest";
import { cascadeWinner } from "./test-utils/theme-colors";

afterEach(() => {
  document.body.innerHTML = "";
});

/** The longest time in a CSS time or list of them, in ms. */
const longestMs = (value: string) =>
  Math.max(
    ...value.split(",").map((part) => {
      const [, n, unit] = /^([\d.]+)(ms|s)?$/.exec(part.trim())!;
      return Number(n) * (unit === "s" ? 1000 : 1);
    }),
  );

describe("the reduced-motion reset", () => {
  // Zeroing durations but not delays leaves "nothing happens, then it pops" —
  // worse than the motion it replaced. A staggered reveal waits out its full
  // cascade and then snaps in.
  it.each(["div", "button"])("ends a %s's transition and animation at once, delays too", (tag) => {
    document.body.innerHTML = `<${tag} data-probe class="transition duration-700 delay-500 [animation-duration:2s] [animation-delay:1s]">x</${tag}>`;
    const el = document.querySelector<HTMLElement>("[data-probe]")!;
    const time = (kind: string, part: string, reducedMotion: boolean) =>
      longestMs(cascadeWinner(el, [`${kind}-${part}`], { reducedMotion })!.value);
    for (const kind of ["transition", "animation"])
      for (const part of ["duration", "delay"]) {
        expect(time(kind, part, false), `${kind}-${part} with motion`).toBeGreaterThan(100);
        expect(time(kind, part, true), `${kind}-${part} reduced`).toBeLessThan(20);
      }
    // The delay `animateIn` writes is inline, which outranks every class.
    el.style.transitionDelay = "400ms";
    expect(time("transition", "delay", true), "an inline delay, reduced").toBeLessThan(20);
  });
});
