import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { stateLocale } from "@/game/state/strings";
import { farmStrings, goodName } from "@/game/farm/strings";
import { eraDesign, ERAS } from "@/game/world/eras";
import { CARD, GOLD, LINE, PILL } from "@/game/shop/look";
import Sticker from "@/game/shop/Sticker";
import { eraSky } from "./eraSky";
import { housePicture } from "./pictures";
import { fetchProgress, moveHome, train, upgradeTools, type HomeState, type Progress, type ProgressResult, type Quote, type Trade } from "./progress";
import { progressStrings } from "./progressStrings";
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

/** Goods of a step with their pictures: green when the storehouse has them, the rest is inside the price. */
function Goods({ q }: { q: Quote }) {
  const { language } = useLanguage();
  const tf = farmStrings(language);
  if (!q.goods.length) return null;
  return (
    <ul className="flex flex-wrap justify-center gap-2">
      {q.goods.map((g) => (
        <li key={g.good} title={goodName(tf, g.good)} aria-label={`${goodName(tf, g.good)} ${Math.min(g.have, g.need)}/${g.need}`} className={`${PILL} text-[#17203a] ${g.have >= g.need ? "bg-emerald-300" : "bg-white"}`}>
          <Sticker of={`good:${g.good}`} className="h-8 w-8" />{Math.min(g.have, g.need)}/{g.need}
        </li>
      ))}
    </ul>
  );
}
const Dots = ({ of, at }: { of: number; at: number }) => (
  <span className="flex w-full gap-1" aria-hidden>{Array.from({ length: of }, (_, i) => <span key={i} className={`h-2.5 flex-1 rounded-full border-2 border-[#17203a] ${i < at ? "bg-amber-300" : "bg-white"}`} />)}</span>
);
const Busy = ({ on }: { on: boolean }) => (on ? <Loader2 className="h-5 w-5 animate-spin" /> : null);

