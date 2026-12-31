import type { ReactNode } from "react";
import { BackLink } from "@/components/BackLink";
import Awning from "./Awning";
import Sticker from "./Sticker";

/** The look of the shop for other pages: ink lines, white cards, golden buttons, the striped awning on top. */
export const LINE = "border-[2.5px] border-[#17203a]";
export const CARD = `rounded-2xl ${LINE} bg-gradient-to-b from-white to-[#e4f1fd] text-[#17203a] shadow-[0_4px_0_rgba(5,12,32,0.55)]`;
export const GOLD = `flex min-h-12 w-full items-center justify-center gap-2 rounded-xl ${LINE} px-3 py-1.5 text-center font-display text-[15px] font-extrabold leading-tight transition-transform enabled:bg-gradient-to-b enabled:from-[#ffd95e] enabled:to-[#ff9f1c] enabled:text-[#3b1d00] enabled:shadow-[inset_0_-3px_0_rgba(150,70,0,0.35),0_3px_0_rgba(5,12,32,0.45)] enabled:active:translate-y-0.5 disabled:bg-slate-300 disabled:text-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300`;
/** A small round note: +20% TIDE, 12/40. */
export const PILL = "inline-flex items-center gap-1 rounded-full border-2 border-[#17203a] px-2 py-0.5 font-display text-xs font-extrabold tabular-nums leading-tight";

export function ShopPage({ title, back, right, children }: { title: string; back: { to: string; label: string }; right?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f4c81] via-[#0c2f5c] to-[#081a38] text-white">
      <header className="sticky top-0 z-20">
        <Awning className="absolute inset-x-0 top-0 h-[calc(5.25rem+env(safe-area-inset-top))] drop-shadow-lg" />
        <div className="relative mx-auto flex h-[calc(5.25rem+env(safe-area-inset-top))] max-w-4xl items-center justify-between gap-2 px-3 pb-3 pt-[env(safe-area-inset-top)]">
          <BackLink to={back.to} label={back.label} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${LINE} bg-white text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]`} />
          <h1 className={`min-w-0 truncate rounded-xl ${LINE} bg-[#17203a] px-4 py-1.5 font-display text-lg font-extrabold text-white`}>{title}</h1>
          <span className="flex min-w-11 shrink-0 justify-end">{right}</span>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-3 pb-[calc(3rem+env(safe-area-inset-bottom))] pt-5">{children}</main>
    </div>
  );
}

/** My free Tide in the header. */
export const TidePill = ({ v }: { v: string }) => (
  <span className={`flex h-11 items-center rounded-full ${LINE} bg-white pe-3 font-display text-sm font-extrabold tabular-nums text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]`}>
    <Sticker of="coin:" className="h-8 w-9" />{v}
  </span>
);
