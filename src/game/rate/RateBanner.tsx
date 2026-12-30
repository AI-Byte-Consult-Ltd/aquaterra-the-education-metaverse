/**
 * A request to rate the game (Alexander, 2026-12-30): only in the Android app, during play after a good moment,
 * never at the start and never right after another banner (see when.ts). The button opens AquaTerra in Google Play.
 */
import { uiStrings } from "@/game/ui/strings";
import MapBanner from "@/game/ui/MapBanner";
import { PLAY_URL } from "@/game/referral/share";
import { useLanguage } from "@/i18n/LanguageContext";
import { rateWords } from "./rateWords";
import { rateLater, rateOpened } from "./when";

const STAR = "M0-24 6.6-8.4 23.4-7 10.6 4 14.4 20.4 0 11.8-14.4 20.4-10.6 4-23.4-7-6.6-8.4Z";

/** The lighthouse on its island under an arc of stars. */
const Lighthouse = () => (
  <svg aria-hidden viewBox="0 0 240 160" className="h-full w-full" stroke="#17203a" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
    {[[30, 82, -24, 0.8], [68, 42, -12, 0.95], [172, 42, 12, 0.95], [210, 82, 24, 0.8]].map(([x, y, r, s]) => (
      <path key={x} d={STAR} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="#ffc83a" />
    ))}
    <path d="M64 160c4-20 26-30 56-30s52 10 56 30z" fill="#7ccf3f" />
    <path d="M104 72h32l9 66q-25 8-50 0z" fill="#fff" />
    <path d="M101 94h38l3 20H98z" fill="#ff6a4d" />
    <path d="M97 72h46" />
    <path d="M107 50h26v22h-26z" fill="#ffe25f" />
    <path d="M102 50q18-22 36 0z" fill="#ff6a4d" />
    <g transform="translate(120 20)">
      <path d={STAR} transform="scale(.72)" fill="#ffdf7a" className="motion-safe:animate-pulse" />
    </g>
  </svg>
);

export default function RateBanner({ onClose }: { onClose: () => void }) {
  const { language } = useLanguage();
  const t = uiStrings(language).webPush;
  const w = rateWords[language] ?? rateWords.en!;
  return (
    <MapBanner picture={<Lighthouse />} title={w.title} text={w.text} button={w.open} notNow={t.notNow} closeLabel={t.close}
      onYes={() => {
        rateOpened();
        onClose();
        // a foreign address is handed to Android, which opens it in the Google Play app
        location.href = PLAY_URL;
      }}
      onClose={() => {
        rateLater();
        onClose();
      }} />
  );
}
