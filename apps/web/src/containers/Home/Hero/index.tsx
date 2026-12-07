import { getImageProps } from "next/image";
import Button from "@dival-sehgal/ui/button";
import { splitParagraphs } from "@dival-sehgal/utils/string";
import AskLink from "@/components/Chatbot/AskLink";
import FluidContainer from "@/components/FluidContainer";
import SocialLinks, { type SocialItem } from "@/components/SocialLinks";
import { getT } from "@/i18n/server";
import { trackAttrs, ANALYTICS_EVENTS } from "@/utils/analytics";
import HeroPager from "./HeroPager";
import styles from "./styles.module.scss";

const PORTRAIT_SIZES = "360px";
/** Matches the breakpoint where the portrait is shown (see styles.module.scss). */
const WIDE_SCREEN = "(min-width: 900px)";
/** What narrow screens fetch instead of the portrait: a transparent 1px GIF. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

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

/** Name first, then a switch between what the author does and who they are; Contact is the one primary action. */
export default function Hero({ data, socials = [], current }: Readonly<HeroProps>) {
  const t = getT();
  const name = t("common.siteName");
  const portrait = getImageProps({ src: "/me.avif", alt: t("about.photoAlt", { name }), fill: true, sizes: PORTRAIT_SIZES }).props;
  // The first paragraph restates the intro sentence, so About starts at the second.
  const about = splitParagraphs(t("about.body")).slice(1);
  // "Role building X: the stack" reads as a headline then detail; without a colon it is all lead.
  const [lead, ...detail] = t("hero.subtitle").split(": ");
  const track = (id: string, label: string, href: string) =>
    id === "resume"
      ? trackAttrs(ANALYTICS_EVENTS.RESUME_VIEW, { label: "Hero Resume Link" })
      : trackAttrs(ANALYTICS_EVENTS.NAV_CLICK, { label, href, location: "navbar" });
  const actions = [
    { id: "contact", label: t("hero.ctaContact"), href: data?.secondaryCtaHref ?? "#contact", variant: "contained" as const },
    { id: "projects", label: t("hero.ctaProjects"), href: data?.primaryCtaHref ?? "#projects", variant: "outlined" as const },
    { id: "resume", label: t("hero.ctaResume"), href: data?.resumeUrl, variant: "outlined" as const },
  ].flatMap(({ href, ...action }) => (href ? [{ ...action, href }] : []));

  return (
    <section id="home" className={styles.hero}>
      <FluidContainer className={styles["hero__inner"]}>
        <div className={styles["hero__copy"]}>
          {current && (
            <p className={styles["hero__status"]} style={{ "--i": 0 } as React.CSSProperties}>
              <span className={styles["hero__dot"]} aria-hidden="true" />
              {current.role}, {current.company}
              <span className={styles["hero__period"]}>{current.period}</span>
            </p>
          )}
          <h1 className={styles["hero__name"]} style={{ "--i": 1 } as React.CSSProperties}>
            {name}
          </h1>
          <div className={styles["hero__pager"]} style={{ "--i": 2 } as React.CSSProperties}>
            <HeroPager labels={[t("hero.tabIntro"), t("about.title")]}>
              <>
                <p className={styles["hero__summary"]}>
                  <span className={styles["hero__lead"]}>{lead}</span>
                  {detail.length > 0 && <>{": "}{detail.join(": ")}</>}
                </p>
                <div className={styles["hero__actions"]}>
                  {actions.map(({ id, label, href, variant }) => (
                    <Button
                      key={id}
                      href={href}
                      variant={variant}
                      size="large"
                      {...(id === "resume" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      {...track(id, label, href)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <div className={styles["hero__more"]}>
                  <AskLink>{t("hero.ctaAsk")}</AskLink>
                  <SocialLinks socialItems={socials} className={styles["hero__socials"]} />
                </div>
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
        </div>
        <figure className={styles["hero__portrait"]} style={{ "--i": 3 } as React.CSSProperties}>
          <div className={styles["hero__frame"]}>
            {/* A <picture> so only wide screens pick the real source: phones never download the portrait, and wide screens load it eagerly. */}
            <picture>
              <source media={WIDE_SCREEN} srcSet={portrait.srcSet} sizes={PORTRAIT_SIZES} />
              <img
                src={BLANK}
                alt={portrait.alt}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className={styles["hero__photo"]}
                style={portrait.style}
              />
            </picture>
          </div>
          <figcaption className={styles["hero__caption"]}>{t("hero.location")}</figcaption>
        </figure>
      </FluidContainer>
    </section>
  );
}
