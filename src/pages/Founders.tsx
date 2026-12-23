import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bitcoin, Check, CreditCard, Gem, Loader2, LogIn, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyByCard, buyByCrypto, fetchFounders, type FounderSet, type FoundersAnswer } from "@/game/exchange/api";
import { exchangeStrings } from "@/game/exchange/strings";
import { buyStorePack, loadStorePacks, SET_SKU, settleStorePurchases } from "@/game/exchange/storeBilling";
import { foundersStrings } from "@/game/founders/strings";
import { PostArt, SteleArt } from "@/game/founders/FounderArt";
import { namesOn, type SteleId } from "@/game/founders/steles";
import { forgetFounders } from "@/game/founders/useFounders";
import { uiStrings } from "@/game/ui/strings";
import { isStoreBuild } from "@/lib/storeBuild";

const eur = (c: number) => `€${(c / 100).toFixed(2)}`;
const coin = (m: number) => (m / 1e6).toLocaleString("en", { maximumFractionDigits: 2 });
const STELE: Record<FounderSet["tier"], SteleId> = { 1: "rome", 2: "egypt", 3: "washington", 4: "arch" };
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";

/**
 * The three founder sets and the arch, which stands beside them (server/founders/sets.sql). On the website a set is a pack of the exchange (card or crypto,
 * followed on /wallet like any Tide purchase); in a store app it is a product of that store, with the store's price.
 */
