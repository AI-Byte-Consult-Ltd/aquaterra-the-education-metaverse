import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { askFarm } from "@/game/farm/post";
import { landKind } from "@/game/shop/art/land";
import Sticker from "@/game/shop/Sticker";
import { fill, stepWords } from "@/game/ui/stepWords";

export interface DistrictPrice { name: string; land: number | null; landN: number; state: number | null; water: number | null; waterN: number }
export interface GoodAverage { key: string; avg: number; units: number }
export interface LandPriceList { waterState: number | null; districts: DistrictPrice[]; goods?: GoodAverage[] }

const fmt = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Districts on the page before "All districts" is tapped: the goods stay near. */
const FEW = 8;

/** Districts where somebody sells, the most offers first. */
export const withOffers = (list: DistrictPrice[]) =>
  list.filter((d) => d.landN + d.waterN > 0).sort((a, b) => b.landN + b.waterN - (a.landN + a.waterN) || a.name.localeCompare(b.name));

/** The average price of a square metre in every district, land and water apart (server/agency/land_prices.sql). */
export default function LandPrices() {
  const w = stepWords(useLanguage().language);
  const [data, setData] = useState<LandPriceList | null>(null);
  const [all, setAll] = useState(false);
  useEffect(() => {
    let live = true;
    void askFarm<LandPriceList>({ action: "landprices" }).then((r) => live && setData(r));
    return () => {
      live = false;
    };
  }, []);
  if (!data) return null;

  const selling = withOffers(data.districts);
  const rows = all || selling.length === 0 ? data.districts : selling.slice(0, FEW);
  const line = (place: string, avg: number | null, n: number, state: number | null) => (
    <span className="flex items-baseline justify-between gap-1 px-2 py-1 leading-tight">
      <span className="min-w-0 text-start text-[11px] font-semibold text-[#17203a]">
        {place}
        {avg !== null && <span className="block text-[10px] font-bold text-[#0b7a4b]">{fill(w.sale, n)}</span>}
        {avg === null && state !== null && <span className="block text-[10px] font-medium text-slate-500">{w.state}</span>}
      </span>
      <span className={`shrink-0 font-display text-sm font-extrabold tabular-nums ${avg !== null ? "text-[#b45309]" : "text-slate-500"}`}>{avg !== null ? fmt(avg) : state !== null ? fmt(state) : "–"}</span>
    </span>
  );
  return (
    <section className="mb-8">
      <h2 className="flex items-baseline justify-between gap-2 font-display text-xl font-extrabold text-white">
        <span>{w.landTitle}</span>
        <span className="shrink-0 font-sans text-xs font-normal text-sky-100/80">{w.perM2}</span>
      </h2>
      <p className="mt-0.5 max-w-2xl text-sm text-sky-100/80">{w.landNote}</p>
      {selling.length === 0 && <p className="mt-2 text-sm">{w.none}</p>}
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-4">
        {rows.map((d) => (
          <div key={d.name} className="flex min-w-0 flex-col rounded-2xl border-[2.5px] border-[#17203a] bg-white shadow-[0_4px_0_rgba(5,12,32,0.55)]">
            <Sticker of={`land:${landKind(d.name)}`} className="h-24 w-full rounded-t-[13px] bg-gradient-to-b from-[#8fd0fb] to-[#e5f5ff] px-2 pt-2" />
            <h3 className="flex flex-1 items-center justify-center break-words px-1.5 py-1.5 text-center font-display text-sm font-extrabold leading-tight text-[#1450b8]">{d.name}</h3>
            <div className="divide-y divide-[#17203a]/15 rounded-b-[13px] border-t-[2.5px] border-[#17203a] bg-gradient-to-b from-[#fff3c9] to-[#ffe08a]">
              {line(w.land, d.land, d.landN, d.state)}
              {line(w.water, d.water, d.waterN, data.waterState)}
            </div>
          </div>
        ))}
      </div>
      {selling.length > 0 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-white/10 font-bold md:max-w-xs">
          {all ? w.showLess : w.showAll}
        </button>
      )}
    </section>
  );
}
