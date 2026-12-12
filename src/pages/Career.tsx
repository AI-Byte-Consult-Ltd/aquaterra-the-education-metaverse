import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpCircle, Award, Flame, FlaskConical, KeyRound, Loader2, Lock, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { farmStrings, goodName } from "@/game/farm/strings";
import { industryStrings } from "@/game/industry/strings";
import { fetchCareer, guessCipher, invent, rankProgress, upgradeVenture, writeCachedRank, type Career as C, type CareerError, type CareerResult, type Venture } from "@/game/career/api";
import { careerStrings, riddles } from "@/game/career/strings";

import { RANK_TONE, REGALIA_STEPS, rankTone as tone } from "@/game/residents/avatars";
import AvatarPreview from "@/game/residents/AvatarPreview";
import { avatarOf } from "@/game/residents/api";
import { useMyAvatar } from "@/game/residents/useMyAvatar";
import { dropHue } from "@/game/travel/drop";
const BRANCH_ICON: Record<string, string> = { building: "🏛️", landsea: "🌾", industry: "⚙️", trade: "⚖️", travel: "🧭", lab: "🧠" };
const CARD_ICON: Record<string, string> = {
  mudbrick: "🧱", timberframe: "🪵", stonearch: "🌉", steelbeam: "🏗️", glassfacade: "🏙️", skylift: "🛗",
  irrigation: "💧", croprotation: "🔄", greenhouse: "🌱", fishfarm: "🐟", kelpforest: "🌿", desalination: "🌊",
  waterwheel: "🛞", steamengine: "🚂", assemblyline: "🏭", arcfurnace: "⚡", robotics: "🤖", fusioncell: "☀️",
  barterledger: "📒", coinage: "🪙", customshouse: "⚓", tradefair: "🎪", banknotes: "💵", starroutes: "✨",
  pavedroads: "🛣️", sailrigging: "⛵", railgauge: "🛤️", maglevcoils: "🚄", seaplanes: "🛩️", orbitalshuttle: "🚀",
  abacus: "🧮", printingpress: "📰", telegraph: "📡", microchip: "💾", neuralnet: "🕸️", nicscore: "💠",
};
const KIND_ICON: Record<string, string> = {
  timber: "🌲", claypit: "🧱", quarry: "⛰️", sandpit: "🏖️", ironmine: "⛏️", coppermine: "🔌", goldmine: "🪙", oilwell: "🛢️", oilrig: "🌊",
  brickworks: "🏭", steelmill: "🔥", glassworks: "🪟", cementworks: "🌉", buildersyard: "🏗️",
};
const KIND_BG: Record<string, string> = {
  timber: "#2f7d3a", claypit: "#9a5b34", quarry: "#6b7280", sandpit: "#c9a24a", ironmine: "#7c4a3a", coppermine: "#b8673a", goldmine: "#b8932a",
  oilwell: "#3b3b46", oilrig: "#1f5f8b", brickworks: "#a4452f", steelmill: "#5a6170", glassworks: "#2b8fb0", cementworks: "#7d8794", buildersyard: "#a07a32",
};

