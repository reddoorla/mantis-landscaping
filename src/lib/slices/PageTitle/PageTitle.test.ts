import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, within } from "@testing-library/svelte";
import { describe, it, expect } from "vitest";
import type { Content } from "@prismicio/client";
import PageTitle from "./index.svelte";
import { contrast, groundOf, textColour, viewportWidths } from "../../../test-utils/theme-colors";

const slice = (primary: Record<string, unknown>) =>
  ({
    slice_type: "page_title",
    variation: "default",
    primary: {
      heading: [{ type: "heading1", text: "Projects", spans: [] }],
      heading_style: "eyebrow",
      body: [],
      background: "white",
      ...primary,
    },
    items: [],
  }) as unknown as Content.PageTitleSlice;

describe("PageTitle slice", () => {
  it("renders the heading as the page's only h1", () => {
    const { container } = render(PageTitle, { props: { slice: slice({}) } });
    const view = within(container);
    expect(view.getByRole("heading", { level: 1 }).textContent).toBe("Projects");
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("h2, h3, h4, h5, h6")).toHaveLength(0);
  });

  it("renders a display title with its statement", () => {
    const { container } = render(PageTitle, {
      props: {
        slice: slice({
          heading: [{ type: "heading1", text: "Contact Us", spans: [] }],
          heading_style: "display",
          body: [{ type: "paragraph", text: "Let's talk.", spans: [] }],
          background: "gold-deep",
        }),
      },
    });
    expect(container.querySelector(".statement")?.textContent).toContain("Let's talk.");
  });

  it("renders nothing without a heading", () => {
    const { container } = render(PageTitle, { props: { slice: slice({ heading: [] }) } });
    expect(container.querySelector("section")).toBeNull();
  });

  it("the model offers h1 only", () => {
    const model = JSON.parse(
      readFileSync(resolve(process.cwd(), "src/lib/slices/PageTitle/model.json"), "utf8"),
    );
    for (const variation of model.variations)
      expect(variation.primary.heading.config.single).toBe("heading1");
  });
});

describe("PageTitle contrast", () => {
  it.each(
    ["white", "light", "gold-deep", "dark"].flatMap((background) =>
      ["eyebrow", "display"].map((style) => [background, style]),
    ),
  )("the heading meets 4.5:1 on a %s ground as %s", (background, style) => {
    const { container } = render(PageTitle, {
      props: { slice: slice({ background, heading_style: style }) },
    });
    const h1 = container.querySelector("h1")!;
    for (const width of viewportWidths()) {
      const state = { width };
      expect(
        contrast(textColour(h1, state), groundOf(h1, { state })),
        `heading at ${width}px`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
