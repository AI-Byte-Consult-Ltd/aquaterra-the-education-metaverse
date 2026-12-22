/*
 * Push notifications from the server (native app, Firebase Cloud Messaging on Android).
 * After sign-in the device's token goes to n8n [77 PUBLIC] AquaTerra Push (server/push/push.sql);
 * on sign-out it is removed. The server sends: Tide received, the Star Caravan arrives, a storm starts.
 * A tap opens the page named in the message's data.path. While the app is open, the same note is
 * shown as a local notification, since Android does not show pushes for an app in the foreground.
 */
import { Capacitor } from "@capacitor/core";
import { currentLanguage } from "@/i18n/translations";

export const PUSH_ENDPOINT = "https://n8n.aibyteconsult.com/webhook/aquaterra-push";
const ACCOUNT_KEY = "aquaterra-account";
const TOKEN_KEY = "aq_push_token";

const session = (): string | null => {
  try {
    const s = (JSON.parse(localStorage.getItem(ACCOUNT_KEY) || "null") as { session?: string } | null)?.session;
    return s && /^[a-f0-9]{64}$/.test(s) ? s : null;
  } catch {
    return null;
  }
};
/** Pushes come in the language the player sees (chosen, or the phone's own on first run). */
const lang = () => currentLanguage();
const post = (body: Record<string, unknown>) =>
  fetch(PUSH_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) }).catch(() => undefined);

let registeredFor: string | null = null;

/** The phone's own question comes after a tap (askNativePush), or by itself from the second day on. */
const FIRST_OPEN = "aq_first_open";
const secondDay = () => {
  try {
    const at = Number(localStorage.getItem(FIRST_OPEN));
    if (!at) localStorage.setItem(FIRST_OPEN, String(Date.now()));
    return !!at && Date.now() - at > 20 * 3600_000;
  } catch {
    return false;
  }
};
const pushPlugin = async () => (await import("@capacitor/push-notifications")).PushNotifications;

/** ask: the phone can still ask; on or off: it has been answered. */
export const nativePushState = async (): Promise<"on" | "off" | "ask"> => {
  if (Capacitor.getPlatform() !== "android") return "off";
  const { receive } = await (await pushPlugin()).checkPermissions().catch(() => ({ receive: "denied" as const }));
  return receive === "granted" ? "on" : receive === "denied" ? "off" : "ask";
};
export const askNativePush = async (): Promise<boolean> => {
  await register(true).catch(() => undefined);
  return (await nativePushState()) === "on";
};

const register = async (ask = false) => {
  const s = session();
  // a new language re-registers too, so the server sends pushes in it
  const key = s ? `${s}:${lang()}` : null;
  if (!s || registeredFor === key) return;
  const PushNotifications = await pushPlugin();
  let p = await PushNotifications.checkPermissions();
  if ((ask || secondDay()) && (p.receive === "prompt" || p.receive === "prompt-with-rationale")) p = await PushNotifications.requestPermissions();
  if (p.receive !== "granted") return;
  registeredFor = key;
  await PushNotifications.register();
};

const unregister = async () => {
  const token = localStorage.getItem(TOKEN_KEY);
  registeredFor = null;
  if (token) {
    void post({ action: "push_unregister", token });
    localStorage.removeItem(TOKEN_KEY);
  }
};

export async function initPush(go: (path: string) => void) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return; // iOS: APNs key first
  const [{ PushNotifications }, { LocalNotifications }] = await Promise.all([
    import("@capacitor/push-notifications"),
    import("@capacitor/local-notifications"),
  ]);
  await PushNotifications.createChannel({
    id: "world",
    name: "AquaTerra World",
    description: "Tide received, the Star Caravan, storms",
    importance: 4,
    lightColor: "#22d3ee",
  }).catch(() => undefined);

  await PushNotifications.addListener("registration", ({ value }) => {
    const s = session();
    if (!s) return;
    localStorage.setItem(TOKEN_KEY, value);
    void post({ action: "push_register", session: s, token: value, platform: "android", lang: lang() });
  });
  await PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
    const path = (notification.data as { path?: string } | undefined)?.path;
    if (path) go(path);
  });
  await PushNotifications.addListener("pushNotificationReceived", (n) => {
    void LocalNotifications.schedule({
      notifications: [{
        id: Math.floor(Date.now() % 2e9),
        title: n.title ?? "AquaTerra World",
        body: n.body ?? "",
        smallIcon: "ic_stat_aquaterra",
        iconColor: "#22d3ee",
        channelId: "world",
        extra: { path: (n.data as { path?: string } | undefined)?.path },
      }],
    }).catch(() => undefined);
  });

  void register().catch(() => undefined);
  // sign-in and sign-out happen in the app; the account is kept in localStorage
  const check = () => (session() ? void register().catch(() => undefined) : void unregister());
  window.addEventListener("storage", check);
  window.addEventListener("focus", check);
  setInterval(check, 15000);
}
