import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Anchor, Fish, Gem, Loader2, Lock, MapPin, Ship, Sparkles, Trophy, Waves } from "lucide-react";
import { toast } from "sonner";
import { lookForScrap } from "@/game/story/scraps";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { farmStrings, goodName } from "@/game/farm/strings";
import {
  bankSet, buyBoat, canGo, collectBonus, comb, fetchSea, haul, sail, sellFind, setProgress,
  type Collection, type Sea as S, type SeaError, type SeaResult,
} from "@/game/sea/api";
import Sticker from "@/game/shop/Sticker";
import { seaStrings } from "@/game/sea/strings";

type Tab = "fishing" | "finds" | "collections";
const RARITY_RING: Record<number, string> = {
  1: "border-slate-400/40 bg-slate-500/10",
  2: "border-emerald-400/50 bg-emerald-500/10",
  3: "border-sky-400/60 bg-sky-500/15 shadow-[0_0_12px_rgba(56,189,248,0.25)]",
  4: "border-amber-300/70 bg-amber-400/15 shadow-[0_0_16px_rgba(251,191,36,0.35)]",
};
const RARITY_TEXT: Record<number, string> = { 1: "text-slate-300", 2: "text-emerald-300", 3: "text-sky-300", 4: "text-amber-300" };
const GROUND_BG: Record<string, string> = {
  shallows: "from-cyan-300/30 to-teal-500/20",
  reef: "from-pink-400/25 to-cyan-600/25",
  open: "from-sky-600/30 to-blue-800/30",
  abyss: "from-indigo-900/60 to-slate-950/70",
};

function Waves3() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-[200%] animate-[seawave_14s_linear_infinite] opacity-60" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden>
      <path d="M0 30 Q 75 10 150 30 T 300 30 T 450 30 T 600 30 T 750 30 T 900 30 T 1050 30 T 1200 30 V60 H0Z" fill="rgba(125,211,252,0.18)" />
      <path d="M0 40 Q 75 22 150 40 T 300 40 T 450 40 T 600 40 T 750 40 T 900 40 T 1050 40 T 1200 40 V60 H0Z" fill="rgba(56,189,248,0.22)" />
    </svg>
  );
}

