import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Gift } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchLandDrive, nextStep, type LandDrive } from "./api";
import { landDriveStrings, type LandDriveStrings } from "./strings";

/** The progress of New Year Land for the map and the menu; null while it is off. `key` changes after a purchase. */
export function useLandDrive(session: string | null, key: number): LandDrive | null {
  const [d, setD] = useState<LandDrive | null>(null);
  useEffect(() => {
    let stop = false;
    void fetchLandDrive(session).then((r) => {
      if (!stop && r.data) setD(r.data.on ? r.data : null);
    });
    return () => {
      stop = true;
    };
  }, [session, key]);
  return d;
}

/** How far the resident is, or the last day for guests and before the first plot. */
export const landDriveNote = (t: LandDriveStrings, d: LandDrive) => {
  const step = d.me && !d.me.out && d.me.count > 0 ? nextStep(d.steps, d.me.count) : null;
  return step ? t.left(step.need - d.me!.count) : t.kicker.split(" · ")[0];
};

/** The button on the map that leads to the rewards, shown to everyone while New Year Land runs. */
export function LandDrivePill({ data, hidden }: { data: LandDrive | null; hidden: boolean }) {
  const { language } = useLanguage();
  const t = landDriveStrings(language);
  if (!data || hidden) return null;
  return (
    <Link
      to="/newyear"
      className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-amber-200/70 bg-gradient-to-r from-emerald-800 to-emerald-600 px-3 py-1.5 text-start text-sm text-white shadow-lg"
    >
      <Gift className="h-4 w-4 shrink-0 text-amber-200" />
      <span className="min-w-0 leading-tight">
        <span className="block font-semibold">{t.title}</span>
        <span className="block text-xs text-emerald-50">{landDriveNote(t, data)}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-amber-200 rtl:rotate-180" />
    </Link>
  );
}
