"use client";

import Link from "next/link";
import { useT } from "@/i18n/client";
import { trackAttrs, ANALYTICS_EVENTS } from "@/utils/analytics";
import { navLinks } from "../constants";
import ThemeToggle from "../ThemeToggle";
import styles from "./styles.module.scss";

/** Desktop actions: theme switch and the Contact link. */
export default function NavActions() {
  const t = useT();
  return (
    <div className={styles["nav-actions"]}>
      <ThemeToggle iconSize="small" />
      {navLinks
        .filter((link) => link.cta)
        .map((link) => (
          <Link
            key={link.id}
            href={link.href}
            className={styles["nav-actions__cta"]}
            {...trackAttrs(ANALYTICS_EVENTS.NAV_CLICK, { label: link.id, href: link.href, location: "navbar" })}
          >
            {t(link.labelKey)}
          </Link>
        ))}
    </div>
  );
}
