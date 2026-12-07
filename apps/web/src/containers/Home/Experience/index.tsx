import EntryList from "@/components/EntryList";
import SplitSection from "@/components/SplitSection";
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
    <SplitSection id="experience" title={t("experience.title")}>
      <EntryList entries={entries} />
    </SplitSection>
  );
}
