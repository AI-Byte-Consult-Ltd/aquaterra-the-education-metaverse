import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Crown, Users } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { CHAPTERS, codexStrings, type Chapter, type CodexNumbers, type Decision } from "./codex";
import type { Law, StateInfo } from "./api";
import { useStateT } from "./ui";

export const useCodex = () => codexStrings(useLanguage().language);

/** Where a chapter lives. The statute book keeps its old address. */
export const chapterPath = (c: Chapter) => (c === "laws" ? "/state/laws" : `/state/codex/${c}`);

/** Numbers of the constitution, read from the laws in force. */
export function codexNumbers(s: StateInfo | null): CodexNumbers {
  const v = (k: string, d: number) => s?.params.find((p) => p.key === k)?.value ?? d;
  return {
    councilSeats: s?.council.seats ?? 11, councilNeed: s?.council.need ?? 2, assemblySeats: s?.assembly.total ?? 51,
    founding: v("founding_deputies", 11), quorum: v("quorum_pct", 10), assemblyQuorum: v("assembly_quorum_pct", 50),
    signatures: s?.signaturesNeeded ?? 3, signatureDays: v("signature_days", 14), votingDays: v("voting_days", 7),
    nominationDays: v("nomination_days", 3), ballotDays: v("ballot_days", 4),
    mayorAt: v("mayor_residents", 10), seatAt: v("district_seat_residents", 100), guildAt: v("guild_seat_members", 5),
    lotPer: v("lot_residents_per_seat", 20), councilAt: v("council_election_residents", 20),
    deputyDays: v("deputy_term_days", 90), mayorDays: v("mayor_term_days", 90), councilDays: v("council_term_days", 180), directorDays: v("director_term_days", 180), councilOfficeDays: v("council_min_office_days", 30), councilVotes: v("council_min_votes", 3),
    payCouncil: v("salary_council", 50), payDirector: v("salary_directorate", 40), payDeputy: v("salary_assembly", 20), payMayor: v("salary_mayor", 20),
  };
}

/** The great seal: a rising sun over three waves, with a ring of eleven stars, one for each seat of the Council. */
export function Seal({ className = "h-20 w-20" }: { className?: string }) {
  const stars = Array.from({ length: 11 }, (_, i) => {
    const a = (-90 + (360 / 11) * i) * (Math.PI / 180);
    return [50 + 41 * Math.cos(a), 50 + 41 * Math.sin(a)];
  });
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden fill="none">
      <circle cx="50" cy="50" r="48" className="fill-amber-300/10 stroke-amber-300" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="34" className="fill-slate-950/60 stroke-amber-300/60" strokeWidth="1" />
      {stars.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.9" className="fill-amber-300" />)}
      <path d="M36 52a14 14 0 0 1 28 0Z" className="fill-amber-300" />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (-160 + i * 35) * (Math.PI / 180);
        return <line key={i} x1={50 + 17.5 * Math.cos(a)} y1={52 + 17.5 * Math.sin(a)} x2={50 + 23 * Math.cos(a)} y2={52 + 23 * Math.sin(a)} className="stroke-amber-300" strokeWidth="2" strokeLinecap="round" />;
      })}
      {[57, 64, 71].map((y, i) => {
        const w = 24 - i * 5;
        return <path key={y} d={`M${50 - w} ${y}q${w / 4} -5 ${w / 2} 0t${w / 2} 0t${w / 2} 0t${w / 2} 0`} className="stroke-cyan-300" strokeWidth="2.4" strokeLinecap="round" />;
      })}
    </svg>
  );
}

export function NextChapter({ at }: { at: Chapter }) {
  const c = useCodex();
  const next = CHAPTERS[CHAPTERS.indexOf(at) + 1] ?? CHAPTERS[0];
  return (
    <Link to={chapterPath(next)} className="mt-10 flex items-center justify-between gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/5 p-4 hover:border-amber-300/70">
      <span className="min-w-0">
        <span className="block text-xs text-muted-foreground">{c.next}</span>
        <span className="block font-display text-lg font-bold">{c.chapters[next].title}</span>
      </span>
      <ChevronDown className="h-5 w-5 shrink-0 -rotate-90 text-amber-300 rtl:rotate-90" />
    </Link>
  );
}

