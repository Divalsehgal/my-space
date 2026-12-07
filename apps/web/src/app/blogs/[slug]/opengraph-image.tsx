import { ImageResponse } from "next/og";
import { getContentfulPostBySlug } from "@/lib/services/contentful";

export const alt = "Blog post by Dival Sehgal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getContentfulPostBySlug(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0f172a",
          color: "#f8fafc",
        }}
      >
        <div style={{ fontSize: 32, color: "#94a3b8" }}>{"divalsehgal.vercel.app"}</div>
        <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>{post?.title ?? "Blog"}</div>
        <div style={{ fontSize: 32, color: "#94a3b8" }}>{"Dival Sehgal · Senior Software Engineer"}</div>
      </div>
    ),
    size,
  );
}
