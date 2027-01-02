import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Building2, Coins, Hammer, Loader2, MapPinned, Users } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { Panel, btnMain, inputBase } from "@/game/bank/ui";
import { farmStrings, goodName } from "@/game/farm/strings";
import { industryStrings } from "@/game/industry/strings";
import { LEVELS, fetchProjects, giveToProject, type CityProject, type ProjectError, type ProjectPart, type ProjectsView } from "@/game/projects/api";
import { projectStrings } from "@/game/projects/strings";
import { MistBadge } from "@/game/projects/MistBadge";
import { isleStrings } from "@/game/projects/isleStrings";
import { SIGNAL } from "@/game/world/signalIsle";

/** /projects: what the whole city builds together (the Bridge to Terra Incognita), district levels and my rank. */
const Projects = () => {
  const { language } = useLanguage();
  const t = projectStrings(language);
  const tf = farmStrings(language);
  const ti = industryStrings(language);
  const good = useCallback((k: string | null) => (k ? t.food[k] ?? goodName(tf, k) : t.tide), [tf, t]);
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [data, setData] = useState<ProjectsView | null>(null);
  const [error, setError] = useState<ProjectError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(
    () => fetchProjects(session).then((r) => (r.ok ? setData(r.data) : r.error === "session" ? signOut() : setError(r.error))),
    [session, signOut],
  );
  useEffect(() => void load(), [load]);

  const give = async (p: CityProject, part: ProjectPart, units: number) => {
    if (!session || units < 1) return;
    setBusy(`${p.key}:${part.good}`);
    const r = await giveToProject(session, p.key, part.good, units);
    setBusy(null);
    if (!r.ok) return r.error === "session" ? signOut() : toast.error(t.errors[r.error]);
    toast.success(t.gave(r.data.given, good(part.good)));
    void refresh();
    void load();
  };

  return (
    <Shell title={t.title} icon={Hammer} back={{ to: "/world", label: t.backToWorld }} accent="text-amber-300">
      <p className="mb-3 max-w-2xl text-sm text-muted-foreground">{t.intro}</p>
      {error && <p className="mb-4 text-sm text-destructive">{t.errors[error]}</p>}
      {!data && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {data && (
        <div className="space-y-6">
          {data.rank && (
            <Panel title={t.yourRank} icon={Award}>
              <p className="text-lg font-bold text-amber-200">{t.ranks[data.rank].name}</p>
              <p className="text-sm text-muted-foreground">{t.ranks[data.rank].next}</p>
            </Panel>
          )}

          {/* what can be helped now comes first */}
          {[...data.projects].sort((a, b) => Number(a.status === "done") - Number(b.status === "done")).map((p) => {
            const info = (p.key === SIGNAL ? isleStrings(language) : t.projects[p.key]) ?? { name: p.key, label: p.key, body: "" };
            const pct = Math.floor(p.pct * 100);
            return (
              <section key={p.key} className="space-y-4 overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/10 via-card/80 to-slate-500/10 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                      <MapPinned className="h-5 w-5 text-amber-300" />
                      {info.name}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{info.body}</p>
                    {p.key === SIGNAL && (
                      <div className="mt-2 max-w-2xl space-y-1.5 rounded-xl border border-sky-200/30 bg-sky-200/5 p-3 text-sm">
                        <p>{isleStrings(language).voluntary}</p>
                        <p className="text-muted-foreground"><MistBadge on className="me-2 align-middle" />{isleStrings(language).badgeRule}</p>
                      </div>
                    )}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${p.status === "done" ? "bg-emerald-400/20 text-emerald-200" : "bg-amber-400/20 text-amber-100"}`}>
                    {p.status === "done" ? t.done : t.progress(pct)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                  <div className="h-full bg-gradient-to-r from-amber-400 to-yellow-200 transition-all" style={{ width: `${pct}%` }} />
                </div>
                {p.status === "done" && p.doneAt && <p className="text-sm text-emerald-300">{t.doneOn(p.doneAt.slice(0, 10))}</p>}

                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {p.parts.map((part) => (
                    <PartRow
                      key={part.good ?? "tide"}
                      part={part}
                      name={good(part.good)}
                      have={part.good ? part.have ?? null : session ? data.balance ?? null : null}
                      open={p.status === "open" && !!session}
                      busy={busy === `${p.key}:${part.good}`}
                      t={t}
                      onGive={(n) => void give(p, part, n)}
                    />
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">
                  {t.howToGet} <Link to="/industry" className="underline">{ti.short}</Link> · <Link to="/farm" className="underline">{tf.short}</Link>
                </p>
                {!session && <p className="text-sm"><Link to="/login" className="text-primary underline">{t.signIn}</Link></p>}

                <div>
                  <h3 className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Users className="h-4 w-4" />{t.builders}</h3>
                  {p.builders.length === 0 ? <p className="text-sm text-muted-foreground">{t.noBuilders}</p> : (
                    <>
                      <ol className="space-y-0.5 text-sm">
                        {p.builders.map((b, i) => (
                          <li key={i} className={b.me ? "font-semibold text-amber-200" : ""}>
                            {i + 1}. {b.name}{b.handle ? ` @${b.handle}` : ""} · {b.value.toLocaleString("en")} TIDE
                          </li>
                        ))}
                      </ol>
                      <p className="mt-1 text-xs text-muted-foreground">{t.buildersCount(p.builderCount)}</p>
                    </>
                  )}
                  {p.mine ? <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">{t.mine(p.mine)}<MistBadge on={p.key === SIGNAL && p.gave} /></p> : null}
                </div>
                <p className="text-xs text-muted-foreground">{t.builderRule(data.laws.builderMin)}</p>
              </section>
            );
          })}

          <Panel title={t.districts} icon={Building2}>
            <p className="text-sm text-muted-foreground">{t.districtsIntro(data.laws.town, data.laws.city, data.laws.metropolis)}</p>
            {data.districts.length === 0 ? <p className="text-sm text-muted-foreground">{t.noDistricts}</p> : (
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {data.districts.map((d) => {
                  const next = [0, 1, data.laws.town, data.laws.city, data.laws.metropolis][d.level + 1];
                  const prev = [0, 0, data.laws.town, data.laws.city, data.laws.metropolis][d.level];
                  const f = next ? Math.min(1, (d.score - prev) / Math.max(1, next - prev)) : 1;
                  return (
                    <li key={d.name} className="rounded-xl border border-border bg-background/40 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold">{d.name}</span>
                        <span className="text-sm font-bold text-amber-200">{t.levels[LEVELS[d.level]]}</span>
                      </div>
                      <div className="my-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-amber-300" style={{ width: `${f * 100}%` }} /></div>
                      <p className="text-xs text-muted-foreground">
                        {t.score(d.people, d.jobs)}
                        {next ? ` · ${t.toNext(next - d.score, t.levels[LEVELS[d.level + 1]])}` : ""}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </Shell>
  );
};

function PartRow({ part, name, have, open, busy, t, onGive }: {
  part: ProjectPart; name: string; have: number | null; open: boolean; busy: boolean;
  t: ReturnType<typeof projectStrings>; onGive: (n: number) => void;
}) {
  const left = Math.max(0, part.goal - part.given);
  const max = Math.min(left, have ?? 0);
  const [n, setN] = useState("");
  const full = left === 0;
  return (
    <li className={`rounded-xl border p-3 ${full ? "border-emerald-400/50 bg-emerald-400/10" : "border-border bg-background/40"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1.5 font-semibold">{part.good === null && <Coins className="h-4 w-4 text-cyan-300" />}{name}</span>
        <span className="text-xs text-muted-foreground">{part.good && t.food[part.good] ? t.tideValue(part.given) + " / " + part.goal.toLocaleString("en") : t.partLine(part.given, part.goal)}</span>
      </div>
      {part.good && t.foodHint[part.good] && <p className="text-xs text-muted-foreground">{t.foodHint[part.good]}</p>}
      <div className="my-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className={`h-full ${full ? "bg-emerald-400" : "bg-amber-400"}`} style={{ width: `${Math.min(100, (part.given / Math.max(1, part.goal)) * 100)}%` }} /></div>
      {open && !full && have !== null && (
        <div className="mt-2 space-y-1">
          <p className="text-xs text-muted-foreground">{t.youHave(have)}</p>
          {max > 0 && (
            <div className="flex gap-1.5">
              <input
                className={`${inputBase} w-20 min-w-0 flex-1`}
                inputMode="numeric"
                aria-label={t.amount}
                placeholder={String(max)}
                value={n}
                onChange={(e) => setN(e.target.value.replace(/[^0-9]/g, "").slice(0, 9))}
              />
              {/* without an amount the button only fills it in: nothing is given by one tap */}
              <button type="button" className={btnMain} disabled={busy} onClick={() => (Number(n) ? onGive(Math.min(max, Number(n))) : setN(String(max)))}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hammer className="h-4 w-4" />}
                {n ? t.give : t.giveAll(max)}
              </button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export default Projects;
