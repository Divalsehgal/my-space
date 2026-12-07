import { revalidatePath, revalidateTag } from "next/cache";
import { DEFAULT_WORKER_URL } from "@/lib/config/chatbot";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { secret, tag = "portfolio" } = await request.json();

    if (!process.env.REVALIDATION_SECRET || secret !== process.env.REVALIDATION_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
    }

    // Standard Next.js on-demand revalidation
    // Clears the cache for the specified tag (e.g., 'contentful' or 'portfolio')
    revalidateTag(tag, "page");

    // revalidateTag only busts the underlying fetch/data cache. A dynamic
    // blog path that previously rendered notFound() (e.g. published after the
    // last build, or unpublished then republished) has its 404 result cached
    // in the Full Route Cache, which tag-based revalidation does not reliably
    // clear. revalidatePath forces those routes to re-render on next request.
    if (tag === "contentful") {
      revalidatePath("/blogs", "page");
      revalidatePath("/blogs/[slug]", "page");
    }

    // NEW: If we are updating Contentful content, also trigger the AI to re-seed its memory
    if (tag === "contentful") {
      const workerUrl = process.env.NEXT_PUBLIC_CHATBOT_URL || DEFAULT_WORKER_URL;
      const seedSecret = process.env.CHATBOT_SEED_SECRET;
      
      if (seedSecret) {
        // Fire and forget (don't wait for AI to finish to keep the webhook fast)
        fetch(`${workerUrl}/api/seed`, {
          method: "POST",
          headers: { Authorization: `Bearer ${seedSecret}` }
        }).catch((err) =>
          console.error("Automated AI Seeding failed:", err)
        );
      } else {
        console.error("Automated AI Seeding skipped: CHATBOT_SEED_SECRET is not configured");
      }
    }
    
    return NextResponse.json({ 
      revalidated: true, 
      tag,
      aiSeeded: tag === "contentful" && Boolean(process.env.CHATBOT_SEED_SECRET),
      now: Date.now() 
    });
  } catch (error) {
    console.error("Revalidation error:", error);
    return NextResponse.json({ message: "Error revalidating" }, { status: 500 });
  }
}
