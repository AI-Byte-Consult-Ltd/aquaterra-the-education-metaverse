import { Link } from "react-router-dom";
import { BackLink } from "@/components/BackLink";
import GoodsPrices from "@/game/market/GoodsPrices";
import LandPrices from "@/game/market/LandPrices";
import { marketStrings } from "@/game/market/strings";
import { priceWords } from "@/game/market/priceWords";
import Awning from "@/game/shop/Awning";
import Sticker from "@/game/shop/Sticker";
import { useLanguage } from "@/i18n/LanguageContext";

/** /prices: average prices of land by district, harvest and resources, as pictures like the shelves of the shop. */
export default function Prices() {
  const { language } = useLanguage();
  const w = priceWords(language);
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f4c81] via-[#0c2f5c] to-[#081a38] text-white">
      <header className="sticky top-0 z-20">
        <Awning className="absolute inset-x-0 top-0 h-[calc(5.25rem+env(safe-area-inset-top))] drop-shadow-lg" />
        <div className="relative mx-auto flex h-[calc(5.25rem+env(safe-area-inset-top))] max-w-4xl items-center justify-between gap-2 px-3 pb-3 pt-[env(safe-area-inset-top)]">
          <BackLink to="/world" label={marketStrings(language).backToWorld} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[2.5px] border-[#17203a] bg-white text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]" />
          <h1 className="min-w-0 truncate rounded-xl border-[2.5px] border-[#17203a] bg-[#17203a] px-4 py-1.5 font-display text-lg font-extrabold text-white">{w.title}</h1>
          <Link to="/market" title={w.market} aria-label={w.market} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[2.5px] border-[#17203a] bg-white shadow-[0_3px_0_rgba(5,12,32,0.5)]">
            <Sticker of="place:market" className="h-8 w-8" />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-3 pb-20 pt-5">
        <div className="mb-7 flex items-center gap-3">
          <Sticker of="place:prices" className="h-20 w-24 shrink-0" />
          <p className="font-display text-lg font-bold leading-snug">{w.intro}</p>
        </div>
        <LandPrices />
        <GoodsPrices />
        <Link to="/market" className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border-[2.5px] border-[#17203a] bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] px-4 font-display font-extrabold text-[#3b1d00] shadow-[0_4px_0_rgba(5,12,32,0.55),inset_0_-3px_0_rgba(150,70,0,0.35)] md:max-w-xs">
          <Sticker of="place:market" className="h-10 w-10 shrink-0" />
          {w.market}
        </Link>
      </main>
    </div>
  );
}
