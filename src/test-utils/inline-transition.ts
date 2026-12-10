/**
 * Reading the inline `transition` that `animateIn` writes, in a way that holds
 * on jsdom 31 as well as 30.
 *
 * `animateIn` writes a `transition` shorthand that names a custom property
 * (`var(--transition-fast-slow)`), and in viewport mode it then writes the
 * `transition-delay` longhand. A shorthand written with `var()` leaves its
 * longhands pending substitution; once one of them is overwritten the
 * shorthand cannot be serialised, so `style.transition` reads "" and the other
 * longhands read "". Chromium does exactly this (measured 2026-12-10, along
 * with `translateY(0)` reading back as `translateY(0px)`), while its computed
 * style still holds the 2.4s duration, the curve and the delay: the reveal is
 * unaffected, only the read-back. jsdom 30 kept the shorthand text; jsdom 31
 * matches the browser.
 *
 * So a test asks two separate questions:
 * - the last value the action handed to the `style.transition` setter
 *   (`written`). jsdom 30's `el.style.transition` read gave nearly the same
 *   answer, since it kept the shorthand text after a longhand write; neither
 *   sees a later longhand write (`transition-duration`), nor a write made
 *   through `setProperty` or `cssText`;
 * - whether any inline transition declaration is still in place
 *   (`hasInlineTransition`), which is what a release clears.
 */

function transitionAccessor(): [object, PropertyDescriptor] {
  for (
    let owner: object | null = document.createElement("div").style;
    owner;
    owner = Object.getPrototypeOf(owner)
  ) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, "transition");
    if (descriptor?.set) return [owner, descriptor];
  }
  throw new Error("no `transition` setter on CSSStyleDeclaration");
}

/** Records, per element, the last value assigned to `style.transition` (through the
 *  property setter only) until `restore()`. */
export function recordTransitionWrites() {
  const [owner, descriptor] = transitionAccessor();
  const last = new WeakMap<object, string>();
  Object.defineProperty(owner, "transition", {
    ...descriptor,
    set(this: object, value: string) {
      last.set(this, value);
      descriptor.set!.call(this, value);
    },
  });
  return {
    /** The last value written to `el.style.transition`, or "" if none was. */
    written: (el: HTMLElement) => last.get(el.style) ?? "",
    restore: () => Object.defineProperty(owner, "transition", descriptor),
  };
}

/** True while any `transition` or `transition-*` declaration sits in the element's inline style. */
export function hasInlineTransition(el: HTMLElement) {
  return /(^|;)\s*transition(-[a-z-]+)?\s*:/.test(el.style.cssText);
}
