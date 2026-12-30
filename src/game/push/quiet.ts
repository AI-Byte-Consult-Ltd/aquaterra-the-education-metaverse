/** "Not now" on the notification banner is respected for three days; the small card never comes after it. */
export const CARD_DISMISSED = "aq-webpush-dismissed";
const BANNER = "aq-push-banner";
const DAYS = 3;

export const bannerDue = (now = Date.now()) => {
  try {
    const at = Number(localStorage.getItem(BANNER));
    return !at || now - at > DAYS * 86_400_000;
  } catch {
    return false; // private mode: it would come back at every sign-in
  }
};
export const markBanner = (now = Date.now()) => {
  try {
    localStorage.setItem(BANNER, String(now));
    localStorage.setItem(CARD_DISMISSED, "1");
  } catch {
    /* private mode */
  }
};
