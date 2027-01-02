import { CloudSun } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { isleStrings } from "./isleStrings";

/** Mist Lifter: beside the name of everyone who gave anything to the bridge to Signal Isle (server/projects/isle-badge.sql). */
export function MistBadge({ on, className = "" }: { on: boolean | null | undefined; className?: string }) {
  const t = isleStrings(useLanguage().language);
  if (!on) return null;
  return (
    <span
      title={t.badgeAbout}
      className={`inline-flex items-center gap-1 rounded-full border border-sky-200/60 bg-gradient-to-r from-slate-300/20 to-amber-300/20 px-2 py-0.5 text-xs font-semibold text-sky-50 ${className}`}
    >
      <CloudSun className="h-3 w-3 text-amber-200" />
      {t.badge}
    </span>
  );
}
