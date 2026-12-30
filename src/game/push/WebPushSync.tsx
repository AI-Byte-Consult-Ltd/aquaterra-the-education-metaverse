import { useEffect } from "react";
import { useAccount } from "@/game/account/AccountContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { syncWebPush, webPushPermission } from "./webPush";

/** Keeps this browser's subscription linked to the signed-in resident. The question itself is on the map (PushBanner). */
const WebPushSync = () => {
  const { session } = useAccount();
  const { language } = useLanguage();
  useEffect(() => {
    if (session && webPushPermission() === "granted") void syncWebPush(session);
  }, [session, language]); // a new language links the browser again, so pushes come in it
  return null;
};

export default WebPushSync;
