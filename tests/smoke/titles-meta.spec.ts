import { test, expect } from "@playwright/test";
import { smokeRoutes } from "./routes";
import { HYDRATION_TEST_TIMEOUT_MS } from "./hydration";
import packageJson from "../../package.json" with { type: "json" };

// Every page a visitor (or a search engine) can land on has its own <title>
// and a meta description, and no two pages share a title. This is the rule
// reddoor-maintenance's nightly browser audit holds the live site to
// (`titleMetaOk` in src/audits/browser.ts): /privacy shipped with no
// description on 2026-12-09 because the site default is empty, and only the
// cockpit noticed. It reads the head with scripting off, which is what a crawler
// sees, so it needs no hydration wait, and through the browser's own parser, so
// attribute order and entities read as they do to that audit.

test.use({ javaScriptEnabled: false });

test.describe.configure({ timeout: HYDRATION_TEST_TIMEOUT_MS });

const pages = smokeRoutes.filter((r) => (r.expectStatus ?? 200) === 200);

test(
  "every page has a title and a meta description, and no two pages share a title",
  { tag: "@smoke" },
  async ({ page }) => {
    const seen = new Map<string, string>();
    const problems: string[] = [];
    for (const route of pages) {
      const response = await page.goto(route.path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `HTTP status for ${route.path}`).toBe(200);
      const title = (await page.title()).trim();
      const metas = page.locator('head meta[name="description" i]');
      const description = (await metas.count())
        ? ((await metas.first().getAttribute("content")) ?? "").trim()
        : "";
      if (!title) problems.push(`${route.path}: empty title`);
      if (!description) problems.push(`${route.path}: missing meta description`);
      if (title) {
        const other = seen.get(title);
        if (other) problems.push(`duplicate title "${title}": ${other} + ${route.path}`);
        else seen.set(title, route.path);
      }
    }
    // Guard the guard: a manifest that lost its pages would check nothing. The
    // axe gate's list is kept apart from it, so losing one shows here.
    expect(
      pages.map((route) => route.path),
      "every page the axe gate scans is checked here",
    ).toEqual(expect.arrayContaining(packageJson.reddoor.a11yRoutes));
    expect(problems).toEqual([]);
  },
);
