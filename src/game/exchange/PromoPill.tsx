import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Coins } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { uiStrings } from "@/game/ui/strings";
import { fetchExchange } from "./api";
import { readPromo, type TidePromo } from "./TidePromo";

/** A running Tide bonus in the news of the map. The event itself comes from the server (aquaterra_tide_promo_now()). */
export default function PromoPill({ hidden }: { hidden: boolean }) {
  const { language } = useLanguage();
  const [promo, setPromo] = useState<TidePromo | null>(null);
  useEffect(() => {
    let live = true;
    void fetchExchange(null).then((r) => live && r.ok && setPromo(readPromo(r.data.promo)));
    return () => {
      live = false;
    };
  }, []);
  if (!promo || hidden) return null;
  return (
    <Link to="/shop" className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-amber-300/70 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-amber-100 shadow-lg backdrop-blur">
      <Coins className="h-4 w-4 shrink-0 text-amber-300" />
      <span className="min-w-0">{uiStrings(language).promoTitle(promo.bonusPct)}</span>
    </Link>
  );
}
