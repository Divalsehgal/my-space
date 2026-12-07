"use client";

import IconButton from "@dival-sehgal/ui/icon-button";
import { CloseIcon, MenuIcon } from "@dival-sehgal/ui/icons";
import { useT } from "@/i18n/client";
import ThemeToggle from "../ThemeToggle";
import styles from "./styles.module.scss";

type MobileActionsProps = {
  readonly open: boolean;
  readonly onToggle: () => void;
};

/** Phone/tablet actions: theme switch and the menu button. */
export default function MobileActions({ open, onToggle }: MobileActionsProps) {
  const t = useT();
  return (
    <div className={styles["mobile-actions"]}>
      <ThemeToggle />
      <IconButton className={styles["mobile-actions__menu"]} onClick={onToggle} aria-label={t(open ? "nav.closeMenu" : "nav.openMenu")}>
        {open ? <CloseIcon /> : <MenuIcon />}
      </IconButton>
    </div>
  );
}
