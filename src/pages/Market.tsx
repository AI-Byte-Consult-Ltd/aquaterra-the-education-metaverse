import { useCallback, useEffect, useMemo, useState, type ComponentType } from "react";
import { isStoreBuild, isPlayBuild } from "@/lib/storeBuild";
import { Link, useSearchParams } from "react-router-dom";
import { Anchor, Building2, Coins, Loader2, Search, Sprout, Store, Tent, TrendingDown, TrendingUp, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { Panel, btnMain, btnSoft, inputBase } from "@/game/bank/ui";
import {
  cancelOrder, fetchBook, fetchMarket, fetchMyFarm, placeOrder,
  type Book, type Crop, type FarmError, type Market as MarketView, type MyFarm, type Result,
} from "@/game/farm/api";
import { farmStrings, goodName } from "@/game/farm/strings";
import { marketStrings } from "@/game/market/strings";
import Barter from "@/game/agency/Barter";
import LandPrices from "@/game/market/LandPrices";

/** A holiday crop out of its season is still sold with the harvest. */
const sectionOf = (c: Crop) => (c.source === "season" ? "farm" : c.source ?? "farm");
const fmt = (v: number | null | undefined) => (v === null || v === undefined ? "–" : v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 }));

/** Colour of each part of the market: chips, cards and the selected ring. */
const SECTION_TONE: Record<string, string> = {
  farm: "border-emerald-300/60 bg-emerald-400/15 text-emerald-100",
  industry: "border-orange-300/60 bg-orange-400/15 text-orange-100",
  craft: "border-amber-300/60 bg-amber-400/15 text-amber-100",
  orbit: "border-indigo-300/60 bg-indigo-400/15 text-indigo-100",
};

/** Depth bars of one side of the book. */
function Side({ rows, max, tone, onPick, empty }: { rows: [number, number][]; max: number; tone: "ask" | "bid"; onPick: (p: number) => void; empty: string }) {
  if (rows.length === 0) return <p className="text-xs text-muted-foreground">{empty}</p>;
  return (
    <div className="space-y-0.5">
      {rows.slice(0, 8).map(([p, q]) => (
        <button key={p} type="button" onClick={() => onPick(p)} className="relative flex w-full justify-between overflow-hidden rounded px-1.5 py-0.5 text-xs hover:ring-1 hover:ring-white/30">
          <span className={`absolute inset-y-0 right-0 ${tone === "ask" ? "bg-rose-400/20" : "bg-emerald-400/20"}`} style={{ width: `${Math.max(6, (q / max) * 100)}%` }} />
          <span className={`relative font-semibold ${tone === "ask" ? "text-rose-200" : "text-emerald-200"}`}>{fmt(p)}</span>
          <span className="relative">{q.toLocaleString("en")}</span>
        </button>
      ))}
    </div>
  );
}

