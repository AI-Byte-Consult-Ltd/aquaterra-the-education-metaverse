import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Hammer, Loader2, Minus, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { stateLocale } from "@/game/state/strings";
import { btnMain, btnSoft } from "@/game/bank/ui";
import { mapLink } from "@/game/arcade/registry";
import { farmStrings, goodName } from "@/game/farm/strings";
import { loadStaff } from "@/game/orders/workers";
import { fetchCrews, hireCrew, maxCrew, oneMore, rateWith, sendAllCrews, sendCrew, type CrewPlace, type CrewView, type Result } from "./api";
import SendAllButton from "./SendAllButton";
import { canSendAll } from "./plan";
import { crewStrings } from "./strings";

/** My crews, and the two things to do with them. view is null while loading or when the server does not know crews yet. */
export function useCrews(session: string | null, onChanged?: () => void) {
  const { language } = useLanguage();
  const t = crewStrings(language);
  const { signOut } = useAccount();
  const { refresh } = useEconomy();
  const [view, setView] = useState<CrewView | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const reload = useCallback(async () => {
    if (!session) return;
    const r = await fetchCrews(session);
    if (r.ok) setView(r.data);
  }, [session]);
  useEffect(() => void reload(), [reload]);
  const act = async (key: string, run: Promise<Result<CrewView>>, done: string) => {
    setBusy(key);
    const r = await run;
    setBusy(null);
    if (!r.ok) {
      if (r.error === "session") return signOut();
      toast.error(t.errors[r.error]);
      return void reload();
    }
    setView(r.data);
    toast.success(done);
    void loadStaff(true);
    void refresh();
    onChanged?.();
  };
  return {
    view,
    busy,
    reload,
    send: (plotId: number, w: number) => session && act(`send:${plotId}`, sendCrew(session, plotId, w), t.sent(w)),
    sendAll: (plan: string, done: string) => session && act("all", sendAllCrews(session, plan), done),
    hire: (plotId: number, price: number) => session && act(`hire:${plotId}`, hireCrew(session, plotId, price), t.hired),
  };
}
export type Crews = ReturnType<typeof useCrews>;

/** One workplace of mine: how many people, what one more adds, send or hire. */
export function CrewPlaceCard({ p, crews, title = false }: { p: CrewPlace; crews: Crews; title?: boolean }) {
  const { language } = useLanguage();
  const t = crewStrings(language);
  const tf = farmStrings(language);
  const view = crews.view!;
  const now = p.crew ?? Math.min(p.workers, 2 * p.jobs);
  const [want, setWant] = useState(now);
  useEffect(() => setWant(now), [now, p.plotId]);
  const good = goodName(tf, p.good);
  const max = maxCrew(p, view);
  const locked = p.crew !== null && !!p.freeAt && new Date(p.freeAt).getTime() > Date.now();
  const min = locked ? (p.crew ?? 0) : 0;
  const pct = Math.round((want === now ? Number(p.rate) : rateWith(p, view.laws, want)) * 100);
  const farm = p.kind === "farm" || p.kind === "seafarm";
  const more = oneMore(p, view.laws, want);
  const wait = crews.busy !== null;
  const round = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange-300/50 bg-orange-400/10 text-orange-100 hover:bg-orange-400/25 disabled:opacity-35";
  return (
    <div className="space-y-2">
      {title && (
        <p className="flex items-baseline justify-between gap-2 text-sm">
          <Link to={`${mapLink(p.address)}&open=1`} className="truncate font-semibold hover:underline">{p.address}</Link>
          <span className="shrink-0 text-xs text-muted-foreground">{good}</span>
        </p>
      )}
      <div className="flex items-center gap-3">
        <button type="button" aria-label="-1" className={round} disabled={wait || want <= min} onClick={() => setWant((v) => v - 1)}><Minus className="h-5 w-5" /></button>
        <div className="min-w-0 flex-1 text-center" aria-live="polite">
          <p className={`text-sm font-semibold ${pct >= 100 ? "text-emerald-300" : "text-amber-200"}`}>{t.now(want, p.jobs, pct)}</p>
          <div className="mx-auto mt-1 h-2 overflow-hidden rounded-full bg-muted">
            <div className={`h-full ${pct > 100 ? "bg-cyan-300" : pct === 100 ? "bg-emerald-400" : "bg-amber-400"}`} style={{ width: `${Math.min(100, (pct / (100 + view.laws.extraPct)) * 100)}%` }} />
          </div>
        </div>
        <button type="button" aria-label="+1" className={round} disabled={wait || want >= max} onClick={() => setWant((v) => v + 1)}><Plus className="h-5 w-5" /></button>
      </div>
      <p className="text-xs text-muted-foreground">
        {want >= 2 * p.jobs ? t.most : <>{(p.full ?? 0) > 0 && more > 0 && <span className="text-foreground">{farm ? t.nextField(more, good) : t.nextDay(more, good)}. </span>}{want >= max && t.noFree}</>}
      </p>
      {(want !== now || (p.crew === null && want > 0)) && (
        <button type="button" className={`${btnMain} h-auto min-h-10 w-full`} disabled={wait} onClick={() => void crews.send(p.plotId, want)}>
          {crews.busy === `send:${p.plotId}` && <Loader2 className="h-4 w-4 animate-spin" />}{want ? t.send(want) : t.home}
        </button>
      )}
      {p.crew === null ? <p className="text-xs text-muted-foreground">{t.auto}</p>
        : locked && <p className="text-xs text-muted-foreground">{t.shift(new Date(p.freeAt!).toLocaleTimeString(stateLocale(language), { hour: "2-digit", minute: "2-digit" }))}</p>}
      {p.hire && (
        <div className="space-y-1 border-t border-border/60 pt-2">
          <button type="button" className={`${btnSoft} h-auto min-h-10 w-full whitespace-normal py-1.5 text-start`} disabled={wait || view.balance < p.hire.tide} onClick={() => void crews.hire(p.plotId, p.hire!.tide)}>
            {crews.busy === `hire:${p.plotId}` && <Loader2 className="h-4 w-4 animate-spin" />}
            {p.hire.what === "field" ? t.hireField(p.hire.units, good, p.hire.tide) : t.hireWorks(view.laws.hireHours, p.hire.units, good, p.hire.tide)}
          </button>
          <p className="text-[11px] text-muted-foreground">{t.hireNote}</p>
        </div>
      )}
    </div>
  );
}

