#!/usr/bin/env node
/**
 * Manages the `portfolioItem` content model in Contentful (Management API).
 * The portfolio data (socials, hero links, contact, skills, jobs, projects) used
 * to live in the GitHub `portfolio-config` JSON; this moves it next to the
 * posts and translations, one entry per item.
 *
 *   node scripts/contentful-portfolio.mjs setup            create / update the content type and publish it
 *   node scripts/contentful-portfolio.mjs import [file]    create entries from a config.json (default: the GitHub file)
 *   node scripts/contentful-portfolio.mjs import --update  also overwrite entries whose value differs
 *
 * Needs CONTENTFUL_MANAGEMENT_TOKEN (a CFPAT- token) and CONTENTFUL_SPACE_ID,
 * read from apps/web/.env or the environment. Idempotent: entry ids come from
 * the key. Nothing is ever deleted.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
try {
  process.loadEnvFile?.(join(ROOT, ".env"));
} catch {
  // Use the process environment.
}

const TOKEN = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const SPACE = process.env.CONTENTFUL_SPACE_ID;
const ENV = process.env.CONTENTFUL_ENVIRONMENT || "master";
const CONTENT_TYPE = "portfolioItem";
const LEGACY_URL = "https://raw.githubusercontent.com/Divalsehgal/portfolio-config/main/config.json";
const [command = "help", ...args] = process.argv.slice(2);
const update = args.includes("--update");
const file = args.find((a) => !a.startsWith("--"));

if (!TOKEN || !SPACE) {
  console.error("Set CONTENTFUL_MANAGEMENT_TOKEN and CONTENTFUL_SPACE_ID (e.g. in apps/web/.env).");
  process.exit(1);
}

const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/${ENV}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Management API call with retry on rate limiting (429). */
async function cma(path, { method = "GET", body, headers = {} } = {}) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(BASE + path, {
      method,
      headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/vnd.contentful.management.v1+json", ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 429) {
      await sleep(Number(res.headers.get("x-contentful-ratelimit-reset") || 1) * 1000);
      continue;
    }
    const json = res.status === 204 ? {} : await res.json();
    if (!res.ok) {
      const error = new Error(`${method} ${path}: ${res.status} ${json?.sys?.id ?? ""} ${json?.message ?? ""}`);
      error.status = res.status;
      throw error;
    }
    return json;
  }
  throw new Error(`${method} ${path}: still rate limited`);
}

const CONTENT_TYPE_BODY = {
  name: "Portfolio item",
  displayField: "key",
  description: "One piece of portfolio data per entry (site.* settings, experience.*, projects.*). Synced into the site at build time (scripts/sync-portfolio.mjs).",
  fields: [
    {
      id: "key",
      name: "Key",
      type: "Symbol",
      required: true,
      localized: false,
      validations: [
        { unique: true },
        { regexp: { pattern: String.raw`^(site|experience|projects)\.[a-z0-9][a-z0-9-]*$` }, message: "Use site.<name>, experience.<slug> or projects.<slug>" },
      ],
    },
    { id: "value", name: "Value (JSON)", type: "Object", required: true, localized: false },
    { id: "order", name: "Order (lower first; experience and projects)", type: "Integer", required: false, localized: false },
    { id: "description", name: "Note", type: "Symbol", required: false, localized: false },
  ],
};

async function setup() {
  let version;
  try {
    version = (await cma(`/content_types/${CONTENT_TYPE}`)).sys.version;
  } catch (error) {
    if (error.status !== 404) {throw error;}
  }
  const saved = await cma(`/content_types/${CONTENT_TYPE}`, {
    method: "PUT",
    body: CONTENT_TYPE_BODY,
    headers: version ? { "X-Contentful-Version": String(version) } : {},
  });
  await cma(`/content_types/${CONTENT_TYPE}/published`, { method: "PUT", headers: { "X-Contentful-Version": String(saved.sys.version) } });
  console.info(`${version ? "Updated" : "Created"} and published content type "${CONTENT_TYPE}".`);
}

const slug = (text) => text.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "");

/** config.json → [{ key, value, order? }] */
function toItems(config) {
  const items = [];
  for (const name of ["socials", "hero", "contact", "skills"]) {
    if (config[name] !== undefined) {items.push({ key: `site.${name}`, value: config[name] });}
  }
  config.experience?.forEach((job, order) =>
    items.push({ key: `experience.${slug(`${job.company.split(" — ")[0]} ${job.period.split(" - ")[0]}`)}`, value: job, order }));
  config.projects?.forEach((project, order) => items.push({ key: `projects.${slug(project.name)}`, value: project, order }));
  return items;
}

async function importItems() {
  const raw = file ? readFileSync(file, "utf8") : await (await fetch(LEGACY_URL)).text();
  const items = toItems(JSON.parse(raw));
  const locale = (await cma("/locales")).items.find((l) => l.default)?.code ?? "en-US";
  const counts = { created: 0, updated: 0, unchanged: 0 };

  for (const { key, value, order } of items) {
    const id = `p.${key}`;
    let current;
    try {
      current = await cma(`/entries/${id}`);
    } catch (error) {
      if (error.status !== 404) {throw error;}
    }
    if (current && (!update || JSON.stringify(current.fields.value?.[locale]) === JSON.stringify(value))) {
      counts.unchanged += 1;
      continue;
    }
    const fields = { key: { [locale]: key }, value: { [locale]: value }, ...(order === undefined ? {} : { order: { [locale]: order } }) };
    const headers = current ? { "X-Contentful-Version": String(current.sys.version) } : { "X-Contentful-Content-Type": CONTENT_TYPE };
    const saved = await cma(`/entries/${id}`, { method: "PUT", body: { fields }, headers }); // NOSONAR: sequential on purpose — rate limit
    await cma(`/entries/${id}/published`, { method: "PUT", headers: { "X-Contentful-Version": String(saved.sys.version) } });
    counts[current ? "updated" : "created"] += 1;
  }
  console.info(`Imported ${items.length} items: ${counts.created} created, ${counts.updated} updated, ${counts.unchanged} unchanged.`);
}

const COMMANDS = { setup, import: importItems };
if (!COMMANDS[command]) {
  console.info("Usage: node scripts/contentful-portfolio.mjs <setup|import> [file] [--update]");
  process.exit(command === "help" ? 0 : 1);
}
await COMMANDS[command]();
