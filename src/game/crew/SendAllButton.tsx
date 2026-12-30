import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Sticker from "@/game/shop/Sticker";
import { useLanguage } from "@/i18n/LanguageContext";
import { sendAllStrings } from "./sendAllStrings";

/** The way to /workers from every page where workers matter: a golden shop button with the crew on it. */
export default function SendAllButton() {
  const { language } = useLanguage();
  const t = sendAllStrings(language);
  return (
    <Link to="/workers" className="flex min-h-14 w-full max-w-md items-center gap-2 rounded-2xl border-[2.5px] border-[#17203a] bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] py-1 pe-3 ps-2 text-[#3b1d00] shadow-[inset_0_-3px_0_rgba(150,70,0,0.35),0_4px_0_rgba(5,12,32,0.55)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5">
      <Sticker of="crew:all" className="h-12 w-20 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-extrabold leading-tight">{t.short}</span>
        <span className="block text-xs font-semibold leading-tight">{t.shortNote}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 rtl:rotate-180" />
    </Link>
  );
}
