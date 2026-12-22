import { Link, Navigate, useParams } from "react-router-dom";
import { Building2, Crown, Dices, Gavel, HandCoins, Landmark, Lock, MapPin, PenLine, ScrollText, Shield, Sprout, Vote, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Arms } from "@/game/nobility/Arms";
import { titleStrings } from "@/game/nobility/strings";
import { useAccount } from "@/game/account/AccountContext";
import { fetchDistricts, fetchLaws, fetchProposals, fetchState } from "@/game/state/api";
import { CHAPTERS, type Chapter, type CodexNumbers, type GrowthStep, type Office } from "@/game/state/codex";
import { NextChapter, Seal, chapterPath, codexNumbers, useCodex } from "@/game/state/codex-ui";
import { ErrorLine, Loading, Shell, useLoad, useStateT } from "@/game/state/ui";
import { fetchOverview, type Overview } from "@/game/bank/api";
import { useBankLoad, useBankT } from "@/game/bank/ui";

const ICONS: Record<Chapter, LucideIcon> = { constitution: ScrollText, power: Crown, making: PenLine, laws: Gavel, budget: HandCoins, growth: Sprout };
const nf = (v: number) => v.toLocaleString("en");
const cta = "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90";

/** /state/codex: the cover of the Codex. */
export const CodexPage = () => {
  const c = useCodex();
  const titles = titleStrings(useLanguage().language);
  const { t } = useStateT();
  const state = useLoad(fetchState, []);
  const laws = useLoad(fetchLaws, []);
  const s = state.data;
  const facts: [string, string][] = [
    [c.facts.players, s ? nf(s.citizens) : "–"],
    [c.facts.citizens, s ? nf(s.residents) : "–"],
    [c.facts.districts, s ? nf(s.districts) : "–"],
    [c.facts.laws, laws.data ? nf(laws.data.laws.filter((l) => l.inForce).length) : "–"],
    [c.facts.treasury, s ? nf(s.treasury) : "–"],
    [c.facts.reserve, s?.reserve !== undefined ? nf(s.reserve) : "–"],
  ];
  return (
    <Shell title={c.title} back={{ to: "/state", label: t.backToState }}>
      <section className="mb-5 rounded-3xl border border-amber-300/30 bg-gradient-to-b from-slate-900 to-[#0b1a33] p-6 text-center">
        <Seal className="mx-auto h-28 w-28" />
        <p className="mt-4 font-display text-xl font-bold text-amber-200">{c.motto}</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{c.subtitle}</p>
        <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-display text-2xl font-bold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <nav className="grid gap-3 sm:grid-cols-2">
        {CHAPTERS.map((k) => {
          const Icon = ICONS[k];
          return (
            <Link key={k} to={chapterPath(k)} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 hover:border-amber-300/60">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-300/10 text-amber-300"><Icon className="h-6 w-6" /></span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-bold leading-tight">{c.chapters[k].title}</span>
                <span className="block text-sm text-muted-foreground">{c.chapters[k].about}</span>
              </span>
            </Link>
          );
        })}
        <Link to="/titles" className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 hover:border-amber-300/60">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-300/10"><Arms arms={{ field: "waves", a: "blue", b: "sea", charge: "sun", c: "gold" }} rank="count" className="h-10" /></span>
          <span className="min-w-0">
            <span className="block font-display text-lg font-bold leading-tight">{titles.title}</span>
            <span className="block text-sm text-muted-foreground">{titles.about}</span>
          </span>
        </Link>
      </nav>
    </Shell>
  );
};

/** /state/codex/:chapter */
export const CodexChapter = () => {
  const { chapter } = useParams();
  const c = useCodex();
  const ch = CHAPTERS.find((k) => k === chapter);
  if (!ch) return <Navigate to="/state/codex" replace />;
  if (ch === "laws") return <Navigate to="/state/laws" replace />;
  const View = VIEWS[ch];
  return (
    <Shell title={c.chapters[ch].title} icon={ICONS[ch]} back={{ to: "/state/codex", label: c.title }}>
      <View key={ch} />
      <NextChapter at={ch} />
    </Shell>
  );
};

