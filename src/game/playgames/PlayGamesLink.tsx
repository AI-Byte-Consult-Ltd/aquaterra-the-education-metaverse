import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { openAchievements, playGamesStatus } from "@/native/playgames";
import { achievementsLabel } from "./strings";

/** Profile, Android app only: opens the achievements; Google offers to sign in when there is no profile yet. */
const PlayGamesLink = () => {
  const { language } = useLanguage();
  const [here, setHere] = useState(false);
  useEffect(() => {
    let stop = false;
    void playGamesStatus().then((s) => !stop && setHere(!!s));
    return () => {
      stop = true;
    };
  }, []);
  if (!here) return null;
  return (
    <button type="button" onClick={() => void openAchievements()} className="inline-flex items-center gap-1.5 self-start text-xs text-muted-foreground hover:text-foreground">
      <Trophy className="h-3.5 w-3.5" />
      {achievementsLabel[language] ?? achievementsLabel.en}
    </button>
  );
};

export default PlayGamesLink;
