// The projects the site itself links to, read off /projects. A spec that wants
// every project page follows these links instead of naming a project: the pages
// come from Prismic, so an editor who unpublishes or renames one takes its link
// down with it, and a named route would turn every PR red (#23).
// /projects/edible-gardens is the one name the code itself holds
// (src/lib/redirects.ts), so tests may name it.
import { expect, type Page } from "@playwright/test";

export async function listedProjects(page: Page): Promise<string[]> {
  const response = await page.goto("/projects", { waitUntil: "domcontentloaded" });
  expect(response?.status(), "HTTP status for /projects").toBe(200);
  const hrefs = await page
    .locator('[data-slice-type="project_list"] a')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
  expect(hrefs.length, "projects linked from /projects").toBeGreaterThan(0);
  return [...new Set(hrefs)];
}
