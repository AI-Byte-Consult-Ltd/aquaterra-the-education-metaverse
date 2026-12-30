/**
 * The second banner at sign-in (Alexander, 2026-12-30): after the offer, a window over the map asks to turn
 * notifications on. The phone or the browser asks its own question only after the tap on the button.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import MapBanner from "@/game/ui/MapBanner";
import { uiStrings } from "@/game/ui/strings";
import { useLanguage } from "@/i18n/LanguageContext";
import { askPush, pushAsked } from "./ask";
import { bannerWords } from "./bannerWords";
import { bannerDue, markBanner } from "./quiet";

/** A brass bell in the ears of a ripe field. */
const Bell = () => {
  const ear = (x: number, tilt: number, tall: number) => (
    <g key={x} transform={`translate(${x} 150) rotate(${tilt})`}>
      <path d={`M0 0V${-tall}`} stroke="#17203a" strokeWidth="9" strokeLinecap="round" />
      <path d={`M0 0V${-tall}`} stroke="#5aa62c" strokeWidth="4" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} fill="#ffc83a" stroke="#17203a" strokeWidth="2.5">
          <ellipse cx="-7" cy={-tall + 8 + i * 11} rx="5" ry="8" transform={`rotate(-28 -7 ${-tall + 8 + i * 11})`} />
          <ellipse cx="7" cy={-tall + 8 + i * 11} rx="5" ry="8" transform={`rotate(28 7 ${-tall + 8 + i * 11})`} />
        </g>
      ))}
      <ellipse cx="0" cy={-tall - 4} rx="5.5" ry="9" fill="#ffdf7a" stroke="#17203a" strokeWidth="2.5" />
    </g>
  );
  return (
    <svg aria-hidden viewBox="0 0 240 160" className="h-full w-full">
      {ear(38, -16, 84)}
      {ear(66, -7, 104)}
      {ear(174, 7, 104)}
      {ear(202, 16, 84)}
      <g className="origin-[120px_24px] motion-safe:animate-[aq-ring_2.6s_ease-in-out_infinite]" stroke="#17203a" strokeWidth="5" strokeLinejoin="round">
        <circle cx="120" cy="24" r="9" fill="#ffdf7a" />
        <circle cx="120" cy="128" r="12" fill="#e8960c" />
        <path d="M120 30c-29 0-41 21-41 45 0 24-7 33-17 41v8h116v-8c-10-8-17-17-17-41 0-24-12-45-41-45z" fill="#ffc83a" />
        <path d="M101 48c-8 7-10 18-10 28 0 9-1 16-3 22" fill="none" stroke="#fff3c4" strokeWidth="7" strokeLinecap="round" />
      </g>
      <path d="M44 154Q120 142 196 154" fill="none" stroke="#17203a" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
};

export default function PushBanner({ session, onClose }: { session: string; onClose: () => void }) {
  const { language } = useLanguage();
  const t = uiStrings(language).webPush;
  const w = bannerWords[language] ?? bannerWords.en!;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // already on, refused, or a browser that has no notifications (as inside Threads): nothing to ask
  useEffect(() => {
    let live = true;
    void pushAsked()
      .catch(() => true)
      .then((done) => {
        if (!live) return;
        if (done || !bannerDue()) onClose();
        else setOpen(true);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!open) return null;
  const close = () => {
    markBanner();
    onClose();
  };
  const turnOn = async () => {
    setBusy(true);
    const ok = await askPush(session).catch(() => false);
    setBusy(false);
    if (ok) toast.success(t.on);
    close();
  };

  return (
    <MapBanner picture={<Bell />} title={w.title} text={w.text} button={t.turnOn} notNow={t.notNow} closeLabel={t.close} busy={busy}
      onYes={() => void turnOn()} onClose={close} />
  );
}
