/*
 * The native shell around the game (Capacitor app for Google Play and the App Store).
 * Everything here is a no-op on the website.
 *  - offline play (offline.ts) and local reminders (notify.ts);
 *  - status bar and the system splash handed over to the full-screen world splash in index.html;
 *  - Android back button walks back through the game, and leaves the app from the first screen;
 *  - links to aquaterra.aibyteconsult.com open inside the app (Android App Links), other sites
 *    open in the system browser;
 *  - a short vibration when the server confirms an action (buy, build, harvest...);
 *  - the system share sheet instead of "copy link".
 */
import { Capacitor } from "@capacitor/core";
import { installOffline } from "./offline";
import { remindersFrom } from "./notify";
import { playGamesSoon } from "./playgames";
import { initPush } from "./push";

export const isNativeApp = Capacitor.isNativePlatform();
const SITE = "https://aquaterra.aibyteconsult.com";

/** Navigate inside the React router from outside React. */
const go = (path: string) => {
  if (!path.startsWith("/")) return;
  if (`${location.pathname}${location.search}` === path) return;
  history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));
};

const isOwn = (u: URL) => u.origin === location.origin || u.origin === SITE || u.hostname === "localhost";

const openExternal = async (url: string) => {
  try {
    const { Browser } = await import("@capacitor/browser");
    await Browser.open({ url });
  } catch {
    location.href = url;
  }
};

/** Vibrate briefly for what the server confirmed. */
export const hapticFor = (cue: string) => {
  if (!isNativeApp) return;
  if (cue !== "error") playGamesSoon();
  void import("@capacitor/haptics")
    .then(({ Haptics, ImpactStyle, NotificationType }) =>
      cue === "error"
        ? Haptics.notification({ type: NotificationType.Warning })
        : Haptics.impact({ style: cue === "coin" || cue === "purchase" ? ImpactStyle.Medium : ImpactStyle.Light }),
    )
    .catch(() => undefined);
};

/** System share sheet in the app; returns false on the website so callers fall back. */
export const nativeShare = async (data: { title?: string; text?: string; url?: string }): Promise<boolean> => {
  if (!isNativeApp) return false;
  try {
    const { Share } = await import("@capacitor/share");
    const url = data.url?.replace(location.origin, SITE);
    await Share.share({ ...data, url, dialogTitle: data.title });
    return true;
  } catch {
    return true; // dismissed: nothing else to do
  }
};

/*
 * Google Play's own rating window (In-App Review), once per install, after the resident's
 * second good moment (a harvest or collected income) and not on the first day.
 * Google decides whether it really shows; we never ask again ourselves.
 */
const REVIEW_MOMENTS = new Set(["harvest", "collect"]);
const REVIEW_KEY = "aq_review";
const maybeAskReview = async () => {
  try {
    const st = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}") as { first?: number; moments?: number; asked?: boolean };
    if (st.asked) return;
    st.first ??= Date.now();
    st.moments = (st.moments ?? 0) + 1;
    const ready = st.moments >= 2 && Date.now() - st.first > 864e5;
    if (ready) st.asked = true;
    localStorage.setItem(REVIEW_KEY, JSON.stringify(st));
    if (!ready) return;
    const { InAppReview } = await import("@capacitor-community/in-app-review");
    setTimeout(() => void InAppReview.requestReview().catch(() => undefined), 1500);
  } catch {
    /* never mind */
  }
};

/** First path the app opens. */
export const nativeStartPath = "/start";

export async function initNative() {
  if (!isNativeApp) return;
  // The app opens on the full-screen start screen, like the store apps.
  if (location.pathname === "/" || location.pathname === "/index.html") history.replaceState({}, "", nativeStartPath);

  await installOffline();
  try {
    const st = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}");
    if (!st.first) localStorage.setItem(REVIEW_KEY, JSON.stringify({ ...st, first: Date.now() }));
  } catch {
    /* private mode */
  }

  // Reminders from the resident's own farm and buildings; the Play rating window after good moments.
  const before = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const res = await before(input, init);
    try {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if ((url.includes("/webhook/aquaterra-farm") || url.includes("/webhook/aquaterra-build")) && typeof init?.body === "string") {
        const action = (JSON.parse(init.body) as { action?: string }).action ?? "";
        if (action === "me" && !res.headers.get("X-AQ-Saved-At"))
          res.clone().json().then((d) => remindersFrom(url, action, d)).catch(() => undefined);
      }
      if (url.includes("/webhook/aquaterra-") && typeof init?.body === "string") {
        const action = (JSON.parse(init.body) as { action?: string }).action ?? "";
        if (REVIEW_MOMENTS.has(action))
          res.clone().json().then((d: { ok?: boolean }) => d?.ok && void maybeAskReview()).catch(() => undefined);
      }
    } catch {
      /* never break a request */
    }
    return res;
  };

  // Links: own site stays in the app, the rest goes to the system browser.
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented) return;
      let u: URL;
      try {
        u = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (!/^https?:$/.test(u.protocol)) return; // mailto:, tel: are handled by the system
      if (isOwn(u)) {
        if (u.origin === SITE) {
          e.preventDefault();
          go(`${u.pathname}${u.search}${u.hash}`);
        }
        return;
      }
      e.preventDefault();
      void openExternal(u.href);
    },
    { capture: true },
  );
  const winOpen = window.open.bind(window);
  window.open = ((url?: string | URL, target?: string, features?: string) => {
    if (url) {
      try {
        const u = new URL(String(url), location.href);
        if (/^https?:$/.test(u.protocol) && !isOwn(u)) {
          void openExternal(u.href);
          return null;
        }
        if (u.origin === SITE) {
          go(`${u.pathname}${u.search}${u.hash}`);
          return null;
        }
      } catch {
        /* fall through */
      }
    }
    return winOpen(url, target, features);
  }) as typeof window.open;

  const [{ App }, { StatusBar, Style }, { LocalNotifications }] = await Promise.all([
    import("@capacitor/app"),
    import("@capacitor/status-bar"),
    import("@capacitor/local-notifications"),
  ]);

  StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
  if (Capacitor.getPlatform() === "android") StatusBar.setBackgroundColor({ color: "#070b16" }).catch(() => undefined);

  App.addListener("backButton", ({ canGoBack }) => {
    // an open list closes first, the page stays
    if (document.querySelector("[data-choice-sheet][data-state=open]")) {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      return;
    }
    const first = location.pathname === nativeStartPath || location.pathname === "/world";
    if (canGoBack && !first) history.back();
    else App.minimizeApp().catch(() => App.exitApp());
  }).catch(() => undefined);
  App.addListener("appUrlOpen", ({ url }) => {
    try {
      const u = new URL(url);
      if (u.origin === SITE) go(`${u.pathname}${u.search}${u.hash}`);
    } catch {
      /* ignore */
    }
  }).catch(() => undefined);
  void initPush(go).catch(() => undefined);
  playGamesSoon();
  App.addListener("resume", playGamesSoon).catch(() => undefined);

  LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
    const path = (notification.extra as { path?: string } | undefined)?.path;
    if (path) go(path);
  }).catch(() => undefined);
}

/** Fades out the full-screen world splash from index.html (native app only). */
export const hideSplash = () => {
  const el = document.getElementById("aq-splash");
  if (!el) return;
  el.style.opacity = "0";
  setTimeout(() => el.remove(), 600);
};
