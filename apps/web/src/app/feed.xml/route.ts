import { NextResponse } from "next/server";
import { getContentfulPosts } from "@/lib/services/contentful";
import { SITE_URL, AUTHOR } from "@/lib/config/site";

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const toDate = (value: string) => new Date(value || 0).toUTCString();

/** RSS 2.0 feed of the blog, for readers and for crawlers that discover posts via feeds. */
export async function GET() {
  const posts = await getContentfulPosts();
  const items = posts
    .map(
      (post) => `<item>
<title>${escapeXml(post.title)}</title>
<link>${SITE_URL}/blogs/${post.slug}</link>
<guid isPermaLink="true">${SITE_URL}/blogs/${post.slug}</guid>
<pubDate>${toDate(post.date)}</pubDate>
<description>${escapeXml(post.description || "")}</description>
</item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(AUTHOR.name)} — Blog</title>
<link>${SITE_URL}/blogs</link>
<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Articles by ${escapeXml(AUTHOR.name)} on web development, backend systems and AI.</description>
<language>en-US</language>
${items}
</channel>
</rss>`;

  return new NextResponse(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "s-maxage=3600, stale-while-revalidate" },
  });
}
