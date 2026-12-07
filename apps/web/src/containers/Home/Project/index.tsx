import clsx from "clsx";
import styles from "./styles.module.scss";
import FluidContainer from "@/components/FluidContainer";
import EntryList from "@/components/EntryList";
import SectionHeader from "@/components/SectionHeader";
import { type ProjectConfig } from "@/features/portfolio";
import { getT } from "@/i18n/server";

const META_TECH_COUNT = 3;

export default function Project({ items = [] }: Readonly<{ items?: ProjectConfig[] }>) {
  const t = getT();
  const entries = items.map((project) => {
    const href = project.link ?? project.repo;
    return {
      key: project.name,
      meta: project.techStack?.slice(0, META_TECH_COUNT).join(" · "),
      title: href ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {project.name}
        </a>
      ) : (
        project.name
      ),
      body: project.description,
    };
  });
  return (
    <FluidContainer as="section" id="projects" className={clsx("section", styles.section)}>
      <SectionHeader title={t("projects.title")} align="left" />
      <EntryList entries={entries} />
    </FluidContainer>
  );
}
