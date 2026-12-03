import { describe, it, expect } from "vitest";
import { loadSiteConfig, footerColumns, type SiteConfig } from "./site-config";
import { PRIVACY_PATH } from "$lib/privacy/policy";

describe("loadSiteConfig", () => {
  it("returns a well-formed config from the checked-in stub", () => {
    const config = loadSiteConfig();
    // The starter ships an empty stub; the shape must always be safe to spread
    // into <Nav items> / <Footer socials> without guards at the call site.
    expect(Array.isArray(config.nav.items)).toBe(true);
    expect(Array.isArray(config.footer.socials)).toBe(true);
  });
});

describe("footerColumns", () => {
  const chromeCols = [{ items: [{ text: "Call us: (555) 123-4567", href: "tel:5551234567" }] }];
  const configWithColumns: SiteConfig = {
    nav: { items: [] },
    footer: { socials: [], columns: chromeCols },
  };

  it("prefers the per-route page-data columns when a route supplies them", () => {
    const pageCols = [{ items: [{ text: "from page data" }] }];
    expect(footerColumns(pageCols, configWithColumns)).toBe(pageCols);
  });

  it("falls back to the site-config chrome columns when page data has none", () => {
    // The regression this guards: a site whose footer is configured in
    // site-config.json, not page data — a layout reading only
    // page.data.footerColumns would drop it.
    expect(footerColumns(undefined, configWithColumns)).toBe(chromeCols);
  });

  it("returns undefined when neither supplies columns (fresh site → Footer placeholder)", () => {
    const bare = { ...loadSiteConfig(), footer: { socials: [] } };
    expect(footerColumns(undefined, bare)).toBeUndefined();
  });

  it("gives this site's footer its columns from site-config", () => {
    expect(footerColumns(undefined, loadSiteConfig())?.length).toBeGreaterThan(0);
  });

  // GA4's terms need a posted policy linked from the site; launch-check reads
  // the home page for a link to the site's own /privacy.
  it("links the footer to the site's own privacy page", () => {
    const hrefs = (footerColumns(undefined, loadSiteConfig()) ?? [])
      .flatMap((column) => column.items)
      .map((item) => item.href);
    expect(hrefs).toContain(PRIVACY_PATH);
  });

  it("names the policy's owner and effective date", () => {
    const privacy = loadSiteConfig().privacy;
    expect(privacy?.legalName).toBeTruthy();
    expect(privacy?.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
