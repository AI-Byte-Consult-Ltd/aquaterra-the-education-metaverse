import { CalendarHeart, Coffee, Gem, Heart, ReceiptText } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supportStrings } from "./strings";
import { patronStrings } from "@/game/patrons/strings";
import { costStrings } from "@/game/costs/strings";
import { costMonths, costsPath } from "@/game/costs/shown";

const KOFI = "https://ko-fi.com/aquaterraworld";
const PATREON = "https://www.patreon.com/c/aquaterraworld";
const btn = "flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-sm font-semibold";

/** The window of "Support the world". Every link opens a new tab, so the game stays where it was. */
const SupportDialog = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const { language } = useLanguage();
  const t = supportStrings(language);
  const tp = patronStrings(language);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-xl border-rose-300/40">
        <div className="flex items-center gap-3 pr-8">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-400/20">
            <Heart className="h-5 w-5 text-rose-300" />
          </span>
          <DialogTitle className="font-display text-xl leading-tight">{t.title}</DialogTitle>
        </div>
        <DialogDescription className="text-sm leading-relaxed text-foreground/90">{t.text}</DialogDescription>
        <div className="grid gap-2">
          <a href={KOFI} target="_blank" rel="noopener noreferrer" className={`${btn} bg-rose-300 text-rose-950 hover:bg-rose-200`}>
            <Coffee className="h-4 w-4 shrink-0" />
            {t.kofi}
          </a>
          <a href={PATREON} target="_blank" rel="noopener noreferrer" className={`${btn} border border-rose-300/60 text-rose-100 hover:bg-rose-300/10`}>
            <CalendarHeart className="h-4 w-4 shrink-0" />
            {t.patreon}
          </a>
          <a href="/founders" target="_blank" rel="noopener" className={`${btn} border border-amber-300/60 text-amber-100 hover:bg-amber-300/10`}>
            <Gem className="h-4 w-4 shrink-0" />
            {t.stone}
          </a>
          {costMonths.length > 0 && (
            <a href={costsPath} target="_blank" rel="noopener" className={`${btn} border border-border text-foreground hover:bg-white/5`}>
              <ReceiptText className="h-4 w-4 shrink-0" />
              {costStrings(language).title}
            </a>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{t.small} {tp.how}</p>
      </DialogContent>
    </Dialog>
  );
};

export default SupportDialog;
