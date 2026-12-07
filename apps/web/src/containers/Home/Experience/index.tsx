import clsx from "clsx";
import styles from "./styles.module.scss";
import FluidContainer from "@/components/FluidContainer";
import EntryList from "@/components/EntryList";
import SectionHeader from "@/components/SectionHeader";
import { type ExperienceConfig } from "@/features/portfolio";
import { getT } from "@/i18n/server";

const NOTE_TECH_COUNT = 6;

export default function ExperienceSection({ items = [] }: Readonly<{ items?: ExperienceConfig[] }>) {
  const t = getT();
  const entries = items.map((job) => ({
    key: `${job.company}-${job.period}`,
    meta: job.period,
    title: `${job.role}, ${job.company.split(" — ")[0]}`,
    body: job.description[0]?.text,
    note: job.techStack?.slice(0, NOTE_TECH_COUNT).join(" · "),
  }));
  return (
    <FluidContainer as="section" id="experience" className={clsx("section", styles.section)}>
      <SectionHeader title={t("experience.title")} align="left" />
      <EntryList entries={entries} />
    </FluidContainer>
  );
}
