import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { handle } from "../hooks.server";
import { PERMANENT_REDIRECTS, redirectFor } from "./redirects";

function netlifyRedirects() {
  const toml = readFileSync(resolve(process.cwd(), "netlify.toml"), "utf8");
  return toml
    .split("[[redirects]]")
    .slice(1)
    .map((block) => {
      const field = (key: string) =>
        new RegExp(`^\\s*${key}\\s*=\\s*"?([^"\\n]+?)"?\\s*$`, "m").exec(block)?.[1];
      return {
        from: field("from"),
        to: field("to"),
        status: field("status"),
        force: field("force"),
        rawStatus: new RegExp(`^\\s*status\\s*=\\s*(.+?)\\s*$`, "m").exec(block)?.[1],
        rawForce: new RegExp(`^\\s*force\\s*=\\s*(.+?)\\s*$`, "m").exec(block)?.[1],
      };
    });
}

const run = async (path: string, previewCookie?: string) => {
  const url = new URL(`https://mantislandscaping.com${path}`);
  const cookies = {
    get: (name: string) => (name === "io.prismic.preview" ? previewCookie : undefined),
  };
  let resolved = false;
  const response = await handle({
    event: { url, cookies, request: new Request(url) } as never,
    resolve: async () => {
      resolved = true;
      return new Response("page", { status: 200 });
    },
  });
  return { response, resolved };
};

describe("permanent redirects for the Blux paths folded into one page", () => {
  it.each(["/ediblegardens", "/projects/ediblegardens", "/ediblegardens/"])(
    "%s answers 301 to /projects/edible-gardens",
    async (path) => {
      const { response, resolved } = await run(path);
      expect(response.status).toBe(301);
      expect(response.headers.get("location")).toBe("/projects/edible-gardens");
      expect(resolved).toBe(false);
    },
  );

  it.each(["/contact", "/contact/"])("%s answers 301 to /contact-us", async (path) => {
    const { response, resolved } = await run(path);
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/contact-us");
    expect(resolved).toBe(false);
  });

  it("keeps the query string across the redirect", async () => {
    const { response } = await run("/ediblegardens?utm_source=instagram");
    expect(response.headers.get("location")).toBe("/projects/edible-gardens?utm_source=instagram");
  });

  it.each(["/projects/edible-gardens", "/projects/water-wise-gardens", "/", "/contact-us"])(
    "%s is served, not redirected",
    async (path) => {
      expect(redirectFor(path)).toBeNull();
      const { response, resolved } = await run(path);
      expect(resolved).toBe(true);
      expect(response.status).toBe(200);
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    },
  );

  it("netlify.toml forces the same 301s, so a prerendered file cannot shadow one", () => {
    const declared = netlifyRedirects();
    expect(declared.every((r) => r.status === "301" && r.force === "true")).toBe(true);
    expect(declared.map((r) => [r.rawStatus, r.rawForce])).toEqual(
      declared.map(() => ["301", "true"]),
    );
    expect(Object.fromEntries(declared.map((r) => [r.from, r.to]))).toEqual(PERMANENT_REDIRECTS);
  });

  // Only the /preview redirect depends on who asks (below).
  it("leaves these for a browser to store", async () => {
    for (const path of Object.keys(PERMANENT_REDIRECTS)) {
      const { response } = await run(path);
      expect(response.headers.get("cache-control"), path).toBeNull();
    }
  });

  it("still sets the security headers on a redirect", async () => {
    const { response } = await run("/ediblegardens");
    expect(response.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });
});

describe("the bare /preview, which would serve the home page a second time", () => {
  it.each([
    ["/preview", "/"],
    ["/preview/", "/"],
    ["/preview?utm_source=x", "/?utm_source=x"],
    ["/preview/?utm_source=x", "/?utm_source=x"],
    ["/preview?token=abc", "/?token=abc"],
    // SvelteKit routes on the decoded path, so these reach the home page too.
    ["/%70review", "/"],
    ["/previe%77/?utm_source=x", "/?utm_source=x"],
  ])("%s answers 301 to %s outside a preview session", async (path, to) => {
    const { response, resolved } = await run(path);
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(to);
    expect(resolved).toBe(false);
  });

  // A browser may keep a 301 that does not say otherwise. An editor who once
  // opened /preview with no session could then miss a preview of the home page.
  it("tells the browser not to store the redirect, and keeps the security headers", async () => {
    const { response } = await run("/preview");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });

  // What /api/preview sets, and the active shape enableAutoPreviews documents.
  it.each([
    "https://mantis-landscaping.prismic.io/previews/abc:123?websitePreviewId=xyz",
    JSON.stringify({
      _tracker: "abc",
      "mantis-landscaping.prismic.io": {
        preview: "https://mantis-landscaping.prismic.io/previews/abc:123?websitePreviewId=xyz",
      },
    }),
  ])("is served in a preview session (cookie %s)", async (cookie) => {
    for (const path of ["/preview", "/preview/", "/preview?utm_source=x"]) {
      const { response, resolved } = await run(path, cookie);
      expect(resolved, path).toBe(true);
      expect(response.status, path).toBe(200);
    }
  });

  it("redirects when the cookie holds no repository, the inactive shape", async () => {
    const { response } = await run("/preview", JSON.stringify({ _tracker: "abc" }));
    expect(response.status).toBe(301);
  });

  it.each([
    "/preview/projects",
    "/preview-gardens",
    "/previews",
    "/api/preview?token=abc",
    // Not the same path once decoded, and one that cannot be decoded at all.
    "/%2570review",
    "/%E0%A4%A",
  ])("%s is left alone", async (path) => {
    const { resolved } = await run(path);
    expect(resolved).toBe(true);
  });
});
