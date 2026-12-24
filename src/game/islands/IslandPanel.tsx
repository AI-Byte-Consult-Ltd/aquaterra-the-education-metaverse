import { useCallback, useEffect, useMemo, useState } from "react";
import { Hammer, Loader2, Mountain, Scissors, Shuffle, Waves } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { farmStrings, goodName } from "@/game/farm/strings";
import { techStrings } from "@/game/tech/strings";
import { WATER_CELL, type Plot, type World } from "@/game/world/generator";
import { tileAt, tileX, tileY } from "@/game/world/tiles";
import { askPermit, cancelIsland, fetchMyIslands, giveIsland, nameIsland, planCost, splitLot, startIsland, type IslandResult, type Islands, type MyIslands } from "./api";
import { LAND_HEIGHT, LAND_KINDS, isOpenWater, landTiles, randomIsland, tooSquare, type Cell, type LandKind } from "./ground";
import { islandStrings } from "./strings";

const COLOR: Record<LandKind, string> = { beach: "#ecd9a0", meadow: "#7cbf5e", forest: "#3f8a48", hill: "#a3a55a", mountain: "#8d8781", peak: "#f2f5f8" };
const BUTTON = "flex min-h-10 w-full items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold disabled:opacity-50";
const MAIN = `${BUTTON} bg-teal-300 text-black hover:bg-teal-200`;
const QUIET = `${BUTTON} border border-teal-300/50 text-teal-100 hover:bg-teal-300/10`;
const num = (n: number) => n.toLocaleString("en");

interface Props {
  world: World;
  plot: Plot;
  islands: Islands | null;
  yours: boolean;
  session: string | null;
  /** Show the planned land on the plot. */
  onPlan: (cells: Cell[]) => void;
  onChanged: () => Promise<void>;
}