export default function Founders() {
  const { language } = useLanguage();
  const t = foundersStrings(language);
  const te = exchangeStrings(language);
  const { session, player } = useAccount();
  const navigate = useNavigate();
  const [data, setData] = useState<FoundersAnswer | null>(null);
  const [prices, setPrices] = useState<Map<string, string> | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetchFounders(session);
    if (!r.ok) return setFailed(true);
    setData(r.data);
  }, [session]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!isStoreBuild || !session) return;
    let live = true;
    void (async () => {
      // a set paid earlier whose answer was lost arrives now
      if ((await settleStorePurchases(session)) > 0) void load();
      const r = await loadStorePacks(session);
      if (live) setPrices(new Map(typeof r === "string" || !r.enabled ? [] : r.packs.flatMap((p) => (p.price ? [[p.sku, p.price]] : []))));
    })();
    return () => {
      live = false;
    };
  }, [session, load]);

  const payCard = async (pack: number) => {
    if (!session) return;
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy(`card${pack}`);
    const r = await buyByCard(session, pack);
    setBusy(null);
    if (!r.ok || !r.data.order.checkoutUrl) {
      tab?.close();
      return void toast.error(r.ok ? te.errors.provider : te.errors[r.error]);
    }
    if (tab) tab.location.href = r.data.order.checkoutUrl;
    else window.location.assign(r.data.order.checkoutUrl);
    forgetFounders();
    // the wallet waits for the payment and shows it arriving
    navigate(`/wallet?order=${r.data.order.id}`);
  };
  const payCrypto = async (pack: number, c: "usdt" | "cro") => {
    if (!session) return;
    setBusy(c + pack);
    const r = await buyByCrypto(session, pack, c);
    setBusy(null);
    if (!r.ok) return void toast.error(te.errors[r.error]);
    toast.message(t.waitingCrypto);
    navigate("/wallet");
  };
  const payStore = async (sku: string) => {
    if (!session) return;
    setBusy(sku);
    const r = await buyStorePack(session, sku);
    setBusy(null);
    if (typeof r === "string") {
      if (r !== "cancelled") toast.error(r === "starter_used" ? t.owned : te.store.errors[r]);
    } else {
      toast.success(t.thanks);
      forgetFounders();
    }
    void load();
  };

  const offer = data?.founders;
  const people = data?.people ?? [];
  const tier = offer?.tier ?? 0;
  const gets = [t.sets.friend, t.sets.citizen, t.sets.keeper, [t.archGet]];
  const title = [...t.sets.names, t.steles.arch.name];
  const sets = [...(offer?.sets ?? []), ...(offer?.archSet ? [offer.archSet] : [])];
  const owned = (s: FounderSet) => (s.tier === 4 ? !!offer?.arch : tier >= s.tier);

  const pay = (s: FounderSet) => {
    if (owned(s)) return <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300"><Check className="h-4 w-4" />{t.owned}</p>;
    if (!offer?.enabled) return <p className="text-sm text-amber-100/80">{t.notNow}</p>;
    if ((s.tier === 2 || s.tier === 3) && offer.left <= 0 && !s.open) return <p className="text-sm font-semibold text-amber-100">{t.soldOut}</p>;
    if (!session)
      return (
        <Link to="/login?next=/founders" className={`${btn} w-full bg-amber-400 text-slate-950 hover:bg-amber-300`}>
          <LogIn className="h-4 w-4" />
          {uiStrings(language).signIn}
        </Link>
      );
    if (isStoreBuild) {
      const sku = SET_SKU[s.tier];
      const price = prices?.get(sku);
      if (prices && !price) return <p className="text-sm text-amber-100/80">{t.notNow}</p>;
      return (
        <button type="button" disabled={busy !== null || !price} onClick={() => void payStore(sku)} className={`${btn} w-full bg-amber-400 text-base text-slate-950 hover:bg-amber-300`}>
          {busy === sku || !price ? <Loader2 className="h-4 w-4 animate-spin" /> : price}
        </button>
      );
    }
    if (!s.open)
      return (
        <div className="space-y-2">
          <p className="text-sm text-amber-100">{t.waitingCrypto}</p>
          <Link to="/wallet" className={`${btn} w-full bg-white/10 text-white hover:bg-white/20`}><Wallet className="h-4 w-4" />{t.toWallet}</Link>
        </div>
      );
    return (
      <div className="space-y-2">
        <button type="button" disabled={busy !== null} onClick={() => void payCard(s.pack)} className={`${btn} w-full bg-amber-400 text-slate-950 hover:bg-amber-300`}>
          {busy === `card${s.pack}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
          {t.payCard(eur(s.eurCents))}
        </button>
        <div className="flex gap-2">
          {([["usdt", s.usdtMicro, "USDT"], ["cro", s.croMicro, "CRO"]] as const).map(([c, m, label]) => m && (
            <button key={c} type="button" disabled={busy !== null} onClick={() => void payCrypto(s.pack, c)} className={`${btn} flex-1 bg-white/10 px-2 text-xs text-white hover:bg-white/20`}>
              {busy === c + s.pack ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bitcoin className="h-3.5 w-3.5 shrink-0" />}
              {coin(m)} {label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Shell title={t.title} icon={Gem} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-300/50 bg-gradient-to-br from-slate-900 via-indigo-950 to-amber-950/70 p-5">
        <p className="text-xs uppercase tracking-[0.25em] text-amber-200/80">{t.kicker}</p>
        <h2 className="mt-1 text-2xl font-bold text-amber-50">{t.headline}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        <p className="mt-2 max-w-2xl text-sm font-semibold text-emerald-200">{t.beauty}</p>
        {!!offer?.mine && <p className="mt-3 rounded-xl bg-amber-400/20 p-3 text-sm font-semibold text-amber-100">{t.mine(offer.mine)}</p>}
      </section>

      {!data ? (
        failed ? <p className="text-sm">{t.failed}</p> : <Loader2 className="h-6 w-6 animate-spin text-amber-200" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {sets.map((s) => {
            const names = namesOn(STELE[s.tier], people, data.friends ?? []);
            const price = isStoreBuild ? prices?.get(SET_SKU[s.tier]) : eur(s.eurCents);
            return (
              <section key={s.tier} className="flex flex-col overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-b from-slate-800/80 to-slate-950">
                <div className="relative">
                  <SteleArt id={STELE[s.tier]} className="block h-64 w-full" />
                  {s.tier !== 4 && <PostArt tier={s.tier} name={(player?.displayName ?? "").trim() || title[s.tier - 1]} className="pointer-events-none absolute bottom-1 end-1 h-20 w-36" />}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-amber-100">{title[s.tier - 1]}</h3>
                    {price && <span className="shrink-0 font-display text-lg font-bold text-amber-300">{price}</span>}
                  </div>
                  <ul className="flex-1 space-y-1.5 text-sm text-amber-50/95">
                    {[...gets[s.tier - 1], `${s.tide.toLocaleString("en")} TIDE`].map((g) => (
                      <li key={g} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />{g}</li>
                    ))}
                  </ul>
                  {s.tier === 2 && offer && offer.left > 0 && <p className="text-sm font-semibold text-amber-200">{t.left(offer.left, offer.seats)}</p>}
                  {pay(s)}
                  <div className="border-t border-border/60 pt-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-amber-200/80">{t.steles[STELE[s.tier]].name}</h4>
                    {names.length === 0 ? <p className="mt-1 text-xs text-muted-foreground">{t.nobody}</p> : (
                      <ol className="mt-1.5 flex flex-wrap gap-1.5">
                        {names.map((x) => (
                          <li key={x.handle ?? x.name} className="inline-flex max-w-full items-center gap-1 rounded-md bg-amber-400/15 px-2 py-1 text-xs text-amber-50">
                            {s.tier === 2 && !!x.n && <span className="font-mono text-amber-300">#{x.n}</span>}
                            <bdi className="truncate">{x.name}</bdi>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
