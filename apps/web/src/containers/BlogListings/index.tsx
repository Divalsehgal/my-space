import SplitSection from "@/components/SplitSection";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";
import { getT } from "@/i18n/server";
import type { ContentfulPost } from "@/types";
import BlogRow from "./BlogRow";
import BlogSearch from "./BlogSearch";
import styles from "./styles.module.scss";

type BlogPageContentProps = {
  posts: ContentfulPost[];
  initialViewCounts?: Record<string, number>;
};

const searchText = (post: ContentfulPost) =>
  [post.title, post.description, ...(post.tags ?? [])].filter(Boolean).join(" ").toLowerCase();

/**
 * Blog listing, rendered on the server. Client code is limited to the search
 * box; the rows arrive pre-rendered.
 */
export default function BlogPageContent({ posts, initialViewCounts = {} }: Readonly<BlogPageContentProps>) {
  const t = getT();

  return (
    <div className={styles.blogs}>
      <ScrollToTopOnMount />
      {posts.length === 0 ? (
        <SplitSection title={t("blog.emptyTitle")} headingLevel="h1" aside={<p className={styles.lede}>{t("blog.emptyMessage")}</p>}>
          {null}
        </SplitSection>
      ) : (
        <SplitSection title={t("blog.title")} headingLevel="h1" aside={<p className={styles.lede}>{t("blog.description")}</p>}>
          <BlogSearch
            posts={posts.map((post) => ({
              id: post.id,
              haystack: searchText(post),
              card: <BlogRow post={post} views={initialViewCounts[post.slug]} />,
            }))}
          />
        </SplitSection>
      )}
    </div>
  );
}
