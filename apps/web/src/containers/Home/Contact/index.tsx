import styles from "./styles.module.scss";
import { GitHubIcon, InstagramIcon, LinkedInIcon, type IconComponent } from "@dival-sehgal/ui/icons";
import SplitSection from "@/components/SplitSection";

import ContactForm from "./Form";
import { getT } from "@/i18n/server";

const ICON_MAP: Record<string, IconComponent> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
};

type SocialItem = {
  label: string;
  href: string;
  icon?: string;
};

function SocialLinks({ socialItems }: Readonly<{ socialItems: SocialItem[] }>) {
  return (
    <div className={styles["contact__social-links"]}>
      {socialItems.map((social) => {
        const Icon = ICON_MAP[social.icon?.toLowerCase() || ""] || null;
        return (
          <a
            key={social.label}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles["contact__social-link"]}
            aria-label={social.label}
          >
            {Icon ? <Icon /> : social.label.substring(0, 2).toUpperCase()}
          </a>
        );
      })}
    </div>
  );
}

export default function Contact({ socialItems }: Readonly<{ socialItems: SocialItem[] }>) {
  const t = getT();
  return (
    <SplitSection
      id="contact"
      title={t("contact.title")}
      aside={
        <>
          <p className={styles["contact__intro"]}>{t("contact.intro")}</p>
          <SocialLinks socialItems={socialItems} />
        </>
      }
    >
      <ContactForm />
    </SplitSection>
  );
}
