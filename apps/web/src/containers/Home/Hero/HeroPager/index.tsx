"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import styles from "./styles.module.scss";

interface HeroPagerProps {
  /** One label per panel, shown as tabs above the track. */
  labels: string[];
  /** The panels, rendered on the server; only the paging runs in the browser. */
  children: ReactNode[];
}

/**
 * Swipeable panels: native scroll-snap does the swiping (touch, trackpad,
 * keyboard scroll), the tabs jump to a panel and show which one is in view.
 * Every panel is in the HTML, so crawlers and no-JS visitors get all of it.
 */
export default function HeroPager({ labels, children }: Readonly<HeroPagerProps>) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState<number>();

  // The track is as tall as the panel in view, not the tallest one, so a short
  // panel doesn't leave a hole under it. Re-measured when the panel's text reflows.
  useLayoutEffect(() => {
    const panel = track.current?.children[active];
    if (!panel) {return;}
    const measure = () => setHeight(panel.scrollHeight);
    measure();
    if (typeof ResizeObserver === "undefined") {return;}
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [active]);

  const sync = useCallback(() => {
    const el = track.current;
    if (el) {setActive(Math.round(el.scrollLeft / el.clientWidth));}
  }, []);

  const show = (index: number) => {
    const el = track.current;
    if (!el) {return;}
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: index * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className={styles.pager}>
      <div role="tablist" className={styles.tabs}>
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`hero-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`hero-panel-${index}`}
            className={clsx(styles.tab, index === active && styles["tab--active"])}
            onClick={() => show(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={track} className={styles.track} style={{ height }} onScroll={sync}>
        {children.map((panel, index) => (
          <div
            key={labels[index]}
            id={`hero-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`hero-tab-${index}`}
            // Off-screen panels can't take focus, so Tab never lands on a link nobody can see.
            inert={index !== active}
            className={styles.panel}
          >
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
