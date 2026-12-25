import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { stateLocale } from "@/game/state/strings";
import { btnMain } from "@/game/bank/ui";
import { farmStrings, goodName } from "@/game/farm/strings";
import { eraDesign, ERAS } from "@/game/world/eras";
import { eraTone } from "./EraArt";
import { fetchProgress, moveHome, train, upgradeTools, type HomeState, type Progress, type ProgressResult, type Quote, type Trade } from "./progress";
import { progressStrings } from "./progressStrings";
import { HomePicture, ToolPicture, WorkerPicture } from "./ProgressArt";
import { techStrings } from "./strings";

/** Homes, tools and workers of mine. data is null while loading, or when the server cannot answer. */
export function useProgress(session: string | null, onChanged?: () => void) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const te = techStrings(language).errors as Record<string, string>;
  const { signOut } = useAccount();
  const { refresh } = useEconomy();
  const [data, setData] = useState<Progress | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const reload = useCallback(async () => {
    if (!session) return;
    const r = await fetchProgress(session);
    if (r.ok) setData(r.data);
  }, [session]);
  useEffect(() => void reload(), [reload]);
  const act = async (key: string, run: Promise<ProgressResult>, done: string) => {
    setBusy(key);
    const r = await run;
    setBusy(null);
    if (!r.ok) {
      const e = (r as { error: string }).error;
      if (e === "session") return signOut();
      toast.error(t.error(e as never) ?? te[e] ?? te.action);
      return void reload();
    }
    setData(r.data);
    toast.success(done);
    void refresh();
    onChanged?.();
  };
  return {
    data, busy, reload,
    tools: (realm: string, price: number) => session && act(`tools:${realm}`, upgradeTools(session, realm, price), t.done.tools),
    train: (k: Trade, price: number) => session && act(`train:${k}`, train(session, k, price), t.done.training),
    home: (id: number, era: number, look: number, price: number) => session && act(`home:${id}`, moveHome(session, id, era, look, price), t.done.home),
  };
}
export type ProgressHook = ReturnType<typeof useProgress>;

/** Goods of a step as small badges: green when the storehouse has them, the rest is inside the price. */
function Goods({ q }: { q: Quote }) {
  const { language } = useLanguage();
  const tf = farmStrings(language);
  return (
    <p className="flex flex-wrap gap-1 text-[11px]">
      {q.goods.map((g) => (
        <span key={g.good} className={`rounded-full px-2 py-0.5 ${g.have >= g.need ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10 text-white/80"}`}>{goodName(tf, g.good)} {Math.min(g.have, g.need)}/{g.need}</span>
      ))}
    </p>
  );
}
const Dots = ({ of, at }: { of: number; at: number }) => (
  <span className="flex gap-1" aria-hidden>{Array.from({ length: of }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < at ? "bg-amber-300" : "bg-white/15"}`} />)}</span>
);
const card = "rounded-2xl border border-white/15 bg-gradient-to-br from-slate-800/90 to-slate-950 p-3";
const go = `${btnMain} h-auto min-h-11 w-full whitespace-normal py-1.5 disabled:opacity-40`;

/** The next era of one home: now and then, three looks to choose from, one button. */
export function HomeEraPanel({ home, level, tower, ready, progress }: { home: HomeState; level: number; tower: boolean; ready: boolean; progress: ProgressHook }) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const eraName = techStrings(language).eraName;
  const [pickEra, setEra] = useState<number | null>(null);
  const [look, setLook] = useState(0);
  if (!home.eras.length) return null;
  const q = home.eras.find((e) => e.era === pickEra) ?? home.eras[home.eras.length - 1];
  const tone = eraTone(q.era);
  const wait = progress.busy !== null;
  return (
    <div className="mt-3 space-y-2 rounded-xl p-2.5" style={{ background: `linear-gradient(135deg, ${tone.from}, ${tone.to})` }}>
      {home.eras.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto">
          {home.eras.map((e) => (
            <button key={e.era} type="button" aria-pressed={e.era === q.era} onClick={() => setEra(e.era)}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold text-white ${e.era === q.era ? "border-white bg-white/20" : "border-white/25"}`}>{eraName(e.era)}</button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((k) => (
          <button key={k} type="button" aria-label={`${t.look} ${k + 1}`} aria-pressed={look === k} onClick={() => setLook(k)}
            className={`flex min-w-0 justify-center overflow-hidden rounded-lg border bg-white/10 ${look === k ? "border-amber-300 ring-1 ring-amber-300" : "border-white/15"}`}>
            <HomePicture plotId={home.plotId} design={eraDesign(q.era, k)} level={level} tower={tower} w={92} h={84} />
          </button>
        ))}
      </div>
      <p className="flex flex-wrap items-center justify-between gap-1 text-xs text-white/85"><span className="font-semibold text-emerald-200">+{q.bonus - home.bonus}% TIDE</span><span>{t.stays} ⭐{level}</span></p>
      <Goods q={q} />
      <button type="button" className={go} disabled={wait || !ready || (progress.data?.free ?? 0) < q.total} onClick={() => void progress.home(home.plotId, q.era, look, q.total)}>
        {progress.busy === `home:${home.plotId}` && <Loader2 className="h-4 w-4 animate-spin" />}{t.newEra(eraName(q.era), q.total)}
      </button>
    </div>
  );
}

