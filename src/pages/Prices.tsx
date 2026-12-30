import { Link } from "react-router-dom";
import { ChartNoAxesColumn, Store } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Shell } from "@/game/state/ui";
import GoodsPrices from "@/game/market/GoodsPrices";
import LandPrices from "@/game/market/LandPrices";
import { marketStrings } from "@/game/market/strings";
import { priceWords } from "@/game/market/priceWords";

/** /prices: average prices of land by district, harvest and resources on one page. */
const Prices = () => {
  const { language } = useLanguage();
  const w = priceWords(language);
  return (
    <Shell title={w.title} icon={ChartNoAxesColumn} back={{ to: "/world", label: marketStrings(language).backToWorld }} accent="text-amber-300">
      <p className="mb-4 max-w-2xl text-sm text-muted-foreground">{w.intro}</p>
      <div className="space-y-5">
        <LandPrices />
        <GoodsPrices />
        <Link to="/market" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-300/50 px-4 text-sm font-semibold text-emerald-200 hover:border-emerald-200">
          <Store className="h-4 w-4" />
          {w.market}
        </Link>
      </div>
    </Shell>
  );
};

export default Prices;