function Constitution() {
  const c = useCodex();
  const { date } = useStateT();
  const state = useLoad(fetchState, []);
  const laws = useLoad(fetchLaws, []);
  const changes = (laws.data?.laws ?? []).filter((l) => l.kind === "charter" && l.inForce);
  return (
    <>
      <div className="mb-8 text-center">
        <Seal className="mx-auto h-20 w-20" />
        <p className="mx-auto mt-4 max-w-md font-serif text-lg italic leading-relaxed text-amber-100/90">{c.preamble}</p>
      </div>
      <ol className="space-y-7">
        {c.articles(codexNumbers(state.data)).map((a, i) => (
          <li key={i} className="border-t border-amber-300/20 pt-5">
            <div className="mb-1 flex items-center justify-between gap-3 text-sm text-amber-300">
              <span>{c.article(i + 1)}</span>
              {i === 0 && <span className="inline-flex items-center gap-1 text-xs"><Lock className="h-3 w-3" />{c.entrenched}</span>}
            </div>
            <h2 className="mb-2 font-display text-xl font-bold">{a.title}</h2>
            {a.text.map((p) => <p key={p} className="mb-2 max-w-prose text-[15px] leading-relaxed text-slate-300">{p}</p>)}
          </li>
        ))}
      </ol>
      <h2 className="mb-2 mt-8 font-display text-lg font-bold">{c.amendments}</h2>
      {changes.length === 0 ? <p className="text-sm text-muted-foreground">{c.noAmendments}</p> : (
        <ul className="space-y-2">
          {changes.map((l) => <li key={l.id}><Link to={`/state/p/${l.proposal}`} className="font-semibold hover:text-primary">{l.title}</Link> <span className="text-xs text-muted-foreground">{date(l.enactedAt)}</span></li>)}
        </ul>
      )}
      <Link to="/state/charter" className="mt-5 inline-block font-semibold text-primary">{c.rightsLink}</Link>
    </>
  );
}

const OFFICES: { key: Office; icon: LucideIcon; days: keyof CodexNumbers; pay: keyof CodexNumbers; to: string }[] = [
  { key: "mayor", icon: Building2, days: "mayorDays", pay: "payMayor", to: "/state/districts" },
  { key: "council", icon: Crown, days: "councilDays", pay: "payCouncil", to: "/state/council" },
  { key: "deputy", icon: MapPin, days: "deputyDays", pay: "payDeputy", to: "/state/districts" },
  { key: "guild", icon: Shield, days: "deputyDays", pay: "payDeputy", to: "/guilds" },
  { key: "lot", icon: Dices, days: "deputyDays", pay: "payDeputy", to: "/state/assembly" },
  { key: "director", icon: Landmark, days: "directorDays", pay: "payDirector", to: "/state/new" },
];

