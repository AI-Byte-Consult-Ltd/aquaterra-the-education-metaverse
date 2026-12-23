/** One scene over the whole screen: the picture, the face, the words. A tap goes on; it can be skipped and seen again. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/i18n/LanguageContext";
import { sound } from "@/game/sound/engine";
import type { Hero, Line, Speaker } from "./api";
import { Portrait } from "./Portrait";
import { SCENES } from "./scenes";
import { storyStrings, type StoryStrings } from "./strings";

/** How long the sea is silent. */
const SILENCE = 3000;
const LIFT = 1600;

export interface StageLine extends Line { /** The button of the resident instead of "next". */ button?: string; /** On leaving this line. */ out?: "lift"; cast?: Hero[] }

/** The lines of a scene of the first day (n = 1 to 5) in the language of the game. */
export function sceneLines(n: number, t: StoryStrings, veteran: boolean): StageLine[] {
  const out: StageLine[] = [];
  SCENES[n - 1].beats.forEach((b, i) => {
    const text = t.scenes[n - 1][i];
    if (b.who === "me") {
      out[out.length - 1].button = text;
      if (b.fx === "lift") out[out.length - 1].out = "lift";
    } else if (!b.veteran || veteran) out.push({ who: b.who, text, look: b.look, fx: b.fx, cast: b.cast });
  });
  return out;
}

const Glitter = () => (
  <svg viewBox="0 0 1200 800" className="story-glitter absolute inset-0 h-full w-full" aria-hidden>
    {Array.from({ length: 26 }, (_, i) => (
      <path key={i} d={`M${60 + ((i * 197) % 560)} ${486 + i * 8} h${22 + ((i * 31) % 50)}`} stroke="#fff3cf" strokeWidth="2.4" strokeLinecap="round" style={{ animationDelay: `${-(i % 7) * 0.55}s` }} />
    ))}
  </svg>
);

const Cast = ({ here, names }: { here: Hero[]; names: Record<Speaker, string> }) => (
  <ul className="flex justify-center gap-1.5">
    {here.map((h) => (
      <li key={h} title={names[h]} className="h-11 w-11 overflow-hidden rounded-full border-2 border-amber-200/80 shadow-lg animate-in fade-in zoom-in-75 duration-500 sm:h-14 sm:w-14">
        <Portrait who={h} className="h-full w-full scale-[1.9] object-[50%_30%]" />
      </li>
    ))}
  </ul>
);

