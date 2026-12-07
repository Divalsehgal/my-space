import { ArchitectureConfigSchema, type ArchitectureConfig, portfolioService } from "@/features/portfolio";
import generatedArchitecture from "@/generated/architecture.json";
import generatedChatbotLld from "@/generated/chatbot-lld.json";

// Generated from the codebase on every dev/build run (scripts/generate-architecture.mjs),
// so the diagram tracks the real system. A remote config can still override it.
const GENERATED_ARCHITECTURE = ArchitectureConfigSchema.parse(generatedArchitecture);

export async function getArchitecture(): Promise<ArchitectureConfig> {
  const { config } = await portfolioService.getConfig();
  return config.architecture.nodes.length ? config.architecture : GENERATED_ARCHITECTURE;
}

/** The chatbot's low-level design, generated from the Worker source (same script). */
export const CHATBOT_LLD: ArchitectureConfig = ArchitectureConfigSchema.parse(generatedChatbotLld);
export const CHATBOT_LLD_HREF = "/architecture/chatbot";

/** What the diagram can't show: which service does which job, and why. */
export const SITE_FACTS: readonly { label: string; text: string }[] = [
  { label: "App", text: "Next.js and React in a Turborepo monorepo, deployed on Vercel. Shared UI, tokens and utilities are workspace packages." },
  { label: "Content", text: "Posts, quizzes and UI copy live in Contentful. Copy is baked in at build time, so pages never wait on a CMS call." },
  { label: "Data", text: "View counts in Upstash Redis; contact messages go to Notion." },
  { label: "Chat", text: "The assistant is its own Cloudflare Worker with retrieval over this site's content. Its design is on the chatbot page." },
  { label: "This diagram", text: "Generated from the site's own imports on every build, so it can't drift from the code." },
];
