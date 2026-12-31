import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Cpu, Gift, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { farmStrings, goodName } from "@/game/farm/strings";
import { EstateBoard } from "@/game/levels/EstateBoard";
import { CARD, GOLD, LINE, PILL, ShopPage, TidePill } from "@/game/shop/look";
import Sticker from "@/game/shop/Sticker";
import { eraProgress, fetchTech, giveGood, giveTide, type EraState, type TechError, type TechTree } from "@/game/tech/api";
import { eraSky } from "@/game/tech/eraSky";
import { DEFAULT_RULES, eraGives } from "@/game/tech/gives";
import { givesStrings } from "@/game/tech/givesStrings";
import { ToolsPanel, useProgress, WorkersPanel } from "@/game/tech/ProgressPanels";
import { progressStrings } from "@/game/tech/progressStrings";
import { techStrings, type TechStrings } from "@/game/tech/strings";
import { artEra } from "@/game/world/eras";

const TABS = ["eras", "homes", "tools", "workers"] as const;
const TAB_PICTURES = ["place:tech", "era:4:1", "tool:4", "crew:all"];
const INPUT = `h-12 min-w-0 rounded-xl ${LINE} bg-white px-2 text-center text-base font-bold text-[#17203a] placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300`;

/** +20% TIDE, read from the left in every language. */
const plus = (p: number, unit = "") => <bdi dir="ltr">+{p}%{unit}</bdi>;
/** Long German and French names of eras stay inside their small card. */
const nameSize = (name: string) => (name.split(/[\s-]+/).some((w) => w.length > 11) ? "text-[9px] tracking-tight sm:text-[11px]" : "text-[11px]");

const Bar = ({ p }: { p: number }) => (
  <div className={`h-4 w-full overflow-hidden rounded-full ${LINE} bg-white`}>
    <div className="h-full bg-gradient-to-r from-[#19b5d8] to-[#8b5cf6]" style={{ width: `${Math.max(3, p * 100)}%` }} />
  </div>
);

/** One thing an era gives: its picture and the number. */
const Gain = ({ picture, big, small }: { picture: string; big: ReactNode; small?: ReactNode }) => (
  <li className={`flex min-w-0 flex-col items-center rounded-xl ${LINE} bg-gradient-to-b from-[#fff6cf] to-[#ffe9a3] px-1 pb-1.5 pt-1 text-center text-[#17203a]`}>
    <Sticker of={picture} className="h-14 w-full" />
    <span className="w-full break-words font-display text-[13px] font-extrabold leading-tight">{big}</span>
    {small && <span className="w-full break-words text-[11px] font-semibold leading-tight text-[#6b4300]">{small}</span>}
  </li>
);

type State = "open" | "research" | "now" | "later";
const stateOf = (e: EraState, tree: TechTree): State => (e.done ? "open" : e.fundedAt ? "research" : tree.current === e.era ? "now" : "later");
const STATE: Record<State, { icon: typeof Check; look: string }> = {
  open: { icon: Check, look: "bg-emerald-400" }, research: { icon: Cpu, look: "bg-cyan-300" }, now: { icon: Gift, look: "bg-amber-300" }, later: { icon: Lock, look: "bg-slate-300" },
};

/** One row of the goal: what is needed, how much is there and, while the era takes gifts, how to give. */
function Need({ picture, name, at, goal, have, all, open, busy, wait, n, giveLabel, onGive }: {
  picture: string; name: string; at: number; goal: number; have: string | null; /** Given when no amount is typed; none: an amount has to be typed. */ all?: number; open: boolean; busy: boolean; wait: boolean; n: (v: number) => string; giveLabel: string; onGive: (v: number) => void;
}) {
  const [v, setV] = useState("");
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Sticker of={picture} className="h-12 w-12 shrink-0" />
      <span className="min-w-[7rem] flex-1">
        <span className="block font-bold leading-tight">{name}</span>
        <span className="block text-sm tabular-nums">{n(at)} / {n(goal)}</span>
        {have && <span className="block text-xs text-slate-600">{have}</span>}
      </span>
      {at >= goal ? <Check className="h-6 w-6 text-emerald-600" strokeWidth={4} /> : open && (
        <span className="flex gap-2">
          <input aria-label={name} inputMode="numeric" className={`${INPUT} w-20`} value={v} placeholder={String(all ?? 100)} onChange={(x) => setV(x.target.value.replace(/\D/g, ""))} />
          <button type="button" className={`${GOLD} !w-auto`} disabled={wait || !(Number(v) || all)} onClick={() => onGive(Number(v) || all!)}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{giveLabel}</button>
        </span>
      )}
    </li>
  );
}

