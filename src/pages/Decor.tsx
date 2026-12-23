import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Coins, Flower2, Loader2, Package, Palette, Store } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import {
  COLORS, COLOR_HEX, addBundle, addDesign, buyBundle, buyDecor, buyDesign, cancelBundle, collectDecor, fetchDecor, placeDecor, removeDecor, retireDesign,
  type Decor as D, type DecorError, type DecorResult,
} from "@/game/decor/api";
import { decorStrings } from "@/game/decor/strings";
import { Choice } from "@/components/Choice";
import { ResaleMarket, SellPiece, useResale } from "@/game/agency/DecorResale";

const TIER = ["", "border-slate-500/40", "border-emerald-400/40", "border-sky-400/50", "border-amber-400/60"];
const TABS = ["shop", "atelier", "plots", "bundles"] as const;
type Tab = (typeof TABS)[number];

function Piece({ item, color, size = "text-3xl" }: { item: string; color?: string | null; size?: string }) {
  const t = decorStrings("en");
  return (
    <span className={`relative inline-flex items-center justify-center ${size}`}>
      {color && <span className="absolute inset-0 -z-0 rounded-full opacity-40 blur-md" style={{ background: COLOR_HEX[color] }} />}
      <span className="relative">{t.emoji[item] ?? "✨"}</span>
    </span>
  );
}

