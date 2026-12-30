import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Panel } from "@/game/bank/ui";
import { askFarm } from "@/game/farm/post";
import { fill, stepWords } from "@/game/ui/stepWords";

export interface DistrictPrice { name: string; land: number | null; landN: number; state: number | null; water: number | null; waterN: number }
export interface GoodAverage { key: string; avg: number; units: number }
export interface LandPriceList { waterState: number | null; districts: DistrictPrice[]; goods?: GoodAverage[] }

const fmt = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
  const rows = all || selling.length === 0 ? data.districts : selling;
  const cell = (avg: number | null, n: number, state: number | null) => (
    <td className="px-2 py-2 text-right align-top">
      {avg !== null ? (
        <>
          <span className="font-semibold text-amber-200">{fmt(avg)}</span>
          <span className="block text-[11px] text-muted-foreground">{fill(w.sale, n)}</span>
        </>
      ) : state !== null ? (
        <>
          <span className="text-muted-foreground">{fmt(state)}</span>
          <span className="block text-[11px] text-muted-foreground/80">{w.state}</span>
        </>
      ) : "–"}
    </td>
  );
  return (
    <Panel title={w.landTitle} icon={MapPin}>
      <p className="text-xs text-muted-foreground">{w.landNote}</p>
      {selling.length === 0 && <p className="text-sm text-muted-foreground">{w.none}</p>}
      <div className="max-h-96 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
            <tr>
              <th className="px-2 py-1 text-start font-normal">{w.perM2}</th>
              <th className="px-2 py-1 text-right font-medium">{w.land}</th>
              <th className="px-2 py-1 text-right font-medium">{w.water}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.name} className="border-t border-border">
                <td className="px-2 py-2 align-top font-medium">{d.name}</td>
                {cell(d.land, d.landN, d.state)}
                {cell(d.water, d.waterN, data.waterState)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selling.length > 0 && (
        <button type="button" onClick={() => setAll(!all)} className="min-h-9 text-sm font-semibold text-emerald-200 hover:underline">{all ? w.showLess : w.showAll}</button>
      )}
    </Panel>
  );
}
