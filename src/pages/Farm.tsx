import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Coins, History, Leaf, Loader2, Shovel, Sprout, Store, Tractor, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { Panel, btnMain, btnSoft } from "@/game/bank/ui";
import {
  clearField, cropYield, deliverOrder, feedFields, fetchMarket, fetchMyFarm, harvest, plant, plantAll, seedCost, sellToReserve,
  type Crop, type FarmError, type FarmPlot, type Market, type MyFarm, type Result,
} from "@/game/farm/api";
import { farmStrings, goodName, type FarmStrings } from "@/game/farm/strings";
import { Choice } from "@/components/Choice";
import { CropFooter, cropOptions } from "@/game/farm/CropPicker";
import { FarmNotes, HarvestOrders, PlantAll } from "@/game/farm/GrowthPanels";
import { growthStrings, type GrowthStrings } from "@/game/farm/growthStrings";
import { crewStrings, type CrewStrings } from "@/game/crew/strings";
import { fetchRefInfo, type RefInfo } from "@/game/referral/api";
import { shareInvite, shareUrl, viaPlay } from "@/game/referral/share";
import { uiStrings } from "@/game/ui/strings";
import { VideoBoost } from "@/game/ads/VideoBoost";
import { useAds } from "@/game/ads/useAds";

/** Languages of the rice countries: rice is the first crop offered on a free field. */
const RICE_FIRST = new Set(["vi", "zh", "id"]);

const fmt = (v: number | null) => (v === null || v === undefined ? "–" : v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 }));