export default function Decor() {
  const { language } = useLanguage();
  const t = decorStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<D | null>(null);
  const [chosen, setTab] = useState<Tab | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({ item: "fountain", name: "", color: "teal", price: 300 });
  const [pick, setPick] = useState<number[]>([]);
  const [bPrice, setBPrice] = useState(0);

  const show = useCallback((r: DecorResult) => {
    if (!r.ok) {
      const e = (r as { error: DecorError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.collected) toast.success(t.toast.collected(d.collected), { icon: "💰" });
    if (d.boughtBundle) toast.success(t.toast.boughtBundle, { icon: "🏡" });
    else if (d.bought) toast.success(t.toast.bought, { icon: "📦" });
    if (d.placed) toast.success(t.toast.placed, { icon: "✨" });
    if (d.removed) toast.success(t.toast.removed);
    if (d.design) toast.success(t.toast.design, { icon: "🎨" });
    if (d.bundle) { toast.success(t.toast.bundle, { icon: "🏷️" }); setPick([]); }
    if (d.cancelled) toast.success(t.toast.cancelled);
    if (d.retired) toast.success(t.toast.retired);
  }, [signOut, t]);

  useEffect(() => { void fetchDecor(session).then(show); }, [session, show]);

  const resale = useResale(session, signOut, () => void fetchDecor(session).then(show));

  const act = async (key: string, run: () => Promise<DecorResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;
  // pieces that stand nowhere yet (a gift, a pack) are what a resident comes here for
  const waiting = me?.owned.filter((o) => !o.plotId).length ?? 0;
  const tab: Tab = chosen ?? (waiting > 0 ? "plots" : "shop");
  const items = useMemo(() => Object.fromEntries((data?.items ?? []).map((i) => [i.key, i])), [data]);
  const plotName = useMemo(() => Object.fromEntries((me?.plots ?? []).map((p) => [p.id, p.address])), [me]);
  const base = items[form.item];
  const pickable = (me?.plots ?? []).filter((p) => !p.block && !p.listed && !p.bundled);
  const pickedRegistry = (me?.plots ?? []).filter((p) => pick.includes(p.id)).reduce((s, p) => s + p.price, 0);

  return (
    <Shell title={t.title} icon={Flower2} accent="text-pink-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-pink-400/30 bg-gradient-to-br from-pink-900/50 via-fuchsia-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>⛲</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-pink-50/90">{t.intro}</p>
        {data && <p className="relative mt-2 text-xs text-pink-200/80">{t.rules(data.rules.slots, data.rules.maxBonus, data.rules.capDays)}</p>}
        {me && (
          <div className="relative mt-3 flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-amber-200">💰 {t.pending(me.pending)}</span>
            <button type="button" disabled={me.pending < 1 || busy !== null} onClick={() => void act("collect", () => collectDecor(session!))}
              className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.collect}</button>
            {me.royalties > 0 && <span className="text-xs text-pink-100">🎨 {t.earned(me.royalties)}</span>}
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-pink-400 px-4 py-2 text-sm font-semibold text-pink-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-muted/40 p-1">
        {TABS.map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-pink-500 text-white" : "text-muted-foreground"}`}>
            {k === "plots" ? t.tabs.mine : t.tabs[k]}{k === "plots" && waiting > 0 && <span className="ms-1.5 rounded-full bg-amber-300 px-1.5 text-xs text-black">{waiting}</span>}
          </button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "shop" ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((i) => (
              <div key={i.key} className={`flex flex-col items-center rounded-xl border bg-card/60 p-3 text-center ${TIER[i.tier]}`}>
                <Piece item={i.key} size="text-4xl" />
                <p className="mt-2 font-semibold">{t.items[i.key]}</p>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{t.tiers[i.tier]}</p>
                <p className="mt-1 text-xs text-emerald-300">{t.bonus(i.bonusPct)}</p>
                {me && (
                  <button type="button" disabled={busy !== null || me.free < i.price} onClick={() => void act("buy" + i.key, () => buyDecor(session!, i.key))}
                    className="mt-2 w-full rounded-lg bg-pink-500 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-40">{t.buy(i.price)}</button>
                )}
              </div>
            ))}
          </div>
          <ResaleMarket sale={resale} />
          {data.gallery.length > 0 && (
            <>
              <h3 className="mb-2 mt-6 font-display text-lg font-semibold">{t.gallery}</h3>
              <ul className="space-y-2">
                {data.gallery.map((g) => (
                  <li key={g.plotId} className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-3">
                    <span className="flex gap-1">{g.pieces.map((p, k) => <Piece key={k} item={p.item} color={p.color} size="text-2xl" />)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{g.address}</p>
                      <p className="truncate text-xs text-muted-foreground">{g.district} · {g.owner}</p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-300">+{Math.min(g.bonus, data.rules.maxBonus)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      ) : tab === "atelier" ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground">{t.atelierIntro(data.rules.designFee, data.rules.priceMult)}</p>
          {me && base && (
            <div className="mb-5 rounded-2xl border border-pink-400/30 bg-pink-500/5 p-4">
              <h3 className="mb-3 flex items-center gap-2 font-semibold"><Palette className="h-4 w-4" />{t.newDesign}</h3>
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-2xl bg-black/30">
                  <Piece item={form.item} color={form.color} size="text-6xl" />
                </div>
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs text-muted-foreground">{t.base}
                    <Choice value={form.item} onChange={(e) => { const it = items[e.target.value]; setForm({ ...form, item: e.target.value, price: Math.max(form.price, it?.price ?? 0) }); }}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground">
                      {data.items.map((i) => <option key={i.key} value={i.key} data-note={`${t.n(i.price)} TIDE, +${i.bonusPct}%`}>{t.items[i.key]}</option>)}
                    </Choice>
                  </label>
                  <label className="text-xs text-muted-foreground">{t.name}
                    <input value={form.name} maxLength={28} onChange={(e) => setForm({ ...form, name: e.target.value.replace(/[^A-Za-z0-9 '-]/g, "") })}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground" />
                  </label>
                  <div className="text-xs text-muted-foreground">{t.color}
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {COLORS.map((c) => (
                        <button key={c} type="button" aria-label={c} onClick={() => setForm({ ...form, color: c })}
                          className={`h-7 w-7 rounded-full border-2 ${form.color === c ? "border-white" : "border-transparent"}`} style={{ background: COLOR_HEX[c] }} />
                      ))}
                    </div>
                  </div>
                  <label className="text-xs text-muted-foreground">{t.price}
                    <input type="number" min={base.price} max={base.price * data.rules.priceMult} value={form.price}
                      onChange={(e) => setForm({ ...form, price: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground" />
                    <span className="mt-1 block text-pink-200">{t.royaltyLine(Math.max(0, form.price - base.price))}</span>
                  </label>
                </div>
              </div>
              <button type="button" disabled={busy !== null || form.name.trim().length < 3 || me.free < data.rules.designFee}
                onClick={() => void act("design", () => addDesign(session!, form.item, form.name.trim(), form.color, form.price))}
                className="mt-4 rounded-lg bg-pink-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">{t.create(data.rules.designFee)}</button>
            </div>
          )}
          {data.designs.length === 0 ? <p className="text-sm text-muted-foreground">{t.noDesigns}</p> : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {data.designs.map((d) => (
                <div key={d.id} className={`flex flex-col items-center rounded-xl border bg-card/60 p-3 text-center ${TIER[d.tier]}`}>
                  <Piece item={d.base} color={d.color} size="text-4xl" />
                  <p className="mt-2 font-semibold">{d.name}</p>
                  <p className="text-[11px] text-muted-foreground">{t.items[d.base]} · {t.by(d.creator)}</p>
                  <p className="mt-1 text-xs text-emerald-300">{t.bonus(d.bonusPct)}</p>
                  <p className="text-[11px] text-pink-200">{t.royaltyTo(d.royalty)} · {t.sold(d.sold)}</p>
                  {me && !d.mine && (
                    <button type="button" disabled={busy !== null || me.free < d.price} onClick={() => void act("d" + d.id, () => buyDesign(session!, d.id))}
                      className="mt-2 w-full rounded-lg bg-pink-500 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-40">{t.buy(d.price)}</button>
                  )}
                  {d.mine && (
                    <button type="button" disabled={busy !== null} onClick={() => void act("r" + d.id, () => retireDesign(session!, d.id))}
                      className="mt-2 w-full rounded-lg border border-border px-2 py-1.5 text-xs text-muted-foreground">{t.retire}</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : tab === "plots" ? (
        !me ? <p className="text-sm text-muted-foreground">{t.signIn}</p> : (
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Package className="h-4 w-4" />{t.storeroom}</h3>
              {me.owned.length === 0 ? <p className="text-sm text-muted-foreground">{t.storeroomEmpty}</p> : (
                <ul className="space-y-2">
                  {me.owned.map((o) => (
                    <li key={o.id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card/60 p-2.5 ${TIER[o.tier]}`}>
                      <Piece item={o.item} color={o.color} size="text-2xl" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{o.name ?? t.items[o.item]}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{t.bonus(o.bonusPct)}{o.plotId ? ` · ${t.onPlot(plotName[o.plotId] ?? `#${o.plotId}`)}` : ""}</p>
                      </div>
                      {o.plotId ? (
                        <button type="button" disabled={busy !== null} onClick={() => void act("x" + o.id, () => removeDecor(session!, o.id))}
                          className="rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground">{t.remove}</button>
                      ) : me.plots.length > 0 && (
                        <Choice value="" disabled={busy !== null} onChange={(e) => e.target.value && void act("p" + o.id, () => placeDecor(session!, o.id, Number(e.target.value)))}
                          className="max-w-[9rem] rounded-lg border border-border bg-background px-2 py-1 text-xs">
                          <option value="">{t.placeOn}</option>
                          {me.plots.filter((p) => p.decor < data.rules.slots).map((p) => <option key={p.id} value={p.id}>{p.address}</option>)}
                        </Choice>
                      )}
                      <SellPiece sale={resale} id={o.id} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="mb-2 font-semibold">{t.tabs.plots}</h3>
              {me.plots.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t.noPlots} <Link to="/world" className="text-pink-300 underline">{t.toMap}</Link></p>
              ) : (
                <ul className="space-y-2">
                  {me.plots.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-2.5">
                      <span className="flex min-w-[4.5rem] gap-0.5">
                        {me.owned.filter((o) => o.plotId === p.id).map((o) => <Piece key={o.id} item={o.item} color={o.color} size="text-xl" />)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{p.address}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{p.district} · {t.plotLine(p.decor, data.rules.slots, p.bonus)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground">{t.bundlesIntro(data.rules.bundleMin, data.rules.bundleMax, data.rules.feePct, data.rules.salesTaxPct)}</p>
          {me && pickable.length >= data.rules.bundleMin && (
            <div className="mb-5 rounded-2xl border border-pink-400/30 bg-pink-500/5 p-4">
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Store className="h-4 w-4" />{t.pick}</h3>
              <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
                {pickable.map((p) => {
                  const on = pick.includes(p.id);
                  return (
                    <button key={p.id} type="button" disabled={!on && pick.length >= data.rules.bundleMax}
                      onClick={() => setPick(on ? pick.filter((x) => x !== p.id) : [...pick, p.id])}
                      className={`rounded-lg border px-2 py-1 text-xs ${on ? "border-pink-400 bg-pink-500/30 text-white" : "border-border text-muted-foreground"}`}>
                      {p.address} <span className="opacity-60">· {p.district}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <label className="text-xs text-muted-foreground">{t.bundlePrice}
                  <input type="number" min={1} value={bPrice || ""} placeholder={String(pickedRegistry || "")}
                    onChange={(e) => setBPrice(Math.max(0, Math.trunc(Number(e.target.value) || 0)))}
                    className="mt-1 block w-40 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground" />
                </label>
                {pick.length > 0 && <span className="text-xs text-muted-foreground">{t.registry(pickedRegistry)}</span>}
                <button type="button" disabled={busy !== null || pick.length < data.rules.bundleMin || bPrice < 1}
                  onClick={() => void act("bundle", () => addBundle(session!, pick, bPrice))}
                  className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">{t.list}</button>
              </div>
            </div>
          )}
          <h3 className="mb-2 font-semibold">{t.forSale}</h3>
          {data.bundles.length === 0 ? <p className="text-sm text-muted-foreground">{t.noBundles}</p> : (
            <ul className="space-y-2">
              {data.bundles.map((b) => (
                <li key={b.id} className="rounded-xl border border-border bg-card/60 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">🏷️ {b.title}</span>
                    <span className="text-xs text-muted-foreground">{t.by(b.seller)} · {t.tiles(b.tiles)} · {t.registry(b.registry)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{b.plots.map((p) => p.address).join(" · ")}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="flex items-center gap-1 text-sm font-semibold text-amber-200"><Coins className="h-4 w-4" />{t.n(b.price)} TIDE</span>
                    {me && !b.mine && (
                      <button type="button" disabled={busy !== null || me.free < b.price + b.duty} onClick={() => void act("b" + b.id, () => buyBundle(session!, b.id))}
                        className="ml-auto rounded-lg bg-pink-500 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40">{t.buyBundle(b.price, b.duty)}</button>
                    )}
                    {b.mine && (
                      <button type="button" disabled={busy !== null} onClick={() => void act("c" + b.id, () => cancelBundle(session!, b.id))}
                        className="ml-auto rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground">{t.cancel}</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Shell>
  );
}
