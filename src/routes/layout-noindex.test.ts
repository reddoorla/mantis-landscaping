import { describe, it, expect, afterEach, vi } from "vitest";

vi.setConfig({ testTimeout: 60_000 });
import { render, cleanup } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";

vi.mock("$app/navigation", () => ({
  afterNavigate: vi.fn(),
  beforeNavigate: vi.fn(),
  goto: vi.fn(() => Promise.resolve()),
  refreshAll: vi.fn(() => Promise.resolve()),
}));
const state = vi.hoisted(() => ({
  page: {
    data: {} as Record<string, unknown>,
    url: new URL("https://mantislandscaping.com/"),
    params: {},
    status: 200,
  },
}));
vi.mock("$app/state", () => state);

const child = createRawSnippet(() => ({ render: () => "<p>page</p>" }));

afterEach(() => cleanup());

async function robotsAt(path: string, data: Record<string, unknown>) {
  state.page.url = new URL(`https://mantislandscaping.com${path}`);
  state.page.data = data;
  const { default: Layout } = await import("./+layout.svelte");
  render(Layout, { data: { isPreviewSession: false, ...data }, children: child });
  return document.head.querySelector('meta[name="robots"]')?.getAttribute("content") ?? null;
}

// What a crawler reads in <head>, not what a load returns: the DRAFT privacy
// policy's load said `noindex: true` while the layout ignored it (#94, review 1).
describe("the robots meta a page's load asks for", () => {
  it("is noindex on a page whose load returns noindex: true", async () => {
    expect(await robotsAt("/privacy", { title: "Privacy Policy", noindex: true })).toBe("noindex");
  });

  it("is noindex on /preview, which serves the home page a second time", async () => {
    expect(await robotsAt("/preview", { title: "Home" })).toBe("noindex");
  });

  it("is absent on an ordinary page", async () => {
    expect(await robotsAt("/projects", { title: "Projects" })).toBeNull();
  });
});
