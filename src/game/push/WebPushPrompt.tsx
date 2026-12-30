import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Bell, X } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { firstDayBusy } from "@/game/firstday/api";
import { uiStrings } from "@/game/ui/strings";
import { CARD_DISMISSED as DISMISSED } from "./quiet";
import { enableWebPush, syncWebPush, webPushPermission } from "./webPush";

/**
 * Browser notifications: keeps this browser's subscription linked to the signed-in resident, and once
 * offers to turn notifications on (a small card in the game; the browser asks only after the click).
 */
const WebPushPrompt = () => {
  const { session } = useAccount();
  const { language } = useLanguage();
  const t = uiStrings(language).webPush;
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  // the map has its own banner (PushBanner)
  const inGame = pathname !== "/" && pathname !== "/world" && !pathname.startsWith("/start");

  useEffect(() => {
    if (!session) return;
    const p = webPushPermission();
    if (p === "granted") {
      void syncWebPush(session);
      return;
    }
    if (p !== "default" || !inGame) return;
    try {
      if (localStorage.getItem(DISMISSED)) return;
    } catch {
      return;
    }
    // the first minutes ask on their own card
    const id = window.setInterval(() => {
      if (firstDayBusy()) return;
      window.clearInterval(id);
      if (webPushPermission() === "default") setShow(true);
    }, 9000);
    return () => {
      window.clearInterval(id);
      setShow(false);
    };
  }, [session, inGame, language]); // a new language re-links the browser, so pushes come in it

  if (!show || !session) return null;
  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {
      /* private mode */
    }
  };
  const turnOn = async () => {
    setBusy(true);
    const ok = await enableWebPush(session);
    setBusy(false);
    close();
    if (ok) toast.success(t.on);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-cyan-400/40 bg-slate-950/95 p-4 shadow-2xl backdrop-blur">
      <button type="button" onClick={close} className="absolute end-2 top-2 rounded p-1 text-muted-foreground hover:text-foreground" aria-label={t.close}>
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3">
        <Bell className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
        <div className="space-y-2">
          <div className="font-display font-bold">{t.title}</div>
          <p className="text-sm text-muted-foreground">{t.body}</p>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => void turnOn()} className="rounded-lg bg-cyan-500 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50">
              {t.turnOn}
            </button>
            <button type="button" onClick={close} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">
              {t.notNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebPushPrompt;
