import { useEffect, useState } from "react";
import { Gift } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { uiStrings } from "@/game/ui/strings";

/** A Tide bonus event from the server (aquaterra_tide_promo_now(), server/promo/promo.sql). */
export interface TidePromo {
  id: number;
  title: string;
  bonusPct: number;
  startsAt: string;
  endsAt: string;
}

export const readPromo = (v: unknown): TidePromo | null => {
  const p = v as TidePromo | null;
  return p && typeof p.bonusPct === "number" && typeof p.endsAt === "string" && new Date(p.endsAt).getTime() > Date.now() ? p : null;
};

/** Extra Tide the server adds to a pack during the event (rounded down, as in SQL). */
export const promoBonus = (promo: TidePromo | null, tide: number) => (promo ? Math.floor((tide * promo.bonusPct) / 100) : 0);

export const timeLeft = (ms: number) => {
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return d > 0 ? `${d}d ${h}h` : `${h}h ${String(m % 60).padStart(2, "0")}m`;
};

/** Banner above the Tide packs while a bonus event runs. */
const TidePromoBanner = ({ promo }: { promo: TidePromo | null }) => {
  const [now, setNow] = useState(() => Date.now());
  const { language } = useLanguage();
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);
  if (!promo) return null;
  const ms = new Date(promo.endsAt).getTime() - now;
  if (ms <= 0) return null;
  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-300/50 bg-gradient-to-r from-amber-400/15 via-fuchsia-500/10 to-cyan-400/15 p-4">
      <Gift className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
      <div className="min-w-0">
        <div className="font-display font-bold text-amber-200">
          {language === "en" ? `${promo.title}: +${promo.bonusPct}% Tide` : uiStrings(language).promoTitle(promo.bonusPct)}
        </div>
        <p className="text-sm text-muted-foreground">
          {uiStrings(language).promo(promo.bonusPct, timeLeft(ms))}
        </p>
      </div>
    </div>
  );
};

export default TidePromoBanner;