function Power() {
  const c = useCodex();
  const { when } = useStateT();
  const { session } = useAccount();
  const state = useLoad(fetchState, []);
  const open = useLoad(() => fetchProposals(session, "elections"), [session]);
  const n = codexNumbers(state.data);
  const now = (open.data?.proposals ?? []).filter((p) => p.status === "voting");
  return (
    <>
      <section className="mb-8">
        <h2 className="mb-3 font-display text-lg font-bold">{c.electionsNow}</h2>
        {!open.data && !open.error && <Loading />}
        {open.error && <ErrorLine error={open.error} retry={open.reload} />}
        {open.data && now.length === 0 && <p className="text-sm text-muted-foreground">{c.noElections}</p>}
        <ul className="space-y-3">
          {now.map((p) => (
            <li key={p.id} className="rounded-2xl border border-emerald-300/40 bg-emerald-300/5 p-4">
              <h3 className="font-display text-lg font-bold leading-snug">{p.title.replace(/^Election: /, "")}</h3>
              <p className="mb-3 text-sm text-muted-foreground">{p.stageBody === "nomination" ? c.standUntil(when(p.stageEnds)) : c.voteUntil(when(p.stageEnds))} · {c.candidates(p.candidates ?? 0)}</p>
              <Link to={`/state/p/${p.id}`} className={`${cta} w-full sm:w-auto`}><Vote className="h-4 w-4" />{p.stageBody === "nomination" ? c.stand : c.vote}</Link>
            </li>
          ))}
        </ul>
      </section>
      <ul className="grid gap-3 sm:grid-cols-2">
        {OFFICES.map(({ key, icon: Icon, days, pay, to }) => (
          <li key={key}>
            <Link to={to} className="block h-full rounded-2xl border border-border bg-card p-4 hover:border-amber-300/60">
              <h3 className="mb-2 flex items-center gap-2.5 font-display text-lg font-bold"><Icon className="h-5 w-5 text-amber-300" />{c.offices[key].title}</h3>
              <p className="text-sm leading-relaxed">{c.offices[key].how(n)}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.offices[key].does}</p>
              <p className="mt-3 flex gap-4 text-sm font-semibold text-amber-200"><span>{c.term(n[days])}</span><span>{c.salary(n[pay])}</span></p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Making() {
  const c = useCodex();
  const state = useLoad(fetchState, []);
  const steps = c.steps(codexNumbers(state.data));
  return (
    <>
      <ol>
        {steps.map((x, i) => (
          <li key={i} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold ${i === steps.length - 1 ? "bg-emerald-300 text-slate-950" : "bg-amber-300/15 text-amber-200"}`}>{i + 1}</span>
              {i < steps.length - 1 && <span className="w-px flex-1 bg-amber-300/30" />}
            </div>
            <div className="pb-7">
              <h2 className="pt-1.5 font-display text-lg font-bold">{x.title}</h2>
              <p className="max-w-prose text-[15px] leading-relaxed text-slate-300">{x.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mb-5 max-w-prose text-sm text-muted-foreground">{c.stepsNote}</p>
      <Link to="/state/new" className={`${cta} w-full sm:w-auto`}><PenLine className="h-4 w-4" />{c.propose}</Link>
    </>
  );
}

function Flows({ rows, title, tone }: { rows: [string, number][]; title: string; tone: string }) {
  const total = rows.reduce((s, r) => s + r[1], 0);
  const most = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section>
      <h2 className="mb-3 flex items-baseline justify-between gap-3 font-display text-lg font-bold"><span>{title}</span><span className="tabular-nums">{nf(total)}</span></h2>
      <ul className="space-y-3">
        {rows.map(([k, v]) => (
          <li key={k} className="text-sm">
            <div className="mb-1 flex justify-between gap-3"><span className="text-muted-foreground">{k}</span><span className="font-semibold tabular-nums">{nf(v)}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${tone}`} style={{ width: `${(100 * v) / most}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Budget() {
  const c = useCodex();
  const { t } = useStateT();
  const tb = useBankT().t;
  const ov = useBankLoad<Overview>(() => fetchOverview(), []);
  const f = ov.data?.income30;
  if (ov.error) return <p className="text-sm text-destructive">{tb.errors[ov.error]}</p>;
  if (!ov.data || !f) return <Loading />;
  const rows = (keys: (keyof typeof f)[]) => keys.map((k) => [tb.flows[k], f[k]] as [string, number]).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <div className="mb-8 rounded-3xl border border-cyan-300/30 bg-cyan-300/5 p-6 text-center">
        <div className="text-sm text-muted-foreground">{t.treasury}</div>
        <div className="font-display text-4xl font-bold tabular-nums text-cyan-100">{nf(ov.data.treasury)}</div>
        <div className="text-sm font-semibold text-cyan-300">TIDE</div>
      </div>
      <div className="grid gap-8 sm:grid-cols-2">
        <Flows title={c.income30} rows={rows(["incomeTax", "landTax", "duty", "fines", "otherTax"])} tone="bg-cyan-300" />
        <Flows title={c.spent30} rows={rows(["salaries", "bonuses"])} tone="bg-amber-300" />
      </div>
      <p className="mt-8 max-w-prose text-sm text-muted-foreground">{c.budgetNote}</p>
      <div className="mt-3 flex flex-wrap gap-5 text-sm font-semibold text-primary"><Link to="/state/laws#budget">{t.budgetLines}</Link><Link to="/state/journal">{c.allPayments}</Link></div>
    </>
  );
}

const STEPS: { key: GrowthStep; to: string }[] = [
  { key: "live", to: "/state/districts" }, { key: "work", to: "/farm" }, { key: "build", to: "/map" }, { key: "together", to: "/projects" },
];

function Growth() {
  const c = useCodex();
  const { t } = useStateT();
  const d = useLoad(fetchDistricts, []);
  const top = (d.data?.districts ?? []).filter((x) => !x.governedBy).map((x) => ({ ...x, n: x.totalResidents ?? x.residents })).sort((a, b) => b.n - a.n).filter((x) => x.n > 0).slice(0, 6);
  return (
    <>
      <ul className="mb-8 grid gap-3 sm:grid-cols-2">
        {STEPS.map(({ key, to }) => (
          <li key={key}>
            <Link to={to} className="block h-full rounded-2xl border border-border bg-card p-4 hover:border-emerald-300/60">
              <h2 className="font-display text-lg font-bold">{c.growthSteps[key].title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{c.growthSteps[key].text}</p>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mb-3 font-display text-lg font-bold">{c.closest}</h2>
      {d.error && <ErrorLine error={d.error} retry={d.reload} />}
      {!d.data && !d.error && <Loading />}
      <ul className="space-y-4">
        {d.data && top.map((x) => {
          const goal = x.n < d.data!.mayorAt ? d.data!.mayorAt : d.data!.seatAt;
          const left = goal - x.n;
          return (
            <li key={x.id}>
              <div className="mb-1 flex items-baseline justify-between gap-3"><span className="font-semibold">{x.adminName ?? x.name}</span><span className="text-sm tabular-nums text-muted-foreground">{t.residents(x.n)}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-emerald-300" style={{ width: `${Math.min(100, (100 * x.n) / goal)}%` }} /></div>
              <p className="mt-1 text-xs text-muted-foreground">{left <= 0 ? c.hasAll : goal === d.data!.mayorAt ? c.toMayor(left) : c.toSeat(left)}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const VIEWS: Record<Exclude<Chapter, "laws">, () => JSX.Element> = { constitution: Constitution, power: Power, making: Making, budget: Budget, growth: Growth };
