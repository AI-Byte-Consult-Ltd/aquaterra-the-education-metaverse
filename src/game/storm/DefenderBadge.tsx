import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { fillAll } from "@/game/state/amendWords";
import { defenderStep, defenderWords } from "./defenderWords";

/** The title of a resident who held out storms; nothing before the first one. */
export function DefenderBadge({ storms }: { storms: number | null | undefined }) {
  const w = defenderWords(useLanguage().language);
  const step = defenderStep(storms ?? 0);
  if (!step) return null;
  return (
    <span title={fillAll(w.top.split(/[.。]/)[0], storms!)} className="inline-flex items-center gap-1 rounded-full border border-sky-300/60 bg-sky-400/10 px-2 py-0.5 text-xs font-semibold text-sky-100">
      <ShieldCheck className="h-3 w-3" />{w.names[step - 1]}
    </span>
  );
}
