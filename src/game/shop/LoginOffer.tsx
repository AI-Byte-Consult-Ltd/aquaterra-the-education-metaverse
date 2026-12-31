/**
 * The full-screen offer at sign-in: one thing, large, with its price on the button. It pays for a pack right here,
 * leads to a wonder, or opens the shop; "Not now" and the cross close it, and it does not come back that day.
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { Clock, Loader2, Store, X } from "lucide-react";
import { packStrings } from "@/game/exchange/packs";
import { lastDay } from "@/game/exchange/StoreTide";
import { exchangeStrings } from "@/game/exchange/strings";
import { promoBonus } from "@/game/exchange/TidePromo";
import { isHill } from "@/game/founders/hills";
import { monumentStrings, onHillsWords } from "@/game/founders/monumentStrings";
import { dayOf } from "@/game/hundred/HundredPanel";
import { hundredStrings } from "@/game/hundred/strings";
import { useLanguage } from "@/i18n/LanguageContext";
import { markOffer, offersShown, pickOffer } from "./loginOffer";
import Sticker from "./Sticker";
import { shopStrings } from "./strings";
import { loadCatalogue, useBuy, type Catalogue, type Deal } from "./useShop";

const n = (v: number) => v.toLocaleString("en");
/** Ink around the letters: shadows, because a text stroke would eat thin scripts. */
const inked = (w: number) => ({ textShadow: Array.from({ length: 16 }, (_, i) => `${(Math.cos((i * Math.PI) / 8) * w).toFixed(1)}px ${(Math.sin((i * Math.PI) / 8) * w).toFixed(1)}px 0 #17203a`).join(",") + `,0 ${w * 2}px 0 #17203a` });

