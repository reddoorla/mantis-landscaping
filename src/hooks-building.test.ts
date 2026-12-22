import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("$app/env", () => ({ building: true, browser: false, dev: false }));

const { handle } = await import("./hooks.server");

describe("redirects while prerendering", () => {
  it("a prerendered redirect carries no query string", async () => {
    const response = await handle({
      event: { url: new URL("https://mantislandscaping.com/ediblegardens?utm_source=x") } as never,
      resolve: async () => new Response("page"),
    });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/projects/edible-gardens");
  });
});

describe("headers on function-rendered responses", () => {
  // netlify.toml's [[headers]] reach only static files, so a page a function
  // renders (the contact page, a 404) gets these from the hook or not at all.
  // Only the block that applies to every path: a later per-path block may
  // set its own value for one of these.
  const everyPath =
    /\[\[headers\]\]\s+for = "\/\*"\s+\[headers\.values\]([^[]*)/.exec(
      readFileSync("netlify.toml", "utf8"),
    )?.[1] ?? "";
  const staticValue = (name: string) =>
    new RegExp(`^\\s*${name} = "(.+)"$`, "m").exec(everyPath)?.[1] ??
    `${name} is not in netlify.toml's "/*" block`;

  it.each(["Strict-Transport-Security", "Cross-Origin-Opener-Policy"])(
    "%s matches what static responses carry",
    async (name) => {
      const response = await handle({
        event: {
          url: new URL("https://mantislandscaping.com/contact-us"),
          request: { method: "GET" },
        } as never,
        resolve: async () => new Response("page"),
      });
      expect(response.headers.get(name)).toBe(staticValue(name));
    },
  );
});
