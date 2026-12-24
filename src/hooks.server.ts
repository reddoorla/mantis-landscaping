import type { Handle } from "@sveltejs/kit/hooks";
import { building } from "$app/env";
import { isPreviewCopyOfHome, redirectFor } from "$lib/redirects";
import { actionHref } from "$lib/action-url";
import { CONTACT_UID } from "$lib/routes";

const CONTACT_PATH = `/${CONTACT_UID}`;

function unnamedContactPost(url: URL, method: string): boolean {
  return (
    method === "POST" &&
    url.pathname === CONTACT_PATH &&
    ![...url.searchParams.keys()].some((key) => key.startsWith("/"))
  );
}

export const handle: Handle = async ({ event, resolve }) => {
  const target = redirectFor(event.url.pathname);
  const query = building ? "" : event.url.search;
  const response = target
    ? new Response(null, { status: 301, headers: { location: `${target}${query}` } })
    : isPreviewCopyOfHome(event.url.pathname, event.cookies)
      ? // no-store: a browser may keep a 301 that does not say otherwise, and
        // an editor's would then send later home-page previews to the live one.
        new Response(null, {
          status: 301,
          headers: { location: `/${query}`, "cache-control": "no-store" },
        })
      : unnamedContactPost(event.url, event.request.method)
        ? new Response(null, {
            status: 307,
            headers: { location: `${CONTACT_PATH}${actionHref(event.url.search, "contact")}` },
          })
        : await resolve(event);

  // netlify.toml's [[headers]] reach only static files, so a response a
  // function renders carries these two from here, at netlify.toml's values.
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  return response;
};