export default function LoginOffer({ session, onClose, onStarter }: { session: string; onClose: (/** Left for another place: nothing else should come on top. */ went?: boolean) => void; /** The home of the Starter Pack is paid. */ onStarter: () => void }) {
  const { language } = useLanguage();
  const t = shopStrings(language);
  const te = exchangeStrings(language);
  const tp = packStrings(language);
  const th = hundredStrings(language);
  const navigate = useNavigate();
  const [data, setData] = useState<Catalogue | null>(null);
  const [deal, setDeal] = useState<Deal | null>(null);
  const { buy, busy } = useBuy(data?.promo ?? null);

  useEffect(() => {
    let live = true;
    // a store that never answers must not hold back what comes after the offer
    const late = window.setTimeout(() => {
      if (!live) return;
      live = false;
      onClose();
    }, 10_000);
    void loadCatalogue(session, language).catch(() => null).then((c) => {
      window.clearTimeout(late);
      if (!live) return;
      if (!c) return onClose();
      const d = pickOffer(c.deals, offersShown());
      if (!d) return onClose();
      markOffer(session);
      setData(c);
      setDeal(d);
    });
    return () => {
      live = false;
      window.clearTimeout(late);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!deal || !data) return null;
  const bonus = promoBonus(data.promo, deal.tide);
  const head = { hundred: th.head, starter: tp.offerTitle, winter: tp.winterTitle, tide: t.tideHead, wonder: t.wonderHead }[deal.kind];
  const plate = monumentStrings(language).gets[0];
  // on the shelf these lines begin with a plus; here they stand alone
  const alone = (x: string) => x.replace(/^\+\s*/, "");
  const text = { hundred: th.gets.join(". ") + ".", starter: `${te.starterTitle}: ${alone(tp.home)}`, winter: alone(tp.winterItems), tide: t.tideText, wonder: isHill(deal.id) ? onHillsWords(plate) : deal.id.startsWith("set") ? t.wondersNote : plate }[deal.kind];
  const ribbon = deal.kind === "hundred" ? th.left(deal.left ?? 0, deal.seats ?? 100) : deal.kind === "wonder" ? t.once : deal.kind === "tide" ? (deal.save ? te.save(deal.save) : null) : tp.once;
  const pictures = deal.kind === "winter" ? [...deal.pictures, "coins:2"] : deal.pictures;
  const go = (to: string) => {
    onClose(true);
    navigate(to);
  };
  const act = async () => {
    if (deal.to) return go(deal.to);
    if (!(await buy(deal))) return;
    if (deal.kind === "starter") onStarter();
    onClose(deal.kind === "starter");
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !busy && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          data-choice-sheet
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed inset-0 z-[60] overflow-hidden bg-[#0f78b8] text-white outline-none animate-in fade-in zoom-in-95 duration-300"
        >
          {/* sky with turning rays, sea below */}
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,#8fe6ff_0%,#2ba8df_38%,#0d5fa3_78%)]" />
          <div aria-hidden className="absolute left-1/2 top-[42%] h-[220vmax] w-[220vmax] -translate-x-1/2 -translate-y-1/2 opacity-25 motion-safe:animate-[spin_90s_linear_infinite]"
            style={{ background: "repeating-conic-gradient(#fff 0deg 9deg, transparent 9deg 22.5deg)", maskImage: "radial-gradient(circle, #000 8%, transparent 48%)", WebkitMaskImage: "radial-gradient(circle, #000 8%, transparent 48%)" }} />
          <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[36%] w-full">
            <path d="M0 22Q25 8 50 22T100 22T150 22T200 22T250 22T300 22T350 22T400 22V120H0Z" fill="#1597cf" />
            <path d="M-25 38Q0 25 25 38T75 38T125 38T175 38T225 38T275 38T325 38T375 38T425 38V120H-25Z" fill="#0f74b4" />
            <path d="M0 58Q25 46 50 58T100 58T150 58T200 58T250 58T300 58T350 58T400 58V120H0Z" fill="#0a4f8b" />
          </svg>

          <div className="relative mx-auto flex h-full max-w-lg flex-col items-center px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] landscape:max-h-[60rem]">
            <Dialog.Close aria-label={t.later} disabled={!!busy} className="flex h-11 w-11 shrink-0 items-center justify-center self-end rounded-full border-[2.5px] border-[#17203a] bg-white text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)] active:translate-y-0.5">
              <X className="h-5 w-5" strokeWidth={3} />
            </Dialog.Close>
            <Dialog.Title className="mt-1 text-balance text-center font-display text-[clamp(1.9rem,9vw,3.2rem)] font-black leading-[1.08] text-[#ffe04a]" style={inked(3)}>{head}</Dialog.Title>
            {(deal.name || deal.kind === "hundred") && <p className="mt-3 text-center font-display text-xl font-extrabold" style={inked(2)}>{deal.name ?? th.title}</p>}

            <div className="relative my-3 flex min-h-0 w-full flex-1 items-center justify-center">
              <div className={`flex w-full items-end justify-center ${pictures.length === 1 ? "h-full max-h-[24rem]" : "h-full max-h-[19rem]"}`}>
                {pictures.map((p, i) => (
                  <Sticker key={p} of={p} className={`min-w-0 ${pictures.length === 1 ? "h-full w-full" : i === pictures.length - 1 ? "relative z-10 -ms-10 h-[42%] flex-[2]" : i === 0 ? "h-full flex-[4]" : "-ms-3 h-[72%] flex-[3]"}`} />
                ))}
              </div>
              {ribbon && <span className="absolute end-0 top-1 z-10 max-w-[60%] rotate-6 rounded-lg border-[2.5px] border-[#17203a] bg-rose-500 px-3 py-1 text-center font-display text-sm font-extrabold uppercase leading-tight shadow-lg">{ribbon}</span>}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 font-display text-2xl font-black" style={inked(2)}>
              <Sticker of="coin:" className="h-9 w-9" />
              {deal.kind !== "tide" && deal.kind !== "hundred" && "+ "}{n(deal.tide)} TIDE
              {bonus > 0 && <span className="text-[#ffe04a]">{te.store.bonus(n(bonus))}</span>}
            </div>
            <Dialog.Description className="mt-1.5 max-w-sm text-balance text-center text-base font-semibold leading-snug">{text}</Dialog.Description>
            {deal.kind === "hundred" && deal.endsAt && <p className="mt-1 flex items-center gap-1.5 text-sm text-sky-100"><Clock className="h-3.5 w-3.5" />{th.until(dayOf(language, deal.endsAt / 1000, true))}</p>}
            {deal.kind === "winter" && <p className="mt-1 flex items-center gap-1.5 text-sm text-sky-100"><Clock className="h-3.5 w-3.5" />{tp.winterUntil(lastDay(language, deal.endsAt))}</p>}

            <button type="button" disabled={!!busy} onClick={() => void act()}
              className="mt-4 flex min-h-[3.75rem] w-full items-center justify-center rounded-2xl border-[3px] border-[#17203a] bg-gradient-to-b from-[#ffe25f] to-[#ff9a1a] px-4 font-display text-2xl font-black text-[#3b1d00] shadow-[inset_0_-5px_0_rgba(150,70,0,0.35),0_5px_0_rgba(5,12,32,0.55)] transition-transform active:translate-y-1">
              {busy ? <Loader2 className="h-7 w-7 animate-spin" /> : `${te.buy} · ${deal.price}`}
            </button>
            <div className="mt-3 flex w-full items-center justify-between gap-3">
              <Dialog.Close disabled={!!busy} className="min-h-11 px-2 text-base font-semibold text-sky-100">{t.later}</Dialog.Close>
              <button type="button" disabled={!!busy} onClick={() => go("/shop")} className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-white/60 bg-white/15 px-4 text-base font-bold"><Store className="h-5 w-5" />{t.open}</button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
