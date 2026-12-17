/**
 * App-store build detection (Microsoft Store and Google Play).
 *
 * Microsoft Store: the Store app opens the site with `?src=msstore` (start URL of
 * the Store package); Edge also sets `document.referrer` to
 * `app-info://platform/microsoft-store` on the first launch of a Store PWA.
 * Google Play: the Android app (Trusted Web Activity) opens `?src=play`, and
 * Chrome sets `document.referrer` to `android-app://<package>` on launch.
 *
 * Both stores say games sell digital goods only through the store's own billing
 * and must not point users to another way to pay (Microsoft 10.8.1/10.8.2,
 * Google Play Payments policy). So in a store app we hide buying Tide by card,
 * crypto or the resident market, and withdrawing it as a token. In the Google Play
 * app we also hide crypto wallets and the NFT swap (Heritage Port), as Alexander
 * decided on 2026-12-13, to keep the app out of Google's blockchain-content rules.
 * The website keeps everything; Tide bought there works in the apps.
 *
 * The flag lives in sessionStorage (one app window) and, for installed apps,
 * in localStorage read only in standalone display mode, so the same browser
 * profile visiting the website in a normal tab is not affected.
 */
import { Capacitor } from "@capacitor/core";

export type StoreKind = "msstore" | "play" | "appstore";

const KEY = "aq_msstore";
const KEY_PLAY = "aq_play";

const detect = (): StoreKind | null => {
  if (typeof window === "undefined") return null;
  // The native app (Capacitor, native/android and native/ios) is a store build on its own platform.
  if (Capacitor.isNativePlatform()) return Capacitor.getPlatform() === "ios" ? "appstore" : "play";
  try {
    const params = new URLSearchParams(window.location.search);
    const src = params.get("src");
    const ref = document.referrer;
    const standalone = !!window.matchMedia?.("(display-mode: standalone)").matches;
    if (src === "play" || ref.startsWith("android-app://")) {
      sessionStorage.setItem(KEY_PLAY, "1");
      localStorage.setItem(KEY_PLAY, "1");
      return "play";
    }
    if (src === "msstore" || ref.startsWith("app-info://platform/microsoft-store")) {
      sessionStorage.setItem(KEY, "1");
      localStorage.setItem(KEY, "1");
      return "msstore";
    }
    if (sessionStorage.getItem(KEY_PLAY) === "1") return "play";
    if (sessionStorage.getItem(KEY) === "1") return "msstore";
    if (standalone && localStorage.getItem(KEY_PLAY) === "1") return "play";
    if (standalone && localStorage.getItem(KEY) === "1") return "msstore";
    return null;
  } catch {
    return null;
  }
};

export const storeKind: StoreKind | null = detect();
export const isStoreBuild: boolean = storeKind !== null;
/** Phone store apps (Google Play, App Store): no crypto wallets, no NFT swap, no token. */
export const isPlayBuild: boolean = storeKind === "play" || storeKind === "appstore";
/** The installed native app (Capacitor), not a website or a TWA/PWA. */
export const isNativeBuild: boolean = Capacitor.isNativePlatform();
/** Name of the store that takes the payment, for texts. */
export const storeName: string = storeKind === "play" ? "Google Play" : storeKind === "appstore" ? "App Store" : "Microsoft Store";
