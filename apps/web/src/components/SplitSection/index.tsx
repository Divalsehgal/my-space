import type { ReactNode } from "react";
import clsx from "clsx";
import FluidContainer from "@/components/FluidContainer";
import styles from "./styles.module.scss";

interface SplitSectionProps {
  id?: string;
  title: ReactNode;
  /** The page's own heading is an h1; sections on the home page are h2. */
  headingLevel?: "h1" | "h2";
  /** Quiet text or links under the title, in the label column. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * One layout for every content block: the label sits in a narrow left column
 * and the content in the right one, so every section on every page shares the
 * same two edges. Stacks on phones.
 */
export default function SplitSection({ id, title, headingLevel: Heading = "h2", aside, className, children }: Readonly<SplitSectionProps>) {
  return (
    <FluidContainer as="section" id={id} className={clsx("section", styles.section, className)}>
      <div className={styles.split}>
        <header className={styles.side}>
          <Heading className={styles.title}>{title}</Heading>
          {aside}
        </header>
        <div className={styles.main}>{children}</div>
      </div>
    </FluidContainer>
  );
}