/** The next era of one home: three looks to choose from, what it adds, one button. */
export function HomeEraPanel({ home, level, tower, ready, progress }: { home: HomeState; level: number; tower: boolean; ready: boolean; progress: ProgressHook }) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const eraName = techStrings(language).eraName;
  const [pickEra, setEra] = useState<number | null>(null);
  const [look, setLook] = useState(0);
  if (!home.eras.length) return null;
  const q = home.eras.find((e) => e.era === pickEra) ?? home.eras[home.eras.length - 1];
  return (
    <div className="space-y-3 border-t-[2.5px] border-[#17203a] p-3" style={{ background: eraSky(q.era) }}>
      {home.eras.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {home.eras.map((e) => (
            <button key={e.era} type="button" aria-pressed={e.era === q.era} onClick={() => setEra(e.era)}
              className={`min-h-11 rounded-xl ${LINE} px-3 font-display text-sm font-extrabold ${e.era === q.era ? "bg-gradient-to-b from-[#fff6cf] to-[#ffd257]" : "bg-white"}`}>{eraName(e.era)}</button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((k) => (
          <button key={k} type="button" aria-label={`${t.look} ${k + 1}`} aria-pressed={look === k} onClick={() => setLook(k)}
            className={`relative min-w-0 rounded-xl ${LINE} p-1 ${look === k ? "bg-gradient-to-b from-[#fff6cf] to-[#ffd257]" : "bg-white/80"}`}>
            <Sticker of={housePicture(home.plotId, eraDesign(q.era, k), level, tower)} className="h-20 w-full" />
            {look === k && <span className="absolute -end-1.5 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#17203a] bg-emerald-400"><Check className="h-3.5 w-3.5" strokeWidth={4} /></span>}
          </button>
        ))}
      </div>
      <p className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold"><span dir="ltr" className={`${PILL} bg-emerald-300 !text-sm`}>+{q.bonus - home.bonus}% TIDE</span><span>{t.stays} ⭐{level}</span></p>
      <Goods q={q} />
      <button type="button" className={GOLD} disabled={progress.busy !== null || !ready || (progress.data?.free ?? 0) < q.total} onClick={() => void progress.home(home.plotId, q.era, look, q.total)}>
        <Busy on={progress.busy === `home:${home.plotId}`} />{t.newEra(eraName(q.era), q.total)}
      </button>
    </div>
  );
}

export function ToolsPanel({ progress }: { progress: ProgressHook }) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const eraName = techStrings(language).eraName;
  const d = progress.data;
  if (!d) return <Loader2 className="mx-auto h-8 w-8 animate-spin" />;
  return (
    <div className="space-y-4">
      <p className="text-sm text-sky-100">{t.tools}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {d.tools.map((s) => {
          const q = s.next;
          const blocked = q && !q.open ? t.needEra(eraName(q.era)) : !s.mine ? t.noLand : null;
          return (
            <section key={s.realm} className={`flex flex-col ${CARD}`}>
              <div className="flex items-center justify-between gap-2 px-3 pt-3"><h2 className="font-display text-lg font-extrabold leading-tight text-[#1450b8]">{s.name}</h2><span className={`${PILL} shrink-0 bg-emerald-300 !text-sm`}>{t.boost(s.step * d.rules.tool_pct)}</span></div>
              <div className="flex flex-1 items-center justify-around gap-1 px-2 py-2">
                {s.step > 0 && <figure className="min-w-0 flex-1 text-center"><Sticker of={`tool:${s.step}`} className="mx-auto h-24 w-28" /><figcaption className="text-xs font-semibold">{eraName(ERAS[s.step - 1] ?? s.step + 1)}</figcaption></figure>}
                {s.step > 0 && q && <ArrowRight className="h-8 w-8 shrink-0 text-[#ff9f1c] rtl:rotate-180" strokeWidth={4} />}
                {q && <figure className="min-w-0 flex-1 text-center"><Sticker of={`tool:${q.step}`} className={`mx-auto h-32 w-36 max-w-full ${q.open ? "" : "opacity-50"}`} /><figcaption className="font-display text-sm font-extrabold">{eraName(q.era)}</figcaption></figure>}
              </div>
              <div className="px-3 pb-3"><Dots of={ERAS.length} at={s.step} /></div>
              <div className="space-y-3 px-3 pb-3">
                {!q ? <p className="text-center font-display font-extrabold text-[#0b6b43]">{t.max}</p> : blocked ? <p className="flex items-center justify-center gap-1.5 text-center text-sm font-semibold text-slate-600"><Lock className="h-4 w-4 shrink-0" />{blocked}</p> : (
                  <>
                    <Goods q={q} />
                    <button type="button" className={GOLD} disabled={progress.busy !== null || d.free < q.total} onClick={() => void progress.tools(s.realm, q.total)}>
                      <Busy on={progress.busy === `tools:${s.realm}`} />{t.pay(q.total)}
                    </button>
                  </>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

const CLOTHES: Record<Trade, string> = { field: "farm", sea: "seafarm", mine: "ironmine", plant: "steelmill" };
const FIELD: Record<Trade, string> = { field: "from-[#8fe3b4] to-[#e6faee]", sea: "from-[#8fd0fb] to-[#e5f5ff]", mine: "from-[#ffc08a] to-[#fff0e0]", plant: "from-[#cdb2ff] to-[#f4edff]" };
export function WorkersPanel({ progress }: { progress: ProgressHook }) {
  const { language } = useLanguage();
  const t = progressStrings(language);
  const d = progress.data;
  if (!d) return <Loader2 className="mx-auto h-8 w-8 animate-spin" />;
  const step = Math.max(0, ...d.tools.filter((x) => x.mine).map((x) => x.step));
  return (
    <div className="space-y-4">
      <p className="text-sm text-sky-100">{t.workers}</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {d.trades.map((s) => (
          <section key={s.trade} className={`flex min-w-0 flex-col ${CARD}`}>
            <div className={`rounded-t-[13px] bg-gradient-to-b px-1 pt-2 ${FIELD[s.trade]}`}><Sticker of={`man:${CLOTHES[s.trade]}:${s.grade * 10 + step}`} className="h-28 w-full" /></div>
            <div className="flex flex-1 flex-col items-center gap-1.5 px-2 pb-3 pt-2 text-center">
              <h2 className="font-display text-base font-extrabold leading-tight text-[#1450b8]">{t.trade(s.trade)}</h2>
              <p className="text-sm font-semibold leading-tight">{t.grades[s.grade]}</p>
              <Dots of={5} at={s.grade} />
              <span className={`${PILL} bg-emerald-300`}>{t.boost(s.grade * d.rules.train_pct)}</span>
              <div className="mt-auto w-full pt-1.5">
                {s.readyAt ? <p className="text-sm font-bold text-[#1450b8]">{t.ready(new Date(s.readyAt).toLocaleString(stateLocale(language), { weekday: "short", hour: "2-digit", minute: "2-digit" }))}</p>
                  : !s.next ? <p className="font-display font-extrabold text-[#0b6b43]">{t.max}</p> : (
                    <button type="button" className={`${GOLD} !text-[13px]`} disabled={progress.busy !== null || d.free < s.next.total} onClick={() => void progress.train(s.trade, s.next!.total)}>
                      <Busy on={progress.busy === `train:${s.trade}`} />{t.study(s.next.total, s.next.hours)}
                    </button>
                  )}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
