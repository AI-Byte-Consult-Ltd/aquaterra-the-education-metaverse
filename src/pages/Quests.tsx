import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Coins, Compass, Loader2, MapPin, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { Stat, btnMain, btnSoft } from "@/game/bank/ui";
import { Fold } from "@/game/art/Fold";
import { QuestArt, QuestsBanner } from "@/game/quests/QuestArt";
import { questsLook } from "@/game/quests/look";
import { answerQuest, claimQuest, fetchQuestJournal, fetchQuests, type Quest, type QuestDay, type QuestsError, type QuestsView } from "@/game/quests/api";
import { questsStrings } from "@/game/quests/strings";

const goTo = (q: Quest) =>
  q.id === "play" ? `/world?plot=${q.plotId}` : q.id === "civic" || q.id === "ask" ? "/state" : "/world";

/** /quests: today's quests written by NICS AI, rewards from its fund, and its journal. */
const Quests = () => {
  const { language } = useLanguage();
  const t = questsStrings(language);
  const look = questsLook(language);
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [view, setView] = useState<QuestsView | null>(null);
  const [days, setDays] = useState<QuestDay[]>([]);
  const [error, setError] = useState<QuestsError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [biomes, setBiomes] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    const r = await fetchQuests(session);
    if (r.ok) {
      setView(r.data);
      setError(null);
    } else if (r.error === "session") signOut();
    else setError(r.error);
    const j = await fetchQuestJournal();
    if (j.ok) setDays(j.data.days);
  }, [session, signOut]);
  useEffect(() => {
    void load();
  }, [load]);

  // The land of the district decides the picture; without the list a green one is shown.
  useEffect(() => {
    void fetch(`${import.meta.env.BASE_URL}world/districts.json`)
      .then((r) => r.json())
      .then((l: { id: number; biome: string }[]) => setBiomes(Object.fromEntries(l.map((d) => [d.id, d.biome]))))
      .catch(() => undefined);
  }, []);

  const claim = async (q: Quest) => {
    if (!session) return;
    setBusy(q.id);
    const r = await claimQuest(session, q.id);
    setBusy(null);
    if (!r.ok) {
      if (r.error === "session") signOut();
      else toast.error(t.errors[r.error]);
      return;
    }
    setView(r.data);
    if (r.data.fundEmpty || !r.data.reward) toast(t.fundEmpty);
    else toast.success(t.paid(r.data.reward, r.data.tax ?? 0));
    void refresh();
  };

  const answer = async (i: number) => {
    if (!session) return;
    setBusy("ask");
    const r = await answerQuest(session, i);
    setBusy(null);
    if (!r.ok) {
      if (r.error === "session") signOut();
      else toast.error(t.errors[r.error]);
      return;
    }
    setView(r.data);
    if (r.data.correct) toast.success(t.rightAnswer);
    else toast(t.wrongAnswer);
  };

  const card = (q: Quest) => {
    const { title } = t.quest(q);
    return (
      <li key={q.id} className={`flex flex-col overflow-hidden rounded-2xl border bg-card/60 ${q.done ? "border-emerald-400/60" : "border-border"}`}>
        <div className="relative aspect-[2/1] [&>svg]:h-full [&>svg]:w-full">
          <QuestArt quest={q} biome={q.id === "visit" ? biomes[q.district] : undefined} />
          <span className={`absolute right-2 top-2 flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold shadow ${q.reward > 0 ? "bg-amber-400 text-amber-950" : "bg-black/60 text-slate-200"}`}>
            {q.reward > 0 && <Coins className="h-4 w-4" />}{t.reward(q.reward)}
          </span>
          {q.done && (
            <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-sm font-bold text-white shadow">
              <CheckCircle2 className="h-4 w-4" />{t.done}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <p className="font-display text-lg font-bold leading-tight">{title}</p>
          <p className="text-sm text-muted-foreground">{look.todo[q.id]}</p>
          {q.id === "play" && <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" />{q.address}, {q.districtName}</p>}
          {q.id === "ask" && session && (
            <div className="grid grid-cols-2 gap-2">
              {q.options.map((o, i) => {
                const tried = q.answered !== undefined;
                const tone = !tried ? "" : i === q.answer ? "border-emerald-400 text-emerald-300" : i === q.answered ? "border-red-400 text-red-300" : "opacity-60";
                return (
                  <button key={o} type="button" disabled={tried || busy === "ask"} onClick={() => void answer(i)} className={`${btnSoft} justify-center text-base font-bold ${tone}`}>
                    {o}
                  </button>
                );
              })}
            </div>
          )}
          {session && (
            <div className="mt-auto pt-1">
              {q.claimed ? (
                <span className="text-sm font-semibold text-emerald-300">{t.claimed}</span>
              ) : q.done ? (
                <button type="button" className={`${btnMain} w-full justify-center`} disabled={busy === q.id} onClick={() => void claim(q)}>
                  {busy === q.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coins className="h-4 w-4" />}
                  {t.claim}
                </button>
              ) : q.id !== "ask" ? (
                <Link to={goTo(q)} className={`${btnMain} w-full justify-center`}><Compass className="h-4 w-4" />{t.go}</Link>
              ) : q.answered === undefined ? (
                <Link to={goTo(q)} className="inline-flex items-center gap-1 text-sm text-primary underline"><Search className="h-4 w-4" />{look.answer}</Link>
              ) : null}
            </div>
          )}
        </div>
      </li>
    );
  };
  const done = view?.quests.filter((q) => q.done).length ?? 0;

  return (
    <Shell title={t.title} icon={Sparkles} back={{ to: "/world", label: t.backToWorld }}>
      <section className="relative mb-5 min-h-[190px] overflow-hidden rounded-2xl border border-violet-400/30">
        <QuestsBanner className="absolute inset-0 h-full w-full" />
        <div className="relative flex min-h-[190px] flex-col justify-between gap-4 bg-gradient-to-r from-slate-950/85 via-slate-950/50 to-transparent p-5">
          <p className="max-w-[15rem] text-base font-semibold leading-snug text-violet-50 sm:max-w-sm sm:text-lg">{look.lead}</p>
          {view && (
            <div className="flex flex-wrap gap-2 text-xs text-violet-50">
              <span className="rounded-full bg-black/50 px-3 py-1">⏳ {t.resets(view.resetsAt)}</span>
              <span className="rounded-full bg-black/50 px-3 py-1">🪙 {t.potLeft}: {t.tide(view.potLeft)}</span>
              {session && (
                <span className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1">
                  {view.quests.map((q) => <i key={q.id} className={`h-2.5 w-2.5 rounded-full ${q.done ? "bg-emerald-400" : "bg-white/30"}`} />)}{done}/{view.quests.length}
                </span>
              )}
            </div>
          )}
          {!session && <Link to="/login" className="self-start rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950">{t.signIn}</Link>}
        </div>
      </section>
      {error && <p className="mb-4 text-sm text-destructive">{t.errors[error]}</p>}
      {!view && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {view && (
        <div className="space-y-4">
          <ul className="grid gap-4 sm:grid-cols-2">{view.quests.map(card)}</ul>
          <Fold title={look.how}>
            <p>{t.intro}</p>
            <p>{t.tax(view.taxPct)}</p>
          </Fold>
          <Fold title={t.why}>
            <p>{view.note}</p>
          </Fold>
          <Fold title={t.fund}>
            <p>{t.fundNote}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat label={t.fund} v={view.fund} />
              <Stat label={t.potLeft} v={view.potLeft} />
              <div className="rounded-xl border border-border bg-card/60 p-3">
                <div className="text-xs text-muted-foreground">{t.people}</div>
                <div className="font-display text-lg font-bold text-cyan-100">{view.claimedToday.toLocaleString("en")}</div>
              </div>
            </div>
          </Fold>
          {days.length > 1 && (
            <Fold title={t.journal}>
              <ul className="space-y-2">
                {days.slice(1).map((d) => (
                  <li key={d.day}>
                    <span className="font-semibold text-foreground">{d.day}</span>: {t.journalLine(d.pot, d.paid, d.people)}. {d.note}
                  </li>
                ))}
              </ul>
            </Fold>
          )}
        </div>
      )}
    </Shell>
  );
};

export default Quests;
