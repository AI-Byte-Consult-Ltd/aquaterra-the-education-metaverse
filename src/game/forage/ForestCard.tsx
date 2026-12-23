import { Link } from "react-router-dom";
import { ChefHat, MapPin, Trees, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Forage } from "./api";
import { findIcon } from "./icons";
import type { Find } from "./sprites";
import { forageStrings } from "./strings";

const FINDS: Find[] = ["mushroom", "berries", "nuts"];

export function ForestPill({ left, onClick }: { left: number; onClick: () => void }) {
  const { language } = useLanguage();
  return (
    <button onClick={onClick} className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-lime-300/60 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-lime-100 shadow-lg backdrop-blur">
      <Trees className="h-4 w-4 shrink-0 text-lime-300" />
      <span className="min-w-0">{forageStrings(language).pill(left)}</span>
    </button>
  );
}

/** The walk in the forest: what lies in the basket, the way to the next find and to the kitchen. */
export function ForestCard({ data, place, onNext, onClose }: { data: Forage; place: string; onNext: () => void; onClose: () => void }) {
  const { language } = useLanguage();
  const t = forageStrings(language);
  const left = data.finds.filter((f) => !f.taken).length;
  const button = "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold";
  return (
    <div role="dialog" aria-label={t.toForest} className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-2xl border border-amber-200/30 bg-[#0a101e]/95 p-4 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4">
      <button onClick={onClose} aria-label={t.close} className="absolute end-1.5 top-1.5 flex h-11 w-11 items-center justify-center text-white/70 hover:text-white">
        <X className="h-4 w-4" />
      </button>
      <h2 className="pe-10 text-lg font-bold">{place}</h2>
      <p className="pe-8 text-sm text-muted-foreground">{left > 0 ? t.tap : t.allDone}</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {FINDS.map((k) => (
          <div key={k} className="rounded-xl bg-white/5 p-2 text-center text-xs text-slate-300">
            <img src={findIcon(k)} alt="" className="mx-auto h-11 w-11" />
            <b className="block text-base text-foreground">{data.bag[k]}</b>
            {t.finds[k]}
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        {left > 0 && (
          <button onClick={onNext} className={`${button} bg-amber-300 text-black`}>
            <MapPin className="h-4 w-4 shrink-0" />
            {t.next}
          </button>
        )}
        <Link to="/kitchen" className={`${button} ${left > 0 ? "border border-amber-200/40 text-amber-100" : "bg-amber-300 text-black"}`}>
          <ChefHat className="h-4 w-4 shrink-0" />
          {t.toKitchen}
        </Link>
      </div>
    </div>
  );
}
