// Cloudflare's Turnstile script, replaced in the page. playwright.config.ts sets
// a site key, so the contact page draws the widget's mount in the gate as it
// does in production, and a spec that opens the page calls this first: the gate
// then depends on no third party.
//
// The stand-in draws what `turnstile.render` draws: a child holding a CLOSED
// shadow root (page script cannot see in) with one inline box of the size
// Cloudflare documents: 300x65 for "normal", which is also the default, at least
// 300 wide for "flexible", 150x140 for "compact". With Cloudflare's own script
// and test key on 2026-12-26 the mount measured 73.6px tall drawn normal and
// 148.6px compact: the box plus the text line it sits on, which is why it is
// inline here.
import type { Page } from "@playwright/test";

const API = `
  window.turnstile = {
    render(el, { size = "normal" }) {
      const host = document.createElement("div");
      const box = document.createElement("div");
      box.style.cssText = {
        normal: "width: 300px; height: 65px",
        flexible: "width: 100%; min-width: 300px; height: 65px",
        compact: "width: 150px; height: 140px",
      }[size];
      box.style.display = "inline-block";
      host.attachShadow({ mode: "closed" }).append(box);
      el.append(host);
      host.id = "stub-" + Math.random().toString(36).slice(2);
      return host.id;
    },
    remove(id) {
      document.getElementById(id)?.remove();
    },
    reset() {},
  };
`;

export async function stubTurnstile(page: Page) {
  await page.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({ contentType: "text/javascript", body: API }),
  );
}
