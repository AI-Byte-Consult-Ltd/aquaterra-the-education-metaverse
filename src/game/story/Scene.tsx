/** A scene of chapter 1 at the end of a pier: the count of the lanterns, one of the seven talks, or the second boat. */
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { countLanterns, finishTalk, seeSecondBoat, sendLight, type MyStory, type Story, type StoryResult } from "./api";
import GuestBook from "./GuestBook";
import { storyStrings, type Line, type StoryStrings } from "./strings";
import TalkCard from "./TalkCard";
import type { SceneKind } from "./useStory";

/** What the map shows while a line is spoken. */
export interface Shot { neda: boolean; cat: boolean; flower: boolean; signing: boolean; second: boolean }

export function Book({ me, pier, action, onClose }: { me: MyStory; pier: string; action?: { label: string; onClick: () => void }; onClose: () => void }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  return (
    <GuestBook title={t.bookTitle} closeLabel={t.close} onClose={onClose} action={action}
      entries={[t.bookGuest, { head: t.bookMe(me.book.number), body: t.bookBody(me.book.name, me.book.district ?? pier, me.book.lantern) }]}
      note={t.says(t.names.neda, t.bookNote)} />
  );
}

interface Step extends Line {
  button?: string;
  /** A choice of the resident; the reply comes right after it. */
  answers?: { label: string; reply?: Line }[];
  /** Done on the way out of this step; false stays on it. */
  act?: "count" | "talk" | "sign" | "end";
  /** The word on the paper. */
  paper?: boolean;
  second?: boolean;
}

const countSteps = (t: StoryStrings, homes: number): Step[] => [
  { who: "nics", text: t.count.ask, button: t.count.button },
  { who: null, text: t.count.counted(homes + 1, homes) },
  { who: "neda", text: homes ? t.count.more : t.count.none },
  { who: "nics", text: t.count.again },
  { who: "neda", text: t.count.snores, button: t.count.go },
  { who: null, text: t.count.asleep },
  { who: "neda", text: t.count.boat },
  { who: "nics", text: t.count.unknown },
  { who: "neda", text: t.count.written, button: t.count.book, act: "count" },
];

const talkSteps = (t: StoryStrings, day: number): Step[] => {
  const talk = t.talks[day - 1];
  const before: Step[] = talk.before.map((l) => ({ ...l }));
  const last = before[before.length - 1];
  if (day === 5) before.push({ who: null, text: t.sign, button: t.answerSign, act: "sign" });
  else if (day === 7) before.push({ who: null, text: "", paper: true, answers: talk.answers });
  else last.answers = talk.answers;
  const after: Step[] = talk.after.map((l) => ({ ...l }));
  after[after.length - 1].act = "talk";
  return [...before, ...after];
};

const endSteps = (t: StoryStrings): Step[] => [
  { who: "nics", text: t.tower.far },
  { who: "neda", text: t.end.more },
  { who: "nics", text: t.end.again },
  { who: "neda", text: t.end.sings, second: true },
  { who: null, text: t.end.boat, second: true, act: "end" },
];

export default function Scene({ kind, story, session, pier, homes, take, onShot, onLight, onNext, onClose }: {
  kind: SceneKind; story: Story & { me: MyStory }; session: string;
  /** The district of the pier we stand on, and its lit homes. */
  pier: string; homes: number;
  take: (r: StoryResult) => StoryResult;
  onShot: (s: Shot) => void;
  /** My light goes out to sea. */
  onLight: (sign: boolean) => void;
  onNext: (kind: SceneKind) => void; onClose: () => void;
}) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  // the talk of this scene stays the same while the server already counts it
  const [day] = useState(() => (kind === "talk" ? story.me.open ?? 1 : 0));
  const steps = useMemo(() => (kind === "count" ? countSteps(t, homes) : kind === "talk" ? talkSteps(t, day) : endSteps(t)), [kind, t, homes, day]);
  const [at, setAt] = useState(0);
  const [reply, setReply] = useState<Line | null>(null);
  const [stage, setStage] = useState<"lines" | "book" | "after">("lines");
  const [busy, setBusy] = useState(false);
  /** My light left just now; said in the card, because a message below would cover its buttons. */
  const [sent, setSent] = useState(false);
  const step = steps[at];
  const speaker = reply?.who ?? step.who;

  const talked = story.me.talks;
  useEffect(() => {
    onShot({
      neda: kind !== "talk" || (day >= 4 && day <= 5 && speaker === "neda") || (day === 5 && at > 1),
      cat: talked >= 3 || day >= 3, flower: talked >= 6 || day >= 6, signing: day === 5, second: !!step.second,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, day, at, speaker, talked]);

  const run = async (call: Promise<StoryResult>) => {
    setBusy(true);
    const r = take(await call);
    setBusy(false);
    if (!r.ok) toast.error(t.errors[(r as { error: keyof StoryStrings["errors"] }).error]);
    return r.ok;
  };
  const light = async (sign: boolean) => {
    if (story.me.signalled) {
      onLight(sign);
      return true;
    }
    if (!(await run(sendLight(session)))) return false;
    onLight(sign);
    setSent(true);
    return true;
  };
  const go = async () => {
    setReply(null);
    if (step.act === "sign" && !(await light(true))) return;
    if (step.act === "count") {
      if (await run(countLanterns(session))) setStage("book");
      return;
    }
    if (step.act === "talk") {
      if (await run(finishTalk(session, day))) setStage("after");
      return;
    }
    if (step.act === "end") {
      if (await run(seeSecondBoat(session))) onClose();
      return;
    }
    setAt(at + 1);
  };

  if (stage === "book") return <Book me={story.me} pier={pier} onClose={onClose} action={story.me.open ? { label: t.sitDown, onClick: () => onNext("talk") } : undefined} />;
  if (stage === "after")
    return (
      <TalkCard who={null} onClose={onClose} closeLabel={t.close} answers={[
        ...(story.me.signalled ? [] : [{ label: t.blink, main: true, disabled: busy, onClick: () => void light(day >= 5) }]),
        { label: t.close, onClick: onClose },
      ]}>
        {day < 7 && <p>{t.tomorrow}</p>}
        <p className="mt-1 text-sm text-slate-300">{sent ? t.sent : story.me.signalled ? t.blinkDone : t.blinkText}</p>
      </TalkCard>
    );
  const line = reply ?? step;
  return (
    <TalkCard who={line.who} name={line.who ? t.names[line.who] : undefined} mark={line.who && line.who !== "nics" ? t.mark : undefined}
      day={day ? `${t.day(day)}. ${t.talks[day - 1].title}` : undefined} onClose={onClose} closeLabel={t.close}
      answers={step.answers && !reply
        ? step.answers.map((a) => ({ label: a.label, disabled: busy, onClick: () => (a.reply ? setReply(a.reply) : setAt(at + 1)) }))
        : [{ label: step.button ?? t.next, main: true, disabled: busy, onClick: () => void go() }]}>
      {step.paper && !reply ? (
        <span className="mx-auto flex w-full max-w-[17rem] -rotate-1 flex-col items-center gap-1 rounded-sm bg-[#f3e6c6] px-4 py-4 not-italic text-[#3a2418] shadow-lg">
          {/* Ottoman Turkish kaçan, "when" */}
          <span lang="ota" dir="rtl" className="font-serif text-5xl leading-[1.5]">قاچان</span>
          <span className="font-serif text-lg">«{t.paper}»</span>
        </span>
      ) : line.text}
    </TalkCard>
  );
}
