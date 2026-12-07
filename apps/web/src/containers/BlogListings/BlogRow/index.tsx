import Link from "next/link";
import ViewTransition from "@/components/ViewTransition";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { ContentfulPost } from "@/types";
import { getRelativeTimeLabel } from "@/utils/date";
import styles from "./styles.module.scss";

/** One post as a plain row: when, title, summary and a quiet view count. Rendered on the server. */
export default function BlogRow({ post, views }: Readonly<{ post: ContentfulPost; views?: number | null }>) {
  const t = getT();
  const isUpdated = Boolean(post.publishedAt && post.publishedAt !== post.date);
  const when = getRelativeTimeLabel(isUpdated ? post.publishedAt : post.date, isUpdated, t, DEFAULT_LOCALE);

  return (
    <article className={styles.row}>
      <p className={styles.meta}>
        {when}
        {typeof views === "number" && (
          <span className={styles.views} title={t("blog.viewsHint")}>
            {views.toLocaleString(DEFAULT_LOCALE)}
          </span>
        )}
      </p>
      <div>
        {/* The title morphs into the post page heading (one name per page). */}
        <ViewTransition name={`post-title-${post.slug}`} share="morph">
          <h2 className={styles.title}>
            <Link href={`/blogs/${post.slug}`}>{post.title}</Link>
          </h2>
        </ViewTransition>
        {post.description && <p className={styles.excerpt}>{post.description}</p>}
      </div>
    </article>
  );
}
