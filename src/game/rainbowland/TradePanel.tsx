import { useCallback, useEffect, useState } from "react";
import { Coins, Dices, Loader2, Repeat } from "lucide-react";
import { toast } from "sonner";
import { btnMain, btnSoft } from "@/game/bank/ui";
import { exchangePlot, fetchTrade, sellToTreasury, type RainbowError, type TradeQuote } from "./api";
import type { RainbowStrings } from "./strings";

/**
 * My Rainbowland plot: sell it to the State Treasury for Tide, or exchange it for a random free plot
 * of the main continent (away from the capital unless asked) with an extra payment. Rules: trade.sql.
 * Each action asks for a second tap before it happens.
 */
const TradePanel = ({ token, session, t, onDone }: { token: number; session: string; t: RainbowStrings; onDone: () => void }) => {
  const [quote, setQuote] = useState<TradeQuote | null>(null);
  const [centre, setCentre] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [armed, setArmed] = useState<"sell" | "exchange" | null>(null);
  const [failed, setFailed] = useState<RainbowError | null>(null);

  const load = useCallback(async (withCentre: boolean) => {
    setBusy("quote");
    setArmed(null);
    const r = await fetchTrade(session, token, withCentre);
    setBusy(null);
    if (r.ok) {
      setQuote(r.data);
      setFailed(null);
    } else setFailed(r.error);
  }, [session, token]);
  useEffect(() => {
    void load(centre);
  }, [load, centre]);

  const sell = async () => {
    if (armed !== "sell") return setArmed("sell");
    setBusy("sell");
    const r = await sellToTreasury(session, token);
    setBusy(null);
    setArmed(null);
    if (!r.ok) return void toast.error(t.errors[r.error]);
    toast.success(t.sold(r.data.sold.tide));
    onDone();
  };

  const exchange = async () => {
    if (!quote?.offer) return;
    if (armed !== "exchange") return setArmed("exchange");
    setBusy("exchange");
    const r = await exchangePlot(session, token, quote.offer.plotId, centre);
    setBusy(null);
    setArmed(null);
    if (!r.ok) {
      toast.error(t.errors[r.error]);
      if (r.error === "taken") void load(centre);
      return;
    }
    toast.success(t.exchanged(r.data.exchanged.address));
    onDone();
  };

  if (failed && !quote) return <p className="text-xs text-muted-foreground">{t.errors[failed]}</p>;
  if (!quote) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
  const blocked = quote.block ? t.errors[quote.block as RainbowError] ?? quote.block : null;

  return (
    <div className="space-y-3 rounded-xl border border-border p-3">
      <p className="font-semibold">{t.tradeTitle}</p>
      {blocked && <p className="text-xs text-amber-200">{blocked}</p>}

      <div className="space-y-1.5">
        <p className="font-medium">{t.sellTitle}</p>
        <p className="text-xs text-muted-foreground">{t.sellText(quote.sellTide)}</p>
        {armed === "sell" && <p className="text-xs text-amber-200">{t.sellConfirm(quote.sellTide)}</p>}
        <button className={`${armed === "sell" ? btnMain : btnSoft} w-full`} disabled={!!busy || !!blocked} onClick={() => void sell()}>
          {busy === "sell" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coins className="h-4 w-4" />}
          {t.sellButton(quote.sellTide)}
        </button>
      </div>

      <div className="space-y-1.5">
        <p className="font-medium">{t.exchangeTitle}</p>
        <p className="text-xs text-muted-foreground">{t.exchangeText(quote.fee)}</p>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={centre} onChange={(e) => setCentre(e.target.checked)} />
          {t.centre}
        </label>
        {quote.offer ? (
          <div className="rounded-lg bg-muted/40 px-2 py-1.5 text-xs">
            <p className="font-medium">{t.offer(quote.offer.address, quote.offer.district)}</p>
            <p className="text-muted-foreground">{t.offerValue(quote.offer.price, quote.offer.tiles)}</p>
            <p className="text-amber-200">{t.extra(quote.offer.extra, quote.offer.duty)}</p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">{t.noOffer}</p>
        )}
        {armed === "exchange" && quote.offer && <p className="text-xs text-amber-200">{t.exchangeConfirm(quote.offer.address, quote.offer.total)}</p>}
        <div className="grid grid-cols-2 gap-2">
          <button className={btnSoft} disabled={!!busy} onClick={() => void load(centre)}>
            {busy === "quote" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Dices className="h-4 w-4" />}
            {t.reroll}
          </button>
          <button className={armed === "exchange" ? btnMain : btnSoft} disabled={!!busy || !!blocked || !quote.offer || quote.balance < (quote.offer?.total ?? 0)}
            onClick={() => void exchange()}>
            {busy === "exchange" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Repeat className="h-4 w-4" />}
            {t.exchangeButton(quote.offer?.total ?? 0)}
          </button>
        </div>
        {quote.offer && quote.balance < quote.offer.total && <p className="text-xs text-muted-foreground">{t.errors.insufficient}</p>}
      </div>
    </div>
  );
};

export default TradePanel;