/** /market: the City Market. Every good of the storehouse, its order book, and links to the other markets. */
const Market = () => {
  const { language } = useLanguage();
  const fs = farmStrings(language);
  const t = marketStrings(language);
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [params] = useSearchParams();
  const [market, setMarket] = useState<MarketView | null>(null);
  const [me, setMe] = useState<MyFarm | null>(null);
  const [error, setError] = useState<FarmError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [section, setSection] = useState(params.get("goods") ?? "all");
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState<string | null>(params.get("good"));
  const [book, setBook] = useState<Book | null>(null);
  const [side, setSide] = useState<"buy" | "sell">(params.get("side") === "sell" ? "sell" : "buy");
  const [qty, setQty] = useState(params.get("qty") ?? "10");
  const [price, setPrice] = useState("");

  const view: MarketView | null = me ?? market;
  const crops = useMemo(() => view?.crops ?? [], [view]);
  const name = useCallback((k: string) => goodName(fs, k), [fs]);
  const fail = useCallback((e: FarmError) => (e === "session" ? signOut() : toast.error(fs.errors[e])), [signOut, fs]);
  const have = useMemo(() => Object.fromEntries((me?.barn ?? []).map((b) => [b.crop, b.units])), [me]);

  useEffect(() => {
    void fetchMarket().then((r) => (r.ok ? setMarket(r.data) : setError(r.error)));
  }, []);
  useEffect(() => {
    if (!session) return;
    void fetchMyFarm(session).then((r) => (r.ok ? setMe(r.data) : r.error === "session" ? signOut() : setError(r.error)));
  }, [session, signOut]);
  useEffect(() => {
    setBook(null);
    if (sel) void fetchBook(sel).then((r) => r.ok && setBook(r.data.book));
  }, [sel]);

  const act = async (key: string, run: () => Promise<Result<MyFarm>>, done: (d: MyFarm) => string) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    if (!r.ok) return fail(r.error);
    setMe(r.data);
    if (r.data.book) setBook(r.data.book);
    toast.success(done(r.data));
    void refresh();
  };

  const sections = Object.entries(fs.sections).filter(([k]) => crops.some((c) => sectionOf(c) === k));
  const q = query.trim().toLowerCase();
  const shown = crops.filter((c) => (section === "all" || sectionOf(c) === section) && (!q || name(c.key).toLowerCase().includes(q) || c.key.includes(q)));
  const live = crops.filter((c) => c.bid !== null || c.ask !== null).length;
  const traded = crops.reduce((s, c) => s + (c.volume || 0), 0);
  const selCrop: Crop | undefined = crops.find((c) => c.key === sel);
  const total = Math.max(0, Math.ceil((Number(qty) || 0) * (Number(price) || 0) - 1e-9));
  const tax = view?.laws.marketTaxPct ?? 10;
  const depth = book ? Math.max(1, ...book.asks.map(([, x]) => x), ...book.bids.map(([, x]) => x)) : 1;

  const pick = (k: string) => {
    setSel(k);
    setPrice("");
    window.setTimeout(() => document.getElementById("trade")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const others: { to: string; label: string; note: string; icon: ComponentType<{ className?: string }>; tone: string }[] = [
    ...(isStoreBuild ? [] : [{ to: "/wallet", label: t.tide, note: t.tideNote, icon: Coins, tone: "text-amber-200 border-amber-300/40" }]),
    { to: "/agency", label: t.realty, note: t.realtyNote, icon: Building2, tone: "text-amber-200 border-amber-300/40" },
    { to: "/caravan", label: t.caravan, note: t.caravanNote, icon: Tent, tone: "text-violet-200 border-violet-300/40" },
    { to: "/farm", label: t.farm, note: t.farmNote, icon: Sprout, tone: "text-emerald-200 border-emerald-300/40" },
    // Google Play app: no NFT swap (decision 2026-12-13, see lib/storeBuild).
    ...(isPlayBuild ? [] : [{ to: "/heritage", label: t.heritage, note: t.heritageNote, icon: Anchor, tone: "text-cyan-200 border-cyan-300/40" }]),
  ];

  return (
    <Shell title={t.title} icon={Store} back={{ to: "/world", label: t.backToWorld }} accent="text-emerald-300">
      <p className="mb-2 max-w-2xl text-sm text-muted-foreground">{t.intro}</p>
      {error && <p className="mb-4 text-sm text-destructive">{fs.errors[error]}</p>}
      {!view && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {view && (
        <div className="space-y-5">
          <p className="text-xs text-muted-foreground">{t.stats(crops.length, live, traded)} · {fs.marketNote(tax)}</p>

          <div className="space-y-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[["all", t.all] as [string, string], ...sections].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setSection(k)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${section === k ? SECTION_TONE[k] ?? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>
                  {label}
                </button>
              ))}
            </div>
            <label className="relative block max-w-sm">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input className={`${inputBase} w-full pl-8 text-foreground`} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>

          {shown.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.nothing}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map((c) => {
                const spread = c.bid && c.ask ? ((c.ask - c.bid) / c.ask) * 100 : null;
                const trend = c.last !== null && c.last !== undefined ? (c.last >= c.price ? "up" : "down") : null;
                return (
                  <li key={c.key}>
                    <button type="button" onClick={() => pick(c.key)}
                      className={`flex h-full w-full flex-col gap-1 rounded-xl border p-2.5 text-left transition-colors ${sel === c.key ? "border-emerald-300 bg-emerald-400/10" : "border-border bg-background/40 hover:border-white/30"}`}>
                      <span className="flex items-center justify-between gap-1">
                        <span className="truncate text-sm font-semibold">{name(c.key)}</span>
                        {trend === "up" && <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-300" />}
                        {trend === "down" && <TrendingDown className="h-3.5 w-3.5 shrink-0 text-rose-300" />}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{t.reserve} {fmt(c.price)}{c.last !== null && c.last !== undefined ? ` · ${t.last} ${fmt(c.last)}` : ""}</span>
                      {c.bid === null && c.ask === null ? (
                        <span className="text-[11px] text-muted-foreground/80">{t.noOffers}</span>
                      ) : (
                        <span className="flex flex-wrap gap-x-2 text-[11px]">
                          <span className="text-emerald-300">{t.bid} {fmt(c.bid)}</span>
                          <span className="text-rose-300">{t.ask} {fmt(c.ask)}</span>
                          {spread !== null && <span className="text-muted-foreground">{t.spread(spread)}</span>}
                        </span>
                      )}
                      {have[c.key] ? <span className="text-[11px] font-semibold text-amber-200">{t.youHave(have[c.key])}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <LandPrices />

          <div id="trade" className="scroll-mt-4">
            <Panel title={selCrop ? name(selCrop.key) : t.book} icon={Store}>
              {!selCrop ? (
                <p className="text-sm text-muted-foreground">{t.pick}</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">{t.reserve} {fmt(selCrop.price)} TIDE{have[selCrop.key] ? ` · ${t.youHave(have[selCrop.key])}` : ""}</p>
                    {!book ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : book.asks.length === 0 && book.bids.length === 0 && book.trades.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">{t.emptyBook(fmt(selCrop.price))}</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">{fs.asks}</p>
                          <Side rows={book.asks} max={depth} tone="ask" empty={fs.noOrders} onPick={(p) => { setSide("buy"); setPrice(String(p)); }} />
                        </div>
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">{fs.bids}</p>
                          <Side rows={book.bids} max={depth} tone="bid" empty={fs.noOrders} onPick={(p) => { setSide("sell"); setPrice(String(p)); }} />
                        </div>
                        {book.trades.length > 0 && (
                          <div className="col-span-2 text-xs">
                            <p className="mb-1 text-muted-foreground">{fs.trades}</p>
                            {book.trades.slice(0, 8).map(([p, n, at], i) => (
                              <p key={i} className="flex justify-between"><span>{fmt(p)} × {n.toLocaleString("en")}</span><span className="text-muted-foreground">{new Date(at).toLocaleString("en")}</span></p>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {!session ? (
                    <p className="text-sm"><Link to="/login" className="text-primary underline">{t.signIn}</Link></p>
                  ) : me && (
                    <form className="space-y-2" onSubmit={(e) => {
                      e.preventDefault();
                      void act("order", () => placeOrder(session, side, selCrop.key, price, Math.trunc(Number(qty))), (d) => fs.filled(d.fills ?? 0));
                    }}>
                      <div className="flex gap-2">
                        {(["buy", "sell"] as const).map((s) => (
                          <button key={s} type="button" onClick={() => setSide(s)}
                            className={`${btnSoft} flex-1 ${side === s ? (s === "buy" ? "border-emerald-300 bg-emerald-400/10 text-emerald-100" : "border-rose-300 bg-rose-400/10 text-rose-100") : ""}`}>
                            {s === "buy" ? fs.buy : fs.sell}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {side === "buy" && selCrop.ask !== null && (
                          <button type="button" className={`${btnSoft} h-8 text-xs`} onClick={() => setPrice(String(selCrop.ask))}>{t.bestAsk} · {fmt(selCrop.ask)}</button>
                        )}
                        {side === "sell" && selCrop.bid !== null && (
                          <button type="button" className={`${btnSoft} h-8 text-xs`} onClick={() => setPrice(String(selCrop.bid))}>{t.bestBid} · {fmt(selCrop.bid)}</button>
                        )}
                        <button type="button" className={`${btnSoft} h-8 text-xs`} onClick={() => setPrice(String(selCrop.price))}>{t.atReserve} · {fmt(selCrop.price)}</button>
                        {side === "sell" && (have[selCrop.key] ?? 0) > 0 && (
                          <button type="button" className={`${btnSoft} h-8 text-xs`} onClick={() => setQty(String(have[selCrop.key]))}>{t.sellAll(have[selCrop.key])}</button>
                        )}
                      </div>
                      <label className="block text-xs text-muted-foreground">{fs.qty}
                        <input className={`${inputBase} mt-1 w-full text-foreground`} inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^0-9]/g, ""))} />
                      </label>
                      <label className="block text-xs text-muted-foreground">{fs.priceEach}
                        <input className={`${inputBase} mt-1 w-full text-foreground`} inputMode="decimal" placeholder={fmt(selCrop.price)} value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))} />
                      </label>
                      <p className="text-xs text-muted-foreground">
                        {fs.total(total)} · {fs.free(me.free)}
                        {side === "sell" && total > 0 ? <><br />{t.receive(total * (1 - tax / 100), tax)}</> : null}
                      </p>
                      <button type="submit" className={`${btnMain} w-full`} disabled={busy !== null || !price || !qty}>
                        {busy === "order" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}{fs.place(side)}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {me && me.orders.length > 0 && (
                <div className="space-y-1 border-t border-border pt-3">
                  <p className="text-sm font-semibold">{fs.myOrders}</p>
                  {me.orders.map((o) => (
                    <p key={o.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <button type="button" onClick={() => pick(o.crop)} className={`text-left hover:underline ${o.side === "buy" ? "text-emerald-300" : "text-rose-300"}`}>{fs.orderLine(o.side, o.left, o.qty, name(o.crop), o.price)}</button>
                      <button type="button" className={btnSoft} disabled={busy !== null} onClick={() => void act("cancel:" + o.id, () => cancelOrder(session!, o.id), () => fs.cancelled)}>
                        <X className="h-4 w-4" />{fs.cancel}
                      </button>
                    </p>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <Barter session={session} crops={view.crops} names={Object.fromEntries(view.crops.map((c) => [c.key, name(c.key)]))}
            barn={me?.barn ?? []} onSession={signOut}
            onChange={() => session && void fetchMyFarm(session).then((r) => r.ok && setMe(r.data))} />

          <section>
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t.more}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {others.map((o) => (
                <Link key={o.to} to={o.to} className={`flex items-center gap-2 rounded-xl border bg-background/40 p-2.5 hover:bg-white/5 ${o.tone}`}>
                  <o.icon className="h-5 w-5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">{o.label}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{o.note}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </Shell>
  );
};

export default Market;
