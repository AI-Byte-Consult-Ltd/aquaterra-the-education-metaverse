/** The chapter in the cards of the map: on the Lantern Pier and in the First Light Tower. */
import { useState } from "react";
import { BookOpen, Lamp, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { sendLight, showMyName, type Story, type StoryResult } from "./api";
import { storyStrings } from "./strings";
import { waitingScene, type SceneKind } from "./useStory";

/** The lights the city has sent, out of those the lighthouse needs. */
export function LightCount({ story }: { story: Story }) {
  const { language } = useLanguage();
  const t = storyStrings(language).tower;
  const { signals, goal, litAt } = story.tower;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold text-amber-200">{litAt ? t.lit : t.title}</span>
        {!litAt && <span className="shrink-0 tabular-nums text-amber-100">{t.count(signals, goal)}</span>}
      </div>
      {!litAt && (
        <div role="progressbar" aria-label={t.title} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(signals, goal)} className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-amber-300" style={{ width: `${Math.min(100, (signals / Math.max(1, goal)) * 100)}%` }} />
        </div>
      )}
    </div>
  );
}

/** One light a day; the same button on the pier, on the bench and beside a neighbour. */
export function useLight({ story, session, take, onLight, onSignIn }: { story: Story | null; session: string | null; take: (r: StoryResult) => StoryResult; onLight: (sign: boolean) => void; onSignIn: () => void }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const [busy, setBusy] = useState(false);
  const send = async (plotId?: number) => {
    if (!session) return onSignIn();
    if (busy) return;
    setBusy(true);
    const r = take(await sendLight(session, plotId));
    setBusy(false);
    if (r.ok) {
      onLight((story?.me?.talks ?? 0) >= 5);
      toast.success(t.sent);
    } else toast.error(t.errors[(r as { error: keyof typeof t.errors }).error]);
  };
  return { send, busy, done: !!story?.me?.signalled };
}
export type Light = ReturnType<typeof useLight>;

export function PierStory({ story, light, onScene, onBook, onSignIn }: { story: Story; light: Light; onScene: (k: SceneKind) => void; onBook: () => void; onSignIn: () => void }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const me = story.me;
  const next = me ? waitingScene(story) : "count";
  const label = next === "count" ? t.pillCount : next === "talk" ? `${t.day(me!.open!)}. ${t.talks[me!.open! - 1].title}` : t.pillEnd;
  return (
    <div className="space-y-2.5 rounded-lg border border-amber-300/40 bg-amber-300/[0.06] p-3">
      {next ? (
        <button onClick={() => (me ? onScene(next) : onSignIn())} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-300 px-3 text-sm font-semibold text-black hover:bg-amber-200">
          <MessageCircle className="h-4 w-4 shrink-0" />
          {label}
        </button>
      ) : me!.talks < 7 && <p className="text-sm text-amber-100">{t.tomorrow}</p>}
      <LightCount story={story} />
      <p className="text-xs text-muted-foreground">{light.done ? t.blinkDone : t.blinkText}</p>
      <div className="flex gap-2">
        <button onClick={() => void light.send()} disabled={light.busy || light.done} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-amber-300/60 px-3 text-sm font-semibold text-amber-100 hover:bg-amber-300/10 disabled:opacity-50">
          <Lamp className="h-4 w-4 shrink-0" />
          {t.blink}
        </button>
        {me?.started && (
          <button onClick={onBook} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-amber-300/60 px-3 text-sm font-semibold text-amber-100 hover:bg-amber-300/10">
            <BookOpen className="h-4 w-4 shrink-0" />
            {t.bookTitle}
          </button>
        )}
      </div>
    </div>
  );
}

/** On the map: someone waits at the end of my pier. */
export function StoryPill({ kind, onClick }: { kind: SceneKind; onClick: () => void }) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  return (
    <button onClick={onClick} className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-amber-300/70 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-amber-100 shadow-lg backdrop-blur">
      <Lamp className="h-4 w-4 shrink-0 text-amber-300" />
      <span className="min-w-0">{kind === "count" ? t.pillCount : kind === "talk" ? t.pillTalk : t.pillEnd}</span>
    </button>
  );
}

/** In the card of the First Light Tower: the count, and once it burns the word and the names of those who lit it. */
export function TowerStory({ story, session, take }: { story: Story; session: string | null; take: (r: StoryResult) => StoryResult }) {
  const { language } = useLanguage();
  const s = storyStrings(language);
  const t = s.tower;
  const [busy, setBusy] = useState(false);
  const { litAt, names } = story.tower;
  const flip = async () => {
    if (!session || busy) return;
    setBusy(true);
    const r = take(await showMyName(session, !story.me!.showName));
    setBusy(false);
    if (!r.ok) toast.error(s.errors[(r as { error: keyof typeof s.errors }).error]);
  };
  return (
    <div className="space-y-2.5 rounded-lg border border-amber-300/40 bg-amber-300/[0.06] p-3">
      <LightCount story={story} />
      {litAt ? (
        <>
          <p className="py-1 text-center font-serif text-3xl font-semibold tracking-wide text-amber-200">«{t.word}»</p>
          <p className="text-sm text-slate-200">{s.says(s.names.nics, t.far)}</p>
        </>
      ) : <p className="text-xs text-muted-foreground">{t.text}</p>}
      {names.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold">{t.names}</h3>
          <p className="max-h-32 overflow-auto text-sm text-amber-100/90">{names.map((n, i) => <span key={`${i}${n}`}>{i > 0 && " · "}<bdi>{n}</bdi></span>)}</p>
        </div>
      )}
      {story.me?.started && (
        <button role="switch" aria-checked={story.me.showName} onClick={() => void flip()} disabled={busy} className="flex min-h-11 w-full items-center gap-3 text-start">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{t.showName}</span>
            <span className="block text-xs text-muted-foreground">{t.showText}</span>
          </span>
          <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${story.me.showName ? "justify-end bg-amber-300" : "justify-start bg-white/20"}`}><span className="h-5 w-5 rounded-full bg-white shadow" /></span>
        </button>
      )}
    </div>
  );
}
