import { Sparkles } from "lucide-react";
import type { Player } from "./api";
import { useLanguage } from "@/i18n/LanguageContext";
import { uiStrings } from "@/game/ui/strings";

/** Everyone who settled in AquaTerra before 2027 (Sofia time) is a First Resident (server/firstres/first_residents.sql). */
export const FIRST_RESIDENTS_UNTIL = Date.parse("2027-01-01T00:00:00+02:00");

export const isFirstResident = (p: Player | null | undefined) =>
  !!p?.createdAt && Date.parse(p.createdAt) < FIRST_RESIDENTS_UNTIL;

/** Teal badge on the profile: First Resident status, with the first-purchase gift in its hint. */
const FirstResidentBadge = ({ player, className = "" }: { player: Player | null | undefined; className?: string }) => {
  const t = uiStrings(useLanguage().language).firstResident;
  if (!isFirstResident(player)) return null;
  return (
    <span
      title={t.about}
      className={`inline-flex items-center gap-1 rounded-full border border-cyan-300/60 bg-cyan-400/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 ${className}`}
    >
      <Sparkles className="h-3 w-3" />
      {t.label}
    </span>
  );
};

export default FirstResidentBadge;
