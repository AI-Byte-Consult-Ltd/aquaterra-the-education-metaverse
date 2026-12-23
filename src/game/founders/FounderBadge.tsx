import { Gem } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";
import { foundersStrings } from "./strings";

/** The golden frame of a Keeper of the Light around their picture. */
export const GOLD_FRAME = "ring-[3px] ring-amber-300 shadow-[0_0_14px_2px_rgba(251,191,36,0.55)] outline outline-1 outline-offset-[3px] outline-amber-600";

/** The founder set of a resident beside their name; nothing without one. */
export function FounderBadge({ tier, n }: { tier: number; n?: number | null }) {
  const t = foundersStrings(useLanguage().language);
  if (tier < 1) return null;
  return (
    <Link to="/founders" className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-300/15 px-2 py-0.5 text-xs font-semibold text-amber-200 hover:bg-amber-300/25">
      <Gem className="h-3 w-3" />
      {t.sets.names[tier - 1]}
      {!!n && <span className="font-mono">#{n}</span>}
    </Link>
  );
}
