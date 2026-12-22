import type { ProjectDocument } from "../prismicio-types";

/** A project as the list page gets it: loadPage fetches only these fields
 *  (PROJECT_CARD_FIELDS in page-load.ts), so reading any other is a type error
 *  here instead of an undefined on the site. */
export type ProjectCard = Omit<ProjectDocument, "data"> & {
  data: Pick<ProjectDocument["data"], "title" | "kicker" | "card_image" | "hero_image">;
};

export type SliceContext = {
  project?: ProjectDocument;
  projects?: ProjectCard[];
};
