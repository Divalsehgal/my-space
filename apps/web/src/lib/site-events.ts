/** Tiny event bus so other widgets can drive widgets they don't own. */
export const SITE_EVENTS = {
  openChat: "site:open-chat",
} as const;

export function emitSiteEvent(name: (typeof SITE_EVENTS)[keyof typeof SITE_EVENTS], detail?: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
