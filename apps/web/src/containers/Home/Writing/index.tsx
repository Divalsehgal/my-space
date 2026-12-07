import Link from "next/link";
import clsx from "clsx";
import EntryList from "@/components/EntryList";
import FluidContainer from "@/components/FluidContainer";
import SectionHeader from "@/components/SectionHeader";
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
    <FluidContainer as="section" id="writing" className={clsx("section", styles.section)}>
      <SectionHeader title={t("nav.blogs")} align="left" />
      <EntryList entries={entries} />
      <Link href="/blogs" className={styles.all}>
        {t("blog.allPosts")}
      </Link>
    </FluidContainer>
  );
}