function EraPanel({ e, tree, t, rules, session, busy, onTide, onGood, now }: {
  e: EraState; tree: TechTree; t: TechStrings; rules: typeof DEFAULT_RULES; session: string | null; busy: string | null; now: number;
  onTide: (era: number, v: number) => void; onGood: (era: number, k: string, v: number) => void;
}) {
  const { language } = useLanguage();
  const tg = givesStrings(language);
  const tp = progressStrings(language);
  const fs = farmStrings(language);
  const s = t.eras[e.key] ?? { name: t.eraName(e.era), tag: "", unlocks: "" };
  const st = stateOf(e, tree);
  const Icon = STATE[st].icon;
  const art = artEra(e.era);
  const g = eraGives(tree, e.era, rules);
  const left = e.doneAt ? Math.max(0, (new Date(e.doneAt).getTime() - now) / 3600000) : 0;
  const giving = st === "now" && !!session;
  return (
    <section className={`overflow-hidden ${CARD}`}>
      <div className="px-2 pt-3" style={{ background: eraSky(e.era) }}>
        <div className="flex items-start justify-between gap-2 px-1.5">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-extrabold leading-tight">{s.name}</h2>
            <p className="text-sm font-semibold">{s.tag}</p>
          </div>
          <span className={`${PILL} shrink-0 ${STATE[st].look}`}><Icon className="h-3.5 w-3.5" strokeWidth={3} />{{ open: t.open, research: t.researching, now: t.current, later: t.locked }[st]}</span>
        </div>
        <div className="flex h-36 items-end justify-center gap-1 pb-1 sm:h-48">
          {[0, 1, 2].map((k) => <Sticker key={k} of={`era:${art}:${k}`} className="h-[85%] min-w-0 flex-1" />)}
          {e.towers && <Sticker of={`eratower:${art}:0`} className="h-full w-16 shrink-0 sm:w-28" />}
        </div>
      </div>
      <div className="space-y-4 border-t-[2.5px] border-[#17203a] p-3 sm:p-4">
        <div>
          <h3 className="mb-2 font-display text-lg font-extrabold">{tg.gives}</h3>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {g.home > 0 && <Gain picture="coins:1" big={plus(g.home, " TIDE")} small={tp.tabs[1]} />}
            <Gain picture={`tool:${Math.min(e.pos, 7)}`} big={plus(g.tools)} small={tp.tabs[2]} />
            {g.island && <Gain picture="land:palms" big={tg.island} />}
            {g.recipes.map((r) => <Gain key={r} picture={`good:${r}`} big={goodName({ ...fs, icons: {} }, r).trim()} small={tg.recipes} />)}
          </ul>
          <p className="mt-3 text-sm">{s.unlocks}</p>
          {e.done && <p className="mt-1 text-sm font-bold text-[#0b6b43]">{e.start && tree.realm === "founding" ? t.founding : tg.forAll}</p>}
        </div>
        {st === "research" && (
          <div className="space-y-1.5">
            <Bar p={1 - left / Math.max(1, e.hours)} />
            <p className="text-sm font-semibold">{t.researching} · {t.readyIn(left)}</p>
          </div>
        )}
        {(st === "now" || st === "later") && (
          <div className="space-y-3">
            <h3 className="font-display text-lg font-extrabold leading-tight">{t.goal}</h3>
            <Bar p={eraProgress(e)} />
            <p className="text-sm">{t.progress(eraProgress(e))} · {t.research(e.hours)}</p>
            <ul className="space-y-3">
              <Need picture="coin:" name="TIDE" at={e.tideIn} goal={e.tideGoal} have={giving && tree.free != null ? t.have(tree.free) : null} open={giving} busy={busy === "tide"} wait={busy !== null || !tree.free} n={t.n} giveLabel={t.give}
                onGive={(v) => onTide(e.era, v)} />
              {Object.entries(e.goods).map(([k, x]) => {
                const have = tree.store?.[k] ?? 0;
                return <Need key={k} picture={`good:${k}`} name={goodName({ ...fs, icons: {} }, k).trim()} at={x.in} goal={x.goal} have={giving ? t.have(have) : null} all={Math.min(have, x.goal - x.in)} open={giving} busy={busy === "good:" + k} wait={busy !== null || have < 1} n={t.n} giveLabel={t.give}
                  onGive={(v) => onGood(e.era, k, v)} />;
              })}
            </ul>
            {!session && <Link to="/login" className={`${GOLD} bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] text-[#3b1d00]`}>{t.signIn}</Link>}
          </div>
        )}
        {!e.start && (
          <div className="border-t-2 border-dashed border-slate-300 pt-3 text-sm">
            <p className="font-bold">{t.patrons}</p>
            <p>{e.patrons.length ? e.patrons.map((x) => `${x.name} (${t.n(Math.round(x.value))})`).join(" · ") : t.noPatrons}</p>
            {e.mine && (e.mine.tide > 0 || e.mine.units > 0) && <p className="mt-1 font-bold text-[#0b6b43]">{t.yourGifts(e.mine.tide, e.mine.units)}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

/** /tech: the eras of each land and what they give, my homes, tools and workers. */
export default function Tech() {
  const { language } = useLanguage();
  const t = techStrings(language);
  const tg = givesStrings(language);
  const tp = progressStrings(language);
  const { session, signOut } = useAccount();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((x) => x === params.get("tab")) ?? "eras";
  const go = (k: (typeof TABS)[number]) => setParams(k === "eras" ? {} : { tab: k }, { replace: true });
  const progress = useProgress(session);
  const rules = progress.data?.rules ?? DEFAULT_RULES;
  const [tree, setTree] = useState<TechTree | null>(null);
  const [realm, setRealm] = useState("founding");
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);
  const fail = useCallback((e: TechError) => (e === "session" ? signOut() : toast.error(t.errors[e])), [signOut, t]);
  useEffect(() => {
    void fetchTech(session, realm).then((r) => (r.ok ? setTree(r.data) : fail(r.error)));
  }, [session, realm, fail]);

  const act = async (key: string, run: () => ReturnType<typeof fetchTech>) => {
    setBusy(key);
    const before = tree?.current;
    const r = await run();
    setBusy(null);
    if (!r.ok) return fail(r.error);
    setTree(r.data);
    toast.success(r.data.current !== before ? t.opened : t.thanks);
  };
  // what is chosen, else the newest era open now
  const shown = tree?.eras.find((e) => e.era === picked) ?? tree?.eras.filter((e) => e.done).pop() ?? tree?.eras[0];

  return (
    <ShopPage title={t.title} back={{ to: "/world", label: t.backToWorld }} right={session && tree?.free != null && <TidePill v={t.n(tree.free)} />}>
      <div className="mb-5 grid grid-cols-4 gap-2 sm:gap-3" role="tablist">
        {TABS.map((k, i) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => go(k)}
            className={`flex min-w-0 flex-col items-center rounded-2xl ${LINE} px-0.5 pb-2 pt-1.5 text-center text-[#17203a] shadow-[0_4px_0_rgba(5,12,32,0.55)] transition-transform active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${tab === k ? "bg-gradient-to-b from-[#fff6cf] to-[#ffd257]" : "bg-gradient-to-b from-white to-[#cfe0f0]"}`}>
            <Sticker of={TAB_PICTURES[i]} className="h-16 w-full sm:h-24" />
            <span className="mt-1 w-full break-words px-0.5 font-display text-[11.5px] font-extrabold leading-tight sm:text-base">{tp.tabs[i]}</span>
          </button>
        ))}
      </div>

      {tab !== "eras" && !session && <Link to="/login" className={`${GOLD} bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] text-[#3b1d00]`}>{t.signIn}</Link>}
      {tab === "homes" && session && <><p className="mb-4 text-sm text-sky-100">{tp.homes}</p><EstateBoard /></>}
      {tab === "tools" && session && <ToolsPanel progress={progress} />}
      {tab === "workers" && session && <WorkersPanel progress={progress} />}
      {tab === "eras" && (
        <div className="space-y-5">
          <section className={`${CARD} p-3 sm:p-4`}>
            <h2 className="font-display text-xl font-extrabold leading-tight text-[#1450b8]">{tg.title}</h2>
            <p className="mt-1 text-sm">{tg.text}</p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              <Gain picture="home:" big={plus(rules.era_income_pct, " TIDE")} small={tg.perEra} />
              <Gain picture="work:farm:wheat|ripe" big={tp.boost(rules.tool_pct)} small={tg.perSet} />
              <Gain picture="good:engine" big={tg.recipes} />
            </ul>
            <button type="button" className={`${GOLD} mt-3`} onClick={() => go("homes")}>{tg.upgrade}</button>
          </section>
          {!tree || !shown ? <Loader2 className="mx-auto h-8 w-8 animate-spin" /> : (
            <>
              {tree.realms.length > 1 && (
                <div className="grid grid-cols-2 gap-2" role="tablist">
                  {tree.realms.map((r) => (
                    <button key={r.realm} type="button" role="tab" aria-selected={tree.realm === r.realm} onClick={() => { setPicked(null); setRealm(r.realm); }}
                      className={`min-h-12 min-w-0 rounded-xl ${LINE} px-2 py-1 font-display text-sm font-extrabold leading-tight text-[#17203a] ${tree.realm === r.realm ? "bg-gradient-to-b from-[#fff6cf] to-[#ffd257]" : "bg-[#cfe0f0]"}`}>
                      {r.name}<span className="block text-xs font-semibold">{t.eraName(r.open?.[r.open.length - 1] ?? 6)}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-7" role="radiogroup" aria-label={tp.tabs[0]}>
                {tree.eras.map((e) => {
                  const st = stateOf(e, tree);
                  const Icon = STATE[st].icon;
                  const on = e.era === shown.era;
                  return (
                    <button key={e.era} type="button" role="radio" aria-checked={on} onClick={() => setPicked(e.era)}
                      className={`relative flex min-w-0 flex-col rounded-2xl ${LINE} bg-white text-center shadow-[0_4px_0_rgba(5,12,32,0.55)] focus-visible:outline-none ${on ? "ring-4 ring-amber-300" : "focus-visible:ring-4 focus-visible:ring-sky-300"}`}>
                      <span className="block rounded-t-[13px] px-0.5 pt-1" style={{ background: eraSky(e.era) }}><Sticker of={`era:${artEra(e.era)}:1`} className={`h-14 w-full ${st === "later" ? "opacity-60" : ""}`} /></span>
                      <span className={`flex min-h-9 flex-1 items-center justify-center break-words px-0.5 py-1 font-display ${nameSize(t.eraName(e.era))} font-extrabold leading-[1.1] text-[#1450b8]`}><span className="w-full">{t.eraName(e.era).replace("zeitalter", "\u00adzeitalter")}</span></span>
                      <span className={`absolute -end-1.5 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#17203a] text-[#17203a] ${STATE[st].look}`}><Icon className="h-3.5 w-3.5" strokeWidth={3} /></span>
                    </button>
                  );
                })}
              </div>
              <EraPanel key={`${tree.realm}:${shown.era}`} e={shown} tree={tree} t={t} rules={rules} session={session} busy={busy} now={now}
                onTide={(era, v) => void act("tide", () => giveTide(session!, realm, era, v))}
                onGood={(era, k, v) => void act("good:" + k, () => giveGood(session!, realm, era, k, v))} />
              <p className="text-sm text-sky-100"><b className="font-display text-base text-white">{t.beyond}.</b> {t.beyondText}</p>
            </>
          )}
        </div>
      )}
    </ShopPage>
  );
}
