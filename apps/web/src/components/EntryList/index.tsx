import type { ReactNode } from "react";
import styles from "./styles.module.scss";

export interface Entry {
  key: string;
  /** Small left-hand label: a period or a stack. */
  meta?: string;
  title: ReactNode;
  body?: string;
  /** Muted line under the body. */
  note?: string;
}

/** Hairline-separated rows; the plain alternative to cards and carousels. */
export default function EntryList({ entries }: Readonly<{ entries: Entry[] }>) {
  return (
    <ul className={styles.list}>
      {entries.map(({ key, meta, title, body, note }) => (
        <li key={key} className={styles.row}>
          <span className={styles.meta}>{meta}</span>
          <div>
            <h3 className={styles.title}>{title}</h3>
            {body && <p className={styles.body}>{body}</p>}
            {note && <p className={styles.note}>{note}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
