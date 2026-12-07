import type { ReactNode } from "react";
import styles from "./styles.module.scss";

export interface Entry {
  key: string;
  /** Small line above the title: a period or a stack. */
  meta?: string;
  title: ReactNode;
  body?: string;
  /** Muted line under the body. */
  note?: string;
  /** More detail, folded under the row; opens with a native <details>. */
  more?: { points: string[]; showLabel: string; hideLabel: string };
}

/**
 * Hairline-separated rows; the plain alternative to cards and carousels.
 * `group` makes the folded details an accordion: opening one closes the others.
 */
export default function EntryList({ entries, group }: Readonly<{ entries: Entry[]; group?: string }>) {
  return (
    <ul className={styles.list}>
      {entries.map(({ key, meta, title, body, note, more }) => (
        <li key={key} className={styles.row}>
          {meta && <span className={styles.meta}>{meta}</span>}
          <h3 className={styles.title}>{title}</h3>
          {body && <p className={styles.body}>{body}</p>}
          {more && more.points.length > 0 && (
            <details className={styles.more} name={group}>
              <summary className={styles["more__summary"]}>
                <span className={styles["more__show"]}>{more.showLabel}</span>
                <span className={styles["more__hide"]}>{more.hideLabel}</span>
              </summary>
              <ul className={styles["more__points"]}>
                {more.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </details>
          )}
          {note && <p className={styles.note}>{note}</p>}
        </li>
      ))}
    </ul>
  );
}
