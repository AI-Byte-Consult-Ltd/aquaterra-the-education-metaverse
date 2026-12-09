/**
 * Microsoft Store build detection.
 *
 * The Store app opens the site with `?src=msstore` (start URL of the Store
 * package); Edge also sets `document.referrer` to
 * `app-info://platform/microsoft-store` on the first launch of a Store PWA.
 * Store policy 10.8.1 says games may sell digital goods only through Microsoft
 * in-app purchases and must not point users to another way to pay, and 10.8.2
 * says in-game currency must not be exchangeable for real money. So in the
 * Store app we hide buying Tide (card, crypto, resident market) and withdrawing
 * it as a token. The website keeps everything; Tide bought there works in the app.
 *
 * The flag lives in sessionStorage (one app window) and, for installed PWAs,
 * in localStorage read only in standalone display mode, so the same browser
 * profile visiting the website in a normal tab is not affected.
 */
const KEY = "aq_msstore";

const detect = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromStore =
      params.get("src") === "msstore" || document.referrer.startsWith("app-info://platform/microsoft-store");
    if (fromStore) {
      sessionStorage.setItem(KEY, "1");
      localStorage.setItem(KEY, "1");
      return true;
    }
    if (sessionStorage.getItem(KEY) === "1") return true;
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches;
    return !!standalone && localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

export const isStoreBuild: boolean = detect();
