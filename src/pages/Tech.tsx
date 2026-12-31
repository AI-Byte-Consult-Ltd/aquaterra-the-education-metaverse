import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Coins, Cpu, FlaskConical, Gift, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { btnMain, btnSoft, inputBase } from "@/game/bank/ui";

/** Inputs and soft buttons on the coloured era cards: light text on a dark glass, never black on black. */
const cardInput = `${inputBase} border-white/30 bg-black/45 text-white placeholder:text-white/45 focus:border-white/70`;
const cardSoft = `${btnSoft} border-white/35 bg-white/10 text-white hover:bg-white/20 disabled:opacity-60`;
import { farmStrings, goodName } from "@/game/farm/strings";
import { eraProgress, fetchTech, giveGood, giveTide, type EraState, type TechError, type TechTree } from "@/game/tech/api";
import { techStrings, type TechStrings } from "@/game/tech/strings";
import { eraTone, EraHomes, EraTowers } from "@/game/tech/EraArt";
import { progressStrings } from "@/game/tech/progressStrings";
import { ToolsPanel, useProgress, WorkersPanel } from "@/game/tech/ProgressPanels";
import { EstateBoard } from "@/game/levels/EstateBoard";

const TABS = ["eras", "homes", "tools", "workers"] as const;
const TAB_ICONS = ["🏛️", "🏡", "🛠️", "👷"];

