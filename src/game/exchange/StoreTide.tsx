import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Coins, Gem, Gift, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { storeName } from "@/lib/storeBuild";
import { useLanguage } from "@/i18n/LanguageContext";
import { exchangeStrings } from "./strings";
import type { Language } from "@/i18n/translations";
import TidePromoBanner, { promoBonus, type TidePromo } from "./TidePromo";
import { buyStorePack, loadStorePacks, isSetSku, settleStorePurchases, WINTER_SKU, type StorePack } from "./storeBilling";
import { packStrings } from "./packs";
import PackArt from "./PackArt";
import Sticker from "@/game/shop/Sticker";
import { foundersStrings } from "@/game/founders/strings";
import { WINTER_END } from "@/game/winter/season";
import { accountLocale } from "@/game/account/strings";


/** The last day of the holidays, written the way of the language. */
export const lastDay = (language: Language, end = WINTER_END) =>
  new Date(end - 1000).toLocaleDateString(accountLocale(language), { day: "numeric", month: "long", timeZone: "UTC" });

/** Tide packs paid through the app store (Microsoft Store or Google Play). Shown only in store apps. */
const StoreTide = () => {
  const { session } = useAccount();
  const { refresh } = useEconomy();
  const { language } = useLanguage();
  const t = exchangeStrings(language).store;
  const tp = packStrings(language);
  const navigate = useNavigate();
  const ERR = t.errors;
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
        toast.success(t.arrived);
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
      if (r !== "cancelled") toast.error((p.sku === WINTER_SKU && tp.winterUsed.store(r)) || ERR[r]);
      return;
    }
    toast.success(t.added(((r.tide ?? p.tide) + promoBonus(promo, r.tide ?? p.tide)).toLocaleString("en")));
    if (p.starter) toast(tp.homeReady, { action: { label: tp.buildHome, onClick: () => navigate("/world") }, duration: 6000 });
    if (p.sku === WINTER_SKU) toast(tp.winterReady, { action: { label: tp.toDecor, onClick: () => navigate("/decor") }, duration: 6000 });
    void refresh();
    void load();
  };

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card/80 p-5">
      <div className="flex items-center gap-2">
        <ShoppingBag className="h-5 w-5 text-cyan-300" />
        <h2 className="font-display text-lg font-bold">{t.title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{t.intro(storeName)}</p>
      <TidePromoBanner promo={promo} />
      {packs === null && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {packs && !enabled && <p className="text-sm text-muted-foreground">{ERR.store_off}</p>}
      {packs && enabled && packs.filter((p) => p.starter).map((p) => (
        <button
          key={p.sku}
          type="button"
          disabled={busy !== null || !p.price}
          onClick={() => void buy(p)}
          className="flex w-full items-center gap-3 rounded-xl border border-amber-300/50 bg-gradient-to-r from-amber-300/15 to-cyan-400/10 p-4 text-start transition hover:border-amber-200 disabled:opacity-50"
        >
          <Gift className="h-7 w-7 shrink-0 text-amber-300" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-amber-200">{t.starter}</span>
            <span className="font-display text-2xl font-bold tabular-nums">{p.tide.toLocaleString("en")} <span className="text-sm text-cyan-300">TIDE</span></span>
            {promoBonus(promo, p.tide) > 0 && <span className="block text-xs font-semibold text-amber-300">{t.bonus(promoBonus(promo, p.tide).toLocaleString("en"))}</span>}
            <span className="mt-1 block text-sm font-semibold text-emerald-300">{tp.home}</span>
          </span>
          <span className="shrink-0 rounded-lg bg-amber-300 px-3 py-1.5 text-sm font-bold text-amber-950">{busy === p.sku ? <Loader2 className="h-4 w-4 animate-spin" /> : p.price ?? "—"}</span>
        </button>
      ))}
      {packs && enabled && packs.filter((p) => p.sku === WINTER_SKU).map((p) => (
        <button
          key={p.sku}
          type="button"
          disabled={busy !== null || !p.price}
          onClick={() => void buy(p)}
          className="w-full overflow-hidden rounded-xl border border-sky-300/50 bg-gradient-to-b from-sky-300/20 to-background/60 text-start transition hover:border-sky-200 disabled:opacity-50"
        >
          <PackArt className="block h-28 w-full" />
          <span className="flex items-center gap-3 p-4 pt-2">
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold uppercase tracking-wide text-sky-200">{tp.winterTitle}</span>
              <span className="font-display text-2xl font-bold tabular-nums">{p.tide.toLocaleString("en")} <span className="text-sm text-cyan-300">TIDE</span></span>
              {promoBonus(promo, p.tide) > 0 && <span className="block text-xs font-semibold text-amber-300">{t.bonus(promoBonus(promo, p.tide).toLocaleString("en"))}</span>}
              <span className="mt-1 block text-sm font-semibold text-emerald-300">{tp.winterItems}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{tp.winterUntil(lastDay(language))}</span>
            </span>
            <span className="shrink-0 rounded-lg bg-sky-300 px-3 py-1.5 text-sm font-bold text-sky-950">{busy === p.sku ? <Loader2 className="h-4 w-4 animate-spin" /> : p.price ?? "—"}</span>
          </span>
        </button>
      ))}
      {packs && enabled && (
        <div className="grid gap-3 sm:grid-cols-3">
          {packs.filter((p) => !p.starter && p.sku !== WINTER_SKU && !isSetSku(p.sku)).map((p, i) => (
            <button
              key={p.sku}
              type="button"
              disabled={busy !== null || !p.price}
              onClick={() => void buy(p)}
              className="flex flex-col items-start gap-1 rounded-xl border border-cyan-400/30 bg-background/60 p-4 text-start transition hover:border-cyan-300 disabled:opacity-50"
            >
              <Sticker of={`coins:${Math.min(3, i + 1)}`} className="mb-1 h-24 w-28" />
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground"><Coins className="h-3.5 w-3.5" />{p.label}</span>
              <span className="font-display text-2xl font-bold tabular-nums">{p.tide.toLocaleString("en")} <span className="text-sm text-cyan-300">TIDE</span></span>
              {promoBonus(promo, p.tide) > 0 && <span className="text-xs font-semibold text-amber-300">{t.bonus(promoBonus(promo, p.tide).toLocaleString("en"))}</span>}
              <span className="text-sm font-semibold text-cyan-200">{busy === p.sku ? <Loader2 className="h-4 w-4 animate-spin" /> : p.price ?? "—"}</span>
            </button>
          ))}
        </div>
      )}
      {packs && enabled && packs.some((p) => isSetSku(p.sku)) && (
        <Link to="/founders" className="flex min-h-12 items-center gap-3 rounded-xl border border-amber-300/50 bg-amber-300/10 px-4 text-sm font-semibold text-amber-100 hover:border-amber-200">
          <Gem className="h-5 w-5 shrink-0 text-amber-300" />
          {foundersStrings(language).toSets}
        </Link>
      )}
      {packs && enabled && note && <p className="text-xs text-muted-foreground">{t.noPrices(note)}</p>}
      {!!locked && <p className="text-xs text-muted-foreground">{t.locked(locked.toLocaleString("en"))}</p>}
    </section>
  );
};

export default StoreTide;
