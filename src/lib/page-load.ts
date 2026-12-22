import { error } from "@sveltejs/kit";
import { NotFoundError, RepositoryNotFoundError } from "@prismicio/client";

import type { PageDocument, ProjectDocument } from "../prismicio-types";
import { pageMeta, projectMeta } from "$lib/page-meta";
import type { SliceContext } from "$lib/slice-context";

/** The minimal client surface the loader needs — method syntax keeps the real
 *  `createClient()` return type assignable, and lets tests pass a stub. */
export type PageClient = {
  getByUID(type: "page", uid: string): Promise<PageDocument>;
  getAllByType(
    type: "project",
    params?: {
      orderings?: { field: string; direction?: "asc" | "desc" }[];
      fetch?: string[];
    },
  ): Promise<ProjectDocument[]>;
};

export type ProjectClient = {
  getByUID(type: "project", uid: string): Promise<ProjectDocument>;
};

export const PROJECT_ORDER = [
  { field: "my.project.order", direction: "asc" as const },
  { field: "document.first_publication_date", direction: "asc" as const },
];

/** The fields ProjectList renders: a title, a kicker and one image. Without
 *  this the query returns whole project documents, case study included, and
 *  the page serializes all of it into its inline data (32.5 KB of the home
 *  page's 136 KB on 2026-12-22, F03-80). A field ProjectList starts to read
 *  must be added here and to `ProjectCard` in slice-context.ts, or it arrives
 *  undefined; ProjectList.test.ts renders the slice both ways to catch that. */
export const PROJECT_CARD_FIELDS = [
  "project.title",
  "project.kicker",
  "project.card_image",
  "project.hero_image",
];

function isMiss(err: unknown) {
  return err instanceof NotFoundError && !(err instanceof RepositoryNotFoundError);
}

/** Load one `page` document and the layout's head payload for it.
 *
 *  Only a genuine miss (Prismic's NotFoundError: no document with that uid)
 *  becomes a 404. Everything else — an outage, a bad access token, a wrong
 *  repository name, a malformed response — is rethrown so it surfaces as a
 *  5xx at runtime and fails a prerender loudly instead of baking a false
 *  "Page not found" into the build.
 *
 *  A uid holding a backslash or a control character is a 404 before any
 *  query: no Prismic uid can hold one, and @prismicio/client does not escape
 *  `\` when it builds the query, so `/foo%5C` (uid `foo\`) would otherwise
 *  throw a ParsingError and answer 500. (Ported from
 *  reddoorla/reddoor-starter#262, 2026-12-16.)
 *
 *  (The route loaders answer 404 themselves on the placeholder repo before
 *  calling this, so an unconfigured clone still builds.) */
export async function loadPage(client: PageClient, uid: string) {
  if (/[\\\p{Cc}]/u.test(uid)) error(404, "Page not found");
  let page: PageDocument;
  try {
    page = await client.getByUID("page", uid);
  } catch (err) {
    if (isMiss(err)) error(404, "Page not found");
    throw err;
  }
  const listsProjects = page.data.slices.some((slice) => slice.slice_type === "project_list");
  const context: SliceContext = listsProjects
    ? {
        projects: await client.getAllByType("project", {
          orderings: PROJECT_ORDER,
          fetch: PROJECT_CARD_FIELDS,
        }),
      }
    : {};
  return { page, context, ...pageMeta(page) };
}

/** One project, with loadPage's error contract: only a miss is a 404, and a
 *  uid holding a backslash or a control character is a 404 before any query
 *  (`/projects/foo%5C` answered 500 before, P1-145). */
export async function loadProject(client: ProjectClient, uid: string) {
  if (/[\\\p{Cc}]/u.test(uid)) error(404, "Page not found");
  let project: ProjectDocument;
  try {
    project = await client.getByUID("project", uid);
  } catch (err) {
    if (isMiss(err)) error(404, "Page not found");
    throw err;
  }
  const context: SliceContext = { project };
  return { project, context, ...projectMeta(project) };
}
