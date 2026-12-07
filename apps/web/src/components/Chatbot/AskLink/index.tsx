"use client";

import type { ReactNode } from "react";
import { emitSiteEvent, SITE_EVENTS } from "@/lib/site-events";
import styles from "./styles.module.scss";

/** Opens the chat window; the chat has no floating button of its own. */
export default function AskLink({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <button type="button" className={styles.link} onClick={() => emitSiteEvent(SITE_EVENTS.openChat)}>
      {children}
    </button>
  );
}
