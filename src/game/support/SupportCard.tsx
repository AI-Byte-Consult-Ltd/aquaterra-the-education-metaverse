import { Heart, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { supportStrings } from "./strings";

/** A small card in the corner of the map, shown once (useSupportCard). It covers nothing and stops nothing. */
const SupportCard = ({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) => {
  const { language } = useLanguage();
  const t = supportStrings(language);
  return (
    <aside
      aria-label={t.title}
      className="relative w-[min(20rem,calc(100vw-1.5rem))] rounded-xl border border-rose-300/50 bg-background/95 p-3 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4"
    >
      <button type="button" onClick={onClose} aria-label={t.close} className="absolute end-1 top-1 flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      <p className="flex items-center gap-2 pe-8 font-display text-sm font-bold">
        <Heart className="h-4 w-4 shrink-0 text-rose-300" />
        {t.title}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{t.card}</p>
      <button type="button" onClick={onOpen} className="mt-2 flex min-h-9 w-full items-center justify-center rounded-lg bg-rose-300 px-3 text-sm font-semibold text-rose-950 hover:bg-rose-200">
        {t.menu}
      </button>
    </aside>
  );
};

export default SupportCard;
