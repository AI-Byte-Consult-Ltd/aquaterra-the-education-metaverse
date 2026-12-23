/** Neda's Guest Book: the Guest without a number first, then the resident with the facts the server knows. */
import { X } from "lucide-react";

export default function GuestBook({ title, entries, note, action, onClose, closeLabel }: {
  title: string; entries: { head: string; body: string }[]; note: string; action?: { label: string; onClick: () => void }; onClose: () => void; closeLabel: string;
}) {
  return (
    <section aria-label={title} className="absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-lg rounded-2xl border-[6px] border-[#5b2a22] bg-[#f6ecd2] text-[#33241c] shadow-2xl animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center border-b border-[#c9ab78] ps-5">
        <h2 className="flex-1 font-serif text-xl font-semibold">{title}</h2>
        <button onClick={onClose} aria-label={closeLabel} className="flex h-12 w-12 items-center justify-center hover:bg-black/5"><X className="h-5 w-5" /></button>
      </div>
      <ol className="space-y-4 px-5 py-4 font-serif text-[1.02rem] leading-relaxed">
        {entries.map((e) => (
          <li key={e.head} className="border-b border-dashed border-[#c9ab78] pb-3"><strong className="block text-[#7d1f36]">{e.head}</strong>{e.body}</li>
        ))}
      </ol>
      <p className="px-5 pb-5 font-serif italic leading-relaxed text-[#5d4636]">{note}</p>
      {action && (
        <div className="px-5 pb-5"><button onClick={action.onClick} className="min-h-11 w-full rounded-xl bg-[#7d1f36] px-4 text-sm font-semibold text-[#f6ecd2] hover:bg-[#932743]">{action.label}</button></div>
      )}
    </section>
  );
}