export default function Sea() {
  const { language } = useLanguage();
  const t = seaStrings(language);
  const fs = farmStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<S | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("fishing");
  const [pick, setPick] = useState<Record<string, string>>({});
  const [now, setNow] = useState(() => Date.now() / 1000);
  const [skew, setSkew] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => window.clearInterval(id);
  }, []);

  const findName = useCallback((k: string) => `${t.findIcon[k] ?? ""} ${t.finds[k] ?? k}`, [t]);
  const rarityOf = useCallback((k: string) => data?.sets.flatMap((s) => s.finds).find((f) => f.key === k)?.rarity ?? 1, [data]);

  const show = useCallback((r: SeaResult) => {
    if (!r.ok) {
      const e = (r as { error: SeaError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    setSkew(d.now - Date.now() / 1000);
    if (d.bought) toast.success(t.boughtToast(t.boats[d.bought] ?? d.bought), { icon: t.boatIcon[d.bought] });
    if (d.sailed) toast.success(t.sailedToast(t.grounds[d.sailed.ground] ?? d.sailed.ground), { icon: "⛵" });
    if (d.hauled) {
      toast.success(t.hauledToast(Object.entries(d.hauled.catch).map(([k, v]) => `${v} ${goodName(fs, k).trim()}`).join(", ")), { icon: "🎣" });
      const f = d.hauled.find;
      if (f) {
        const rr = d.sets.flatMap((s) => s.finds).find((x) => x.key === f)?.rarity ?? 1;
        toast.success(t.foundToast(t.finds[f] ?? f, t.rarity[rr]), { icon: t.findIcon[f] ?? "✨", duration: 6000 });
      }
    }
    if (d.combed) {
      const f = d.combed.find;
      if (f) {
        const rr = d.sets.flatMap((s) => s.finds).find((x) => x.key === f)?.rarity ?? 1;
        toast.success(t.foundToast(t.finds[f] ?? f, t.rarity[rr]), { icon: t.findIcon[f] ?? "✨", duration: 6000 });
      } else toast(t.nothingFound, { icon: "🌊" });
    }
    if (d.banked) toast.success(t.bankedToast(t.sets[d.banked.set] ?? d.banked.set, d.banked.tide), { icon: "🏛️" });
    if (d.sold) toast.success(t.soldToast(d.sold.tide), { icon: "🏛️" });
    if (d.collected) toast.success(t.collectedToast(d.collected), { icon: "🏘️" });
  }, [signOut, t, fs]);

  useEffect(() => { void fetchSea(session).then(show); }, [session, show]);

  const act = async (key: string, run: () => Promise<SeaResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
    if (r.ok && (key === "comb" || key[0] === "h")) void lookForScrap(session, language, "sea");
  };

  const me = data?.me ?? null;
  const serverNow = now + skew;
  const tierName = useCallback((tier: number) => t.boats[data?.boats.find((b) => b.tier === tier)?.key ?? ""] ?? "", [data, t]);
  const progressOf = useCallback((c: Collection) => {
    const p = me?.progress;
    if (!p) return 0;
    return c.kind === "district" ? p.district : c.kind === "water" ? p.water : c.kind === "coastal" ? p.coastal : c.kind === "isles" ? p.isles : p.districts;
  }, [me]);
  const setsDone = useMemo(() => Object.values(me?.banked ?? {}).reduce((a, b) => a + b, 0), [me]);

  return (
    <Shell title={t.title} icon={Waves} accent="text-sky-300">
      <style>{"@keyframes seawave{from{transform:translateX(0)}to{transform:translateX(-50%)}}@keyframes bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-4px) rotate(2deg)}}"}</style>
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-900/70 via-cyan-900/50 to-indigo-950/80 p-5">
        <Waves3 />
        <p className="relative max-w-2xl text-sm leading-relaxed text-sky-50/90">{t.intro}</p>
        {me && (
          <div className="relative mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-black/30 px-3 py-1 text-sky-100">{t.free(me.free)}</span>
            <span className="rounded-full bg-black/30 px-3 py-1 text-sky-100">⛵ {me.boats.length} · 🎣 {t.haulsToday(me.haulsToday, data!.rules.tripsPerDay)}</span>
            <span className="rounded-full bg-black/30 px-3 py-1 text-sky-100">🏛️ {setsDone} · ✨ {me.seen.length}/30</span>
            {me.pending >= 1 && <span className="rounded-full bg-amber-400/20 px-3 py-1 text-amber-200">🏘️ {t.pending(me.pending)}</span>}
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-sky-400 px-4 py-2 text-sm font-semibold text-sky-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
        {(["fishing", "finds", "collections"] as Tab[]).map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === k ? "bg-sky-500 text-white shadow" : "text-muted-foreground hover:text-foreground"}`}>
            {k === "fishing" ? <Fish className="mr-1.5 inline h-4 w-4" /> : k === "finds" ? <Gem className="mr-1.5 inline h-4 w-4" /> : <MapPin className="mr-1.5 inline h-4 w-4" />}
            {t.tabs[k]}
          </button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "fishing" ? (
        <div className="space-y-5">
          <section>
            <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-bold"><Ship className="h-5 w-5 text-sky-300" />{t.boatsTitle}</h2>
            {me && me.boats.length === 0 && <p className="mb-3 text-sm text-muted-foreground">{t.noBoat}</p>}
            <div className="grid gap-3 md:grid-cols-3">
              {data.boats.map((b) => {
                const own = me?.boats.includes(b.key);
                const trip = me?.trips.find((x) => x.boat === b.key);
                const left = trip ? trip.ends - serverNow : 0;
                const g = pick[b.key];
                return (
                  <div key={b.key} className={`rounded-xl border p-4 ${own ? "border-sky-400/40 bg-sky-500/10" : "border-border bg-card/60"}`}>
                    <div className="flex items-center gap-3">
                      <span className="shrink-0" style={trip ? { animation: "bob 2.4s ease-in-out infinite" } : undefined}><Sticker of={`thing:${b.key}`} className="h-16 w-20" /></span>
                      <div>
                        <p className="font-semibold">{t.boats[b.key]}</p>
                        <p className="text-xs text-muted-foreground">{t.boatNote(b.catchMult, b.findBonus)}</p>
                      </div>
                    </div>
                    {!own ? (
                      <button type="button" disabled={!session || busy !== null} onClick={() => void act("b" + b.key, () => buyBoat(session!, b.key))}
                        className="mt-3 w-full rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                        {busy === "b" + b.key ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t.buy(b.price)}
                      </button>
                    ) : trip ? (
                      <div className="mt-3 space-y-2">
                        <p className="text-sm text-sky-200">{t.groundIcon[trip.ground]} {t.grounds[trip.ground]}</p>
                        <div className="h-1.5 overflow-hidden rounded bg-black/30">
                          <div className="h-full bg-sky-400 transition-all" style={{ width: `${Math.min(100, ((serverNow - trip.started) / (trip.ends - trip.started)) * 100)}%` }} />
                        </div>
                        {left > 0 ? (
                          <p className="text-xs text-muted-foreground">{t.atSea(t.dur(left))}</p>
                        ) : (
                          <button type="button" disabled={busy !== null} onClick={() => void act("h" + b.key, () => haul(session!, b.key))}
                            className="w-full animate-pulse rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-amber-950 disabled:opacity-50">
                            {busy === "h" + b.key ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : `🎣 ${t.haul}`}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs text-muted-foreground">{t.chooseGround}</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {data.grounds.map((gr) => {
                            const ok = canGo(data.boats, b.key, gr);
                            return (
                              <button key={gr.key} type="button" disabled={!ok} onClick={() => setPick((p) => ({ ...p, [b.key]: gr.key }))}
                                title={ok ? t.groundNote(gr.hours, gr.fuel, gr.findPct) : t.needs(tierName(gr.minTier))}
                                className={`rounded-lg border bg-gradient-to-br ${GROUND_BG[gr.key]} px-2 py-1.5 text-left text-xs ${g === gr.key ? "border-sky-300 ring-1 ring-sky-300" : "border-white/10"} disabled:opacity-40`}>
                                <span className="block font-semibold">{t.groundIcon[gr.key]} {t.grounds[gr.key]}</span>
                                <span className="block text-[10.5px] text-white/70">{ok ? t.groundNote(gr.hours, gr.fuel, gr.findPct) : <><Lock className="mr-0.5 inline h-3 w-3" />{t.needs(tierName(gr.minTier))}</>}</span>
                              </button>
                            );
                          })}
                        </div>
                        <button type="button" disabled={!g || busy !== null} onClick={() => void act("s" + b.key, () => sail(session!, b.key, g))}
                          className="w-full rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
                          {busy === "s" + b.key ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : `⛵ ${t.sail}`}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {me && <p className="mt-2 text-xs text-muted-foreground"><Anchor className="mr-1 inline h-3 w-3" />{me.pier ? t.pier(data.rules.pierPct) : t.noPier(data.rules.pierPct)}</p>}
          </section>

          {me && (
            <section className="rounded-xl border border-border bg-card/60 p-4">
              <h2 className="mb-1 font-semibold">{t.store}</h2>
              <div className="flex flex-wrap gap-2">
                {["fish", "shrimp", "mussel"].map((k) => (
                  <span key={k} className="rounded-full bg-muted px-3 py-1 text-sm">{goodName(fs, k)} · {(me.store[k] ?? 0).toLocaleString("en")}</span>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{t.storeHint} <Link to="/farm" className="text-sky-300 underline">{t.toMarket}</Link></p>
            </section>
          )}

          {me && me.log.length > 0 && (
            <section>
              <h2 className="mb-2 font-semibold">{t.log}</h2>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {me.log.map((l, i) => {
                  const w = l.kind === "boat" ? t.boats[l.what ?? ""] : l.kind === "trip" || l.kind === "haul" ? t.grounds[l.what ?? ""] : l.kind === "set" ? t.sets[l.what ?? ""] : l.what ? t.finds[l.what] : "";
                  const line = (t.logLine as Record<string, (w: string, u: number) => string>)[l.kind]?.(w ?? l.what ?? "", l.units) ?? l.kind;
                  return <li key={i} className="flex justify-between gap-3"><span>{line}</span>{l.tide > 0 && <span className="shrink-0">{l.kind === "boat" || l.kind === "trip" ? "−" : "+"}{t.n(l.tide)} TIDE</span>}</li>;
                })}
              </ul>
            </section>
          )}
        </div>
      ) : tab === "finds" ? (
        <div className="space-y-5">
          {me && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/30 bg-gradient-to-r from-amber-500/10 to-sky-500/10 p-4">
              <div>
                <p className="font-semibold">🏖️ {t.comb}</p>
                <p className="text-xs text-muted-foreground">{me.combed ? t.combDone : t.combHint(data.rules.combPct)}</p>
              </div>
              <button type="button" disabled={me.combed || busy !== null} onClick={() => void act("comb", () => comb(session!))}
                className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-amber-950 disabled:opacity-40">
                {busy === "comb" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Sparkles className="mr-1 inline h-4 w-4" />{t.comb}</>}
              </button>
            </section>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {data.sets.map((st) => {
              const have = me ? setProgress(st, me.items) : 0;
              const full = have === st.finds.length;
              return (
                <section key={st.key} className={`rounded-xl border p-4 ${full ? "border-amber-300/60 bg-amber-400/5" : "border-border bg-card/60"}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="font-semibold">{t.sets[st.key]}</h3>
                    <span className="text-xs text-muted-foreground">{t.setOf(have, st.finds.length)}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {st.finds.map((f) => {
                      const q = me?.items[f.key] ?? 0;
                      const seen = me?.seen.includes(f.key);
                      return (
                        <div key={f.key} title={`${t.finds[f.key]} · ${t.rarity[f.rarity]}`}
                          className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-center ${RARITY_RING[f.rarity]} ${q ? "" : "opacity-35 grayscale"}`}>
                          <span className="text-2xl">{seen ? t.findIcon[f.key] : "❔"}</span>
                          <span className={`mt-0.5 line-clamp-1 px-0.5 text-[9.5px] leading-tight ${RARITY_TEXT[f.rarity]}`}>{seen ? t.finds[f.key] : t.rarity[f.rarity]}</span>
                          {q > 1 && <span className="absolute right-0.5 top-0.5 rounded bg-black/60 px-1 text-[10px]">×{q}</span>}
                        </div>
                      );
                    })}
                  </div>
                  {me && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button type="button" disabled={!full || busy !== null} onClick={() => void act("k" + st.key, () => bankSet(session!, st.key))}
                        className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-amber-950 disabled:opacity-40">🏛️ {t.bank(st.reward)}</button>
                      {(me.banked[st.key] ?? 0) > 0 && <span className="text-xs text-amber-200">{t.banked(me.banked[st.key])}</span>}
                      {st.finds.filter((f) => (me.items[f.key] ?? 0) > 1).map((f) => (
                        <button key={f.key} type="button" disabled={busy !== null} onClick={() => void act("x" + f.key, () => sellFind(session!, f.key, 1))}
                          className="rounded-lg border border-border px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground">
                          {t.findIcon[f.key]} {t.sell(data.museum[String(f.rarity)] ?? 0)}
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
          <section className="rounded-xl border border-border bg-card/60 p-4">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.leaders}</h2>
            {data.leaders.length === 0 ? <p className="text-sm text-muted-foreground">{t.noLeaders}</p> : (
              <ol className="space-y-1 text-sm">
                {data.leaders.map((l, i) => (
                  <li key={i} className="flex justify-between gap-3"><span>{i + 1}. {l.name}</span><span className="text-muted-foreground">{t.leaderLine(l.sets, l.finds)}</span></li>
                ))}
              </ol>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{t.collIntro(data.rules.capDays)}</p>
          {me && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/30 bg-amber-400/10 p-4">
              <div>
                <p className="font-semibold">🏘️ {t.pending(me.pending)}</p>
                <p className="text-xs text-muted-foreground">{t.bonusPlots(me.bonusPlots)}</p>
              </div>
              <button type="button" disabled={me.pending < 1 || busy !== null} onClick={() => void act("collect", () => collectBonus(session!))}
                className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-amber-950 disabled:opacity-40">
                {busy === "collect" ? <Loader2 className="h-4 w-4 animate-spin" /> : t.collect}
              </button>
            </section>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {data.collections.map((c) => {
              const plots = me?.collections[c.key] ?? 0;
              const p = progressOf(c);
              const done = plots > 0;
              return (
                <div key={c.key} className={`rounded-xl border p-4 ${done ? "border-emerald-400/50 bg-emerald-500/10" : "border-border bg-card/60"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{t.collIcon[c.key]} {t.colls[c.key]}</p>
                    <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-200">{t.bonus(c.bonusPct)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{t.collRule[c.kind](c.need)}</p>
                  {me && (
                    <>
                      <div className="mt-2 h-1.5 overflow-hidden rounded bg-black/30">
                        <div className={`h-full ${done ? "bg-emerald-400" : "bg-sky-400"}`} style={{ width: `${Math.min(100, (p / c.need) * 100)}%` }} />
                      </div>
                      <p className="mt-1 text-xs">{done ? t.done(plots) : t.have(p, c.need)}{c.kind === "district" && me.progress.bestDistrict ? ` · ${t.best(me.progress.bestDistrict)}` : ""}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <Link to="/world" className="inline-flex items-center gap-1 text-sm text-sky-300 underline"><MapPin className="h-4 w-4" />{t.buyPlots}</Link>
        </div>
      )}
    </Shell>
  );
}
