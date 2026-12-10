import { test, expect } from "@playwright/test";
import { smokeRoutes } from "./routes";
import { HYDRATION_TEST_TIMEOUT_MS } from "./hydration";

// Every page a visitor (or a search engine) can land on has its own <title>
// and a meta description, and no two pages share a title. This is the rule
// reddoor-maintenance's nightly browser audit holds the live site to
// (`titleMetaOk` in src/audits/browser.ts): /privacy shipped with no
// description on 2026-12-09 because the site default is empty, and only the
// cockpit noticed. It reads the server-rendered head, which is what a crawler
// sees, so it needs no hydration wait.

test.describe.configure({ timeout: HYDRATION_TEST_TIMEOUT_MS });

const pages = smokeRoutes.filter((r) => (r.expectStatus ?? 200) === 200);

test(
  "every page has a title and a meta description, and no two pages share a title",
  { tag: "@smoke" },
  async ({ request }) => {
    const seen = new Map<string, string>();
    const problems: string[] = [];
    for (const route of pages) {
      const response = await request.get(route.path);
      expect(response.status(), `HTTP status for ${route.path}`).toBe(200);
      const html = await response.text();
      const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? "";
      const description =
        /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1]?.trim() ?? "";
      if (!title) problems.push(`${route.path}: empty title`);
      if (!description) problems.push(`${route.path}: missing meta description`);
      if (title) {
        const other = seen.get(title);
        if (other) problems.push(`duplicate title "${title}": ${other} + ${route.path}`);
        else seen.set(title, route.path);
      }
    }
    expect(pages.length, "pages checked").toBeGreaterThan(1);
    expect(problems).toEqual([]);
  },
);
