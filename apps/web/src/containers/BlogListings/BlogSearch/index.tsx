"use client";

import { useMemo, useState, useTransition, type ChangeEvent, type ReactNode } from "react";
import { useT } from "@/i18n/client";
import styles from "./styles.module.scss";

export type SearchablePost = {
  id: string;
  /** Lower-cased title, description and tags, built on the server. */
  haystack: string;
  /** The server-rendered card. */
  card: ReactNode;
};

/**
 * The only interactive part of the blog listing: the search box and the
 * filtered list. Cards arrive pre-rendered, so no post data beyond the search
 * text is sent to the browser.
 */
export default function BlogSearch({ posts }: Readonly<{ posts: SearchablePost[] }>) {
  const t = useT();
  const [inputValue, setInputValue] = useState("");
  const [query, setQuery] = useState("");
  const [, startTransition] = useTransition();

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setInputValue(next);
    startTransition(() => setQuery(next.trim().toLowerCase()));
  };

  const visible = useMemo(() => (query ? posts.filter((post) => post.haystack.includes(query)) : posts), [posts, query]);

  return (
    <>
      <div className={styles["blog-search__bar"]}>
        <input
          type="search"
          placeholder={t("blog.search")}
          aria-label={t("blog.search")}
          value={inputValue}
          onChange={onChange}
          className={styles["blog-search__input"]}
        />
      </div>

      <div>
        {visible.length > 0 ? (
          visible.map((post) => <div key={post.id}>{post.card}</div>)
        ) : (
          <p className={styles["blog-search__empty"]}>{t("blog.noResults")}</p>
        )}
      </div>
    </>
  );
}
