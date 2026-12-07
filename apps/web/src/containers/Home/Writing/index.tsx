import Link from "next/link";
import EntryList from "@/components/EntryList";
import SplitSection from "@/components/SplitSection";
import { getT } from "@/i18n/server";
import type { ContentfulPost } from "@/types";
import { formatDate } from "@/utils/date";
import styles from "./styles.module.scss";

const LATEST_COUNT = 5;

/** Newest posts as plain rows. The anchor `#writing` and the post links feed the homepage's link equity to posts. */
export default function Writing({ posts }: Readonly<{ posts: readonly ContentfulPost[] }>) {
  const t = getT();
  if (posts.length === 0) {return null;}

  const entries = posts.slice(0, LATEST_COUNT).map((post) => ({
    key: post.slug,
    meta: formatDate(post.date) ?? undefined,
    title: <Link href={`/blogs/${post.slug}`}>{post.title}</Link>,
    body: post.description,
  }));

  return (
    <SplitSection id="writing" title={t("nav.blogs")}>
      <EntryList entries={entries} />
      <Link href="/blogs" className={styles.all}>
        {t("blog.allPosts")}
      </Link>
    </SplitSection>
  );
}