function VentureCard({ v, s, good, rankName, busy, onUp }: {
  v: Venture; s: ReturnType<typeof careerStrings>; good: (k: string) => string; rankName: (r: number) => string; busy: boolean; onUp: () => void;
}) {
  const works = industryStrings("en").works;
  const bg = KIND_BG[v.kind] ?? "#334";
  return (
    <li className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-3">
      <div className="mb-2 grid h-14 place-items-center rounded-xl text-3xl sm:h-20 sm:text-4xl" style={{ background: `linear-gradient(160deg, ${bg}, ${bg}66)` }}>{KIND_ICON[v.kind] ?? "🏭"}</div>
      <p className="font-semibold">{works[v.kind] ?? v.kind}</p>
      <p className="truncate text-xs text-muted-foreground">{v.address}</p>
      <div className="mt-1.5 flex gap-0.5" aria-label={s.level(v.level)}>
        {Array.from({ length: 10 }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < v.level ? "bg-cyan-300" : "bg-white/10"}`} />)}
      </div>
      <p className="mt-1 text-xs text-white/70">{s.level(v.level)}</p>
      <p className="mt-1 text-xs text-emerald-300">{s.output(v.perDay, v.perDayNext, good(v.product))}</p>
      {!v.cost ? (
        <p className="mt-2 rounded-lg bg-amber-300/15 py-1.5 text-center text-xs font-bold text-amber-200">{s.maxed}</p>
      ) : (
        <>
          <p className="mt-2 text-xs text-white/70">{n(v.cost.tide)} TIDE + {Object.entries(v.cost.goods).map(([k, q]) => `${q} ${good(k)}`).join(" + ")}</p>
          <button type="button" disabled={busy} onClick={onUp}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-300 py-1.5 text-xs font-bold text-slate-900 hover:bg-cyan-200 disabled:opacity-50">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUpCircle className="h-3.5 w-3.5" />}{s.upgrade} → {v.level + 1}
          </button>
          {v.needRank !== null && <p className="mt-1 text-center text-[11px] text-white/50">{s.needRank(rankName(v.needRank))}</p>}
        </>
      )}
    </li>
  );
}
const n = (v: number) => Math.round(v).toLocaleString("en");

export default function Career() {
  const { language } = useLanguage();
  const s = careerStrings(language);
  const fs = farmStrings(language);
  const works = industryStrings(language).works;
  const good = useCallback((k: string) => goodName(fs, k), [fs]);
  const { session, player, signOut } = useAccount();
  const [myAvatar] = useMyAvatar(session, player?.email);
  const avatar = useMemo(() => avatarOf(myAvatar, dropHue(player?.email ?? "guest")), [myAvatar, player?.email]);
  const [data, setData] = useState<C | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [picks, setPicks] = useState<string[]>([]);

  const show = useCallback((r: CareerResult) => {
    if (!r.ok) {
      const e = (r as { error: CareerError }).error;
      return e === "session" ? signOut() : toast.error(s.errors[e]);
    }
    setData(r.data);
    if (r.data.me) writeCachedRank(r.data.me.rank);
    if (r.data.upgraded) toast.success(s.upgraded(r.data.upgraded.level), { icon: "⬆️" });
    if (r.data.guessed) toast.success(s.hits(r.data.guessed.hits), { icon: "🔐" });
    if (r.data.invented) toast.success(s.invented(s.cardName(r.data.invented.card), r.data.invented.level), { icon: "💡" });
    if (r.data.me && r.data.me.bankedNow > 0) toast.success(s.bankedNow(r.data.me.bankedNow), { icon: "🌙" });
  }, [signOut, s]);

  useEffect(() => { void fetchCareer(session).then(show); }, [session, show]);

  const act = async (key: string, run: () => Promise<CareerResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const rankName = useCallback((r: number) => s.rankName(data?.ranks.find((x) => x.rank === r)?.key ?? ""), [data, s]);
  const me = data?.me ?? null;
  const prog = useMemo(() => (data && me ? rankProgress(data.ranks, me.renown, me.rank) : null), [data, me]);
  const myTone = me ? tone(me.rank) : RANK_TONE[0];
  const [branch, setBranch] = useState("building");
  const perkOf = useCallback((rk: number) => {
    const r = data?.ranks.find((x) => x.rank === rk);
    if (!r || !data) return "";
    const prev = data.ranks.find((x) => x.rank === rk - 1);
    return s.perk(r.ventureMax, r.lines - (prev?.lines ?? 0), data.cards.filter((c) => c.needRank === rk && rk > 1).map((c) => s.cardName(c.key)));
  }, [data, s]);
  const ladder = data && me ? data.ranks.filter((r) => r.rank >= me.rank - 2 && r.rank <= me.rank + 4) : [];
  const cipher = data?.today?.cipher;

  return (
    <Shell title={s.title} icon={Award} back={{ to: "/world", label: s.backToWorld }} accent="text-cyan-300">
      <div className="space-y-5 pb-safe">
        <p className="text-sm text-muted-foreground">{s.intro}</p>
        {!data ? (
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
        ) : (
          <>
            {/* Rank card */}
            <section className="relative overflow-hidden rounded-3xl border border-cyan-300/30 bg-gradient-to-br from-sky-700/40 via-slate-900/60 to-violet-800/30 p-4 md:p-5">
              {me && prog ? (
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                  <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${myTone} ${prog.share * 360}deg, rgba(255,255,255,.12) 0)` }}>
                    <div className="relative grid h-20 w-20 place-items-center rounded-full bg-slate-950/80">
                      <AvatarPreview avatar={avatar} size={76} rank={me.rank} />
                      <span className="absolute -bottom-1 -right-1 grid h-7 min-w-7 place-items-center rounded-full px-1 text-sm font-black text-slate-900" style={{ background: myTone }}>{me.rank}</span>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-2xl font-bold md:text-3xl" style={{ color: myTone }}>{rankName(me.rank)}</p>
                    <p className="text-sm text-white/70">{me.name} · {s.rankOf(me.rank, data.ranks.length)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-1">
                      {ladder[0]?.rank > 1 && <span className="text-[11px] text-white/40">…</span>}
                      {ladder.map((r) => (
                        <span key={r.rank} title={perkOf(r.rank)}
                          className={`rounded-full px-2 py-0.5 text-[11px] ${r.rank < me.rank ? "bg-cyan-300/25 text-cyan-100" : r.rank === me.rank ? "font-bold text-slate-900" : "bg-white/5 text-white/40"}`}
                          style={r.rank === me.rank ? { background: myTone } : undefined}>{r.rank}. {s.rankName(r.key)}</span>
                      ))}
                      {(ladder[ladder.length - 1]?.rank ?? 25) < 25 && <span className="text-[11px] text-white/40">… 25. {s.rankName("lightkeeper")}</span>}
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 transition-all" style={{ width: `${prog.share * 100}%` }} />
                    </div>
                    <p className="mt-1.5 text-xs text-white/75">
                      {prog.next ? <>{s.toNext(me.renown, prog.next.renown, s.rankName(prog.next.key))} · <b>{s.unlocks}:</b> {perkOf(prog.next.rank)}</> : s.top}
                    </p>
                  </div>
                  <div className="shrink-0 md:text-right">
                    <p className="text-xs text-white/60">{s.worth}</p>
                    <p className="text-3xl font-black text-emerald-300">{s.perDay(data.worthPerHour ?? 0)}</p>
                    <p className="text-[11px] text-white/50">{s.worthNote}</p>
                    <p className="mt-2 inline-block rounded-full bg-violet-400/20 px-3 py-1 text-sm font-bold text-violet-100">{s.perHourShort(me.perHour)}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm"><Link to="/login" className="text-cyan-300 underline">{s.signIn}</Link></p>
              )}
            </section>

            {/* Your look: regalia earned by rank */}
            {me && (
              <section className="rounded-3xl border border-white/10 bg-slate-900/50 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">{s.lookTitle}</h2>
                  <Link to="/profile" className="text-xs text-cyan-300 hover:underline">{s.lookChange}</Link>
                </div>
                <p className="mt-1 text-xs text-white/60">{s.lookIntro}</p>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {REGALIA_STEPS.map((st) => {
                    const got = me.rank >= st.rank;
                    return (
                      <div key={st.key} className={`flex w-20 shrink-0 flex-col items-center rounded-2xl p-1.5 text-center ${got ? "bg-cyan-300/10 ring-1 ring-cyan-300/40" : "bg-white/5 opacity-60"}`}>
                        <AvatarPreview avatar={avatar} size={64} rank={st.rank} />
                        <p className="mt-1 text-[11px] font-semibold leading-tight" style={got ? { color: tone(st.rank) } : undefined}>{s.regalia[st.key]}</p>
                        <p className="text-[10px] text-white/50">{got ? "✓" : <><Lock className="mr-0.5 inline h-3 w-3" />{st.rank}</>}</p>
                      </div>
                    );
                  })}
                </div>
                {(() => {
                  const next = REGALIA_STEPS.find((st) => st.rank > me.rank);
                  return <p className="mt-2 text-xs text-white/70">{next ? s.lookNext(s.regalia[next.key], rankName(next.rank)) : s.lookAll}</p>;
                })()}
              </section>
            )}

            {/* Inventions */}
            <section className="rounded-3xl border border-violet-300/25 bg-gradient-to-br from-violet-900/30 to-slate-900/60 p-4">
              <h2 className="flex items-center gap-2 font-semibold"><FlaskConical className="h-4 w-4 text-violet-300" />{s.inventions}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{s.inventionsIntro(data.capHours, data.prevLevel ?? 5)}</p>
              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {Object.keys(s.branches).map((b) => {
                  const lv = data.cards.filter((c) => c.branch === b).reduce((t, c) => t + c.level, 0);
                  return (
                    <button key={b} type="button" onClick={() => setBranch(b)}
                      className={`shrink-0 rounded-full border px-3 py-1 text-xs ${branch === b ? "border-violet-300 bg-violet-400/30 font-bold" : "border-white/10 bg-white/5 text-white/70"}`}>
                      {BRANCH_ICON[b]} {s.branches[b]} <span className="text-white/50">{lv}/120</span>
                    </button>
                  );
                })}
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {data.cards.filter((c) => c.branch === branch).map((c) => {
                  const lockRank = me ? c.needRank > me.rank : c.needRank > 1;
                  const lock = lockRank ? s.invNeedRank(rankName(c.needRank)) : c.needCard ? s.invNeedCard(s.cardName(c.needCard), data.prevLevel ?? 5) : null;
                  return (
                    <li key={c.key} className={`flex flex-col rounded-2xl border p-2.5 ${lock ? "border-white/10 bg-white/[0.03] opacity-60" : "border-violet-300/30 bg-white/[0.06]"}`}>
                      <div className="flex items-center justify-between"><span className="text-2xl">{CARD_ICON[c.key] ?? "💡"}</span><span className="text-[10px] text-white/50">{s.invLevel(c.level, c.max)}</span></div>
                      <p className="mt-1 text-sm font-semibold leading-tight">{s.cardName(c.key)}</p>
                      <p className="mt-0.5 flex-1 text-[11px] leading-snug text-white/60">{s.cards[c.key]?.[1]}</p>
                      <div className="mt-1.5 flex gap-px">{Array.from({ length: c.max }, (_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < c.level ? "bg-violet-300" : "bg-white/10"}`} />)}</div>
                      <p className="mt-1 text-[11px] text-emerald-300">{s.invRate(c.rate, c.level)}</p>
                      {c.cost === null ? (
                        <p className="mt-1.5 rounded-lg bg-amber-300/15 py-1 text-center text-[11px] font-bold text-amber-200">{s.invMaxed}</p>
                      ) : lock ? (
                        <p className="mt-1.5 flex items-center justify-center gap-1 rounded-lg bg-white/10 px-1 py-1 text-center text-[10px] text-white/70"><Lock className="h-3 w-3 shrink-0" />{lock}</p>
                      ) : (
                        <button type="button" disabled={!session || busy !== null} onClick={() => void act("i" + c.key, () => invent(session!, c.key))}
                          className="mt-1.5 flex items-center justify-center gap-1 rounded-lg bg-violet-300 py-1 text-[11px] font-bold text-violet-950 hover:bg-violet-200 disabled:opacity-50">
                          {busy === "i" + c.key ? <Loader2 className="h-3 w-3 animate-spin" /> : null}{s.invent(c.level)} · {n(c.cost)} TIDE
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
              {/* Ventures */}
              <section className="rounded-3xl border border-white/10 bg-slate-900/50 p-4">
                <h2 className="flex items-center gap-2 font-semibold"><ArrowUpCircle className="h-4 w-4 text-cyan-300" />{s.ventures}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{s.venturesIntro(data.rules.boostPct)}</p>
                {me && (data.ventures?.length ?? 0) === 0 && (
                  <p className="mt-3 text-sm text-muted-foreground">{s.noVentures} <Link to="/industry" className="text-cyan-300 underline">{s.toIndustry}</Link></p>
                )}
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-3">
                  {(data.ventures ?? []).map((v) => {
                    const need = v.cost && me && v.needRank !== null && v.needRank > me.rank ? v.needRank : null;
                    return need ? (
                      <li key={v.plotId} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 opacity-70">
                        <div className="mb-2 grid h-14 place-items-center rounded-xl bg-slate-800 text-3xl grayscale sm:h-20 sm:text-4xl">{KIND_ICON[v.kind] ?? "🏭"}</div>
                        <p className="font-semibold">{works[v.kind] ?? v.kind}</p>
                        <p className="truncate text-xs text-muted-foreground">{v.address}</p>
                        <p className="mt-1 text-xs text-white/70">{s.level(v.level)}</p>
                        <p className="mt-1 text-xs text-emerald-300/80">{s.output(v.perDay, null, good(v.product))}</p>
                        <p className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-white/10 py-1.5 text-xs text-white/70"><Lock className="h-3.5 w-3.5" />{s.needRank(rankName(need))}</p>
                      </li>
                    ) : (
                      <VentureCard key={v.plotId} v={{ ...v, needRank: null }} s={s} good={good} rankName={rankName} busy={busy === "v" + v.plotId}
                        onUp={() => void act("v" + v.plotId, () => upgradeVenture(session!, v.plotId))} />
                    );
                  })}
                </ul>
                {me && <p className="mt-3 text-xs text-muted-foreground">{s.lines(me.lines, me.linesMax)} · <Link to="/workshop" className="text-cyan-300 underline">Workshop</Link></p>}
              </section>

              {/* Today */}
              <section className="order-first space-y-4 rounded-3xl border border-white/10 bg-slate-900/50 p-4 lg:order-none">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-amber-300" />{s.today}</h2>
                  <span className="text-[11px] text-white/50">{s.resets}</span>
                </div>
                {me && data.today ? (
                  <>
                    <div className="text-sm">
                      <p>{s.quests(data.today.quests, data.today.questsTotal)}</p>
                      <div className="mt-1 flex gap-1">{Array.from({ length: data.today.questsTotal }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < data.today!.quests ? "bg-amber-300" : "bg-white/10"}`} />)}</div>
                      <Link to="/quests" className="mt-1 inline-block text-xs text-cyan-300 underline">{s.openQuests}</Link>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-semibold"><Flame className="h-4 w-4 text-orange-300" />{s.streak(data.today.streak?.days ?? 0)} <span className="font-normal text-white/50">· {s.streakBest(data.today.streak?.best ?? 0)}</span></p>
                      <div className="mt-1.5 flex gap-1">
                        {Array.from({ length: 7 }, (_, i) => {
                          const d = (data.today!.streak?.days ?? 0) % 7 || ((data.today!.streak?.days ?? 0) > 0 ? 7 : 0);
                          return <span key={i} className={`grid h-7 flex-1 place-items-center rounded-md text-[11px] font-bold ${i < d ? "bg-amber-300/90 text-amber-950" : "bg-white/10 text-white/50"}`}>{i === 6 ? "7 🎁" : i + 1}</span>;
                        })}
                      </div>
                      <p className="mt-1 text-[11px] text-white/50">{s.streakHint}</p>
                    </div>

                    <div className="rounded-2xl border border-violet-300/30 bg-violet-500/10 p-3">
                      <p className="flex items-center gap-1.5 text-sm font-semibold"><KeyRound className="h-4 w-4 text-violet-300" />{s.cipher}</p>
                      <p className="mt-1 text-xs text-white/70">{s.cipherIntro(data.rules.cipherHit, data.rules.cipherAll)}</p>
                      {cipher && "riddles" in cipher ? (
                        <>
                          <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-xs italic text-violet-100">{cipher.riddles.map((k) => <li key={k}>{riddles[k] ?? "…"}</li>)}</ol>
                          <div className="mt-2 grid grid-cols-3 gap-1.5">
                            {data.kinds.map((k) => {
                              const on = picks.includes(k.key);
                              return (
                                <button key={k.key} type="button" title={works[k.key]}
                                  onClick={() => setPicks((p) => (on ? p.filter((x) => x !== k.key) : p.length < 3 ? [...p, k.key] : p))}
                                  className={`flex flex-col items-center rounded-lg border px-1 py-1.5 text-[10px] leading-tight ${on ? "border-violet-300 bg-violet-400/30" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
                                  <span className="text-lg">{KIND_ICON[k.key]}</span>{works[k.key] ?? k.key}
                                </button>
                              );
                            })}
                          </div>
                          <button type="button" disabled={picks.length !== 3 || busy !== null} onClick={() => void act("cipher", () => guessCipher(session!, picks))}
                            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-300 py-1.5 text-xs font-bold text-violet-950 disabled:opacity-50">
                            {busy === "cipher" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}{s.guess} · {s.pick(picks.length)}
                          </button>
                        </>
                      ) : cipher && "answer" in cipher ? (
                        <div className="mt-2 text-xs">
                          <p className="font-semibold text-violet-100">{s.hits(cipher.hits)}</p>
                          <p className="mt-1 text-white/70">{s.answer}:</p>
                          <div className="mt-1 grid grid-cols-3 gap-1.5">
                            {cipher.answer.map((k) => (
                              <span key={k} className={`flex flex-col items-center rounded-lg border px-1 py-1.5 text-[10px] ${cipher.picks.includes(k) ? "border-emerald-300 bg-emerald-400/20" : "border-white/10 bg-white/5"}`}>
                                <span className="text-lg">{KIND_ICON[k]}</span>{works[k] ?? k}
                              </span>
                            ))}
                          </div>
                          <p className="mt-2 text-white/50">{s.comeBack}</p>
                        </div>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <p className="text-sm"><Link to="/login" className="text-cyan-300 underline">{s.signIn}</Link></p>
                )}
              </section>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {me && (
                <section className="rounded-3xl border border-white/10 bg-slate-900/50 p-4">
                  <h2 className="mb-2 flex items-center gap-2 font-semibold"><Award className="h-4 w-4 text-cyan-300" />{s.where}</h2>
                  <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    {Object.entries(me.parts).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                      <li key={k} className="flex justify-between gap-2"><span className="text-white/70">{s.parts[k] ?? k}</span><b>{n(v)}</b></li>
                    ))}
                  </ul>
                </section>
              )}
              <section className="rounded-3xl border border-white/10 bg-slate-900/50 p-4">
                <h2 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{s.leaders}</h2>
                {data.leaders.length === 0 ? <p className="text-sm text-muted-foreground">{s.noLeaders}</p> : (
                  <ol className="space-y-1 text-sm">
                    {data.leaders.map((l, i) => (
                      <li key={i} className="flex items-center justify-between gap-2">
                        <span className="truncate"><span className="mr-2 text-white/50">{i + 1}.</span>{l.name}</span>
                        <span className="shrink-0 text-xs"><b style={{ color: tone(l.rank) }}>{rankName(l.rank)}</b> · {n(l.renown)}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
