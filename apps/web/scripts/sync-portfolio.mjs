#!/usr/bin/env node
/**
 * Generates src/features/portfolio/data/portfolio.json from the `portfolioItem`
 * entries in Contentful, so the portfolio data (socials, hero links, contact,
 * skills, experience, projects) is baked in at build time like the translations.
 * The output is gitignored: Contentful is the only source of truth.
 *
 *   node scripts/sync-portfolio.mjs
 *
 * Runs automatically before `dev` and `build` (see package.json). If Contentful
 * can't be reached, the file from the last successful sync is reused; if there
 * is none, it exits with an error, because the site can't render without it.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "src/features/portfolio/data");
const OUT = join(DIR, "portfolio.json");
const CONTENT_TYPE = "portfolioItem";

try {
  process.loadEnvFile?.(join(ROOT, ".env"));
} catch {
  // No .env file: rely on the process environment (CI, Vercel).
}

const space = process.env.CONTENTFUL_SPACE_ID;
const token = process.env.CONTENTFUL_ACCESS_TOKEN;
const environment = process.env.CONTENTFUL_ENVIRONMENT || "master";
const sanitize = (value) => String(value).replaceAll(/\p{Cc}/gu, " ");
const log = (message) => console.info(`[portfolio] ${sanitize(message)}`);

if (token?.startsWith("CFPAT-")) {
  throw new Error("CONTENTFUL_ACCESS_TOKEN is a Contentful management (read/write) token. Use the read-only Delivery API token.");
}

async function fetchItems() {
  const items = [];
  for (let skip = 0; ; skip += 1000) {
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${space}/environments/${environment}/entries?content_type=${CONTENT_TYPE}&limit=1000&skip=${skip}&select=fields.key,fields.value,fields.order`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const body = await res.json();
    if (!res.ok) {throw new Error(`${res.status} ${body?.sys?.id ?? ""}: ${body?.message ?? ""}`);}
    items.push(...body.items.map((item) => item.fields));
    if (items.length >= body.total) {break;}
  }
  if (items.length === 0) {throw new Error(`no "${CONTENT_TYPE}" entries (run \`yarn portfolio:import\`)`);}
  return items;
}

/** site.* keys become top-level fields; experience.* / projects.* become ordered lists. */
function build(items) {
  const config = { experience: [], projects: [] };
  const lists = { experience: [], projects: [] };
  for (const { key, value, order = 0 } of items) {
    const [group, name] = key.split(".");
    if (group === "site") {config[name] = value;}
    else if (lists[group]) {lists[group].push({ order, key, value });}
  }
  for (const group of Object.keys(lists)) {
    config[group] = lists[group].sort((a, b) => a.order - b.order || a.key.localeCompare(b.key)).map((item) => item.value);
  }
  return config;
}

async function main() {
  try {
    if (!space || !token) {throw new Error("CONTENTFUL_SPACE_ID / CONTENTFUL_ACCESS_TOKEN not set");}
    const items = await fetchItems();
    mkdirSync(DIR, { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(build(items), null, 2)}\n`);
    log(`Synced ${items.length} entries.`);
  } catch (error) {
    if (existsSync(OUT)) {
      log(`Contentful unavailable (${error.message}); reusing the last generated file.`);
      return;
    }
    console.error(`[portfolio] Can't generate portfolio data: ${sanitize(error.message)}`);
    process.exit(1);
  }
}

await main();
