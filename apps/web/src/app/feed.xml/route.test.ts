/** @jest-environment node */
import { GET } from "./route";
import { getContentfulPosts } from "@/lib/services/contentful";

jest.mock("@/lib/services/contentful", () => ({ getContentfulPosts: jest.fn() }));

describe("RSS feed", () => {
  it("lists posts and escapes XML", async () => {
    (getContentfulPosts as jest.Mock).mockResolvedValue([
      { slug: "a", title: "A & <B>", description: "d", date: "2026-01-01T00:00:00Z" },
    ]);
    const res = await GET();
    const xml = await res.text();
    expect(res.headers.get("Content-Type")).toContain("application/rss+xml");
    expect(xml).toContain("<title>A &amp; &lt;B&gt;</title>");
    expect(xml).toContain("/blogs/a</link>");
  });
});
