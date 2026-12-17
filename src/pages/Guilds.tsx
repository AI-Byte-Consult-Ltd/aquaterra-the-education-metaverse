import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, Factory, Loader2, Shield, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import {
  fetchGuilds, guildBuild, guildCollect, guildCreate, guildDeposit, guildJoin, guildLeave, guildLevel, guildPay, guildSell,
  type GuildError, type GuildResult, type Guilds as G,
} from "@/game/guilds/api";
import { guildStrings } from "@/game/guilds/strings";

const TABS = ["mine", "ranking"] as const;
type Tab = (typeof TABS)[number];
const MEDAL = ["🥇", "🥈", "🥉"];
const input = "w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground";

export default function Guilds() {
  const { language } = useLanguage();
  const t = guildStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<G | null>(null);
  const [tab, setTab] = useState<Tab>("mine");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [dep, setDep] = useState(0);
  const [pay, setPay] = useState(0);
  const [sell, setSell] = useState<Record<string, number>>({});

  const show = useCallback((r: GuildResult) => {
    if (!r.ok) {
      const e = (r as { error: GuildError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.founded) toast.success(t.toast.founded, { icon: "🛡️" });
    if (d.joined) toast.success(t.toast.joined, { icon: "🤝" });
    if (d.left) toast.success(t.toast.left);
    if (d.deposited) toast.success(t.toast.deposited(d.deposited), { icon: "💰" });
    if (d.paid) toast.success(t.toast.paid(d.paid), { icon: "💸" });
    if (d.built) toast.success(t.toast.built, { icon: "🏭" });
    if (d.level) toast.success(t.toast.level(d.level), { icon: "⬆️" });
    if (d.collected) toast.success(t.toast.collected(d.collected), { icon: "📦" });
    if (d.sold) toast.success(t.toast.sold(d.sold, d.tide ?? 0), { icon: "🏦" });
  }, [signOut, t]);

  useEffect(() => { void fetchGuilds(session).then(show); }, [session, show]);

  const act = async (run: () => Promise<GuildResult>) => {
    setBusy(true);
    const r = await run();
    setBusy(false);
    show(r);
  };

  const me = data?.me ?? null;
  const g = me?.guild ?? null;
  const pendingAll = (g?.factories ?? []).reduce((s, f) => s + f.pending, 0);

  return (
    <Shell title={t.title} icon={Shield} accent="text-fuchsia-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-900/50 via-violet-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🛡️</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-fuchsia-50/90">{t.intro}</p>
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-fuchsia-400 px-4 py-2 text-sm font-semibold text-fuchsia-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
        {TABS.map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-fuchsia-500 text-white" : "text-muted-foreground"}`}>{t.tabs[k]}</button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "ranking" ? (
        data.ranking.length === 0 ? <p className="text-sm text-muted-foreground">{t.none}</p> : (
          <ol className="space-y-2">
            {data.ranking.map((r, i) => (
              <li key={r.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${i < 3 ? "border-fuchsia-400/40 bg-fuchsia-500/5" : "border-border bg-card/60"}`}>
                <span className="w-8 text-center text-lg">{MEDAL[i] ?? `#${i + 1}`}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.name}</p>
                  <p className="text-xs text-muted-foreground"><Crown className="mr-1 inline h-3 w-3" />{r.leader} · {t.members(r.members, data.rules.maxMembers)} · {t.factories(r.factories)}</p>
                </div>
                <span className="text-sm font-semibold text-fuchsia-200">{t.worth(r.worth)}</span>
                {me && !g && r.members < data.rules.maxMembers && (
                  <button type="button" disabled={busy} onClick={() => void act(() => guildJoin(session!, r.id))}
                    className="rounded-lg bg-fuchsia-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">{t.join}</button>
                )}
              </li>
            ))}
          </ol>
        )
      ) : !me ? <p className="text-sm text-muted-foreground">{t.signIn}</p> : !g ? (
        <div className="rounded-2xl border border-fuchsia-400/30 bg-fuchsia-500/5 p-4">
          <p className="mb-3 text-sm">{t.noGuild}</p>
          <div className="flex flex-wrap gap-2">
            <input value={name} maxLength={28} placeholder={t.namePh} onChange={(e) => setName(e.target.value.replace(/[^A-Za-z0-9 '-]/g, ""))} className={`${input} max-w-xs`} />
            <button type="button" disabled={busy || name.trim().length < 3 || me.free < data.rules.foundPrice} onClick={() => void act(() => guildCreate(session!, name.trim()))}
              className="rounded-lg bg-fuchsia-500 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40">{t.found(data.rules.foundPrice)}</button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-fuchsia-400/40 bg-fuchsia-500/5 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl">🛡️</span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-bold">{g.name}</h2>
                <p className="text-xs text-muted-foreground"><Crown className="mr-1 inline h-3 w-3" />{g.leader} · {t.members(g.members.length, data.rules.maxMembers)}</p>
              </div>
              <div className="text-right text-sm">
                <p>{t.cash}: <b className="text-fuchsia-200">{t.n(g.cash)} TIDE</b></p>
                <p className="text-xs text-muted-foreground">{t.worthLabel}: {t.n(g.worth)} TIDE</p>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="flex gap-2">
                <input type="number" min={1} value={dep || ""} placeholder={t.amount} onChange={(e) => setDep(Math.max(0, Math.trunc(Number(e.target.value) || 0)))} className={input} />
                <button type="button" disabled={busy || dep < 1 || dep > me.free} onClick={() => void act(() => guildDeposit(session!, dep))}
                  className="shrink-0 rounded-lg bg-fuchsia-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">{t.deposit}</button>
              </div>
              {g.isLeader && (
                <div className="flex gap-2">
                  <input type="number" min={1} value={pay || ""} placeholder={t.amount} onChange={(e) => setPay(Math.max(0, Math.trunc(Number(e.target.value) || 0)))} className={input} />
                  <button type="button" disabled={busy || pay < 1 || pay > g.cash} onClick={() => void act(() => guildPay(session!, pay))}
                    className="shrink-0 rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.pay}</button>
                </div>
              )}
            </div>
            {g.isLeader && <p className="mt-1 text-xs text-muted-foreground">{t.payNote}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {g.members.map((m) => (
                <span key={m.name} className="rounded-full bg-black/30 px-3 py-1 text-xs">
                  {m.leader ? "👑 " : ""}{m.name} · {t.stake(m.stake)}{m.received > 0 ? ` · ${t.received(m.received)}` : ""}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold"><Factory className="h-4 w-4 text-fuchsia-300" />{t.jointFactories}</h3>
              <button type="button" disabled={busy || pendingAll < 1} onClick={() => void act(() => guildCollect(session!))}
                className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.collect}{pendingAll > 0 ? ` · ${t.n(pendingAll)}` : ""}</button>
            </div>
            {g.factories.length === 0 ? <p className="mb-3 text-sm text-muted-foreground">{t.noFactories}</p> : (
              <div className="mb-3 grid gap-2 sm:grid-cols-2">
                {g.factories.map((f) => (
                  <div key={f.id} className="rounded-xl border border-border bg-card/60 p-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{t.kind[f.kind] ?? f.kind}</span>
                      <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-xs text-fuchsia-200">{t.level(f.level)}</span>
                      <span className="ml-auto text-xs text-amber-200">{t.pending(f.pending)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{t.perDay(f.perDay, f.product)}</p>
                    {g.isLeader && f.levelPrice !== null && (
                      <button type="button" disabled={busy || g.cash < f.levelPrice} onClick={() => void act(() => guildLevel(session!, f.id))}
                        className="mt-2 rounded-lg border border-fuchsia-400/50 px-3 py-1 text-xs font-semibold disabled:opacity-40">{t.levelUp(f.levelPrice)}</button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {g.isLeader && g.factories.length < data.rules.maxFactories && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {data.kinds.map((k) => (
                  <button key={k.key} type="button" disabled={busy || g.cash < k.price} onClick={() => void act(() => guildBuild(session!, k.key))}
                    className="rounded-lg border border-border bg-card/50 px-2 py-2 text-left text-xs disabled:opacity-40">
                    <b className="block text-sm">{t.kind[k.key] ?? k.key}</b>
                    {t.perDay(k.perDay, k.product)}<br />{t.build(k.price)} TIDE
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-semibold">{t.stock}</h3>
              <span className="text-xs text-muted-foreground">{t.soldToday(g.soldToday, data.rules.sellPerDay)}</span>
            </div>
            {g.stock.length === 0 ? <p className="text-sm text-muted-foreground">{t.emptyStock}</p> : (
              <ul className="space-y-1.5">
                {g.stock.map((s) => (
                  <li key={s.good} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card/60 px-3 py-2 text-sm">
                    <span className="font-semibold">{s.good}</span>
                    <span className="text-muted-foreground">{t.n(s.units)} · {s.price.toFixed(2)} TIDE</span>
                    {g.isLeader && (
                      <span className="ml-auto flex gap-2">
                        <input type="number" min={1} max={s.units} value={sell[s.good] || ""} onChange={(e) => setSell({ ...sell, [s.good]: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })}
                          className="w-24 rounded border border-border bg-background px-2 py-1 text-xs" />
                        <button type="button" disabled={busy || !(sell[s.good] > 0) || sell[s.good] > s.units} onClick={() => void act(() => guildSell(session!, s.good, sell[s.good]))}
                          className="rounded bg-fuchsia-500 px-2 py-1 text-xs font-semibold text-white disabled:opacity-40">{t.sell}</button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {g.log.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.log}</h3>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {g.log.map((l, i) => (
                  <li key={i}>
                    <span className="text-foreground">{l.name}</span> {t.logKind[l.kind] ?? l.kind}
                    {l.good ? ` ${t.kind[l.good] ?? l.good}` : ""}{l.units ? ` · ${t.n(l.units)}` : ""}{l.tide ? ` · ${t.n(l.tide)} TIDE` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button type="button" disabled={busy || (g.isLeader && g.members.length > 1)} onClick={() => { if (!g.isLeader || window.confirm(t.closeConfirm)) void act(() => guildLeave(session!)); }}
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground disabled:opacity-40">{g.isLeader ? t.closeGuild : t.leave}</button>
        </div>
      )}
    </Shell>
  );
}
