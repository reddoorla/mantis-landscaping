import { test, expect, type Page } from "@playwright/test";
import { measure } from "@reddoorla/maintenance/smoke";
import { hydrated, HYDRATION_TEST_TIMEOUT_MS } from "./hydration";
import { listedProjects } from "./projects";
import { smokeRoutes } from "./routes";
import { stubTurnstile } from "./turnstile";

// No page may be wider than the screen, and no text a visitor can see
// may run past the right edge. Ported from composition-hospitality
// tests/smoke/mobile-overflow.spec.ts (reddoorla/composition-hospitality#47, as
// of 2d70e53), which came from williamson-construction-co
// (reddoorla/williamson-construction-co#46) by way of beachfront-dentistry
// (reddoorla/beachfront-dentistry#120), for P1-90
// (reddoorla/reddoor-maintenance#1876). The P1-90 census found `/contact-us`
// 613px wide at 320 on the Blux production site (its form embed); the rebuild
// had no overflow on 2026-11-03, so the spec is here to keep it that way.
//
// A plain desktop context at the device width, because Chromium's mobile
// emulation zooms the page out to fit and hides the overflow. Only text that
// straddles the edge counts: text wholly past it is a closed menu or a carousel
// slide parked off-screen, not a cut. Text the browser does not paint (hidden,
// or opacity 0), text inside an inert subtree (a carousel's peeking slide), and
// a line the ancestors that clip it leave nothing of (the sr-only pattern, a
// slider's parked slides) are skipped. A box the visitor can scroll (overflow
// auto or scroll) hides nothing they can scroll to.

// The pages are the smoke manifest's (./routes.ts), its 404s included: the error
// page is a page a visitor sees. The projects /projects links to are followed
// from there (./projects.ts), so a new one is measured without being named.
//
// /contact-us draws its Turnstile widgets here (playwright.config.ts sets a site
// key, ./turnstile.ts stands in for Cloudflare's script). A widget sits in a
// closed shadow root and body's overflow-x hides it from the page's own scroll
// width. measure() reads closed shadow roots in Chromium from
// @reddoorla/maintenance 0.127.0, but only their text, so the widget's box still
// has a test of its own below.
// The fleet's six widths, plus each width where a layout on these pages changes
// columns:
// - 601, where the footer turns to two columns (`min-[601px]:grid-cols-2`);
// - 640, where ServiceCards turns to two (`sm:grid-cols-2`) and the footer's
//   bottom row to a row (`sm:flex-row`);
// - 649 and 949, where the home page's two FeatureTrios (IconRow) turn from a
//   carousel to a grid. Those switch on container queries, not breakpoints
//   (`[@container(width<=600px)]`, `(width<=900px)`), on a content box of
//   min(width, 1152) - 48, so the "600" trio's two-column grid shows only from
//   649 to 767 and the "900" trio's grid only from 949. That assumes no
//   scrollbar, true headless; a headed run's scrollbar narrows the box.
// 768 (SplitHero, IconRow, Steps, CaseStudies, the Slider) and 1024
// (ServiceCards in one row, the desktop nav) are already in.
const WIDTHS = [320, 390, 601, 640, 649, 768, 820, 949, 1024, 1280];

async function gotoLoaded(page: Page, path: string, expectStatus = 200) {
  // Reduced motion, so scroll reveals do not hold below-the-fold text at
  // opacity 0 at load (the visibility check would skip it, and a cut there
  // would pass). The shared base config already sets
  // `contextOptions.reducedMotion`; this call is a redundant safeguard.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await stubTurnstile(page);
  const res = await page.goto(path, { waitUntil: "load" });
  // An unpublished page would otherwise measure the error page and pass.
  expect(res?.status(), `HTTP status for ${path}`).toBe(expectStatus);
  // Measure the hydrated page, which is what a visitor sees (./hydration.ts).
  await hydrated(page);
  // Fonts after hydration, so a face that hydrated text needs is loaded too.
  await page.evaluate(() => document.fonts.ready);
}

async function expectNoOverflow(page: Page, path: string, expectStatus?: number) {
  await gotoLoaded(page, path, expectStatus);
  const { scrollWidth, clientWidth, cut } = await measure(page);
  expect(scrollWidth, `${path} is wider than ${clientWidth}px`).toBeLessThanOrEqual(clientWidth);
  expect(cut, `${path}: text cut off at the ${clientWidth}px edge`).toEqual([]);
}

test.describe.configure({ timeout: HYDRATION_TEST_TIMEOUT_MS });

for (const width of WIDTHS) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const { path, expectStatus } of smokeRoutes) {
      test(`${path} has no horizontal overflow`, { tag: "@smoke" }, async ({ page }) => {
        await expectNoOverflow(page, path, expectStatus);
      });
    }

    test(
      "no project linked from /projects has horizontal overflow",
      { tag: "@smoke" },
      async ({ page }) => {
        const named = new Set(smokeRoutes.map((route) => route.path));
        for (const path of await listedProjects(page))
          if (!named.has(path)) await expectNoOverflow(page, path);
      },
    );

    test(
      "each Turnstile widget on /contact-us fits its column",
      { tag: "@smoke" },
      async ({ page }) => {
        await gotoLoaded(page, "/contact-us");
        const mounts = page.locator(".cf-turnstile");
        // The signup's widget waits for its form to be used, and the room kept
        // for it is the room it takes: the button below must not jump. A few px
        // are allowed, because the widget sits on a text line and its height
        // follows the form's type size.
        const height = () => mounts.last().evaluate((el) => el.getBoundingClientRect().height);
        const reserved = await height();
        await page.locator("#newsletter input[name=email]").focus();
        await expect(mounts).toHaveCount(2);
        for (const mount of await mounts.all()) {
          await expect(mount.locator("> *"), "the widget is drawn").toHaveCount(1);
          const { content, column } = await mount.evaluate((el) => ({
            // Reaches past the mount's box when what is drawn in it does, a
            // closed shadow root's content included.
            content: el.scrollWidth,
            column: el.clientWidth,
          }));
          expect(content, "the widget is wider than its column").toBeLessThanOrEqual(column);
        }
        expect(
          Math.abs((await height()) - reserved),
          "drawing the widget moved the page",
        ).toBeLessThan(5);
      },
    );
  });
}

// The size is picked when the widget is drawn, so a phone turned upright after
// that has to be drawn again.
test(
  "a Turnstile widget drawn on a wide screen still fits once the screen is narrow",
  { tag: "@smoke" },
  async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 320 });
    await gotoLoaded(page, "/contact-us");
    const mount = page.locator(".cf-turnstile").first();
    await expect(mount.locator("> *")).toHaveCount(1);
    await page.setViewportSize({ width: 320, height: 568 });
    await expect
      .poll(() =>
        mount.evaluate((el) => el.childElementCount === 1 && el.scrollWidth <= el.clientWidth),
      )
      .toBe(true);
  },
);
