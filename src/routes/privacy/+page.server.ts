import * as env from "$app/env/public";
import buildServices from "virtual:privacy-services";
import { loadSiteConfig } from "$lib/site-config";
import { withRuntime } from "$lib/privacy/services";
import { PRIVACY_POLICY_DRAFT } from "$lib/privacy/policy";
import type { PageServerLoad } from "./$types";

export const prerender = false;

export const load: PageServerLoad = () => {
  const values = loadSiteConfig().privacy ?? {};
  return {
    title: "Privacy Policy",
    // The site default (DEFAULT_DESCRIPTION) is empty, so a code route with no
    // description of its own ships none. tests/smoke/titles-meta.spec.ts.
    meta_description:
      "How Mantis Landscaping collects, uses and protects the information you share when you browse this site or send a message through it.",
    noindex: PRIVACY_POLICY_DRAFT,
    privacy: {
      legalName: values.legalName,
      contactEmail: values.contactEmail,
      effectiveDate: values.effectiveDate,
      draft: PRIVACY_POLICY_DRAFT,
      services: withRuntime(buildServices, { turnstileSiteKey: env.PUBLIC_TURNSTILE_SITE_KEY }),
    },
  };
};
