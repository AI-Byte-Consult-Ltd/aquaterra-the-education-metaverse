import { WifiOff } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useOffline } from "./offline";
import { nativeStrings } from "./strings";

/** Native app only: a slim notice while there is no network. */
const OfflineBanner = () => {
  const { online, savedAt } = useOffline();
  const { language } = useLanguage();
  if (online) return null;
  const t = nativeStrings(language);
  const when = savedAt ? new Date(savedAt).toLocaleString(language, { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" }) : null;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 z-[100] flex justify-center px-3"
      style={{ top: "calc(env(safe-area-inset-top, 0px) + 6px)" }}
    >
      <div className="flex max-w-md items-start gap-2 rounded-xl border border-amber-300/40 bg-slate-950/90 px-3 py-2 text-xs text-amber-100 shadow-lg backdrop-blur">
        <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <span>
          <b>{t.offline}</b> · {when ? t.savedAt(when) : t.noSaved}. {t.actions}
        </span>
      </div>
    </div>
  );
};

export default OfflineBanner;
