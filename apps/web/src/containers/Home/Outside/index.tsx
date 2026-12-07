import SplitSection from "@/components/SplitSection";
import { getT } from "@/i18n/server";
import styles from "./styles.module.scss";

/** The one personal note on the site: what the author does away from work. */
export default function Outside() {
  const t = getT();
  return (
    <SplitSection id="outside" title={t("about.outside.title")}>
      <p className={styles.statement}>{t("about.outside.body")}</p>
    </SplitSection>
  );
}
