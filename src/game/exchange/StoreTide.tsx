import { useCallback, useEffect, useState } from "react";
import { Coins, Gift, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { storeName } from "@/lib/storeBuild";
import TidePromoBanner, { promoBonus, type TidePromo } from "./TidePromo";
import { buyStorePack, loadStorePacks, settleStorePurchases, type StoreError, type StorePack } from "./storeBilling";

const ERR: Record<StoreError, string> = {
  unavailable: "Purchases are not available on this device.",
  store_off: "Tide packs are not on sale yet.",
  cancelled: "Purchase cancelled.",
  daily_limit: "Daily limit reached. Try again tomorrow.",
  session: "Please sign in again.",
  network: "Connection problem. If you were charged, your Tide arrives the next time you open the wallet.",
  token: "This purchase could not be confirmed. Please contact support.",
  pack: "This pack is not available.",
  pending: "Your payment is still being processed. Your Tide arrives as soon as it is confirmed.",
  starter_used: "You already have the Starter Pack. It is one per resident; Google refunds this payment within 3 days.",
};

/** Tide packs paid through the app store (Microsoft Store or Google Play). Shown only in store apps. */
const StoreTide = () => {
  const { session } = useAccount();
  const { refresh } = useEconomy();
  const [packs, setPacks] = useState<StorePack[] | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [locked, setLocked] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [promo, setPromo] = useState<TidePromo | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    const r = await loadStorePacks(session);
    if (typeof r === "string") {
      setPacks([]);
      return;
    }
    setPacks(r.packs);
    setEnabled(r.enabled);
    setLocked(r.locked);
    setNote(r.note);
    setPromo(r.promo);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    void (async () => {
      const n = await settleStorePurchases(session);
      if (n > 0) {
        toast.success("Your Tide purchase has arrived.");
        void refresh();
      }
      await load();
    })();
  }, [session, load, refresh]);

  if (!session) return null;

  const buy = async (p: StorePack) => {
    setBusy(p.sku);
    const r = await buyStorePack(session, p.sku);
    setBusy(null);
    if (typeof r === "string") {
      if (r !== "cancelled") toast.error(ERR[r]);
      return;
    }
    toast.success(`${((r.tide ?? p.tide) + promoBonus(promo, r.tide ?? p.tide)).toLocaleString("en")} TIDE added to your wallet.`);
    void refresh();
    void load();
  };

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card/80 p-5">
      <div className="flex items-center gap-2">
        <ShoppingBag className="h-5 w-5 text-cyan-300" />
        <h2 className="font-display text-lg font-bold">Get Tide</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Tide packs are paid securely through {storeName}. Tide from packs is spent inside the world on land, building, travel and more; it cannot be
        sent to other residents or sold.
      </p>
      <TidePromoBanner promo={promo} />
      {packs === null && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {packs && !enabled && <p className="text-sm text-muted-foreground">{ERR.store_off}</p>}
      {packs && enabled && packs.filter((p) => p.starter).map((p) => (
        <button
          key={p.sku}
          type="button"
          disabled={busy !== null || !p.price}
          onClick={() => void buy(p)}
          className="flex w-full items-center gap-3 rounded-xl border border-amber-300/50 bg-gradient-to-r from-amber-300/15 to-cyan-400/10 p-4 text-left transition hover:border-amber-200 disabled:opacity-50"
        >
          <Gift className="h-7 w-7 shrink-0 text-amber-300" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-amber-200">Starter Pack · one per resident</span>
            <span className="font-display text-2xl font-bold tabular-nums">{p.tide.toLocaleString("en")} <span className="text-sm text-cyan-300">TIDE</span></span>
            {promoBonus(promo, p.tide) > 0 && <span className="ml-2 text-xs font-semibold text-amber-300">+{promoBonus(promo, p.tide).toLocaleString("en")} bonus</span>}
          </span>
          <span className="shrink-0 rounded-lg bg-amber-300 px-3 py-1.5 text-sm font-bold text-amber-950">{busy === p.sku ? <Loader2 className="h-4 w-4 animate-spin" /> : p.price ?? "—"}</span>
        </button>
      ))}
      {packs && enabled && (
        <div className="grid gap-3 sm:grid-cols-3">
          {packs.filter((p) => !p.starter).map((p) => (
            <button
              key={p.sku}
              type="button"
              disabled={busy !== null || !p.price}
              onClick={() => void buy(p)}
              className="flex flex-col items-start gap-1 rounded-xl border border-cyan-400/30 bg-background/60 p-4 text-left transition hover:border-cyan-300 disabled:opacity-50"
            >
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground"><Coins className="h-3.5 w-3.5" />{p.label}</span>
              <span className="font-display text-2xl font-bold tabular-nums">{p.tide.toLocaleString("en")} <span className="text-sm text-cyan-300">TIDE</span></span>
              {promoBonus(promo, p.tide) > 0 && <span className="text-xs font-semibold text-amber-300">+{promoBonus(promo, p.tide).toLocaleString("en")} bonus</span>}
              <span className="text-sm font-semibold text-cyan-200">{busy === p.sku ? <Loader2 className="h-4 w-4 animate-spin" /> : p.price ?? "—"}</span>
            </button>
          ))}
        </div>
      )}
      {packs && enabled && note && <p className="text-xs text-muted-foreground">Prices are not available yet ({note}).</p>}
      {!!locked && <p className="text-xs text-muted-foreground">{locked.toLocaleString("en")} TIDE from packs are still to be spent in the world.</p>}
    </section>
  );
};

export default StoreTide;