/** Percent, days or a bare number, by the way a key ends. */
const unit = (key: string | null | undefined, v: number) => (key?.endsWith("_pct") ? `${v}%` : key?.endsWith("_bp") ? `${v / 100}%` : v.toLocaleString("en"));

function LawCard({ law }: { law: Law }) {
  const c = useCodex();
  const { t, date } = useStateT();
  const [open, setOpen] = useState(false);
  const founder = law.source === "founder";
  const known = law.code ? c.decisions[law.code as Decision] : undefined;
  const body = known?.text ?? law.body;
  const long = body.length > 150;
  return (
    <li className={`relative overflow-hidden rounded-2xl border bg-card p-4 ${founder ? "border-amber-300/35" : "border-cyan-300/30"} ${law.inForce ? "" : "opacity-60"}`}>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${founder ? "text-amber-300" : "text-cyan-300"}`}>
          {founder ? <Crown className="h-3.5 w-3.5" /> : <Users className="h-3.5 w-3.5" />}
          {founder ? c.byFounder : c.byVote}
        </span>
        <time className="shrink-0 text-muted-foreground">{date(law.enactedAt)}</time>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold leading-snug">{known?.title ?? law.title}</h3>
          {body && <p className={`mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground ${long && !open ? "line-clamp-3" : ""}`}>{body}</p>}
        </div>
        {law.value != null && (
          <div className="shrink-0 text-end">
            <div className={`font-display text-2xl font-bold tabular-nums ${founder ? "text-amber-200" : "text-cyan-200"}`}>{unit(law.key, law.value)}</div>
            {law.inForce && <div className="text-xs text-muted-foreground">{c.now}</div>}
          </div>
        )}
      </div>
      {(long || law.proposal != null || !law.inForce) && (
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
          {long && !open && <button type="button" onClick={() => setOpen(true)} className="font-semibold text-primary">{c.readMore}</button>}
          {law.proposal != null && <Link to={`/state/p/${law.proposal}`} className="font-semibold text-primary">{c.seeVote}</Link>}
          {!law.inForce && <span className="text-muted-foreground">{c.replaced}{law.endedAt ? ` · ${date(law.endedAt)}` : ""}</span>}
          {!founder && law.kind !== "founder" && <span className="text-xs text-muted-foreground">{t.kinds[law.kind]}</span>}
        </div>
      )}
    </li>
  );
}

const FILTERS = ["all", "vote", "founder", "ended"] as const;

/** The statute book: a card for every law, who made it, and the number it sets. */
export function StatuteBook({ laws }: { laws: Law[] }) {
  const c = useCodex();
  const [f, setF] = useState<(typeof FILTERS)[number]>("all");
  const groups = useMemo(() => ({
    all: laws.filter((l) => l.inForce),
    vote: laws.filter((l) => l.inForce && l.source !== "founder"),
    founder: laws.filter((l) => l.inForce && l.source === "founder"),
    ended: laws.filter((l) => !l.inForce),
  }), [laws]);
  return (
    <section>
      <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl bg-muted/50 p-1" role="tablist">
        {FILTERS.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={f === k} onClick={() => setF(k)}
            className={`min-w-0 rounded-lg px-1 py-2 text-xs font-semibold leading-tight sm:text-sm ${f === k ? "bg-amber-300 text-slate-950" : "text-muted-foreground"}`}>
            <span className="block truncate">{c.filters[k]}</span>
            <span className="block font-display text-base font-bold tabular-nums">{groups[k].length}</span>
          </button>
        ))}
      </div>
      {groups[f].length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-6 text-center">
          <p className="mb-3 text-sm text-muted-foreground">{c.emptyLaws}</p>
          <Link to="/state/new" className="font-semibold text-primary">{c.propose}</Link>
        </div>
      ) : <ul className="space-y-3">{groups[f].map((l) => <LawCard key={l.id} law={l} />)}</ul>}
    </section>
  );
}
