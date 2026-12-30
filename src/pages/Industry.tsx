import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Factory, Hammer, Loader2, Pickaxe, Rocket, Store, Trash2, Users, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { btnMain, btnSoft } from "@/game/bank/ui";
import { Fold } from "@/game/art/Fold";
import { farmStrings, goodName } from "@/game/farm/strings";
import {
  dismantle, fetchCatalog, produce, setupWorks, ship,
  type IndustryError, type IndustryPlot, type MyIndustry, type Result, type WorksType,
} from "@/game/industry/api";
import { industryStrings, type IndustryStrings } from "@/game/industry/strings";
import { industryLook, type IndustryLook } from "@/game/industry/look";
import SendAllButton from "@/game/crew/SendAllButton";
import { FreePlotArt, IndustryBanner, WorksArt } from "@/game/industry/WorksArt";

const cap = (s: string | null) => (s ? s[0].toUpperCase() + s.slice(1) : "");

/** Units a company can really hand over now: its output is limited by the inputs in the storehouse,
 * exactly as aquaterra_ind_collect() takes them. */
function makeable(pending: number, wt: WorksType | undefined, store: Record<string, number>) {
  let m = pending;
  if (wt?.in1) m = Math.min(m, Math.floor((store[wt.in1] ?? 0) / wt.in1Qty));
  if (wt?.in2) m = Math.min(m, Math.floor((store[wt.in2] ?? 0) / wt.in2Qty));
  return Math.max(0, m);
}

/** The first input the storehouse is short of, if any. */
function shortOf(wt: WorksType | undefined, store: Record<string, number>) {
  if (wt?.in1 && (store[wt.in1] ?? 0) < wt.in1Qty) return wt.in1;
  if (wt?.in2 && (store[wt.in2] ?? 0) < wt.in2Qty) return wt.in2;
  return null;
}

/** Clay ×2 → bricks, in icons. */
function Chain({ wt, icons, good, size = "text-xl" }: { wt: WorksType; icons: Record<string, string>; good: (k: string) => string; size?: string }) {
  const chip = (k: string, q?: number) => (
    <span title={good(k)} className={`inline-flex items-center gap-0.5 rounded-lg bg-black/25 px-2 py-0.5 ${size}`}>{icons[k] ?? "📦"}{q ? <small className="text-xs font-bold">×{q}</small> : null}</span>
  );
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {wt.in1 && chip(wt.in1, wt.in1Qty)}{wt.in2 && chip(wt.in2, wt.in2Qty)}
      {wt.in1 && <ArrowRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />}{chip(wt.product)}
    </span>
  );
}

