import EntryList from "@/components/EntryList";
import SplitSection from "@/components/SplitSection";
import { type ExperienceConfig } from "@/features/portfolio";
import { getT } from "@/i18n/server";

const NOTE_TECH_COUNT = 6;

export default function ExperienceSection({ items = [] }: Readonly<{ items?: ExperienceConfig[] }>) {
  const t = getT();
  // The lead bullet stays in view; the rest fold away under "Show N more points".
  const moreOf = (points: string[]) => ({
    points,
    showLabel: t.plural("card.showMore", points.length, { count: String(points.length) }),
    hideLabel: t("card.showLess"),
  });
  const entries = items.map((job) => ({
    key: `${job.company}-${job.period}`,
    meta: job.period,
    title: `${job.role}, ${job.company.split(" — ")[0]}`,
    body: job.description[0]?.text,
    more: moreOf(job.description.slice(1).map(({ text }) => text)),
    note: job.techStack?.slice(0, NOTE_TECH_COUNT).join(" · "),
  }));
  return (
    <SplitSection id="experience" title={t("experience.title")}>
      <EntryList entries={entries} group="experience" />
    </SplitSection>
  );
}
