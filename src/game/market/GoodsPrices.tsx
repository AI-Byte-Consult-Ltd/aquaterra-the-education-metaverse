import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Wheat } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Panel } from "@/game/bank/ui";
import { fetchMarket, type Crop, type FarmError } from "@/game/farm/api";
import { askFarm } from "@/game/farm/post";
import { farmStrings, goodName } from "@/game/farm/strings";
import { fill } from "@/game/ui/stepWords";
import type { GoodAverage, LandPriceList } from "./LandPrices";
import { goodsRows } from "./goodsRows";
import { priceWords } from "./priceWords";

const fmt = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The average price of every good: deals of the last 30 days, or the price the city pays when nobody traded it. */
export default function GoodsPrices() {
  const { language } = useLanguage();
  const w = priceWords(language);
  const fs = farmStrings(language);
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [averages, setAverages] = useState<GoodAverage[]>([]);
  const [error, setError] = useState<FarmError | null>(null);
  useEffect(() => {
    let live = true;
    void fetchMarket().then((r) => live && (r.ok ? setCrops(r.data.crops) : setError(r.error)));
    void askFarm<LandPriceList>({ action: "landprices" }).then((r) => live && setAverages(r?.goods ?? []));
    return () => {
      live = false;
    };
  }, []);

  return (
    <Panel title={w.goods} icon={Wheat}>
      <p className="text-xs text-muted-foreground">{w.note}</p>
      {error && <p className="text-sm text-destructive">{fs.errors[error]}</p>}
      {!crops && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {goodsRows(crops ?? [], averages, Object.keys(fs.sections)).map(({ section, rows }) => (
        <section key={section}>
          <h3 className="flex items-baseline justify-between gap-2 px-2 pb-1 pt-2 text-sm font-semibold">
            <span>{fs.sections[section]}</span>
            <span className="text-xs font-normal text-muted-foreground">{w.unit}</span>
          </h3>
          <ul className="sm:grid sm:grid-cols-2 sm:gap-x-4">
            {rows.map((r) => (
              <li key={r.key} className="border-t border-border">
                <Link to={`/market?good=${r.key}`} className="flex min-h-11 items-center justify-between gap-2 px-2 py-1.5 text-sm hover:bg-white/5">
                  <span className="min-w-0 font-medium">{goodName(fs, r.key)}</span>
                  <span className="shrink-0 text-end">
                    <span className={r.units ? "font-semibold text-amber-200" : "text-muted-foreground"}>{fmt(r.price)}</span>
                    <span className="block text-[11px] text-muted-foreground">{r.units ? fill(w.sold, r.units.toLocaleString("en")) : w.city}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Panel>
  );
}
