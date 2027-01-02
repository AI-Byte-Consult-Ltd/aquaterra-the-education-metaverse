import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bitcoin, Check, Coffee, CreditCard, Gem, HeartHandshake, Loader2, LogIn, MapPin, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyByCard, buyByCrypto, fetchFounders, holdFounder, type FounderSet, type FoundersAnswer, type Monument, type Pack } from "@/game/exchange/api";
import { exchangeStrings } from "@/game/exchange/strings";
import { buyStorePack, loadStorePacks, SET_SKU, settleStorePurchases } from "@/game/exchange/storeBilling";
import { foundersStrings } from "@/game/founders/strings";
import { MonumentArt, PostArt, SteleArt } from "@/game/founders/FounderArt";
import { HILLS_NAME, isHill, type AnyMonument } from "@/game/founders/hills";
import { hillStrings } from "@/game/founders/hillStrings";
import { PARK_NAME } from "@/game/founders/monuments";
import { monumentStrings, onHillsWords } from "@/game/founders/monumentStrings";
import { namesOn, type SteleId } from "@/game/founders/steles";
import HundredPanel from "@/game/hundred/HundredPanel";
import { forgetFounders } from "@/game/founders/useFounders";
import { uiStrings } from "@/game/ui/strings";
import { isStoreBuild } from "@/lib/storeBuild";
import { patronStrings } from "@/game/patrons/strings";

const eur = (c: number) => `€${(c / 100).toFixed(2)}`;
const coin = (m: number) => (m / 1e6).toLocaleString("en", { maximumFractionDigits: 2 });
const STELE: Record<FounderSet["tier"], SteleId> = { 1: "rome", 2: "egypt", 3: "washington", 4: "arch" };
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";

/** What stands before the pay buttons: a set, the arch or a monument. */
interface Item extends Pack { sku: string; open: boolean; held?: boolean; owned: boolean; monument?: boolean; soldOut?: boolean }

/**
 * The founder sets (server/founders/sets.sql) and the monuments of Expo Park and Expo Hills, each sold once (monuments.sql, hills.sql).
 * What still waits for a name is shown large; what has its owner is a small tile with the name of the supporter. On the website a set is a pack of the exchange (card or crypto,
 * followed on /wallet like any Tide purchase); in a store app it is a product of that store, with the store's price.
 */
