import type { Cookies } from "@sveltejs/kit";

export const PERMANENT_REDIRECTS: Readonly<Record<string, string>> = {
  "/ediblegardens": "/projects/edible-gardens",
  "/projects/ediblegardens": "/projects/edible-gardens",
  "/contact": "/contact-us",
};

/**
 * The path SvelteKit routes on. `event.url` keeps the request's own spelling,
 * so `/%70review` renders the home route while comparing unequal to `/preview`
 * (#135). Decoded as kit does it (`decode_pathname` in its utils/url.js: `%25`
 * is left alone); a malformed path, which matches no route, stays as it is.
 */
export function decodedPath(pathname: string): string {
  try {
    return pathname.split("%25").map(decodeURI).join("%25");
  } catch {
    return pathname;
  }
}

const withoutTrailingSlash = (pathname: string) =>
  pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

export function redirectFor(pathname: string): string | null {
  const path = withoutTrailingSlash(pathname);
  return Object.hasOwn(PERMANENT_REDIRECTS, path) ? PERMANENT_REDIRECTS[path] : null;
}

/**
 * The bare `/preview` matches the home route with nothing after the segment, so
 * outside a Prismic preview session it is a second copy of the home page. The
 * session is the cookie `/api/preview` sets; the test is `enableAutoPreviews`'s
 * own, so this serves `/preview` exactly when that would use the cookie. One
 * with no repository in it (the inactive shape it documents) is no session.
 */
export function isPreviewCopyOfHome(pathname: string, cookies: Pick<Cookies, "get">): boolean {
  return (
    withoutTrailingSlash(pathname) === "/preview" &&
    !/\.prismic\.io/.test(cookies.get("io.prismic.preview") ?? "")
  );
}
