import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Gem, Loader2, MapPin, Pickaxe, Ticket, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyTicket, digAt, fetchHunt, DIR_DEG, type Heat, type Hunt as H, type HuntError, type HuntResult } from "@/game/hunt/api";
import { huntStrings } from "@/game/hunt/strings";

const HEAT_FILL: Record<Heat, string> = { found: "#fde047", hot: "#f97316", warm: "#facc15", cool: "#38bdf8", cold: "#a5b4fc" };

export default function Hunt() {
  const { language } = useLanguage();
  const t = huntStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<H | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: HuntResult) => {
    if (!r.ok) {
      const e = (r as { error: HuntError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.ticket) toast.success(t.ticketToast, { icon: "🎟️" });
    if (d.dig) {
      if (d.dig.heat === "found") {
        toast.success(`${t.foundToast(d.dig.prize ?? 0)}${d.dig.find ? ` ${t.relic(t.relics[d.dig.find] ?? d.dig.find)}` : ""}`, { icon: "💎", duration: 10000 });
      } else {
        toast(t.digToast(t.heat[d.dig.heat], t.dirName[d.dig.dir]), { icon: t.heatIcon[d.dig.heat] });
      }
      setSel(null);
    }
  }, [signOut, t]);

  useEffect(() => { void fetchHunt(session).then(show); }, [session, show]);

  // when the hunt ends or the next one is due, look again
  const h = data?.hunt ?? null;
  const dueAt = h ? Date.parse((h.open ? h.endsAt : h.nextAt) ?? "") : NaN;
  useEffect(() => {
    if (!Number.isFinite(dueAt)) return;
    const wait = dueAt - Date.now() + 1500;
    if (wait > 2 ** 31 - 1) return;
    const id = window.setTimeout(() => void fetchHunt(session).then(show), Math.max(1500, wait));
    return () => window.clearTimeout(id);
  }, [dueAt, session, show]);

  const act = async (key: string, run: () => Promise<HuntResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;
  const mine = useMemo(() => new Map((me?.digs ?? []).map((d) => [d.plot, d])), [me]);
  const dugByAny = useMemo(() => new Set(h?.dug ?? []), [h]);

  // map frame
  const frame = useMemo(() => {
    const ps = h?.plots ?? [];
    if (!ps.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [, x, y] of ps) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const span = Math.max(x1 - x0, y1 - y0, 10);
    const r = Math.max(0.9, Math.min(3.2, span / Math.sqrt(ps.length) / 3.4));
    const pad = r * 3;
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2, r };
  }, [h]);

  const canDig = !!(session && h?.open && me?.here && (me?.digsLeft ?? 0) > 0);
  const left = (iso: string | null) => (iso ? t.dur((Date.parse(iso) - now) / 1000) : "");
  const anyPlot = h?.plots[Math.floor(h.plots.length / 2)]?.[0];

  return (
    <Shell title={t.title} icon={Compass} accent="text-amber-300">
      <style>{"@keyframes huntpulse{0%,100%{opacity:.35}50%{opacity:1}}@keyframes huntglow{0%,100%{filter:drop-shadow(0 0 2px #fde047)}50%{filter:drop-shadow(0 0 8px #fde047)}}"}</style>
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-900/50 via-stone-900/70 to-indigo-950/80 p-5">
        <div className="pointer-events-none absolute -right-6 -top-6 text-[120px] opacity-10" aria-hidden>🧭</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        {h && (
          <div className="relative mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-black/30 p-3">
              <p className="text-[11px] uppercase tracking-wide text-amber-200/70">{t.hiddenIn}</p>
              <p className="font-display text-lg font-bold text-amber-100"><MapPin className="mr-1 inline h-4 w-4" />{h.district}</p>
              <p className="text-xs text-amber-100/70">{h.open ? t.endsIn(left(h.endsAt)) : t.nextIn(left(h.nextAt))}</p>
            </div>
            <div className="rounded-xl bg-black/30 p-3">
              <p className="text-[11px] uppercase tracking-wide text-amber-200/70">{t.prize}</p>
              <p className="font-display text-2xl font-bold text-amber-300">💎 {t.n(h.prize ?? 0)} <span className="text-sm">TIDE</span></p>
              {h.open && <p className="text-xs text-amber-100/70">{t.pool(h.pool, data!.rules.base)}</p>}
            </div>
            <div className="rounded-xl bg-black/30 p-3 text-sm text-amber-50/90">
              <p>{t.hunters(h.hunters, h.digs)}</p>
              {!h.open && <p className="mt-1 text-amber-200">{h.winner ? `🏆 ${t.wonBy(h.winner)}` : t.notFound}</p>}
            </div>
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950">{t.signIn}</Link>}
      </section>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
          <section className="rounded-2xl border border-border bg-[#0b1324] p-3">
            {frame && h ? (
              <svg viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`} className="h-auto max-h-[62vh] w-full touch-manipulation select-none" role="img" aria-label={h.district}>
                <defs>
                  <radialGradient id="hunt-land" cx="50%" cy="50%" r="60%">
                    <stop offset="0%" stopColor="#1f3b2d" />
                    <stop offset="100%" stopColor="#0b1324" />
                  </radialGradient>
                </defs>
                <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} fill="url(#hunt-land)" />
                {h.plots.map(([id, x, y]) => {
                  const d = mine.get(id);
                  const isT = !h.open && h.treasure === id;
                  const fill = d ? HEAT_FILL[d.heat] : dugByAny.has(id) ? "#475569" : "#2f6b4f";
                  return (
                    <g key={id} onClick={() => setSel(id)} className="cursor-pointer">
                      <circle cx={x} cy={y} r={frame.r * 1.8} fill="transparent" />
                      <circle cx={x} cy={y} r={frame.r} fill={fill} stroke={sel === id ? "#fde047" : "rgba(255,255,255,0.18)"} strokeWidth={sel === id ? frame.r * 0.35 : frame.r * 0.12} />
                      {d && d.dir && (
                        <path d={`M ${x} ${y - frame.r * 0.75} L ${x + frame.r * 0.45} ${y + frame.r * 0.45} L ${x} ${y + frame.r * 0.15} L ${x - frame.r * 0.45} ${y + frame.r * 0.45} Z`}
                          pointerEvents="none" fill="#0b1324" transform={`rotate(${DIR_DEG[d.dir as keyof typeof DIR_DEG]} ${x} ${y})`} />
                      )}
                      {isT && <text x={x} y={y + frame.r * 0.6} fontSize={frame.r * 2.4} textAnchor="middle" pointerEvents="none" style={{ animation: "huntglow 1.6s ease-in-out infinite" }}>💎</text>}
                    </g>
                  );
                })}
                {sel !== null && (() => {
                  const p = h.plots.find((q) => q[0] === sel);
                  return p ? <circle cx={p[1]} cy={p[2]} r={frame.r * 1.9} fill="none" stroke="#fde047" strokeWidth={frame.r * 0.2} style={{ animation: "huntpulse 1.2s ease-in-out infinite" }} pointerEvents="none" /> : null;
                })()}
                <text x={frame.x + frame.w - frame.r * 2} y={frame.y + frame.r * 3} fontSize={frame.r * 2} textAnchor="end" fill="rgba(255,255,255,0.6)">N ↑</text>
              </svg>
            ) : (
              <p className="p-6 text-sm text-muted-foreground">…</p>
            )}
            <div className="mt-2 flex flex-wrap gap-3 px-1 text-[11px] text-muted-foreground">
              <span>{t.legend}:</span>
              {(["hot", "warm", "cool", "cold"] as Heat[]).map((k) => (
                <span key={k} className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: HEAT_FILL[k] }} />{t.heat[k]}</span>
              ))}
              <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-600" />{t.others}</span>
            </div>
          </section>

          <aside className="space-y-4">
            {me && h && (
              <section className="rounded-xl border border-amber-400/30 bg-card/70 p-4">
                <div className="mb-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-muted px-2.5 py-1">{t.free(me.free)}</span>
                  <span className="rounded-full bg-muted px-2.5 py-1"><Ticket className="mr-1 inline h-3 w-3" />{t.tickets(me.tickets, data.rules.maxTickets)}</span>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-amber-200"><Pickaxe className="mr-1 inline h-3 w-3" />{t.digsLeft(me.digsLeft)}</span>
                </div>
                {h.open && me.tickets < data.rules.maxTickets && (
                  <button type="button" disabled={busy !== null} onClick={() => void act("ticket", () => buyTicket(session!))}
                    className="mb-3 w-full rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-amber-950 disabled:opacity-50">
                    {busy === "ticket" ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : `🎟️ ${t.ticket(data.rules.ticket, data.rules.digs)}`}
                  </button>
                )}
                {h.open && (me.here ? (
                  <p className="text-sm text-emerald-300"><MapPin className="mr-1 inline h-4 w-4" />{t.youAreIn(h.district)}</p>
                ) : (
                  <div className="text-sm">
                    <p className="text-amber-200">{t.away(h.district)}{me.district ? ` · ${t.youAreIn(me.district)}` : ""}</p>
                    {anyPlot !== undefined && <Link to={`/world?plot=${anyPlot}`} className="mt-1 inline-block text-sky-300 underline">{t.goThere}</Link>}
                  </div>
                ))}
                {h.open && (
                  <div className="mt-3 rounded-lg bg-black/25 p-3">
                    {sel === null ? (
                      <p className="text-xs text-muted-foreground">{t.tapPlot}</p>
                    ) : (
                      <>
                        <p className="mb-2 text-sm font-semibold">{t.plotNo(sel)}{mine.get(sel) ? ` · ${t.heatIcon[mine.get(sel)!.heat]} ${t.heat[mine.get(sel)!.heat]}` : ""}</p>
                        <button type="button" disabled={!canDig || busy !== null || mine.has(sel)} onClick={() => void act("dig", () => digAt(session!, sel))}
                          className="w-full rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-2 text-sm font-bold text-stone-950 disabled:opacity-40">
                          {busy === "dig" ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : `⛏️ ${t.dig}`}
                        </button>
                      </>
                    )}
                  </div>
                )}
                {me.digs.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs">
                    {[...me.digs].reverse().slice(0, 8).map((d) => (
                      <li key={d.plot} className="flex items-center justify-between rounded bg-muted/40 px-2 py-1">
                        <span>{t.plotNo(d.plot)}</span>
                        <span>{t.heatIcon[d.heat]} {t.heat[d.heat]}{d.dir ? ` · ${t.dirName[d.dir]}` : ""}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {me.wins > 0 && <p className="mt-3 text-xs text-amber-300"><Gem className="mr-1 inline h-3 w-3" />{t.yourWins(me.wins)}</p>}
              </section>
            )}

            <section className="rounded-xl border border-border bg-card/60 p-4">
              <h2 className="mb-2 font-semibold">{t.rulesTitle}</h2>
              <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                {t.rules(data.rules).map((s) => <li key={s}>{s}</li>)}
              </ul>
            </section>

            <section className="rounded-xl border border-border bg-card/60 p-4">
              <h2 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.winnersTitle}</h2>
              {data.winners.length === 0 ? (
                <p className="text-xs text-muted-foreground">{t.noWinners}</p>
              ) : (
                <ul className="space-y-1 text-xs">
                  {data.winners.map((w) => (
                    <li key={w.at} className="flex justify-between gap-2 rounded bg-muted/40 px-2 py-1">
                      <span className="truncate">{w.name} · {w.district}</span>
                      <span className="shrink-0 text-amber-300">💎 {t.n(w.prize)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      )}
    </Shell>
  );
}
