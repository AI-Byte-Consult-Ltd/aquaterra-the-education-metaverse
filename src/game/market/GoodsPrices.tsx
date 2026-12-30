import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchMarket, type Crop, type FarmError } from "@/game/farm/api";
import { askFarm } from "@/game/farm/post";
import { farmStrings, goodLabel } from "@/game/farm/strings";
import ShopCard from "@/game/shop/ShopCard";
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
    <section className="mb-8">
      <h2 className="font-display text-xl font-extrabold text-white">{w.goods}</h2>
      <p className="mt-0.5 max-w-2xl text-sm text-sky-100/80">{w.note}</p>
      {error && <p className="mt-4 rounded-xl bg-white/10 p-4 text-sm">{fs.errors[error]}</p>}
      {!crops && !error && <Loader2 className="mx-auto my-8 h-8 w-8 animate-spin text-white" />}
      {goodsRows(crops ?? [], averages, Object.keys(fs.sections)).map(({ section, rows }) => (
        <section key={section} className="mt-5">
          <h3 className="flex items-baseline justify-between gap-2 font-display text-base font-extrabold text-amber-200">
            <span>{fs.sections[section]}</span>
            <span className="font-sans text-xs font-normal text-sky-100/80">{w.unit}</span>
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-6">
            {rows.map((r) => (
              <ShopCard key={r.key} pictures={[`good:${r.key}`]} name={goodLabel(fs, r.key)} to={`/market?good=${r.key}`}
                sub={<span className={r.units ? "" : "font-medium text-slate-500"}>{r.units ? fill(w.sold, r.units.toLocaleString("en")) : w.city}</span>}
                price={<>{fmt(r.price)} <span className="ms-1 text-[10px]">TIDE</span></>} />
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