export function ToolsPanel({ progress }: { progress: ProgressHook }) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const eraName = techStrings(language).eraName;
  const d = progress.data;
  if (!d) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{t.tools}</p>
      {d.tools.map((s) => {
        const q = s.next;
        const blocked = q && !q.open ? t.needEra(eraName(q.era)) : !s.mine ? t.noLand : null;
        return (
          <section key={s.realm} className={card}>
            <div className="flex items-baseline justify-between gap-2"><h2 className="font-bold text-white">{s.name}</h2><span className="text-sm font-semibold text-emerald-300">{t.boost(s.step * d.rules.tool_pct)}</span></div>
            <div className="my-2 flex items-center justify-around">
              <figure className="text-center"><ToolPicture step={s.step} dim={!s.step} /><figcaption className="text-xs text-white/80">{s.step ? eraName(ERAS[s.step - 1] ?? s.step + 1) : "—"}</figcaption></figure>
              {q && <><ArrowRight className="h-6 w-6 text-amber-300 rtl:rotate-180" /><figure className="text-center"><ToolPicture step={q.step} dim={!q.open} size={92} /><figcaption className="text-xs font-semibold text-amber-200">{eraName(q.era)}</figcaption></figure></>}
            </div>
            <Dots of={ERAS.length} at={s.step} />
            <div className="mt-2 space-y-2">
              {!q ? <p className="text-center text-sm font-semibold text-amber-200">✨ {t.max}</p> : blocked ? <p className="flex items-center justify-center gap-1.5 text-sm text-white/70"><Lock className="h-4 w-4" />{blocked}</p> : (
                <>
                  <Goods q={q} />
                  <button type="button" className={go} disabled={progress.busy !== null || d.free < q.total} onClick={() => void progress.tools(s.realm, q.total)}>
                    {progress.busy === `tools:${s.realm}` && <Loader2 className="h-4 w-4 animate-spin" />}{t.pay(q.total)}
                  </button>
                </>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const CLOTHES: Record<Trade, string> = { field: "farm", sea: "seafarm", mine: "ironmine", plant: "steelmill" };
export function WorkersPanel({ progress }: { progress: ProgressHook }) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const d = progress.data;
  if (!d) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />;
  const step = Math.max(0, ...d.tools.filter((x) => x.mine).map((x) => x.step));
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{t.workers}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {d.trades.map((s) => (
          <section key={s.trade} className={card}>
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-gradient-to-b from-sky-300/40 to-emerald-500/40"><WorkerPicture kind={CLOTHES[s.trade]} look={s.grade * 10 + step} /></span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <h2 className="font-bold text-white">{t.trade(s.trade)}</h2>
                <p className="text-sm text-amber-200">{t.grades[s.grade]}</p>
                <Dots of={5} at={s.grade} />
                <p className="text-xs font-semibold text-emerald-300">{t.boost(s.grade * d.rules.train_pct)}</p>
              </div>
            </div>
            <div className="mt-2">
              {s.readyAt ? <p className="text-center text-sm text-cyan-200">📖 {t.ready(new Date(s.readyAt).toLocaleString(stateLocale(language), { weekday: "short", hour: "2-digit", minute: "2-digit" }))}</p>
                : !s.next ? <p className="text-center text-sm font-semibold text-amber-200">✨ {t.max}</p> : (
                  <button type="button" className={go} disabled={progress.busy !== null || d.free < s.next.total} onClick={() => void progress.train(s.trade, s.next!.total)}>
                    {progress.busy === `train:${s.trade}` && <Loader2 className="h-4 w-4 animate-spin" />}{t.study(s.next.total, s.next.hours)}
                  </button>
                )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