export default function Stage({ title, src, src2, look, lines, glitter, lift, done, onDone, onSkip }: {
  title: string; src: string; src2?: string; look: number; lines: StageLine[];
  /** The sea of the first picture moves. */
  glitter?: boolean;
  /** The warm button of the lift can be pressed in the picture itself. */
  lift?: boolean;
  /** The label of the last button. */
  done: string;
  onDone: () => void; onSkip: () => void;
}) {
  const { language } = useLanguage();
  const t = storyStrings(language);
  const [at, setAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const line = lines[at];
  const seen = lines.slice(0, at + 1).reverse();
  const x = seen.find((l) => l.look !== undefined)?.look ?? look;
  const cast = seen.find((l) => l.cast)?.cast;
  const paper = seen.find((l) => l.paper)?.paper;
  const second = seen.some((l) => l.second);
  const main = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    if (line.fx === "note") sound.note();
    if (line.fx === "silence") {
      setBusy(true);
      sound.hush(true);
      timer.current = window.setTimeout(() => {
        sound.hush(false);
        setBusy(false);
      }, SILENCE);
    }
    return () => {
      window.clearTimeout(timer.current);
      sound.hush(false);
    };
  }, [line]);
  useEffect(() => {
    if (!busy) main.current?.focus({ preventScroll: true });
  }, [at, busy]);

  const go = () => {
    if (busy) return;
    if (at + 1 < lines.length) return setAt(at + 1);
    if (line.out !== "lift") return onDone();
    setBusy(true);
    timer.current = window.setTimeout(onDone, LIFT);
  };
  const going = busy && line.out === "lift";

  return createPortal(
    <section role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] overflow-hidden bg-[#0b0f1c] text-slate-50">
      <div className="absolute inset-0 animate-in fade-in duration-1000">
        {/* upright screens: the words cover the lower quarter, so the picture ends where they begin */}
        <div className={`absolute top-0 h-full min-w-full portrait:h-[82%] transition-[left,transform] duration-[2500ms] ease-in-out motion-reduce:transition-none ${going ? "story-lift" : ""}`} style={{ aspectRatio: "3 / 2", left: `${x}%`, transform: `translateX(-${x}%)` }}>
          <img src={src} alt="" className="h-full w-full object-cover" />
          {src2 && <img src={src2} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[3000ms] motion-reduce:transition-none ${second ? "opacity-100" : "opacity-0"}`} />}
          {glitter && <Glitter />}
          {lift && line.button && <button onClick={go} aria-hidden tabIndex={-1} className="story-warm absolute rounded-full" style={{ left: "75.7%", top: "21.2%", width: "10.5%", aspectRatio: "1", transform: "translate(-50%,-50%)" }} />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f1c] via-[#0b0f1c]/20 to-[#0b0f1c]/45" />
      </div>

      <header className="absolute inset-x-0 top-0 flex items-start gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="min-w-0 flex-1 [text-shadow:0_1px_4px_#000]">
          <h2 className="font-serif text-xl font-semibold text-amber-100">{title}</h2>
          <p className="text-xs text-slate-200/90">{t.written}</p>
        </div>
        <button onClick={onSkip} className="min-h-11 shrink-0 rounded-full border border-white/40 bg-black/45 px-4 text-sm font-semibold backdrop-blur hover:bg-black/70">{t.skip}</button>
      </header>

      {!!paper?.length && (
        <div className="absolute inset-x-0 top-[20%] flex justify-center">
          <div className="min-w-56 -rotate-2 bg-[#efe2c4] px-10 py-9 text-center font-serif text-3xl font-bold leading-relaxed text-[#1c2a4a] shadow-2xl animate-in fade-in zoom-in-95 duration-1000">
            {paper.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-4xl flex-col gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {cast && <Cast here={cast} names={t.names} />}
        <div className="flex flex-col gap-3 md:flex-row md:items-stretch">
          <div className="flex min-w-0 flex-1 gap-3 rounded-2xl border border-amber-200/30 bg-[#0c1424]/90 p-3 shadow-2xl backdrop-blur-sm">
            {line.who && <Portrait key={line.who} who={line.who} className="h-32 w-[6.4rem] shrink-0 rounded-xl border border-amber-200/40 animate-in fade-in duration-500" />}
            <div aria-live="polite" className="flex min-h-32 min-w-0 flex-1 flex-col">
              {line.who && <h3 className="font-serif text-lg font-semibold leading-tight text-amber-200">{t.names[line.who]}</h3>}
              <p key={at} dir="auto" className={`mt-1 text-[1.02rem] leading-relaxed animate-in fade-in duration-500 sm:text-lg ${line.who ? "" : "font-serif italic text-amber-50"}`}>{line.text}</p>
            </div>
          </div>
          <button ref={main} onClick={go} disabled={busy} className="min-h-12 w-full shrink-0 rounded-xl bg-amber-300 px-4 text-base font-semibold md:w-44 md:rounded-2xl text-black outline-none hover:bg-amber-200 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40">
            {line.button ?? (at + 1 < lines.length ? t.next : done)}
          </button>
        </div>
      </div>
    </section>,
    document.body,
  );
}

/** A picture-free frame for the journal, over the same dark. */
export const Overlay = ({ label, children }: { label: string; children: ReactNode }) =>
  createPortal(
    <section role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#0b0f1c] text-slate-50 animate-in fade-in duration-300">{children}</section>,
    document.body,
  );