/** Why workers matter and where to get more, in two lines. */
export function CrewHelp({ view }: { view: CrewView }) {
  const { language } = useLanguage();
  const t = crewStrings(language);
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      <p>{t.pace(view.laws.farmBasePct, view.laws.worksBasePct, 100 + view.laws.extraPct)}</p>
      <p>{t.people(view.laws.base)}</p>
    </div>
  );
}

/** The workforce of /orders: everybody I have, and every place they work at. */
export function CrewBoard({ crews }: { crews: Crews }) {
  const { language } = useLanguage();
  const t = crewStrings(language);
  const view = crews.view;
  if (!view) return null;
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-lg font-bold"><Users className="h-5 w-5 text-orange-300" />{t.free(view.free, view.people)}</p>
      {canSendAll(view) && <SendAllButton />}
      <CrewHelp view={view} />
      <h3 className="text-sm font-semibold">{t.places}</h3>
      {view.places.length === 0 ? <p className="text-sm text-muted-foreground">{t.noPlaces} <Link to="/farm" className="text-primary underline">{farmStrings(language).short}</Link></p> : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {view.places.map((p) => <li key={p.plotId} className="rounded-xl border border-orange-400/30 bg-orange-400/5 p-3"><CrewPlaceCard p={p} crews={crews} title /></li>)}
        </ul>
      )}
      {view.sites.filter((s) => s.tide !== null).map((s) => (
        <div key={s.plotId} className="space-y-1.5 rounded-xl border border-amber-300/40 bg-amber-400/5 p-3">
          <p className="text-sm font-semibold">🏗️ {s.address}</p>
          <HireBuilders tide={s.tide!} busy={crews.busy !== null} poor={view.balance < s.tide!} onHire={() => void crews.hire(s.plotId, s.tide!)} />
        </div>
      ))}
    </div>
  );
}

export function HireBuilders({ tide, busy, poor, onHire }: { tide: number; busy: boolean; poor: boolean; onHire: () => void }) {
  const { language } = useLanguage();
  const t = crewStrings(language);
  return (
    <>
      <button type="button" className={`${btnSoft} h-auto min-h-10 w-full whitespace-normal py-1.5`} disabled={busy || poor} onClick={onHire}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hammer className="h-4 w-4" />}{t.hireBuild(tide)}
      </button>
      <p className="text-[11px] leading-snug text-muted-foreground">{t.hireNote}</p>
    </>
  );
}
