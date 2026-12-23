/** One line of a talk: the face, the name, the words, and what the resident can answer. Without a face: what the resident sees. */
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Portrait, type Speaker } from "./Portraits";

export default function TalkCard({ who, name, day, mark, children, answers, onClose, closeLabel }: {
  who: Speaker | null; name?: string; day?: string; mark?: string; children: ReactNode;
  answers: { label: string; onClick: () => void; main?: boolean; disabled?: boolean }[];
  onClose: () => void; closeLabel: string;
}) {
  return (
    <section aria-label={name ?? day} className="absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-lg overflow-hidden rounded-2xl border border-amber-300/40 bg-[#0c1626]/95 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4">
      <div className="flex gap-3 p-3">
        {who && <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-amber-300/50 sm:h-32 sm:w-32"><Portrait who={who} /></div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1 pt-1">
              {name && <h2 className="font-serif text-lg font-semibold leading-none text-amber-200">{name}</h2>}
              {day && <p className="mt-1 text-xs text-slate-400">{day}</p>}
              {mark && <p className="mt-0.5 text-[11px] text-slate-500">{mark}</p>}
            </div>
            <button onClick={onClose} aria-label={closeLabel} className="-me-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-300 hover:bg-white/10"><X className="h-5 w-5" /></button>
          </div>
          <div aria-live="polite" className={`mt-1 text-[0.95rem] leading-relaxed ${who ? "text-slate-100" : "italic text-amber-100/90"}`}>{children}</div>
        </div>
      </div>
      <div className="grid gap-2 border-t border-white/10 p-3">
        {answers.map((a) => (
          <button key={a.label} onClick={a.onClick} disabled={a.disabled}
            className={`min-h-11 rounded-xl px-4 py-2 text-start text-sm font-semibold disabled:opacity-50 ${a.main ? "bg-amber-300 !text-center text-black hover:bg-amber-200" : "border border-amber-300/40 text-amber-100 hover:bg-amber-300/10"}`}>
            {a.label}
          </button>
        ))}
      </div>
    </section>
  );
}
