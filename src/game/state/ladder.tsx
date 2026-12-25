import { Link } from "react-router-dom";
import { Check, Crown, Landmark, UserRound, Vote } from "lucide-react";
import { useAccount } from "@/game/account/AccountContext";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Language } from "@/i18n/translations";
import { fetchLadder, type Ladder } from "./api";
import { useLoad } from "./ui";

const en = {
  electionsTitle: "Elections",
  electionsLine: "Choose people: Mayors, deputies and Councillors. Stand as a candidate or vote for one.",
  votesTitle: "Votes on laws",
  votesLine: "Decide things: laws, taxes, budgets and districts. Vote yes, no or abstain.",
  ladderTitle: "The road to the Council",
  ladderIntro: "Like a senate, the Council of First Light is the last step. Nobody enters it straight away.",
  steps: (l: Ladder) => [
    { t: "Resident", d: "Choose a citizen name and a home district. You can vote in every election and on every law." },
    { t: "Mayor, deputy or Director", d: `A district elects its Mayor at ${l.mayorAt} residents and its deputy at ${l.seatAt}. A guild gets a deputy at ${l.guildAt} members. The Assembly and the Council appoint Directors.` },
    { t: "Council of First Light", d: `After ${l.councilDays} days in one of those offices you may stand. Only an office won with at least ${l.councilVotes} votes of long-standing citizens counts, not one taken unopposed. A Council seat needs at least ${l.councilVotes} votes too.` },
  ],
  youDays: (d: number, need: number) => `You have served ${d} of ${need} days in office.`,
  youReady: "You may stand for the Council.",
  youService: "This is a service account of the game: it takes no part in elections.",
  youNoHome: "Choose your home district first.",
  readyCount: (n: number) => (n === 0 ? "Nobody may stand for the Council yet, so no Council election is open." : n === 1 ? "1 citizen may stand for the Council now." : `${n} citizens may stand for the Council now.`),
  open: (n: number) => (n === 0 ? "Nothing open" : `${n} open`),
};
export type LadderStrings = typeof en;
const registry: Partial<Record<Language, LadderStrings>> = { en };
export const useLadderT = () => registry[useLanguage().language] ?? en;

/** Two big doors on the Commonwealth page, so elections and votes on laws are never confused. */
export function ElectionsAndVotes({ elections, votes }: { elections: number; votes: number }) {
  const t = useLadderT();
  const door = (to: string, Icon: typeof Vote, title: string, line: string, n: number, tone: string) => (
    <Link to={to} className={`flex items-start gap-3 rounded-2xl border-2 p-4 transition hover:brightness-125 ${tone}`}>
      <Icon className="mt-0.5 h-8 w-8 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-display text-xl font-bold">{title}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${n ? "bg-emerald-400/25 text-emerald-100" : "bg-muted/60 text-muted-foreground"}`}>{t.open(n)}</span>
        </span>
        <span className="block text-sm opacity-80">{line}</span>
      </span>
    </Link>
  );
  return (
    <section className="mb-6 grid gap-3 sm:grid-cols-2">
      {door("/state/elections", UserRound, t.electionsTitle, t.electionsLine, elections, "border-fuchsia-400/60 bg-fuchsia-500/10 text-fuchsia-100")}
      {door("/state/votes", Vote, t.votesTitle, t.votesLine, votes, "border-emerald-400/60 bg-emerald-500/10 text-emerald-100")}
    </section>
  );
}

/** The steps from resident to Councillor, with the citizen's own progress. */
export function LadderCard() {
  const t = useLadderT();
  const { session } = useAccount();
  const l = useLoad(() => fetchLadder(session), [session]);
  if (!l.data) return null;
  const d = l.data;
  const icons = [UserRound, Landmark, Crown];
  const me = d.me;
  const step = !me ? -1 : me.ready ? 2 : me.days > 0 ? 1 : 0;
  return (
    <section className="mb-6 rounded-2xl border border-amber-400/50 bg-gradient-to-br from-slate-900 to-[#1a1430] p-4">
      <h2 className="font-display text-lg font-bold text-amber-200">{t.ladderTitle}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{t.ladderIntro}</p>
      <ol className="space-y-2">
        {t.steps(d).map((s, i) => {
          const Icon = icons[i];
          return (
            <li key={i} className={`flex gap-3 rounded-xl border p-3 ${i <= step ? "border-amber-300/70 bg-amber-300/10" : "border-border bg-card/30"}`}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-300/20 text-amber-200">{i < step ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}</span>
              <span><span className="block font-semibold">{i + 1}. {s.t}</span><span className="block text-sm text-muted-foreground">{s.d}</span></span>
            </li>
          );
        })}
      </ol>
      {me && (
        <p className="mt-3 text-sm font-semibold text-amber-100">
          {me.service ? t.youService : !me.resident ? t.youNoHome : me.ready ? t.youReady : t.youDays(me.days, d.councilDays)}
        </p>
      )}
      <p className="mt-1 text-xs text-muted-foreground">{t.readyCount(d.ready)}</p>
    </section>
  );
}
