/** The story over the map: the scenes one after another, the journal, the pill that calls, and the lift in the tower's card. */
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { seenEnd, seenScene, type Story, type StoryResult } from "./api";
import Journal from "./Journal";
import { SCENES } from "./scenes";
import Stage, { sceneLines } from "./Stage";
import { storyStrings } from "./strings";
import { waitingFor } from "./useStory";

/** A scene (1 to 5), the last scene, or the journal. */
export type Shown = number | "end" | "journal";

/** Where the next step of the story is. After the second scene it goes on in the lift of the tower. */
export function nextStep(story: Story): Shown | "tower" {
  const w = waitingFor(story);
  if (w === "scene") return story.scenes === 2 ? "tower" : story.scenes + 1;
  return w === "end" ? "end" : "journal";
}

export default function StoryLayer({ shown, story, session, take, newcomer, onShow, onTower, onPier, onVisit }: {
  shown: Shown; story: Story; session: string; take: (r: StoryResult) => StoryResult;
  /** Owns no land yet: the scenes run without a stop and end at the first step on the map. */
  newcomer: boolean;
  onShow: (s: Shown | null) => void; onTower: () => void; onPier: () => void; onVisit: () => void;
}) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  // a scene seen for the first time leads on; seen again from the journal it leads back there
  const [again, setAgain] = useState(false);
  const first = shown === 1 && !again && !story.scenes;
  useEffect(() => {
    if (first) void seenScene(session, language, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, session]);
  const tell = async (call: Promise<StoryResult>) => {
    const r = take(await call);
    if (r.ok === false) toast.error(t.errors[r.error]);
    return r.ok;
  };
  const show = (s: Shown | null) => {
    setAgain(false);
    onShow(s);
  };

  if (shown === "journal")
    return (
      <Journal story={story} session={session} take={take} onClose={() => show(null)} onPier={onPier} onVisit={onVisit}
        onScene={(n) => { setAgain(true); onShow(n); }} onEnd={() => { setAgain(story.ended); onShow("end"); }} />
    );

  if (shown === "end") {
    if (!story.end) return null;
    const over = () => void (again ? show("journal") : tell(seenEnd(session, language)).then((ok) => show(ok ? "journal" : null)));
    return <Stage key="end" title={story.end.title} src={story.end.src ?? SCENES[4].src} src2={story.end.src2} look={50} lines={story.end.lines} done={story.end.close} onDone={over} onSkip={over} />;
  }

  const art = SCENES[shown - 1];
  const leave = async (on: boolean) => {
    if (again) return show("journal");
    if (!(await tell(seenScene(session, language, shown)))) return show(null);
    if (!on) return show(null);
    if (shown === 2 && !newcomer) {
      show(null);
      return onTower();
    }
    show(shown < 5 ? shown + 1 : newcomer ? null : "journal");
  };
  return (
    <Stage key={shown} title={t.titles[shown - 1]} src={art.src} look={art.look} lines={sceneLines(shown, t, story.veteran)} glitter={shown === 1} lift={shown === 3}
      done={again ? t.journal : shown === 2 ? t.toTower : shown === 5 ? (newcomer ? t.toFirst : t.openJournal) : t.next} onDone={() => void leave(true)} onSkip={() => void leave(false)} />
  );
}

/** On the map: the story goes on. */
export function StoryPill({ story, onClick }: { story: Story; onClick: () => void }) {
  const { language } = useLanguage();
  const { pill } = storyStrings(language);
  const w = waitingFor(story);
  if (!w) return null;
  const label = w === "scene" ? [pill.start, pill.go, pill.lift, pill.scene, pill.scene][story.scenes] : pill[w];
  return (
    <button onClick={onClick} className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-amber-300/70 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-amber-100 shadow-lg backdrop-blur">
      <BookOpen className="h-4 w-4 shrink-0 text-amber-300" />
      <span className="min-w-0">{label}</span>
    </button>
  );
}

/** In the card of the First Light Tower: the lift with one button too many, later the way to the journal. */
export function TowerLift({ story, onShow }: { story: Story; onShow: (s: Shown) => void }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const open = story.scenes >= 5;
  const next = nextStep(story);
  return (
    <button onClick={() => onShow(open ? "journal" : next === "tower" ? 3 : next)} className="flex w-full items-center gap-3 rounded-xl border border-amber-300/50 bg-amber-300/[0.08] p-3 text-start hover:bg-amber-300/[0.15]">
      <span className="story-warm flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fff3cf] to-[#f2c98a] font-serif text-xl font-bold text-[#a4430f] ring-2 ring-[#a36c38]">109</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-amber-100">{open ? t.tower.journal : t.tower.press}</span>
        <span className="block text-sm text-muted-foreground">{!open ? t.tower.plan : story.whole ? t.whole : t.count(story.found, story.goal)}</span>
      </span>
    </button>
  );
}
