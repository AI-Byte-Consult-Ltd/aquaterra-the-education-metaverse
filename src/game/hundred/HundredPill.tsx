/** The 100 Founders in the bell: a lighthouse waiting for its plot, a goal just reached, or how many are left. One line at a time. */
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";
import { lastGoal, leftOf, mineOf, phaseOf, type Hundred } from "./state";
import { hundredStrings } from "./strings";

const KEY = "aquaterra-hundred-goal";
const seenGoal = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
};

export default function HundredPill({ data, guest, hidden, onWall }: { data: Hundred | null | undefined; guest: boolean; hidden: boolean; onWall: () => void }) {
  const t = hundredStrings(useLanguage().language);
  const [seen, setSeen] = useState(seenGoal);
  if (!data || hidden) return null;
  const look = "flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-amber-300 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-amber-100 shadow-lg backdrop-blur";
  if (mineOf(data).some((w) => w.plotId === null)) return <Link to="/decor" className={look}><span aria-hidden>🗼</span>{t.thanks} {t.place}</Link>;
  const goal = lastGoal(data);
  // A gift belongs to a resident: a guest reads how many places are left instead.
  if (goal && !guest && goal.goal > seen && data.now < data.giftsUntil)
    return (
      <button type="button" className={look} onClick={() => {
        try {
          localStorage.setItem(KEY, String(goal.goal));
        } catch {
          /* private mode */
        }
        setSeen(goal.goal);
        onWall();
      }}><span aria-hidden>🎁</span>{t.news[goal.gift]}</button>
    );
  if (phaseOf(data) !== "on") return null;
  return <button type="button" className={look} onClick={onWall}><span aria-hidden>🗼</span><span className="min-w-0">{t.title}: {t.left(leftOf(data), data.seats)}</span></button>;
}
