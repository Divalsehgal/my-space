import EntryList from "@/components/EntryList";
import SplitSection from "@/components/SplitSection";
import { type ProjectConfig } from "@/features/portfolio";
import { getT } from "@/i18n/server";

const NOTE_TECH_COUNT = 5;

export default function Project({ items = [] }: Readonly<{ items?: ProjectConfig[] }>) {
  const t = getT();
  const entries = items.map((project) => {
    const href = project.link ?? project.repo;
    return {
      key: project.name,
      title: href ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {project.name}
        </a>
      ) : (
        project.name
      ),
      body: project.description,
      note: project.techStack?.slice(0, NOTE_TECH_COUNT).join(" · "),
    };
  });
  return (
    <SplitSection id="projects" title={t("projects.title")}>
      <EntryList entries={entries} />
    </SplitSection>
  );
}
