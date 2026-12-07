import Image from "next/image";
import FluidContainer from "@/components/FluidContainer";
import HeroPager from "./HeroPager";
import { splitParagraphs } from "@dival-sehgal/utils/string";
import AskLink from "@/components/Chatbot/AskLink";
import SocialLinks, { type SocialItem } from "@/components/SocialLinks";
import { getT } from "@/i18n/server";
import { trackAttrs, ANALYTICS_EVENTS } from "@/utils/analytics";
import styles from "./styles.module.scss";

/** Links only; the copy comes from translations. */
export type HeroData = {
  primaryCtaHref?: string;
  secondaryCtaHref?: string;
  resumeUrl?: string;
};

interface HeroProps {
  data?: HeroData;
  socials?: SocialItem[];
  /** The current job, shown as a status line so the hero states a fact, not only a role. */
  current?: { role: string; company: string; period: string };
}

/** Name, one sentence on what the author does, and where to go next. */
export default function Hero({ data, socials = [], current }: Readonly<HeroProps>) {
  const t = getT();
  const name = t("common.siteName");
  // The first paragraph restates the intro sentence, so About starts at the second.
  const about = splitParagraphs(t("about.body")).slice(1);
  const links = [
    { id: "projects", label: t("hero.ctaProjects"), href: data?.primaryCtaHref ?? "#projects" },
    { id: "contact", label: t("hero.ctaContact"), href: data?.secondaryCtaHref ?? "#contact" },
    { id: "resume", label: t("hero.ctaResume"), href: data?.resumeUrl, external: true },
  ];

  return (
    <section id="home" className={styles.hero}>
      <FluidContainer className={styles["hero__inner"]}>
        <div className={styles["hero__copy"]}>
          {current && (
            <p className={styles["hero__status"]}>
              <span className={styles["hero__dot"]} aria-hidden="true" />
              {current.role}, {current.company}
              <span className={styles["hero__period"]}>{current.period}</span>
            </p>
          )}
          <HeroPager labels={[t("nav.home"), t("about.title")]}>
            <>
              <h1 className={styles["hero__name"]}>{name}</h1>
              <p className={styles["hero__summary"]}>{t("hero.subtitle")}</p>
              <nav className={styles["hero__links"]} aria-label={name}>
                {links.map(({ id, label, href, external }) =>
                  href ? (
                    <a
                      key={id}
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      {...(id === "resume"
                        ? trackAttrs(ANALYTICS_EVENTS.RESUME_VIEW, { label: "Hero Resume Link" })
                        : trackAttrs(ANALYTICS_EVENTS.NAV_CLICK, { label, href, location: "navbar" }))}
                    >
                      {label}
                    </a>
                  ) : null,
                )}
                <AskLink>{t("hero.ctaAsk")}</AskLink>
                <SocialLinks socialItems={socials} className={styles["hero__socials"]} />
              </nav>
            </>
            <>
              {about.map((text) => (
                <p key={text} className={styles["hero__about"]}>
                  {text}
                </p>
              ))}
            </>
          </HeroPager>
        </div>
        <div className={styles["hero__portrait"]}>
          <Image
            src="/me.avif"
            alt={t("about.photoAlt", { name })}
            fill
            // Hidden on phones; a lazy image that is not displayed is never downloaded.
            loading="lazy"
            sizes="360px"
            className={styles["hero__photo"]}
          />
        </div>
      </FluidContainer>
    </section>
  );
}
