import FluidContainer from "@/components/FluidContainer";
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
      <FluidContainer>
        {posts.length === 0 ? (
          <div className={styles["blogs-empty-state"]}>
            <h1 className={styles["blogs__title"]}>{t("blog.emptyTitle")}</h1>
            <p className={styles["blogs__description"]}>{t("blog.emptyMessage")}</p>
          </div>
        ) : (
          <>
            <header className={styles["blogs__header"]}>
              <h1 className={styles["blogs__title"]}>{t("blog.title")}</h1>
              <p className={styles["blogs__description"]}>{t("blog.description")}</p>
            </header>
            <BlogSearch
              posts={posts.map((post) => ({
                id: post.id,
                haystack: searchText(post),
                card: <BlogRow post={post} views={initialViewCounts[post.slug]} />,
              }))}
            />
          </>
        )}
      </FluidContainer>
    </div>
  );
}