function Bar({ p, glow }: { p: number; glow?: boolean }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-300 ${glow ? "animate-pulse" : ""}`} style={{ width: `${Math.max(2, p * 100)}%` }} />
    </div>
  );
}

/** A good's icon on a light badge so dark emoji (iron, coal...) stay visible on the dark era cards. */
function GoodLabel({ text }: { text: string }) {
  const s = text.trim();
  const sp = s.indexOf(" ");
  const icon = sp > 0 && /\p{Extended_Pictographic}/u.test(s.slice(0, sp)) ? s.slice(0, sp) : null;
  return icon ? (
    <>
      <span className="mr-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/85 align-middle text-[12px] leading-none">{icon}</span>
      {s.slice(sp + 1)}
    </>
  ) : <>{s}</>;
}

/** What an era gives a resident, from the numbers of server/tech/progress.sql and craft.sql. */
const RECIPES: Record<number, string> = { 1: "furniture, tools, engine", 2: "appliances, car, boat", 3: "sea pod", 4: "satellite", 5: "NICS core" };
function eraGives(e: EraState, tree: TechTree) {
  const start = Math.max(0, ...tree.eras.filter((x) => x.start).map((x) => x.pos));
  const bonus = Math.max(0, e.pos - start) * 10;
  return [
    ...(bonus ? [`🏡 +${bonus}% home income`] : []),
    `🛠️ Tools: +${e.pos * 4}% output`,
    ...(RECIPES[e.era] ? [`⚙️ Recipes: ${RECIPES[e.era]}`] : []),
    ...(e.era === 3 && tree.realm === "founding" ? ["🏝️ Your own island"] : []),
  ];
}

function EraCard({ e, tree, t, good, session, busy, onTide, onGood, now }: {
  e: EraState; tree: TechTree; t: TechStrings; good: (k: string) => string; session: string | null; busy: string | null; now: number;
  onTide: (era: number, v: number) => void; onGood: (era: number, k: string, v: number) => void;
}) {
  const s = t.eras[e.key] ?? { name: t.eraName(e.era), tag: "", unlocks: "" };
  const tone = eraTone(e.era);
  const current = tree.current === e.era;
  const founding = e.start;
  const researching = !!e.fundedAt && !e.done;
  const [tide, setTide] = useState("");
  const [qty, setQty] = useState<Record<string, string>>({});
  const p = eraProgress(e);
  const left = e.doneAt ? (new Date(e.doneAt).getTime() - now) / 3600000 : 0;
  return (
    <li className={`relative overflow-hidden rounded-2xl border ${tone.ring} p-4`} style={{ background: `linear-gradient(135deg, ${tone.from}, ${tone.to})` }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-widest text-white/60">Era {e.pos}</p>
          <h2 className={`text-xl font-bold ${tone.text}`}>{s.name}</h2>
          <p className="text-sm text-white/80">{s.tag}</p>
        </div>
        <span className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${e.done ? "bg-emerald-400/20 text-emerald-200" : researching ? "bg-cyan-400/20 text-cyan-100" : current ? "bg-amber-400/20 text-amber-100" : "bg-white/10 text-white/60"}`}>
          {e.done ? <Check className="h-3.5 w-3.5" /> : researching ? <Cpu className="h-3.5 w-3.5" /> : current ? <Gift className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          {founding ? (tree.realm === "founding" ? t.founding : t.startHere) : e.done ? t.open : researching ? t.researching : current ? t.current : t.locked}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 rounded-xl bg-[radial-gradient(ellipse_at_30%_70%,rgba(255,255,255,0.22),rgba(255,255,255,0.04)_70%)] px-2 pt-1 ring-1 ring-white/15">
        <EraHomes era={e.era} night={e.pos >= 6} seed={e.era * 5} />
        {e.towers && <div className="hidden shrink-0 sm:block"><EraTowers era={e.era} seed={e.era * 5} /></div>}
      </div>
      <p className="mt-2 text-sm text-white/85">{s.unlocks}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold text-white">
        {eraGives(e, tree).map((x) => <li key={x} className="rounded-full bg-black/35 px-2.5 py-1">{x}</li>)}
      </ul>

      {researching && (
        <div className="mt-3 space-y-1.5 rounded-xl bg-black/30 p-3">
          <Bar p={1 - Math.max(0, left) / Math.max(1, e.hours)} glow />
          <p className="text-xs text-cyan-100">{t.researching} · {t.readyIn(Math.max(0, left))}</p>
        </div>
      )}

      {!e.done && !researching && (
        <div className="mt-3 space-y-2 rounded-xl bg-black/30 p-3">
          <div className="flex items-baseline justify-between gap-2 text-xs text-white/80">
            <span className="font-semibold">{t.goal}</span>
            <span>{t.progress(p)} · {t.research(e.hours)}</span>
          </div>
          <Bar p={p} />
          <ul className="space-y-2 text-sm">
            <li className="flex flex-wrap items-center gap-2">
              <span className="flex min-w-[8rem] flex-1 items-center gap-1.5"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-300 text-black shadow-[0_0_8px_rgba(252,211,77,0.7)]"><Coins className="h-3.5 w-3.5" /></span>TIDE · {t.n(e.tideIn)} / {t.n(e.tideGoal)}</span>
              {current && session && e.tideIn < e.tideGoal && (
                <span className="flex gap-1.5">
                  <input aria-label={t.giveTide} inputMode="numeric" className={`${cardInput} w-24`} value={tide} placeholder="100" onChange={(x) => setTide(x.target.value.replace(/\D/g, ""))} />
                  <button type="button" className={btnMain} disabled={busy !== null || !Number(tide)} onClick={() => onTide(e.era, Number(tide))}>
                    {busy === "tide" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}{t.give}
                  </button>
                </span>
              )}
            </li>
            {Object.entries(e.goods).map(([k, g]) => {
              const have = tree.store?.[k] ?? 0;
              return (
                <li key={k} className="flex flex-wrap items-center gap-2">
                  <span className="min-w-[8rem] flex-1"><GoodLabel text={good(k)} /> · {t.n(g.in)} / {t.n(g.goal)}{session && current ? <span className="text-white/60"> · {t.have(have)}</span> : null}</span>
                  {current && session && g.in < g.goal && (
                    <span className="flex gap-1.5">
                      <input aria-label={good(k)} inputMode="numeric" className={`${cardInput} w-20`} value={qty[k] ?? ""} placeholder={String(Math.min(have, g.goal - g.in))} onChange={(x) => setQty({ ...qty, [k]: x.target.value.replace(/\D/g, "") })} />
                      <button type="button" className={cardSoft} disabled={busy !== null || have < 1} onClick={() => onGood(e.era, k, Number(qty[k] || Math.min(have, g.goal - g.in)))}>
                        {busy === "good:" + k ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}{t.give}
                      </button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {!founding && (
        <div className="mt-3 text-xs text-white/75">
          <p className="font-semibold text-white/90">{t.patrons}</p>
          {e.patrons.length ? (
            <p>{e.patrons.map((x) => `${x.name} (${t.n(Math.round(x.value))})`).join(" · ")}</p>
          ) : (
            <p>{t.noPatrons}</p>
          )}
          {e.mine && (e.mine.tide > 0 || e.mine.units > 0) && <p className="mt-1 text-emerald-200">{t.yourGifts(e.mine.tide, e.mine.units)}</p>}
        </div>
      )}
    </li>
  );
}

export default function Tech() {
  const { language } = useLanguage();
  const t = techStrings(language);
  const fs = farmStrings(language);
  const good = (k: string) => goodName(fs, k);
  const { session, signOut } = useAccount();
  const tp = progressStrings(language);
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((x) => x === params.get("tab")) ?? "eras";
  const progress = useProgress(session);
  const [tree, setTree] = useState<TechTree | null>(null);
  const [realm, setRealm] = useState("founding");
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

  return (
    <Shell title={t.title} icon={FlaskConical} back={{ to: "/world", label: t.backToWorld }} accent="text-cyan-300">
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-safe pb-12">
        <div className="grid grid-cols-4 gap-1.5" role="tablist">
          {TABS.map((k, i) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setParams(k === "eras" ? {} : { tab: k }, { replace: true })}
              className={`min-w-0 rounded-xl border px-1 py-2 text-center text-xs font-semibold ${tab === k ? "border-cyan-300 bg-cyan-400/15 text-cyan-100" : "border-border text-muted-foreground"}`}>
              <span className="block text-2xl leading-tight" aria-hidden>{TAB_ICONS[i]}</span><span className="block truncate">{tp.tabs[i]}</span>
            </button>
          ))}
        </div>
        {tab === "eras" && (
          <section className="rounded-2xl border border-cyan-300/40 bg-cyan-400/10 p-4">
            <h2 className="text-lg font-bold text-cyan-100">Newer era, richer home</h2>
            <p className="mt-1 text-sm text-white/85">Residents open eras together. Once an era is open, everyone can use it, even if you gave nothing.</p>
            <ul className="mt-3 space-y-2 text-sm text-white">
              <li>🏡 <b>Homes earn more.</b> +10% TIDE for every era opened after the land began.</li>
              <li>🛠️ <b>Farms and companies make more.</b> +4% for every set of tools.</li>
              <li>⚙️ <b>New things to craft and build.</b> Recipes, homes and towers.</li>
            </ul>
            <button type="button" className={`${btnMain} mt-3 h-11 w-full`} onClick={() => setParams({ tab: "homes" }, { replace: true })}>Upgrade my home</button>
          </section>
        )}
        {tab === "homes" && <p className="text-sm text-muted-foreground">{tp.homes}</p>}
        {!session && (
          <p className="text-sm">
            <Link to="/login" className="text-cyan-300 underline">{t.signIn}</Link>
          </p>
        )}
        {session && tree?.free != null && <p className="text-xs text-muted-foreground">{t.free(tree.free)}</p>}
        {tab !== "eras" ? (session && (tab === "homes" ? <EstateBoard /> : tab === "tools" ? <ToolsPanel progress={progress} /> : <WorkersPanel progress={progress} />)) : !tree ? (
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
        ) : (
          <>
          {tree.realms.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist">
              {tree.realms.map((r) => (
                <button key={r.realm} type="button" role="tab" aria-selected={tree.realm === r.realm} onClick={() => setRealm(r.realm)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${tree.realm === r.realm ? "border-cyan-300 bg-cyan-400/15 text-cyan-100" : "border-border text-muted-foreground"}`}>
                  {r.name} · {t.eraName(r.open?.[r.open.length - 1] ?? 6)}
                </button>
              ))}
            </div>
          )}
          <ol className="space-y-3">
            {tree.eras.map((e) => (
              <EraCard key={e.era} e={e} tree={tree} t={t} good={good} session={session} busy={busy} now={now}
                onTide={(era, v) => void act("tide", () => giveTide(session!, realm, era, v))}
                onGood={(era, k, v) => void act("good:" + k, () => giveGood(session!, realm, era, k, v))} />
            ))}
            <li className="rounded-2xl border border-dashed border-teal-300/40 bg-gradient-to-br from-teal-900/40 to-slate-950 p-4">
              <p className="text-[11px] uppercase tracking-widest text-white/60">Era {tree.eras.length + 1}+</p>
              <h2 className="text-xl font-bold text-teal-100">{t.beyond}</h2>
              <p className="mt-1 text-sm text-white/80">{t.beyondText}</p>
            </li>
          </ol>
          </>
        )}
      </main>
    </Shell>
  );
}
