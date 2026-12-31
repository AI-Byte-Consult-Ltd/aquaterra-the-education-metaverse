import { hillStrings } from "@/game/founders/hillStrings";
import { isWater } from "@/game/travel/network";
import { RibbonPicker } from "@/game/lanterns/LanternCard";
import { tileAt, tileX, tileY } from "@/game/world/tiles";
import { seaStrings } from "@/game/sea/strings";
import type { Lanterns } from "@/game/lanterns/api";
import { lanternStrings } from "@/game/lanterns/strings";
import { IDEA_BY } from "@/game/lanterns/pier";
import { voteStrings } from "@/game/ideas/voteStrings";
import { drawKitchenHouse, KITCHEN_DESIGN } from "@/game/world/kitchenHouse";
import { packStrings } from "@/game/exchange/packs";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { Anchor, Box, Building2, Car, Coins, Factory, Hammer, Home, Loader2, RotateCcw, RotateCw, Scale, Sprout, Trash2, Users, X, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import type { Plot, World } from "@/game/world/generator";
import {
  buildingFor,
  builtBuilding,
  COTTAGE_CHOICES,
  designCottage,
  designTower,
  hasHouse,
  isCentre,
  LEVEL_FLOORS,
  nftBuilding,
  starterKind,
  TOWER_CHOICES,
  towerChoice,
  towerSite,
  type Building,
  type Built,
} from "@/game/world/buildings";
import { cottagePalette, drawCottage } from "@/game/world/cottages";
import { drawSignature, SIGNATURES, type SignatureId } from "@/game/world/signature";
import { shade } from "@/game/world/palette";
import { signatureStrings } from "./signatureStrings";
import { WorldRenderer } from "@/game/world/renderer";
import type { WorldStrings } from "@/game/world/strings";
import type { PlotOwner } from "@/game/economy/EconomyContext";
import { buildOn, collectIncome, demolish, finishNow, rushFee, raiseTower, sellBuilding, withPermit, type BuildRules, type MyBuilding, type Result } from "./api";
import type { BuildStrings } from "./strings";
import { fetchCatalog, materialsSaving, recipeFor, type MyIndustry } from "@/game/industry/api";
import { farmStrings, goodName } from "@/game/farm/strings";
import { loadStaff, staffPlan, type PlotStaff } from "@/game/orders/workers";
import SendAllButton from "@/game/crew/SendAllButton";
import { canSendAll } from "@/game/crew/plan";
import { CrewHelp, CrewPlaceCard, HireBuilders, useCrews, type Crews } from "@/game/crew/CrewPanel";
import PierPanel, { pierStrings } from "./PierPanel";
import IslandPanel from "@/game/islands/IslandPanel";
import { isOpenWater, type Cell } from "@/game/islands/ground";
import { GROUND } from "@/game/islands/world";
import { workTiles } from "@/game/islands/useIslands";
import type { Islands } from "@/game/islands/api";
import { uiStrings } from "@/game/ui/strings";
import { useLanguage } from "@/i18n/LanguageContext";
import { ERAS, ERA_CHOICES, eraDesign, type Era } from "@/game/world/eras";
import { fetchTech, openEras, type TechTree } from "@/game/tech/api";
import { eraGives } from "@/game/tech/gives";
import { techStrings } from "@/game/tech/strings";
import { eraTone } from "@/game/tech/eraTone";
import { isCoastal, pierDraw, type Pier, type PierRules } from "./piers";
import type { Thing } from "@/game/home/things";
import { thingIcon } from "@/game/home/names";
import HomePanel from "@/game/home/HomePanel";
import type { HomeData } from "@/game/home/useHome";
import NftPlotPanel from "@/game/nft/NftPlotPanel";
import { BUILDING_KINDS } from "@/game/nft/api";

/** Arrange mode in the plan of the plot: which thing is being moved, and what to do on a tap. */
export interface Arranging {
  selected: string | null;
  onPick: (id: string | null) => void;
  onPlace: (id: string, x: number, y: number) => void;
}


/** What a construction takes in materials, and how much of the price the storehouse covers. */
function Materials({ cat, kind, cost }: { cat: MyIndustry | null; kind: "cottage" | "tower"; cost: number }) {
  const { language } = useLanguage();
  if (!cat?.recipes) return null;
  const tfarm = farmStrings(language);
  const t = uiStrings(language).plot;
  const saved = materialsSaving(cat, cat.store ?? {}, kind, cost);
  return (
    <p className="text-xs text-amber-200/90">
      {t.materials}: {recipeFor(cat, kind, cost).map((x) => `${x.qty} ${goodName(tfarm, x.key)}`).join(", ")}.{" "}
      {saved > 0 ? t.storeCovers(saved) : t.depot}{" "}
      <Link to="/industry" className="underline">{t.industry}</Link>
    </p>
  );
}

interface Props {
  world: World;
  plot: Plot;
  built: Map<number, Built>;
  rules: BuildRules | null;
  /** The home of the Starter Pack waits: the next cottage costs nothing. */
  freeHome?: boolean;
  mine: MyBuilding | null;
  owner: PlotOwner | null;
  session: string | null;
  t: BuildStrings;
  tw: WorldStrings;
  piers: Map<number, Pier>;
  pierRules: PierRules;
  onChanged: () => Promise<void>;
  onClose: () => void;
  /** Selling and buying this plot, and the way to my next one. */
  trade?: ReactNode;
  /** The lanterns of the pier and the ribbons of homes (src/game/lanterns). */
  lanterns?: Lanterns;
  onLanterns?: (l: Lanterns) => void;
  /** What stands on plots (src/game/home), my things and the neighbours' decor. */
  things?: Thing[];
  home?: HomeData;
  /** Open straight in arrange mode (from "Arrange" on a thing). */
  arrangeStart?: boolean;
  /** Move a thing of mine to a spot on this plot (null: back to its usual place). */
  onArrange?: (id: string, spot: { plotId: number; x: number; y: number } | null) => void;
  onHomeChanged?: () => Promise<void> | void;
  /** Land that residents raise from the sea (src/game/islands). */
  islands?: Islands | null;
  /** My colour, for my vehicles and hulls. */
  hue?: number;
}

type Choice = { kind: "cottage" | "tower"; design: number } | null;

/** Workers of this plot: people living in a home, or workers at a company or field (server/city). */
function PlotWorkers({ world, plot, crews }: { world: World; plot: Plot; crews: Crews | null }) {
  const [st, setSt] = useState<PlotStaff | null>(null);
  const { language } = useLanguage();
  const t = uiStrings(language).plot;
  useEffect(() => {
    let stop = false;
    void loadStaff().then((g) => !stop && setSt(staffPlan(world, g).perPlot.get(plot.id) ?? null));
    return () => {
      stop = true;
    };
  }, [world, plot.id]);
  const place = crews?.view?.places.find((p) => p.plotId === plot.id);
  if (!st && !place) return null;
  return (
    <section className="space-y-1 rounded-xl border border-orange-400/40 bg-orange-400/5 p-3 text-sm">
      <h3 className="flex items-center gap-1.5 font-semibold text-orange-200"><Users className="h-4 w-4" />{t.workers}</h3>
      {st?.people !== undefined && <p>{t.lives(st.people)}</p>}
      {place && <><CrewPlaceCard p={place} crews={crews!} />{canSendAll(crews!.view) && crews!.view!.places.length > 1 && <SendAllButton />}<CrewHelp view={crews!.view!} /></>}
      {!place && st?.jobs !== undefined && (
        <p>
          {t.jobs(st.workers ?? 0, st.jobs, Math.round((st.output ?? 1) * 100))}
          {st.workers !== undefined && st.workers < st.jobs ? t.moreHomes : "."}
        </p>
      )}
      <Link to="/orders" className="text-xs underline">{t.workforce}</Link>
    </section>
  );
}

/** The plot opened on (almost) the whole screen: the main place where residents build. */
export default function PlotView({ world, plot, built, rules, freeHome, mine, owner, session, t, tw, piers, pierRules, onChanged, onClose, trade, lanterns, onLanterns, things = [], home, arrangeStart, onArrange, onHomeChanged, islands = null, hue = 200 }: Props) {
  const [landPlan, setLandPlan] = useState<Cell[]>([]);
  const [pierPreview, setPierPreview] = useState<number | null>(null);
  const { language } = useLanguage();
  const ui = uiStrings(language);
  const tl = lanternStrings(language);
  const ts = signatureStrings(language);
  const [arranging, setArranging] = useState(!!arrangeStart);
  const [moving, setMoving] = useState<string | null>(null);
  const here = useMemo(() => things.filter((x) => x.plotId === plot.id), [things, plot.id]);
  const pier = piers.get(plot.id) ?? null;
  const coastal = isCoastal(world, plot);
  const [view, setView] = useState<"side" | "top">(arrangeStart ? "top" : "side");
  const [choice, setChoice] = useState<Choice>(null);
  const [busy, setBusy] = useState(false);
  const [arm, setArm] = useState<string | null>(null);
  const crews = useCrews(session, () => void onChanged());
  const site = crews.view?.sites.find((x) => x.plotId === plot.id);
  const [cat, setCat] = useState<MyIndustry | null>(null);
  useEffect(() => {
    if (session) void fetchCatalog(session).then((r) => r.ok && setCat(r.data));
  }, [session, busy]);
  const [tech, setTech] = useState<TechTree | null>(null);
  const [era, setEra] = useState<Era>(7);
  useEffect(() => {
    // the era tree of the realm this plot's land belongs to
    void fetchTech(null, null, plot.id).then((r) => r.ok && setTech(r.data));
  }, [plot.id]);
  const opened = openEras(tech);
  const tt = techStrings(language);
  /** Extra income of a home of this era on this land, percent. */
  const eraPlus = (e: number) => (tech ? eraGives(tech, e).home : 0);
  const newest = tech?.eras.filter((e) => e.done).pop();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);
  // fresh data from the office (built, finished now): judge it by the clock of now, not of the last tick,
  // else a house finished a second ago still shows "under construction" for up to half a minute
  useEffect(() => setNow(Date.now()), [built]);
  // Esc closes the window
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const b = built.get(plot.id) ?? null;
  const start = buildingFor(world, plot);
  const standing: Building | null = b ? builtBuilding(world, plot, b, now / 1000) : start;
  const has = b ? b.kind !== "empty" : !!start;
  // a house I built is taken down first; only the starter home of the map makes room by itself
  const oldHouse = !!b && b.kind !== "empty";
  const nftHere = home?.nft?.map.find((m) => m.plotId === plot.id && BUILDING_KINDS.includes(m.kind)) ?? null;
  const nftLook = useMemo(() => (nftHere ? nftBuilding(world, plot, { asset: nftHere.asset, name: nftHere.name, kind: nftHere.kind }) : null), [world, plot, nftHere]);
  const yours = !!owner?.mine;
  const canBuild = hasHouse(plot);
  // a ribbon hangs on the pier for homes of its district, and at the door of the Harbour Kitchen house anywhere
  const kitchenHome = b?.kind === "cottage" && b.design === KITCHEN_DESIGN;
  const homeLit = !!lanterns?.homes.some((l) => l.plotId === plot.id) || (kitchenHome && b!.readyAt * 1000 <= now);
  const towerOk = towerSite(plot);
  const centre = isCentre(world, plot);
  const building = !!b && b.kind !== "empty" && b.readyAt * 1000 > now;
  const biome = plot.district >= 0 ? world.districts[plot.district].biome : "temperate";

  // what the views show: the chosen design as a preview, else what stands
  const previewBuilt: Built | null = choice ? { kind: choice.kind, level: choice.kind === "tower" ? 3 : 0, design: choice.design, readyAt: 0 } : null;
  const shown: Building | null = previewBuilt ? builtBuilding(world, plot, previewBuilt, now / 1000) : standing;

  const run = useCallback(
    async (key: string, f: () => Promise<Result<unknown>>, ok: string) => {
      if (arm !== key) {
        setArm(key);
        return;
      }
      setArm(null);
      setBusy(true);
      const r = await f();
      setBusy(false);
      if (!r.ok) toast.error(t.errors[r.error]);
      else {
        toast.success(ok);
        // the old house is down: the design picked for the new one stays
        if (key !== "demolish") setChoice(null);
      }
      await onChanged();
    },
    [arm, onChanged, t],
  );

  const p = rules?.params;
  const level = b?.kind === "tower" ? b.level : -1;
  const next = level >= 0 && level < 3 ? level + 1 : null;
  const nextFloors = next !== null ? LEVEL_FLOORS[next] : 0;
  const overLimit = centre && rules ? nextFloors > rules.centreHeight : false;

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/70 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-sm md:p-5" role="dialog" aria-modal="true" aria-label={plot.address}>
      <div className="relative flex w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl md:flex-row">
        {/* the plot itself */}
        <div className="relative min-h-[45dvh] flex-1 bg-[#0b1622] md:min-h-0">
          {view === "side" ? (
            <SideView world={world} plot={plot} built={built} nft={nftLook} preview={previewBuilt} piers={piers} pierPreview={pierPreview} things={things} hue={hue} ribbons={lanterns?.ribbons} founders={lanterns?.founders} landPlan={landPlan} islands={islands} />
          ) : (
            <TopView
              world={world}
              plot={plot}
              building={shown}
              t={t}
              things={here}
              arrange={
                arranging && onArrange
                  ? { selected: moving, onPick: setMoving, onPlace: (id, x, y) => { onArrange(id, { plotId: plot.id, x, y }); setMoving(null); } }
                  : null
              }
            />
          )}
          <div className="absolute left-3 top-3 flex gap-1 rounded-lg border border-border bg-background/85 p-1 backdrop-blur">
            {(["side", "top"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${view === v ? "bg-cyan-400 text-black" : "text-muted-foreground hover:text-foreground"}`}
              >
                {v === "side" ? <Box className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                {v === "side" ? t.view3d : t.viewTop}
              </button>
            ))}
          </div>
          {choice && (
            <p className="absolute bottom-3 left-3 rounded-md bg-cyan-400/90 px-2.5 py-1 text-xs font-semibold text-black">
              {choice.kind === "tower" ? `${shown?.tower?.name ?? ""} · ${t.floors(60)}` : t.chooseDesign}
            </p>
          )}
        </div>

        {/* the building office */}
        <aside className="max-h-[50vh] w-full space-y-4 overflow-auto border-t border-border p-4 md:max-h-none md:w-96 md:border-l md:border-t-0">
          <button onClick={onClose} aria-label={t.close} className="absolute end-3 top-3 z-10 rounded-md bg-background/80 p-1 text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
          <div className="pr-8">
            <h2 className="font-display text-xl font-bold">{plot.address}</h2>
            <p className="text-sm text-muted-foreground">
              {plot.district >= 0 ? world.districts[plot.district].name : tw.openSea} · {(plot.tiles.length * 400).toLocaleString("en")} {tw.m2}
            </p>
          </div>
          {trade}
          {/* everything this plot can do, one tap away */}
          {yours && (
            <div className="grid grid-cols-2 gap-1.5 text-sm">
              {canBuild && (
                <button onClick={() => document.getElementById("plot-build")?.scrollIntoView({ behavior: "smooth" })} className="flex h-9 items-center justify-center gap-1.5 rounded-md border border-primary/50 text-primary hover:bg-primary/10">
                  <Hammer className="h-4 w-4" />
                  {t.build}
                </button>
              )}
              <Link to={`/farm?plot=${plot.id}`} className="flex h-9 items-center justify-center gap-1.5 rounded-md border border-emerald-400/50 text-emerald-200 hover:bg-emerald-400/10">
                <Sprout className="h-4 w-4" />
                {t.farm}
              </Link>
              <Link to={`/industry?plot=${plot.id}`} className="flex h-9 items-center justify-center gap-1.5 rounded-md border border-orange-400/50 text-orange-200 hover:bg-orange-400/10">
                <Factory className="h-4 w-4" />
                {ui.plot.company}
              </Link>
              {coastal && (
                <button onClick={() => document.getElementById("plot-pier")?.scrollIntoView({ behavior: "smooth" })} className="flex h-9 items-center justify-center gap-1.5 rounded-md border border-sky-400/50 text-sky-200 hover:bg-sky-400/10">
                  <Anchor className="h-4 w-4" />
                  {pier ? pierStrings(language).levels[pier.level] : ui.plot.buildPier}
                </button>
              )}
            </div>
          )}
          {yours && session && onLanterns && homeLit && (
            <RibbonPicker plotId={plot.id} value={lanterns?.ribbons.get(plot.id) ?? null} onSaved={onLanterns} />
          )}
          {/* what the map card leaves out to stay small */}
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-border p-3 text-sm">
            {plot.district >= 0 && (
              <>
                <dt className="text-muted-foreground">{tw.climate}</dt>
                <dd className="font-medium">{tw.biomes[world.districts[plot.district].biome]}</dd>
              </>
            )}
            <dt className="text-muted-foreground">{tw.landscape}</dt>
            <dd className="font-medium">{tw.landscapes[plot.landscape]}</dd>
            <dt className="text-muted-foreground">{tw.toTower}</dt>
            <dd className="font-medium">
              {(Math.round((plot.distance * 20) / 100) / 10).toLocaleString("en")} {tw.km}
            </dd>
            {!plot.water && (
              <>
                <dt className="text-muted-foreground">{tw.water}</dt>
                <dd className="font-medium">{plot.waterView ? tw.yes : tw.no}</dd>
              </>
            )}
          </dl>
          {plot.ground && <p className="text-xs text-muted-foreground">{canBuild ? hillStrings(language).free.replace("{n}", (plot.ground.length * 400).toLocaleString("en")) : hillStrings(language).full}</p>}
          {plot.water && !isOpenWater(plot) && <p className="text-xs text-muted-foreground">{tw.waterNote}</p>}
          <IslandPanel world={world} plot={plot} islands={islands} yours={yours} session={session} onPlan={setLandPlan} onChanged={onChanged} />

          <section className="space-y-1.5 rounded-lg border border-border p-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <Home className="h-4 w-4 text-primary" />
              {t.onPlot}
            </h3>
            {nftHere && !(b && b.kind !== "empty") ? (
              <p className="text-sm">✨ {nftHere.name.replace(/^\s*into the metaverse:\s*/i, "")}</p>
            ) : !has || !standing ? (
              <p className="text-sm text-muted-foreground">{building ? t.foundation : t.nothingYet}</p>
            ) : (
              <p className="text-sm">
                {standing.tower ? `${standing.tower.name} · ${standing.floors === 1 ? t.foundation : t.floors(standing.floors)}` : b?.kind === "cottage" ? t.cottage : starterKind(start) === "works" ? t.works : t.starterHome}
                {standing.cottage ? ` · ${tw.cottageMaterials[standing.cottage.material]} ${tw.cottageForms[standing.cottage.form]}, ${t.floors(standing.floors)}` : ""}
              </p>
            )}
            {kitchenHome && <p className="text-xs text-amber-200">{tl.house} · {voteStrings(language).by(IDEA_BY)}</p>}
            {building && b && <p className="text-xs font-medium text-amber-300">{t.underConstruction(t.readyIn(b.readyAt * 1000 - now))}{b.kind === "tower" && b.level > 0 ? ` · ${t.floors(LEVEL_FLOORS[b.level])}` : ""}</p>}
            {building && b && yours && session && rushFee(b, rules, now) > 0 && (
              <div className="mt-1 space-y-1">
                <button
                  disabled={busy}
                  onClick={() => {
                    const fee = rushFee(b, rules, Date.now());
                    void run("rush", () => finishNow(session, plot.id, fee), t.finished(fee));
                  }}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-amber-300 to-orange-400 text-sm font-semibold text-black shadow-[0_0_18px_rgba(251,191,36,0.35)] hover:from-amber-200 hover:to-orange-300 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                  {arm === "rush" ? t.confirm : t.finishNow(rushFee(b, rules, now))}
                </button>
                <p className="text-[11px] leading-snug text-muted-foreground">{t.finishNote}</p>
                {site?.tide != null && <HireBuilders tide={site.tide} busy={busy || crews.busy !== null} poor={crews.view!.balance < site.tide} onHire={() => void crews.hire(plot.id, site.tide!)} />}
              </div>
            )}
            {mine && !building && (mine.rate > 0 ? <p className="text-xs text-muted-foreground">{t.income(mine.rate, Number(mine.taxPct))}</p> : <p className="text-xs text-muted-foreground">{t.noIncome}</p>)}
            {mine && mine.pending > 0 && (
              <button
                disabled={busy}
                onClick={async () => {
                  if (!session) return;
                  setBusy(true);
                  const r = await collectIncome(session);
                  setBusy(false);
                  if (!r.ok) toast.error(t.errors[r.error]);
                  else toast.success(t.collected(r.data.amount, r.data.tax));
                  await onChanged();
                }}
                className="mt-1 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-emerald-400 text-sm font-semibold text-black hover:bg-emerald-300 disabled:opacity-50"
              >
                <Coins className="h-4 w-4" />
                {t.collect} · {mine.pending.toLocaleString("en")} TIDE
              </button>
            )}
          </section>

          <NftPlotPanel plot={plot} nft={home?.nft ?? null} session={session} yours={yours} hasBuilding={!!b && b.kind !== "empty"} onChanged={async () => { await onHomeChanged?.(); }} />

          {home ? (
            <HomePanel
              plot={plot}
              things={here}
              home={home}
              session={session}
              yours={yours}
              owner={owner}
              arranging={arranging}
              moving={moving}
              onArrangeToggle={() => {
                const on = !arranging;
                setArranging(on);
                setMoving(null);
                if (on) setView("top");
              }}
              onMove={(id) => {
                setArranging(true);
                setView("top");
                setMoving(id);
              }}
              onReset={() => here.filter((x) => x.mine).forEach((x) => onArrange?.(x.id, null))}
              onChanged={async () => {
                await onHomeChanged?.();
              }}
            />
          ) : (
            <section className="space-y-1.5 rounded-lg border border-dashed border-border p-3">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                <Car className="h-4 w-4 text-primary" />
                {t.assets}
              </h3>
              <p className="text-xs text-muted-foreground">{t.assetsSoon}</p>
            </section>
          )}

          {centre && rules && (
            <p className="rounded-md bg-muted/60 p-2.5 text-xs text-muted-foreground">
              {t.centreLimit(rules.centreHeight)}{" "}
              <Link to="/state/new" className="text-primary hover:underline">
                {t.centreLaw}
              </Link>
            </p>
          )}

          {!canBuild ? (
            !isOpenWater(plot) && !plot.ground && <p className="text-sm text-muted-foreground">{t.noBuild}</p>
          ) : !session ? (
            <p className="text-sm text-muted-foreground">{t.signIn}</p>
          ) : !owner ? (
            <p className="text-sm text-muted-foreground">{t.buyFirst}</p>
          ) : !yours ? (
            <p className="text-sm text-muted-foreground">{t.notYours}</p>
          ) : !rules || !p ? (
            <p className="text-sm text-muted-foreground">{t.serverDown}</p>
          ) : (
            <section id="plot-build" className="space-y-3">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                <Hammer className="h-4 w-4 text-primary" />
                {t.build}
              </h3>

              {/* raise a skyscraper that stands here */}
              {next !== null && (
                <div className="space-y-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/5 p-3">
                  <p className="text-sm font-medium">{t.raise(nextFloors)}</p>
                  <p className="text-xs text-muted-foreground">{t.cost(p[`tower_cost_${next}` as const], withPermit(p[`tower_cost_${next}` as const], rules) - p[`tower_cost_${next}` as const], p[`hours_${next}` as const])}</p>
                  <Materials cat={cat} kind="tower" cost={p[`tower_cost_${next}` as const]} />
                  {overLimit ? (
                    <p className="text-xs text-rose-300">{t.errors.height_limit}</p>
                  ) : (
                    <button
                      disabled={busy || building}
                      onClick={() => run("raise", () => raiseTower(session, plot.id), t.done)}
                      className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-cyan-400 text-sm font-semibold text-black hover:bg-cyan-300 disabled:opacity-50"
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Building2 className="h-4 w-4" />}
                      {arm === "raise" ? t.confirm : building ? t.errors.building : t.pay(withPermit(p[`tower_cost_${next}` as const], rules) - (cat ? materialsSaving(cat, cat.store ?? {}, "tower", p[`tower_cost_${next}` as const]) : 0))}
                    </button>
                  )}
                </div>
              )}

              <Ladder rules={rules} t={t} level={level} />

              {/* new building: choose a design, see it on the plot, pay */}
              <div className="space-y-2">
                {/* the founding catalogue: modern homes and skyscrapers need the Electric Age in this land */}
                {opened.has(2) ? (<>
                <p className="text-xs font-medium text-muted-foreground">{t.buildCottage}</p>
                <button
                  onClick={() => setChoice(choice?.kind === "cottage" && choice.design === KITCHEN_DESIGN ? null : { kind: "cottage", design: KITCHEN_DESIGN })}
                  aria-pressed={choice?.kind === "cottage" && choice.design === KITCHEN_DESIGN}
                  className={`flex w-full items-center gap-3 rounded-md border p-2 text-start ${choice?.kind === "cottage" && choice.design === KITCHEN_DESIGN ? "border-cyan-400 bg-cyan-400/10" : "border-amber-300/50 hover:border-primary"}`}
                >
                  <KitchenThumb />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{tl.house}</span>
                    <span className="block text-xs leading-snug text-muted-foreground">{tl.houseText}</span>
                    <span className="mt-1 block text-xs text-amber-200">{voteStrings(language).by(IDEA_BY)}</span>
                  </span>
                </button>
                <div className="grid grid-cols-3 gap-1.5">
                  {Array.from({ length: COTTAGE_CHOICES }, (_, k) => (
                    <button
                      key={k}
                      onClick={() => setChoice(choice?.kind === "cottage" && choice.design === k ? null : { kind: "cottage", design: k })}
                      aria-pressed={choice?.kind === "cottage" && choice.design === k}
                      className={`rounded-md border p-1 ${choice?.kind === "cottage" && choice.design === k ? "border-cyan-400 bg-cyan-400/10" : "border-border hover:border-primary"}`}
                    >
                      <CottageThumb world={world} plot={plot} design={k} />
                      <span className="block text-[10px] text-muted-foreground">{t.design(k + 1)}</span>
                    </button>
                  ))}
                </div>
                <p className="text-xs font-medium text-muted-foreground">{t.buildTower}</p>
                {towerOk && (
                  <>
                    <p className="text-[11px] text-amber-200">{ts.title}</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SIGNATURES.map((x) => {
                        const on = choice?.kind === "tower" && choice.design === x.design;
                        return (
                          <button
                            key={x.id}
                            onClick={() => setChoice(on ? null : { kind: "tower", design: x.design })}
                            aria-pressed={on}
                            title={ts.idea[x.id]}
                            className={`flex flex-col rounded-md border p-1 text-center ${on ? "border-cyan-400 bg-cyan-400/10" : "border-amber-300/40 hover:border-primary"}`}
                          >
                            <SignatureThumb id={x.id} />
                            <span className="mt-1 block text-[10px] leading-tight">{x.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    {SIGNATURES.filter((x) => choice?.kind === "tower" && choice.design === x.design).map((x) => (
                      <p key={x.id} className="text-xs leading-snug text-muted-foreground">{ts.idea[x.id]}</p>
                    ))}
                    <p className="text-[11px] text-muted-foreground">{ts.glass}</p>
                  </>
                )}
                {towerOk ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    {Array.from({ length: TOWER_CHOICES }, (_, k) => {
                      const d = towerChoice(plot, k);
                      const tower = designTower(world, plot, 60, d).tower!;
                      const on = choice?.kind === "tower" && choice.design === d;
                      return (
                        <button
                          key={k}
                          onClick={() => setChoice(on ? null : { kind: "tower", design: d })}
                          aria-pressed={on}
                          className={`rounded-md border p-1.5 text-left ${on ? "border-cyan-400 bg-cyan-400/10" : "border-border hover:border-primary"}`}
                        >
                          <span className="mb-1 block h-8 rounded-sm" style={{ background: `linear-gradient(180deg, rgb(${tower.glass.join(",")}), rgb(${tower.frame.join(",")}))` }} />
                          <span className="block truncate text-[10px] leading-tight">{tower.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  !plot.ground && <p className="text-xs text-muted-foreground">{t.towerNeedsLand}</p>
                )}
                </>) : (
                  <p className="rounded-md border border-dashed border-border p-2 text-xs text-muted-foreground">{tt.modernLocked}</p>
                )}
                {/* designs of the eras of the city technology tree */}
                <p className="pt-1 text-xs font-medium text-muted-foreground">{tt.buildEra}</p>
                {newest && eraPlus(newest.era) > 0 && (
                  <button type="button" onClick={() => setEra(newest.era)} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border-[2.5px] border-[#17203a] bg-gradient-to-b from-[#fff6cf] to-[#ffd257] px-3 font-display text-sm font-extrabold text-[#17203a]">
                    <span>{tt.eraName(newest.era)}</span><span>+{eraPlus(newest.era)}% TIDE</span>
                  </button>
                )}
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {(tech ? tech.eras.map((x) => x.era) : [...ERAS]).map((e) => {
                    return (
                      <button key={e} type="button" onClick={() => setEra(e)} aria-pressed={era === e}
                        className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${era === e ? `${eraTone(e).ring} ${eraTone(e).text}` : "border-border text-muted-foreground"}`}
                        style={era === e ? { background: `linear-gradient(135deg, ${eraTone(e).from}, ${eraTone(e).to})` } : undefined}>
                        {!opened.has(e) && <span aria-hidden>🔒</span>}{tt.eraName(e)}{eraPlus(e) > 0 && <span className="text-emerald-300">+{eraPlus(e)}%</span>}
                      </button>
                    );
                  })}
                </div>
                {!opened.has(era) ? (
                  <Link to="/tech" className="block rounded-md border border-dashed border-border p-2 text-xs text-cyan-300 underline">{tt.eraLocked}</Link>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    {Array.from({ length: ERA_CHOICES }, (_, k) => {
                      const d = eraDesign(era, k);
                      const on = choice?.kind === "cottage" && choice.design === d;
                      return (
                        <button key={"c" + k} onClick={() => setChoice(on ? null : { kind: "cottage", design: d })} aria-pressed={on}
                          className={`rounded-md border p-1 ${on ? "border-cyan-400 bg-cyan-400/10" : "border-border hover:border-primary"}`}>
                          <CottageThumb world={world} plot={plot} design={d} />
                          <span className="block text-[10px] text-muted-foreground">{t.design(k + 1)}</span>
                        </button>
                      );
                    })}
                    {towerOk && (tech?.eras.find((x) => x.era === era)?.towers ?? (era !== 6 && era !== 7)) && Array.from({ length: ERA_CHOICES }, (_, k) => {
                      const d = eraDesign(era, k);
                      const tower = designTower(world, plot, 60, d).tower!;
                      const on = choice?.kind === "tower" && choice.design === d;
                      return (
                        <button key={"t" + k} onClick={() => setChoice(on ? null : { kind: "tower", design: d })} aria-pressed={on}
                          className={`rounded-md border p-1.5 text-left ${on ? "border-cyan-400 bg-cyan-400/10" : "border-border hover:border-primary"}`}>
                          <span className="mb-1 block h-8 rounded-sm" style={{ background: `linear-gradient(180deg, rgb(${tower.glass.join(",")}), rgb(${tower.frame.join(",")}))` }} />
                          <span className="block truncate text-[10px] leading-tight">{tower.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {choice && (
                  <div className="space-y-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/5 p-3">
                    {(() => {
                      const cost = choice.kind === "cottage" ? p.cottage_cost : p.tower_cost_0;
                      const free = freeHome && choice.kind === "cottage";
                      // the starter home of the map is cleared for it, a building of mine is not
                      const total = free ? 0 : withPermit(cost, rules) + (has && !oldHouse ? p.demolish_cost : 0) - (cat ? materialsSaving(cat, cat.store ?? {}, choice.kind, cost) : 0);
                      return (
                        <>
                          <p className="text-sm font-medium">{choice.kind === "cottage" ? t.buildCottage : t.buildTower}</p>
                          {free ? <p className="text-xs font-semibold text-emerald-300">{packStrings(language).homeFree}</p> : (
                            <>
                              <p className="text-xs text-muted-foreground">{t.cost(cost, withPermit(cost, rules) - cost, choice.kind === "cottage" ? p.hours_cottage : p.hours_0)}</p>
                              <Materials cat={cat} kind={choice.kind} cost={cost} />
                            </>
                          )}
                          {has && <p className="text-xs text-amber-300">{oldHouse ? t.errors.occupied : t.replaceNote}</p>}
                          {oldHouse ? (
                            <button
                              disabled={busy}
                              onClick={() => run("demolish", () => demolish(session, plot.id), t.done)}
                              className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-rose-400 text-sm font-semibold text-black hover:bg-rose-300 disabled:opacity-50"
                            >
                              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                              {arm === "demolish" ? t.confirm : t.demolish(p.demolish_cost)}
                            </button>
                          ) : <button
                            disabled={busy}
                            onClick={() => run("build", () => buildOn(session, plot.id, choice.kind, choice.design, has), t.done)}
                            className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-cyan-400 text-sm font-semibold text-black hover:bg-cyan-300 disabled:opacity-50"
                          >
                            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hammer className="h-4 w-4" />}
                            {arm === "build" ? t.confirm : free && total === 0 ? packStrings(language).buildHome : t.pay(total)}
                          </button>}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {has && (
                <div className="flex flex-col gap-1.5 border-t border-border pt-3">
                  {b && b.kind !== "empty" && mine && (
                    <button
                      disabled={busy}
                      onClick={() => run("sell", () => sellBuilding(session, plot.id), t.done)}
                      className="flex h-9 items-center justify-center gap-2 rounded-md border border-border text-sm hover:border-primary disabled:opacity-50"
                    >
                      <Coins className="h-4 w-4" />
                      {arm === "sell" ? t.confirm : t.sell(Math.floor((mine.invested * p.sell_back_pct) / 100))}
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => run("demolish", () => demolish(session, plot.id), t.done)}
                    className="flex h-9 items-center justify-center gap-2 rounded-md border border-rose-400/50 text-sm text-rose-300 hover:bg-rose-400/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    {arm === "demolish" ? t.confirm : t.demolish(p.demolish_cost)}
                  </button>
                  {cat?.laws && <p className="text-xs text-muted-foreground">{ui.plot.demolish(cat.laws.salvagePct)}</p>}
                </div>
              )}
            </section>
          )}
          <PierPanel
            key={`${pier?.level ?? 0}:${pier?.readyAt ?? 0}:${pier?.access ?? ""}:${pier?.fee ?? 0}`}
            world={world}
            plot={plot}
            pier={pier}
            rules={pierRules}
            yours={yours && !!session}
            session={session}
            onPreview={setPierPreview}
            onChanged={onChanged}
          />
          <PlotWorkers world={world} plot={plot} crews={yours && session ? crews : null} />
        </aside>
      </div>
    </div>
  );
}

/** Foundation → 10 → 30 → 60 floors, with what each level costs and earns. */
function Ladder({ rules, t, level }: { rules: BuildRules; t: BuildStrings; level: number }) {
  const p = rules.params;
  const rows = [0, 1, 2, 3].map((l) => ({
    l,
    label: l === 0 ? t.foundation : t.floors(LEVEL_FLOORS[l]),
    cost: withPermit(p[`tower_cost_${l}` as const], rules),
    income: l === 0 ? 0 : p[`tower_income_${l}` as const],
    tax: l <= 1 ? rules.incomeTaxPct : rules.incomeTaxPct + (l - 1) * p.tower_tax_step_pct,
  }));
  return (
    <details className="rounded-lg border border-border p-3 text-xs">
      <summary className="cursor-pointer font-medium">{t.ladder}</summary>
      <p className="mt-1.5 text-muted-foreground">{t.ladderNote}</p>
      <table className="mt-2 w-full">
        <tbody>
          {rows.map((r) => (
            <tr key={r.l} className={r.l === level ? "text-cyan-200" : r.l < level ? "text-muted-foreground line-through" : ""}>
              <td className="py-0.5">{r.label}</td>
              <td className="text-right">{r.cost.toLocaleString("en")} TIDE</td>
              <td className="text-right">{r.income ? `+${r.income}/day` : "—"}</td>
              <td className="text-right">{r.income ? `${r.tax}%` : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** A close look at the plot and its neighbours, from the side, in the map's own renderer. */
function SideView({ world, plot, built, nft, preview, piers, pierPreview, things, hue, ribbons, founders, landPlan, islands }: { landPlan: Cell[]; islands: Islands | null; ribbons?: Lanterns["ribbons"]; founders?: Lanterns["founders"]; world: World; plot: Plot; built: Map<number, Built>; nft: Building | null; preview: Built | null; piers: Map<number, Pier>; pierPreview: number | null; things: Thing[]; hue: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rRef = useRef<WorldRenderer | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const r = new WorldRenderer(canvas, world, { tower: "First Light Tower" });
    rRef.current = r;
    const size = () => {
      const rect = wrap.getBoundingClientRect();
      r.resize(rect.width, rect.height, Math.min(window.devicePixelRatio || 1, 2));
    };
    size();
    r.liftSelected = false;
    r.pickThings = false;
    r.selectedPlot = plot.id;
    const big = plot.tiles.length >= 5;
    r.focusTile(plot.anchor.x, plot.anchor.y, big ? 2.2 : 3.4);
    const ro = new ResizeObserver(size);
    ro.observe(wrap);
    let raf = 0;
    const loop = (time: number) => {
      r.draw(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // drag to look around, wheel to zoom
    let last: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      last = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (!last) return;
      r.pan(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => (last = null);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      r.zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - rect.left, e.clientY - rect.top);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
      rRef.current = null;
    };
  }, [world, plot]);

  useEffect(() => {
    const r = rRef.current;
    if (!r) return;
    r.things = things;
    r.thingHue = hue;
    r.tripLeft = seaStrings("en").dur;
  }, [things, hue, world, plot]);

  useEffect(() => {
    rRef.current?.setLandPlan(new Map(landPlan.map(([x, y, kind]) => [tileAt(world.size, x, y), GROUND[kind]])));
  }, [landPlan, world, plot]);

  useEffect(() => {
    if (islands) rRef.current?.setLandWorks(workTiles(world, islands.works));
  }, [islands, world, plot]);

  useEffect(() => {
    if (ribbons?.size || founders?.size) rRef.current?.setLanterns([], ribbons ?? new Map(), founders);
  }, [ribbons, founders, world, plot]);

  useEffect(() => {
    const m = new Map(built);
    if (preview) m.set(plot.id, preview);
    rRef.current?.setBuilt(m);
    rRef.current?.setNft(nft ? new Map([[plot.id, nft]]) : new Map());
  }, [built, preview, plot.id, nft]);

  // a chosen skyscraper is shown from its foot to its top
  const tall = preview?.kind === "tower" ? preview.design : null;
  useEffect(() => {
    if (tall !== null) rRef.current?.focusPlot(plot, 2.2);
  }, [tall, plot]);

  useEffect(() => {
    const m = new Map(piers);
    const cur = m.get(plot.id);
    if (pierPreview) m.set(plot.id, { plotId: plot.id, level: pierPreview as 1 | 2 | 3, access: cur?.access ?? "private", fee: cur?.fee ?? 0, readyAt: 0 });
    rRef.current?.setPiers(pierDraw(world, m.values()));
  }, [piers, pierPreview, plot.id, world]);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas ref={canvasRef} className="h-full w-full cursor-grab touch-none" />
      {/* on phones the window's close button sits in this corner: keep the turn buttons clear of it */}
      <div className="absolute right-14 top-3 flex gap-1 md:right-3">
        {([-1, 1] as const).map((d) => (
          <button
            key={d}
            onClick={() => rRef.current?.rotate(d)}
            aria-label="Turn"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background/85 backdrop-blur hover:border-primary"
          >
            {d < 0 ? <RotateCcw className="h-4 w-4" /> : <RotateCw className="h-4 w-4" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The plot from above: its tiles to scale, the building's footprint and height, and a scale bar. */
function TopView({ world, plot, building, t, things = [], arrange }: { world: World; plot: Plot; building: Building | null; t: BuildStrings; things?: Thing[]; arrange?: Arranging | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const geo = useRef({ ox: 0, oy: 0, s: 1 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 600, h: 400 });
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      setBox({ w: r.width, h: r.height });
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);
  const n = world.size;
  const bounds = useMemo(() => {
    const xs = plot.tiles.map((i) => tileX(n, i));
    const ys = plot.tiles.map((i) => tileY(n, i));
    return { x0: Math.min(...xs) - 2, x1: Math.max(...xs) + 2, y0: Math.min(...ys) - 2, y1: Math.max(...ys) + 2 };
  }, [plot, n]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = box.w * dpr;
    c.height = box.h * dpr;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b1622";
    ctx.fillRect(0, 0, box.w, box.h);
    const cols = bounds.x1 - bounds.x0 + 1;
    const rows = bounds.y1 - bounds.y0 + 1;
    const s = Math.min((box.w - 40) / cols, (box.h - 70) / rows);
    const ox = (box.w - s * cols) / 2;
    const oy = (box.h - s * rows) / 2;
    geo.current = { ox, oy, s };
    const own = new Set(plot.tiles);
    const heights = new Map<number, number>();
    if (building?.tower) building.tower.tiles.forEach((tile, k) => heights.set(tile, building.tower!.heights[k]));
    const top = Math.max(1, ...heights.values());
    for (let y = bounds.y0; y <= bounds.y1; y++)
      for (let x = bounds.x0; x <= bounds.x1; x++) {
        const i = tileAt(n, x, y);
        if (i < 0) continue;
        const px = ox + (x - bounds.x0) * s;
        const py = oy + (y - bounds.y0) * s;
        const water = isWater(world.kind[i]);
        ctx.fillStyle = own.has(i) ? (plot.ground ? (water ? "#1b4a70" : world.expo?.get(i)?.free ? "#4f8a4a" : "#6d6552") : plot.island !== undefined ? "#4f6b45" : "#24476a") : water ? "#123b5c" : "#1a2a38";
        ctx.fillRect(px + 0.5, py + 0.5, s - 1, s - 1);
        const h = heights.get(i);
        if (h) {
          const k = h / top;
          const g = building!.tower!.glass;
          ctx.fillStyle = `rgba(${g[0]},${g[1]},${g[2]},${0.35 + 0.6 * k})`;
          const m = s * 0.08;
          ctx.fillRect(px + m, py + m, s - 2 * m, s - 2 * m);
          if (s > 26) {
            ctx.fillStyle = "#fff";
            ctx.font = `${Math.min(14, s / 3)}px system-ui`;
            ctx.textAlign = "center";
            ctx.fillText(String(h), px + s / 2, py + s / 2 + 4);
          }
        }
      }
    // plot outline
    ctx.strokeStyle = "rgba(160,250,255,0.95)";
    ctx.lineWidth = 2;
    for (const i of plot.tiles) {
      const x = tileX(n, i);
      const y = tileY(n, i);
      const px = ox + (x - bounds.x0) * s;
      const py = oy + (y - bounds.y0) * s;
      const edge = (ax: number, ay: number, bx: number, by: number) => {
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
      };
      ctx.beginPath();
      if (!own.has(tileAt(n, x, y - 1))) edge(px, py, px + s, py);
      if (!own.has(tileAt(n, x, y + 1))) edge(px, py + s, px + s, py + s);
      if (!own.has(tileAt(n, x - 1, y))) edge(px, py, px, py + s);
      if (!own.has(tileAt(n, x + 1, y))) edge(px + s, py, px + s, py + s);
      ctx.stroke();
    }
    // a house: its footprint on the plot's main tile
    if (building && !building.tower) {
      const x = plot.anchor.x;
      const y = plot.anchor.y;
      const f = building.style.footprint;
      const px = ox + (x - bounds.x0 + (1 - f) / 2) * s;
      const py = oy + (y - bounds.y0 + (1 - f) / 2) * s;
      ctx.fillStyle = building.cottage ? `rgb(${building.roofColor.join(",")})` : `rgb(${building.style.roofColor.join(",")})`;
      ctx.fillRect(px, py, f * s, f * s);
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, f * s, f * s);
    }
    // what stands on the plot: each thing where it is, the one being moved ringed
    for (const th of things) {
      if (th.away) continue;
      const px = ox + (th.x - bounds.x0) * s;
      const py = oy + (th.y - bounds.y0) * s;
      if (px < 0 || py < 0 || px > box.w || py > box.h) continue;
      const r = Math.max(9, Math.min(18, s * 0.22));
      ctx.fillStyle = th.mine ? "rgba(8,20,32,0.85)" : "rgba(40,20,40,0.85)";
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = arrange?.selected === th.id ? "#67e8f9" : th.mine ? "rgba(255,255,255,0.5)" : "rgba(244,114,182,0.6)";
      ctx.lineWidth = arrange?.selected === th.id ? 3 : 1;
      ctx.stroke();
      ctx.font = `${r * 1.15}px system-ui, "Apple Color Emoji", "Segoe UI Emoji"`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(thingIcon(th.kind), px, py + 1);
    }
    ctx.textBaseline = "alphabetic";
    // scale bar: one tile is 20 m
    ctx.fillStyle = "#cfe8ff";
    ctx.fillRect(16, box.h - 22, s, 3);
    ctx.font = "11px system-ui";
    ctx.textAlign = "left";
    ctx.fillText("20 m", 16 + s + 6, box.h - 17);
    ctx.textAlign = "right";
    ctx.fillText("N ↑", box.w - 14, 20 + 34);
    if (building?.tower) {
      ctx.textAlign = "left";
      ctx.fillText(t.floors(top), 16, box.h - 34);
    }
  }, [box, bounds, building, plot, world, n, t, things, arrange]);
  // arrange mode: tap a thing of mine, then a free place on the plot
  const tap = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!arrange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const { ox, oy, s } = geo.current;
    const fx = (e.clientX - rect.left - ox) / s + bounds.x0;
    const fy = (e.clientY - rect.top - oy) / s + bounds.y0;
    const hit = things
      .filter((th) => th.mine && !th.away && th.group !== "boat")
      .map((th) => ({ th, d: Math.hypot(th.x - fx, th.y - fy) }))
      .sort((a, b) => a.d - b.d)[0];
    if (hit && hit.d < Math.max(0.25, 14 / s)) return arrange.onPick(hit.th.id === arrange.selected ? null : hit.th.id);
    const tile = tileAt(n, Math.floor(fx), Math.floor(fy));
    if (arrange.selected && plot.tiles.includes(tile)) arrange.onPlace(arrange.selected, fx, fy);
  };
  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas ref={ref} onPointerUp={tap} className={`h-full w-full ${arrange ? "cursor-crosshair" : ""}`} style={{ width: box.w, height: box.h }} />
    </div>
  );
}

/** The Harbour Kitchen house in the picker: larger than the others, its kitchen window towards the viewer. */
function KitchenThumb() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = 3;
    c.width = 120 * dpr;
    c.height = 104 * dpr;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 120, 104);
    ctx.translate(60, 76);
    ctx.scale(3.3, 3.3);
    drawKitchenHouse(ctx, 0, 0, 32, 16, 0, 1, false);
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="shrink-0 rounded-md bg-sky-300/20" style={{ width: 120, height: 104 }} />;
}

/** A picture of a signature skyscraper at its full sixty floors. */
function SignatureThumb({ id }: { id: SignatureId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = 3;
    c.width = 72 * dpr;
    c.height = 128 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(36, 116);
    ctx.scale(0.52, 0.52);
    drawSignature(ctx, id, { x: 0, y: 0, a: 1.1, b: 1.1, height: 156, night: false, tone: (k, m = 1) => shade(k, 1, m) });
  }, [id]);
  return <canvas ref={ref} aria-hidden="true" className="mx-auto block w-full max-w-[72px] rounded bg-sky-300/15" style={{ aspectRatio: "72 / 128" }} />;
}

/** A small picture of one cottage design. */
function CottageThumb({ world, plot, design }: { world: World; plot: Plot; design: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = 2;
    c.width = 80 * dpr;
    c.height = 56 * dpr;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 80, 56);
    const b = designCottage(world, plot, design);
    const s = 2.1;
    ctx.save();
    ctx.translate(40, 40);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(90,150,90,0.55)";
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();
    drawCottage(ctx, 0, 0, b.cottage!, cottagePalette(b.cottage!, 1), 32, 16, 0);
    ctx.restore();
  }, [world, plot, design]);
  return <canvas ref={ref} className="h-14 w-full" style={{ width: "100%", height: 56 }} />;
}
