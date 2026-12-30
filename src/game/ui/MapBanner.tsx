/** One look for the banners that open over the map (notifications, rating): a picture on the sky, a title, one big button and "Not now". */
import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, X } from "lucide-react";

export default function MapBanner({ picture, title, text, button, notNow, closeLabel, busy = false, onYes, onClose }: {
  picture: ReactNode;
  title: string;
  text: string;
  button: string;
  notNow: string;
  closeLabel: string;
  busy?: boolean;
  onYes: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open onOpenChange={(o) => !o && !busy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-slate-950/65 animate-in fade-in" />
        <Dialog.Content
          data-choice-sheet
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed left-1/2 top-1/2 z-[60] max-h-[calc(100dvh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border-[3px] border-[#17203a] bg-[#f3fbff] text-[#17203a] shadow-2xl outline-none animate-in fade-in zoom-in-95 duration-300"
        >
          <Dialog.Close aria-label={closeLabel} disabled={busy} className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-[#17203a] bg-white">
            <X className="h-5 w-5" strokeWidth={3} />
          </Dialog.Close>
          <div className="h-44 border-b-[3px] border-[#17203a] bg-gradient-to-b from-[#8fe6ff] to-[#2ba8df] px-6 pt-4 [@media(max-height:480px)]:h-24 [@media(max-height:480px)]:pt-2">
            {picture}
          </div>
          <div className="px-5 pb-4 pt-5 text-center [@media(max-height:480px)]:pb-1 [@media(max-height:480px)]:pt-2">
            <Dialog.Title className="text-balance font-display text-[1.7rem] font-black leading-tight">{title}</Dialog.Title>
            <Dialog.Description className="mt-2 text-balance text-base font-medium leading-snug text-slate-600">{text}</Dialog.Description>
            <button type="button" disabled={busy} onClick={onYes}
              className="mt-5 flex min-h-14 [@media(max-height:480px)]:mt-2 [@media(max-height:480px)]:min-h-12 w-full items-center justify-center rounded-2xl border-[3px] border-[#17203a] bg-gradient-to-b from-[#ffe25f] to-[#ff9a1a] px-4 font-display text-xl font-black text-[#3b1d00] shadow-[inset_0_-5px_0_rgba(150,70,0,0.35)] transition-transform active:translate-y-0.5">
              {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : button}
            </button>
            <Dialog.Close disabled={busy} className="mt-1 min-h-11 px-4 text-base font-bold text-[#0d5fa3]">{notNow}</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
