/** The journal of the floor 109: the open pages, the search of the city, and what was already seen. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import room from "@/assets/story/room.webp";
import { castVote, readPage, type Place, type Story, type StoryResult } from "./api";
import { Portrait } from "./Portrait";
import { Overlay } from "./Stage";
import { storyStrings } from "./strings";

const btn = "flex min-h-11 items-center justify-center gap-1 rounded-lg px-3 text-sm font-semibold disabled:opacity-35";

function Search({ story, onPier, onVisit }: { story: Story; onPier: () => void; onVisit: () => void }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const done = story.whole;
  const row = "flex min-h-11 w-full items-center gap-2 rounded-lg border border-amber-200/25 px-3 py-2 text-start text-sm hover:bg-amber-200/10";
  const mark = (p: Place) => story.today.includes(p) && <span className="flex shrink-0 items-center gap-1 text-xs text-emerald-300"><Check className="h-3.5 w-3.5" />{t.today}</span>;
  return (
    <section className="space-y-3 rounded-2xl border border-amber-200/30 bg-amber-200/[0.06] p-4">
      <p className="text-sm leading-relaxed">{done ? (story.end ? t.whole : t.wholeWait) : story.half ?? t.search}</p>
      <div>
        <p className="mb-1 text-sm font-semibold tabular-nums text-amber-200">{t.count(Math.min(story.found, story.goal), story.goal)}</p>
        <div role="progressbar" aria-label={t.search} aria-valuemin={0} aria-valuemax={story.goal} aria-valuenow={Math.min(story.found, story.goal)} className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-amber-300" style={{ width: `${Math.min(100, (100 * story.found) / Math.max(1, story.goal))}%` }} />
        </div>
      </div>
      {!done && (
        <div className="space-y-1.5">
          <h3 className="text-xs text-slate-300">{t.where}</h3>
          <Link to="/sea" className={row}><span className="min-w-0 flex-1">{t.places.sea}</span>{mark("sea")}</Link>
          <button onClick={onPier} className={row}><span className="min-w-0 flex-1">{t.places.pier}</span>{mark("pier")}</button>
          <button onClick={onVisit} className={row}><span className="min-w-0 flex-1">{t.places.visit}</span>{mark("visit")}</button>
        </div>
      )}
    </section>
  );
}

function Vote({ story, session, take }: { story: Story; session: string; take: (r: StoryResult) => StoryResult }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const [busy, setBusy] = useState(false);
  const v = story.vote!;
  const cast = async (k: "a" | "b") => {
    setBusy(true);
    const r = take(await castVote(session, language, k));
    setBusy(false);
    if (r.ok === false) toast.error(t.errors[r.error]);
  };
  const closed = !!story.myVote || story.over;
  const won = story.votes && story.votes.b > story.votes.a ? "b" : "a";
  const all = story.votes ? story.votes.a + story.votes.b : 0;
  return (
    <section className="space-y-3 rounded-2xl border border-cyan-200/40 bg-cyan-200/[0.06] p-4">
      <div className="flex gap-3">
        {v.line.who && <Portrait who={v.line.who} className="h-20 w-16 shrink-0 rounded-lg" />}
        <p className="self-center leading-relaxed">{v.line.text}</p>
      </div>
      {(["a", "b"] as const).map((k) => (
        <button key={k} onClick={() => void cast(k)} disabled={busy || closed} className={`relative w-full overflow-hidden rounded-xl border p-3 text-start ${(story.over ? won === k : story.myVote === k) ? "border-amber-300" : "border-white/25"} ${closed ? "" : "hover:bg-white/10"}`}>
          {story.votes && <span className="absolute inset-y-0 start-0 bg-amber-300/20" style={{ width: `${(100 * story.votes[k]) / Math.max(1, all)}%` }} />}
          {story.over && won === k && <span className="relative block text-xs font-semibold text-amber-200">{t.decided}</span>}
          <span className="relative block font-semibold">{v[k].title}</span>
          <span className="relative block text-sm text-slate-300">{v[k].text}{story.votes && ` · ${t.votes(story.votes[k])}`}</span>
        </button>
      ))}
      <p className="text-xs text-slate-300">{story.myVote && `${t.voted} `}{v.note}</p>
    </section>
  );
}

export default function Journal({ story, session, take, onClose, onScene, onEnd, onPier, onVisit }: {
  story: Story; session: string; take: (r: StoryResult) => StoryResult;
  onClose: () => void; onScene: (n: number) => void; onEnd: () => void; onPier: () => void; onVisit: () => void;
}) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const count = story.pages.length;
  // the first unread page, else the newest
  const [at, setAt] = useState(() => Math.min(story.read, Math.max(0, count - 1)));
  const page = story.pages[at];
  useEffect(() => {
    if (page && at + 1 > story.read) void readPage(session, language, at + 1).then(take);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, session]);
  return (
    <Overlay label={t.journal}>
      <div className="relative">
        <img src={room} alt="" className="absolute inset-x-0 top-0 h-80 w-full object-cover opacity-45 [mask-image:linear-gradient(#000,transparent)]" />
        <div className="relative mx-auto max-w-xl space-y-4 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          <header className="flex items-center gap-2">
            <h2 className="min-w-0 flex-1 font-serif text-2xl font-semibold text-amber-100">{t.journal}</h2>
            <button onClick={onClose} aria-label={t.close} className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 hover:bg-black/70"><X className="h-5 w-5" /></button>
          </header>

          {story.end && !story.ended && <button onClick={onEnd} className={`${btn} min-h-12 w-full bg-amber-300 text-base text-black hover:bg-amber-200`}>{t.pill.end}</button>}
          {story.vote && <Vote story={story} session={session} take={take} />}

          {page && (
            <article key={at} className="rounded-sm bg-[#efe2c4] px-6 py-7 text-[#26304c] shadow-2xl animate-in fade-in duration-500">
              <h3 className="font-serif text-xl font-bold">{page.title}</h3>
              <p dir="auto" className="mt-3 font-serif text-lg leading-relaxed">{page.text}</p>
              <p dir="auto" className="mt-5 font-serif text-lg font-bold italic">{page.ask}</p>
              <div aria-hidden className="mt-5 h-5 w-32 rounded-full bg-[#26304c]/25 blur-[5px]" />
            </article>
          )}
          {page?.after.map((l, i) => (
            <div key={`${at}-${i}`} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.05] p-3">
              {l.who && <Portrait who={l.who} className="h-20 w-16 shrink-0 rounded-lg" />}
              <div className="min-w-0">
                {l.who && <h4 className="font-serif font-semibold text-amber-200">{t.names[l.who]}</h4>}
                <p dir="auto" className="leading-relaxed">{l.text}</p>
              </div>
            </div>
          ))}
          {count > 0 && (
            <nav className="flex items-center justify-between gap-2">
              <button onClick={() => setAt(at - 1)} disabled={at === 0} className={`${btn} border border-white/25`}><ChevronLeft className="h-4 w-4 rtl:rotate-180" />{t.prev}</button>
              <span className="text-center text-sm tabular-nums text-slate-300">{t.page(at + 1, story.total)}</span>
              <button onClick={() => setAt(at + 1)} disabled={at + 1 >= count} className={`${btn} border border-white/25`}>{t.nextPage}<ChevronRight className="h-4 w-4 rtl:rotate-180" /></button>
            </nav>
          )}
          {count < story.total && <p className="text-center text-sm text-slate-300">{t.tomorrow}</p>}

          <Search story={story} onPier={onPier} onVisit={onVisit} />

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-300">{t.again}</h3>
            <div className="flex flex-wrap gap-2">
              {t.titles.map((x, i) => <button key={x} onClick={() => onScene(i + 1)} className={`${btn} border border-white/25 hover:bg-white/10`}>{x}</button>)}
              {story.ended && <button onClick={onEnd} className={`${btn} border border-white/25 hover:bg-white/10`}>{t.last}</button>}
            </div>
          </section>
        </div>
      </div>
    </Overlay>
  );
}
