import Hero from "@/containers/Home/Hero";
import Experience from "@/containers/Home/Experience";
import Project from "@/containers/Home/Project";
import { flattenSkillNames, portfolioService } from "@/features/portfolio";
import Contact from "@/containers/Home/Contact";
import JsonLd from "@/components/JsonLd";
import { getContentfulPosts, getContentfulPostCovers } from "@/lib/services/contentful";
import Writing from "@/containers/Home/Writing";
import Outside from "@/containers/Home/Outside";
import { SITE_URL, AUTHOR, PERSON_ID, WEBSITE_ID } from "@/lib/config/site";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { splitParagraphs } from "@dival-sehgal/utils/string";

/** Covers are only fetched for the newest posts shown on the home page. */
const RECENT_COVER_COUNT = 8;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const { config } = await portfolioService.getConfig();
  // Newest first; linking every post here passes homepage authority to all of them.
  const [allPosts, covers] = await Promise.all([getContentfulPosts(), getContentfulPostCovers(RECENT_COVER_COUNT)]);
  const recentPosts = allPosts.map((post) => ({ ...post, cover: covers[post.slug] ?? post.cover }));
  const currentJob = config.experience[0];
  // One linked graph (WebSite -> ProfilePage -> Person) so answer engines can
  // resolve "who is this" to a single entity; blog posts point at the same @id.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: AUTHOR.name,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: AUTHOR.name,
        url: SITE_URL,
        image: `${SITE_URL}${AUTHOR.image}`,
        jobTitle: AUTHOR.jobTitle,
        email: config.contact?.email ? `mailto:${config.contact.email}` : undefined,
        // The config's company can carry a note ("EPAM Systems — Clients: …"); the org is the part before it.
        worksFor: currentJob ? { "@type": "Organization", name: currentJob.company.split(" — ")[0] } : undefined,
        knowsAbout: flattenSkillNames(config.skills),
        sameAs: config.socials.map((s) => s.href),
        description: splitParagraphs(getT()("about.body")).join(" "),
      },
    ],
  };

  return (
    <div className="page-scroll">
      <JsonLd data={jsonLd} />
      <Hero
        data={config.hero}
        socials={config.socials}
        current={currentJob && { role: currentJob.role, company: currentJob.company.split(" — ")[0], period: currentJob.period }}
      />
      <Experience items={config.experience} />
      <Project items={config.projects} />
      <Writing posts={recentPosts} />
      <Outside />
      <Contact socialItems={config.socials} />
    </div>
  );
}