/** Raising land from open water, and what an owner does with it: plan, permit, pay in parts, raise higher, part off, name. */
export default function IslandPanel({ world, plot, islands, yours, session, onPlan, onChanged }: Props) {
  const { language } = useLanguage();
  const t = islandStrings(language);
  const farm = farmStrings(language);
  const n = world.size;
  const onLand = plot.island !== undefined;
  const parent = onLand ? world.plots[plot.island!] : plot;
  const [me, setMe] = useState<MyIslands | null>(null);
  const [plan, setPlan] = useState<Map<number, LandKind>>(new Map());
  const [size, setSize] = useState(12);
  const [top, setTop] = useState<LandKind>("forest");
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [brush, setBrush] = useState<LandKind | "water">("meadow");
  const [cut, setCut] = useState<Set<number>>(new Set());
  const [name, setName] = useState(plot.name ?? "");
  const [arm, setArm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!session || !yours) return;
    const r = await fetchMyIslands(session);
    if (r.ok) setMe(r.data);
  }, [session, yours]);
  useEffect(() => void load(), [load]);

  const cells = useMemo<Cell[]>(() => [...plan].map(([i, kind]) => [tileX(n, i), tileY(n, i), kind]), [plan, n]);
  useEffect(() => onPlan(cells), [cells, onPlan]);

  // the land of this square now, by tile, with the lot it belongs to
  const stands = useMemo(() => {
    const out = new Map<number, { kind: LandKind; lot: number }>();
    for (const lot of islands?.lots ?? []) if (lot.parent === parent.id) for (const [x, y, kind] of lot.cells) out.set(tileAt(n, x, y), { kind, lot: lot.id });
    return out;
  }, [islands, parent.id, n]);
  const free = useMemo(() => new Set(onLand ? [] : landTiles(world, parent).filter((i) => !stands.has(i))), [world, parent, onLand, stands]);

  if (!islands || !(onLand || isOpenWater(plot))) return null;
  const { rules } = islands;
  const work = islands.works.find((w) => w.plotId === parent.id) ?? null;
  const when = (at: string) => new Date(at).toLocaleString(language, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const box = "space-y-2.5 rounded-lg border border-teal-300/40 bg-teal-300/5 p-3";
  const head = (
    <h3 className="flex items-center gap-1.5 text-sm font-semibold">
      <Mountain className="h-4 w-4 text-teal-300" />
      {onLand ? plot.name ?? t.lot : t.title}
    </h3>
  );

  if (!yours || !session) {
    if (!onLand && !work) return null;
    return (
      <section className={box}>
        {head}
        {onLand && <p className="text-xs text-muted-foreground">{t.lotNote}</p>}
        {work && <p className="text-xs text-amber-200">{work.status === "building" && work.readyAt ? t.rising(when(work.readyAt)) : t.risingOther(work.pct)}</p>}
      </section>
    );
  }

  const run = async (key: string, f: () => Promise<IslandResult<unknown>>, ask = false, ok: string | ((d: unknown) => string) = t.done) => {
    if (ask && arm !== key) return setArm(key);
    setArm(null);
    setBusy(true);
    const r = await f();
    setBusy(false);
    if (!r.ok) toast.error(t.errors[r.error]);
    else toast.success(typeof ok === "string" ? ok : ok(r.data));
    await load();
    if (r.ok) await onChanged();
  };

  const total = parent.tiles.length + stands.size;
  const most = Math.max(0, Math.min(free.size, Math.floor((total * rules.params.island_fill_pct) / 100) - stands.size));
  const fresh = cells.filter(([x, y]) => !stands.has(tileAt(n, x, y))).length;
  const mineToRaise = (i: number) => {
    const s = stands.get(i);
    return !!s && (onLand ? s.lot === plot.id : world.plots[world.plotOf[i]]?.id === s.lot);
  };
  const shapeOf = (list: Cell[]) => [...[...stands.keys()].map((i) => ({ x: tileX(n, i), y: tileY(n, i) })), ...list.filter(([x, y]) => !stands.has(tileAt(n, x, y))).map(([x, y]) => ({ x, y }))];
  const square = fresh > 0 && tooSquare(shapeOf(cells));
  const cost = planCost(rules, cells, (x, y) => stands.get(tileAt(n, x, y))?.kind);
  const grow = (count: number, high: LandKind, s: number) =>
    setPlan(new Map(randomIsland(n, [...free], [...stands.keys()], Math.min(count, most), high, s).map(([x, y, k]) => [tileAt(n, x, y), k])));
  const tap = (i: number) => {
    const next = new Map(plan);
    const was = stands.get(i);
    if (brush === "water" || next.get(i) === brush) next.delete(i);
    else if (was ? mineToRaise(i) && LAND_KINDS.indexOf(brush) > LAND_KINDS.indexOf(was.kind) : free.has(i)) next.set(i, brush);
    setArm(null);
    setPlan(next);
  };

  // the plot's square of the sea grid, tile by tile
  const x0 = Math.floor(parent.anchor.x / WATER_CELL) * WATER_CELL;
  const y0 = Math.floor(parent.anchor.y / WATER_CELL) * WATER_CELL;
  const grid = (press: (i: number) => void, chosen: (i: number) => LandKind | undefined, can: (i: number) => boolean, marked: (i: number) => boolean) => (
    <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${WATER_CELL}, minmax(0, 1fr))` }}>
      {Array.from({ length: WATER_CELL * WATER_CELL }, (_, k) => {
        const i = tileAt(n, x0 + (k % WATER_CELL), y0 + Math.floor(k / WATER_CELL));
        const kind = chosen(i) ?? stands.get(i)?.kind;
        return (
          <button
            key={k}
            type="button"
            disabled={i < 0 || !can(i)}
            onClick={() => press(i)}
            aria-label={kind ? t.kinds[kind] : t.water}
            className={`aspect-square rounded-[3px] ${marked(i) ? "ring-2 ring-amber-300" : ""} ${can(i) ? "" : kind ? "opacity-60" : "opacity-30"}`}
            style={{ background: kind ? COLOR[kind] : "#1d6a9c" }}
          />
        );
      })}
    </div>
  );
  const goods = (need: Record<string, number>, given: Record<string, number>, have: MyIslands | null) => (
    <ul className="space-y-1 text-sm">
      {Object.entries(need).filter(([, q]) => q > 0).sort(([a], [b]) => (a === "tide" ? -1 : b === "tide" ? 1 : 0)).map(([key, q]) => {
        const left = q - (given[key] ?? 0);
        const mine = key === "tide" ? have?.free ?? 0 : have?.store[key] ?? 0;
        return (
          <li key={key} className="flex items-baseline justify-between gap-2">
            <span>{key === "tide" ? "TIDE" : goodName(farm, key)}</span>
            <span className="text-right">
              <b className={left <= 0 ? "text-emerald-300" : ""}>{given[key] !== undefined || left < q ? `${num(given[key] ?? 0)} / ` : ""}{num(q)}</b>
              {left > 0 && <span className={`ms-2 text-xs ${mine >= left ? "text-emerald-300" : "text-amber-200"}`}>{t.have(num(mine))}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );

  const mine = me?.work;
  const own = mine && mine.plotId === parent.id ? mine : null;
  const permit = me?.permits.find((p) => p.plotId === parent.id);
  const canPlan = !work && (onLand ? true : most > 0 || stands.size > 0);
  const kindsHere = LAND_KINDS.filter((k) => !onLand || [...stands.values()].some((s) => s.lot === plot.id && LAND_KINDS.indexOf(s.kind) < LAND_KINDS.indexOf(k)));
  const high = cells.some(([, , k]) => LAND_HEIGHT[k] >= 4);

  return (
    <section id="plot-island" className={box}>
      {head}
      {onLand ? <p className="text-xs text-muted-foreground">{t.lotNote}</p> : <p className="text-xs text-muted-foreground">{most > 0 || stands.size ? t.about : t.noPlace}</p>}

      {work && work.status === "building" && work.readyAt && <p className="text-sm text-amber-200">{t.rising(when(work.readyAt))}</p>}
      {work && work.status === "open" && !own && <p className="text-sm text-amber-200">{t.risingOther(work.pct)}</p>}
      {own?.status === "open" && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-amber-200">{t.work} · {own.pct}%</p>
          <div className="h-2 overflow-hidden rounded-full bg-border"><div className="h-full bg-teal-300" style={{ width: `${own.pct}%` }} /></div>
          {goods(own.need, own.given, me)}
          <p className="text-xs text-muted-foreground">{t.days(own.days)}</p>
          <button disabled={busy} onClick={() => void run("give", () => giveIsland(session, plot.id), true)} className={MAIN}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hammer className="h-4 w-4" />}
            {arm === "give" ? t.confirm : t.give}
          </button>
          <p className="text-xs text-muted-foreground">{t.own} <Link to="/farm" className="underline">{t.market}</Link></p>
          <button disabled={busy} onClick={() => void run("cancel", () => cancelIsland(session, plot.id), true)} className={`${BUTTON} border border-rose-400/50 text-rose-200 hover:bg-rose-400/10`}>
            {arm === "cancel" ? t.confirm : t.cancel}
          </button>
        </div>
      )}

      {canPlan && kindsHere.length > 0 && (
        <div className="space-y-2.5">
          {onLand && <p className="text-sm font-medium">{t.raise}</p>}
          {!onLand && most > 0 && (
            <>
              <label className="block text-sm">
                {t.size(Math.min(size, most))}
                <input
                  type="range" min={1} max={most} value={Math.min(size, most)}
                  onChange={(e) => { const v = Number(e.target.value); setSize(v); grow(v, top, seed); }}
                  className="mt-1 w-full accent-teal-300"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-sm">
                {t.top}
                <select value={top} onChange={(e) => { const k = e.target.value as LandKind; setTop(k); grow(size, k, seed); }} className="h-9 rounded-md border border-border bg-background px-2 text-base sm:text-sm">
                  {LAND_KINDS.map((k) => <option key={k} value={k}>{t.kinds[k]}</option>)}
                </select>
              </label>
              <button onClick={() => { const s = seed + 1; setSeed(s); grow(size, top, s); }} className={QUIET}><Shuffle className="h-4 w-4" />{t.reshape}</button>
              <p className="text-xs text-muted-foreground">{t.max(most)}</p>
            </>
          )}
          <p className="text-xs text-muted-foreground">{t.paint}</p>
          <div className="flex flex-wrap gap-1">
            {[...kindsHere, "water" as const].map((k) => {
              const r = rules.kinds.find((q) => q.kind === k);
              return (
                <button key={k} onClick={() => setBrush(k)} aria-pressed={brush === k} className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs ${brush === k ? "border-teal-300 bg-teal-300/15" : "border-border text-muted-foreground"}`}>
                  {k === "water" ? <Waves className="h-3 w-3" /> : <span className="h-3 w-3 rounded-sm" style={{ background: COLOR[k] }} />}
                  {k === "water" ? t.water : t.kinds[k]}{r ? ` · ${num(r.tide)}` : ""}
                </button>
              );
            })}
          </div>
          {grid(tap, (i) => plan.get(i), (i) => free.has(i) || mineToRaise(i), (i) => plan.has(i))}
          {onLand && <p className="text-xs text-muted-foreground">{t.raiseNote}</p>}
          {cells.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{t.cost}</p>
              {goods(cost.need, {}, me)}
              <p className="text-xs text-muted-foreground">{t.days(cost.days)}. {t.own} <Link to="/farm" className="underline">{t.market}</Link></p>
              {square && <p className="text-xs text-amber-200">{t.square}</p>}
              {fresh > most && <p className="text-xs text-amber-200">{t.max(most)}</p>}
              {high && <p className="text-xs text-amber-200">{t.group(rules.params.island_group)}</p>}
            </div>
          )}

          {me && !me.era && <p className="text-sm text-amber-200">{t.era(techStrings(language).eraName(3))} <Link to="/tech" className="underline">{techStrings(language).title}</Link></p>}
          {me?.era && mine && !own && <p className="text-sm text-amber-200">{t.busyElsewhere}</p>}
          {me?.era && !mine && permit?.status === "open" && <p className="text-sm text-amber-200">{t.permitOpen(when(permit.endsAt))}</p>}
          {me?.era && !mine && !onLand && (!permit || permit.status === "refused") && (
            <>
              {permit && <p className="text-xs text-amber-200">{t.permitRefused}</p>}
              <button disabled={busy} onClick={() => void run("permit", () => askPermit(session, plot.id))} className={MAIN}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t.permit}</button>
              <p className="text-xs text-muted-foreground">{t.permitNote(rules.params.island_vote_hours)}</p>
            </>
          )}
          {me?.era && !mine && (permit?.status === "granted" || (onLand && !permit)) && (
            <>
              <button
                disabled={busy || !cells.length || square || fresh > most}
                onClick={() => void run("start", async () => { const r = await startIsland(session, plot.id, cells); if (r.ok) setPlan(new Map()); return r; }, true)}
                className={MAIN}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hammer className="h-4 w-4" />}
                {arm === "start" ? t.confirm : onLand ? t.raise : t.start}
              </button>
              <p className="text-xs text-muted-foreground">{t.startNote}</p>
            </>
          )}
        </div>
      )}

      {onLand && (
        <>
          <Link to="/agency" className={QUIET}>{t.sell}</Link>
          {plot.tiles.length > 1 && (
            <details className="rounded-md border border-border p-2.5">
              <summary className="cursor-pointer text-sm font-medium">{t.split}</summary>
              <div className="mt-2 space-y-2">
                <p className="text-xs text-muted-foreground">{t.splitNote}</p>
                {grid(
                  (i) => setCut((s) => { const next = new Set(s); if (!next.delete(i)) next.add(i); return next; }),
                  () => undefined, (i) => stands.get(i)?.lot === plot.id, (i) => cut.has(i),
                )}
                <button
                  disabled={busy || !cut.size || cut.size >= plot.tiles.length}
                  onClick={() => void run("split", () => splitLot(session, plot.id, [...cut].map((i) => [tileX(n, i), tileY(n, i)])), true, (d) => t.splitDone((d as { address: string }).address))}
                  className={QUIET}
                >
                  <Scissors className="h-4 w-4" />
                  {arm === "split" ? t.confirm : t.splitDo(cut.size)}
                </button>
              </div>
            </details>
          )}
          <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); void run("name", () => nameIsland(session, plot.id, name.trim())); }}>
            <input value={name} maxLength={28} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name} className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-2 text-base sm:text-sm" />
            <button disabled={busy || name.trim() === (plot.name ?? "")} className="rounded-md border border-teal-300/50 px-3 text-sm text-teal-100 disabled:opacity-50">{t.save}</button>
          </form>
        </>
      )}
    </section>
  );
}
