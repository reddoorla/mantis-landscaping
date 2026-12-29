import { test, expect } from "@playwright/test";

for (const path of ["/ediblegardens", "/projects/ediblegardens"]) {
  test(
    `${path} answers 301 to the kept edible-gardens page`,
    { tag: "@smoke" },
    async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(301);
      expect(response.headers()["location"]).toBe("/projects/edible-gardens");
    },
  );
}

test(
  "/contact answers 301 to /contact-us, keeping the query string",
  { tag: "@smoke" },
  async ({ request }) => {
    const response = await request.get("/contact?utm_source=x", { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()["location"]).toBe("/contact-us?utm_source=x");
  },
);

test(
  "/preview, however it is spelled or asked for, answers an unstored 301 to / outside a preview session",
  { tag: "@smoke" },
  async ({ request }) => {
    for (const [method, path] of [
      ["GET", "/preview"],
      ["HEAD", "/preview"],
      ["GET", "/%70review"],
    ]) {
      const response = await request.fetch(path, { method, maxRedirects: 0 });
      expect(response.status(), `${method} ${path}`).toBe(301);
      expect(response.headers()["location"], `${method} ${path}`).toBe("/");
      expect(response.headers()["cache-control"], `${method} ${path}`).toBe("no-store");
    }
  },
);

test(
  "a preview of the contact page shows its form, as the live page does",
  { tag: "@smoke" },
  async ({ request }) => {
    for (const path of ["/contact-us", "/preview/contact-us"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(await response.text(), path).toMatch(/<form[^>]*aria-label="Send us a message"/);
    }
  },
);

for (const path of ["/preview/", "/preview?utm_source=x", "/preview/?utm_source=x"]) {
  test(`${path} ends on the home page's own address`, { tag: "@smoke" }, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(new URL(response.url()).pathname).toBe("/");
  });
}
