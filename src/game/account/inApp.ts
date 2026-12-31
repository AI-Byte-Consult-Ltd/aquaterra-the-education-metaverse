/*
 * Browsers built into other apps (Threads, Instagram, Facebook, TikTok...). Google does not support its sign-in there, and the
 * page is often gone after a trip to the mailbox, so the login page offers the player's own browser.
 */
const NAMED = /Barcelona|Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Zalo|\bLine\//i;

/** Phones only: the desktop sites of these networks open links in a real browser. The caller leaves out our own native app. */
export const isInAppBrowser = (ua: string): boolean =>
  /Android|iPhone|iPad|iPod/i.test(ua) && (NAMED.test(ua) || /Android.*; wv\)/i.test(ua));

/** The same login page for the player's own browser: keeps where to go next and who invited them, and marks where they came from. */
export const ownBrowserPage = (origin: string, next: string, ref: string | null): string => {
  const q = new URLSearchParams({ next, utm_source: "inapp_browser" });
  if (ref) q.set("ref", ref);
  return `${origin}/login?${q}`;
};

/** An address that asks the phone to open the page outside this app. Not every app obeys, so the page also says how to do it by hand. */
export const openOutsideUrl = (ua: string, page: string): string =>
  /Android/i.test(ua)
    ? `intent://${page.replace(/^https:\/\//, "")}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`
    : `x-safari-${page}`;
