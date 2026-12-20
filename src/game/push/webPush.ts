/*
 * Browser push (standard Web Push with VAPID, no third-party SDK). The browser's subscription endpoint is
 * registered as a device with platform 'web' (n8n [77 PUBLIC] AquaTerra Push, server/push/webpush.sql).
 * The server sends empty pushes; public/sw.js then reads the notification text from [77] (push_inbox).
 * The native app uses Firebase Cloud Messaging instead (src/native/push.ts).
 */
import { isNativeApp } from "@/native/native";
import { currentLanguage } from "@/i18n/translations";

export const PUSH_ENDPOINT = "https://n8n.aibyteconsult.com/webhook/aquaterra-push";
/** Public half of the VAPID key; the private half lives only on the server (app_secrets). */
const VAPID_PUBLIC = "BHusoCqp6H1IjNprCDA5uQ2k5-gk_JmK4TSQa-qFeIZocUQBtdmM504BaASBxboyXdxpvDlXZvz7rx9lFD9B6ao";

export const webPushSupported = () =>
  !isNativeApp && typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export const webPushPermission = (): NotificationPermission | "unsupported" => (webPushSupported() ? Notification.permission : "unsupported");

const key = (b64: string) => {
  const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/** Pushes come in the language the player sees (chosen, or the phone's own on first run). */
const lang = () => currentLanguage();

const registration = async () => {
  const have = await navigator.serviceWorker.getRegistration("/");
  if (have) return have;
  return navigator.serviceWorker.register("/sw.js");
};

/** Subscribes this browser (permission must already be granted) and tells the server who it belongs to. */
export const syncWebPush = async (session: string): Promise<boolean> => {
  if (!webPushSupported() || Notification.permission !== "granted") return false;
  try {
    const reg = await registration();
    await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(VAPID_PUBLIC) }));
    const res = await fetch(PUSH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ action: "push_register", session, token: sub.endpoint, platform: "web", lang: lang() }),
    });
    return res.ok;
  } catch {
    return false;
  }
};

/** Asks for permission (call from a click) and subscribes. */
export const enableWebPush = async (session: string): Promise<boolean> => {
  if (!webPushSupported()) return false;
  const p = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
  return p === "granted" ? syncWebPush(session) : false;
};
