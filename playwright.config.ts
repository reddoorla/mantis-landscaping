// The gate's dev server inherits this, so /contact-us draws the Turnstile mount
// as production does (with no key the component renders nothing). It is
// Cloudflare's published always-passes test key, not a secret, and the specs
// that open the page replace Cloudflare's script (tests/smoke/turnstile.ts).
process.env.PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";

export { default } from "@reddoorla/maintenance/configs/playwright-a11y";