export default function Founders() {
  const { language } = useLanguage();
  const t = foundersStrings(language);
  const tp = patronStrings(language);
  const tm = monumentStrings(language);
  const th = hillStrings(language);
  const words = (id: AnyMonument): [string, string] => (isHill(id) ? th.items[id] : tm.items[id]);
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

  const buyError = (e: keyof typeof te.errors) => (e === "founder_closed" ? tm.held : te.errors[e]);
  const payCard = async (pack: number) => {
    if (!session) return;
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy(`card${pack}`);
    const r = await buyByCard(session, pack);
    setBusy(null);
    if (!r.ok || !r.data.order.checkoutUrl) {
      tab?.close();
      void load();
      return void toast.error(r.ok ? te.errors.provider : buyError(r.error));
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
    if (!r.ok) {
      void load();
      return void toast.error(buyError(r.error));
    }
    toast.message(pack >= 11 ? tm.waiting : t.waitingCrypto);
    navigate("/wallet?pay=crypto");
  };
  const payStore = async (sku: string) => {
    if (!session) return;
    setBusy(sku);
    // one of a kind: keep it for this resident before the store takes the money
    const held = await holdFounder(session, sku);
    if (!held.ok) {
      setBusy(null);
      toast.error(held.error === "founder_closed" ? tm.held : te.errors[held.error]);
      return void load();
    }
    const r = await buyStorePack(session, sku);
    setBusy(null);
    if (typeof r === "string") {
      if (r !== "cancelled") toast.error(r === "starter_used" ? tm.held : te.store.errors[r]);
    } else {
      toast.success(!sku.startsWith("mon_") ? t.thanks : isHill(sku.slice(4)) ? onHillsWords(tm.thanks) : tm.thanks);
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

  const pay = (s: Item) => {
    if (s.owned) return <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300"><Check className="h-4 w-4" />{t.owned}</p>;
    if (!offer?.enabled) return <p className="text-sm text-amber-100/80">{t.notNow}</p>;
    if (s.held) return <p className="text-sm text-amber-100/80">{tm.held}</p>;
    if (s.soldOut) return <p className="text-sm font-semibold text-amber-100">{t.soldOut}</p>;
    if (!session)
      return (
        <Link to="/login?next=/founders" className={`${btn} w-full bg-amber-400 text-slate-950 hover:bg-amber-300`}>
          <LogIn className="h-4 w-4" />
          {uiStrings(language).signIn}
        </Link>
      );
    if (isStoreBuild) {
      const { sku } = s;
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
          <p className="text-sm text-amber-100">{s.monument ? tm.waiting : t.waitingCrypto}</p>
          <Link to="/wallet?pay=crypto" className={`${btn} w-full bg-white/10 text-white hover:bg-white/20`}><Wallet className="h-4 w-4" />{t.toWallet}</Link>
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

  const setItem = (s: FounderSet): Item => ({ ...s, sku: SET_SKU[s.tier], owned: owned(s), soldOut: (s.tier === 2 || s.tier === 3) && !!offer && offer.left <= 0 && !s.open });
  const isGone = (s: FounderSet) => !!s.single && !!s.sold;
  // an id this version does not know has no picture and no words: it is left out
  const places = [
    { at: PARK_NAME, title: tm.title, text: tm.text, see: tm.see, gets: tm.gets, list: (data?.monuments ?? []).filter((m) => m.id in tm.items) },
    { at: HILLS_NAME, title: HILLS_NAME, text: th.text, see: onHillsWords(tm.see), gets: tm.gets.map(onHillsWords), list: (data?.hills ?? []).filter((m) => isHill(m.id)) },
  ].filter((p) => p.list.length > 0);
  const namesAt = (s: FounderSet) => namesOn(STELE[s.tier], people, data?.friends ?? []);
  const priceOf = (sku: string, cents: number) => (isStoreBuild ? prices?.get(sku) : eur(cents));

  // the link of a monument on the map leads to its card here
  const { hash } = useLocation();
  useEffect(() => {
    if (data && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "center" });
  }, [data, hash]);

  const card = (key: string, art: ReactNode, name: string, price: string | undefined, gets: string[], item: Item, more?: ReactNode, text?: string) => (
    <section key={key} id={key} className="flex scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-b from-slate-800/80 to-slate-950">
      <div className="relative">{art}</div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-amber-100">{name}</h3>
          {price && <span className="shrink-0 font-display text-lg font-bold text-amber-300">{price}</span>}
        </div>
        {text && <p className="text-sm text-muted-foreground">{text}</p>}
        <ul className="flex-1 space-y-1.5 text-sm text-amber-50/95">
          {[...gets, `${item.tide.toLocaleString("en")} TIDE`].map((g) => (
            <li key={g} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />{g}</li>
          ))}
        </ul>
        {pay(item)}
        {more}
      </div>
    </section>
  );

  /** A thing with its owner: a small square like the harvest on the farm. */
  const tile = (key: string, art: ReactNode, name: string, who: string[]) => (
    <li key={key} title={[name, ...who].join(" · ")} className="overflow-hidden rounded-xl border border-amber-300/40 bg-slate-900/80">
      {art}
      <div className="p-2 text-center">
        <p className="line-clamp-2 text-[11px] leading-tight text-amber-100/80">{name}</p>
        {who.map((x) => <bdi key={x} className="mt-1 block truncate font-serif text-sm font-semibold italic text-amber-200">{x}</bdi>)}
      </div>
    </li>
  );
  const small = "block aspect-square w-full";
  const gone = [
    ...sets.filter(isGone).map((s) => tile(`set${s.tier}`, <SteleArt id={STELE[s.tier]} className={small} />, title[s.tier - 1], namesAt(s).map((x) => x.name))),
    ...places.flatMap((p) => p.list).filter((m) => m.sold).map((m) => tile(m.id, <MonumentArt id={m.id} className={small} />, words(m.id)[0], m.name ? [m.name] : [])),
  ];
  const monumentItem = (m: Monument): Item => ({ ...m, owned: m.mine, monument: true });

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
        <div className="space-y-6">
          {data.hundred && (
            <section id="wall2027" className="scroll-mt-20 rounded-2xl border border-amber-300/60 bg-gradient-to-b from-slate-800/80 to-slate-950 p-4 md:max-w-xl">
              <HundredPanel data={data.hundred} map />
            </section>
          )}
          {gone.length > 0 && (
            <section>
              <h2 className="mb-2 font-display text-lg font-bold text-amber-100">{tm.sold}</h2>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">{gone}</ul>
            </section>
          )}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {sets.filter((s) => !isGone(s)).map((s) => {
              const names = namesAt(s);
              return card(
                `set${s.tier}`,
                <>
                  <SteleArt id={STELE[s.tier]} className="block h-64 w-full" />
                  {s.tier !== 4 && <PostArt tier={s.tier} name={(player?.displayName ?? "").trim() || title[s.tier - 1]} className="pointer-events-none absolute bottom-1 end-1 h-20 w-36" />}
                </>,
                title[s.tier - 1],
                priceOf(SET_SKU[s.tier], s.eurCents),
                gets[s.tier - 1],
                setItem(s),
                <>
                  {s.tier === 2 && offer && offer.left > 0 && <p className="text-sm font-semibold text-amber-200">{t.left(offer.left, offer.seats)}</p>}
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
                </>,
              );
            })}
          </div>
          {places.map((p) => (
            <section key={p.at}>
              <h2 className="font-display text-xl font-bold text-amber-100">{p.title}</h2>
              <p className="mt-1 max-w-2xl text-sm text-amber-50/90">{p.text}</p>
              <Link to={`/world?at=${encodeURIComponent(p.at)}`} className={`${btn} mt-3 bg-white/10 text-white hover:bg-white/20`}><MapPin className="h-4 w-4 text-amber-300" />{p.see}</Link>
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {p.list.filter((m) => !m.sold).map((m) =>
                  card(m.id, <MonumentArt id={m.id} className="block h-64 w-full" />, words(m.id)[0], priceOf(m.sku, m.eurCents), p.gets, monumentItem(m), undefined, words(m.id)[1]))}
              </div>
            </section>
          ))}
          {/* Ko-fi patrons. The Ko-fi link stays out of store apps: their rules forbid payment links outside the store. */}
          <section>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-rose-100"><HeartHandshake className="h-5 w-5 text-rose-300" />{tp.title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-rose-50/90">{tp.text}</p>
            {(data.patrons?.list.length ?? 0) === 0 ? <p className="mt-2 text-xs text-muted-foreground">{tp.nobody}</p> : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.patrons!.list.map((p, i) => (
                  <li key={`${p.handle ?? p.name}-${i}`} className="rounded-full border border-rose-300/50 bg-rose-400/10 px-3 py-1 text-sm text-rose-100">
                    {p.name}{p.handle && <span className="ml-1 text-xs text-rose-200/70">@{p.handle}</span>}
                  </li>
                ))}
              </ul>
            )}
            {!isStoreBuild && (
              <>
                <a href="https://ko-fi.com/aquaterraworld" target="_blank" rel="noopener noreferrer" className={`${btn} mt-3 bg-rose-300 text-rose-950 hover:bg-rose-200`}><Coffee className="h-4 w-4" />Ko-fi</a>
                <p className="mt-2 max-w-2xl text-xs text-muted-foreground">{tp.how}</p>
              </>
            )}
          </section>
        </div>
      )}
    </Shell>
  );
}