function FieldCard({ p, crops, t, g, tc, kelp, first, busy, highlight, video, onPlant, onHarvest, onClear, onFeed }: {
  p: FarmPlot; crops: Crop[]; t: FarmStrings; g: GrowthStrings; tc: CrewStrings; /** seaweed in the barn */ kelp: number; first?: string; busy: string | null; highlight: boolean; /** a video that makes this field ripe sooner */ video?: ReactNode;
  onPlant: (plotId: number, crop: string) => void; onHarvest: (plotId: number) => void; onClear: (plotId: number) => void; onFeed: (plotId: number) => void;
}) {
  const fits = crops.filter((x) => (x.source ?? "farm") === "farm" && !!x.water === !!p.water);
  const [pick, setPick] = useState((fits.find((x) => x.key === first) ?? fits[0])?.key ?? "wheat");
  const [arm, setArm] = useState(false);
  const c = fits.find((x) => x.key === pick) ?? fits[0];
  const f = p.field;
  const name = (k: string) => goodName(t, k);
  const now = Date.now();
  const ripe = f && new Date(f.readyAt).getTime() <= now;
  const wilted = f && new Date(f.wiltsAt).getTime() <= now;
  const pct = f ? Math.min(100, Math.max(0, ((now - new Date(f.plantedAt).getTime()) / (new Date(f.readyAt).getTime() - new Date(f.plantedAt).getTime())) * 100)) : 0;
  const plantButton = (after?: () => void) => c && (
    <button type="button" className={`${btnMain} h-auto min-h-[3.25rem] w-full min-w-0 flex-1 text-base`} disabled={busy !== null} onClick={() => { onPlant(p.plotId, c.key); after?.(); }}>
      {busy === "plant:" + p.plotId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sprout className="h-4 w-4" />}
      {g.plant(seedCost(c, p.tiles), cropYield(c, p.tiles))}
    </button>
  );
  return (
    <li id={`plot-${p.plotId}`} className={`rounded-xl border p-3 ${highlight ? "border-amber-300 bg-amber-400/10" : "border-border bg-background/40"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate font-semibold">{p.address}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{p.district} · {t.n(p.tiles)} tiles</span>
      </div>
      {p.block === "land" && !f && <p className="mt-1 text-sm text-muted-foreground">{t.blockLand}</p>}
      {p.block === "building" && !f && <p className="mt-1 text-sm text-muted-foreground">{t.blockBuilding}</p>}
      {p.block === "works" && !f && <p className="mt-1 text-sm text-muted-foreground">{t.blockWorks} <Link to={`/industry?plot=${p.plotId}`} className="text-primary underline">Industry</Link></p>}
      {f && (
        <div className="mt-2 space-y-2">
          <p className={`text-sm ${ripe ? "text-emerald-300" : ""}`}>
            {wilted ? t.wilted(name(f.crop)) : ripe ? t.ripe(name(f.crop), f.units, f.wiltsAt) : t.growing(name(f.crop), f.units, f.readyAt)}
          </p>
          {(f.bonusPct ?? 0) > 0 && <p className="text-xs text-emerald-300">{g.bonus(f.bonusPct!)}</p>}
          {(f.fedPct ?? 0) > 0 && <p className="text-xs text-emerald-300">🌿 {tc.fed(f.fedPct!)}</p>}
          <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} /></div>
          <div className="flex flex-wrap gap-2">
            {ripe ? (
              <button type="button" className={btnMain} disabled={busy !== null} onClick={() => onHarvest(p.plotId)}>
                {busy === "harvest:" + p.plotId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tractor className="h-4 w-4" />}{t.harvest}
              </button>
            ) : (
              <button type="button" className={btnSoft} disabled={busy !== null} onClick={() => (arm ? onClear(p.plotId) : setArm(true))}>
                <Shovel className="h-4 w-4" />{arm ? t.digConfirm : t.dig}
              </button>
            )}
            {f.feed && !ripe && (
              <button type="button" className={`${btnSoft} h-auto min-h-10`} disabled={busy !== null || kelp < f.feed.kelp} onClick={() => onFeed(p.plotId)}>
                {busy === "feed:" + p.plotId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Leaf className="h-4 w-4 text-emerald-300" />}{tc.feedOne(f.feed.kelp, f.feed.extra)}
              </button>
            )}
            {!ripe && video}
          </div>
        </div>
      )}
      {!f && !p.block && c && (
        <div className="mt-2 space-y-2">
          <p className="text-xs text-emerald-300">{t.empty}</p>
          <div className="flex items-stretch gap-2">
            <Choice
              iconOnly aria-label={t.choose} value={c.key} onChange={(e) => setPick(e.target.value)}
              className="h-[3.25rem] w-16 shrink-0 rounded-xl border border-border bg-muted/50"
              footer={(close) => (
                <CropFooter c={c} t={t} note={`${t.hours(c.hours)} · ${g.yields(cropYield(c, p.tiles))}`}>
                  {plantButton(close)}
                </CropFooter>
              )}
            >
              {cropOptions(fits, t)}
            </Choice>
            {plantButton()}
          </div>
        </div>
      )}
    </li>
  );
}

/** /farm: fields on my land, the barn, and the City Market. */
const Farm = () => {
  const { language } = useLanguage();
  const t = farmStrings(language);
  const g = growthStrings(language);
  const tc = crewStrings(language);
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [params] = useSearchParams();
  const focus = Number(params.get("plot") ?? NaN);
  const [market, setMarket] = useState<Market | null>(null);
  const [me, setMe] = useState<MyFarm | null>(null);
  const [error, setError] = useState<FarmError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const view: Market | null = me ?? market;
  const crops = view?.crops ?? [];
  const name = useCallback((k: string) => goodName(t, k), [t]);
  const fail = useCallback((e: FarmError) => (e === "session" ? signOut() : toast.error(t.errors[e])), [signOut, t]);

  useEffect(() => {
    void fetchMarket().then((r) => (r.ok ? setMarket(r.data) : setError(r.error)));
  }, []);
  useEffect(() => {
    if (!session) return;
    void fetchMyFarm(session).then((r) => (r.ok ? setMe(r.data) : r.error === "session" ? signOut() : setError(r.error)));
  }, [session, signOut]);
  useEffect(() => {
    if (me && Number.isFinite(focus)) document.getElementById(`plot-${focus}`)?.scrollIntoView({ block: "center" });
  }, [me, focus]);

  // the resident's invite, read ahead: browsers open the share sheet only right after a tap
  const [invite, setInvite] = useState<RefInfo | null>(null);
  useEffect(() => {
    if (session) void fetchRefInfo(session).then((r) => r.ok && setInvite(r.data));
  }, [session]);
  const shareHarvest = () => {
    const handle = invite?.enabled ? invite.handle : null;
    const words = uiStrings(language).invite;
    // the store link carries no name: the friend needs the @name in the text for both to get the gift
    const text = viaPlay && handle ? `${t.shareText}\n${words.shareText(handle, invite!.inviteeTide)}` : t.shareText;
    void shareInvite(text, shareUrl(handle)).then((r) => r === "copied" && toast.success(words.copied));
  };

  const act = async (key: string, run: () => Promise<Result<MyFarm>>, done: (d: MyFarm) => string) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    if (!r.ok) return fail(r.error);
    setMe(r.data);
    // a harvest is worth showing: the toast offers to share it with an invite
    toast.success(done(r.data), r.data.harvested ? { duration: 6000, action: { label: t.share, onClick: shareHarvest } } : undefined);
    void refresh();
  };

  const plots = useMemo(() => me?.plots ?? [], [me]);
  const ads = useAds(session, me);
  const kelp = me?.barn.find((b) => b.crop === "kelp")?.units ?? 0;
  const hungry = plots.filter((p) => p.field?.feed && new Date(p.field.readyAt).getTime() > Date.now()).map((p) => p.field!.feed!);
  const feedAll = hungry.reduce((s, f) => ({ kelp: s.kelp + f.kelp, extra: s.extra + f.extra }), { kelp: 0, extra: 0 });
  const fedMsg = (d: MyFarm) => tc.fedDone(d.kelpUsed ?? 0, d.extra ?? 0);
  const anyRipe = plots.some((p) => p.field && new Date(p.field.readyAt).getTime() <= Date.now());
  const harvestMsg = (d: MyFarm) => [d.harvested ? t.harvested(d.harvested, d.units ?? 0) : "", d.destroyed ? t.destroyed(d.destroyed) : ""].filter(Boolean).join(" ");

  return (
    <Shell title={t.title} icon={Sprout} back={{ to: "/world", label: t.backToWorld }} accent="text-emerald-300">
      <p className="mb-3 max-w-2xl text-sm text-muted-foreground">{t.intro}</p>
      {error && <p className="mb-4 text-sm text-destructive">{t.errors[error]}</p>}
      {!view && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {view && (
        <div className="space-y-6">
          <p className="text-xs text-muted-foreground">{t.stats(view.fields, view.farmers)}</p>

          {!session ? (
            <p className="text-sm"><Link to="/login" className="text-primary underline">{t.signIn}</Link></p>
          ) : me && (
            <>
              <Panel title={t.myFields} icon={Sprout}>
                {plots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.noPlots} <Link to="/world" className="text-primary underline">{t.backToWorld}</Link></p>
                ) : (
                  <>
                    {anyRipe && (
                      <button type="button" className={btnMain} disabled={busy !== null} onClick={() => void act("harvest", () => harvest(session), harvestMsg)}>
                        {busy === "harvest" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tractor className="h-4 w-4" />}{t.harvestAll}
                      </button>
                    )}
                    {me.growth && (
                      <>
                        <PlantAll crops={crops} plots={plots} free={me.free} growth={me.growth} t={t} g={g} first={RICE_FIRST.has(language) ? "rice" : undefined} busy={busy}
                          onPlant={(c) => void act("plantall", () => plantAll(session, c), (d) => g.allDone(d.plantedAll ?? 0, d.seed ?? 0, d.skipped ?? 0))} />
                        <FarmNotes growth={me.growth} g={g} />
                      </>
                    )}
                    {hungry.length > 1 && kelp >= feedAll.kelp && (
                      <button type="button" className={`${btnSoft} h-auto min-h-10`} disabled={busy !== null} onClick={() => void act("feed", () => feedFields(session), fedMsg)}>
                        {busy === "feed" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Leaf className="h-4 w-4 text-emerald-300" />}{tc.feedAll(feedAll.kelp, feedAll.extra)}
                      </button>
                    )}
                    {crops.some((c) => c.key === "kelp") && <p className="text-xs text-muted-foreground">🌿 {tc.feedNote}</p>}
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {plots.map((p) => (
                        <FieldCard key={p.plotId} p={p} crops={crops} t={t} g={g} tc={tc} kelp={kelp} first={RICE_FIRST.has(language) ? "rice" : undefined} busy={busy} highlight={p.plotId === focus}
                          video={<VideoBoost ads={ads} session={session} kind="field" plotId={p.plotId} disabled={busy !== null}
                            onDone={async () => { const r = await fetchMyFarm(session); if (r.ok) setMe(r.data); }} />}
                          onPlant={(id, c) => void act("plant:" + id, () => plant(session, id, c), (d) => t.planted(d.seed ?? 0))}
                          onHarvest={(id) => void act("harvest:" + id, () => harvest(session, id), harvestMsg)}
                          onFeed={(id) => void act("feed:" + id, () => feedFields(session, id), fedMsg)}
                          onClear={(id) => void act("clear:" + id, () => clearField(session, id), () => t.dig)} />
                      ))}
                    </ul>
                  </>
                )}
              </Panel>

              {me.growth && plots.length > 0 && (
                <HarvestOrders growth={me.growth} t={t} g={g} busy={busy}
                  onDeliver={(id) => void act("order:" + id, () => deliverOrder(session, id), (d) => g.delivered(d.orderPaid ?? 0))} />
              )}

              <Panel title={t.barn} icon={Warehouse}>
                <p className="text-xs text-muted-foreground">{t.reserveNote(me.laws.reserveCap, me.reserveToday, me.laws.incomeTaxPct)}</p>
                {Number(me.reserveCarry ?? 0) > 0 && <p className="text-xs text-primary">{t.credit(Number(me.reserveCarry))}</p>}
                {me.barn.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.barnEmpty}</p>
                ) : (
                  <ul className="space-y-2">
                    {me.barn.map((b) => (
                      <li key={b.crop} className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="min-w-[9rem] font-semibold">{name(b.crop)}</span>
                        <span>{t.n(b.units)}</span>
                        <span className="text-muted-foreground">{t.worth(b.units * b.price)}</span>
                        <button type="button" className={btnSoft} disabled={b.units < 1 || busy !== null}
                          onClick={() => void act("reserve:" + b.crop, () => sellToReserve(session, b.crop), (d) => t.sold(d.sold ?? 0, name(b.crop), d.tide ?? 0, Number(d.carry ?? 0)))}>
                          {busy === "reserve:" + b.crop ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coins className="h-4 w-4" />}{t.reserve}
                        </button>
                        <Link to={`/market?good=${b.crop}&side=sell&qty=${b.units}&goods=${crops.find((c) => c.key === b.crop)?.source?.replace("season", "farm") ?? "farm"}`} className={btnSoft}>
                          <Store className="h-4 w-4" />{t.market}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </>
          )}

          <Link id="market" to="/market" className="flex items-center gap-3 rounded-xl border border-emerald-300/40 bg-emerald-400/10 p-4 hover:border-emerald-300">
            <Store className="h-6 w-6 shrink-0 text-emerald-300" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.marketMoved}</span>
              <span className="block text-xs text-muted-foreground">{t.marketMovedNote}</span>
            </span>
            <span className="text-sm text-emerald-200">→</span>
          </Link>

          {me && me.log.length > 0 && (
            <Panel title={t.history} icon={History}>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {me.log.map((l, i) => (
                  <li key={i}>{new Date(l.at).toLocaleString("en")}: {(t.log[l.kind] ?? t.logOther)(l.crop ? name(l.crop) : "", Number(l.units ?? 0), Number(l.tide ?? 0))}</li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}
    </Shell>
  );
};

export default Farm;
