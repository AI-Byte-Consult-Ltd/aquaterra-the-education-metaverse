import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Clock, Loader2 } from "lucide-react";
import Sticker from "./Sticker";

interface Props {
  pictures: string[];
  name: ReactNode;
  /** Under the name: a bonus, what else is inside. */
  sub?: ReactNode;
  /** On the button. Null: not for sale now. */
  price: ReactNode | null;
  badge?: string;
  /** Under the card, next to a clock. */
  until?: string;
  big?: boolean;
  busy?: boolean;
  disabled?: boolean;
  to?: string;
  onClick?: () => void;
}

/** One thing on the shelf: its picture, its name and the price as the button. The whole card is one tap. */
export default function ShopCard({ pictures, name, sub, price, badge, until, big, busy, disabled, to, onClick }: Props) {
  const off = disabled || price === null;
  const inside = (
    <>
      {badge && <span className="absolute -end-1.5 -top-2 z-10 max-w-[95%] rotate-3 truncate rounded-md border-2 border-[#17203a] bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold uppercase leading-tight text-white shadow-md">{badge}</span>}
      <span className={`flex w-full items-end justify-center gap-1 px-2 pt-3 ${big ? "h-36" : "h-24 sm:h-32"}`}>
        {pictures.map((p, i) => <Sticker key={p} of={p} className={`h-full min-w-0 ${pictures.length === 1 ? "w-full" : i === 0 ? "flex-[3]" : "flex-[2]"}`} />)}
      </span>
      <span className="flex w-full flex-1 flex-col items-center justify-center px-1.5 py-2 text-center">
        <span className={`w-full break-words font-display font-extrabold leading-tight text-[#1450b8] ${big ? "text-base" : "text-[12px] sm:text-sm"}`}>{name}</span>
        {sub && <span className={`mt-0.5 w-full break-words font-semibold leading-tight text-[#0b7a4b] ${big ? "text-xs" : "text-[11px]"}`}>{sub}</span>}
      </span>
      <span className={`flex min-h-10 w-full items-center justify-center rounded-b-[13px] border-t-[2.5px] border-[#17203a] px-1 font-display text-sm font-extrabold sm:text-base ${off ? "bg-slate-300 text-slate-600" : "bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] text-[#3b1d00] shadow-[inset_0_-3px_0_rgba(150,70,0,0.35)]"}`}>
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : price ?? "—"}
      </span>
    </>
  );
  const look = "relative flex w-full flex-1 flex-col items-center rounded-2xl border-[2.5px] border-[#17203a] bg-gradient-to-b from-white to-[#e4f1fd] shadow-[0_4px_0_rgba(5,12,32,0.55)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300";
  return (
    <div className="flex min-w-0 flex-col">
      {to ? <Link to={to} className={look}>{inside}</Link> : <button type="button" disabled={off || busy} onClick={onClick} className={look}>{inside}</button>}
      {until && <span className="mt-2 flex items-center justify-center gap-1 text-center text-[11px] leading-tight text-sky-100/80"><Clock className="h-3 w-3 shrink-0" />{until}</span>}
    </div>
  );
}
