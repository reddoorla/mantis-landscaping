import { describe, it, expect, afterEach, vi } from "vitest";

vi.setConfig({ testTimeout: 60_000 });
import { render, cleanup } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { beforeNavigate, goto } from "$app/navigation";

vi.mock("$app/navigation", () => ({
  afterNavigate: vi.fn(),
  beforeNavigate: vi.fn(),
  goto: vi.fn(() => Promise.resolve()),
  refreshAll: vi.fn(() => Promise.resolve()),
}));
vi.mock("$app/state", () => ({
  page: { data: {}, url: new URL("https://example.com/"), params: {}, status: 200 },
}));

const page = createRawSnippet(() => ({ render: () => "<p>page</p>" }));

afterEach(() => {
  cleanup();
  vi.mocked(goto).mockClear();
  vi.mocked(beforeNavigate).mockClear();
});

function endPreview(path: string) {
  window.history.replaceState(null, "", path);
  window.dispatchEvent(new CustomEvent("prismicPreviewEnd", { cancelable: true }));
}

describe("ending a Prismic preview on SvelteKit 3", () => {
  it("navigates with kit 3's options: reset false, never noScroll or keepFocus", async () => {
    const { default: Layout } = await import("./+layout.svelte");
    render(Layout, { data: { isPreviewSession: true }, children: page });
    endPreview("/preview/about");

    expect(goto).toHaveBeenCalledTimes(1);
    const [url, opts] = vi.mocked(goto).mock.calls[0];
    expect(String(url)).toBe(`${window.location.origin}/about`);
    expect(opts).toMatchObject({ reset: false, refreshAll: true });
    expect(opts).not.toHaveProperty("noScroll");
    expect(opts).not.toHaveProperty("keepFocus");
  });

  it("strips a bare /preview to the home page", async () => {
    const { default: Layout } = await import("./+layout.svelte");
    render(Layout, { data: { isPreviewSession: true }, children: page });
    endPreview("/preview");

    expect(String(vi.mocked(goto).mock.calls[0][0])).toBe(`${window.location.origin}/`);
  });

  // PrismicPreview keeps an editor inside /preview by sending a link that leaves
  // it back there. The one navigation it must let go is its own, out of preview.
  it("lets the navigation that ends the preview leave /preview, and only that one", async () => {
    // On its own, so the callback fired is its own and not another of the
    // layout's.
    const { default: PrismicPreview } = await import("$lib/components/PrismicPreview.svelte");
    render(PrismicPreview, { repositoryName: "mantis-landscaping" });
    const [[beforeNavigation]] = vi.mocked(beforeNavigate).mock.calls;
    const leave = () => {
      const cancel = vi.fn();
      const navigation = {
        from: {
          params: { preview: "preview", uid: "about" },
          url: new URL("/preview/about", window.location.origin),
        },
        to: {
          params: { uid: "about" },
          url: new URL("/about", window.location.origin),
        },
        cancel,
      };
      beforeNavigation(navigation as never);
      return cancel;
    };

    // The control: an ordinary link is caught and sent back into the preview.
    expect(leave()).toHaveBeenCalledTimes(1);
    expect(String(vi.mocked(goto).mock.calls[0][0])).toBe(
      `${window.location.origin}/preview/about`,
    );

    endPreview("/preview/about");
    vi.mocked(goto).mockClear();
    expect(leave()).not.toHaveBeenCalled();
    expect(goto).not.toHaveBeenCalled();

    // Spent once: the next preview session keeps its editor in again.
    expect(leave()).toHaveBeenCalledTimes(1);
  });

  it("mounts nothing that listens when there is no preview session", async () => {
    const { default: Layout } = await import("./+layout.svelte");
    render(Layout, { data: { isPreviewSession: false }, children: page });
    endPreview("/about");

    expect(goto).not.toHaveBeenCalled();
  });
});
