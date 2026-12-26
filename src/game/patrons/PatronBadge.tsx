import { HeartHandshake } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { patronStrings } from "./strings";

/** Rose badge beside the name of a resident who supported the world on Ko-fi (server/patrons/patrons.sql). */
export function PatronBadge({ on, className = "" }: { on: boolean | null | undefined; className?: string }) {
  const t = patronStrings(useLanguage().language);
  if (!on) return null;
  return (
    <span
      title={t.about}
      className={`inline-flex items-center gap-1 rounded-full border border-rose-300/60 bg-rose-400/10 px-2 py-0.5 text-xs font-semibold text-rose-200 ${className}`}
    >
      <HeartHandshake className="h-3 w-3" />
      {t.label}
    </span>
  );
}
