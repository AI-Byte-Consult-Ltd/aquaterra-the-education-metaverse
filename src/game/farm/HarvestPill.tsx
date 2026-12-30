/** The harvest in the news of the map (the bell on a phone): when it is ripe, and that it is ripe. Leads to the farm. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wheat } from "lucide-react";
import { accountLocale } from "@/game/account/strings";
import { useLanguage } from "@/i18n/LanguageContext";
import { harvestNews, harvestWords } from "./harvestNews";

export default function HarvestPill({ ready }: { ready: number[] }) {
  const { language } = useLanguage();
  const w = harvestWords[language] ?? harvestWords.en!;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const news = harvestNews(ready, now);
  if (!news) return null;
  const label = news.kind === "ripe" ? w.ripe : news.kind === "soon" ? w.soon(news.minutes)
    : w[news.kind](new Date(news.at).toLocaleTimeString(accountLocale(language), { hour: "2-digit", minute: "2-digit" }));
  return (
    <Link to="/farm" className={`flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border bg-background/90 px-3 py-1.5 text-start text-sm font-semibold shadow-lg backdrop-blur ${news.kind === "ripe" ? "border-amber-300/70 text-amber-100" : "border-emerald-400/60 text-emerald-100"}`}>
      <Wheat className={`h-4 w-4 shrink-0 ${news.kind === "ripe" ? "text-amber-300" : "text-emerald-300"}`} />
      <span className="min-w-0">{label}</span>
    </Link>
  );
}
