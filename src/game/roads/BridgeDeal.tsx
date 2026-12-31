import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Road } from "./api";
import { bridgeStrings } from "./bridgeStrings";
import { roadsStrings } from "./strings";

interface Props {
  road: Road;
  /** TIDE the resident may spend on it; null: not signed in. */
  balance: number | null;
  busy: boolean;
  onBuy: () => void;
}

/** The Bridge to Terra Incognita as a property: owner, toll, income, and the purchase in two steps (it is dear). */
export function BridgeDeal({ road, balance, busy, onBuy }: Props) {
  const { language } = useLanguage();
  const t = bridgeStrings(language);
  const tr = roadsStrings(language);
  const [sure, setSure] = useState(false);
  const main = "flex min-h-10 w-full items-center justify-center rounded-md bg-amber-400 px-3 py-2 text-sm font-semibold text-black hover:bg-amber-300 disabled:opacity-50";
  return (
    <div className="space-y-2 text-sm">
      <p className="text-muted-foreground">{t.intro}</p>
      <p>
        {tr.owner}: <span className="font-semibold">{road.mine ? tr.yoursShort : road.owner ?? tr.stateOwned}</span>
        {!road.owner && <span className="text-amber-200"> · {t.forSale}</span>}
      </p>
      {road.fare != null && road.income != null && <p>{t.crossing(road.fare, road.income)}</p>}
      <p className="text-xs text-muted-foreground">{t.crossings(road.trips, road.revenue)}</p>
      {road.mine && <p className="font-medium text-emerald-300">{t.yours}</p>}
      {!road.owner && (
        <>
          <p className="text-xs text-muted-foreground">{t.noWear}</p>
          {balance === null ? (
            <Link to="/login" className={main}>{t.signIn} · {tr.tide(road.price)}</Link>
          ) : balance < road.price ? (
            <>
              <p className="font-semibold">{tr.price}: {tr.tide(road.price)}</p>
              <p className="text-xs text-amber-200">{t.short(road.price - balance)}</p>
              <Link to="/shop" className={main}>{t.getTide}</Link>
            </>
          ) : sure ? (
            <>
              <p className="text-xs text-amber-200">{t.sure}</p>
              <div className="flex gap-2">
                <button className={main} disabled={busy} onClick={onBuy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : t.confirm(road.price)}
                </button>
                <button className="min-h-10 rounded-md border border-border px-3 text-sm hover:bg-muted" disabled={busy} onClick={() => setSure(false)}>{t.cancel}</button>
              </div>
            </>
          ) : (
            <button className={main} onClick={() => setSure(true)}>{t.buy(road.price)}</button>
          )}
        </>
      )}
    </div>
  );
}