function WorksCard({ p, types, store, capHours, t, look, icons, good, busy, highlight, onSetup, onCollect, onDismantle }: {
  p: IndustryPlot; types: WorksType[]; store: Record<string, number>; capHours: number; t: IndustryStrings; look: IndustryLook; icons: Record<string, string>; good: (k: string) => string; busy: string | null; highlight: boolean;
  onSetup: (id: number, k: string) => void; onCollect: (id: number) => void; onDismantle: (id: number) => void;
}) {
  const fits = types.filter((x) => p.options && p.options[x.key] !== undefined);
  const [pick, setPick] = useState<string | null>(null);
  const [open, setOpen] = useState(highlight);
  const [arm, setArm] = useState(false);
  const w = p.works;
  const wt = w ? types.find((x) => x.key === w.kind) : fits.find((x) => x.key === pick);
  const ready = w ? makeable(w.pending, wt, store) : 0;
  const short = w && w.pending > 0 ? shortOf(wt, store) : null;
  const cap = w ? (w.perDay * capHours) / 24 : 0;
  const fill = w && cap > 0 ? Math.min(100, (w.pending / cap) * 100) : 0;
  const place = (
    <p className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground"><span className="truncate">{p.address}</span><span className="shrink-0">{p.district} · {t.n(p.tiles)} ◆</span></p>
  );
  const frame = `flex flex-col overflow-hidden rounded-2xl border bg-card/60 ${highlight ? "border-amber-300 ring-2 ring-amber-300/40" : w ? "border-amber-400/40" : "border-border"}`;

  if (w && wt)
    return (
      <li id={`plot-${p.plotId}`} className={frame}>
        <div className="relative">
          <WorksArt kind={w.kind} className="aspect-[2/1]" />
          {ready > 0 && <span className="absolute right-2 top-2 rounded-full bg-emerald-500 px-3 py-1 text-sm font-bold text-white shadow">{icons[wt.product]} {t.n(ready)}</span>}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-bold">{t.works[w.kind] ?? w.kind}</p>
            <Chain wt={wt} icons={icons} good={good} size="text-base" />
          </div>
          {place}
          <div className="h-2 overflow-hidden rounded bg-black/30"><div className={`h-full transition-all ${fill >= 100 ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${fill}%` }} /></div>
          <p className="flex justify-between gap-2 text-xs text-muted-foreground"><span>{t.perDay(w.perDay, good(wt.product))}</span>{fill >= 100 && !short && <span className="font-semibold text-amber-300">{look.full}</span>}</p>
          {short && <p className="rounded-lg bg-amber-400/10 p-2 text-xs text-amber-200">{t.starved(good(short), store[short] ?? 0)}</p>}
          <div className="mt-auto flex gap-2">
            <button type="button" className={`${btnMain} flex-1 justify-center`} disabled={busy !== null || ready < 1} onClick={() => onCollect(p.plotId)}>
              {busy === "collect:" + p.plotId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pickaxe className="h-4 w-4" />}{t.collect}
            </button>
            <button type="button" aria-label={t.dismantle} title={t.dismantle} className={btnSoft} disabled={busy !== null} onClick={() => (arm ? onDismantle(p.plotId) : setArm(true))}>
              <Trash2 className="h-4 w-4" />{arm ? t.dismantleConfirm : null}
            </button>
          </div>
        </div>
      </li>
    );

  const blocked = p.block === "planted" ? t.blockPlanted : p.block === "building" ? t.blockBuilding : fits.length === 0 ? t.nothingFits : null;
  if (blocked)
    return (
      <li id={`plot-${p.plotId}`} className={`${frame} justify-center gap-1 p-3`}>
        <p className="flex items-center gap-2 text-sm"><span className="text-2xl">{p.block === "planted" ? "🌱" : p.block === "building" ? "🏠" : "🚫"}</span><span className="text-xs text-muted-foreground">{blocked}</span></p>
        {place}
      </li>
    );
  return (
    <li id={`plot-${p.plotId}`} className={`${frame} ${open ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="block text-left">
        <div className={open ? "h-20" : "aspect-[2/1]"}><FreePlotArt water={p.water} /></div>
        <div className="space-y-1 p-3"><p className="font-display font-bold">{look.freePlot}</p>{place}</div>
      </button>
      {open && (
        <div className="space-y-3 px-3 pb-3">
          <p className="text-sm font-semibold">{t.choose}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {fits.map((x) => {
              const f = p.options?.[x.key] ?? 1;
              return (
                <button key={x.key} type="button" aria-pressed={pick === x.key} onClick={() => setPick(x.key)}
                  className={`flex flex-col overflow-hidden rounded-xl border text-left transition ${pick === x.key ? "border-amber-300 bg-amber-400/10 ring-2 ring-amber-300/50" : "border-border bg-background/40 hover:border-amber-300/50"}`}>
                  <WorksArt kind={x.key} className="aspect-[2/1] w-full" />
                  <span className="space-y-1 p-2">
                    <span className="block text-sm font-semibold leading-tight">{t.works[x.key] ?? x.key}</span>
                    <span className="block text-xs text-muted-foreground">{icons[x.product]} {t.n(Math.round(x.rate * p.tiles * f * 10) / 10)} / 24h</span>
                    {!x.in1 && <span className={`block text-xs ${f >= 1 ? "text-emerald-300" : "text-muted-foreground"}`}>{"★".repeat(f >= 1.3 ? 4 : f >= 1 ? 3 : f >= 0.7 ? 2 : 1)} {t.rich(f)}</span>}
                    {x.in1 && <Chain wt={x} icons={icons} good={good} size="text-sm" />}
                  </span>
                </button>
              );
            })}
          </div>
          {wt && (
            <button type="button" className={`${btnMain} w-full justify-center`} disabled={busy !== null} onClick={() => onSetup(p.plotId, wt.key)}>
              {busy === "setup:" + p.plotId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Factory className="h-4 w-4" />}{t.works[wt.key]}: {t.setupFor(wt.cost, wt.permit)}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

type Tab = "works" | "store" | "guide";
const PLACE_ICON: Record<string, string> = { land: "🌱", rock: "⛰️", water: "🌊" };

/** /industry: companies on my land, the storehouse, Orbit shipments, and what building takes. */
const Industry = () => {
  const { language } = useLanguage();
  const t = industryStrings(language);
  const look = industryLook(language);
  const tf = farmStrings(language);
  const good = useCallback((k: string) => goodName(tf, k), [tf]);
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [params] = useSearchParams();
  const focus = Number(params.get("plot") ?? NaN);
  const [data, setData] = useState<MyIndustry | null>(null);
  const [error, setError] = useState<IndustryError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("works");
  const fail = useCallback((e: IndustryError) => (e === "session" ? signOut() : toast.error(t.errors[e])), [signOut, t]);

  useEffect(() => {
    void fetchCatalog(session).then((r) => (r.ok ? setData(r.data) : r.error === "session" ? signOut() : setError(r.error)));
  }, [session, signOut]);
  useEffect(() => {
    if (data?.plots && Number.isFinite(focus)) document.getElementById(`plot-${focus}`)?.scrollIntoView({ block: "center" });
  }, [data?.plots, focus]);

  const act = async (key: string, run: () => Promise<Result<MyIndustry>>, done: (d: MyIndustry) => string) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    if (!r.ok) return fail(r.error);
    setData(r.data);
    toast.success(done(r.data));
    void refresh();
  };
  const collectMsg = (d: MyIndustry) => t.collected(d.collected ?? 0, d.units ?? 0);
  // Companies first, then free land, then plots that are taken; the plot the player came for leads.
  const rank = (p: IndustryPlot) => (p.plotId === focus ? 0 : p.works ? 1 : p.block ? 3 : 2);
  const plots = [...(data?.plots ?? [])].sort((a, b) => rank(a) - rank(b));
  const store = Object.entries(data?.store ?? {}).filter(([, u]) => u > 0);
  const works = plots.filter((p) => p.works);
  const ready = works.reduce((sum, p) => sum + makeable(p.works!.pending, data?.types.find((x) => x.key === p.works!.kind), data?.store ?? {}), 0);
  const h2 = "mb-3 flex items-center gap-2 font-display text-lg font-bold";

  return (
    <Shell title={t.title} icon={Factory} back={{ to: "/world", label: t.backToWorld }} accent="text-amber-300">
      <section className="relative mb-5 min-h-[200px] overflow-hidden rounded-2xl border border-amber-400/30">
        <IndustryBanner className="absolute inset-0 h-full w-full" />
        <div className="relative flex min-h-[200px] flex-col justify-between gap-4 bg-gradient-to-b from-slate-950/70 via-transparent to-slate-950/60 p-5">
          <p className="max-w-md text-base font-semibold leading-snug text-amber-50 sm:text-lg">{look.lead}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-50">
            {data && !session && <span className="rounded-full bg-black/55 px-3 py-1">🏭 {t.stats(data.companies, data.owners)}</span>}
            {data && session && (
              <>
                <span className="rounded-full bg-black/55 px-3 py-1">🏭 {works.length}</span>
                <span className="rounded-full bg-black/55 px-3 py-1">🪙 {t.free(data.free)}</span>
                {ready > 0 && (
                  <button type="button" className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-bold text-amber-950 shadow disabled:opacity-60" disabled={busy !== null} onClick={() => void act("collect", () => produce(session), collectMsg)}>
                    {busy === "collect" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pickaxe className="h-4 w-4" />}{t.collectAll} · {t.n(ready)}
                  </button>
                )}
              </>
            )}
            {!session && <Link to="/login" className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950">{t.signIn}</Link>}
          </div>
        </div>
      </section>

      {session && (
        <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
          {(["works", "store", "guide"] as Tab[]).map((k) => {
            const Icon = k === "works" ? Factory : k === "store" ? Warehouse : Pickaxe;
            return (
              <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}
                className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold transition ${tab === k ? "bg-amber-500 text-amber-950 shadow" : "text-muted-foreground hover:text-foreground"}`}>
                <Icon className="hidden h-4 w-4 shrink-0 sm:block" /><span className="truncate">{look.tabs[k]}</span>
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="mb-4 text-sm text-destructive">{t.errors[error]}</p>}
      {!data && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {data && session && tab === "works" && (
        <div className="space-y-4">
          {plots.length === 0 ? (
            <Link to="/world" className="block overflow-hidden rounded-2xl border border-border bg-card/60">
              <div className="h-40"><FreePlotArt /></div><p className="p-4 text-sm">{t.noPlots} <span className="text-primary underline">{t.backToWorld}</span></p>
            </Link>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {plots.map((p) => (
                <WorksCard key={p.plotId} p={p} types={data.types} store={data.store} capHours={data.laws.capHours} t={t} look={look} icons={tf.icons} good={good} busy={busy} highlight={p.plotId === focus}
                  onSetup={(id, k) => void act("setup:" + id, () => setupWorks(session, id, k), (d) => t.set(d.cost ?? 0, d.permit ?? 0))}
                  onCollect={(id) => void act("collect:" + id, () => produce(session, id), collectMsg)}
                  onDismantle={(id) => void act("dismantle:" + id, () => dismantle(session, id), () => t.dismantled)} />
              ))}
            </ul>
          )}
          {plots.some((p) => p.works) && <SendAllButton />}
          <Link to="/orders" className={`${btnSoft} inline-flex`}><Users className="h-4 w-4" />{t.workersLink}</Link>
          <Fold title={look.how}>
            <p>{t.intro}</p>
            <p>{t.capNote(data.laws.capHours)}</p>
            <p>{t.workersNote}</p>
          </Fold>
        </div>
      )}

      {data && session && tab === "store" && (
        <div className="space-y-6">
          <section>
            <h2 className={h2}><Warehouse className="h-5 w-5 text-amber-300" />{t.store}</h2>
            {store.length === 0 ? <p className="mb-3 text-sm text-muted-foreground">{t.storeEmpty}</p> : (
              <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {store.map(([k, u]) => (
                  <li key={k} className="flex flex-col items-center rounded-xl border border-amber-400/25 bg-gradient-to-b from-amber-500/15 to-transparent p-3 text-center">
                    <span className="text-4xl">{tf.icons[k] ?? (k.startsWith("sky") ? "🛰️" : "📦")}</span>
                    <span className="mt-1 font-display text-lg font-bold">{t.n(u)}</span>
                    <span className="line-clamp-1 text-xs text-muted-foreground">{tf.crops[k] ?? good(k).replace("🛰️ ", "")}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/market?goods=industry" className={`${btnSoft} inline-flex`}><Store className="h-4 w-4" />{t.trade}</Link>
          </section>
          {data.orbit.length > 0 && (
            <section>
              <h2 className={h2}><Rocket className="h-5 w-5 text-amber-300" />{t.orbit}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {data.orbit.map((o) => (
                  <li key={o.resource} className="flex items-center justify-between gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3 text-sm">
                    <span className="font-semibold">{good(o.good)}</span>
                    <button type="button" className={btnSoft} disabled={busy !== null}
                      onClick={() => void act("ship:" + o.resource, () => ship(session, o.resource), (d) => t.shipped(d.shipped ?? 0))}>
                      {busy === "ship:" + o.resource ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}{t.shipAll(o.units)}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {data && (!session || tab === "guide") && (
        <div className="space-y-6">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {data.types.map((x) => (
              <li key={x.key} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card/60">
                <WorksArt kind={x.key} className="aspect-[2/1]" />
                <div className="flex flex-1 flex-col gap-1.5 p-3">
                  <p className="font-display font-bold leading-tight">{t.works[x.key] ?? x.key}</p>
                  <Chain wt={x} icons={tf.icons} good={good} />
                  <p className="text-xs">{tf.crops[x.product] ?? x.product}</p>
                  <p className="mt-auto text-xs text-muted-foreground"><span title={t.place[x.place]}>{PLACE_ICON[x.place]}</span> 🪙 {t.tide(x.cost + x.permit)}</p>
                  {x.biomes && x.place !== "water" && (
                    <p className="text-xs text-emerald-300/90">{look.best}: {Object.entries(x.biomes).filter(([b]) => !b.startsWith("island")).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([b]) => cap(b)).join(", ")}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <section>
            <h2 className={h2}><Hammer className="h-5 w-5 text-amber-300" />{t.recipes}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["cottage", "tower"] as const).map((k) => (
                <div key={k} className="flex items-center gap-3 rounded-2xl border border-border bg-card/60 p-4">
                  <span className="text-5xl">{k === "cottage" ? "🏡" : "🏙️"}</span>
                  <div>
                    <p className="font-semibold">{t[k]}</p>
                    <p className="mt-1 flex flex-wrap gap-1.5">
                      {Object.entries(data.recipes?.[k] ?? {}).map(([g, q]) => <span key={g} title={good(g)} className="rounded-lg bg-black/25 px-2 py-0.5 text-lg">{tf.icons[g] ?? "📦"} <small className="text-xs font-bold">{q}</small></span>)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <Fold title={look.how}>
            {!session && <p>{t.intro}</p>}
            <p>{t.catalogNote}</p>
            <p>{t.recipeNote(data.laws.depotPct, data.laws.salvagePct, data.laws.starterSalvagePct)}</p>
          </Fold>
        </div>
      )}
    </Shell>
  );
};

export default Industry;
