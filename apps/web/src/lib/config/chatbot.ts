/** The Cloudflare Worker that answers chat requests (also seeded by the Contentful webhook). */
export const DEFAULT_WORKER_URL = "https://ai-chatbot-widget.sehgaldival.workers.dev";

/**
 * Where the browser sends chat requests: always this site's own origin.
 * next.config rewrites the path to the Worker (CHATBOT_WORKER_URL, else
 * NEXT_PUBLIC_CHATBOT_URL, else the deployed one), so the session cookie is
 * first-party (no third-party cookie blocking) and no CORS is involved.
 */
export const CHATBOT_BASE_URL = "/chatbot-api";
